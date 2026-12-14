const app = document.getElementById('app');
const rememberKey = 'bbmate-remember-session';

function readRememberPreference() {
  try {
    return window.localStorage.getItem(rememberKey) !== 'false';
  } catch {
    return true;
  }
}

let rememberSession = readRememberPreference();
let activeUserId = null;
let loadSequence = 0;

function getSessionStorage() {
  return rememberSession ? window.localStorage : window.sessionStorage;
}

const authStorage = {
  getItem: async (key) => getSessionStorage().getItem(key),
  setItem: async (key, value) => {
    getSessionStorage().setItem(key, value);
    (rememberSession ? window.sessionStorage : window.localStorage).removeItem(key);
  },
  removeItem: async (key) => {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  }
};

function showLogin(message = '') {
  activeUserId = null;
  loadSequence += 1;
  app.innerHTML = `
    <main class="bbm-setup-screen">
      <form class="bbm-setup-body app-login-form" id="loginForm">
        <div class="login-spacer" aria-hidden="true"></div>
        <div class="bbm-setup-logo-placeholder" role="img" aria-label="Logo BBM"></div>
        <h1 class="bbm-setup-title">Masuk ke BBM Nostalgia</h1>
        <p class="bbm-setup-text">Masuk menggunakan email dan password untuk melanjutkan.</p>
        <label class="login-label" for="email">Email</label>
        <input class="bbm-setup-name-input login-input" id="email" name="email" type="email" placeholder="nama@email.com" autocomplete="email" required>
        <label class="login-label" for="password">Password</label>
        <input class="bbm-setup-name-input login-input" id="password" name="password" type="password" placeholder="Password" autocomplete="current-password" minlength="6" required>
        <label class="remember-option" for="rememberSession">
          <input id="rememberSession" name="rememberSession" type="checkbox">
          <span>Ingat saya</span>
        </label>
        <p class="login-note" id="authNote" role="status" aria-live="polite"></p>
        <div class="login-spacer" aria-hidden="true"></div>
        <button class="bbm-setup-btn login-submit" id="signInBtn" type="submit">Masuk</button>
      </form>
      <footer class="bbm-setup-footer login-footer">
        <span>BBM Nostalgia</span>
      </footer>
    </main>`;

  const form = document.getElementById('loginForm');
  const rememberCheckbox = document.getElementById('rememberSession');
  const note = document.getElementById('authNote');
  const submitButton = document.getElementById('signInBtn');
  rememberCheckbox.checked = rememberSession;
  note.textContent = message || (rememberSession
    ? 'Sesi login akan disimpan di browser ini.'
    : 'Sesi login hanya disimpan sementara di tab ini.');

  rememberCheckbox.addEventListener('change', () => {
    const nextPreference = rememberCheckbox.checked;
    try {
      const source = nextPreference ? window.sessionStorage : window.localStorage;
      const target = nextPreference ? window.localStorage : window.sessionStorage;
      const authKeys = Object.keys(source).filter((key) => key.startsWith('sb-') && key.endsWith('-auth-token'));
      for (const key of authKeys) {
        const value = source.getItem(key);
        if (value !== null) target.setItem(key, value);
      }
      window.localStorage.setItem(rememberKey, String(nextPreference));
      rememberSession = nextPreference;
      for (const key of authKeys) source.removeItem(key);
      note.textContent = rememberSession
        ? 'Sesi login akan disimpan di browser ini.'
        : 'Sesi login hanya disimpan sementara di tab ini.';
    } catch {
      rememberCheckbox.checked = rememberSession;
      note.textContent = 'Pengaturan penyimpanan sesi tidak dapat diperbarui di browser ini.';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!form.reportValidity()) return;

    submitButton.disabled = true;
    submitButton.textContent = 'Memasuki…';
    note.textContent = 'Memeriksa akun…';
    try {
      const { data, error } = await window.bbmSupabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await showChats(data.user);
    } catch (error) {
      const detail = String(error?.message || '').toLowerCase();
      if (detail.includes('invalid login credentials') || detail.includes('invalid credentials')) {
        note.textContent = 'Email atau password salah. Periksa kembali lalu coba lagi.';
      } else if (detail.includes('email not confirmed')) {
        note.textContent = 'Email belum dikonfirmasi. Periksa kotak masuk untuk tautan konfirmasi.';
      } else if (detail.includes('fetch') || detail.includes('network') || detail.includes('timeout')) {
        note.textContent = 'Koneksi bermasalah. Periksa internet lalu coba masuk lagi.';
      } else {
        note.textContent = 'Login belum berhasil. Periksa email dan password, lalu coba lagi.';
      }
    } finally {
      if (submitButton.isConnected) {
        submitButton.disabled = false;
        submitButton.textContent = 'Masuk';
      }
    }
  });
}

