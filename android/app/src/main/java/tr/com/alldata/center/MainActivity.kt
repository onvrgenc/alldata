package tr.com.alldata.center

import android.app.KeyguardManager
import android.content.Intent
import android.hardware.biometrics.BiometricManager.Authenticators
import android.hardware.biometrics.BiometricPrompt
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.SystemClock
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

class MainActivity : ComponentActivity() {
    private lateinit var kasa: Kasa
    private var jeton by mutableStateOf<String?>(null)
    private var kilitli by mutableStateOf(false)
    private var sekme by mutableIntStateOf(0)
    private var ayrilis = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.dark(android.graphics.Color.TRANSPARENT), SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        kasa = Kasa(this)
        jeton = kasa.jeton
        kilitli = jeton != null && kasa.kilit && kilitKurulu()
        sekme = savedInstanceState?.getInt("sekme") ?: intent.getIntExtra("sekme", 0)
        val ornek = if (BuildConfig.DEBUG && intent.getBooleanExtra("ornek", false)) ornekVeri() else null
        setContent {
            Tema {
                val j = jeton
                when {
                    ornek != null -> AnaEkran("", ornek, sekme, { sekme = it }, kasa, kilitKurulu()) { }
                    j == null -> GirisEkrani(if (BuildConfig.DEBUG) intent.getStringExtra("ara").orEmpty() else "") { yeni -> kasa.jeton = yeni; jeton = yeni; sekme = 0; if (kasa.bildirim) Bildirim.kur(this) }
                    kilitli -> KilitEkrani(::ac) { cik() }
                    else -> AnaEkran(j, null, sekme, { sekme = it }, kasa, kilitKurulu()) { cik() }
                }
            }
        }
        if (kilitli) ac()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (intent.hasExtra("sekme")) sekme = intent.getIntExtra("sekme", 0)
    }
    override fun onSaveInstanceState(outState: Bundle) { super.onSaveInstanceState(outState); outState.putInt("sekme", sekme) }

    /* Bir dakikadan uzun süre arka planda kalınca yeniden kilitlenir. */
    override fun onStop() { super.onStop(); ayrilis = SystemClock.elapsedRealtime() }
    override fun onStart() {
        super.onStart()
        if (ayrilis > 0 && SystemClock.elapsedRealtime() - ayrilis > 60_000 && jeton != null && kasa.kilit && kilitKurulu() && !kilitli) { kilitli = true; ac() }
        if (jeton != null && kasa.jeton == null) jeton = null
    }

    private fun cik() {
        jeton?.let { eski -> Thread { runCatching { Api.cikis(eski) } }.start() }
        Bildirim.durdur(this); kasa.cik(); kilitli = false; jeton = null
    }

    private fun kilitKurulu() = getSystemService(KeyguardManager::class.java).isDeviceSecure

    private fun ac() {
        val b = BiometricPrompt.Builder(this).setTitle("AD Center").setSubtitle("Devam etmek için kimliğinizi doğrulayın")
        when {
            Build.VERSION.SDK_INT >= 30 -> b.setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK or Authenticators.DEVICE_CREDENTIAL)
            Build.VERSION.SDK_INT == 29 -> @Suppress("DEPRECATION") b.setDeviceCredentialAllowed(true)
            else -> b.setNegativeButton("Vazgeçin", mainExecutor) { _, _ -> }
        }
        b.build().authenticate(CancellationSignal(), mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult?) { kilitli = false }
        })
    }
}
