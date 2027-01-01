# AllData

Kamu kurumları ve şirketler için ağ koruma platformu. Web uygulamaları, ağ geçidi ve iç ağ tek Türkçe panelden yönetilir.

Durum: tasarım aşaması. `/panel` örnek veriyle çalışan bir tanıtım ekranıdır, gerçek bir sisteme bağlı değildir.

## Çalıştırma

    npm install
    npm run dev

## Yapı

- `app/page.tsx`: ana sayfa
- `app/urunler`, `app/cozumler`: içerik `lib/urunler.ts` ve `lib/cozumler.ts` dosyalarından gelir
- `app/egitim`, `app/hizmetler` (içerik `lib/hizmetler.ts`, örnek rapor `gorsel-kaynak/rapor.py`), `app/hakkimizda`, `app/yol-haritasi`, `app/sorular`, `app/iletisim`: menü sayfaları
- `app/panel`: örnek veriyle panel tanıtımı
- `components/Dunya.tsx`, `components/Acilis.tsx`: 3 boyutlu dünya ve açılış
- `components/KomutaMerkezi.tsx`: ortak panel ekranı
- `components/Mimari.tsx`: dört katmanlı mimari çizimi
- `components/Ekranlar.tsx`: ürün ekranları
- `lib/egitim.ts`: Akademi programları ve müfredat
- `components/Yolculuk.tsx`: yol haritasındaki kaydırmalı çizim ve aşama metinleri
- `components/Foto.tsx`, `public/urun`: ürün prototip görselleri; 3 boyutlu kaynakları `gorsel-kaynak` klasöründe
- `app/stil.css`: bütün stiller, renkler en üstte tanımlı

- `lib/siem`: AD SIEM. `tur.ts` kayıt biçimi ve tuzak adresleri, `kural.ts` ilişki kuralları, `adres.ts` adres maskeleme, `depo.ts` veritabanı. Postgres bağlantısı `DATABASE_URL` ortam değişkeninden okunur, yoksa kayıt tutulmaz. Tam IP, kullanıcı adı ve parola kaydedilmez.
- `android`: AD Center Android uygulaması (Kotlin, Compose). `main` dalına gönderilince GitHub Actions derler, emülatörde açıp ekran görüntüsü alır ve Releases bölümüne APK koyar. `ANDROID_IMZA` gizli değeri tanımlıysa kalıcı imza kullanılır. Sunucu tarafı `app/api/mobil`, jeton `lib/mobil.ts`.

## Kurallar

- Sitede belgesi olmayan sertifika, müşteri veya sayı yazılmaz.
- Geliştirilmemiş özellik hazırmış gibi gösterilmez.
- Resmî kurum arması veya resmî site görünümü taklit edilmez.
- Şifre ve anahtarlar repoya eklenmez.

## Logo

Logo geometrisi `gorsel-kaynak/logo/marka.py` içindedir. `uygula.py` site dosyalarını, `paket.py` logo paketini ve marka kılavuzunu üretir. Renkler: lacivert `#0b1f4b`, beyaz, siyah.

## Yönetim paneli

`/yonetim` girişle açılır ve AD Scanner dış güvenlik taramasını içerir (`lib/tarama`). `PANEL_KULLANICI` ve `PANEL_SIFRE` (en az 14 karakter) Vercel ortam değişkenlerinde tanımlanır, depoya yazılmaz. Eksikse panel kapalı kalır. Sınamalar: `npm test`.

Derin tarama site gezintisi, açık dosya, yazılım/CVE ve alt alan modüllerinden oluşur (`lib/tarama/derin.ts`); form göndermez ve hiçbir veriyi değiştirmez. Yalnızca `_alldata-dogrulama.<alan adı>` TXT kaydı doğru olan alan adında çalışır; kayıt her taramada sunucuda yeniden okunur (`lib/tarama/onay.ts`). Kapı taraması yapılmaz.

`public/.well-known/security.txt` dosyasının süresi 1 Aralık 2027'de dolar, öncesinde yenilenmeli.

`/yonetim` altındaki AD Center ekranları örnek veriyle çalışır (`lib/center.ts`), yalnızca AD Scanner gerçektir.

Bilgi bankası maddeleri `lib/bilgi/a.ts` ve `lib/bilgi/b.ts` dosyalarındadır. Yeni madde eklenince dizin, ağ, konu sayfası ve site haritası kendiliğinden güncellenir.