function createChatShell() {
  app.innerHTML = `
    <header class="bbm-actionbar chat-actionbar">
      <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title">BBM</div></div>
      <button class="sign-out" id="signOutBtn" type="button">Keluar</button>
    </header>
    <main class="bbm-screen-body bbm-chat-list" id="chatList" aria-live="polite">
      <p class="bbm-chat-loading">Memuat obrolan…</p>
    </main>
    <nav class="bbm-tab-bar" aria-label="Navigasi BBM">
      <div class="bbm-tab active" aria-current="page"><img src="assets/tabicons/ic_tab_chats.png" alt=""><span>Obrolan</span></div>
      <div class="bbm-tab"><img src="assets/tabicons/ic_tab_contacts.png" alt=""><span>Kontak</span></div>
      <div class="bbm-tab"><img src="assets/tabicons/ic_tab_groups.png" alt=""><span>Grup</span></div>
      <div class="bbm-tab"><img src="assets/tabicons/ic_tab_updates.png" alt=""><span>Pembaruan</span></div>
      <div class="bbm-tab"><img src="assets/tabicons/ic_tab_invites.png" alt=""><span>Undangan</span></div>
    </nav>`;

  document.getElementById('signOutBtn').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const { error } = await window.bbmSupabase.auth.signOut();
      if (error) throw error;
      showLogin();
    } catch (error) {
      button.disabled = false;
      showChatError(`Gagal keluar: ${error?.message || 'Coba lagi.'}`);
    }
  });
}

function showChatError(message) {
  const list = document.getElementById('chatList');
  if (!list) return;
  const error = document.createElement('p');
  error.className = 'bbm-chat-error';
  error.setAttribute('role', 'alert');
  error.textContent = message;
  list.replaceChildren(error);
}

function initials(name) {
  return String(name || 'BBM')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'BBM';
}

function formatChatTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  return date.toDateString() === now.toDateString()
    ? date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function renderChatRows(friends, messages, userId) {
  const list = document.getElementById('chatList');
  if (!list) return;
  if (friends.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bbm-chat-empty';
    empty.textContent = 'Belum ada kontak yang terhubung untuk memulai obrolan.';
    list.replaceChildren(empty);
    return;
  }

  const latestByFriend = new Map();
  for (const message of messages) {
    const friendId = message.sender_id === userId ? message.recipient_id : message.sender_id;
    if (!latestByFriend.has(friendId)) latestByFriend.set(friendId, message);
  }
  const rows = friends.map((friend) => ({
    friend,
    latest: latestByFriend.get(friend.id) || null
  })).sort((a, b) => {
    const aTime = a.latest ? Date.parse(a.latest.created_at) : 0;
    const bTime = b.latest ? Date.parse(b.latest.created_at) : 0;
    if (aTime !== bTime) return bTime - aTime;
    return (a.friend.display_name || '').localeCompare(b.friend.display_name || '', 'id');
  });

  const fragment = document.createDocumentFragment();
  for (const { friend, latest } of rows) {
    const name = friend.display_name || 'Pengguna BBM';
    const row = document.createElement('div');
    row.className = 'bbm-chat-row';
    row.setAttribute('role', 'listitem');

    const avatar = document.createElement('div');
    avatar.className = 'bbm-chat-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = initials(name);

    const body = document.createElement('div');
    body.className = 'bbm-chat-row-body';
    const title = document.createElement('div');
    title.className = 'bbm-chat-title';
    title.textContent = name;
    const preview = document.createElement('div');
    preview.className = 'bbm-chat-subtitle';
    preview.textContent = latest
      ? (latest.body || 'Lampiran')
      : 'Mulai obrolan';
    body.append(title, preview);

    const time = document.createElement('div');
    time.className = 'bbm-chat-date';
    time.textContent = latest ? formatChatTime(latest.created_at) : '';
    row.append(avatar, body, time);
    fragment.append(row);
  }
  list.replaceChildren(fragment);
}

