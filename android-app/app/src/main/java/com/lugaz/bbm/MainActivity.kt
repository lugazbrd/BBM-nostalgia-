package com.lugaz.bbm

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import androidx.core.content.FileProvider
import java.io.File
import java.util.UUID
import android.app.AlertDialog
import android.os.Bundle
import android.os.Handler
import android.os.Looper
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
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private val PICK_ATTACHMENT = 4107
    private var attachmentTargetPeer = ""
    private val client = OkHttpClient()
    private val worker = Executors.newSingleThreadExecutor()
    private val uiHandler = Handler(Looper.getMainLooper())
    private var activeChatId = ""
    private var refreshRunnable: Runnable? = null
    private var token = ""
    private var refreshToken = ""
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
    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
    private fun toast(s: String) = runOnUiThread { Toast.makeText(this, s, Toast.LENGTH_LONG).show() }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == PICK_ATTACHMENT && resultCode == Activity.RESULT_OK) {
            val uri = data?.data ?: return
            val target = attachmentTargetPeer
            if (target.isNotBlank()) uploadAttachment(uri, target)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val session = getSharedPreferences("bbm_session", MODE_PRIVATE)
        token = session.getString("access_token", "").orEmpty()
        refreshToken = session.getString("refresh_token", "").orEmpty()
        userId = session.getString("user_id", "").orEmpty()
        if (token.isBlank() && refreshToken.isBlank()) { authScreen(); return }
        page = base().apply { gravity = Gravity.CENTER }
        page.addView(label("Memeriksa sesi BBM…", 15f, 0xff05658f.toInt()))
        setContentView(page)
        api("GET", "/auth/v1/user") { data, err ->
            val restoredId = (data as? JSONObject)?.optString("id").orEmpty()
            if (err == null && restoredId.isNotBlank()) {
                userId = restoredId
                session.edit().putString("user_id", userId).apply()
                home()
            } else {
                refreshSession { restored ->
                    if (restored) {
                        api("GET", "/auth/v1/user") { refreshedUser, refreshError ->
                            val id = (refreshedUser as? JSONObject)?.optString("id").orEmpty()
                            if (refreshError == null && id.isNotBlank()) {
                                userId = id; saveSession(); home()
                            } else { clearSession(); authScreen() }
                        }
                    } else { clearSession(); authScreen() }
                }
            }
        }
    }

    private fun refreshSession(done: (Boolean) -> Unit) {
        if (refreshToken.isBlank()) { done(false); return }
        api("POST", "/auth/v1/token?grant_type=refresh_token",
            JSONObject().put("refresh_token", refreshToken), authenticated = false) { data, err ->
            if (err != null || data !is JSONObject) { done(false); return@api }
            val newAccess = data.optString("access_token")
            val newRefresh = data.optString("refresh_token")
            if (newAccess.isBlank() || newRefresh.isBlank()) { done(false); return@api }
            token = newAccess
            refreshToken = newRefresh
            val returnedId = data.optJSONObject("user")?.optString("id").orEmpty()
            if (returnedId.isNotBlank()) userId = returnedId
            saveSession()
            done(true)
        }
    }

    private fun saveSession() {
        getSharedPreferences("bbm_session", MODE_PRIVATE).edit()
            .putString("access_token", token).putString("refresh_token", refreshToken)
            .putString("user_id", userId).apply()
    }

    private fun clearSession() {
        token = ""; refreshToken = ""; userId = ""
        getSharedPreferences("bbm_session", MODE_PRIVATE).edit().clear().apply()
    }

    override fun onDestroy() {
        stopChatRefresh()
        worker.shutdown()
        super.onDestroy()
    }

    private fun authScreen(register: Boolean = false) {
        page = base()
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(20), dp(18), dp(18))
            gravity = Gravity.CENTER_HORIZONTAL
            setBackgroundColor(0xfff3f6f8.toInt())
        }
        scroll.addView(content)

        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(15), dp(16), dp(15))
            background = GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                intArrayOf(0xff168fba.toInt(), 0xff05658f.toInt())
            ).apply { cornerRadius = dp(3).toFloat() }
        }
        header.addView(label("BBM", 27f, Color.WHITE, true))
        val brand = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), 0, 0, 0)
        }
        brand.addView(label("BBM Nostalgia", 19f, Color.WHITE, true))
        brand.addView(label("by Lugas Firdaus · Garut 🇮🇩", 11f, 0xffe7f5fb.toInt()))
        header.addView(brand)
        content.addView(header, LinearLayout.LayoutParams(-1, -2))

        content.addView(label(
            "Masih hafal PIN sendiri?\nAtau sudah lupa, sama seperti orang-orang di dalamnya?",
            16f, 0xff263238.toInt(), true
        ).apply {
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(25), dp(8), dp(20))
        })

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(15), dp(15), dp(15), dp(16))
            background = panel(Color.WHITE, 3f)
            elevation = dp(2).toFloat()
        }
        card.addView(label(
            if (register) "Daftar BBM Nostalgia" else "Masuk ke BBM",
            17f, 0xff075f89.toInt(), true
        ).apply {
            setPadding(dp(12), dp(11), dp(12), dp(11))
            background = panel(0xffe5f1f7.toInt(), 2f)
        })

        val mail = EditText(this).apply {
            hint = "Email"
            inputType = 33
            isSingleLine = true
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = panel(0xfff7f9fa.toInt(), 2f)
        }
        val pass = EditText(this).apply {
            hint = "Kata sandi"
            inputType = 129
            isSingleLine = true
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = panel(0xfff7f9fa.toInt(), 2f)
        }
        card.addView(mail, LinearLayout.LayoutParams(-1, dp(48)).apply { topMargin = dp(14) })
        card.addView(pass, LinearLayout.LayoutParams(-1, dp(48)).apply { topMargin = dp(9) })
        card.addView(action(if (register) "DAFTAR" else "MASUK") {
            val e = mail.text.toString().trim()
            val p = pass.text.toString()
            if (e.isBlank() || p.length < 6) {
                toast("Email dan kata sandi minimal 6 karakter.")
                return@action
            }
            val path = if (register) "/auth/v1/signup" else "/auth/v1/token?grant_type=password"
            api("POST", path, JSONObject().put("email", e).put("password", p), false) { data, err ->
                if (err != null || data !is JSONObject) {
                    toast(err ?: "Login gagal")
                    return@api
                }
                token = data.optString("access_token")
                refreshToken = data.optString("refresh_token")
                if (token.isBlank()) {
                    toast("Jika verifikasi email aktif, cek email lalu masuk.")
                    authScreen(false)
                } else {
                    userId = data.optJSONObject("user")?.optString("id").orEmpty()
                    saveSession()
                    home()
                }
            }
        }.apply {
            setPadding(dp(16), dp(13), dp(16), dp(13))
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) })

        card.addView(label(
            if (register) "Sudah punya akun? Masuk" else "Belum punya akun? Daftar",
            13f, 0xff087eaa.toInt()
        ).apply {
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(17), dp(8), dp(8))
            setOnClickListener { authScreen(!register) }
        })
        content.addView(card, LinearLayout.LayoutParams(-1, -2))

        content.addView(label(
            "Syarat & Ketentuan   |   Kebijakan Privasi   |   Disclaimer Hak Cipta",
            10f, 0xff087eaa.toInt()
        ).apply {
            gravity = Gravity.CENTER
            setPadding(dp(4), dp(24), dp(4), dp(8))
        })
        content.addView(label(
            "BBM Nostalgia adalah proyek independen, bukan aplikasi resmi BlackBerry atau BBM.\nMerek dagang dan aset terkait tetap milik pemilik masing-masing.",
            10f, 0xff78858c.toInt()
        ).apply { gravity = Gravity.CENTER; setPadding(dp(5), dp(3), dp(5), dp(8)) })

        page.addView(scroll, LinearLayout.LayoutParams(-1, -1))
        setContentView(page)
    }

    private fun home() {
        page = base()
        val bar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 9, 12, 9); background = resources.getDrawable(R.drawable.actionbar_background, theme) }
        bar.addView(label("BBM", 21f, Color.WHITE, true), LinearLayout.LayoutParams(0, -2, 1f))
        bar.addView(label("+", 25f, Color.WHITE, true).apply { setPadding(14, 0, 14, 0); setOnClickListener { addContact() } })
        bar.addView(label("⋮", 24f, Color.WHITE, true).apply { setOnClickListener { settingsScreen() } })
        page.addView(bar)
        body = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        page.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
        val nav = LinearLayout(this).apply { background = resources.getDrawable(R.drawable.actionbar_background_dark, theme); gravity = Gravity.CENTER }
        val tabs = listOf(
            Triple("Undangan", R.drawable.ic_tab_invites, "Undangan"),
            Triple("Pembaruan", R.drawable.ic_tab_updates, "Pembaruan"),
            Triple("Obrolan", R.drawable.ic_tab_chats, "Obrolan"),
            Triple("Kontak", R.drawable.ic_tab_contacts, "Kontak"),
            Triple("Grup", R.drawable.ic_tab_groups, "Grup")
        )
        tabs.forEach { (name, icon, caption) ->
            val item = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER; setPadding(2, 7, 2, 7)
                setOnClickListener { showTab(name) }
            }
            item.addView(ImageView(this).apply {
                setImageResource(icon); scaleType = ImageView.ScaleType.FIT_CENTER
            }, LinearLayout.LayoutParams(dp(28), dp(28)))
            item.addView(label(caption, 9f, Color.WHITE, true).apply { gravity = Gravity.CENTER })
            nav.addView(item, LinearLayout.LayoutParams(0, -2, 1f))
        }
        page.addView(nav); setContentView(page); showTab("Kontak")
        AppUpdater(this).checkForUpdate()
    }

    private fun showTab(tab: String) {
        stopChatRefresh()
        body.removeAllViews()
        body.addView(label(tab, 17f, 0xff05658f.toInt(), true).apply { setPadding(14, 12, 8, 8) })
        when (tab) {
            "Obrolan" -> showConversations()
            "Kontak" -> {
                if (tab == "Kontak") body.addView(action("+ Tambah Kontak") { addContact() })
                api("GET", "/rest/v1/friendships?select=user_id,friend_id,status&status=eq.accepted&or=(user_id.eq.$userId,friend_id.eq.$userId)") { rows, err ->
                    if (err != null || rows !is JSONArray) { toast(err ?: "Gagal memuat kontak"); return@api }
                    val ids = (0 until rows.length()).mapNotNull { i ->
                        val f = rows.optJSONObject(i) ?: return@mapNotNull null
                        if (f.optString("user_id") == userId) f.optString("friend_id") else f.optString("user_id")
                    }.filter { it.isNotBlank() }.distinct()
                    if (ids.isEmpty()) { body.addView(label("Belum ada kontak BBM. Tekan + untuk menambahkan teman.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 18, 16, 12) }); return@api }
                    val list = ids.joinToString(",") { "\"$it\"" }
                    api("GET", "/rest/v1/profiles?select=id,display_name,status&id=in.(" + list + ")") { profiles, e ->
                        if (e != null || profiles !is JSONArray) { toast(e ?: "Gagal membaca profil kontak"); return@api }
                        for (i in 0 until profiles.length()) {
                            val p = profiles.optJSONObject(i) ?: continue
                            val id = p.optString("id"); val name = p.optString("display_name", "Kontak BBM")
                            val row = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10); setOnClickListener { openChat(id, name) } }
                            row.addView(ImageView(this).apply { setImageResource(R.drawable.default_avatar); scaleType = ImageView.ScaleType.FIT_CENTER }, LinearLayout.LayoutParams(dp(40), dp(40)))
                            val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 0, 0, 0) }
                            col.addView(label(name, 14f, 0xff25343b.toInt(), true)); col.addView(label(p.optString("status", "Available"), 11f, 0xff7b898f.toInt()))
                            row.addView(col); body.addView(row)
                            body.addView(android.view.View(this).apply { setBackgroundColor(0xffe6ecef.toInt()) }, LinearLayout.LayoutParams(-1, 1))
                        }
                    }
                }
            }
            "Undangan" -> showInvites()
            "Pembaruan" -> showStatuses()
            "Grup" -> showGroups()
        }
    }

    private fun showConversations() {
        val filter = "or=(sender_id.eq.$userId,recipient_id.eq.$userId)"
        api("GET", "/rest/v1/messages?select=id,sender_id,recipient_id,body,message_type,created_at,retracted_at&$filter&order=created_at.desc&limit=500") { rows, err ->
            if (err != null || rows !is JSONArray) { toast(err ?: "Gagal memuat obrolan"); return@api }
            val latestByPeer = LinkedHashMap<String, JSONObject>()
            for (i in 0 until rows.length()) {
                val m = rows.optJSONObject(i) ?: continue
                val peer = if (m.optString("sender_id") == userId) m.optString("recipient_id") else m.optString("sender_id")
                if (peer.isNotBlank() && !latestByPeer.containsKey(peer)) latestByPeer[peer] = m
            }
            if (latestByPeer.isEmpty()) {
                body.addView(label("Belum ada percakapan. Mulai obrolan dari tab Kontak.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 18, 16, 12) })
                return@api
            }
            val inFilter = latestByPeer.keys.joinToString(",") { "\"" + it + "\"" }
            api("GET", "/rest/v1/profiles?select=id,display_name&id=in.($inFilter)") { profiles, profileError ->
                if (profileError != null || profiles !is JSONArray) { toast(profileError ?: "Gagal membaca nama kontak"); return@api }
                val names = HashMap<String, String>()
                for (i in 0 until profiles.length()) {
                    val p = profiles.optJSONObject(i) ?: continue
                    names[p.optString("id")] = p.optString("display_name", "Kontak BBM")
                }
                for ((peer, m) in latestByPeer) {
                    val mine = m.optString("sender_id") == userId
                    val preview = when {
                        !m.isNull("retracted_at") -> "Pesan ditarik"
                        m.optString("message_type") == "ping" || m.optString("body") == "[PING]" || m.optString("body") == "📣 PING!" -> "📣 Ping!"
                        else -> m.optString("body", "")
                    }
                    val created = m.optString("created_at")
                    val time = if (created.length >= 16) created.substring(11, 16) else ""
                    val row = LinearLayout(this).apply {
                        gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10)
                        setOnClickListener { openChat(peer, names[peer] ?: "Kontak BBM") }
                    }
                    row.addView(ImageView(this).apply { setImageResource(R.drawable.default_avatar); scaleType = ImageView.ScaleType.FIT_CENTER }, LinearLayout.LayoutParams(dp(40), dp(40)))
                    val details = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 0, 8, 0) }
                    details.addView(label(names[peer] ?: "Kontak BBM", 14f, 0xff25343b.toInt(), true))
                    details.addView(label((if (mine) "Anda: " else "") + preview, 12f, 0xff7b898f.toInt()))
                    row.addView(details, LinearLayout.LayoutParams(0, -2, 1f))
                    row.addView(label(time, 10f, 0xff7b898f.toInt()))
                    body.addView(row)
                    body.addView(android.view.View(this).apply { setBackgroundColor(0xffe6ecef.toInt()) }, LinearLayout.LayoutParams(-1, 1))
                }
            }
        }
    }
    private fun addContact() {
        val input = EditText(this).apply { hint = "Email atau PIN BBM teman"; inputType = 1 }
        AlertDialog.Builder(this).setTitle("Tambah Kontak BBM").setMessage("Masukkan email atau PIN BBM teman.").setView(input)
            .setNegativeButton("Batal", null).setPositiveButton("Kirim Undangan") { _, _ ->
                val email = input.text.toString().trim()
                if (email.isBlank()) { toast("Email belum diisi."); return@setPositiveButton }
                val lookupByPin = !email.contains("@")
                val lookupRpc = if (lookupByPin) "find_profile_by_pin" else "find_profile_by_email"
                val lookupArg = if (lookupByPin) "p_pin" else "p_email"
                api("POST", "/rest/v1/rpc/$lookupRpc", JSONObject().put(lookupArg, email)) { data, err ->
                    if (err != null || data !is JSONArray || data.length() == 0) { toast(err ?: "Akun tidak ditemukan."); return@api }
                    val target = data.optJSONObject(0)?.optString("id").orEmpty()
                    if (target.isBlank()) { toast("Data akun tidak valid."); return@api }
                    api("POST", "/rest/v1/friendships", JSONObject().put("user_id", userId).put("friend_id", target).put("status", "pending"), prefer = "return=minimal") { _, e ->
                        toast(if (e == null) "Undangan kontak dikirim." else "Gagal mengirim undangan: $e")
                    }
                }
            }.show()
    }

    private fun showInvites() {
        api("GET", "/rest/v1/friendships?select=id,user_id&friend_id=eq.$userId&status=eq.pending&order=created_at.desc") { rows, err ->
            if (err != null || rows !is JSONArray) { toast(err ?: "Gagal memuat undangan"); return@api }
            if (rows.length() == 0) body.addView(label("Tidak ada undangan baru.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 16, 16, 12) })
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                val friendshipId = row.optString("id"); val from = row.optString("user_id")
                api("GET", "/rest/v1/profiles?select=display_name&id=eq.$from") { p, _ ->
                    val name = if (p is JSONArray && p.length() > 0) p.optJSONObject(0)?.optString("display_name") ?: "Pengguna BBM" else "Pengguna BBM"
                    val line = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 8, 12, 8) }
                    line.addView(label(name, 14f, 0xff25343b.toInt(), true), LinearLayout.LayoutParams(0, -2, 1f))
                    line.addView(action("Terima") {
                        api("PATCH", "/rest/v1/friendships?id=eq.$friendshipId", JSONObject().put("status", "accepted"), prefer = "return=minimal") { _, failure ->
                            if (failure == null) { toast("Kontak ditambahkan."); showInvites() } else toast("Gagal menerima: $failure")
                        }
                    })
                    body.addView(line)
                }
            }
        }
    }

    private fun showStatuses() {
        val compose = EditText(this).apply { hint = "Apa yang sedang kamu lakukan?"; minLines = 2 }
        body.addView(compose)
        body.addView(action("Bagikan Pembaruan") {
            val value = compose.text.toString().trim()
            if (value.isBlank()) { toast("Status masih kosong."); return@action }
            api("POST", "/rest/v1/status_posts", JSONObject().put("user_id", userId).put("body", value), prefer = "return=minimal") { _, e ->
                if (e != null) toast("Gagal membagikan status: $e") else { toast("Pembaruan dibagikan."); showStatuses() }
            }
        })
        api("GET", "/rest/v1/status_posts?select=user_id,body,created_at&order=created_at.desc&limit=50") { rows, err ->
            if (err != null || rows !is JSONArray) { toast(err ?: "Gagal memuat pembaruan"); return@api }
            if (rows.length() == 0) {
                body.addView(label("Belum ada pembaruan.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 18, 16, 12) })
                return@api
            }
            val ids = (0 until rows.length()).mapNotNull { rows.optJSONObject(it)?.optString("user_id") }
                .filter { it.isNotBlank() }.distinct()
            val inFilter = ids.joinToString(",") { "\"$it\"" }
            api("GET", "/rest/v1/profiles?select=id,display_name&id=in.($inFilter)") { profiles, profileError ->
                if (profileError != null || profiles !is JSONArray) { toast(profileError ?: "Gagal membaca nama pembuat status"); return@api }
                val names = HashMap<String, String>()
                for (i in 0 until profiles.length()) {
                    val profile = profiles.optJSONObject(i) ?: continue
                    names[profile.optString("id")] = profile.optString("display_name", "Pengguna BBM")
                }
                for (i in 0 until rows.length()) {
                    val post = rows.optJSONObject(i) ?: continue
                    val item = LinearLayout(this).apply {
                        orientation = LinearLayout.VERTICAL
                        setPadding(14, 11, 14, 11)
                    }
                    item.addView(label(names[post.optString("user_id")] ?: "Pengguna BBM", 13f, 0xff087eaa.toInt(), true))
                    item.addView(label(post.optString("body"), 14f, 0xff25343b.toInt()).apply { setPadding(0, 5, 0, 4) })
                    item.addView(label(post.optString("created_at"), 10f, 0xff7b898f.toInt()))
                    body.addView(item)
                    body.addView(android.view.View(this).apply { setBackgroundColor(0xffe6ecef.toInt()) }, LinearLayout.LayoutParams(-1, 1))
                }
            }
        }
    }

    private fun showGroups() {
        body.addView(action("+ Buat Grup") {
            val name = EditText(this).apply { hint = "Nama grup"; isSingleLine = true }
            AlertDialog.Builder(this).setTitle("Grup Baru").setView(name).setNegativeButton("Batal", null)
                .setPositiveButton("Buat") { _, _ ->
                    val value = name.text.toString().trim()
                    if (value.isBlank()) { toast("Nama grup belum diisi."); return@setPositiveButton }
                    api("POST", "/rest/v1/chat_groups", JSONObject().put("name", value).put("owner_id", userId), prefer = "return=representation") { created, e ->
                        if (e != null || created !is JSONArray || created.length() == 0) { toast(e ?: "Grup gagal dibuat"); return@api }
                        val groupId = created.optJSONObject(0)?.optString("id").orEmpty()
                        api("POST", "/rest/v1/group_members", JSONObject().put("group_id", groupId).put("user_id", userId), prefer = "return=minimal") { _, failure ->
                            if (failure != null) toast("Grup dibuat, tetapi keanggotaan gagal: $failure") else { toast("Grup berhasil dibuat."); showGroups() }
                        }
                    }
                }.show()
        })
        api("GET", "/rest/v1/group_members?select=group_id&user_id=eq.$userId") { members, err ->
            if (err != null || members !is JSONArray) { toast(err ?: "Gagal memuat grup"); return@api }
            val ids = (0 until members.length()).mapNotNull { members.optJSONObject(it)?.optString("group_id") }.filter { it.isNotBlank() }
            if (ids.isEmpty()) { body.addView(label("Kamu belum bergabung ke grup.", 14f, 0xff7b898f.toInt()).apply { setPadding(16, 14, 16, 12) }); return@api }
            val list = ids.joinToString(",") { "\"$it\"" }
            api("GET", "/rest/v1/chat_groups?select=id,name,description&id=in.(" + list + ")") { groups, e ->
                if (e != null || groups !is JSONArray) { toast(e ?: "Gagal membaca grup"); return@api }
                for (i in 0 until groups.length()) {
                    val g = groups.optJSONObject(i) ?: continue
                    body.addView(label("▣  " + g.optString("name"), 14f, 0xff25343b.toInt(), true).apply { setPadding(14, 13, 10, 13); setOnClickListener { openGroupChat(g.optString("id"), g.optString("name")) } })
                }
            }
        }
    }

    private fun settingsScreen() {
        page = base()
        val header = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL; setPadding(14, 12, 14, 12)
            background = panel(0xff087eaa.toInt())
        }
        header.addView(label("Pengaturan", 19f, Color.WHITE, true))
        page.addView(header)
        val prefs = getSharedPreferences("bbm_settings", MODE_PRIVATE)
        val sound = Switch(this).apply {
            text = "Suara notifikasi"; isChecked = prefs.getBoolean("sound_enabled", true)
            setPadding(16, 14, 16, 14)
            setOnCheckedChangeListener { _, checked -> prefs.edit().putBoolean("sound_enabled", checked).apply() }
        }
        val vibration = Switch(this).apply {
            text = "Getar"; isChecked = prefs.getBoolean("vibration_enabled", true)
            setPadding(16, 14, 16, 14)
            setOnCheckedChangeListener { _, checked -> prefs.edit().putBoolean("vibration_enabled", checked).apply() }
        }
        page.addView(sound); page.addView(vibration)
        page.addView(action("Profil") { profileScreen() }.apply { setPadding(18, 14, 18, 14) })
        page.addView(action("Keluar dari BBM") { clearSession(); authScreen() }.apply {
            setPadding(18, 14, 18, 14); background = panel(0xffb23b36.toInt())
        })
        setContentView(page)
    }

    private fun profileScreen() {
        val name = EditText(this).apply { hint = "Nama tampilan"; isSingleLine = true }
        val status = EditText(this).apply { hint = "Status BBM"; isSingleLine = true }
        api("GET", "/rest/v1/profiles?select=display_name,status&id=eq.$userId") { rows, err ->
            if (err != null || rows !is JSONArray || rows.length() == 0) { toast(err ?: "Profil tidak ditemukan"); return@api }
            val p = rows.optJSONObject(0)!!
            name.setText(p.optString("display_name")); status.setText(p.optString("status"))
            api("POST", "/rest/v1/rpc/get_my_bbm_pin", JSONObject()) { pinValue, pinError ->
                if (pinError != null) { toast("PIN tidak dapat dimuat: $pinError"); return@api }
                val pin = pinValue as? String ?: "Tidak tersedia"
                val fields = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(18, 0, 18, 0); addView(name); addView(status) }
                AlertDialog.Builder(this).setTitle("Profil BBM").setMessage("PIN: $pin").setView(fields)
                    .setNegativeButton("Keluar") { _, _ -> clearSession(); authScreen() }
                    .setPositiveButton("Simpan") { _, _ ->
                        api("PATCH", "/rest/v1/profiles?id=eq.$userId", JSONObject().put("display_name", name.text.toString().trim()).put("status", status.text.toString().trim()), prefer = "return=minimal") { _, e ->
                            toast(if (e == null) "Profil diperbarui." else "Gagal menyimpan profil: $e")
                        }
                    }.show()
            }
        }
    }

    private fun openGroupChat(groupId: String, groupName: String) {
        stopChatRefresh()
        body.removeAllViews()
        val head = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10); background = resources.getDrawable(R.drawable.actionbar_background, theme) }
        head.addView(label(groupName, 16f, Color.WHITE, true), LinearLayout.LayoutParams(0, -2, 1f))
        head.addView(label("+", 22f, Color.WHITE, true).apply {
            setPadding(12, 0, 12, 0)
            setOnClickListener {
                val email = EditText(this@MainActivity).apply { hint = "Email anggota"; inputType = 33 }
                AlertDialog.Builder(this@MainActivity).setTitle("Undang ke Grup").setView(email)
                    .setNegativeButton("Batal", null).setPositiveButton("Undang") { _, _ ->
                        val value = email.text.toString().trim()
                        if (value.isBlank()) { toast("Email belum diisi."); return@setPositiveButton }
                        api("POST", "/rest/v1/rpc/add_group_member", JSONObject().put("p_group_id", groupId).put("p_email", value)) { _, e ->
                            toast(if (e == null) "Anggota grup ditambahkan." else "Undangan gagal: $e")
                        }
                    }.show()
            }
        })
        body.addView(head)
        val scroll = ScrollView(this)
        val messages = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 10, 10, 10); setBackgroundColor(0xffdfe3e5.toInt()) }
        scroll.addView(messages); body.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        val input = EditText(this).apply {
            hint = "Pesan grup"; isSingleLine = true; imeOptions = EditorInfo.IME_ACTION_SEND
            setOnEditorActionListener { _, actionId, _ ->
                if (actionId == EditorInfo.IME_ACTION_SEND) {
                    val value = text.toString().trim()
                    if (value.isNotEmpty()) {
                        api("POST", "/rest/v1/group_messages", JSONObject().put("group_id", groupId).put("sender_id", userId).put("body", value), prefer = "return=minimal") { _, e ->
                            if (e != null) toast("Pesan grup gagal dikirim: $e") else openGroupChat(groupId, groupName)
                        }
                        text.clear()
                    }
                    true
                } else false
            }
        }
        body.addView(input)
        activeChatId = "group:$groupId"
        refreshGroupMessages(messages, scroll, groupId)
        val refresh = object : Runnable {
            override fun run() {
                if (activeChatId != "group:$groupId") return
                refreshGroupMessages(messages, scroll, groupId)
                uiHandler.postDelayed(this, 5000)
            }
        }
        refreshRunnable = refresh
        uiHandler.postDelayed(refresh, 5000)
    }

    private fun refreshGroupMessages(messages: LinearLayout, scroll: ScrollView, groupId: String) {
        api("GET", "/rest/v1/group_messages?select=sender_id,body,created_at&group_id=eq.$groupId&order=created_at.asc&limit=100") { rows, err ->
            if (err != null || rows !is JSONArray || activeChatId != "group:$groupId") return@api
            messages.removeAllViews()
            for (i in 0 until rows.length()) {
                val m = rows.optJSONObject(i) ?: continue
                val mine = m.optString("sender_id") == userId
                val bubble = label(m.optString("body"), 14f, 0xff25343b.toInt()).apply {
                    setPadding(14, 10, 14, 10)
                    setBackgroundResource(if (mine) R.drawable.chat_bubble_outgoing else R.drawable.chat_bubble_incoming)
                }
                messages.addView(LinearLayout(this).apply {
                    gravity = if (mine) Gravity.END else Gravity.START
                    setPadding(0, 3, 0, 3); addView(bubble)
                })
            }
            scroll.post { scroll.fullScroll(ScrollView.FOCUS_DOWN) }
        }
    }

    private fun openChat(id: String, name: String) {
        stopChatRefresh()
        peerId = id; peerName = name; body.removeAllViews()
        val head = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL; setPadding(12, 10, 12, 10); background = panel(0xff087eaa.toInt()) }
        head.addView(label(name, 16f, Color.WHITE, true), LinearLayout.LayoutParams(0, -2, 1f))
        val ping = LinearLayout(this).apply { gravity = Gravity.CENTER; setPadding(8, 2, 4, 2); setOnClickListener { sendPing() } }
        ping.addView(ImageView(this).apply { setImageResource(R.drawable.ic_item_message_ping) }, LinearLayout.LayoutParams(dp(20), dp(20)))
        ping.addView(label("Ping", 12f, Color.WHITE, true).apply { setPadding(4, 0, 0, 0) })
        head.addView(ping)
        body.addView(head)
        val scroll = ScrollView(this)
        val messages = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(10, 10, 10, 10); setBackgroundColor(0xffdfe3e5.toInt()) }
        scroll.addView(messages); body.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        val input = EditText(this).apply {
            hint = "Masukkan pesan"; isSingleLine = true; imeOptions = EditorInfo.IME_ACTION_SEND
            background = resources.getDrawable(R.drawable.chat_input_background, theme)
            setPadding(dp(9), dp(5), dp(9), dp(5))
            setOnEditorActionListener { _, idAction, _ -> if (idAction == EditorInfo.IME_ACTION_SEND) { send(text.toString()); text.clear(); true } else false }
        }
        val composer = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(6), dp(4), dp(6), dp(4))
            background = resources.getDrawable(R.drawable.chat_bottom_bar_background, theme)
        }
        composer.addView(ImageView(this).apply {
            setImageResource(R.drawable.chat_attachment_button)
            scaleType = ImageView.ScaleType.FIT_CENTER
            setPadding(dp(7), dp(5), dp(7), dp(5))
            setOnClickListener {
                attachmentTargetPeer = id
                val picker = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                }
                try { startActivityForResult(picker, PICK_ATTACHMENT) }
                catch (_: Exception) { toast("Pemilih file tidak tersedia di perangkat ini.") }
            }
        }, LinearLayout.LayoutParams(dp(42), dp(42)))
        composer.addView(input, LinearLayout.LayoutParams(0, dp(38), 1f))
        composer.addView(TextView(this).apply {
            text = "Kirim"; textSize = 12f; setTextColor(0xff4b555a.toInt())
            gravity = Gravity.CENTER; setPadding(dp(9), dp(4), dp(9), dp(4))
            background = resources.getDrawable(R.drawable.chat_send_button, theme)
            setOnClickListener { val value = input.text.toString(); if (value.isNotBlank()) { send(value); input.text.clear() } }
        }, LinearLayout.LayoutParams(dp(54), dp(36)))
        body.addView(composer)
        activeChatId = id
        refreshPrivateMessages(messages, scroll, id)
        val refresh = object : Runnable {
            override fun run() {
                if (activeChatId != id) return
                refreshPrivateMessages(messages, scroll, id)
                uiHandler.postDelayed(this, 5000)
            }
        }
        refreshRunnable = refresh
        uiHandler.postDelayed(refresh, 5000)
    }

    private fun stopChatRefresh() {
        refreshRunnable?.let { uiHandler.removeCallbacks(it) }
        refreshRunnable = null
        activeChatId = ""
    }

    private fun refreshPrivateMessages(messages: LinearLayout, scroll: ScrollView, id: String) {
        val filter = "or=(and(sender_id.eq.$userId,recipient_id.eq.$id),and(sender_id.eq.$id,recipient_id.eq.$userId))"
        api("GET", "/rest/v1/messages?select=id,sender_id,body,message_type,created_at,delivered_at,read_at,retracted_at,attachment_path,attachment_name,attachment_type&$filter&order=created_at.asc&limit=100") { data, err ->
            if (err != null || data !is JSONArray || activeChatId != id) return@api
            messages.removeAllViews()
            val deliveredIds = JSONArray()
            for (i in 0 until data.length()) {
                val m = data.optJSONObject(i) ?: continue
                val mine = m.optString("sender_id") == userId
                if (!mine && m.isNull("delivered_at")) deliveredIds.put(m.optString("id"))
                if (!mine && m.isNull("read_at")) {
                    api("POST", "/rest/v1/rpc/mark_message_read", JSONObject().put("p_message_id", m.optString("id"))) { _, _ -> }
                }
                val bodyText = m.optString("body")
                val isPing = m.optString("message_type") == "ping" || bodyText == "[PING]" || bodyText == "📣 PING!"
                val attachmentPath = m.optString("attachment_path").takeIf { !m.isNull("attachment_path") && it.isNotBlank() }
                val attachmentName = m.optString("attachment_name").ifBlank { "Lampiran" }
                val attachmentType = m.optString("attachment_type").ifBlank { "application/octet-stream" }
                val textValue = when {
                    !m.isNull("retracted_at") -> "Pesan ditarik"
                    isPing -> "Ping!"
                    attachmentPath != null -> "📎 $attachmentName"
                    else -> bodyText
                }
                val bubbleContent = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    addView(LinearLayout(this@MainActivity).apply {
                        gravity = Gravity.CENTER_VERTICAL
                        if (isPing) addView(ImageView(this@MainActivity).apply {
                            setImageResource(R.drawable.ic_item_message_ping)
                        }, LinearLayout.LayoutParams(dp(22), dp(22)))
                        addView(label(textValue, 14f, 0xff25343b.toInt()).apply { setPadding(if (isPing) 6 else 0, 0, 0, 0) })
                    })
                    if (mine) {
                        val read = !m.isNull("read_at")
                        val delivered = !m.isNull("delivered_at")
                        val status = when { read -> "✓✓ Dibaca"; delivered -> "✓ Delivered"; else -> "✓ Terkirim" }
                        val statusColor = if (read) 0xff168fba.toInt() else if (delivered) 0xff4b8b68.toInt() else 0xff7b898f.toInt()
                        addView(label(status, 10f, statusColor).apply {
                            gravity = Gravity.END; setPadding(0, 3, 2, 0)
                        })
                    }
                }
                bubbleContent.setPadding(14, 9, 14, 8)
                bubbleContent.background = resources.getDrawable(
                    if (mine) R.drawable.chat_bubble_outgoing else R.drawable.chat_bubble_incoming, theme)
                if (attachmentPath != null && m.isNull("retracted_at")) {
                    bubbleContent.setOnClickListener { downloadAttachment(attachmentPath, attachmentName, attachmentType) }
                }
                if (mine && m.optString("message_type") == "text" && attachmentPath == null && m.isNull("retracted_at")) {
                    bubbleContent.setOnLongClickListener {
                        AlertDialog.Builder(this)
                            .setItems(arrayOf("Edit pesan", "Tarik pesan")) { _, choice ->
                                val messageId = m.optString("id")
                                if (choice == 0) {
                                    val editor = EditText(this).apply {
                                        setText(bodyText)
                                        minLines = 2
                                    }
                                    AlertDialog.Builder(this)
                                        .setTitle("Edit pesan")
                                        .setView(editor)
                                        .setNegativeButton("Batal", null)
                                        .setPositiveButton("Simpan") { _, _ ->
                                            val updated = editor.text.toString().trim()
                                            if (updated.isBlank()) {
                                                toast("Pesan tidak boleh kosong.")
                                            } else {
                                                api("POST", "/rest/v1/rpc/edit_message",
                                                    JSONObject().put("p_message_id", messageId).put("p_new_body", updated)) { _, failure ->
                                                    if (failure != null) toast("Pesan gagal diedit: $failure")
                                                    else refreshPrivateMessages(messages, scroll, id)
                                                }
                                            }
                                        }.show()
                                } else {
                                    AlertDialog.Builder(this)
                                        .setMessage("Tarik pesan ini dari percakapan?")
                                        .setNegativeButton("Batal", null)
                                        .setPositiveButton("Tarik") { _, _ ->
                                            api("POST", "/rest/v1/rpc/retract_message",
                                                JSONObject().put("p_message_id", messageId)) { _, failure ->
                                                if (failure != null) toast("Pesan gagal ditarik: $failure")
                                                else refreshPrivateMessages(messages, scroll, id)
                                            }
                                        }.show()
                                }
                            }.show()
                        true
                    }
                }
                messages.addView(LinearLayout(this).apply {
                    gravity = if (mine) Gravity.END else Gravity.START
                    setPadding(0, 3, 0, 3); addView(bubbleContent)
                })
            }
            if (deliveredIds.length() > 0) {
                api("POST", "/rest/v1/rpc/mark_message_delivered", JSONObject().put("p_ids", deliveredIds)) { _, _ -> }
            }
            scroll.post { scroll.fullScroll(ScrollView.FOCUS_DOWN) }
        }
    }

    private fun uploadAttachment(uri: Uri, recipientId: String) {
        worker.execute {
            try {
                val name = contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) cursor.getString(0) else null
                } ?: "attachment"
                val mime = contentResolver.getType(uri) ?: "application/octet-stream"
                val allowed = setOf("image/jpeg", "image/png", "image/webp", "image/gif",
                    "application/pdf", "text/plain", "application/zip", "application/octet-stream",
                    "audio/mpeg", "audio/ogg", "audio/webm")
                if (mime !in allowed) throw IOException("Jenis file tidak didukung: $mime")
                val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
                    ?: throw IOException("File tidak bisa dibaca")
                if (bytes.isEmpty()) throw IOException("File kosong")
                if (bytes.size > 10 * 1024 * 1024) throw IOException("Ukuran file maksimal 10 MB")
                val safeName = name.replace(Regex("[^A-Za-z0-9._-]"), "_").take(80).ifBlank { "attachment" }
                val path = "$userId/$recipientId/${UUID.randomUUID()}_$safeName"
                val request = Request.Builder()
                    .url(BuildConfig.SUPABASE_URL + "/storage/v1/object/chat-attachments/" + path)
                    .addHeader("apikey", BuildConfig.SUPABASE_KEY)
                    .addHeader("Authorization", "Bearer $token")
                    .addHeader("Content-Type", mime)
                    .addHeader("x-upsert", "false")
                    .post(bytes.toRequestBody(mime.toMediaType()))
                    .build()
                client.newCall(request).execute().use { response ->
                    val raw = response.body?.string().orEmpty()
                    if (!response.isSuccessful) throw IOException("Upload gagal (HTTP ${response.code}): ${raw.take(160)}")
                }
                val payload = JSONObject()
                    .put("sender_id", userId)
                    .put("recipient_id", recipientId)
                    .put("body", name.take(4000))
                    .put("message_type", "text")
                    .put("attachment_path", path)
                    .put("attachment_name", name)
                    .put("attachment_type", mime)
                runOnUiThread {
                    api("POST", "/rest/v1/messages", payload, prefer = "return=minimal") { _, error ->
                        if (error != null) toast("File terunggah tetapi pesan gagal disimpan: $error")
                        else {
                            toast("Lampiran terkirim.")
                            if (activeChatId == recipientId) openChat(recipientId, peerName)
                        }
                    }
                }
            } catch (e: Exception) {
                toast("Gagal mengirim lampiran: ${e.message ?: "kesalahan tidak diketahui"}")
            }
        }
    }

    private fun downloadAttachment(path: String, name: String, mime: String) {
        worker.execute {
            try {
                val encoded = path.split("/").joinToString("/") { Uri.encode(it) }
                val request = Request.Builder()
                    .url(BuildConfig.SUPABASE_URL + "/storage/v1/object/authenticated/chat-attachments/" + encoded)
                    .addHeader("apikey", BuildConfig.SUPABASE_KEY)
                    .addHeader("Authorization", "Bearer $token")
                    .build()
                val bytes = client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) throw IOException("Unduh gagal (HTTP ${response.code})")
                    response.body?.bytes() ?: throw IOException("File kosong")
                }
                val safeName = name.replace(Regex("[^A-Za-z0-9._-]"), "_").take(100).ifBlank { "attachment" }
                val folder = File(cacheDir, "chat_files").apply { mkdirs() }
                val file = File(folder, safeName)
                file.writeBytes(bytes)
                runOnUiThread {
                    try {
                        val contentUri = FileProvider.getUriForFile(this, "${BuildConfig.APPLICATION_ID}.fileprovider", file)
                        val view = Intent(Intent.ACTION_VIEW).apply {
                            setDataAndType(contentUri, mime)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        startActivity(view)
                    } catch (_: Exception) {
                        toast("File tersimpan di cache aplikasi, tetapi tidak ada aplikasi pembuka yang cocok.")
                    }
                }
            } catch (e: Exception) {
                toast("Gagal membuka lampiran: ${e.message ?: "kesalahan tidak diketahui"}")
            }
        }
    }

    private fun send(message: String) {
        if (message.isBlank() || peerId.isBlank()) return
        val payload = JSONObject().put("sender_id", userId).put("recipient_id", peerId)
            .put("body", message).put("message_type", "text")
        api("POST", "/rest/v1/messages", payload, prefer = "return=minimal") { _, err ->
            if (err != null) toast("Pesan gagal dikirim: $err") else openChat(peerId, peerName)
        }
    }

    private fun sendPing() {
        if (peerId.isBlank()) return
        val payload = JSONObject().put("sender_id", userId).put("recipient_id", peerId)
            .put("body", "").put("message_type", "ping")
        api("POST", "/rest/v1/messages", payload, prefer = "return=minimal") { _, err ->
            if (err != null) toast("Ping gagal dikirim: $err") else {
                toast("Ping terkirim!")
                openChat(peerId, peerName)
            }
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
                    val parsed: Any = if (raw.isBlank()) JSONObject() else org.json.JSONTokener(raw).nextValue()
                    runOnUiThread { done(parsed, null) }
                }
            } catch (e: Exception) { runOnUiThread { done(null, e.message ?: "Koneksi gagal") } }
        }
    }
}
