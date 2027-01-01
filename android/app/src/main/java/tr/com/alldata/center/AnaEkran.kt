@file:OptIn(ExperimentalMaterial3Api::class)

package tr.com.alldata.center

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

private val TR = Locale.forLanguageTag("tr")
private fun sayi(n: Int) = String.format(TR, "%,d", n)
private val SEKME = listOf("Özet" to R.drawable.s_ozet, "Uyarılar" to R.drawable.s_uyari, "Kayıtlar" to R.drawable.s_kayit, "Ayarlar" to R.drawable.s_ayar)

@Composable
fun AnaEkran(jeton: String, ornek: Gorunum?, sekme: Int, sec: (Int) -> Unit, kasa: Kasa, kilitKurulu: Boolean, cik: () -> Unit) {
    var v by remember { mutableStateOf(ornek) }
    var hata by remember { mutableStateOf("") }
    var bekle by remember { mutableStateOf(false) }
    var gun by remember { mutableIntStateOf(1) }
    var acik by remember { mutableStateOf<Long?>(null) }
    val kapsam = rememberCoroutineScope()

    suspend fun oku() {
        if (ornek != null) return
        bekle = true
        try {
            val g = withContext(Dispatchers.IO) { Api.oku(jeton, gun) }
            v = g; hata = ""
            kasa.sonUyari = maxOf(kasa.sonUyari, g.uyarilar.maxOfOrNull { it.id } ?: 0)
        } catch (e: OturumBitti) { cik() } catch (e: Exception) { hata = e.message ?: "Veri okunamadı." } finally { bekle = false }
    }
    fun yap(f: () -> Unit) { kapsam.launch { try { withContext(Dispatchers.IO) { f() }; oku() } catch (e: OturumBitti) { cik() } catch (e: Exception) { hata = e.message ?: "İşlem tamamlanamadı." } } }
    LaunchedEffect(gun) { oku() }
    val baglam = LocalContext.current
    val izinIste = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { }
    LaunchedEffect(Unit) { if (ornek == null && Build.VERSION.SDK_INT >= 33 && kasa.bildirim && !kasa.izinSoruldu && !Bildirim.izinli(baglam)) { kasa.izinSoruldu = true; izinIste.launch(Manifest.permission.POST_NOTIFICATIONS) } }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            TopAppBar(
                title = { Image(painterResource(R.drawable.logo), "AllData", Modifier.height(20.dp)) },
                actions = { IconButton({ kapsam.launch { oku() } }, enabled = !bekle) { Icon(painterResource(R.drawable.s_yenile), "Yenileyin") } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Renk.gece, titleContentColor = Color.White, actionIconContentColor = Color.White),
            )
        },
        bottomBar = {
            Column {
                HorizontalDivider()
                NavigationBar(containerColor = Color.White) {
                    SEKME.forEachIndexed { i, (ad, ikon) ->
                        NavigationBarItem(i == sekme, { sec(i) }, { Icon(painterResource(ikon), null) }, label = { Text(ad) },
                            colors = NavigationBarItemDefaults.colors(selectedIconColor = Renk.kobalt, selectedTextColor = Renk.kobalt, indicatorColor = Color(0xFFE3EBFF), unselectedIconColor = Renk.metin2, unselectedTextColor = Renk.metin2))
                    }
                }
            }
        },
    ) { bosluk ->
        PullToRefreshBox(bekle && v != null, { kapsam.launch { oku() } }, Modifier.padding(bosluk).fillMaxSize()) {
            Column(Modifier.fillMaxSize()) {
                if (hata.isNotEmpty()) Text(hata, Modifier.fillMaxWidth().background(Color(0xFFFDECE9)).padding(20.dp, 12.dp), color = Renk.kirmizi, style = MaterialTheme.typography.bodyMedium)
                val g = v
                when {
                    sekme == 3 -> Ayarlar(kasa, g?.kim, g?.kurallar.orEmpty(), kilitKurulu, { k, e -> yap { Api.kural(jeton, k, e) } }, cik)
                    g == null -> Box(Modifier.fillMaxSize(), Alignment.Center) { if (bekle) CircularProgressIndicator() else OutlinedButton({ kapsam.launch { oku() } }) { Text("Yeniden deneyin") } }
                    sekme == 0 -> Ozet(g, gun, { gun = it }, { sec(1) }) { acik = it }
                    sekme == 1 -> Uyarilar(g.uyarilar) { acik = it }
                    else -> Kayitlar(g.kayitlar)
                }
            }
        }
    }
    val u = v?.uyarilar?.find { it.id == acik }
    if (u != null) UyariSayfasi(u, v?.kim?.uyari == true, jeton.takeIf { ornek == null }, { acik = null }) { d -> yap { Api.durum(jeton, u.id, d) } }
}

