package tr.com.alldata.center

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
private fun Zemin(icerik: @Composable () -> Unit) {
    Box(Modifier.fillMaxSize().background(Renk.gece).safeDrawingPadding().imePadding(), Alignment.Center) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(20.dp).widthIn(max = 440.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Image(painterResource(R.drawable.logo), "AllData", Modifier.height(28.dp))
            Surface(Modifier.fillMaxWidth().padding(top = 32.dp), MaterialTheme.shapes.large) {
                Column(Modifier.padding(24.dp), Arrangement.spacedBy(14.dp)) { icerik() }
            }
        }
    }
}

@Composable
fun GirisEkrani(ilkAra: String = "", girdi: (String) -> Unit) {
    var ara by remember { mutableStateOf(ilkAra) }
    var kod by remember { mutableStateOf("") }
    var ad by remember { mutableStateOf("") }
    var sifre by remember { mutableStateOf("") }
    var hata by remember { mutableStateOf("") }
    var bekle by remember { mutableStateOf(false) }
    val kapsam = rememberCoroutineScope()
    fun gir() {
        if (bekle || (if (ara.isEmpty()) ad.isBlank() || sifre.isEmpty() else kod.isBlank())) return
        bekle = true; hata = ""
        kapsam.launch {
            try {
                when (val s = withContext(Dispatchers.IO) { if (ara.isEmpty()) Api.giris(ad.trim(), sifre) else Api.kod(ara, kod.trim()) }) {
                    is Giris.KodGerek -> { sifre = ""; kod = ""; ara = s.ara }
                    is Giris.Acildi -> { sifre = ""; girdi(s.jeton) }
                }
            } catch (e: Exception) { hata = e.message ?: "Giriş yapılamadı."; kod = "" } finally { bekle = false }
        }
    }
    Zemin {
        Text("AD Center", style = MaterialTheme.typography.headlineMedium)
        if (ara.isNotEmpty()) {
            Text("Doğrulama uygulamanızın gösterdiği 6 haneli kodu yazın. Kurtarma kodu da kullanabilirsiniz.", style = MaterialTheme.typography.bodyLarge)
            OutlinedTextField(kod, { kod = it }, Modifier.fillMaxWidth(), singleLine = true, label = { Text("Doğrulama kodu") }, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters, autoCorrectEnabled = false, keyboardType = KeyboardType.Ascii, imeAction = ImeAction.Done), keyboardActions = KeyboardActions(onDone = { gir() }))
            if (hata.isNotEmpty()) Text(hata, color = Renk.kirmizi, style = MaterialTheme.typography.bodyMedium)
            Button(::gir, Modifier.fillMaxWidth().height(52.dp), enabled = !bekle && kod.isNotBlank(), shape = MaterialTheme.shapes.small) { Text(if (bekle) "Kontrol ediliyor" else "Doğrulayın") }
            TextButton({ ara = ""; kod = ""; hata = "" }, Modifier.fillMaxWidth(), enabled = !bekle) { Text("Baştan başlayın") }
            return@Zemin
        }
        OutlinedTextField(ad, { ad = it }, Modifier.fillMaxWidth(), singleLine = true, label = { Text("Kullanıcı adı") }, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.None, autoCorrectEnabled = false, imeAction = ImeAction.Next))
        OutlinedTextField(sifre, { sifre = it }, Modifier.fillMaxWidth(), singleLine = true, label = { Text("Parola") }, visualTransformation = PasswordVisualTransformation(), keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done), keyboardActions = KeyboardActions(onDone = { gir() }))
        if (hata.isNotEmpty()) Text(hata, color = Renk.kirmizi, style = MaterialTheme.typography.bodyMedium)
        Button(::gir, Modifier.fillMaxWidth().height(52.dp), enabled = !bekle && ad.isNotBlank() && sifre.isNotEmpty(), shape = MaterialTheme.shapes.small) { Text(if (bekle) "Kontrol ediliyor" else "Giriş yapın") }
    }
}

@Composable
fun KilitEkrani(ac: () -> Unit, cik: () -> Unit) = Zemin {
    Text("Uygulama kilitli", style = MaterialTheme.typography.headlineMedium)
    Text("Açmak için parmak izinizi ya da ekran kilidinizi kullanın.", style = MaterialTheme.typography.bodyLarge)
    Button(ac, Modifier.fillMaxWidth().height(52.dp), shape = MaterialTheme.shapes.small) { Text("Kilidi açın") }
    TextButton(cik, Modifier.fillMaxWidth()) { Text("Çıkış yapın") }
}
