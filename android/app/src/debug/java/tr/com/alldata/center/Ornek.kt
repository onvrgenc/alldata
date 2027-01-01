package tr.com.alldata.center

/** Yalnızca ekran denemesi içindir, yayın sürümüne girmez. */
fun ornekVeri(): Gorunum? {
    val s = System.currentTimeMillis()
    val dk = 60_000L
    return Gorunum(
        214, 31, 168, 3, listOf(3, 2, 5, 1, 0, 2, 4, 8, 6, 11, 9, 7, 12, 10, 8, 14, 9, 6, 22, 31, 17, 12, 9, 6),
        listOf(
            Kayit(9, s - 2 * dk, "giris_ok", "203.0.113.x", "TR", "Android uygulaması", "ADCenter-Android/0.1"),
            Kayit(8, s - 9 * dk, "giris_hata", "198.51.100.x", "NL", "", "Mozilla/5.0"),
            Kayit(7, s - 11 * dk, "tuzak", "198.51.100.x", "NL", "Ayar dosyası (.env)", "zgrab/0.x"),
            Kayit(6, s - 12 * dk, "tuzak", "198.51.100.x", "NL", "WordPress girişi", "zgrab/0.x"),
            Kayit(5, s - 70 * dk, "tarama", "203.0.113.x", "TR", "kurum.example (derin)", "Mozilla/5.0"),
        ),
        listOf(
            Uyari(4, "Denemelerden sonra başarılı giriş", "Kritik", "Açık", s - 2 * dk, s - 2 * dk, 4, "a", "203.0.113.x", "203.0.113.x adresi 3 hatalı denemeden sonra panele girdi. Giren siz değilseniz parolayı hemen değiştirin."),
            Uyari(3, "Tuzaktan panele geçiş", "Yüksek", "İnceleniyor", s - 9 * dk, s - 9 * dk, 5, "b", "198.51.100.x", "198.51.100.x adresi önce tuzak adreslere istek yaptı, sonra panel girişini denedi."),
            Uyari(2, "Açık arayan tarama", "Orta", "Açık", s - 12 * dk, s - 11 * dk, 4, "b", "198.51.100.x", "198.51.100.x adresi 10 dakikada 4 farklı tuzak adresi denedi."),
            Uyari(1, "Parola denemesi", "Yüksek", "Çözüldü", s - 900 * dk, s - 880 * dk, 6, "c", "192.0.2.x", "192.0.2.x adresinden 10 dakikada 6 hatalı giriş yapıldı."),
        ),
        listOf(
            Kural("SI-01", "Parola denemesi", "Aynı adresten 10 dakikada 5 hatalı giriş", "Yüksek", true),
            Kural("SI-07", "Gece girişi", "01:00 ile 06:00 arasında başarılı giriş", "Orta", false),
        ),
        Kim("Örnek Kişi", "Örnek Kurum", "", "Yönetici", uyari = true, kural = true, platform = false),
    )
}
