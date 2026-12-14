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
let passwordRecoveryMode = false;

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
        <button class="bbm-setup-btn login-submit" id="signUpBtn" type="button">Daftar akun baru</button>
        <button class="bbm-setup-link" id="forgotPasswordBtn" type="button">Lupa password?</button>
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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void authenticate('signin');
  });
  document.getElementById('signUpBtn').addEventListener('click', () => void authenticate('signup'));
  document.getElementById('forgotPasswordBtn').addEventListener('click', () => void requestPasswordReset());
}

function authErrorText(error, mode) {
  const message = String(error?.message || '').toLowerCase();
  if (mode === 'signin') {
    if (message.includes('invalid login credentials') || message.includes('invalid email or password') || message.includes('invalid credentials')) {
      return 'Email atau password salah. Periksa kembali, lalu coba lagi.';
    }
    if (message.includes('email not confirmed')) return 'Email belum dikonfirmasi. Periksa kotak masuk untuk tautan konfirmasi.';
    if (message.includes('too many requests') || message.includes('rate limit')) return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.';
    if (message.includes('fetch') || message.includes('network') || message.includes('timeout')) return 'Koneksi bermasalah. Periksa internet, lalu coba masuk lagi.';
    return 'Login belum berhasil. Periksa email dan password, lalu coba lagi.';
  }
  if (message.includes('already registered') || message.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk atau gunakan fitur lupa password.';
  }
  if (message.includes('password should be at least') || message.includes('weak password')) {
    return 'Password terlalu lemah. Gunakan password yang lebih kuat.';
  }
  if (message.includes('fetch') || message.includes('network') || message.includes('timeout')) {
    return 'Koneksi bermasalah. Periksa internet, lalu coba daftar lagi.';
  }
  return 'Pendaftaran belum berhasil. Periksa data dan coba lagi.';
}

async function authenticate(mode) {
  const email = document.getElementById('email')?.value.trim() || '';
  const password = document.getElementById('password')?.value || '';
  const note = document.getElementById('authNote');
  if (!email || password.length < 6) {
    if (note) note.textContent = 'Masukkan email dan password minimal 6 karakter.';
    return;
  }
  const button = document.getElementById(mode === 'signup' ? 'signUpBtn' : 'signInBtn');
  if (!button || !note) return;
  button.disabled = true;
  button.textContent = mode === 'signup' ? 'Mendaftarkan…' : 'Memasuki…';
  note.textContent = mode === 'signup' ? 'Membuat akun…' : 'Memeriksa akun…';
  try {
    const result = mode === 'signup'
      ? await window.bbmSupabase.auth.signUp({ email, password })
      : await window.bbmSupabase.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    if (mode === 'signup' && !result.data.session) {
      note.textContent = 'Akun berhasil dibuat. Periksa email untuk konfirmasi, lalu masuk.';
      return;
    }
    await showChats(result.data.user);
  } catch (error) {
    if (note.isConnected) note.textContent = authErrorText(error, mode);
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = mode === 'signup' ? 'Daftar akun baru' : 'Masuk';
    }
  }
}

async function requestPasswordReset() {
  const email = document.getElementById('email')?.value.trim() || '';
  const note = document.getElementById('authNote');
  const button = document.getElementById('forgotPasswordBtn');
  if (!email || !email.includes('@')) {
    if (note) note.textContent = 'Masukkan email akun terlebih dahulu.';
    return;
  }
  button.disabled = true;
  button.textContent = 'Mengirim tautan…';
  try {
    const { error } = await window.bbmSupabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}?reset=1`
    });
    if (error) throw error;
    if (note?.isConnected) note.textContent = 'Jika email terdaftar, tautan reset password akan dikirim. Periksa Inbox dan Spam.';
  } catch (error) {
    if (note?.isConnected) note.textContent = `Gagal mengirim tautan reset: ${error?.message || 'Coba lagi.'}`;
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.textContent = 'Lupa password?';
    }
  }
}

function isPasswordRecoveryRoute() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return query.get('reset') === '1' || hash.get('type') === 'recovery';
}

function renderPasswordReset() {
  app.innerHTML = `
    <main class="bbm-setup-screen">
      <form class="bbm-setup-body app-login-form" id="resetPasswordForm">
        <div class="login-spacer" aria-hidden="true"></div>
        <div class="bbm-setup-logo-placeholder" role="img" aria-label="Logo BBM"></div>
        <h1 class="bbm-setup-title">Atur password baru</h1>
        <p class="bbm-setup-text">Buat password baru untuk akun BBM Nostalgia.</p>
        <label class="login-label" for="newPassword">Password baru</label>
        <input class="bbm-setup-name-input login-input" id="newPassword" type="password" placeholder="Minimal 6 karakter" minlength="6" autocomplete="new-password" required>
        <label class="login-label" for="confirmPassword">Ulangi password baru</label>
        <input class="bbm-setup-name-input login-input" id="confirmPassword" type="password" placeholder="Ulangi password baru" minlength="6" autocomplete="new-password" required>
        <p class="login-note" id="resetNote" role="status" aria-live="polite">Gunakan password yang tidak dipakai di akun lain.</p>
        <div class="login-spacer" aria-hidden="true"></div>
        <button class="bbm-setup-btn login-submit" id="saveNewPassword" type="submit">Simpan password</button>
      </form>
      <footer class="bbm-setup-footer login-footer"><span>BBM Nostalgia</span></footer>
    </main>`;
  const form = document.getElementById('resetPasswordForm');
  const note = document.getElementById('resetNote');
  const button = document.getElementById('saveNewPassword');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const password = document.getElementById('newPassword').value;
    if (password !== document.getElementById('confirmPassword').value) {
      note.textContent = 'Kedua password belum sama.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      const { data, error } = await window.bbmSupabase.auth.updateUser({ password });
      if (error) throw error;
      passwordRecoveryMode = false;
      history.replaceState({}, document.title, window.location.pathname);
      note.textContent = 'Password berhasil diperbarui.';
      await showChats(data.user);
    } catch (error) {
      note.textContent = `Gagal memperbarui password: ${error?.message || 'Tautan mungkin kedaluwarsa. Minta tautan reset baru.'}`;
      button.disabled = false;
      button.textContent = 'Simpan password';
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
      passwordRecoveryMode = false;
      showLogin();
    } else if (event === 'PASSWORD_RECOVERY') {
      passwordRecoveryMode = true;
      renderPasswordReset();
    } else if (event === 'SIGNED_IN' && session?.user) {
      if (!passwordRecoveryMode) window.setTimeout(() => showChats(session.user), 0);
    }
  });

  try {
    const { data, error } = await window.bbmSupabase.auth.getSession();
    if (error) throw error;
    if (isPasswordRecoveryRoute()) {
      if (data.session?.user) {
        passwordRecoveryMode = true;
        renderPasswordReset();
      } else {
        showLogin('Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan reset baru.');
      }
    } else if (data.session?.user) {
      await showChats(data.session.user);
    }
  } catch (error) {
    document.getElementById('authNote').textContent =
      `Tidak dapat memeriksa sesi. Periksa koneksi lalu coba masuk lagi. ${error?.message || ''}`.trim();
  }
}

start();