@Composable private fun Baslik(s: String) = Text(s, Modifier.padding(20.dp, 22.dp, 20.dp, 12.dp), style = MaterialTheme.typography.headlineMedium)
@Composable private fun Bos(s: String) = Text(s, Modifier.padding(20.dp, 8.dp), style = MaterialTheme.typography.bodyLarge, color = Renk.metin2)

@Composable
private fun Ozet(g: Gorunum, gun: Int, gunSec: (Int) -> Unit, hepsi: () -> Unit, ac: (Long) -> Unit) {
    Column(Modifier.verticalScroll(rememberScrollState())) {
        Baslik(g.kim.sube.ifEmpty { g.kim.kurum })
        Row(Modifier.padding(horizontal = 20.dp), Arrangement.spacedBy(8.dp)) { listOf(1 to "24 saat", 7 to "7 gün", 30 to "30 gün").forEach { (n, a) -> FilterChip(gun == n, { gunSec(n) }, { Text(a) }) } }
        HorizontalDivider(Modifier.padding(top = 14.dp))
        listOf(listOf("Kayıt" to g.kayit, "Açık uyarı" to g.acik), listOfNotNull("Farklı adres" to g.adres, ("Tuzağa istek" to g.tuzak).takeIf { g.kim.platform })).forEach { s ->
            Row { s.forEach { (a, n) -> Column(Modifier.weight(1f).padding(20.dp, 14.dp)) { Text(a, style = MaterialTheme.typography.bodyMedium); Text(sayi(n), fontSize = 28.sp, fontWeight = FontWeight.SemiBold, color = Renk.metin) } } }
            HorizontalDivider()
        }
        val tepe = maxOf(1, g.saat.maxOrNull() ?: 1)
        Text(if (gun == 1) "Saatlere göre kayıt" else "Günlere göre kayıt", Modifier.padding(20.dp, 20.dp, 20.dp, 12.dp), style = MaterialTheme.typography.titleMedium)
        Row(Modifier.fillMaxWidth().height(130.dp).padding(horizontal = 20.dp).semantics { contentDescription = "En yoğun aralıkta ${g.saat.maxOrNull() ?: 0} kayıt var" }, Arrangement.spacedBy(2.dp), Alignment.Bottom) {
            g.saat.forEach { n -> Box(Modifier.weight(1f).fillMaxHeight(if (n == 0) 0.004f else maxOf(0.03f, n / tepe.toFloat())).background(if (n == tepe) Renk.kobalt else Renk.acikKobalt, RoundedCornerShape(topStart = 3.dp, topEnd = 3.dp))) }
        }
        HorizontalDivider(Modifier.padding(horizontal = 20.dp), color = Color(0xFF9FADC8))
        Row(Modifier.fillMaxWidth().padding(20.dp, 6.dp), Arrangement.SpaceBetween) { Text(if (gun == 1) "24 saat önce" else "$gun gün önce", style = MaterialTheme.typography.bodyMedium); Text("En yoğun: ${sayi(g.saat.maxOrNull() ?: 0)}", style = MaterialTheme.typography.bodyMedium); Text("Şimdi", style = MaterialTheme.typography.bodyMedium) }
        Text("Açık uyarılar", Modifier.padding(20.dp, 18.dp, 20.dp, 4.dp), style = MaterialTheme.typography.titleMedium)
        val l = g.uyarilar.filter { it.durum != "Çözüldü" }
        if (l.isEmpty()) Bos("Açık uyarı yok.")
        l.take(4).forEach { UyariSatiri(it) { ac(it.id) } }
        if (l.size > 4) OutlinedButton(hepsi, Modifier.padding(20.dp, 14.dp), shape = MaterialTheme.shapes.small) { Text("${l.size} uyarının tamamını görün") }
        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun UyariSatiri(u: Uyari, ac: () -> Unit) {
    Column(Modifier.fillMaxWidth().clickable(onClick = ac).padding(20.dp, 14.dp), Arrangement.spacedBy(5.dp)) {
        Text(u.baslik, style = MaterialTheme.typography.titleMedium)
        Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(16.dp), Alignment.CenterVertically) { Etiket(u.onem); Etiket(u.durum); Spacer(Modifier.weight(1f)); Text(zaman(u.son), style = MaterialTheme.typography.bodyMedium) }
    }
    HorizontalDivider(Modifier.padding(horizontal = 20.dp))
}

@Composable
private fun Uyarilar(l: List<Uyari>, ac: (Long) -> Unit) {
    var suz by remember { mutableIntStateOf(0) }
    val g = l.filter { suz == 0 || (suz == 1) == (it.durum != "Çözüldü") }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
        item { Baslik("Uyarılar"); Row(Modifier.padding(20.dp, 0.dp, 20.dp, 6.dp), Arrangement.spacedBy(8.dp)) { listOf("Hepsi", "Açık", "Çözüldü").forEachIndexed { i, a -> FilterChip(suz == i, { suz = i }, { Text(a) }) } } }
        if (g.isEmpty()) item { Bos(if (l.isEmpty()) "Henüz uyarı yok. Bir kuralın koşulu oluşunca burada görünür." else "Bu süzgece uyan uyarı yok.") }
        items(g, { it.id }) { UyariSatiri(it) { ac(it.id) } }
    }
}

