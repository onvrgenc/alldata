package tr.com.alldata.center

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit

private const val KANAL = "uyari"
private const val IS = "yoklama"

object Bildirim {
    fun izinli(c: Context) = Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    fun goster(c: Context, no: Int, baslik: String, metin: String) {
        if (!izinli(c)) return
        c.getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(KANAL, "Güvenlik uyarıları", NotificationManager.IMPORTANCE_HIGH).apply { description = "Kritik ve yüksek önemli uyarılar" },
        )
        val ac = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java).putExtra("sekme", 1).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val n = NotificationCompat.Builder(c, KANAL).setSmallIcon(R.drawable.bildirim).setColor(0xFF1F5CFF.toInt()).setContentTitle(baslik).setContentText(metin)
            .setContentIntent(ac).setAutoCancel(true).setPriority(NotificationCompat.PRIORITY_HIGH).setVisibility(NotificationCompat.VISIBILITY_PRIVATE).build()
        try { NotificationManagerCompat.from(c).notify(no, n) } catch (_: SecurityException) { }
    }

    /** Android en sık 15 dakikada bir izin verir, pil durumuna göre daha geç de çalışabilir. */
    fun kur(c: Context) {
        val i = PeriodicWorkRequestBuilder<Yoklama>(15, TimeUnit.MINUTES).setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()).build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork(IS, ExistingPeriodicWorkPolicy.KEEP, i)
    }
    fun durdur(c: Context) { WorkManager.getInstance(c).cancelUniqueWork(IS) }
}

class Yoklama(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val kasa = Kasa(applicationContext)
        val jeton = kasa.jeton ?: return@withContext Result.success()
        try {
            val l = Api.yokla(jeton)
            val once = kasa.sonUyari
            val yeni = l.filter { it.first > once }
            /* İlk yoklamada eski uyarılar için bildirim yağdırılmaz. */
            if (once >= 0) yeni.sortedBy { it.first }.takeLast(5).forEach { Bildirim.goster(applicationContext, it.first.toInt(), it.second, "${it.third} önemli uyarı. Ayrıntı için dokunun.") }
            kasa.sonUyari = maxOf(once, l.maxOfOrNull { it.first } ?: 0)
            Result.success()
        } catch (_: OturumBitti) {
            kasa.jeton = null
            Bildirim.goster(applicationContext, 0, "Oturum süresi doldu", "Uyarı almaya devam etmek için yeniden giriş yapın.")
            Bildirim.durdur(applicationContext)
            Result.success()
        } catch (_: Exception) { Result.retry() }
    }
}
