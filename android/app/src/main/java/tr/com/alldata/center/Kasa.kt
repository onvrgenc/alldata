package tr.com.alldata.center

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** Oturum jetonunu telefonun donanım korumalı anahtar deposundaki anahtarla şifreler. Parola hiç saklanmaz. */
class Kasa(c: Context) {
    private val p = c.applicationContext.getSharedPreferences("kasa", Context.MODE_PRIVATE)

    private fun anahtar(): SecretKey {
        val d = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (d.getKey(AD, null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
            init(KeyGenParameterSpec.Builder(AD, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build())
            generateKey()
        }
    }

    var jeton: String?
        get() = p.getString("jeton", null)?.let { s ->
            runCatching {
                val b = Base64.decode(s, Base64.NO_WRAP)
                val c = Cipher.getInstance(BICIM).apply { init(Cipher.DECRYPT_MODE, anahtar(), GCMParameterSpec(128, b, 0, 12)) }
                String(c.doFinal(b, 12, b.size - 12))
            }.getOrNull()
        }
        set(v) {
            if (v == null) { p.edit().remove("jeton").apply(); return }
            val c = Cipher.getInstance(BICIM).apply { init(Cipher.ENCRYPT_MODE, anahtar()) }
            p.edit().putString("jeton", Base64.encodeToString(c.iv + c.doFinal(v.toByteArray()), Base64.NO_WRAP)).apply()
        }

    /** Bildirimi gösterilmiş son uyarının numarası. -1: henüz hiç yoklanmadı */
    var sonUyari: Long
        get() = p.getLong("sonUyari", -1)
        set(v) { p.edit().putLong("sonUyari", v).apply() }
    var bildirim: Boolean
        get() = p.getBoolean("bildirim", true)
        set(v) { p.edit().putBoolean("bildirim", v).apply() }
    var kilit: Boolean
        get() = p.getBoolean("kilit", false)
        set(v) { p.edit().putBoolean("kilit", v).apply() }

    var izinSoruldu: Boolean
        get() = p.getBoolean("izinSoruldu", false)
        set(v) { p.edit().putBoolean("izinSoruldu", v).apply() }

    fun cik() { p.edit().clear().apply() }

    private companion object { const val AD = "oturum"; const val BICIM = "AES/GCM/NoPadding" }
}
