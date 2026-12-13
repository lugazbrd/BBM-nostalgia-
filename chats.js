(function () {
  'use strict';

  var config = window.BBM_CONFIG || {};
  var list = document.getElementById('chat-list');
  var note = document.getElementById('page-note');
  var search = document.getElementById('chat-search');
  var count = document.getElementById('chat-count');
  var myName = document.getElementById('my-name');
  var myStatus = document.getElementById('my-status');
  var myAvatar = document.getElementById('my-avatar');
  var connection = document.getElementById('connection-state');
  var refreshButton = document.getElementById('refresh-button');
  var signOutButton = document.getElementById('sign-out-button');
  var client = null;
  var user = null;
  var rows = [];
  var channel = null;
  var refreshing = false;

  function setNote(text, isError) {
    note.textContent = text || '';
    note.classList.toggle('error', !!isError);
  }

  function initials(value) {
    return String(value || '?').trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0);
    }).join('').toUpperCase() || '?';
  }

  function makeAvatar(profile, extraClass) {
    var node = document.createElement('div');
    node.className = 'avatar ' + (extraClass || '');
    node.textContent = initials(profile.display_name);
    if (profile.avatar_url) {
      var image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.src = profile.avatar_url;
      image.addEventListener('error', function () {
        image.remove();
        node.textContent = initials(profile.display_name);
      }, { once: true });
      node.replaceChildren(image);
    }
    return node;
  }

  function timeLabel(value) {
    if (!value) return '';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    var now = new Date();
    var sameDay = date.toDateString() === now.toDateString();
    if (sameDay) return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(date);
    var yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Kemarin';
    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(date);
  }

  function previewText(message) {
    if (!message) return 'Belum ada pesan';
    if (message.retracted_at) return 'Pesan ditarik';
    if (message.attachment_name) return '📎 ' + message.attachment_name;
    var body = String(message.body || '').replace(/\s+/g, ' ').trim();
    return body || (message.attachment_type ? '📎 Lampiran' : 'Pesan');
  }

  function render() {
    var term = String(search.value || '').trim().toLocaleLowerCase('id-ID');
    var visible = rows.filter(function (row) {
      return !term || row.name.toLocaleLowerCase('id-ID').includes(term) ||
        row.preview.toLocaleLowerCase('id-ID').includes(term);
    });
    count.textContent = rows.length + (rows.length === 1 ? ' kontak tersambung' : ' kontak tersambung');
    list.replaceChildren();

    if (!visible.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      var icon = document.createElement('div');
      icon.className = 'empty-icon';
      icon.textContent = term ? '⌕' : '✉';
      var title = document.createElement('strong');
      title.textContent = term ? 'Obrolan tidak ditemukan' : 'Belum ada obrolan';
      var desc = document.createElement('p');
      desc.textContent = term
        ? 'Coba kata kunci lain.'
        : 'Saat kontak BBM kamu menerima atau mengirim pesan, obrolannya akan muncul di sini.';
      empty.append(icon, title, desc);
      list.append(empty);
      return;
    }

    visible.forEach(function (row) {
      var item = document.createElement('article');
      item.className = 'chat-row';
      item.append(makeAvatar(row.profile, 'chat-avatar'));

      var main = document.createElement('div');
      main.className = 'chat-main';
      var top = document.createElement('div');
      top.className = 'chat-topline';
      var name = document.createElement('strong');
      name.className = 'chat-name';
      name.textContent = row.name;
      var time = document.createElement('time');
      time.className = 'chat-time';
      time.textContent = timeLabel(row.lastMessage && row.lastMessage.created_at);
      top.append(name, time);

      var bottom = document.createElement('div');
      bottom.className = 'chat-preview-line';
      var preview = document.createElement('span');
      preview.className = 'chat-preview';
      preview.textContent = (row.lastMessage && row.lastMessage.sender_id === user.id ? 'Anda: ' : '') + row.preview;
      bottom.append(preview);

      if (row.lastMessage && row.lastMessage.sender_id === user.id) {
        var state = document.createElement('span');
        state.className = 'message-state';
        state.textContent = row.lastMessage.read_at ? '✓✓' : row.lastMessage.delivered_at ? '✓✓' : '✓';
        state.title = row.lastMessage.read_at ? 'Dibaca' : row.lastMessage.delivered_at ? 'Terkirim' : 'Dikirim';
        bottom.append(state);
      }
      if (row.unread > 0) {
        var unread = document.createElement('span');
        unread.className = 'unread';
        unread.textContent = row.unread > 99 ? '99+' : String(row.unread);
        bottom.append(unread);
      }
      main.append(top, bottom);
      item.append(main);
      list.append(item);
    });
  }

  async function loadChats() {
    if (refreshing || !user) return;
    refreshing = true;
    refreshButton.disabled = true;
    setNote('', false);
    try {
      var results = await Promise.all([
        client.from('profiles').select('id,display_name,avatar_url,status,is_verified').eq('id', user.id).maybeSingle(),
        client.from('friendships').select('id,user_id,friend_id,status,created_at')
          .or('user_id.eq.' + user.id + ',friend_id.eq.' + user.id).eq('status', 'accepted'),
        client.from('messages')
          .select('id,sender_id,recipient_id,body,created_at,delivered_at,read_at,attachment_name,attachment_type,retracted_at')
          .or('sender_id.eq.' + user.id + ',recipient_id.eq.' + user.id)
          .order('created_at', { ascending: false }).limit(500)
      ]);
      var ownResult = results[0], friendshipResult = results[1], messageResult = results[2];
      if (ownResult.error) throw ownResult.error;
      if (friendshipResult.error) throw friendshipResult.error;
      if (messageResult.error) throw messageResult.error;

      var own = ownResult.data || {};
      myName.textContent = own.display_name || user.email || 'BBM User';
      myStatus.textContent = own.status || 'Available';
      myAvatar.replaceWith(makeAvatar(own, 'avatar-large'));
      myAvatar = document.querySelector('.profile-strip .avatar');

      var friendships = friendshipResult.data || [];
      var friendIds = Array.from(new Set(friendships.map(function (f) {
        return f.user_id === user.id ? f.friend_id : f.user_id;
      })));
      var profilesResult = friendIds.length
        ? await client.from('profiles').select('id,display_name,avatar_url,status,is_verified').in('id', friendIds)
        : { data: [], error: null };
      if (profilesResult.error) throw profilesResult.error;

      var profileMap = new Map((profilesResult.data || []).map(function (p) { return [p.id, p]; }));
      var messageMap = new Map();
      (messageResult.data || []).forEach(function (message) {
        var friendId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
        if (!messageMap.has(friendId)) messageMap.set(friendId, []);
        messageMap.get(friendId).push(message);
      });

      rows = friendIds.map(function (friendId) {
        var profile = profileMap.get(friendId) || { id: friendId, display_name: 'Kontak BBM', avatar_url: null };
        var messages = messageMap.get(friendId) || [];
        var lastMessage = messages[0] || null;
        return {
          id: friendId,
          profile: profile,
          name: profile.display_name || 'Kontak BBM',
          lastMessage: lastMessage,
          preview: previewText(lastMessage),
          unread: messages.filter(function (m) {
            return m.recipient_id === user.id && !m.read_at;
          }).length,
          sortAt: lastMessage ? new Date(lastMessage.created_at).getTime() : 0
        };
      }).sort(function (a, b) { return b.sortAt - a.sortAt; });

      render();
      if (!friendIds.length) setNote('Data diambil langsung dari Supabase. Belum ada pertemanan yang diterima.', false);
      else setNote('Data obrolan tersinkron dari Supabase.', false);
      connection.classList.remove('offline');
      connection.lastChild.textContent = ' Online';
    } catch (error) {
      list.replaceChildren();
      var failure = document.createElement('div');
      failure.className = 'error-state';
      failure.textContent = 'Gagal memuat obrolan dari Supabase. Periksa koneksi, izin akses, lalu tekan muat ulang.';
      list.append(failure);
      setNote(error && error.message ? 'Supabase: ' + error.message : 'Terjadi kesalahan saat mengambil data.', true);
      connection.classList.add('offline');
      connection.lastChild.textContent = ' Terputus';
    } finally {
      refreshing = false;
      refreshButton.disabled = false;
    }
  }

  async function start() {
    if (!window.supabase || !config.supabaseUrl || !config.supabaseAnonKey) {
      window.location.replace('./index.html');
      return;
    }
    client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    var sessionResult = await client.auth.getSession();
    if (sessionResult.error || !sessionResult.data.session) {
      window.location.replace('./index.html');
      return;
    }
    user = sessionResult.data.session.user;
    await loadChats();

    if (channel) client.removeChannel(channel);
    channel = client.channel('bbm-nostalgia-chats-' + user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, function () { loadChats(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friendships' }, function () { loadChats(); })
      .subscribe(function (status) {
        if (status === 'SUBSCRIBED') {
          connection.classList.remove('offline');
          connection.lastChild.textContent = ' Online';
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          connection.classList.add('offline');
          connection.lastChild.textContent = ' Offline';
        }
      });

    client.auth.onAuthStateChange(function (event, session) {
      if (event === 'SIGNED_OUT' || !session) window.location.replace('./index.html');
    });
  }

  search.addEventListener('input', render);
  refreshButton.addEventListener('click', loadChats);
  signOutButton.addEventListener('click', async function () {
    signOutButton.disabled = true;
    var result = await client.auth.signOut();
    if (result.error) {
      setNote('Belum berhasil keluar. Coba lagi.', true);
      signOutButton.disabled = false;
    } else {
      window.location.replace('./index.html');
    }
  });

  start().catch(function () {
    window.location.replace('./index.html');
  });
})();