@Composable
private fun Kayitlar(l: List<Kayit>) {
    var q by remember { mutableStateOf("") }
    var tur by remember { mutableStateOf("") }
    val k = q.trim().lowercase(TR)
    val g = l.filter { x -> (tur.isEmpty() || x.tur == tur) && (k.isEmpty() || listOf(TUR[x.tur]?.first ?: x.tur, x.ip, x.ulke, x.hedef, x.ajan).any { it.lowercase(TR).contains(k) }) }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
        item {
            Baslik("Kayıtlar")
            OutlinedTextField(q, { q = it }, Modifier.fillMaxWidth().padding(horizontal = 20.dp), singleLine = true, label = { Text("Kayıtlarda arayın") })
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(20.dp, 8.dp), Arrangement.spacedBy(8.dp)) { FilterChip(tur.isEmpty(), { tur = "" }, { Text("Hepsi") }); l.map { it.tur }.distinct().forEach { t -> FilterChip(tur == t, { tur = if (tur == t) "" else t }, { Text(TUR[t]?.first ?: t) }) } }
        }
        if (g.isEmpty()) item { Bos(if (l.isEmpty()) "Bu sürede kayıt yok." else "Eşleşen kayıt yok. Aramayı kısaltın.") }
        items(g, { it.id }) { x ->
            Column(Modifier.fillMaxWidth().padding(20.dp, 13.dp), Arrangement.spacedBy(4.dp)) {
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) { Text(TUR[x.tur]?.first ?: x.tur, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium); Etiket(TUR[x.tur]?.second ?: "Bilgi") }
                if (x.hedef.isNotEmpty()) Text(x.hedef, style = MaterialTheme.typography.bodyLarge)
                Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) { Text("${x.ip}${if (x.ulke.isNotEmpty()) ", ${x.ulke}" else ""}", style = MaterialTheme.typography.bodyMedium, fontFamily = FontFamily.Monospace); Text(zaman(x.zaman), style = MaterialTheme.typography.bodyMedium) }
            }
            HorizontalDivider(Modifier.padding(horizontal = 20.dp))
        }
    }
}

