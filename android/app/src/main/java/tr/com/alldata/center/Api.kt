package tr.com.alldata.center

import android.os.Build
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

class OturumBitti(mesaj: String) : Exception(mesaj)
class SunucuHatasi(mesaj: String) : Exception(mesaj)

/** İlk adımın sonucu: ya oturum açılır ya da doğrulama kodu istenir. */
sealed interface Giris {
    data class Acildi(val jeton: String) : Giris
    data class KodGerek(val ara: String) : Giris
}

/** AllData sunucusuyla konuşur. Yalnızca HTTPS kullanır, yönlendirme izlemez. Ana iş parçacığında çağrılmaz. */
object Api {
    private const val KOK = "https://alldata.com.tr/api/mobil"

    private fun istek(yol: String, govde: JSONObject?, jeton: String?): JSONObject {
        val b = URL("$KOK/$yol").openConnection() as HttpURLConnection
        try {
            b.instanceFollowRedirects = false
            b.connectTimeout = 15_000
            b.readTimeout = 30_000
            b.setRequestProperty("User-Agent", "ADCenter-Android/${BuildConfig.VERSION_NAME}")
            b.setRequestProperty("X-Cihaz", "${Build.MANUFACTURER} ${Build.MODEL}".filter { it in ' '..'~' })
            if (jeton != null) b.setRequestProperty("Authorization", "Bearer $jeton")
            if (govde != null) {
                b.requestMethod = "POST"
                b.doOutput = true
                b.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                b.outputStream.use { it.write(govde.toString().toByteArray()) }
            }
            val kod = b.responseCode
            val metin = (if (kod < 400) b.inputStream else b.errorStream)?.bufferedReader()?.use { it.readText() }.orEmpty()
            val j = runCatching { JSONObject(metin) }.getOrNull() ?: throw SunucuHatasi("Sunucudan beklenmeyen bir yanıt geldi ($kod). Biraz sonra yeniden deneyin.")
            val hata = j.optString("hata")
            if (kod == 401 && jeton != null) throw OturumBitti(hata)
            if (kod >= 400 || hata.isNotEmpty()) throw SunucuHatasi(hata.ifEmpty { "İşlem tamamlanamadı ($kod)." })
            return j
        } catch (e: IOException) {
            throw SunucuHatasi("Bağlantı kurulamadı. İnternetinizi kontrol edip yeniden deneyin.")
        } finally {
            b.disconnect()
        }
    }

    private fun giris(g: JSONObject): Giris {
        val j = istek("giris", g, null)
        if (j.optBoolean("kod")) return Giris.KodGerek(j.getString("ara"))
        return Giris.Acildi(j.optString("jeton").ifEmpty { throw SunucuHatasi("Oturum açılamadı.") })
    }
    fun giris(ad: String, sifre: String) = giris(JSONObject().put("ad", ad).put("sifre", sifre))
    fun kod(ara: String, kod: String) = giris(JSONObject().put("ara", ara).put("kod", kod))
    fun cikis(jeton: String) { istek("cikis", JSONObject(), jeton) }

    fun oku(jeton: String, gun: Int, iz: String = ""): Gorunum {
        val j = istek("siem", JSONObject().put("is", "oku").put("gun", gun).put("iz", iz), jeton)
        return gorunum(j)
    }

    fun durum(jeton: String, id: Long, durum: String) { istek("siem", JSONObject().put("is", "durum").put("id", id).put("durum", durum), jeton) }
    fun kural(jeton: String, kod: String, etkin: Boolean) { istek("siem", JSONObject().put("is", "kural").put("kod", kod).put("etkin", etkin), jeton) }

    /** Açık Kritik ve Yüksek uyarılar: numara, başlık, önem */
    fun yokla(jeton: String): List<Triple<Long, String, String>> {
        val l = istek("yokla", null, jeton).getJSONArray("uyari")
        return (0 until l.length()).map { l.getJSONObject(it) }.map { Triple(it.getLong("id"), it.getString("baslik"), it.getString("onem")) }
    }
}
