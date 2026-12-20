plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "com.lugaz.bbm"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.lugaz.bbm"
        minSdk = 23
        targetSdk = 28
        versionCode = 1
        versionName = "0.1.0-dev"
        buildConfigField("String", "SUPABASE_URL", "\"https://ixvemxtjztenhvswmwsz.supabase.co\"")
        buildConfigField("String", "SUPABASE_KEY", "\"sb_publishable_GwVYJTYP2HKkEPm7JjGNzg_DIIguP75\"")
    }
    buildFeatures { buildConfig = true }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("androidx.core:core:1.15.0")
}
