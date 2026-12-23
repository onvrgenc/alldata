# AllData

Kamu kurumları ve şirketler için ağ koruma platformu. Web uygulamaları, ağ geçidi ve iç ağ tek Türkçe panelden yönetilir.

Durum: tasarım aşaması. `/panel` örnek veriyle çalışan bir tanıtım ekranıdır, gerçek bir sisteme bağlı değildir.

## Çalıştırma

    npm install
    npm run dev

## Yapı

- `app/page.tsx`: ana sayfa
- `app/urunler/[ad]/page.tsx`: ürün sayfaları, içerik `lib/urunler.ts` dosyasından gelir
- `app/iletisim/page.tsx`: görüşme formu, e-posta uygulamasında taslak açar
- `app/panel/page.tsx`: panel tanıtım ekranı
- `components/KalePlani.tsx`: üç koruma katmanını gösteren etkileşimli plan
- `app/globals.css`: renk, yazı ve yerleşim kuralları

## Kurallar

- Sitede belgesi olmayan sertifika, müşteri veya sayı yazılmaz.
- Geliştirilmemiş özellik hazırmış gibi gösterilmez.
- Resmî kurum arması veya resmî site görünümü taklit edilmez.
- Şifre ve anahtarlar repoya eklenmez.
