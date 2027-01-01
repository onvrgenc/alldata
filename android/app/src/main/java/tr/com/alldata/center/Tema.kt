package tr.com.alldata.center

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.background
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Text
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

object Renk {
    val gece = Color(0xFF060D1F)
    val kobalt = Color(0xFF1F5CFF)
    val acikKobalt = Color(0xFFA9C3FF)
    val buz = Color(0xFFF2F5FB)
    val cizgi = Color(0xFFDCE3EF)
    val metin = Color(0xFF0B1533)
    val metin2 = Color(0xFF51607F)
    val kirmizi = Color(0xFFC7321F)
    val sari = Color(0xFF80520A)
    val yesil = Color(0xFF0B7A55)
}

@Composable
fun Tema(icerik: @Composable () -> Unit) {
    val t = TextStyle(color = Renk.metin)
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Renk.kobalt, onPrimary = Color.White, secondaryContainer = Color(0xFFE3EBFF), onSecondaryContainer = Renk.kobalt,
            background = Color.White, onBackground = Renk.metin, surface = Color.White, onSurface = Renk.metin, surfaceVariant = Renk.buz, onSurfaceVariant = Renk.metin2,
            surfaceContainer = Color.White, surfaceContainerLow = Color.White, surfaceContainerHighest = Renk.buz, outline = Color(0xFFB9C4DA), outlineVariant = Renk.cizgi, error = Renk.kirmizi,
        ),
        shapes = Shapes(extraSmall = RoundedCornerShape(5.dp), small = RoundedCornerShape(6.dp), medium = RoundedCornerShape(8.dp), large = RoundedCornerShape(12.dp), extraLarge = RoundedCornerShape(16.dp)),
        typography = Typography(
            headlineMedium = t.copy(fontSize = 27.sp, lineHeight = 33.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.5).sp),
            titleMedium = t.copy(fontSize = 17.sp, lineHeight = 23.sp, fontWeight = FontWeight.SemiBold),
            bodyLarge = t.copy(fontSize = 17.sp, lineHeight = 25.sp),
            bodyMedium = t.copy(fontSize = 15.sp, lineHeight = 21.sp, color = Renk.metin2),
            labelLarge = t.copy(fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = Color.Unspecified),
            labelMedium = t.copy(fontSize = 13.sp, fontWeight = FontWeight.Medium, color = Color.Unspecified),
        ),
        content = icerik,
    )
}

/** Önem ve durum etiketi. Renk tek başına anlam taşımaz, yanında hep yazısı vardır. */
@Composable
fun Etiket(d: String, modifier: Modifier = Modifier) {
    val r = when (d) { "Kritik", "Yüksek" -> Renk.kirmizi; "Orta", "Açık", "İnceleniyor" -> Renk.sari; "Çözüldü" -> Renk.yesil; else -> Renk.metin2 }
    Row(modifier, Arrangement.spacedBy(7.dp), Alignment.CenterVertically) {
        Box(Modifier.size(9.dp).background(r, if (r == Renk.kirmizi) RoundedCornerShape(1.dp) else CircleShape))
        Text(d, color = r, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
    }
}