@Composable
private fun UyariSayfasi(u: Uyari, yetkili: Boolean, jeton: String?, kapat: () -> Unit, durum: (String) -> Unit) {
    var iz by remember(u.id) { mutableStateOf<List<Kayit>?>(null) }
    LaunchedEffect(u.id) { if (jeton != null && u.iz.isNotEmpty()) iz = runCatching { withContext(Dispatchers.IO) { Api.oku(jeton, 30, u.iz).kayitlar } }.getOrDefault(emptyList()) }
    ModalBottomSheet(kapat, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).navigationBarsPadding().padding(bottom = 20.dp), Arrangement.spacedBy(12.dp)) {
            Text(u.baslik, style = MaterialTheme.typography.headlineMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) { Etiket(u.onem); Etiket(u.durum) }
            Text(u.ozet, style = MaterialTheme.typography.bodyLarge)
            listOf("Adres" to u.ip, "İlk görülme" to zaman(u.ilk), "Son görülme" to zaman(u.son), "İlgili kayıt" to sayi(u.adet)).forEach { (a, d) -> HorizontalDivider(); Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween) { Text(a, style = MaterialTheme.typography.bodyMedium); Text(d, style = MaterialTheme.typography.bodyLarge) } }
            val dolu = Modifier.fillMaxWidth().height(50.dp)
            if (yetkili && u.durum == "Açık") Button({ durum("İnceleniyor") }, dolu, shape = MaterialTheme.shapes.small) { Text("Üstlenin") }
            if (yetkili && u.durum != "Çözüldü") OutlinedButton({ durum("Çözüldü"); kapat() }, dolu, shape = MaterialTheme.shapes.small) { Text("Çözüldü olarak kapatın") }
            else if (yetkili) OutlinedButton({ durum("Açık") }, dolu, shape = MaterialTheme.shapes.small) { Text("Yeniden açın") }
            iz?.takeIf { it.isNotEmpty() }?.let { l ->
                Text("Aynı adresin son kayıtları", Modifier.padding(top = 8.dp), style = MaterialTheme.typography.titleMedium)
                l.take(25).forEach { k -> Row(Modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp)) { Text((TUR[k.tur]?.first ?: k.tur) + if (k.hedef.isNotEmpty()) ": ${k.hedef}" else "", Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge); Text(zaman(k.zaman), style = MaterialTheme.typography.bodyMedium) } }
            }
        }
    }
}

@Composable
private fun Anahtar(ad: String, metin: String, acik: Boolean, etkin: Boolean = true, sec: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().padding(20.dp, 12.dp), Arrangement.spacedBy(16.dp), Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) { Text(ad, style = MaterialTheme.typography.titleMedium); Text(metin, style = MaterialTheme.typography.bodyMedium) }
        Switch(acik, sec, Modifier.semantics { contentDescription = ad }, enabled = etkin)
    }
    HorizontalDivider(Modifier.padding(horizontal = 20.dp))
}

@Composable
private fun Ayarlar(kasa: Kasa, kim: Kim?, kurallar: List<Kural>, kilitKurulu: Boolean, kural: (String, Boolean) -> Unit, cik: () -> Unit) {
    val c = LocalContext.current
    var izin by remember { mutableStateOf(Bildirim.izinli(c)) }
    var bildirim by remember { mutableStateOf(kasa.bildirim) }
    var kilit by remember { mutableStateOf(kasa.kilit && kilitKurulu) }
    fun yaz(a: Boolean) { bildirim = a; kasa.bildirim = a; if (a) Bildirim.kur(c) else Bildirim.durdur(c) }
    val iste = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { izin = it; yaz(it) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Baslik("Ayarlar")
        if (kim != null) {
            Column(Modifier.padding(20.dp, 0.dp, 20.dp, 14.dp)) { Text(kim.ad, style = MaterialTheme.typography.titleMedium); Text(listOf(kim.kurum, kim.sube, kim.rol).filter { it.isNotEmpty() }.joinToString(", "), style = MaterialTheme.typography.bodyMedium) }
            HorizontalDivider(Modifier.padding(horizontal = 20.dp))
        }
        Anahtar("Uyarı bildirimleri", if (bildirim && !izin) "Telefon bildirime izin vermiyor. Açmak için dokunun." else "Kritik ve yüksek uyarılar, yaklaşık 15 dakikada bir denetlenir", bildirim && izin) { a -> if (a && !izin && Build.VERSION.SDK_INT >= 33) iste.launch(Manifest.permission.POST_NOTIFICATIONS) else yaz(a) }
        Anahtar("Parmak iziyle açılsın", if (kilitKurulu) "Ekran kilidi de kullanılabilir" else "Önce telefonunuza ekran kilidi kurun", kilit, kilitKurulu) { kilit = it; kasa.kilit = it }
        if (kurallar.isNotEmpty()) Text("SIEM kuralları", Modifier.padding(20.dp, 24.dp, 20.dp, 4.dp), style = MaterialTheme.typography.titleMedium)
        kurallar.forEach { k -> Anahtar(k.ad, k.kosul, k.etkin, kim?.kural == true) { kural(k.kod, it) } }
        OutlinedButton(cik, Modifier.fillMaxWidth().padding(20.dp, 24.dp, 20.dp, 8.dp).height(50.dp), shape = MaterialTheme.shapes.small) { Text("Çıkış yapın") }
        Text("AD Center ${BuildConfig.VERSION_NAME}", Modifier.padding(20.dp, 4.dp, 20.dp, 28.dp), style = MaterialTheme.typography.bodyMedium)
    }
}
