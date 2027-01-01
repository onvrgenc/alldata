plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

/* İmza anahtarı depoda yer almaz. Derleme ortamında yoksa deneme imzası kullanılır. */
val imzaDosyasi: String? = System.getenv("IMZA_DOSYASI")

android {
    namespace = "tr.com.alldata.center"
    compileSdk = 35
    defaultConfig {
        applicationId = "tr.com.alldata.center"
        minSdk = 28
        targetSdk = 35
        versionCode = (System.getenv("SURUM_NO") ?: "1").toInt()
        versionName = "0.1.${System.getenv("SURUM_NO") ?: "0"}"
    }
    signingConfigs {
        if (imzaDosyasi != null) create("yayin") {
            storeFile = file(imzaDosyasi)
            storeType = "PKCS12"
            storePassword = System.getenv("IMZA_PAROLASI")
            keyAlias = "alldata"
            keyPassword = System.getenv("IMZA_PAROLASI")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("yayin") ?: signingConfigs.getByName("debug")
        }
        debug { applicationIdSuffix = ".deneme" }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true; buildConfig = true }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.work:work-runtime-ktx:2.10.0")
}
