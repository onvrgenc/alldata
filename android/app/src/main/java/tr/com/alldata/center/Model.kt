package tr.com.alldata.center

import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter

data class Uyari(val id: Long, val baslik: String, val onem: String, val durum: String, val ilk: Long, val son: Long, val adet: Int, val iz: String, val ip: String, val ozet: String)
data class Kayit(val id: Long, val zaman: Long, val tur: String, val ip: String, val ulke: String, val hedef: String, val ajan: String)
data class Kural(val kod: String, val ad: String, val kosul: String, val onem: String, val etkin: Boolean)
/** Giren kişi ve yapabildikleri. Yetkiyi sunucu denetler, uygulama yalnızca düğmeleri gizler. */
data class Kim(val ad: String, val kurum: String, val sube: String, val rol: String, val uyari: Boolean, val kural: Boolean, val platform: Boolean)
data class Gorunum(val kayit: Int, val adres: Int, val tuzak: Int, val acik: Int, val saat: List<Int>, val kayitlar: List<Kayit>, val uyarilar: List<Uyari>, val kurallar: List<Kural>, val kim: Kim)

val TUR = mapOf(
    "giris_hata" to ("Hatalı giriş" to "Orta"), "giris_kilit" to ("Sınıra takılan giriş" to "Orta"), "giris_ok" to ("Başarılı giriş" to "Bilgi"),
    "cikis" to ("Çıkış" to "Bilgi"), "tuzak" to ("Tuzak adrese istek" to "Düşük"), "panel_ret" to ("Reddedilen panel isteği" to "Düşük"),
    "tarama" to ("Tarama başlatıldı" to "Bilgi"), "deneme" to ("Deneme kaydı" to "Bilgi"),
)

/* Tuzak adresler AllData sitesindedir, kurumlara gösterilmez. */
private val TUZAK_KURALI = setOf("SI-04", "SI-05")

private fun <T> JSONArray.liste(f: (JSONObject) -> T): List<T> = (0 until length()).map { f(getJSONObject(it)) }

fun gorunum(j: JSONObject): Gorunum {
    val s = j.getJSONObject("sayi")
    val saat = j.getJSONArray("saat")
    val k = j.getJSONObject("kim")
    val kim = Kim(k.optString("ad"), k.optString("kurum"), k.optString("sube"), k.optString("rol"), k.optBoolean("uyari"), k.optBoolean("kural"), k.optBoolean("platform"))
    return Gorunum(
        s.getInt("kayit"), s.getInt("adres"), s.getInt("tuzak"), s.getInt("acik"),
        (0 until saat.length()).map { saat.getInt(it) },
        j.getJSONArray("kayitlar").liste { Kayit(it.getLong("id"), it.getLong("zaman"), it.getString("tur"), it.getString("ip"), it.optString("ulke"), it.optString("hedef"), it.optString("ajan")) },
        j.getJSONArray("uyarilar").liste { Uyari(it.getLong("id"), it.getString("baslik"), it.getString("onem"), it.getString("durum"), it.getLong("ilk"), it.getLong("son"), it.getInt("adet"), it.optString("iz"), it.getString("ip"), it.getString("ozet")) },
        j.getJSONArray("kurallar").liste { Kural(it.getString("kod"), it.getString("ad"), it.getString("kosul"), it.getString("onem"), it.getBoolean("etkin")) }.filter { kim.platform || it.kod !in TUZAK_KURALI },
        kim,
    )
}

private val BOLGE = ZoneId.systemDefault()
private val SAAT = DateTimeFormatter.ofPattern("HH:mm")
private val GUN = DateTimeFormatter.ofPattern("dd.MM HH:mm")
fun zaman(ms: Long): String {
    val t = Instant.ofEpochMilli(ms).atZone(BOLGE)
    return when (t.toLocalDate()) {
        LocalDate.now(BOLGE) -> "Bugün ${t.format(SAAT)}"
        LocalDate.now(BOLGE).minusDays(1) -> "Dün ${t.format(SAAT)}"
        else -> t.format(GUN)
    }
}
