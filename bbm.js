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
let currentTab = 'chats';
let friends = [];
let recentMessages = [];
let activeChatId = null;
let chatLoadSequence = 0;
let conversationChannel = null;
let privateOffset = 0;
const privatePageSize = 50;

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

const BBM_EMOTICONS = [
  ['0x01', ':)'], ['0x02', ';)'], ['0x03', ':D'], ['0x04', '=D'], ['0x05', '=))'],
  ['0x06', '({})'], ['0x07', '\\=D/'], ['0x08', '<=-P'], ['0x09', ':P'], ['0x0a', ';;)'],
  ['0x0b', '<3<3'], ['0x0c', ':*'], ['0x0d', ':|'], ['0x0e', '/:)'], ['0x0f', ':>'],
  ['0x10', '3-|'], ['0x12', '>:/'], ['0x13', '*EYESROLLING*'], ['0x14', ':]Y'], ['0x15', ':S'],
  ['0x16', ':&'], ['0x17', ':]XX'], ['0x18', ':('], ['0x19', ":'("], ['0x1a', '>:O'],
  ['0x1b', ':$'], ['0x1c', '#:-S'], ['0x1d', ':/'], ['0x1e', ':O'], ['0x1f', 'X_X'],
  ['0x20', '(=|'], ['0x21', ':X'], ['0x22', 'O:)'], ['0x23', '>=)'], ['0x24', '*NERD*'],
  ['0x25', 'B-)'], ['0x26', '=)]'], ['0x27', '=]MIN'], ['0x28', '=-C'], ['0x29', '~O)'],
  ['0x2a', '*BEER*'], ['0x2b', '*WINE*'], ['0x2c', '*DINE*'], ['0x2d', '@>--'], ['0x2e', '*GIFT*'],
  ['0x2f', '*BDAY*'], ['0x30', '(*)'], ['0x31', '*FLY*'], ['0x32', '=]()'], ['0x33', '*MUSIC*'],
  ['0x34', '=-?'], ['0x35', '*...*'], ['0x36', '(Y)'], ['0x37', '(N)'], ['0x38', '<3'],
  ['0x39', '</3'], ['0x3c', '|:O|'], ['0x3d', '\\M/'], ['0x41', '|-)'], ['0x42', '!-)'],
  ['0x43', '8-}'], ['0x44', ':G'], ['0x45', 'X-O'], ['0x46', '~:-)'], ['0x48', ':E>'],
  ['0x4c', '*SNOW*'], ['0x4d', '*SUN*'], ['0x4e', '*RAIN*'], ['0x4f', '*STORM*'], ['0x53', '*PIC*'],
  ['0x55', '*BULB*'], ['0x58', '*GTG*'], ['0x5b', '*BLANK*']
];

