import "server-only";
import { Resolver } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { herkeseAcikIp, ORTAK_KAPI } from "./adres";
import type { Sertifika } from "./kural";

const SURE = 8000, GOVDE = 600_000;

export type Yanit = { durum: number; basliklar: http.IncomingHttpHeaders; govde: string; sertifika?: Sertifika };
export type DnsYanit = { durum: number; dogrulandi: boolean; kayit: string[]; cname: string[] };

const TUR: Record<string, number> = { A: 1, NS: 2, CNAME: 5, SOA: 6, MX: 15, TXT: 16, AAAA: 28, DS: 43, CAA: 257 };
/* DNS sorguları genel bir DoH çözümleyicisi üzerinden gider; doğrulama (AD) bilgisi buradan gelir. */
export async function dns(ad: string, tur: string): Promise<DnsYanit> {
  const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(ad)}&type=${tur}`, { signal: AbortSignal.timeout(SURE), cache: "no-store" });
  if (!r.ok) throw new Error("DNS sorgusu yanıtlanmadı");
  const j = (await r.json()) as { Status: number; AD?: boolean; Answer?: { type: number; data: string }[] }, a = j.Answer ?? [];
  return { durum: j.Status, dogrulandi: !!j.AD, cname: a.filter((x) => x.type === 5).map((x) => x.data.replace(/\.$/, "")), kayit: a.filter((x) => x.type === TUR[tur]).map((x) => (tur === "TXT" ? x.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "") : x.data)) };
}
/* 0 (var) ve 3 (böyle ad yok) dışındaki yanıtlar ölçüm sayılmaz. */
export async function kayit(ad: string, tur: string) {
  const r = await dns(ad, tur);
  if (r.durum !== 0 && r.durum !== 3) throw new Error("DNS hatası");
  return r.kayit;
}

/* Yalnızca herkese açık adrese bağlanılır. Bağlantı denetlenen IP'ye sabitlenir; ad ikinci kez çözülmez. */
export async function ipBul(konak: string): Promise<string | null> {
  const [a, b] = await Promise.all([dns(konak, "A"), dns(konak, "AAAA")]);
  if ([...a.kayit, ...b.kayit].some((ip) => !herkeseAcikIp(ip))) throw new Error("Alan adı özel bir ağ adresini gösteriyor");
  return a.kayit[0] ?? b.kayit[0] ?? null;
}

const ilk = (x: string | string[] | undefined) => (Array.isArray(x) ? x[0] : x);
export function iste(protokol: "http:" | "https:", konak: string, yol: string, ip: string, govdeOku = false, ek: { yontem?: "GET" | "OPTIONS" | "POST"; ustBoy?: number; baslik?: Record<string, string>; veri?: string; katiSertifika?: boolean } = {}): Promise<Yanit> {
  const ustBoy = ek.ustBoy ?? GOVDE;
  return new Promise((tamam, hata) => {
    const guvenli = protokol === "https:";
    const secenek: https.RequestOptions = {
      host: konak, port: ORTAK_KAPI[protokol], path: yol, method: ek.yontem ?? "GET", agent: false, timeout: SURE,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AllData-Scanner/1.0; +https://alldata.com.tr)", Accept: "text/html,*/*;q=0.8", "Accept-Language": "tr,en;q=0.5", "Accept-Encoding": "identity", ...ek.baslik, ...(ek.veri === undefined ? {} : { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": String(Buffer.byteLength(ek.veri)) }) },
      lookup: (_ad, o, geri) => {
        const aile = net.isIP(ip);
        if (o.all) (geri as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address: ip, family: aile }]);
        else (geri as (e: null, a: string, f: number) => void)(null, ip, aile);
      },
      /* Sertifika hatalı olsa da bağlanırız; amaç hatayı raporlamak. Giriş bilgisi veya oturum çerezi taşıyan isteklerde sertifika geçerli olmak zorundadır. */
      ...(guvenli ? { servername: konak, rejectUnauthorized: ek.katiSertifika === true } : {}),
    };
    let bitti = false;
    const i = (guvenli ? https : http).request(secenek, (y) => {
      let sertifika: Sertifika | undefined;
      if (guvenli) {
        const s = y.socket as tls.TLSSocket, c = s.getPeerCertificate() as tls.PeerCertificate & { bits?: number; asn1Curve?: string; nistCurve?: string };
        sertifika = { gecerli: s.authorized, hata: s.authorized ? undefined : String(s.authorizationError ?? "bilinmiyor"), baslangic: c?.valid_from, bitis: c?.valid_to, veren: ilk(c?.issuer?.O) ?? ilk(c?.issuer?.CN), konu: ilk(c?.subject?.CN), surum: s.getProtocol() ?? undefined, sifre: s.getCipher()?.name, bit: c?.bits, egri: c?.nistCurve ?? c?.asn1Curve, adlar: c?.subjectaltname?.split(", ").map((x) => x.replace(/^DNS:/, "")) };
      }
      const parca: Buffer[] = []; let boy = 0;
      const ver = () => { if (bitti) return; bitti = true; tamam({ durum: y.statusCode ?? 0, basliklar: y.headers, govde: Buffer.concat(parca).toString("utf8"), sertifika }); y.destroy(); };
      if (!govdeOku) return ver();
      y.on("data", (d: Buffer) => { parca.push(d); boy += d.length; if (boy > ustBoy) ver(); });
      y.on("end", ver); y.on("error", ver); y.on("aborted", ver);
    });
    const bekci = setTimeout(() => i.destroy(new Error("Zaman aşımı")), SURE + 2000);
    i.on("close", () => clearTimeout(bekci));
    i.on("timeout", () => i.destroy(new Error("Zaman aşımı")));
    i.on("error", hata);
    i.end(ek.veri);
  });
}

/* Sunucu yalnızca verilen TLS sürümüyle el sıkışıyor mu? null: ölçülemedi. */
export function tlsDene(konak: string, ip: string, surum: tls.SecureVersion): Promise<boolean | null> {
  return new Promise((tamam) => {
    const eski = surum === "TLSv1" || surum === "TLSv1.1";
    const s = tls.connect({ host: ip, port: 443, servername: konak, rejectUnauthorized: false, minVersion: surum, maxVersion: surum, ...(eski ? { ciphers: "DEFAULT@SECLEVEL=0" } : {}) });
    const bitir = (v: boolean | null) => { clearTimeout(z); s.destroy(); tamam(v); };
    const z = setTimeout(() => bitir(null), SURE);
    s.once("secureConnect", () => bitir(true));
    /* TLS uyarısı ya da el sıkışmada kapatma ret demektir; diğer ağ hataları ölçüm değildir. */
    s.once("error", (e: NodeJS.ErrnoException) => bitir(/alert|ECONNRESET|UNSUPPORTED_PROTOCOL/i.test(`${e.code} ${e.message}`) ? false : null));
  });
}

/* TXT kaydını önce alan adının kendi ad sunucularına sorar; böylece yeni eklenen kayıt önbelleği beklemez. */
export async function yetkiliTxt(ad: string, kok: string): Promise<string[]> {
  const dogrudan = (async () => {
    const ns = (await kayit(kok, "NS")).slice(0, 3).map((x) => x.replace(/\.$/, ""));
    const ip = (await Promise.all(ns.map((n) => kayit(n, "A").catch(() => [])))).flat().filter((x) => net.isIPv4(x) && herkeseAcikIp(x)).slice(0, 4);
    if (!ip.length) return [];
    const r = new Resolver({ timeout: 3000, tries: 1 }); r.setServers(ip);
    return (await r.resolveTxt(ad)).map((x) => x.join(""));
  })();
  const l = await Promise.allSettled([dogrudan, kayit(ad, "TXT")]);
  return l.flatMap((x) => (x.status === "fulfilled" ? x.value : []));
}

/* Sertifika şeffaflık kayıtlarından alt alan adları. Hedefe istek gitmez. */
export async function sertifikaAdlari(kok: string): Promise<string[] | null> {
  const uygun = new RegExp(`^(?=.{4,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9_])?\\.)+${kok.replace(/[.\\]/g, "\\$&")}$`);
  const temizle = (l: string[]) => [...new Set(l.map((x) => x.toLowerCase().replace(/^\*\./, "")).filter((x) => uygun.test(x)))].sort();
  const cek = async (u: string, sure: number) => { const r = await fetch(u, { signal: AbortSignal.timeout(sure), cache: "no-store" }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
  /* İki kaynak birlikte sorulur; biri yanıt vermezse diğeri yeter. */
  const l = await Promise.allSettled([
    cek(`https://api.certspotter.com/v1/issuances?domain=${kok}&include_subdomains=true&expand=dns_names`, 10000).then((j) => (j as { dns_names: string[] }[]).flatMap((x) => x.dns_names)),
    cek(`https://crt.sh/?q=${encodeURIComponent(`%.${kok}`)}&output=json&exclude=expired`, 15000).then((j) => (j as { name_value: string }[]).flatMap((x) => x.name_value.split("\n"))),
  ]);
  return l.every((x) => x.status === "rejected") ? null : temizle(l.flatMap((x) => (x.status === "fulfilled" ? x.value : [])));
}
