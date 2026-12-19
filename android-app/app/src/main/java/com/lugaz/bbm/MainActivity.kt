package com.lugaz.bbm

import android.app.Activity
import android.os.Bundle
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.inputmethod.EditorInfo
import android.widget.*
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.URLEncoder
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private val client = OkHttpClient()
    private val worker = Executors.newSingleThreadExecutor()
    private var token = ""
    private var userId = ""
    private var peerId = ""
    private var peerName = ""
    private lateinit var page: LinearLayout
    private lateinit var body: LinearLayout

    private fun panel(color: Int, radius: Float = 2f) = GradientDrawable().apply {
        setColor(color); cornerRadius = radius * resources.displayMetrics.density
    }
    private fun label(value: String, size: Float, color: Int, bold: Boolean = false) =
        TextView(this).apply { text = value; textSize = size; setTextColor(color); if (bold) setTypeface(null, 1) }
    private fun action(value: String, click: () -> Unit) = label(value, 14f, Color.WHITE, true).apply {
        gravity = Gravity.CENTER; setPadding(14, 11, 14, 11); background = panel(0xff087eaa.toInt()); setOnClickListener { click() }
    }
    private fun base() = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.WHITE) }
    private fun toast(s: String) = runOnUiThread { Toast.makeText(this, s, Toast.LENGTH_LONG).show() }

    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); authScreen() }

    private fun authScreen(register: Boolean = false) {
        page = base()
        val banner = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER; setPadding(16, 34, 16, 26)
            background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(0xff168fba.toInt(), 0xff05658f.toInt()))
        }
        banner.addView(label("BBM", 30f, Color.WHITE, true))
        banner.addView(label("BlackBerry Messenger nostalgia", 12f, Color.WHITE))
        page.addView(banner)
        val card = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(16, 18, 16, 16); background = panel(0xfff7f9fa.toInt()); elevation = 3f }
        val mail = EditText(this).apply { hint = "Email"; inputType = 33; singleLine = true }
        val pass = EditText(this).apply { hint = "Kata sandi"; inputType = 129; singleLine = true }
        card.addView(label(if (register) "Buat akun BBM" else "Masuk ke BBM", 18f, 0xff05658f.toInt(), true))
        card.addView(mail); card.addView(pass)
        card.addView(action(if (register) "DAFTAR" else "MASUK") {
            val e = mail.text.toString().trim(); val p = pass.text.toString()
            if (e.isBlank() || p.length < 6) { toast("Email dan kata sandi minimal 6 karakter."); return@action }
            val path = if (register) "/auth/v1/signup" else "/auth/v1/token?grant_type=password"
            api("POST", path, JSONObject().put("email", e).put("password", p), false) { data, err ->
                if (err != null || data !is JSONObject) { toast(err ?: "Login gagal"); return@api }
                token = data.optString("access_token")
                if (token.isBlank()) { toast("Jika verifikasi email aktif, cek email lalu masuk."); authScreen(false) }
                else { userId = data.optJSONObject("user")?.optString("id").orEmpty(); home() }
            }
        })
        card.addView(label(if (register) "Sudah punya akun? Masuk" else "Belum punya akun? Daftar", 13f, 0xff087eaa.toInt()).apply {
            gravity = Gravity.CENTER; setPadding(8, 16, 8, 8); setOnClickListener { authScreen(!register) }
        })
        page.addView(card); setContentView(page)
    }

    private fun home() {
        page = base()
        val bar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(14, 10, 14, 10); background = panel(0xff087eaa.toInt()) }
        bar.addView(label("BBM", 20f, Color.WHITE, true), LinearLayout.LayoutParams(0, -2, 1f))
        bar.addView(label("Profil", 13f, Color.WHITE).apply { setOnClickListener { toast("Profil BBM akan diselesaikan pada tahap berikutnya.") } })
        page.addView(bar)
        body = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        page.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
        val nav = LinearLayout(this).apply { background = panel(0xff087eaa.toInt()) }
        listOf("Undangan", "Pembaruan", "Obrolan", "Kontak", "Grup").forEach { name ->
            nav.addView(label(name, 9f, Color.WHITE, true).apply {
                gravity = Gravity.CENTER; setPadding(2, 17, 2, 17); setOnClickListener { showTab(name) }
            }, LinearLayout.LayoutParams(0, -2, 1f))
        }
        page.addView(nav); setContentView(page); showTab("Obrolan")
    }

    private fun showTab(tab: String) {
        body.removeAllViews()
        body.addView(label(tab, 17f, 0xff05658f.toInt(), true).apply { setPadding(14, 12, 8, 8) })
        if (tab == "Obrolan" || tab == "Kontak") {
            api("GET", "/rest/v1/friendships?select=user_id,friend_id,status&status=eq.accepted&or=(user_id.eq.$userId,friend_id.eq.$userId)") { rows, err ->
                if (err != null || rows !is JSONArray) { toast(err ?: "Gagal memuat kontak"); return@api }
                val ids = (0 until rows.length()).mapNotNull { i ->
                    val f = rows.optJSONObject(i) ?: return@mapNotNull null
                    if (f.optString("user_id") == userId) f.optString("friend_id") else f.optString("user_id")
                }.filter { it.isNotBlank() }.distinct()
                if (ids.isEmpty()) { body.addView(label("Belum ada kontak BBM.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 18, 16, 12) }); return@api }
                val list = ids.joinToString(",") { "\"$it\"" }
                api("GET", "/rest/v1/profiles?select=id,display_name,status&id=in.(\${URLEncoder.encode(list, "UTF-8")})") { profiles, e ->
                    if (e != null || profiles !is JSONArray) { toast(e ?: "Gagal membaca profil kontak"); return@api }
                    for (i in 0 until profiles.length()) {
                        val p = profiles.optJSONObject(i) ?: continue
                        val id = p.optString("id"); val name = p.optString("display_name", "Kontak BBM")
                        val row = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10); setOnClickListener { openChat(id, name) } }
                        row.addView(label("●", 20f, 0xff68a83f.toInt()))
                        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 0, 0, 0) }
                        col.addView(label(name, 14f, 0xff25343b.toInt(), true)); col.addView(label(p.optString("status", "Available"), 11f, 0xff7b898f.toInt()))
                        row.addView(col); body.addView(row)
                        body.addView(android.view.View(this).apply { setBackgroundColor(0xffe6ecef.toInt()) }, LinearLayout.LayoutParams(-1, 1))
                    }
                }
            }
        } else {
            body.addView(label(if (tab == "Grup") "Daftar dan percakapan grup." else if (tab == "Pembaruan") "Status kontak BBM." else "Permintaan kontak masuk.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 16, 16, 12) })
        }
    }

    private fun openChat(id: String, name: String) {
        peerId = id; peerName = name; body.removeAllViews()
        val head = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10); background = panel(0xff087eaa.toInt()) }
        head.addView(label(name, 16f, Color.WHITE, true), LinearLayout.LayoutParams(0, -2, 1f))
        head.addView(label("PING", 12f, Color.WHITE, true).apply { setOnClickListener { send("[PING]") } })
        body.addView(head)
        val scroll = ScrollView(this)
        val messages = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 10, 10, 10); setBackgroundColor(0xffdfe3e5.toInt()) }
        scroll.addView(messages); body.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        val input = EditText(this).apply {
            hint = "Masukkan pesan"; singleLine = true; imeOptions = EditorInfo.IME_ACTION_SEND
            setOnEditorActionListener { _, idAction, _ -> if (idAction == EditorInfo.IME_ACTION_SEND) { send(text.toString()); text.clear(); true } else false }
        }
        body.addView(input)
        val filter = "or=(and(sender_id.eq.$userId,recipient_id.eq.$peerId),and(sender_id.eq.$peerId,recipient_id.eq.$userId))"
        api("GET", "/rest/v1/messages?select=sender_id,body,created_at&$filter&order=created_at.asc&limit=100") { data, err ->
            if (err != null) { toast(err); return@api }
            if (data is JSONArray) for (i in 0 until data.length()) {
                val m = data.optJSONObject(i) ?: continue
                val mine = m.optString("sender_id") == userId
                val bubble = label(m.optString("body"), 14f, 0xff25343b.toInt()).apply {
                    setPadding(11, 8, 11, 8); background = panel(if (mine) 0xffd9f0fa.toInt() else Color.WHITE, 5f)
                }
                messages.addView(LinearLayout(this).apply { gravity = if (mine) Gravity.END else Gravity.START; setPadding(0, 3, 0, 3); addView(bubble) })
            }
            scroll.post { scroll.fullScroll(ScrollView.FOCUS_DOWN) }
        }
    }

    private fun send(message: String) {
        if (message.isBlank() || peerId.isBlank()) return
        val payload = JSONObject().put("sender_id", userId).put("recipient_id", peerId).put("body", message)
        api("POST", "/rest/v1/messages", payload, prefer = "return=minimal") { _, err ->
            if (err != null) toast("Pesan gagal dikirim: $err") else openChat(peerId, peerName)
        }
    }

    private fun api(method: String, path: String, json: JSONObject? = null, authenticated: Boolean = true, prefer: String? = null, done: (Any?, String?) -> Unit) {
        worker.execute {
            try {
                val req = Request.Builder().url(BuildConfig.SUPABASE_URL + path)
                    .addHeader("apikey", BuildConfig.SUPABASE_KEY)
                    .addHeader("Authorization", "Bearer " + if (authenticated && token.isNotBlank()) token else BuildConfig.SUPABASE_KEY)
                    .addHeader("Accept", "application/json")
                if (prefer != null) req.addHeader("Prefer", prefer)
                val body = json?.toString()?.toRequestBody("application/json; charset=utf-8".toMediaType())
                when (method) {
                    "POST" -> req.post(body ?: "{}".toRequestBody("application/json".toMediaType()))
                    "PATCH" -> req.patch(body ?: "{}".toRequestBody("application/json".toMediaType()))
                    else -> req.get()
                }
                client.newCall(req.build()).execute().use { response ->
                    val raw = response.body?.string().orEmpty()
                    if (!response.isSuccessful) throw IOException("HTTP ${response.code}: ${raw.take(180)}")
                    val parsed: Any = if (raw.startsWith("[")) JSONArray(raw) else if (raw.startsWith("{")) JSONObject(raw) else JSONObject()
                    runOnUiThread { done(parsed, null) }
                }
            } catch (e: Exception) { runOnUiThread { done(null, e.message ?: "Koneksi gagal") } }
        }
    }
}