async function showChats(user) {
  if (!user) {
    showLogin();
    return;
  }
  const changedUser = activeUserId !== user.id;
  activeUserId = user.id;
  const sequence = ++loadSequence;
  if (changedUser || !document.getElementById('chatList')) createChatShell();

  try {
    const { data: relationships, error: relationshipsError } = await window.bbmSupabase
      .from('friendships')
      .select('user_id,friend_id')
      .eq('status', 'accepted')
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);
    if (relationshipsError) throw relationshipsError;
    if (sequence !== loadSequence || activeUserId !== user.id) return;

    const friendIds = [...new Set((relationships || []).map((relationship) => (
      relationship.user_id === user.id ? relationship.friend_id : relationship.user_id
    )).filter((id) => id && id !== user.id))];
    if (friendIds.length === 0) {
      renderChatRows([], [], user.id);
      return;
    }

    const [profilesResult, messagesResult] = await Promise.all([
      window.bbmSupabase.from('profiles').select('id,display_name').in('id', friendIds),
      window.bbmSupabase.from('messages')
        .select('sender_id,recipient_id,body,created_at')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(1000)
    ]);
    if (profilesResult.error) throw profilesResult.error;
    if (messagesResult.error) throw messagesResult.error;
    if (sequence !== loadSequence || activeUserId !== user.id) return;

    const allowedFriends = new Set(friendIds);
    const friends = (profilesResult.data || []).filter((profile) => allowedFriends.has(profile.id));
    const messages = (messagesResult.data || []).filter((message) => {
      const peerId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
      return allowedFriends.has(peerId);
    });
    renderChatRows(friends, messages, user.id);
  } catch (error) {
    if (sequence === loadSequence && activeUserId === user.id) {
      showChatError(`Obrolan tidak dapat dimuat: ${error?.message || 'Periksa koneksi dan akses Supabase.'}`);
    }
  }
}

async function start() {
  if (!window.supabase?.createClient) {
    document.getElementById('authNote').textContent = 'Supabase SDK tidak dapat dimuat. Periksa koneksi internet.';
    return;
  }
  if (!window.BBM_CONFIG?.supabaseUrl || !window.BBM_CONFIG?.supabaseAnonKey) {
    document.getElementById('authNote').textContent = 'Konfigurasi Supabase tidak tersedia.';
    return;
  }

  window.bbmSupabase = window.supabase.createClient(
    window.BBM_CONFIG.supabaseUrl,
    window.BBM_CONFIG.supabaseAnonKey,
    {
      auth: {
        storage: authStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );
  showLogin();

  window.bbmSupabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      showLogin();
    } else if (event === 'SIGNED_IN' && session?.user) {
      window.setTimeout(() => showChats(session.user), 0);
    }
  });

  try {
    const { data, error } = await window.bbmSupabase.auth.getSession();
    if (error) throw error;
    if (data.session?.user) await showChats(data.session.user);
  } catch (error) {
    document.getElementById('authNote').textContent =
      `Tidak dapat memeriksa sesi. Periksa koneksi lalu coba masuk lagi. ${error?.message || ''}`.trim();
  }
}

start();
