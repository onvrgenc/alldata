# AllData

Kamu kurumları ve şirketler için ağ koruma platformu. Web uygulamaları, ağ geçidi ve iç ağ tek Türkçe panelden yönetilir.

Durum: tasarım aşaması. `/panel` örnek veriyle çalışan bir tanıtım ekranıdır, gerçek bir sisteme bağlı değildir.

## Çalıştırma

    npm install
    npm run dev

## Yapı

- `app/page.tsx`: ana sayfa
- `app/urunler`, `app/cozumler`: liste ve ayrıntı sayfaları. İçerik `lib/urunler.ts` ve `lib/cozumler.ts` dosyalarından gelir.
- `app/kurulum`, `app/yol-haritasi`, `app/sorular`, `app/iletisim`: menü sayfaları
- `app/panel`: örnek veriyle panel tanıtımı
- `components/Dunya.tsx`, `components/Acilis.tsx`: 3 boyutlu dünya ve açılış
- `components/sahne`: ürünleri anlatan animasyonlar. Yalnızca ekrandayken oynar.
- `app/globals.css`, `app/sayfalar.css`: stiller

## Kurallar

- Sitede belgesi olmayan sertifika, müşteri veya sayı yazılmaz.
- Geliştirilmemiş özellik hazırmış gibi gösterilmez.
- Resmî kurum arması veya resmî site görünümü taklit edilmez.
- Şifre ve anahtarlar repoya eklenmez.
