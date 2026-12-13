(function () {
  'use strict';

  var note = document.getElementById('auth-note');
  var authForm = document.getElementById('auth-form');
  var resetForm = document.getElementById('reset-form');
  var signedInPanel = document.getElementById('signed-in');
  var signInButton = document.getElementById('sign-in');
  var signUpButton = document.getElementById('sign-up');
  var forgotButton = document.getElementById('forgot-password');
  var signOutButton = document.getElementById('sign-out');
  var params = new URLSearchParams(window.location.search);
  var isReset = params.get('reset') === '1' || new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
  var client = null;
  var SESSION_KEY = 'bbm-nostalgia-remember-session';

  function message(text, error) {
    if (!note) return;
    note.textContent = text;
    note.classList.toggle('is-error', !!error);
  }

  function setBusy(button, busy, busyText, normalText) {
    if (!button) return;
    button.disabled = busy;
    button.textContent = busy ? busyText : normalText;
  }

  function showSignedIn() {
    try { window.sessionStorage.setItem(SESSION_KEY, 'active'); } catch (error) {}
    authForm.hidden = true;
    authForm.classList.add('hidden');
    resetForm.hidden = true;
    resetForm.classList.add('hidden');
    signedInPanel.hidden = false;
    signedInPanel.classList.remove('hidden');
    message('Sesi akun aktif di tab/peramban ini.');
  }

  function showAuth() {
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch (error) {}
    signedInPanel.hidden = true;
    signedInPanel.classList.add('hidden');
    resetForm.hidden = true;
    resetForm.classList.add('hidden');
    authForm.hidden = false;
    authForm.classList.remove('hidden');
  }

  function showReset() {
    authForm.hidden = true;
    authForm.classList.add('hidden');
    signedInPanel.hidden = true;
    signedInPanel.classList.add('hidden');
    resetForm.hidden = false;
    resetForm.classList.remove('hidden');
    message('Masukkan kata sandi baru untuk akun kamu.');
  }

  function legalDialog(key) {
    var pages = {
      about: ['Tentang BBM Nostalgia', 'BBM Nostalgia adalah proyek web independen untuk menghadirkan kembali nuansa obrolan klasik. Proyek ini tidak berafiliasi dengan BlackBerry.'],
      terms: ['Syarat & Ketentuan', 'Gunakan layanan dengan sopan dan sesuai hukum. Jangan mengirim spam, menyalahgunakan akun, atau mengganggu pengguna lain. Fitur dapat berubah selama pengembangan.'],
      privacy: ['Kebijakan Privasi', 'Akun dan data percakapan dikelola melalui layanan Supabase milik proyek. Jangan membagikan kata sandi kepada siapa pun. Sesi login pada versi ini disimpan sementara di penyimpanan sesi peramban, bukan sebagai sesi permanen lintas tab/peramban.']
    };
    var page = pages[key];
    if (!page) return;
    var overlay = document.createElement('div');
    overlay.className = 'dialog-backdrop';
    var dialog = document.createElement('section');
    dialog.className = 'dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    var heading = document.createElement('h2');
    heading.textContent = page[0];
    var paragraph = document.createElement('p');
    paragraph.textContent = page[1];
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'primary-button';
    close.textContent = 'Tutup';
    close.addEventListener('click', function () { overlay.remove(); });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) overlay.remove();
    });
    dialog.append(heading, paragraph, close);
    overlay.append(dialog);
    document.body.append(overlay);
  }

  document.querySelectorAll('[data-legal]').forEach(function (button) {
    button.addEventListener('click', function () { legalDialog(button.getAttribute('data-legal')); });
  });

  if (!window.supabase || !window.BBM_CONFIG || !window.BBM_CONFIG.supabaseUrl || !window.BBM_CONFIG.supabaseAnonKey) {
    message('Layanan login belum tersambung. Periksa konfigurasi Supabase.', true);
    return;
  }

  client = window.supabase.createClient(window.BBM_CONFIG.supabaseUrl, window.BBM_CONFIG.supabaseAnonKey, {
    auth: {
      storage: window.sessionStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  async function authenticate(mode) {
    var email = document.getElementById('email').value.trim();
    var password = document.getElementById('password').value;
    var button = mode === 'signup' ? signUpButton : signInButton;
    if (!email || password.length < 6) {
      message('Masukkan email dan kata sandi minimal 6 karakter.', true);
      return;
    }
    setBusy(button, true, mode === 'signup' ? 'Membuat akun…' : 'Memeriksa…', mode === 'signup' ? 'Buat akun' : 'Masuk');
    try {
      var result = mode === 'signup'
        ? await client.auth.signUp({ email: email, password: password })
        : await client.auth.signInWithPassword({ email: email, password: password });
      if (result.error) throw result.error;
      if (mode === 'signup' && !result.data.session) {
        message('Akun dibuat. Periksa email untuk konfirmasi, lalu masuk.');
      } else {
        showSignedIn();
      }
    } catch (error) {
      var text = String(error && error.message || '').toLowerCase();
      if (text.indexOf('invalid login credentials') >= 0) message('Email atau kata sandi salah.', true);
      else if (text.indexOf('email not confirmed') >= 0) message('Email belum dikonfirmasi. Periksa kotak masuk email.', true);
      else if (text.indexOf('already registered') >= 0) message('Email ini sudah terdaftar. Silakan masuk.', true);
      else if (text.indexOf('rate limit') >= 0) message('Terlalu banyak percobaan. Tunggu sebentar.', true);
      else message('Belum berhasil. Periksa koneksi dan data akun, lalu coba lagi.', true);
    } finally {
      setBusy(button, false, '', mode === 'signup' ? 'Buat akun' : 'Masuk');
    }
  }

  authForm.addEventListener('submit', function (event) {
    event.preventDefault();
    authenticate('signin');
  });
  signUpButton.addEventListener('click', function () { authenticate('signup'); });

  forgotButton.addEventListener('click', async function () {
    var email = document.getElementById('email').value.trim();
    if (!email || email.indexOf('@') < 1) {
      message('Isi email akun terlebih dahulu.', true);
      return;
    }
    setBusy(forgotButton, true, 'Mengirim…', 'Lupa kata sandi?');
    try {
      var result = await client.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname + '?reset=1'
      });
      if (result.error) throw result.error;
      message('Jika email terdaftar, tautan reset akan dikirim. Periksa Inbox dan Spam.');
    } catch (error) {
      message('Tautan reset belum berhasil dikirim. Coba lagi nanti.', true);
    } finally {
      setBusy(forgotButton, false, '', 'Lupa kata sandi?');
    }
  });

  resetForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    var password = document.getElementById('new-password').value;
    var confirm = document.getElementById('confirm-password').value;
    if (password.length < 6 || password !== confirm) {
      message(password !== confirm ? 'Kedua kata sandi belum sama.' : 'Kata sandi minimal 6 karakter.', true);
      return;
    }
    var button = resetForm.querySelector('button[type="submit"]');
    setBusy(button, true, 'Menyimpan…', 'Simpan kata sandi');
    try {
      var result = await client.auth.updateUser({ password: password });
      if (result.error) throw result.error;
      window.history.replaceState({}, document.title, window.location.pathname);
      showSignedIn();
      message('Kata sandi berhasil diperbarui.');
    } catch (error) {
      message('Kata sandi belum berhasil diperbarui. Minta tautan reset baru jika sudah kedaluwarsa.', true);
    } finally {
      setBusy(button, false, '', 'Simpan kata sandi');
    }
  });

  signOutButton.addEventListener('click', async function () {
    try {
      var result = await client.auth.signOut();
      if (result.error) throw result.error;
      showAuth();
      message('Kamu sudah keluar.');
    } catch (error) {
      message('Belum berhasil keluar. Coba lagi.', true);
    }
  });

  client.auth.onAuthStateChange(function (event, session) {
    if (event === 'PASSWORD_RECOVERY' || isReset && session) showReset();
    else if (session) showSignedIn();
    else if (!isReset) showAuth();
  });

  client.auth.getSession().then(function (result) {
    if (result.error) throw result.error;
    if (isReset && result.data.session) showReset();
    else if (result.data.session) showSignedIn();
    else showAuth();
  }).catch(function () {
    showAuth();
    message('Tidak dapat memeriksa sesi. Periksa koneksi internet.', true);
  });
})();