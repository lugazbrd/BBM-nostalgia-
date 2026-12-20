package com.lugaz.bbm

import android.app.Activity
import android.app.AlertDialog
import android.app.DownloadManager
import android.content.Context
import android.content.BroadcastReceiver
import android.content.IntentFilter
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import android.widget.Toast
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.util.concurrent.Executors
import java.security.MessageDigest

/**
 * Checks the public GitHub Releases feed. Releases must include
 * BBMate-Android-release.apk and use semantic version tags such as v1.0.1.
 */
class AppUpdater(private val activity: Activity) {
    private val executor = Executors.newSingleThreadExecutor()
    private val client = OkHttpClient()
    private var downloadReceiver: BroadcastReceiver? = null

    fun checkForUpdate() {
        executor.execute {
            try {
                val request = Request.Builder()
                    .url("https://api.github.com/repos/lugazbrd/BBM-nostalgia-/releases/latest")
                    .header("Accept", "application/vnd.github+json")
                    .header("X-GitHub-Api-Version", "2022-11-28")
                    .build()
                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) return@use
                    val release = JSONObject(response.body?.string().orEmpty())
                    if (release.optBoolean("draft") || release.optBoolean("prerelease")) return@use
                    val tag = release.optString("tag_name").removePrefix("v")
                    val current = activity.packageManager.getPackageInfo(activity.packageName, 0).versionName.orEmpty()
                    if (compareVersions(tag, current) <= 0) return@use
                    val assets = release.optJSONArray("assets") ?: return@use
                    var apkUrl = ""
                    var expectedSha256 = ""
                    for (i in 0 until assets.length()) {
                        val asset = assets.optJSONObject(i) ?: continue
                        if (asset.optString("name") == "BBMate-Android-release.apk") {
                            apkUrl = asset.optString("browser_download_url")
                            expectedSha256 = asset.optString("digest").removePrefix("sha256:")
                            break
                        }
                    }
                    if (apkUrl.isBlank() || !expectedSha256.matches(Regex("[a-fA-F0-9]{64}"))) return@use
                    activity.runOnUiThread { showUpdateDialog(tag, apkUrl, expectedSha256, release.optString("body")) }
                }
            } catch (_: Exception) {
                // Update checks are best-effort; the app remains usable offline.
            }
        }
    }

    private fun showUpdateDialog(version: String, apkUrl: String, expectedSha256: String, notes: String) {
        if (activity.isFinishing || activity.isDestroyed) return
        val message = buildString {
            append("Versi baru BBM tersedia: ")
            append(version)
            if (notes.isNotBlank()) append("\n\n").append(notes.take(700))
            append("\n\nChat, kontak, dan akun tetap tersimpan.")
        }
        AlertDialog.Builder(activity)
            .setTitle("Pembaruan BBM")
            .setMessage(message)
            .setNegativeButton("Nanti") { dialog, _ -> dialog.dismiss() }
            .setPositiveButton("Update Sekarang") { _, _ -> downloadAndInstall(apkUrl, expectedSha256) }
            .show()
    }

    private fun downloadAndInstall(apkUrl: String, expectedSha256: String) {
        if (Build.VERSION.SDK_INT >= 26 && !activity.packageManager.canRequestPackageInstalls()) {
            val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${activity.packageName}"))
            activity.startActivity(intent)
            Toast.makeText(activity, "Izinkan pemasangan dari sumber ini, lalu tekan Update lagi.", Toast.LENGTH_LONG).show()
            return
        }
        try {
            val request = DownloadManager.Request(Uri.parse(apkUrl))
                .setTitle("BBM Nostalgia update")
                .setDescription("Mengunduh pembaruan aplikasi…")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalFilesDir(activity, Environment.DIRECTORY_DOWNLOADS, "BBMate-update.apk")
            val manager = activity.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            var downloadId = -1L
            val receiver = object : BroadcastReceiver() {
                override fun onReceive(context: Context?, intent: Intent?) {
                    if (intent?.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L) != downloadId) return
                    try { activity.unregisterReceiver(this) } catch (_: Exception) { }
                    downloadReceiver = null
                    val query = DownloadManager.Query().setFilterById(downloadId)
                    var localUri = ""
                    manager.query(query).use { cursor ->
                        if (!cursor.moveToFirst() || cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)) != DownloadManager.STATUS_SUCCESSFUL) {
                            Toast.makeText(activity, "Unduhan pembaruan gagal. Coba lagi nanti.", Toast.LENGTH_LONG).show()
                            return
                        }
                        localUri = cursor.getString(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_LOCAL_URI)).orEmpty()
                    }
                    val apkUri = manager.getUriForDownloadedFile(downloadId)
                    if (apkUri == null) {
                        Toast.makeText(activity, "File update tidak bisa dibuka.", Toast.LENGTH_LONG).show()
                        return
                    }
                    val digest = MessageDigest.getInstance("SHA-256")
                    val input = activity.contentResolver.openInputStream(apkUri)
                    if (input == null) {
                        Toast.makeText(activity, "File update tidak bisa dibaca.", Toast.LENGTH_LONG).show()
                        return
                    }
                    input.use { stream ->
                        val buffer = ByteArray(8192)
                        while (true) {
                            val count = stream.read(buffer)
                            if (count < 0) break
                            digest.update(buffer, 0, count)
                        }
                    }
                    val actualSha256 = digest.digest().joinToString("") { "%02x".format(it) }
                    if (!actualSha256.equals(expectedSha256, ignoreCase = true)) {
                        Toast.makeText(activity, "Pemeriksaan keamanan gagal. APK tidak akan dipasang.", Toast.LENGTH_LONG).show()
                        return
                    }
                    val install = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(apkUri, "application/vnd.android.package-archive")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    activity.startActivity(install)
                }
            }
            downloadReceiver = receiver
            val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
            if (Build.VERSION.SDK_INT >= 33) activity.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
            else activity.registerReceiver(receiver, filter)
            downloadId = manager.enqueue(request)
            Toast.makeText(activity, "Pembaruan sedang diunduh. Installer akan terbuka setelah selesai.", Toast.LENGTH_LONG).show()
        } catch (e: Exception) {
            Toast.makeText(activity, "Gagal mengunduh pembaruan: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    private fun compareVersions(remote: String, local: String): Int {
        fun parts(value: String) = value.substringBefore("-").split(".").map { it.toIntOrNull() ?: 0 }
        val a = parts(remote)
        val b = parts(local)
        for (i in 0 until maxOf(a.size, b.size)) {
            val x = a.getOrElse(i) { 0 }
            val y = b.getOrElse(i) { 0 }
            if (x != y) return x.compareTo(y)
        }
        return 0
    }
}