function showLogin(message = '') {
  activeUserId = null;
  activeChatId = null;
  removeConversationChannel();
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
    <header class="bbm-actionbar chat-actionbar" id="actionBar">
      <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title" id="screenTitle">Obrolan</div></div>
      <button class="sign-out" id="signOutBtn" type="button">Keluar</button>
    </header>
    <main class="bbm-screen-body bbm-chat-list" id="chatList" aria-live="polite" role="list">
      <p class="bbm-chat-loading">Memuat obrolan…</p>
    </main>
    <main class="bbm-screen-body bbm-chat-screen" id="conversation" aria-live="polite" hidden></main>
    <div id="emojiPanel" hidden>
      <div class="bbm-emoticon-picker" id="emojiGrid"></div>
      <div class="bbm-emoticon-footer" aria-hidden="true">
        <img src="assets/inputbar/emoticon_page_selected.png" alt="">
        <img src="assets/inputbar/emoticon_page_unselected.png" alt="">
        <img src="assets/inputbar/emoticon_page_unselected.png" alt="">
      </div>
    </div>
    <div class="bbm-input-bar" id="composer" hidden>
      <button class="bbm-input-emoticon-btn" id="emojiToggle" type="button" aria-label="Buka emotikon">
        <img src="assets/inputbar/emoticon_button.png" alt="">
      </button>
      <input id="messageInput" type="text" placeholder="Ketik pesan…" autocomplete="off">
      <button class="ping-button" id="pingBtn" type="button">PING</button>
      <button class="send-button" id="sendBtn" type="button" aria-label="Kirim pesan">➤</button>
    </div>
    <audio id="pingSound" src="assets/sounds/beep.ogg" preload="auto"></audio>
    <nav class="bbm-tab-bar" aria-label="Navigasi BBM">
      <button class="bbm-tab active" type="button" data-tab="chats" aria-current="page"><img src="assets/tabicons/ic_tab_chats.png" alt=""><span>Obrolan</span></button>
      <button class="bbm-tab" type="button" data-tab="contacts"><img src="assets/tabicons/ic_tab_contacts.png" alt=""><span>Kontak</span></button>
      <button class="bbm-tab" type="button" data-tab="groups"><img src="assets/tabicons/ic_tab_groups.png" alt=""><span>Grup</span></button>
      <button class="bbm-tab" type="button" data-tab="feeds"><img src="assets/tabicons/ic_tab_updates.png" alt=""><span>Pembaruan</span></button>
      <button class="bbm-tab" type="button" data-tab="invites"><img src="assets/tabicons/ic_tab_invites.png" alt=""><span>Undangan</span></button>
    </nav>`;

  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => void switchTab(button.dataset.tab));
  });
  document.getElementById('sendBtn').addEventListener('click', () => void sendMsg());
  document.getElementById('pingBtn').addEventListener('click', () => void sendPing());
  document.getElementById('emojiToggle').addEventListener('click', () => {
    const panel = document.getElementById('emojiPanel');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) renderEmojiPicker();
  });
  document.getElementById('messageInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMsg();
    }
  });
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

function switchTab(tab) {
  const labels = {
    chats: 'Obrolan',
    contacts: 'Kontak',
    groups: 'Grup',
    feeds: 'Pembaruan',
    invites: 'Undangan'
  };
  if (!Object.hasOwn(labels, tab)) return;
  currentTab = tab;
  activeChatId = null;
  chatLoadSequence += 1;
  removeConversationChannel();
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const emojiPanel = document.getElementById('emojiPanel');
  const nav = document.querySelector('.bbm-tab-bar');
  const actionBar = document.getElementById('actionBar');
  if (conversation) conversation.hidden = true;
  if (composer) composer.hidden = true;
  if (emojiPanel) emojiPanel.hidden = true;
  if (nav) nav.hidden = false;
  if (actionBar) {
    actionBar.innerHTML = `
      <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title" id="screenTitle">${labels[tab]}</div></div>
      <button class="sign-out" id="signOutBtn" type="button">Keluar</button>`;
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
  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tab);
    if (button.dataset.tab === tab) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  renderTabContent();
}

function renderTabContent() {
  const list = document.getElementById('chatList');
  if (!list) return;
  if (currentTab === 'chats') {
    renderChatRows(friends, recentMessages, activeUserId);
    return;
  }
  if (currentTab === 'contacts') {
    renderContacts();
    return;
  }
  const empty = document.createElement('p');
  empty.className = 'bbm-chat-empty';
  empty.textContent = currentTab === 'groups'
    ? 'Grup BBM akan tampil di sini.'
    : currentTab === 'feeds'
      ? 'Pembaruan teman akan tampil di sini.'
      : 'Undangan dan permintaan kontak akan tampil di sini.';
  list.replaceChildren(empty);
}

function renderContacts() {
  const list = document.getElementById('chatList');
  if (!list) return;
  const contacts = friends.filter((friend) => friend.status === 'accepted');
  if (contacts.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bbm-chat-empty';
    empty.textContent = 'Belum ada kontak.';
    list.replaceChildren(empty);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const friend of contacts) {
    const row = document.createElement('div');
    row.className = 'bbm-contact-row';
    row.setAttribute('role', 'listitem');
    row.tabIndex = 0;
    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'bbm-contact-avatar-wrap';
    const avatar = document.createElement('div');
    avatar.className = 'bbm-contact-avatar';
    avatar.textContent = initials(friend.display_name);
    avatarWrap.append(avatar);
    const copy = document.createElement('div');
    copy.className = 'bbm-contact-text';
    const title = document.createElement('div');
    title.className = 'bbm-contact-title';
    title.textContent = friend.display_name || 'Pengguna BBM';
    const subtitle = document.createElement('div');
    subtitle.className = 'bbm-contact-subtitle';
    subtitle.textContent = friend.status_text || friend.status || 'Tersedia';
    copy.append(title, subtitle);
    row.append(avatarWrap, copy);
    row.addEventListener('click', () => void openChat(friend.id));
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void openChat(friend.id);
      }
    });
    fragment.append(row);
  }
  list.replaceChildren(fragment);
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
  const acceptedFriends = friends.filter((friend) => friend.status === 'accepted');
  if (acceptedFriends.length === 0) {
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
  const rows = acceptedFriends.map((friend) => ({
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
    row.tabIndex = 0;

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
    row.addEventListener('click', () => void openChat(friend.id));
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void openChat(friend.id);
      }
    });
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

    const allRelationships = relationships || [];
    const friendIds = [...new Set(allRelationships.map((relationship) => (
      relationship.user_id === user.id ? relationship.friend_id : relationship.user_id
    )).filter((id) => id && id !== user.id))];
    if (friendIds.length === 0) {
      friends = [];
      recentMessages = [];
      renderTabContent();
      return;
    }

    const [profilesResult, messagesResult] = await Promise.all([
      window.bbmSupabase.from('profiles').select('id,display_name,avatar_url,status,status_text').in('id', friendIds),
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
    const linksByFriend = new Map();
    for (const relationship of allRelationships) {
      const friendId = relationship.user_id === user.id ? relationship.friend_id : relationship.user_id;
      linksByFriend.set(friendId, relationship);
    }
    friends = (profilesResult.data || []).filter((profile) => allowedFriends.has(profile.id)).map((profile) => ({
      ...profile,
      status: linksByFriend.get(profile.id)?.status || 'pending'
    }));
    recentMessages = (messagesResult.data || []).filter((message) => {
      const peerId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
      return allowedFriends.has(peerId);
    });
    renderTabContent();
  } catch (error) {
    if (sequence === loadSequence && activeUserId === user.id) {
      showChatError(`Obrolan tidak dapat dimuat: ${error?.message || 'Periksa koneksi dan akses Supabase.'}`);
    }
  }
}

async function openChat(friendId) {
    const friend = friends.find((item) => item.id === friendId);
    if (!friend || friend.status !== 'accepted') return;
    activeChatId = friendId;
    const sequence = ++chatLoadSequence;
    removeConversationChannel();
    const actionBar = document.getElementById('actionBar');
    const list = document.getElementById('chatList');
    const conversation = document.getElementById('conversation');
    const composer = document.getElementById('composer');
    const nav = document.querySelector('.bbm-tab-bar');
    if (!actionBar || !list || !conversation || !composer) return;

    actionBar.innerHTML = `
      <button class="bbm-actionbar-back" id="backToChats" type="button" aria-label="Kembali ke Obrolan"></button>
      <div class="bbm-actionbar-contact">
        <div class="bbm-actionbar-contact-avatar-wrap"><div class="bbm-actionbar-contact-avatar">${initials(friend.display_name)}</div></div>
        <div class="bbm-actionbar-contact-text">
          <div class="bbm-actionbar-contact-name">${escapeHtml(friend.display_name || 'Pengguna BBM')}</div>
          <div class="bbm-actionbar-contact-status">${escapeHtml(friend.status_text || friend.status || 'Tersedia')}</div>
        </div>
      </div>`;
    document.getElementById('backToChats').addEventListener('click', () => {
      activeChatId = null;
      chatLoadSequence += 1;
      list.hidden = false;
      conversation.hidden = true;
      composer.hidden = true;
      if (nav) nav.hidden = false;
      switchTab(currentTab);
    });
    list.hidden = true;
    conversation.hidden = false;
    composer.hidden = false;
    if (nav) nav.hidden = true;
    composer.querySelector('#messageInput').placeholder = 'Ketik pesan…';
    conversation.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'bbm-chat-empty';
    loading.textContent = 'Memuat pesan…';
    conversation.append(loading);

    try {
      conversationChannel = window.bbmSupabase
        .channel(`private-${[activeUserId, friendId].sort().join('-')}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
          const message = payload.new;
          if (!message || !(
            (message.sender_id === activeUserId && message.recipient_id === friendId)
            || (message.sender_id === friendId && message.recipient_id === activeUserId)
          )) return;
          draw(message);
          updateRecentMessage(message);
          if (message.sender_id !== activeUserId && message.id && !message.read_at) {
            void window.bbmSupabase.rpc('mark_message_read', { p_message_id: message.id })
              .then(({ error }) => {
                if (error) console.error('Unable to mark incoming message as read:', error.message);
              });
          }
        })
        .subscribe((status) => {
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            showConversationError('Koneksi real-time terputus. Pesan baru mungkin terlambat muncul.');
          }
        });
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${activeUserId},recipient_id.eq.${friendId}),and(sender_id.eq.${friendId},recipient_id.eq.${activeUserId})`)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(0, privatePageSize - 1);
      if (error) throw error;
      if (sequence !== chatLoadSequence || activeChatId !== friendId) return;
      conversation.replaceChildren();
      const messages = data || [];
      for (const message of [...messages].reverse()) draw(message);
      privateOffset = messages.length;
      if (messages.length === privatePageSize) addOlderMessagesButton(friendId);
      if (!messages.length) {
        const empty = document.createElement('p');
        empty.className = 'bbm-chat-empty';
        empty.textContent = 'Belum ada pesan. Mulai obrolan sekarang.';
        conversation.append(empty);
      }
    } catch (error) {
      if (sequence === chatLoadSequence && activeChatId === friendId) {
        const failure = document.createElement('p');
        failure.className = 'bbm-chat-error';
        failure.textContent = `Pesan tidak dapat dimuat: ${error?.message || 'Periksa akses Supabase.'}`;
        conversation.replaceChildren(failure);
      }
    }
  }

  function removeConversationChannel() {
    if (!conversationChannel) return;
    void window.bbmSupabase.removeChannel(conversationChannel);
    conversationChannel = null;
  }

  function showConversationError(message) {
    const conversation = document.getElementById('conversation');
    if (!conversation) return;
    let note = conversation.querySelector('.bbm-realtime-note');
    if (!note) {
      note = document.createElement('p');
      note.className = 'bbm-chat-error bbm-realtime-note';
      conversation.prepend(note);
    }
    note.textContent = message;
  }

  function updateRecentMessage(message) {
    if (!message?.sender_id || !message?.recipient_id) return;
    const peerId = message.sender_id === activeUserId ? message.recipient_id : message.sender_id;
    if (!friends.some((friend) => friend.id === peerId)) return;
    recentMessages = recentMessages.filter((item) => item.id !== message.id);
    recentMessages.unshift(message);
    if (currentTab === 'chats' && document.getElementById('chatList') && !document.getElementById('chatList').hidden) {
      renderChatRows(friends, recentMessages, activeUserId);
    }
  }

  async function sendMsg() {
    const input = document.getElementById('messageInput');
    const body = input?.value.trim();
    if (!body || !activeChatId) return;
    const button = document.getElementById('sendBtn');
    button.disabled = true;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({ sender_id: activeUserId, recipient_id: activeChatId, body })
        .select('*')
        .single();
      if (error) throw error;
      draw(data);
      updateRecentMessage(data);
      input.value = '';
      input.focus();
    } catch (error) {
      showConversationError(`Pesan gagal dikirim: ${error?.message || 'Coba lagi.'}`);
    } finally {
      if (button?.isConnected) button.disabled = false;
    }
  }

  async function sendPing() {
    if (!activeChatId) return;
    const button = document.getElementById('pingBtn');
    button.disabled = true;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({ sender_id: activeUserId, recipient_id: activeChatId, body: '📣 PING!' })
        .select('*')
        .single();
      if (error) throw error;
      draw(data);
      updateRecentMessage(data);
      const sound = document.getElementById('pingSound');
      if (sound) {
        sound.currentTime = 0;
        void sound.play().catch(() => {});
      }
    } catch (error) {
      showConversationError(`PING gagal dikirim: ${error?.message || 'Coba lagi.'}`);
    } finally {
      if (button?.isConnected) button.disabled = false;
    }
  }

  function addOlderMessagesButton(friendId) {
    const conversation = document.getElementById('conversation');
    if (!conversation || conversation.querySelector('#loadOlderMessages')) return;
    const button = document.createElement('button');
    button.id = 'loadOlderMessages';
    button.className = 'bbm-setup-btn';
    button.type = 'button';
    button.textContent = 'Muat pesan sebelumnya';
    button.addEventListener('click', () => void loadOlderMessages(friendId, button));
    conversation.prepend(button);
  }

  function insertComposerText(value) {
    const input = document.getElementById('messageInput');
    if (!input) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(value, start, end, 'end');
    input.focus();
  }

  function renderEmojiPicker() {
    const panel = document.getElementById('emojiGrid');
    if (!panel) return;
    panel.replaceChildren();
    for (const [code, label] of BBM_EMOTICONS) {
      const button = document.createElement('button');
      button.className = 'bbm-emoticon-cell';
      button.type = 'button';
      button.title = label;
      button.setAttribute('aria-label', `Emotikon BBM ${label}`);
      const image = document.createElement('img');
      image.src = `assets/emoticons/emoticon_${code}.png`;
      image.alt = label;
      button.append(image);
      button.addEventListener('click', () => insertComposerText(`[bbm:${code}]`));
      panel.append(button);
    }
  }

  function renderMessageBody(element, value) {
    const source = String(value || '');
    const tokenPattern = /\[bbm:(0x[0-9a-f]{2})\]/gi;
    const supported = new Set(BBM_EMOTICONS.map(([code]) => code));
    let offset = 0;
    for (const match of source.matchAll(tokenPattern)) {
      const code = match[1].toLowerCase();
      if (!supported.has(code)) continue;
      if (match.index > offset) element.append(document.createTextNode(source.slice(offset, match.index)));
      const image = document.createElement('img');
      image.className = 'bbm-message-emoticon';
      image.src = `assets/emoticons/emoticon_${code}.png`;
      image.alt = BBM_EMOTICONS.find(([itemCode]) => itemCode === code)?.[1] || 'Emotikon BBM';
      element.append(image);
      offset = match.index + match[0].length;
    }
    if (offset < source.length) element.append(document.createTextNode(source.slice(offset)));
  }

  async function loadOlderMessages(friendId, button) {
    if (button.disabled || activeChatId !== friendId) return;
    button.disabled = true;
    button.textContent = 'Memuat…';
    const conversation = document.getElementById('conversation');
    const beforeHeight = conversation.scrollHeight;
    const beforeTop = conversation.scrollTop;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${activeUserId},recipient_id.eq.${friendId}),and(sender_id.eq.${friendId},recipient_id.eq.${activeUserId})`)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(privateOffset, privateOffset + privatePageSize - 1);
      if (error) throw error;
      if (activeChatId !== friendId) return;
      const oldIds = new Set([...conversation.querySelectorAll('[data-message-id]')].map((node) => node.dataset.messageId));
      const temporary = [];
      for (const message of [...(data || [])].reverse()) {
        if (message.id && oldIds.has(message.id)) continue;
        draw(message);
        const rendered = message.id && conversation.querySelector(`[data-message-id="${CSS.escape(message.id)}"]`);
        if (rendered) temporary.push(rendered);
      }
      const fragment = document.createDocumentFragment();
      temporary.forEach((node) => fragment.append(node));
      const firstMessage = conversation.querySelector('.bbm-message-row, .bbm-system-notice');
      conversation.insertBefore(fragment, firstMessage || button.nextSibling);
      conversation.scrollTop = beforeTop + (conversation.scrollHeight - beforeHeight);
      privateOffset += (data || []).length;
      if ((data || []).length < privatePageSize) button.remove();
      else {
        button.disabled = false;
        button.textContent = 'Muat pesan sebelumnya';
      }
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Coba muat pesan lagi';
      showConversationError(`Riwayat pesan gagal dimuat: ${error?.message || 'Coba lagi.'}`);
    }
  }

