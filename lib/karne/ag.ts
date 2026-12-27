import "server-only";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { herkeseAcikIp, ORTAK_KAPI } from "./adres";

const SURE = 7000;

export type Yanit = { durum: number; basliklar: http.IncomingHttpHeaders; sertifika?: Sertifika };
export type Sertifika = { gecerli: boolean; hata?: string; bitis?: string; veren?: string; surum?: string };

/* DNS sorguları genel bir DoH çözümleyicisi üzerinden gider; doğrulama (AD) bilgisi buradan gelir. */
export async function dns(ad: string, tur: string): Promise<{ durum: number; dogrulandi: boolean; kayit: string[] }> {
  const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(ad)}&type=${tur}`, { signal: AbortSignal.timeout(SURE), cache: "no-store" });
  if (!r.ok) throw new Error("DNS sorgusu yanıtlanmadı");
  const j = (await r.json()) as { Status: number; AD?: boolean; Answer?: { type: number; data: string }[] };
  const no: Record<string, number> = { A: 1, NS: 2, MX: 15, TXT: 16, AAAA: 28, DS: 43, CAA: 257 };
  return { durum: j.Status, dogrulandi: !!j.AD, kayit: (j.Answer ?? []).filter((x) => x.type === no[tur]).map((x) => (tur === "TXT" ? x.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "") : x.data)) };
}

/* Yalnızca herkese açık adrese bağlanır. Bağlantı, denetlenen IP'ye sabitlenir; ad ikinci kez çözülmez. */
export async function ipBul(konak: string): Promise<string | null> {
  const [a, b] = await Promise.all([dns(konak, "A"), dns(konak, "AAAA")]);
  const hepsi = [...a.kayit, ...b.kayit];
  if (hepsi.some((ip) => !herkeseAcikIp(ip))) throw new Error("Alan adı özel bir ağ adresini gösteriyor");
  return a.kayit[0] ?? b.kayit[0] ?? null;
}

export function iste(protokol: "http:" | "https:", konak: string, yol: string, ip: string): Promise<Yanit> {
  return new Promise((tamam, hata) => {
    const guvenli = protokol === "https:";
    const secenek: https.RequestOptions = {
      host: konak, port: ORTAK_KAPI[protokol], path: yol, method: "GET", agent: false, timeout: SURE,
      headers: { "User-Agent": "AllData-Karne/1.0 (+https://alldata.com.tr)", Accept: "text/html" },
      lookup: (_ad, o, geri) => {
        const aile = net.isIP(ip);
        if (o.all) (geri as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address: ip, family: aile }]);
        else (geri as (e: null, a: string, f: number) => void)(null, ip, aile);
      },
      ...(guvenli ? { servername: konak, rejectUnauthorized: false } : {}),
    };
    /* Sertifika hatalı olsa da bağlanırız; amaç hatayı raporlamak. Yanıt gövdesi okunmaz. */
    const i = (guvenli ? https : http).request(secenek, (y) => {
      let sertifika: Sertifika | undefined;
      if (guvenli) {
        const s = y.socket as tls.TLSSocket, c = s.getPeerCertificate();
        const veren = c?.issuer?.O ?? c?.issuer?.CN;
        sertifika = { gecerli: s.authorized, hata: s.authorized ? undefined : String(s.authorizationError ?? "bilinmiyor"), bitis: c?.valid_to, veren: Array.isArray(veren) ? veren[0] : veren, surum: s.getProtocol() ?? undefined };
      }
      tamam({ durum: y.statusCode ?? 0, basliklar: y.headers, sertifika });
      y.destroy();
    });
    const bekci = setTimeout(() => i.destroy(new Error("Zaman aşımı")), SURE);
    i.on("close", () => clearTimeout(bekci));
    i.on("timeout", () => i.destroy(new Error("Zaman aşımı")));
    i.on("error", hata);
    i.end();
  });
}

/* Sunucu TLS 1.0 veya 1.1 ile el sıkışmayı kabul ediyor mu? null: ölçülemedi. */
export function eskiTls(konak: string, ip: string): Promise<boolean | null> {
  return new Promise((tamam) => {
    const s = tls.connect({ host: ip, port: 443, servername: konak, rejectUnauthorized: false, minVersion: "TLSv1", maxVersion: "TLSv1.1", ciphers: "DEFAULT@SECLEVEL=0" });
    const bitir = (v: boolean | null) => { clearTimeout(z); s.destroy(); tamam(v); };
    const z = setTimeout(() => bitir(null), SURE);
    s.once("secureConnect", () => bitir(true));
    /* Sunucunun gönderdiği TLS uyarısı ya da el sıkışmada kapatması reddettiği anlamına gelir; ağ hatası ölçüm değildir. */
    s.once("error", (e: NodeJS.ErrnoException) => bitir(/alert|ECONNRESET/i.test(`${e.code} ${e.message}`) ? false : null));
  });
}