function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character]);
  }

function draw(message) {
    const conversation = document.getElementById('conversation');
    if (!conversation || !activeChatId) return;
    const existing = message.id
      ? conversation.querySelector(`[data-message-id="${CSS.escape(message.id)}"]`)
      : null;
    if (existing) {
      if (message.body !== '📣 PING!') {
        const body = existing.querySelector('.bbm-message-body');
        if (body) {
          body.replaceChildren();
          renderMessageBody(body, message.retracted_at ? 'Pesan ditarik' : (message.body || ''));
        }
        const timestamp = existing.querySelector('.bbm-timestamp');
        if (timestamp) {
          timestamp.textContent = formatChatTime(message.created_at)
            + (message.sender_id === activeUserId ? (message.read_at ? ' ✓✓' : ' ✓') : '');
        }
      }
      return;
    }
    if (message.body === '📣 PING!') {
      const notice = document.createElement('div');
      notice.className = 'bbm-system-notice';
      const text = document.createElement('div');
      text.className = 'bbm-system-notice-text ping';
      text.textContent = 'PING!!!';
      if (message.id) notice.dataset.messageId = message.id;
      const time = document.createElement('div');
      time.className = 'bbm-system-notice-time';
      time.textContent = formatChatTime(message.created_at);
      notice.append(text, time);
      conversation.append(notice);
      conversation.scrollTop = conversation.scrollHeight;
      if (message.sender_id !== activeUserId) {
        const sound = document.getElementById('pingSound');
        if (sound) {
          sound.currentTime = 0;
          void sound.play().catch(() => {});
        }
      }
      return;
    }
    const outgoing = message.sender_id === activeUserId;
    const row = document.createElement('div');
    row.className = `bbm-message-row ${outgoing ? 'outgoing' : 'incoming'}`;
    if (message.id) row.dataset.messageId = message.id;
    if (!outgoing) {
      const avatar = document.createElement('div');
      avatar.className = 'bbm-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      const friend = friends.find((item) => item.id === activeChatId);
      avatar.textContent = initials(friend?.display_name);
      row.append(avatar);
    }
    const bubble = document.createElement('div');
    bubble.className = `bbm-bubble ${outgoing ? 'outgoing' : 'incoming'}`;
    const body = document.createElement('div');
    body.className = 'bbm-message-body';
    renderMessageBody(body, message.retracted_at ? 'Pesan ditarik' : (message.body || ''));
    bubble.append(body);
    if (message.attachment_name) {
      const attachment = document.createElement('div');
      attachment.className = 'bbm-message-attachment';
      attachment.textContent = `Lampiran: ${message.attachment_name}`;
      bubble.append(attachment);
    }
    const timestamp = document.createElement('div');
    timestamp.className = 'bbm-timestamp';
    timestamp.textContent = formatChatTime(message.created_at) + (outgoing ? (message.read_at ? ' ✓✓' : ' ✓') : '');
    bubble.append(timestamp);
    row.append(bubble);
    conversation.append(row);
    conversation.scrollTop = conversation.scrollHeight;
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
