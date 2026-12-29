// Original BBM AutoText definitions decoded from res/raw/emoticons.json.
// The APK contains 73 emoticons and 255 text aliases; messages remain stored
// canonically as [bbm:0xNN] so every client renders the same original bitmap.
const BBM_EMOTICON_SOURCE = [
  [
    "0x01",
    "SMILE",
    [
      ":)",
      ":-)",
      "=)",
      "=-)"
    ]
  ],
  [
    "0x02",
    "WINK",
    [
      ";)",
      ";-)"
    ]
  ],
  [
    "0x03",
    "BIG_SMILE",
    [
      ":D",
      ":d",
      ":-D",
      ":-d",
      "=-D",
      "=-d"
    ]
  ],
  [
    "0x04",
    "LAUGHING",
    [
      "=D",
      "=d"
    ]
  ],
  [
    "0x05",
    "ROTFL",
    [
      "=))"
    ]
  ],
  [
    "0x06",
    "BIG_HUG",
    [
      "({})"
    ]
  ],
  [
    "0x07",
    "DANCING",
    [
      "\\=D/",
      "\\=d/"
    ]
  ],
  [
    "0x08",
    "PARTY",
    [
      "<=-P",
      "<=-p",
      "*PARTY*",
      "*Party*",
      "*party*"
    ]
  ],
  [
    "0x09",
    "TONGUE_OUT",
    [
      ":P",
      ":p",
      ":-P",
      ":-p",
      "=P",
      "=p",
      "=-P",
      "=-p"
    ]
  ],
  [
    "0x0a",
    "EYELASHES",
    [
      ";;)"
    ]
  ],
  [
    "0x0b",
    "LOVE_STRUCK",
    [
      "<3<3"
    ]
  ],
  [
    "0x0c",
    "KISS",
    [
      ":*",
      ":-*",
      "=*",
      "=-*"
    ]
  ],
  [
    "0x0d",
    "STRAIGHT_FACE",
    [
      ":|",
      "=|"
    ]
  ],
  [
    "0x0e",
    "RAISED_EYEBROW",
    [
      "/:)",
      "/=)"
    ]
  ],
  [
    "0x0f",
    "SARCASTIC",
    [
      ":>",
      ":->",
      "=>",
      "=->"
    ]
  ],
  [
    "0x10",
    "NOT_INTERESTED",
    [
      "3-|",
      ":]X",
      ":]x",
      "=]X",
      "=]x"
    ]
  ],
  [
    "0x12",
    "TALK_TO_THE_HAND",
    [
      ">:/",
      ">=/"
    ]
  ],
  [
    "0x13",
    "EYES_ROLLING",
    [
      "*EYESROLLING*",
      "*Eyesrolling*",
      "*eyesrolling*"
    ]
  ],
  [
    "0x14",
    "DONT_KNOW",
    [
      ":]Y",
      ":]y",
      "=]Y",
      "=]y"
    ]
  ],
  [
    "0x15",
    "CONFUSED",
    [
      ":S",
      ":s",
      ":-S",
      ":-s",
      "=S",
      "=s",
      "=-S",
      "=-s"
    ]
  ],
  [
    "0x16",
    "SICK",
    [
      ":&",
      ":-&",
      "=&",
      "=-&",
      "*SICK*",
      "*Sick*",
      "*sick*"
    ]
  ],
  [
    "0x17",
    "FEELING_BEAT_UP",
    [
      ":]XX",
      ":]xx",
      "=]XX",
      "=]xx"
    ]
  ],
  [
    "0x18",
    "SAD",
    [
      ":(",
      ":-(",
      "=(",
      "=-("
    ]
  ],
  [
    "0x19",
    "CRYING",
    [
      ":'(",
      "='("
    ]
  ],
  [
    "0x1a",
    "ANGRY",
    [
      ">:O",
      ">:o",
      ">:-O",
      ">:-o",
      ">=O",
      ">=o",
      ">=-O",
      ">=-o"
    ]
  ],
  [
    "0x1b",
    "EMBARRASSED",
    [
      ":$",
      ":-$",
      "=$",
      "=-$"
    ]
  ],
  [
    "0x1c",
    "WHEW",
    [
      "#:-S",
      "#:-s",
      "#=-S",
      "#=-s"
    ]
  ],
  [
    "0x1d",
    "HUH",
    [
      ":/",
      ":-/",
      "=/",
      "=-/"
    ]
  ],
  [
    "0x1e",
    "SURPRISED",
    [
      ":O",
      ":o",
      ":-O",
      ":-o",
      "=O",
      "=o",
      "=-O",
      "=-o"
    ]
  ],
  [
    "0x1f",
    "CANT_WATCH",
    [
      "X_X",
      "x_x"
    ]
  ],
  [
    "0x20",
    "YAWN",
    [
      "(=|",
      "*YAWN*",
      "*Yawn*",
      "*yawn*"
    ]
  ],
  [
    "0x21",
    "LIPS_SEALED",
    [
      ":X",
      ":x",
      ":-X",
      ":-x",
      "=X",
      "=x",
      "=-X",
      "=-x",
      ";-SHH",
      ";-shh",
      ";SHH",
      ";shh"
    ]
  ],
  [
    "0x22",
    "ANGEL",
    [
      "O:)",
      "o:)",
      "O-:)",
      "o-:)",
      "O=)",
      "o=)",
      "O-=)",
      "o-=)"
    ]
  ],
  [
    "0x23",
    "DEVIL",
    [
      ">=)"
    ]
  ],
  [
    "0x24",
    "NERD",
    [
      "*NERD*",
      "*Nerd*",
      "*nerd*"
    ]
  ],
  [
    "0x25",
    "COOL",
    [
      "B-)",
      "b-)"
    ]
  ],
  [
    "0x26",
    "ON_THE_PHONE",
    [
      "=)]",
      "*ONTHEPHONE*",
      "*Onthephone*",
      "*onthephone*"
    ]
  ],
  [
    "0x27",
    "ONE_MOMENT",
    [
      "=]MIN",
      "=]Min",
      "=]min",
      "*BMIN*",
      "*Bmin*",
      "*bmin*"
    ]
  ],
  [
    "0x28",
    "CALL_ME",
    [
      "=-C",
      "=-c",
      "*CALLME*",
      "*Callme*",
      "*CallMe*",
      "*callme*"
    ]
  ],
  [
    "0x29",
    "COFFEE",
    [
      "~O)",
      "~o)",
      "*COFFEE*",
      "*Coffee*",
      "*coffee*"
    ]
  ],
  [
    "0x2a",
    "BEER",
    [
      "*BEER*",
      "*Beer*",
      "*beer*"
    ]
  ],
  [
    "0x2b",
    "WINE",
    [
      "*WINE*",
      "*Wine*",
      "*wine*"
    ]
  ],
  [
    "0x2c",
    "DINNERWARE",
    [
      "*DINE*",
      "*Dine*",
      "*dine*"
    ]
  ],
  [
    "0x2d",
    "ROSE_FLOWER",
    [
      "@>--",
      "(ROSE)",
      "(Rose)",
      "(rose)"
    ]
  ],
  [
    "0x2e",
    "GIFT",
    [
      "*GIFT*",
      "*Gift*",
      "*gift*"
    ]
  ],
  [
    "0x2f",
    "BIRTHDAY_CAKE",
    [
      "*BDAY*",
      "*Bday*",
      "*bday*"
    ]
  ],
  [
    "0x30",
    "GOLD_STAR",
    [
      "(*)"
    ]
  ],
  [
    "0x31",
    "AEROPLANE",
    [
      "*FLY*",
      "*Fly*",
      "*fly*"
    ]
  ],
  [
    "0x32",
    "DRIVING",
    [
      "=]()",
      "*BDRIVE*",
      "*BDrive*",
      "*Bdrive*",
      "*bdrive*"
    ]
  ],
  [
    "0x33",
    "MUSIC_NOTE",
    [
      "*MUSIC*",
      "*Music*",
      "*music*"
    ]
  ],
  [
    "0x34",
    "THINKING",
    [
      "=-?",
      "*THINKING*",
      "*Thinking*",
      "*thinking*"
    ]
  ],
  [
    "0x35",
    "WAITING",
    [
      "*...*",
      "*WAITING*",
      "*Waiting*",
      "*waiting*"
    ]
  ],
  [
    "0x36",
    "YES",
    [
      "(Y)",
      "(y)"
    ]
  ],
  [
    "0x37",
    "NO",
    [
      "(N)",
      "(n)"
    ]
  ],
  [
    "0x38",
    "HEART",
    [
      "<3"
    ]
  ],
  [
    "0x39",
    "BROKEN_HEART",
    [
      "</3"
    ]
  ],
  [
    "0x3c",
    "EARS_COVERED",
    [
      "|:O|",
      "|:o|"
    ]
  ],
  [
    "0x3d",
    "ROCK_ON",
    [
      "\\M/",
      "\\m/"
    ]
  ],
  [
    "0x41",
    "SLEEPING",
    [
      "|-)"
    ]
  ],
  [
    "0x42",
    "CRAZY",
    [
      "!-)"
    ]
  ],
  [
    "0x43",
    "DIZZY",
    [
      "8-}"
    ]
  ],
  [
    "0x44",
    "DROOLING",
    [
      ":G",
      ":g"
    ]
  ],
  [
    "0x45",
    "DOH",
    [
      "X-O",
      "X-o",
      "x-o"
    ]
  ],
  [
    "0x46",
    "STEAM_FROM_EARS",
    [
      "~:-)"
    ]
  ],
  [
    "0x48",
    "PEACE_SIGN",
    [
      ":E>",
      ":e>"
    ]
  ],
  [
    "0x4c",
    "SNOW",
    [
      "*SNOW*",
      "*Snow*",
      "*snow*"
    ]
  ],
  [
    "0x4d",
    "SUN",
    [
      "*SUN*",
      "*Sun*",
      "*sun*"
    ]
  ],
  [
    "0x4e",
    "RAIN",
    [
      "*RAIN*",
      "*Rain*",
      "*rain*"
    ]
  ],
  [
    "0x4f",
    "STORM",
    [
      "*STORM*",
      "*Storm*",
      "*storm*"
    ]
  ],
  [
    "0x53",
    "PICTURE",
    [
      "*PIC*",
      "*Pic*",
      "*pic*"
    ]
  ],
  [
    "0x55",
    "IDEA",
    [
      "*BULB*",
      "*Bulb*",
      "*bulb*",
      "*IDEA*",
      "*Idea*",
      "*idea*"
    ]
  ],
  [
    "0x58",
    "GTG",
    [
      "*GTG*",
      "*Gtg*",
      "*gtg*",
      "*RUN*",
      "*Run*",
      "*run*"
    ]
  ],
  [
    "0x5b",
    "BLANK",
    [
      "*BLANK*",
      "*Blank*",
      "*blank*"
    ]
  ]
];
const BBM_EMOTICONS = BBM_EMOTICON_SOURCE.map(([code, name]) => [code, name.replace(/_/g, ' ').toLowerCase()]);
const BBM_AUTOTEXT_ALIASES = new Map(BBM_EMOTICON_SOURCE.flatMap(([code, , texts]) => texts.map((alias) => [alias.toLowerCase(), code])));
const escapeBbmRegExp = (value) => value.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
const BBM_AUTOTEXT_PATTERN = new RegExp('\\[bbm:(0x[0-9a-f]{2})\\]|(' + [...BBM_AUTOTEXT_ALIASES.keys()].sort((a, b) => b.length - a.length).map(escapeBbmRegExp).join('|') + ')', 'gi');

function createVerifiedBadge(isVerified) {
  if (isVerified !== true) return null;
  const badge = document.createElement('span');
  badge.className = 'bbm-verified-badge';
  badge.textContent = '✓';
  badge.setAttribute('role', 'img');
  badge.setAttribute('aria-label', 'Akun terverifikasi');
  badge.title = 'Akun terverifikasi';
  return badge;
}

function renderBbmEmoticonText(element, value, imageClass = 'bbm-message-emoticon') {
  const source = String(value || '');
  const supported = new Set(BBM_EMOTICONS.map(([code]) => code));
  let offset = 0;
  for (const match of source.matchAll(BBM_AUTOTEXT_PATTERN)) {
    const code = (match[1] || BBM_AUTOTEXT_ALIASES.get(match[2].toLowerCase())).toLowerCase();
    if (!supported.has(code)) continue;
    if (match.index > offset) element.append(document.createTextNode(source.slice(offset, match.index)));
    const image = document.createElement('img');
    image.className = imageClass;
    image.src = 'assets/emoticons/emoticon_' + code + '.png';
    image.alt = BBM_EMOTICONS.find(([itemCode]) => itemCode === code)?.[1] || 'Emotikon BBM';
    image.draggable = false;
    element.append(image);
    offset = match.index + match[0].length;
  }
  if (offset < source.length) element.append(document.createTextNode(source.slice(offset)));
}


const app = document.getElementById('app');

// Register the app shell worker on HTTPS/localhost. Registration failure must
// never block authentication or the normal online app.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }, { once: true });
}
const rememberKey = 'bbmate-remember-session';

function readRememberPreference() {
  try {
    return window.localStorage.getItem(rememberKey) !== 'false';
  } catch {
    return true;
  }
}

let rememberSession = readRememberPreference();
function setRememberSessionPreference(enabled) {
  rememberSession = Boolean(enabled);
  try {
    window.localStorage.setItem(rememberKey, String(rememberSession));
    const persistent = window.localStorage;
    const temporary = window.sessionStorage;
    const source = rememberSession ? temporary : persistent;
    const target = rememberSession ? persistent : temporary;
    const keys = [];
    for (let index = 0; index < source.length; index += 1) {
      const key = source.key(index);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) keys.push(key);
    }
    for (const key of keys) {
      const value = source.getItem(key);
      if (value !== null) target.setItem(key, value);
      source.removeItem(key);
    }
  } catch (error) {
    console.warn('Unable to update BBM session storage preference:', error);
  }
}

const authStorage = {
  async getItem(key) {
    let preferred;
    let fallback;
    try {
      preferred = rememberSession ? window.localStorage : window.sessionStorage;
      fallback = rememberSession ? window.sessionStorage : window.localStorage;
      let value = preferred.getItem(key);
      if (value !== null) return value;
      value = fallback.getItem(key);
      if (value !== null) {
        try { preferred.setItem(key, value); fallback.removeItem(key); } catch { /* Use the readable copy. */ }
      }
      return value;
    } catch (error) {
      console.warn('Unable to read BBM auth session storage:', error);
      return null;
    }
  },
  async setItem(key, value) {
    try {
      const preferred = rememberSession ? window.localStorage : window.sessionStorage;
      const fallback = rememberSession ? window.sessionStorage : window.localStorage;
      preferred.setItem(key, value);
      fallback.removeItem(key);
    } catch (error) {
      try {
        const fallback = rememberSession ? window.sessionStorage : window.localStorage;
        fallback.setItem(key, value);
      } catch (fallbackError) {
        console.error('Unable to persist BBM auth session:', fallbackError || error);
      }
    }
  },
  async removeItem(key) {
    try { window.localStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
    try { window.sessionStorage.removeItem(key); } catch { /* Storage may be unavailable. */ }
  }
};

let activeUserId = null;
let profile = {};
let loadSequence = 0;
let feedLoadSequence = 0;
let passwordRecoveryMode = false;
let currentTab = 'chats';
let contactLayout = (() => {
  try { return window.localStorage.getItem('bbmate-contact-layout') === 'list' ? 'list' : 'grid'; }
  catch { return 'grid'; }
})();

const settingsStorageKey = 'bbmate-app-settings';
const defaultAppSettings = { notifications: true, vibration: true, actionBarWithKeyboard: false, ringtone: 'default', doNotDisturbUntil: 0 };
function loadAppSettings() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(settingsStorageKey) || '{}');
    return {
      ...defaultAppSettings, ...saved,
      notifications: saved.notifications !== false,
      vibration: saved.vibration !== false,
      actionBarWithKeyboard: saved.actionBarWithKeyboard === true,
      ringtone: ['default', 'ping', 'silent'].includes(saved.ringtone) ? saved.ringtone : 'default',
      doNotDisturbUntil: Number.isFinite(Number(saved.doNotDisturbUntil)) ? Number(saved.doNotDisturbUntil) : 0
    };
  } catch { return { ...defaultAppSettings }; }
}
let appSettings = loadAppSettings();
function saveAppSettings() {
  try { window.localStorage.setItem(settingsStorageKey, JSON.stringify(appSettings)); }
  catch (error) { console.warn('Unable to save BBM settings:', error); }
}
function isDoNotDisturbActive() {
  if (!appSettings.doNotDisturbUntil) return false;
  if (appSettings.doNotDisturbUntil <= Date.now()) {
    appSettings.doNotDisturbUntil = 0;
    saveAppSettings();
    return false;
  }
  return true;
}
function notificationsAreMuted() {
  return !appSettings.notifications || isDoNotDisturbActive();
}
function notifyIncomingMessage(message) {
  if (notificationsAreMuted() || !('Notification' in window) || Notification.permission !== 'granted') return;
  if (document.visibilityState === 'visible' && document.hasFocus()) return;
  const friend = friends.find((item) => item.id === message?.sender_id);
  const title = friend?.display_name || 'Pesan BBM baru';
  const body = message?.message_type === 'ping' ? 'Mengirim Ping kepada Anda' :
    (message?.body || (message?.attachment_path ? 'Mengirim lampiran' : 'Pesan baru'));
  try {
    const notification = new Notification(title, {
      body: String(body).slice(0, 180),
      icon: './assets/brand/bbmate-notification.svg',
      tag: message?.id ? `bbm-message-${message.id}` : 'bbm-incoming-message'
    });
    notification.onclick = () => { window.focus(); notification.close(); };
  } catch (error) { console.warn('Browser notification could not be shown:', error); }
}
let friends = [];
let recentMessages = [];
let activeChatId = null;
let activeGroupId = null;
function syncConversationSecondaryMenuContext() {
  const endChatAction = document.getElementById('menuEndChatSecondaryAction');
  const bottomAction = document.getElementById('conversationMenuBottom');
  const isGroupConversation = Boolean(activeGroupId);
  if (endChatAction) endChatAction.hidden = isGroupConversation;
  if (bottomAction) bottomAction.hidden = isGroupConversation;
}
// Private chat history uses bounded pages to avoid unbounded message reads.
const privatePageSize = 50;
let privateOffset = 0;
let chatLoadSequence = 0;
let conversationChannel = null;
let inboxChannel = null;
let friendshipsChannel = null;
let profileStatusRefreshTimer = null;
let profileStatusRefreshUserId = null;
let profileStatusRefreshInFlight = false;
let activeAttachmentUpload = null;
let voiceNoteMode = false;
let pendingVoiceNoteOpen = false;
let voiceNoteSession = 0;
let voiceNoteMediaRecorder = null;
let voiceNoteStream = null;
let voiceNoteChunks = [];
let voiceNoteFile = null;
let voiceNoteObjectUrl = '';
let voiceNoteState = 'idle';
let voiceNoteStartedAt = 0;
let voiceNoteDurationMs = 0;
let voiceNoteTimer = 0;
let voiceNoteSending = false;
let voiceNoteTooLarge = false;
let activeProfileBackAction = null;
let notificationAudioContext = null;
let pingAudioElement = null;
let pingAudioUnlockStarted = false;
let notificationAudioUnlockBound = false;

function removeConversationChannel() {
  if (!conversationChannel || !window.bbmSupabase) return;
  const channel = conversationChannel;
  conversationChannel = null;
  void window.bbmSupabase.removeChannel(channel).catch((error) => {
    console.warn('Unable to remove conversation realtime channel:', error);
  });
}

function removeInboxChannel() {
  if (!inboxChannel || !window.bbmSupabase) return;
  const channel = inboxChannel;
  inboxChannel = null;
  void window.bbmSupabase.removeChannel(channel).catch((error) => {
    console.warn('Unable to remove inbox realtime channel:', error);
  });
}

function removeFriendshipsChannel() {
  if (!friendshipsChannel || !window.bbmSupabase) return;
  const channel = friendshipsChannel;
  friendshipsChannel = null;
  void window.bbmSupabase.removeChannel(channel).catch((error) => {
    console.warn('Unable to remove friendships realtime channel:', error);
  });
}

function stopProfileStatusRefresh() {
  if (profileStatusRefreshTimer !== null) {
    window.clearInterval(profileStatusRefreshTimer);
    profileStatusRefreshTimer = null;
  }
  profileStatusRefreshUserId = null;
}

function startProfileStatusRefresh(userId) {
  if (!userId || userId !== activeUserId || !window.bbmSupabase) return;
  stopProfileStatusRefresh();
  profileStatusRefreshUserId = userId;

  const refresh = async () => {
    if (profileStatusRefreshUserId !== userId || activeUserId !== userId ||
        profileStatusRefreshInFlight || !window.bbmSupabase) return;
    const friendIds = [...new Set(friends
      .filter((friend) => friend.id && friend.id !== userId)
      .map((friend) => friend.id))];
    if (!friendIds.length) return;

    profileStatusRefreshInFlight = true;
    try {
      const { data, error } = await window.bbmSupabase
        .from('profiles')
        .select('id,status,status_text,is_verified')
        .in('id', friendIds);
      if (error) throw error;
      if (profileStatusRefreshUserId !== userId || activeUserId !== userId) return;

      const refreshed = new Map((data || []).map((item) => [item.id, item]));
      let changed = false;
      friends = friends.map((friend) => {
        const latest = refreshed.get(friend.id);
        if (!latest) return friend;
        const nextPresence = latest.status || 'Available';
        const nextStatusText = latest.status_text || '';
        const nextVerified = latest.is_verified === true;
        if (friend.presence === nextPresence &&
            (friend.status_text || '') === nextStatusText &&
            friend.is_verified === nextVerified) return friend;
        changed = true;
        return { ...friend, presence: nextPresence, status_text: nextStatusText, is_verified: nextVerified };
      });

      if (changed) {
        const list = document.getElementById('chatList');
        if (list?.classList.contains('bbm-chat-list')) renderTabContent();
        if (activeChatId) {
          const activeFriend = friends.find((friend) => friend.id === activeChatId);
          const header = document.querySelector('.bbm-actionbar-contact-status');
          const button = document.getElementById('openContactProfile');
          if (activeFriend && header) header.textContent = contactStatusText(activeFriend);
          if (activeFriend && button) button.classList.toggle('is-busy', activeFriend.presence === 'Busy');
        }
      }
    } catch (error) {
      console.warn('Unable to refresh BBM contact presence:', error?.message || error);
    } finally {
      profileStatusRefreshInFlight = false;
    }
  };

  profileStatusRefreshTimer = window.setInterval(() => { void refresh(); }, 60000);
}

async function markIncomingMessagesDelivered(messages, userId = activeUserId) {
  if (!userId || userId !== activeUserId || !window.bbmSupabase) return;
  const ids = [...new Set((messages || [])
    .filter((message) => message?.id && message.recipient_id === userId &&
      message.sender_id !== userId && !message.delivered_at)
    .map((message) => message.id))];
  if (!ids.length) return;
  try {
    const { error } = await window.bbmSupabase.rpc('mark_message_delivered', { p_ids: ids });
    if (error) console.error('Unable to mark private messages delivered:', error.message);
  } catch (error) {
    console.error('Unable to mark private messages delivered:', error?.message || error);
  }
}

async function markIncomingMessagesRead(messages, userId = activeUserId) {
  if (!userId || userId !== activeUserId || !window.bbmSupabase) return;
  const unread = (messages || []).filter((message) => (
    message?.id && message.recipient_id === userId &&
    message.sender_id !== userId && !message.read_at
  ));
  if (!unread.length) return;
  await markIncomingMessagesDelivered(unread, userId);
  const results = await Promise.all(unread.map(async (message) => {
    try {
      return await window.bbmSupabase.rpc('mark_message_read', { p_message_id: message.id });
    } catch (error) {
      return { error };
    }
  }));
  results.forEach((result, index) => {
    if (result.error) console.error('Unable to mark private message read:', unread[index].id, result.error.message || result.error);
  });
}

function subscribeFriendships(userId) {
  if (!userId || !window.bbmSupabase) return;
  removeFriendshipsChannel();
  const refresh = () => {
    if (activeUserId === userId) void loadFriends(userId);
  };
  friendshipsChannel = window.bbmSupabase
    .channel('friendships-' + userId)
    .on('postgres_changes', {
      event: '*', schema: 'public', table: 'friendships', filter: 'user_id=eq.' + userId
    }, refresh)
    .on('postgres_changes', {
      event: '*', schema: 'public', table: 'friendships', filter: 'friend_id=eq.' + userId
    }, refresh)
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('Friendship realtime connection unavailable:', status);
      }
    });
}

function subscribeInbox(userId) {
  if (!userId || !window.bbmSupabase) return;
  removeInboxChannel();
  inboxChannel = window.bbmSupabase
    .channel('inbox-messages-' + userId)
    .on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'messages', filter: 'recipient_id=eq.' + userId
    }, ({ new: message }) => {
      if (!message || message.recipient_id !== userId || activeUserId !== userId) return;
      void markIncomingMessagesDelivered([message], userId);
      updateRecentMessage(message);
      // The active conversation channel handles foreground messages to avoid duplicate alerts.
      if (activeChatId === message.sender_id) return;
      if (message.message_type === 'ping') playIncomingPingSound();
      else playIncomingMessageSound();
      notifyIncomingMessage(message);
    })
    .on('postgres_changes', {
      event: 'UPDATE', schema: 'public', table: 'messages', filter: 'sender_id=eq.' + userId
    }, ({ new: message }) => {
      if (!message || message.sender_id !== userId || activeUserId !== userId) return;
      updateRecentMessage(message);
      if (activeChatId === message.recipient_id) draw(message);
    })
    .subscribe((status) => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        console.warn('Inbox realtime connection unavailable:', status);
      }
    });
}


function getPingAudioElement() {
  if (!pingAudioElement && typeof Audio !== 'undefined') {
    pingAudioElement = new Audio('./assets/sounds/beep.ogg');
    pingAudioElement.preload = 'auto';
  }
  return pingAudioElement;
}

function unlockPingAudio() {
  const audio = getPingAudioElement();
  if (!audio || pingAudioUnlockStarted) return;
  pingAudioUnlockStarted = true;
  audio.muted = true;
  try {
    const playback = audio.play();
    if (playback && typeof playback.then === 'function') {
      playback.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }).catch((error) => {
        audio.muted = false;
        pingAudioUnlockStarted = false;
        console.warn('BBM Ping audio unlock failed:', error);
      });
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }
  } catch (error) {
    audio.muted = false;
    pingAudioUnlockStarted = false;
    console.warn('BBM Ping audio unlock failed:', error);
  }
}

function unlockNotificationAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    try {
      if (!notificationAudioContext) notificationAudioContext = new AudioContextClass();
      if (notificationAudioContext.state === 'suspended') {
        void notificationAudioContext.resume().catch((error) => console.warn('BBM audio unlock failed:', error));
      }
    } catch (error) { console.warn('BBM audio is unavailable:', error); }
  }
  unlockPingAudio();
}

function bindNotificationAudioUnlock() {
  if (notificationAudioUnlockBound) return;
  notificationAudioUnlockBound = true;
  const unlock = () => { unlockNotificationAudio(); };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('touchstart', unlock, true);
  document.addEventListener('keydown', unlock, true);
}

function playNotificationTone(kind = 'message') {
  unlockNotificationAudio();
  const context = notificationAudioContext;
  if (!context || context.state !== 'running') {
    console.warn('BBM notification tone waits for a user gesture to unlock audio.');
    return false;
  }
  const frequencies = kind === 'ping' ? [880, 660] : [740];
  const startAt = context.currentTime + 0.015;
  frequencies.forEach((frequency, index) => {
    const start = startAt + index * 0.16;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.055, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.14);
  });
  return true;
}
let bbmHistoryBound = false;

function pushBbmViewState(view, friendId) {
  const current = window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
  if (current.bbmView === view && current.bbmFriendId === friendId) return;
  window.history.pushState({ ...current, bbmView: view, bbmFriendId: friendId }, document.title, window.location.href);
}

function bindBbmHistory() {
  if (bbmHistoryBound) return;
  bbmHistoryBound = true;
  window.addEventListener('popstate', (event) => {
    if (voiceNoteMode) cancelVoiceNoteRecorder();
    const state = event.state;
    if (state?.bbmView === 'chat' && state.bbmFriendId) {
      void openChat(state.bbmFriendId, { fromHistory: true }).then(() => {
        if (pendingVoiceNoteOpen) {
          pendingVoiceNoteOpen = false;
          showVoiceNoteRecorder();
        }
      }).catch((error) => {
        pendingVoiceNoteOpen = false;
        showConversationError('Catatan suara tidak dapat dibuka: ' + (error?.message || 'Coba lagi.'));
      });
      return;
    }
    if (state?.bbmView === 'contact-profile' && state.bbmFriendId) {
      pendingVoiceNoteOpen = false;
      openContactProfile(state.bbmFriendId, { fromHistory: true });
      return;
    }
    if (state?.bbmView === 'attachment' && state.bbmFriendId) {
      pendingVoiceNoteOpen = false;
      openAttachmentActivity(state.bbmFriendId, { fromHistory: true });
      return;
    }
    pendingVoiceNoteOpen = false;
    if (activeChatId) {
      activeChatId = null;
      activeGroupId = null;
      chatLoadSequence += 1;
      removeConversationChannel();
      switchTab(currentTab);
    }
  });
}
function createChatShell() {
  bindNotificationAudioUnlock();
  bindBbmHistory();
  app.innerHTML = `
    <header class="bbm-actionbar" id="actionBar">
      <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title" id="screenTitle">BBM</div></div>
    </header>
    <main class="bbm-screen-body bbm-chat-list" id="chatList" aria-live="polite" role="list">
      <p class="bbm-chat-loading">Memuat obrolan…</p>
    </main>
    <main class="bbm-screen-body bbm-chat-screen" id="conversation" aria-live="polite" hidden></main>
    <div id="emojiPanel" hidden>
      <div class="bbm-emoticon-picker" id="emojiGrid"></div>
      <div class="bbm-emoticon-footer" aria-hidden="true">
        <span class="bbm-emoticon-page active"></span>
        <span class="bbm-emoticon-page"></span>
        <span class="bbm-emoticon-page"></span>
      </div>
    </div>
    <div class="bbm-voice-note-recorder" id="voiceNoteRecorderPanel" hidden>
      <div class="bbm-voice-note-title">Catatan Suara</div>
      <div class="bbm-voice-note-control">
        <button class="bbm-voice-note-record-button" id="voiceNoteRecordButton" type="button" aria-label="Mulai merekam">
          <img src="assets/original-apk/res/drawable-xhdpi/voicenote_record.png" alt="" width="30" height="30">
        </button>
        <p class="bbm-voice-note-status" id="voiceNoteStatus" role="status" aria-live="polite">Tekan tombol untuk mulai merekam</p>
      </div>
      <div class="bbm-voice-note-progress">
        <div class="bbm-voice-note-progress-track"><span id="voiceNoteProgressFill"></span></div>
        <div class="bbm-voice-note-times"><span id="voiceNoteCurrentTime">00:00</span><span id="voiceNoteDuration">00:00</span></div>
      </div>
      <audio id="voiceNotePreview" preload="metadata" hidden></audio>
    </div>
    <div class="bbm-input-bar" id="composer" hidden>
      <input id="fileInput" type="file" accept="image/*,.pdf,.txt,.zip,.mp3,.ogg,.webm" hidden>
      <div id="messageInput" class="bbm-composer-editable" contenteditable="true" role="textbox" aria-label="Masukkan pesan" aria-multiline="false" data-placeholder="Masukkan pesan"></div>
      <button class="bbm-input-emoticon-btn" id="emojiToggle" type="button" aria-label="Buka emotikon" aria-expanded="false">
        <img class="bbm-input-emoticon-image" src="assets/inputbar/emoticon_button.png" alt="" width="24" height="24">
      </button>
    </div>
    <div class="bbm-footer-actionbar" id="conversationFooter" hidden>
      <button class="bbm-footer-actionbar-back" id="footerBack" type="button">
        <img class="bbm-footer-actionbar-back-image" src="assets/actionbar/back.png" alt="" width="40" height="40">
        <span>Kembali</span>
      </button>
      <img class="bbm-footer-actionbar-divider" src="assets/original-apk/res/drawable-mdpi/actionbar_back_divider.png" alt="" width="15" height="62">
      <button class="bbm-footer-actionbar-item" id="footerInviteMoreAction" type="button">
        <img src="assets/original-apk/res/drawable-xhdpi/invite_more.png" alt="" width="40" height="40">
        <span>Undang Lainnya</span>
      </button>
      <button class="bbm-footer-actionbar-item" id="footerAttachAction" type="button">
        <img src="assets/original-apk/res/drawable-xhdpi/attach.png" alt="" width="40" height="40">
        <span>Lampirkan</span>
      </button>
      <button class="bbm-footer-actionbar-item" id="footerSendAction" type="button" disabled>
        <img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_send_grey.png" data-enabled-src="assets/original-apk/res/drawable-xhdpi/ic_overflow_send.png" data-disabled-src="assets/original-apk/res/drawable-xhdpi/ic_overflow_send_grey.png" alt="" width="40" height="40">
        <span>Kirim</span>
      </button>
      <button class="bbm-footer-actionbar-item bbm-footer-actionbar-voice-item" id="footerVoiceCancelAction" type="button" hidden>
        <img src="assets/original-apk/res/drawable-xhdpi/voicenote_cancel.png" alt="" width="40" height="40">
        <span>Batal</span>
      </button>
      <button class="bbm-footer-actionbar-item bbm-footer-actionbar-voice-item" id="footerVoiceRerecordAction" type="button" disabled hidden>
        <img src="assets/original-apk/res/drawable-xhdpi/voicenote_rerecord_disabled.png" data-enabled-src="assets/original-apk/res/drawable-xhdpi/voicenote_rerecord.png" data-disabled-src="assets/original-apk/res/drawable-xhdpi/voicenote_rerecord_disabled.png" alt="" width="40" height="40">
        <span>Rekam Ulang</span>
      </button>
      <button class="bbm-footer-actionbar-item bbm-footer-actionbar-voice-item" id="footerVoiceSendAction" type="button" disabled hidden>
        <img src="assets/original-apk/res/drawable-xhdpi/voicenote_send_disabled.png" data-enabled-src="assets/original-apk/res/drawable-xhdpi/voicenote_send.png" data-disabled-src="assets/original-apk/res/drawable-xhdpi/voicenote_send_disabled.png" alt="" width="40" height="40">
        <span>Kirim</span>
      </button>
      <button class="bbm-footer-actionbar-overflow" id="conversationMore" type="button" aria-label="Menu percakapan" aria-haspopup="menu" aria-controls="conversationMenu" aria-expanded="false">
        <img class="bbm-footer-actionbar-overflow-image" src="assets/original-apk/res/drawable-mdpi/ic_tab_actionoverflow_centered.png" alt="" width="4" height="17">
      </button>
    </div>
    <div class="bbm-conversation-menu" id="conversationMenu" role="menu" aria-label="Aksi tambahan" hidden>
      <div class="bbm-conversation-menu-list">
        <button type="button" role="menuitem" id="menuInviteMoreSecondaryAction"><img src="assets/original-apk/res/drawable-xhdpi/invite_more.png" alt=""><span>Undang Lainnya</span></button>
        <button type="button" role="menuitem" id="menuAttachAction"><img src="assets/original-apk/res/drawable-xhdpi/attach.png" alt=""><span>Lampirkan</span></button>
        <button type="button" role="menuitem" id="menuSendAction"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_send.png" alt=""><span>Kirim</span></button>
        <button type="button" role="menuitem" id="sendPingAction"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_ping.png" alt=""><span>Ping</span></button>
        <button type="button" role="menuitem" id="copyChatAction"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_copy_chat.png" alt=""><span>Salin Obrolan</span></button>
      </div>
      <div class="bbm-conversation-menu-bottom" id="conversationMenuBottom">
        <button type="button" role="menuitem" id="menuEndChatSecondaryAction"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_delete.png" alt=""><span>Akhiri Obrolan</span></button>
      </div>
    </div>
    <nav class="bbm-tab-bar" aria-label="Navigasi BBM">
      <button class="bbm-tab bbm-tab-overflow bbm-tab-overflow-left" id="leftTabMenuButton" type="button" aria-expanded="false" aria-controls="mainSlideMenu" aria-label="Buka menu"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_taboverflow.png" alt=""></button>
      <button class="bbm-tab bbm-tab-main bbm-tab-invites" type="button" data-tab="invites"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_invites.png" alt=""><span class="bbm-tab-label">Undangan</span></button>
      <button class="bbm-tab bbm-tab-main bbm-tab-updates" type="button" data-tab="feeds"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_updates.png" alt=""><span class="bbm-tab-label">Pembaruan</span></button>
      <button class="bbm-tab bbm-tab-main bbm-tab-chats active" type="button" data-tab="chats" aria-current="page"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_chats.png" alt=""><span class="bbm-tab-label">Obrolan</span></button>
      <button class="bbm-tab bbm-tab-main bbm-tab-contacts" type="button" data-tab="contacts"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_contacts.png" alt=""><span class="bbm-tab-label">Kontak</span></button>
      <button class="bbm-tab bbm-tab-main bbm-tab-groups" type="button" data-tab="groups"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabicons/ic_tab_groups.png" alt=""><span class="bbm-tab-label">Grup</span></button>
      <button class="bbm-tab bbm-tab-overflow bbm-tab-overflow-right" id="rightTabMenuButton" type="button" aria-expanded="false" aria-controls="rightTabMenu" aria-label="Menu aksi"><img class="bbm-tab-icon bbm-tab-icon-image" src="assets/tabbar-original/ic_tab_actionoverflow_centered.png" alt=""></button>
      <div class="bbm-tab-menu bbm-tab-menu-right" id="rightTabMenu" hidden role="menu">
        <button type="button" role="menuitem" id="menuAddContact"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_invite.png" alt=""><span>Tambah kontak</span></button>
        <button type="button" role="menuitem" id="menuBroadcast"><img src="assets/original-apk/res/drawable-xhdpi/ic_overflow_broadcast.png" alt=""><span>Broadcast</span></button>
        <button type="button" role="menuitem" id="menuProfile">Profil</button>
        <button type="button" role="menuitem" id="menuSignOut">Keluar</button>
      </div>
    </nav>
    <aside class="bbm-slidemenu" id="mainSlideMenu" hidden aria-label="Menu BBM">
      <div class="bbm-slidemenu-header" id="drawerProfile" role="button" tabindex="0" aria-label="Buka Profil Saya">
        <div class="bbm-slidemenu-header-avatar-wrap"><div class="bbm-slidemenu-header-avatar" id="drawerAvatar"></div><div class="bbm-slidemenu-header-badge"></div></div>
        <div class="bbm-slidemenu-header-text">
          <div class="bbm-slidemenu-header-name" id="drawerName"></div>
          <div class="bbm-slidemenu-header-status" id="drawerStatus"></div>
        </div>
      </div>
      <div class="bbm-slidemenu-divider-top"></div>
      <div class="bbm-slidemenu-item" role="button" tabindex="0" id="drawerSettings"><div class="bbm-slidemenu-item-icon-wrap"><div class="bbm-slidemenu-item-icon settings" aria-hidden="true"></div></div><div class="bbm-slidemenu-item-text"><div class="bbm-slidemenu-item-title">Pengaturan</div></div></div>
      <div class="bbm-slidemenu-item" role="button" tabindex="0" id="drawerSignOut"><div class="bbm-slidemenu-item-icon-wrap"></div><div class="bbm-slidemenu-item-text"><div class="bbm-slidemenu-item-title">Keluar</div></div></div>
      <div class="bbm-slidemenu-item" role="button" tabindex="0" id="drawerReportProblem"><div class="bbm-slidemenu-item-icon-wrap"></div><div class="bbm-slidemenu-item-text"><div class="bbm-slidemenu-item-title">Laporkan Masalah</div></div></div>
    </aside>`;

  const leftMenuButton = document.getElementById('leftTabMenuButton');
  const rightMenuButton = document.getElementById('rightTabMenuButton');
  const drawer = document.getElementById('mainSlideMenu');
  updateDrawerProfile();
  const rightMenu = document.getElementById('rightTabMenu');
  const closeTabMenus = () => {
    drawer.hidden = true;
    rightMenu.hidden = true;
    leftMenuButton.setAttribute('aria-expanded', 'false');
    rightMenuButton.setAttribute('aria-expanded', 'false');
  };
  leftMenuButton.addEventListener('click', () => {
    const opening = drawer.hidden;
    closeTabMenus();
    drawer.hidden = !opening;
    leftMenuButton.setAttribute('aria-expanded', String(opening));
  });
  rightMenuButton.addEventListener('click', () => {
    const opening = rightMenu.hidden;
    closeTabMenus();
    rightMenu.hidden = !opening;
    rightMenuButton.setAttribute('aria-expanded', String(opening));
  });
  drawer.querySelectorAll('[data-drawer-tab]').forEach((button) => {
    const activate = () => { closeTabMenus(); void switchTab(button.dataset.drawerTab); };
    button.addEventListener('click', activate);
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); }
    });
  });
  const openOwnProfile = () => { closeTabMenus(); void editProfile(); };
  document.getElementById('drawerProfile').addEventListener('click', openOwnProfile);
  document.getElementById('drawerProfile').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openOwnProfile(); }
  });
  document.getElementById('drawerSettings').addEventListener('click', () => { closeTabMenus(); void showSettings(); });
  const reportFromDrawer = () => { closeTabMenus(); reportProblemDialog(); };
  const drawerReport = document.getElementById('drawerReportProblem');
  drawerReport.addEventListener('click', reportFromDrawer);
  drawerReport.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); reportFromDrawer(); }
  });
  const signOutCurrentDevice = async () => {
    closeTabMenus();
    const { error } = await window.bbmSupabase.auth.signOut({ scope: 'local' });
    if (error) showChatError(`Gagal keluar: ${error.message}`);
    else showLogin();
  };
  const drawerSignOut = document.getElementById('drawerSignOut');
  drawerSignOut.addEventListener('click', () => void signOutCurrentDevice());
  drawerSignOut.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      void signOutCurrentDevice();
    }
  });
  document.getElementById('menuAddContact').addEventListener('click', () => { closeTabMenus(); addFriendDialog(); });
  document.getElementById('menuBroadcast').addEventListener('click', () => { closeTabMenus(); broadcastDialog(); });
  document.getElementById('menuProfile').addEventListener('click', () => { closeTabMenus(); void editProfile(); });
  document.getElementById('menuSignOut').addEventListener('click', () => void signOutCurrentDevice());
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.bbm-tab-bar') && !event.target.closest('.bbm-slidemenu')) closeTabMenus();
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeTabMenus(); });
  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => void switchTab(button.dataset.tab));
  });
  document.getElementById('fileInput').addEventListener('change', () => void handleAttachmentSelection());
  const conversationFooter = document.getElementById('conversationFooter');
  const conversationMenu = document.getElementById('conversationMenu');
  const conversationMore = document.getElementById('conversationMore');
  let conversationMenuFrame = 0;
  let conversationMenuCloseTimer = 0;
  const openConversationMenu = () => {
    window.clearTimeout(conversationMenuCloseTimer);
    conversationMenu.hidden = false;
    conversationMenuFrame = window.requestAnimationFrame(() => {
      app.classList.add('bbm-secondary-menu-open');
    });
    conversationMore.setAttribute('aria-expanded', 'true');
  };
  const closeConversationMenu = () => {
    window.cancelAnimationFrame(conversationMenuFrame);
    app.classList.remove('bbm-secondary-menu-open');
    conversationMore.setAttribute('aria-expanded', 'false');
    window.clearTimeout(conversationMenuCloseTimer);
    if (!conversationMenu.hidden) {
      conversationMenuCloseTimer = window.setTimeout(() => {
        if (!app.classList.contains('bbm-secondary-menu-open')) conversationMenu.hidden = true;
      }, 220);
    }
  };
  conversationMore.addEventListener('click', () => {
    if (conversationMenu.hidden) openConversationMenu();
    else closeConversationMenu();
  });
  document.getElementById('footerInviteMoreAction').addEventListener('click', () => {
    showConversationError('Undang peserta tambahan belum tersedia di versi web ini.');
  });
  document.getElementById('footerAttachAction').addEventListener('click', () => {
    if (activeChatId && !activeGroupId) openAttachmentActivity(activeChatId);
  });
  document.getElementById('footerSendAction').addEventListener('click', () => void sendMsg());
  document.getElementById('voiceNoteRecordButton').addEventListener('click', handleVoiceNoteRecordButton);
  document.getElementById('footerVoiceCancelAction').addEventListener('click', cancelVoiceNoteRecorder);
  document.getElementById('footerVoiceRerecordAction').addEventListener('click', () => void startVoiceNoteRecording());
  document.getElementById('footerVoiceSendAction').addEventListener('click', () => void sendVoiceNote());
  const voiceNotePreview = document.getElementById('voiceNotePreview');
  voiceNotePreview.addEventListener('timeupdate', updateVoiceNoteProgress);
  voiceNotePreview.addEventListener('loadedmetadata', updateVoiceNoteProgress);
  voiceNotePreview.addEventListener('ended', () => {
    if (voiceNoteMode) {
      voiceNoteState = 'ready';
      updateVoiceNoteUI();
    }
  });
  document.querySelector('.bbm-voice-note-progress-track').addEventListener('click', (event) => {
    const audio = document.getElementById('voiceNotePreview');
    const track = event.currentTarget;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const bounds = track.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    audio.currentTime = fraction * audio.duration;
    updateVoiceNoteProgress();
  });

  // Native secondary menu uses a right-edge margin gesture. Keep the gesture
  // passive so ordinary vertical scrolling and browser navigation remain intact.
  let secondaryMenuTouchStart = null;
  let secondaryMenuGestureAt = 0;
  app.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1 || conversation.hidden) {
      secondaryMenuTouchStart = null;
      return;
    }
    const touch = event.touches[0];
    const rect = app.getBoundingClientRect();
    const panelEdge = rect.left + rect.width * 0.2;
    const menuOpen = !conversationMenu.hidden && app.classList.contains('bbm-secondary-menu-open');
    const startsAtRightEdge = touch.clientX >= rect.right - 24;
    const startsAtPanelEdge = menuOpen && touch.clientX >= panelEdge && touch.clientX <= panelEdge + 28;
    secondaryMenuTouchStart = (startsAtRightEdge || startsAtPanelEdge)
      ? { x: touch.clientX, y: touch.clientY, menuOpen }
      : null;
  }, { passive: true });
  app.addEventListener('touchend', (event) => {
    if (!secondaryMenuTouchStart || event.changedTouches.length !== 1) return;
    const start = secondaryMenuTouchStart;
    secondaryMenuTouchStart = null;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dy) > 45 || Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    if (!start.menuOpen && dx < -55) {
      secondaryMenuGestureAt = Date.now();
      openConversationMenu();
    } else if (start.menuOpen && dx > 55) {
      secondaryMenuGestureAt = Date.now();
      closeConversationMenu();
    }
  }, { passive: true });
  app.addEventListener('touchcancel', () => {
    secondaryMenuTouchStart = null;
  }, { passive: true });

  document.addEventListener('click', (event) => {
    if (Date.now() - secondaryMenuGestureAt < 400) return;
    if (!event.target.closest('#conversationMenu') && !event.target.closest('#conversationMore')) closeConversationMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeConversationMenu();
  });
  document.getElementById('sendPingAction').addEventListener('click', () => {
    closeConversationMenu();
    void sendPing();
  });
  document.getElementById('menuSendAction').addEventListener('click', () => {
    closeConversationMenu();
    if (activeChatId && !activeGroupId) void sendMsg();
    else showConversationNotice('Send hanya tersedia di percakapan pribadi.');
  });
  document.getElementById('menuAttachAction').addEventListener('click', () => {
    closeConversationMenu();
    if (activeChatId && !activeGroupId) openAttachmentActivity(activeChatId);
  });
  document.getElementById('menuInviteMoreSecondaryAction').addEventListener('click', () => {
    closeConversationMenu();
    showConversationError('Undang peserta tambahan belum tersedia di versi web ini.');
  });
  document.getElementById('menuEndChatSecondaryAction').addEventListener('click', () => {
    closeConversationMenu();
    showConversationNotice('Akhiri Obrolan belum diaktifkan; tidak ada percakapan yang dihapus.');
  });
  document.getElementById('copyChatAction').addEventListener('click', async () => {
    closeConversationMenu();
    const rows = [...document.querySelectorAll('#conversation .bbm-message-row')];
    const friend = friends.find((item) => item.id === activeChatId);
    const transcript = rows.map((row) => {
      const outgoing = row.classList.contains('outgoing');
      const body = row.querySelector('.bbm-message-body')?.innerText?.trim() || '';
      const attachment = row.querySelector('.bbm-message-attachment')?.textContent || '';
      const audio = row.querySelector('audio') ? '[Catatan suara]' : '';
      const content = [body, attachment, audio].filter(Boolean).join(' ');
      return content ? `${outgoing ? 'Saya' : (friend?.display_name || 'Kontak')}: ${content}` : '';
    }).filter(Boolean).join('\\n');
    if (!transcript) {
      showConversationError('Belum ada pesan untuk disalin.');
      return;
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard tidak tersedia di browser ini.');
      await navigator.clipboard.writeText(transcript);
      showConversationNotice('Pesan obrolan yang sedang dimuat berhasil disalin.');
    } catch (error) {
      showConversationError(`Obrolan belum dapat disalin: ${error?.message || 'Periksa izin browser.'}`);
    }
  });
  document.getElementById('footerBack').addEventListener('click', () => {
    closeConversationMenu();
    if (voiceNoteMode) {
      cancelVoiceNoteRecorder();
      return;
    }
    if (document.getElementById('attachmentActivity')) {
      window.history.back();
      return;
    }
    if (activeProfileBackAction) {
      const backAction = activeProfileBackAction;
      activeProfileBackAction = null;
      backAction();
      return;
    }
    if (!activeChatId) return;
    window.history.back();
  });
  document.getElementById('emojiToggle').addEventListener('click', () => {
    const panel = document.getElementById('emojiPanel');
    panel.hidden = !panel.hidden;
    document.getElementById('emojiToggle').setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) renderEmojiPicker();
  });
  document.getElementById('messageInput').addEventListener('input', handleComposerInput);
  document.getElementById('messageInput').addEventListener('focus', () => {
    const footer = document.getElementById('conversationFooter');
    if (footer && !appSettings.actionBarWithKeyboard) footer.hidden = true;
  });
  document.getElementById('messageInput').addEventListener('blur', () => {
    const footer = document.getElementById('conversationFooter');
    if (footer && activeChatId) footer.hidden = false;
  });
  document.getElementById('messageInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMsg();
    }
  });

}

function renderMainActionBar() {
  const actionBar = document.getElementById('actionBar');
  if (!actionBar || activeChatId) return;
  const name = profile.display_name || 'BBM';
  const status = profile.status_text || (profile.status === 'Busy' ? 'Sibuk' : 'Tersedia');
  const avatar = profile.avatar_signed_url
    ? `<img src="${escapeHtml(profile.avatar_signed_url)}" alt="">`
    : `<span class="bbm-home-avatar-initials">${escapeHtml(initials(name))}</span>`;
  actionBar.classList.add('bbm-actionbar-home');
  actionBar.innerHTML = `
    <button class="bbm-home-profile" id="homeProfileButton" type="button" aria-label="Buka profil saya">
      <span class="bbm-home-avatar">${avatar}</span>
      <span class="bbm-home-profile-text">
        <span class="bbm-home-profile-name">${escapeHtml(name)}${profile.is_verified ? ' <span class="bbm-verified-badge" role="img" aria-label="Akun terverifikasi" title="Akun terverifikasi">✓</span>' : ''}</span>
        <span class="bbm-home-profile-status">${escapeHtml(status)}</span>
      </span>
    </button>
    <button class="bbm-actionbar-quickchat" id="quickChatButton" type="button" aria-label="Mulai obrolan baru"></button>`;
  document.getElementById('homeProfileButton')?.addEventListener('click', () => void editProfile());
  document.getElementById('quickChatButton')?.addEventListener('click', () => {
    switchTab('contacts');
    document.querySelector('.bbm-search-input')?.focus();
  });
}

function updateDrawerProfile() {
  const name = document.getElementById('drawerName');
  const status = document.getElementById('drawerStatus');
  const avatar = document.getElementById('drawerAvatar');
  if (name && status && avatar) {
    name.textContent = profile.display_name || '';
    const verifiedBadge = createVerifiedBadge(profile.is_verified);
    if (verifiedBadge) name.append(verifiedBadge);
    status.textContent = profile.status_text || (profile.status === 'Busy' ? 'Sibuk' : 'Tersedia');
    avatar.replaceChildren();
    if (profile.avatar_signed_url) {
      const image = document.createElement('img');
      image.src = profile.avatar_signed_url;
      image.alt = '';
      avatar.append(image);
    }
  }
  if (document.getElementById('actionBar')?.classList.contains('bbm-actionbar-home')) {
    renderMainActionBar();
  }
}

function switchTab(tab) {
  if (!['chats', 'contacts', 'groups', 'feeds', 'invites'].includes(tab)) return;
  if (voiceNoteMode) cancelVoiceNoteRecorder();
  currentTab = tab;
  activeChatId = null;
  activeGroupId = null;
  chatLoadSequence += 1;
  removeConversationChannel();
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const conversationFooter = document.getElementById('conversationFooter');
  const emojiPanel = document.getElementById('emojiPanel');
  const nav = document.querySelector('.bbm-tab-bar');
  const actionBar = document.getElementById('actionBar');
  if (conversation) conversation.hidden = true;
  if (composer) composer.hidden = true;
  if (conversationFooter) conversationFooter.hidden = true;
  if (emojiPanel) emojiPanel.hidden = true;
  if (nav) nav.hidden = false;
  if (actionBar) renderMainActionBar();
  document.querySelectorAll('[data-tab]').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tab);
    if (button.dataset.tab === tab) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const leftOverflow = document.getElementById('leftTabMenuButton');
  if (leftOverflow) {
    leftOverflow.classList.remove('active');
    leftOverflow.removeAttribute('aria-current');
  }
  renderTabContent();
}

function renderTabContent() {
  const list = document.getElementById('chatList');
  if (!list) return;
  // chatList is hidden (list.hidden = true) while a conversation, settings
  // screen, or profile is open; every normal tab render must unhide it or
  // the tab bar / back button silently leaves the screen blank.
  list.hidden = false;
  list.className = 'bbm-screen-body bbm-chat-list';
  list.setAttribute('role', 'list');
  list.setAttribute('aria-live', 'polite');
  list.classList.toggle('bbm-contacts-screen', currentTab === 'contacts');
  if (currentTab === 'chats') {
    renderChatRows(friends, recentMessages, activeUserId);
    return;
  }
  if (currentTab === 'contacts' || currentTab === 'invites') {
    renderPeople();
    return;
  }
  if (currentTab === 'groups') {
    void loadGroups();
    return;
  }
  if (currentTab === 'feeds') {
    void loadFeed();
    return;
  }
}

function createBbmEmptyIllustration(src, width, height) {
  const image = document.createElement('img');
  image.className = 'bbm-empty-illustration';
  image.src = src;
  image.alt = '';
  image.width = width;
  image.height = height;
  image.setAttribute('aria-hidden', 'true');
  return image;
}

function renderPeople() {
  const list = document.getElementById('chatList');
  if (!list) return;
  if (currentTab === 'chats') {
    renderChatRows(friends, recentMessages, activeUserId);
    return;
  }
  const people = currentTab === 'contacts'
    ? friends.filter((friend) => friend.status === 'accepted')
    : friends.filter((friend) => friend.status === 'pending');
  if (currentTab === 'contacts') {
    renderContacts(list, people);
    return;
  }
  if (people.length === 0) {
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'bbm-empty-state';
    const empty = document.createElement('p');
    empty.className = 'bbm-chat-empty';
    empty.textContent = 'Tidak ada undangan baru.';
    emptyWrap.append(
      createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_invitations.png', 89, 80),
      empty
    );
    list.replaceChildren(emptyWrap);
  } else {
    const fragment = document.createDocumentFragment();
    for (const friend of people) {
      if (currentTab === 'invites') {
        const row = document.createElement('div');
        row.className = 'bbm-invite-row';
        row.setAttribute('role', 'listitem');
        const avatar = document.createElement('div');
        avatar.className = 'bbm-invite-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        if (friend.avatar_signed_url) {
          const image = document.createElement('img');
          image.src = friend.avatar_signed_url;
          image.alt = '';
          image.loading = 'lazy';
          avatar.append(image);
        } else {
          avatar.textContent = initials(friend.display_name || 'Pengguna BBM');
        }
        const name = document.createElement('div');
        name.className = 'bbm-invite-username';
        name.textContent = friend.display_name || 'Pengguna BBM';
        const date = document.createElement('div');
        date.className = 'bbm-invite-date';
        date.textContent = friend.incoming ? 'Masuk' : 'Terkirim';
        const greeting = document.createElement('div');
        greeting.className = 'bbm-invite-greeting';
        greeting.textContent = friend.incoming ? 'Permintaan kontak masuk' : 'Menunggu konfirmasi';
        row.append(avatar, name, date, greeting);
        if (friend.incoming) {
          const actions = document.createElement('div');
          actions.className = 'bbm-invite-actions';
          const accept = document.createElement('button');
          accept.className = 'bbm-invite-btn accept';
          accept.type = 'button';
          accept.textContent = 'Terima';
          accept.addEventListener('click', () => void acceptFriendRequest(friend));
          actions.append(accept);
          row.append(actions);
        }
        fragment.append(row);
        continue;
      }
    }
    list.replaceChildren(fragment);
  }
}

function renderContacts(list, people) {
  const fragment = document.createDocumentFragment();
  const searchBar = document.createElement('div');
  searchBar.className = 'bbm-search-bar';
  const searchWrap = document.createElement('div');
  searchWrap.className = 'bbm-search-input-wrap';
  const search = document.createElement('input');
  search.className = 'bbm-search-input';
  search.type = 'search';
  search.placeholder = 'Cari kontak';
  search.setAttribute('aria-label', 'Cari kontak');
  const clearSearch = document.createElement('button');
  clearSearch.className = 'bbm-search-clear';
  clearSearch.type = 'button';
  clearSearch.setAttribute('aria-label', 'Hapus pencarian');
  searchWrap.append(search, clearSearch);
  searchBar.append(searchWrap);

  const divider = document.createElement('div');
  divider.className = 'bbm-contacts-divider';
  const header = document.createElement('div');
  header.className = 'bbm-contacts-header';
  const heading = document.createElement('span');
  heading.textContent = 'Kontak';
  header.append(heading);
  const count = document.createElement('span');
  count.className = 'bbm-contacts-count';
  count.textContent = String(people.length);
  header.append(count);

  const contactItems = document.createElement('div');
  contactItems.className = `bbm-contacts-items is-${contactLayout}`;
  contactItems.setAttribute('role', 'list');
  for (const friend of people) {
    const name = friend.display_name || 'BBM Contact';
    const status = contactStatusText(friend);
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `bbm-contact-${contactLayout}-item`;
    item.setAttribute('role', 'listitem');
    item.setAttribute('aria-label', `${name}, ${status}`);
    item.dataset.searchText = `${name} ${status}`.toLowerCase();

    const avatar = document.createElement('span');
    avatar.className = contactLayout === 'grid' ? 'bbm-contact-grid-avatar' : 'bbm-contact-list-avatar';
    const image = document.createElement('img');
    image.src = friend.avatar_signed_url || getOriginalDefaultAvatar(friend.id);
    image.alt = '';
    image.loading = 'lazy';
    avatar.append(image);

    if (contactLayout === 'grid') {
      const label = document.createElement('span');
      label.className = 'bbm-contact-grid-label';
      label.textContent = name;
      const verifiedBadge = createVerifiedBadge(friend.is_verified);
      if (verifiedBadge) label.append(verifiedBadge);
      const busy = document.createElement('span');
      busy.className = 'bbm-contact-grid-busy';
      busy.hidden = friend.presence !== 'Busy';
      busy.setAttribute('aria-label', 'Busy');
      item.append(avatar, label, busy);
    } else {
      const text = document.createElement('span');
      text.className = 'bbm-contact-list-text';
      const title = document.createElement('span');
      title.className = 'bbm-contact-list-title';
      title.textContent = name;
      const verifiedBadge = createVerifiedBadge(friend.is_verified);
      if (verifiedBadge) title.append(verifiedBadge);
      const subtitle = document.createElement('span');
      subtitle.className = 'bbm-contact-list-subtitle';
      subtitle.textContent = status;
      text.append(title, subtitle);
      const busy = document.createElement('span');
      busy.className = 'bbm-contact-list-busy';
      busy.hidden = friend.presence !== 'Busy';
      busy.setAttribute('aria-label', 'Busy');
      item.append(avatar, busy, text);
    }
    item.addEventListener('click', () => void openChat(friend.id));
    contactItems.append(item);
  }

  const empty = document.createElement('div');
  empty.className = 'bbm-contacts-empty';
  const emptyText = document.createElement('p');
  emptyText.className = 'bbm-contacts-empty-text';
  emptyText.textContent = people.length ? 'Kontak tidak ditemukan.' : 'Belum ada kontak.';
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.textContent = 'Tambah Kontak';
  addButton.addEventListener('click', addFriendDialog);
  empty.append(
    createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_contacts_guy.png', 91, 91),
    emptyText,
    addButton
  );
  contactItems.append(empty);

  const filterContacts = () => {
    const query = search.value.trim().toLowerCase();
    searchBar.classList.toggle('has-text', Boolean(search.value));
    let visibleCount = 0;
    for (const item of contactItems.querySelectorAll('[data-search-text]')) {
      item.hidden = !item.dataset.searchText.includes(query);
      if (!item.hidden) visibleCount += 1;
    }
    emptyText.textContent = people.length ? 'Kontak tidak ditemukan.' : 'Belum ada kontak.';
    empty.classList.toggle('is-visible', visibleCount === 0);
  };
  clearSearch.addEventListener('click', () => {
    search.value = '';
    filterContacts();
    search.focus();
  });
  search.addEventListener('input', filterContacts);
  filterContacts();

  fragment.append(searchBar, divider, header, contactItems);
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

function contactStatusText(friend) {
  const statusText = String(friend.status_text || '').trim();
  if (statusText.toLowerCase().includes('bbm rewind')) {
    return friend.presence === 'Busy' ? 'Sibuk' : 'Tersedia';
  }
  return statusText || (friend.presence === 'Busy' ? 'Sibuk' : 'Tersedia');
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

  const latestByFriend = new Map();
  for (const message of messages) {
    const friendId = message.sender_id === userId ? message.recipient_id : message.sender_id;
    if (!latestByFriend.has(friendId)) latestByFriend.set(friendId, message);
  }
  // BBM's Chats screen is a history of existing conversations, not a second
  // Contacts directory. Contacts without a message stay on the Contacts tab.
  const rows = acceptedFriends.filter((friend) => latestByFriend.has(friend.id)).map((friend) => ({
    friend,
    latest: latestByFriend.get(friend.id)
  })).sort((a, b) => {
    const aTime = a.latest ? Date.parse(a.latest.created_at) : 0;
    const bTime = b.latest ? Date.parse(b.latest.created_at) : 0;
    if (aTime !== bTime) return bTime - aTime;
    return (a.friend.display_name || '').localeCompare(b.friend.display_name || '', 'id');
  });

  if (rows.length === 0) {
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'bbm-empty-state';
    const empty = document.createElement('p');
    empty.className = 'bbm-chat-empty';
    empty.textContent = 'Tidak ada obrolan.';
    emptyWrap.append(
      createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_chats_guy.png', 88, 80),
      empty
    );
    list.replaceChildren(emptyWrap);
    return;
  }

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
    if (friend.avatar_signed_url) {
      const image = document.createElement('img');
      image.src = friend.avatar_signed_url;
      image.alt = '';
      image.loading = 'lazy';
      avatar.append(image);
    }

    const busy = document.createElement('span');
    busy.className = 'bbm-chat-busy';
    busy.hidden = friend.presence !== 'Busy';
    busy.setAttribute('aria-label', 'Sibuk');

    const body = document.createElement('div');
    body.className = 'bbm-chat-row-body';
    const topLine = document.createElement('div');
    topLine.className = 'bbm-chat-row-top';
    const title = document.createElement('div');
    title.className = 'bbm-chat-title';
    title.textContent = name;
    const verifiedBadge = createVerifiedBadge(friend.is_verified);
    if (verifiedBadge) title.append(verifiedBadge);
    const time = document.createElement('div');
    time.className = 'bbm-chat-date';
    time.textContent = latest ? formatChatTime(latest.created_at) : '';
    topLine.append(title, time);

    const preview = document.createElement('div');
    preview.className = 'bbm-chat-subtitle';
    if (latest?.message_type === 'ping') {
      preview.textContent = 'PING';
    } else if (latest?.attachment_name) {
      preview.textContent = String(latest.attachment_type || '').startsWith('audio/')
        ? 'Catatan suara'
        : `Lampiran: ${latest.attachment_name}`;
    } else if (latest) {
      renderBbmEmoticonText(preview, latest.body || 'Lampiran', 'bbm-chat-preview-emoticon');
    } else {
      preview.textContent = '';
    }
    body.append(topLine, preview);
    row.append(avatar, busy, body);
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

async function loadOwnProfile(userId = activeUserId) {
  if (!userId || userId !== activeUserId) throw new Error('Sesi akun berubah. Muat ulang profil.');
  const [profileResult, pinResult] = await Promise.all([
    window.bbmSupabase
      .from('profiles')
      .select('id,display_name,avatar_url,status,status_text,is_verified')
      .eq('id', userId)
      .maybeSingle(),
    window.bbmSupabase.rpc('get_my_bbm_pin')
  ]);
  if (profileResult.error) throw profileResult.error;
  if (pinResult.error) throw pinResult.error;
  const loadedProfile = { ...(profileResult.data || {}), pin: pinResult.data || '', avatar_signed_url: '' };
  if (loadedProfile.avatar_url) {
    const avatar = await window.bbmSupabase.storage
      .from('profile-avatars')
      .createSignedUrl(loadedProfile.avatar_url, 3600);
    if (avatar.error) throw avatar.error;
    loadedProfile.avatar_signed_url = avatar.data?.signedUrl || '';
  }
  if (activeUserId === userId) profile = loadedProfile;
  return loadedProfile;
}

async function editProfile() {
  const profileUserId = activeUserId;
  if (!profileUserId) return;

  let ownProfile;
  try {
    ownProfile = await loadOwnProfile(profileUserId);
  } catch (error) {
    const message = `Profil gagal dimuat: ${error?.message || 'Coba lagi.'}`;
    if (activeChatId || activeGroupId) showConversationError(message);
    else showChatError(message);
    return;
  }
  if (activeUserId !== profileUserId) return;
  updateDrawerProfile();

  const list = document.getElementById('chatList');
  const actionBar = document.getElementById('actionBar');
  const nav = document.querySelector('.bbm-tab-bar');
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const emojiPanel = document.getElementById('emojiPanel');
  if (!list || !actionBar) return;

  activeChatId = null;
  activeGroupId = null;
  chatLoadSequence += 1;
  removeConversationChannel();
  list.hidden = false;
  if (conversation) conversation.hidden = true;
  if (composer) composer.hidden = true;
  if (emojiPanel) emojiPanel.hidden = true;
  if (nav) nav.hidden = true;

  const ownPin = /^[0-9a-f]{8}$/i.test(String(ownProfile.pin || ''))
    ? String(ownProfile.pin).toUpperCase()
    : '';
  let activeProfileTab = 'detail';
  let profileViewOpen = true;
  let saveQueue = Promise.resolve();

  actionBar.classList.remove('bbm-actionbar-home');
  actionBar.classList.add('bbm-actionbar-own-profile');
  actionBar.innerHTML = `
    <div class="bbm-ownprofile-actionbar-avatar" id="ownProfileActionAvatar" aria-hidden="true"></div>
    <input class="bbm-ownprofile-actionbar-name" id="ownProfileName" type="text" aria-label="Nama profil" autocomplete="off">
    ${ownProfile.is_verified ? '<span class="bbm-verified-badge bbm-ownprofile-verified" role="img" aria-label="Akun terverifikasi" title="Akun terverifikasi">✓</span>' : ''}
    <span class="bbm-ownprofile-actionbar-edit" aria-hidden="true"><img src="assets/original-apk/res/drawable-xhdpi-v4/ic_edit_profile_name.png" alt="" width="24" height="24"></span>`;

  list.className = 'bbm-screen-body';
  list.removeAttribute('role');
  list.setAttribute('aria-live', 'polite');
  list.innerHTML = `
    <div class="bbm-ownprofile-segmented" role="tablist" aria-label="Bagian profil">
      <button class="active" type="button" id="profileDetailTab" role="tab" aria-selected="true" aria-controls="profileDetailPanel">Detail</button>
      <button type="button" id="profileUpdatesTab" role="tab" aria-selected="false" aria-controls="profileUpdatesPanel">Pembaruan</button>
    </div>
    <div class="bbm-ownprofile-divider"></div>
    <section class="tab-panel active" id="profileDetailPanel" role="tabpanel" aria-labelledby="profileDetailTab">
      <div class="bbm-ownprofile-details">
        <textarea class="bbm-ownprofile-mood" id="profileMood" rows="1" maxlength="80" placeholder="Apa yang Anda pikirkan?" aria-label="Pesan pribadi"></textarea>
        <select class="bbm-ownprofile-spinner" id="profilePresence" aria-label="Ketersediaan">
          <option value="Available">Tersedia</option>
          <option value="Busy">Sibuk</option>
        </select>
        <div class="bbm-ownprofile-pin-row">
          <div class="bbm-ownprofile-pin-label" id="profilePinLabel"></div>
          <button class="bbm-ownprofile-pin-copy" id="copyProfilePin" type="button">Copy PIN</button>
        </div>
        <p class="bbm-profile-pin-feedback" id="profilePinFeedback" role="status" aria-live="polite"></p>
      </div>
    </section>
    <section class="tab-panel" id="profileUpdatesPanel" role="tabpanel" aria-labelledby="profileUpdatesTab" hidden></section>`;

  const avatar = actionBar.querySelector('#ownProfileActionAvatar');
  const name = actionBar.querySelector('#ownProfileName');
  const mood = list.querySelector('#profileMood');
  const presence = list.querySelector('#profilePresence');
  const pinLabel = list.querySelector('#profilePinLabel');
  const copyPin = list.querySelector('#copyProfilePin');
  const detailTab = list.querySelector('#profileDetailTab');
  const updatesTab = list.querySelector('#profileUpdatesTab');
  const detailPanel = list.querySelector('#profileDetailPanel');
  const updatesPanel = list.querySelector('#profileUpdatesPanel');

  name.value = ownProfile.display_name || '';
  mood.value = ownProfile.status_text || '';
  presence.value = ownProfile.status === 'Busy' ? 'Busy' : 'Available';
  pinLabel.textContent = ownPin ? `PIN: ${ownPin}` : 'PIN: belum tersedia';
  copyPin.disabled = !ownPin;

  if (ownProfile.avatar_signed_url) {
    const image = document.createElement('img');
    image.src = ownProfile.avatar_signed_url;
    image.alt = '';
    image.loading = 'lazy';
    avatar.append(image);
  } else {
    avatar.textContent = initials(ownProfile.display_name);
    avatar.setAttribute('aria-label', `Foto profil ${ownProfile.display_name || 'Pengguna BBM'}`);
  }

  const closeProfile = () => {
    if (!profileViewOpen) return;
    profileViewOpen = false;
    activeProfileBackAction = null;
    if (nav) nav.hidden = false;
    const profileFooter = document.getElementById('conversationFooter');
    if (profileFooter) {
      profileFooter.hidden = true;
      profileFooter.classList.remove('is-profile-activity');
    }
    const profileMore = document.getElementById('conversationMore');
    if (profileMore) profileMore.disabled = false;
    actionBar.classList.remove('bbm-actionbar-own-profile');
    list.className = 'bbm-screen-body bbm-chat-list';
    list.setAttribute('role', 'list');
    list.setAttribute('aria-live', 'polite');
    renderMainActionBar();
    renderTabContent();
  };

  activeProfileBackAction = closeProfile;
  const profileFooter = document.getElementById('conversationFooter');
  if (profileFooter) {
    profileFooter.hidden = false;
    profileFooter.classList.add('is-profile-activity');
  }
  const profileMore = document.getElementById('conversationMore');
  if (profileMore) profileMore.disabled = true;

  const showProfileTab = (tab) => {
    activeProfileTab = tab;
    const showingDetails = tab === 'detail';
    detailPanel.hidden = !showingDetails;
    updatesPanel.hidden = showingDetails;
    detailPanel.classList.toggle('active', showingDetails);
    updatesPanel.classList.toggle('active', !showingDetails);
    detailTab.classList.toggle('active', showingDetails);
    updatesTab.classList.toggle('active', !showingDetails);
    detailTab.setAttribute('aria-selected', String(showingDetails));
    updatesTab.setAttribute('aria-selected', String(!showingDetails));
    if (!showingDetails) void loadProfileUpdates();
  };

  const loadProfileUpdates = async () => {
    updatesPanel.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'bbm-chat-loading';
    loading.textContent = 'Memuat pembaruan…';
    updatesPanel.append(loading);
    const { data, error } = await window.bbmSupabase
      .from('status_posts')
      .select('id,body,created_at')
      .eq('user_id', profileUserId)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(50);
    if (!profileViewOpen || activeUserId !== profileUserId || activeProfileTab !== 'updates') return;
    if (error) {
      const failure = document.createElement('p');
      failure.className = 'bbm-chat-error';
      failure.setAttribute('role', 'alert');
      failure.textContent = `Pembaruan gagal dimuat: ${error.message}`;
      updatesPanel.replaceChildren(failure);
      return;
    }
    if (!data?.length) {
      const empty = document.createElement('p');
      empty.className = 'bbm-chat-empty';
      empty.textContent = 'Belum ada pembaruan.';
      updatesPanel.replaceChildren(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const item of data) {
      const row = document.createElement('div');
      row.className = 'bbm-profile-update-row';
      const text = document.createElement('div');
      text.className = 'bbm-profile-update-text';
      text.textContent = item.body || '';
      const date = document.createElement('div');
      date.className = 'bbm-profile-update-date';
      date.textContent = formatChatTime(item.created_at);
      date.title = new Date(item.created_at).toLocaleString('id-ID');
      row.append(text, date);
      fragment.append(row);
    }
    updatesPanel.replaceChildren(fragment);
  };

  const saveDetails = () => {
    const nextStatus = presence.value;
    const nextStatusText = mood.value.trim();
    saveQueue = saveQueue.then(async () => {
      if (!profileViewOpen || activeUserId !== profileUserId) return;
      const { data, error } = await window.bbmSupabase
        .from('profiles')
        .update({ status: nextStatus, status_text: nextStatusText })
        .eq('id', profileUserId)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('Profil tidak ditemukan atau tidak dapat diperbarui.');
      profile = { ...profile, status: nextStatus, status_text: nextStatusText };
      ownProfile.status = nextStatus;
      ownProfile.status_text = nextStatusText;
      updateDrawerProfile();
    }).catch((error) => {
      if (!profileViewOpen || activeUserId !== profileUserId) return;
      let failure = list.querySelector('#profileSaveError');
      if (!failure) {
        failure = document.createElement('p');
        failure.id = 'profileSaveError';
        failure.className = 'bbm-chat-error';
        failure.setAttribute('role', 'alert');
        list.querySelector('.bbm-ownprofile-details').append(failure);
      }
      failure.textContent = `Perubahan profil gagal disimpan: ${error?.message || 'Coba lagi.'}`;
    });
    return saveQueue;
  };

  const saveDisplayName = () => {
    const nextName = name.value.trim();
    const previousName = String(ownProfile.display_name || '');
    if (!nextName) { name.value = previousName; return Promise.resolve(); }
    if (nextName === previousName) return Promise.resolve();
    saveQueue = saveQueue.then(async () => {
      if (!profileViewOpen || activeUserId !== profileUserId) return;
      const { data, error } = await window.bbmSupabase
        .from('profiles').update({ display_name: nextName }).eq('id', profileUserId).select('id').maybeSingle();
      if (error) throw error;
      if (!data) throw new Error('Profil tidak ditemukan atau tidak dapat diperbarui.');
      ownProfile.display_name = nextName;
      profile = { ...profile, display_name: nextName };
      updateDrawerProfile();
    }).catch((error) => {
      if (!profileViewOpen || activeUserId !== profileUserId) return;
      let failure = list.querySelector('#profileSaveError');
      if (!failure) {
        failure = document.createElement('p');
        failure.id = 'profileSaveError';
        failure.className = 'bbm-chat-error';
        failure.setAttribute('role', 'alert');
        list.querySelector('.bbm-ownprofile-details').append(failure);
      }
      failure.textContent = `Nama profil gagal disimpan: ${error?.message || 'Coba lagi.'}`;
      name.value = previousName;
    });
    return saveQueue;
  };
  name.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); name.blur(); } });
  name.addEventListener('blur', () => void saveDisplayName());
  presence.addEventListener('change', () => void saveDetails());
  mood.addEventListener('blur', () => void saveDetails());
  const pinFeedback = list.querySelector('#profilePinFeedback');
  copyPin.addEventListener('click', async () => {
    if (!ownPin) return;
    const copyViaFallback = () => {
      try {
        const helper = document.createElement('textarea');
        helper.value = ownPin;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.append(helper);
        helper.select();
        const copied = document.execCommand('copy');
        helper.remove();
        return copied;
      } catch {
        return false;
      }
    };
    if (!navigator.clipboard?.writeText) {
      if (pinFeedback) {
        pinFeedback.textContent = copyViaFallback()
          ? 'PIN berhasil disalin.'
          : 'Fitur salin tidak tersedia di browser ini.';
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(ownPin);
      if (pinFeedback) pinFeedback.textContent = 'PIN berhasil disalin.';
    } catch (error) {
      if (copyViaFallback()) {
        if (pinFeedback) pinFeedback.textContent = 'PIN berhasil disalin.';
      } else {
        if (pinFeedback) pinFeedback.textContent = 'PIN belum dapat disalin. Periksa izin browser.';
        console.error('PIN could not be copied:', error);
      }
    }
  });
  detailTab.addEventListener('click', () => showProfileTab('detail'));
  updatesTab.addEventListener('click', () => showProfileTab('updates'));
}
async function showBlockedContacts() {
  const userId = activeUserId;
  const list = document.getElementById('chatList');
  const actionBar = document.getElementById('actionBar');
  const nav = document.querySelector('.bbm-tab-bar');
  if (!userId || !list || !actionBar) return;
  list.hidden = false;
  if (nav) nav.hidden = true;
  activeChatId = null;
  activeGroupId = null;
  removeConversationChannel();
  const blockedConversation = document.getElementById('conversation');
  const blockedComposer = document.getElementById('composer');
  const blockedEmoji = document.getElementById('emojiPanel');
  if (blockedConversation) blockedConversation.hidden = true;
  if (blockedComposer) blockedComposer.hidden = true;
  if (blockedEmoji) blockedEmoji.hidden = true;
  actionBar.classList.remove('bbm-actionbar-home', 'bbm-actionbar-own-profile');
  actionBar.innerHTML = `
    <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title">Kontak Terblokir</div></div>`;
  const blockedFooter = document.getElementById('conversationFooter');
  if (blockedFooter) {
    blockedFooter.hidden = false;
    blockedFooter.classList.add('is-profile-activity');
  }
  const blockedMore = document.getElementById('conversationMore');
  if (blockedMore) blockedMore.disabled = true;
  activeProfileBackAction = () => { if (activeUserId === userId) void showSettings(); };
  list.className = 'bbm-screen-body bbm-settings-screen';
  list.removeAttribute('role');
  list.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'bbm-settings-empty';
  loading.textContent = 'Memuat kontak terblokir…';
  list.append(loading);
  try {
    const { data: blocks, error } = await window.bbmSupabase
      .from('blocks').select('blocked_id,created_at').eq('blocker_id', userId).order('created_at', { ascending: false });
    if (error) throw error;
    if (activeUserId !== userId) return;
    const ids = [...new Set((blocks || []).map((item) => item.blocked_id).filter(Boolean))];
    let profilesById = new Map();
    if (ids.length) {
      const result = await window.bbmSupabase.from('profiles').select('id,display_name').in('id', ids);
      if (!result.error) profilesById = new Map((result.data || []).map((item) => [item.id, item]));
    }
    list.replaceChildren();
    if (!blocks?.length) {
      const emptyWrap = document.createElement('div');
      emptyWrap.className = 'bbm-empty-state';
      const empty = document.createElement('p');
      empty.className = 'bbm-settings-empty';
      empty.textContent = 'Tidak ada kontak yang diblokir.';
      emptyWrap.append(
        createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_blocked_guy.png', 91, 91),
        empty
      );
      list.append(emptyWrap);
      return;
    }
    for (const block of blocks) {
      const row = document.createElement('div');
      row.className = 'bbm-blocked-contact-row';
      const details = document.createElement('div');
      const person = profilesById.get(block.blocked_id);
      const name = document.createElement('strong');
      name.textContent = person?.display_name || 'Kontak BBM';
      const pin = document.createElement('span');
      pin.textContent = 'Kontak diblokir';
      details.append(name, pin);
      const unblock = document.createElement('button');
      unblock.type = 'button';
      unblock.className = 'bbm-settings-button';
      unblock.textContent = 'Buka blokir';
      unblock.addEventListener('click', async () => {
        unblock.disabled = true;
        const result = await window.bbmSupabase.from('blocks').delete()
          .eq('blocker_id', userId).eq('blocked_id', block.blocked_id);
        if (result.error) {
          unblock.disabled = false;
          showChatError(`Gagal membuka blokir: ${result.error.message}`);
          return;
        }
        row.remove();
        if (!list.querySelector('.bbm-blocked-contact-row')) {
          const emptyWrap = document.createElement('div');
          emptyWrap.className = 'bbm-empty-state';
          const empty = document.createElement('p');
          empty.className = 'bbm-settings-empty';
          empty.textContent = 'Tidak ada kontak yang diblokir.';
          emptyWrap.append(
            createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_blocked_guy.png', 91, 91),
            empty
          );
          list.append(emptyWrap);
        }
      });
      row.append(details, unblock);
      list.append(row);
    }
  } catch (error) {
    list.replaceChildren();
    const failure = document.createElement('p');
    failure.className = 'bbm-chat-error';
    failure.textContent = `Daftar blokir gagal dimuat: ${error?.message || 'Coba lagi.'}`;
    list.append(failure);
  }
}

function reportProblemDialog() {
  const userId = activeUserId;
  if (!userId) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'bbm-native-dialog';
  dialog.setAttribute('aria-labelledby', 'reportProblemTitle');
  dialog.innerHTML = `
    <form class="bbm-setup-body app-login-form">
      <h2 class="bbm-setup-title" id="reportProblemTitle">Laporkan Masalah</h2>
      <textarea class="bbm-ownprofile-mood" id="reportProblemReason" rows="5" maxlength="2000" placeholder="Jelaskan masalah yang terjadi…" required></textarea>
      <p class="login-note" id="reportProblemStatus" role="status" aria-live="polite">Jangan sertakan password atau kode rahasia.</p>
      <button class="bbm-setup-btn" id="submitProblemReport" type="submit">Kirim Laporan</button>
      <button class="bbm-setup-btn" id="cancelProblemReport" type="button">Batal</button>
    </form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.querySelector('#cancelProblemReport').addEventListener('click', () => dialog.close());
  dialog.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const reason = dialog.querySelector('#reportProblemReason').value.trim();
    const status = dialog.querySelector('#reportProblemStatus');
    const submit = dialog.querySelector('#submitProblemReport');
    if (!reason) { status.textContent = 'Tuliskan masalah terlebih dahulu.'; return; }
    if (activeUserId !== userId) { status.textContent = 'Sesi akun berubah. Buka kembali formulir.'; return; }
    submit.disabled = true;
    submit.textContent = 'Mengirim…';
    try {
      const { error } = await window.bbmSupabase.from('reports').insert({ reporter_id: userId, reason });
      if (error) throw error;
      status.textContent = 'Laporan berhasil dikirim. Terima kasih.';
      submit.textContent = 'Terkirim';
      window.setTimeout(() => { if (dialog.open) dialog.close(); }, 900);
    } catch (error) {
      status.textContent = `Laporan gagal dikirim: ${error?.message || 'Coba lagi.'}`;
      submit.disabled = false;
      submit.textContent = 'Kirim Laporan';
    }
  });
  dialog.showModal();
  dialog.querySelector('#reportProblemReason').focus();
}

async function showSettings() {
  const settingsUserId = activeUserId;
  if (!settingsUserId) return;
  const list = document.getElementById('chatList');
  const actionBar = document.getElementById('actionBar');
  const nav = document.querySelector('.bbm-tab-bar');
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const emojiPanel = document.getElementById('emojiPanel');
  if (!list || !actionBar) return;
  activeChatId = null;
  activeGroupId = null;
  chatLoadSequence += 1;
  removeConversationChannel();
  list.hidden = false;
  if (conversation) conversation.hidden = true;
  if (composer) composer.hidden = true;
  if (emojiPanel) emojiPanel.hidden = true;
  if (nav) nav.hidden = true;
  actionBar.classList.remove('bbm-actionbar-home', 'bbm-actionbar-own-profile');
  actionBar.innerHTML = `
    <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title">Pengaturan</div></div>`;
  const settingsFooter = document.getElementById('conversationFooter');
  if (settingsFooter) {
    settingsFooter.hidden = false;
    settingsFooter.classList.add('is-profile-activity');
  }
  const settingsMore = document.getElementById('conversationMore');
  if (settingsMore) settingsMore.disabled = true;
  activeProfileBackAction = () => {
    if (activeUserId === settingsUserId) switchTab(currentTab);
  };
  list.className = 'bbm-screen-body bbm-settings-screen';
  list.removeAttribute('role');
  list.setAttribute('aria-live', 'polite');
  list.innerHTML = `
    <div class="bbm-settings-blackberryid"><div class="bbm-settings-blackberryid-row"><div>
      <div class="bbm-settings-blackberryid-label">BlackBerry ID</div>
      <div class="bbm-settings-blackberryid-value">Identitas BlackBerry ID tidak tersedia di web</div>
    </div></div></div>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Tampilkan Negara dan Waktu Saya</span><span class="bbm-settings-unavailable">Tidak tersedia di web</span></div>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Pembaruan Status Musik</span><span class="bbm-settings-unavailable">Tidak tersedia di web</span></div>
    <div class="bbm-settings-divider"></div>
    <button class="bbm-settings-navigation-row" id="openNotificationSettings" type="button"><span>Notifikasi</span><span>Pengaturan notifikasi browser</span><span class="bbm-settings-drilldown" aria-hidden="true"></span></button>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-header">Obrolan</div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Simpan Riwayat Obrolan</span><span class="bbm-settings-unavailable">Selalu tersimpan di akun</span></div>
    <button class="bbm-settings-button bbm-settings-wide-button" type="button" disabled title="Kebijakan database saat ini tidak menyediakan penghapusan riwayat pesan.">Hapus Riwayat Obrolan</button>
    <div class="bbm-settings-switch"><span>Tampilkan Bar Tindakan Dengan Keyboard</span><button class="bbm-settings-switch-toggle${appSettings.actionBarWithKeyboard ? ' on' : ''}" type="button" role="switch" aria-checked="${appSettings.actionBarWithKeyboard}" data-setting-toggle="actionBarWithKeyboard" aria-label="Tampilkan Bar Tindakan Dengan Keyboard"></button></div>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-header">Kontak</div>
    <label class="bbm-settings-spinner bbm-settings-contact-layout"><span>Tata Letak Kontak</span><select id="contactLayoutSetting"><option value="grid">Kotak</option><option value="list">Daftar</option></select></label>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Privasi Status Teman</span><span class="bbm-settings-unavailable">Semua Kontak</span></div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Tambah Kontak Saat Ketukan</span><span class="bbm-settings-unavailable">Belum didukung web</span></div>
    <div class="bbm-settings-switch" aria-disabled="true"><span>Pertanyaan Keamanan dalam Undangan</span><span class="bbm-settings-unavailable">Belum didukung web</span></div>
    <div class="bbm-settings-divider"></div>
    <button class="bbm-settings-button bbm-settings-wide-button" id="editBlockedContacts" type="button">Edit Kontak Terblokir</button>
    <div class="bbm-settings-divider"></div>
    <div class="bbm-settings-header">Tentang</div>
    <div class="bbm-settings-about-row"><span>Versi</span><span>1.0.0.72</span></div>
    <div class="bbm-settings-about-row"><span>Platform</span><span>BBM Nostalgia Web</span></div>
    <button class="bbm-settings-button bbm-settings-wide-button" type="button" disabled title="Informasi hukum belum disiapkan.">Hukum</button>
    <button class="bbm-settings-button bbm-settings-wide-button" id="settingsReportProblem" type="button">Laporkan Masalah</button>`;
  const layout = document.getElementById('contactLayoutSetting');
  layout.value = contactLayout;
  layout.addEventListener('change', () => {
    contactLayout = layout.value === 'list' ? 'list' : 'grid';
    try { window.localStorage.setItem('bbmate-contact-layout', contactLayout); } catch {}
  });
  list.querySelectorAll('[data-setting-toggle]').forEach((control) => {
    control.addEventListener('click', () => {
      const key = control.dataset.settingToggle;
      if (key !== 'actionBarWithKeyboard') return;
      appSettings[key] = !appSettings[key];
      saveAppSettings();
      control.classList.toggle('on', appSettings[key]);
      control.setAttribute('aria-checked', String(appSettings[key]));
    });
  });
  document.getElementById('editBlockedContacts').addEventListener('click', () => { void showBlockedContacts(); });
  document.getElementById('settingsReportProblem').addEventListener('click', reportProblemDialog);
  document.getElementById('openNotificationSettings').addEventListener('click', () => { void showNotificationSettings(); });
}

async function showNotificationSettings() {
  const settingsUserId = activeUserId;
  if (!settingsUserId) return;
  const list = document.getElementById('chatList');
  const actionBar = document.getElementById('actionBar');
  const nav = document.querySelector('.bbm-tab-bar');
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const emojiPanel = document.getElementById('emojiPanel');
  if (!list || !actionBar) return;
  activeChatId = null;
  activeGroupId = null;
  chatLoadSequence += 1;
  removeConversationChannel();
  list.hidden = false;
  if (conversation) conversation.hidden = true;
  if (composer) composer.hidden = true;
  if (emojiPanel) emojiPanel.hidden = true;
  if (nav) nav.hidden = true;
  actionBar.classList.remove('bbm-actionbar-home', 'bbm-actionbar-own-profile');
  actionBar.innerHTML = '<div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title">Notifikasi</div></div>';
  const footer = document.getElementById('conversationFooter');
  if (footer) {
    footer.hidden = false;
    footer.classList.add('is-profile-activity');
  }
  const more = document.getElementById('conversationMore');
  if (more) more.disabled = true;
  activeProfileBackAction = () => {
    if (activeUserId === settingsUserId) void showSettings();
  };
  list.className = 'bbm-screen-body bbm-settings-screen bbm-settings-notification-screen';
  list.removeAttribute('role');
  list.setAttribute('aria-live', 'polite');
  const permissionText = !('Notification' in window) ? 'Tidak didukung browser' :
    (Notification.permission === 'granted' ? 'Diizinkan' : (Notification.permission === 'denied' ? 'Diblokir browser' : 'Belum diizinkan'));
  const dndActive = isDoNotDisturbActive();
  list.innerHTML = `
    <div class="bbm-settings-header">Notifikasi BBM</div>
    <div class="bbm-settings-switch"><span>Semua Notifikasi</span><button class="bbm-settings-switch-toggle${appSettings.notifications ? ' on' : ''}" type="button" role="switch" aria-checked="${appSettings.notifications}" data-setting-toggle="notifications" aria-label="Semua Notifikasi"></button></div>
    <div class="bbm-settings-switch"><span>Getar</span><button class="bbm-settings-switch-toggle${appSettings.vibration ? ' on' : ''}" type="button" role="switch" aria-checked="${appSettings.vibration}" data-setting-toggle="vibration" aria-label="Getar"></button></div>
    <div class="bbm-settings-spinner"><label for="ringtoneSetting">Nada Dering</label><select id="ringtoneSetting"><option value="default">Default</option><option value="ping">Ping BBM</option><option value="silent">Senyap</option></select></div>
    <div class="bbm-settings-spinner"><label for="doNotDisturbSetting">Jangan Ganggu</label><select id="doNotDisturbSetting"><option value="0">Tidak Aktif</option><option value="active" ${dndActive ? '' : 'disabled hidden'}>Sedang aktif</option><option value="1800000">30 menit</option><option value="3600000">1 jam</option><option value="28800000">8 jam</option></select></div>
    <div class="bbm-settings-notification-permission">Izin notifikasi browser: <strong id="notificationPermissionStatus">${permissionText}</strong><button class="bbm-settings-button" id="requestNotificationPermission" type="button">Aktifkan Notifikasi Browser</button></div>`;
  const ringtone = document.getElementById('ringtoneSetting');
  ringtone.value = appSettings.ringtone;
  ringtone.addEventListener('change', () => {
    appSettings.ringtone = ['default', 'ping', 'silent'].includes(ringtone.value) ? ringtone.value : 'default';
    saveAppSettings();
  });
  const dnd = document.getElementById('doNotDisturbSetting');
  dnd.value = dndActive ? 'active' : '0';
  dnd.addEventListener('change', () => {
    if (dnd.value === 'active') return;
    const duration = Number(dnd.value);
    appSettings.doNotDisturbUntil = duration > 0 ? Date.now() + duration : 0;
    saveAppSettings();
  });
  list.querySelectorAll('[data-setting-toggle]').forEach((control) => {
    control.addEventListener('click', () => {
      const key = control.dataset.settingToggle;
      if (!['notifications', 'vibration'].includes(key)) return;
      appSettings[key] = !appSettings[key];
      saveAppSettings();
      control.classList.toggle('on', appSettings[key]);
      control.setAttribute('aria-checked', String(appSettings[key]));
    });
  });
  document.getElementById('requestNotificationPermission').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    if (!('Notification' in window)) {
      button.textContent = 'Browser tidak mendukung';
      button.disabled = true;
      return;
    }
    if (Notification.permission === 'granted') { button.textContent = 'Notifikasi sudah diizinkan'; return; }
    if (Notification.permission === 'denied') { button.textContent = 'Izinkan melalui pengaturan browser'; return; }
    try {
      const permission = await Notification.requestPermission();
      const status = document.getElementById('notificationPermissionStatus');
      if (status) status.textContent = permission === 'granted' ? 'Diizinkan' :
        (permission === 'denied' ? 'Diblokir browser' : 'Belum diizinkan');
      button.textContent = permission === 'granted' ? 'Notifikasi diizinkan' :
        (permission === 'denied' ? 'Izin ditolak browser' : 'Belum diizinkan');
    } catch { button.textContent = 'Tidak dapat meminta izin browser'; }
  });
}

async function showChats(user) {
  if (!user) {
    stopProfileStatusRefresh();
    removeInboxChannel();
    removeFriendshipsChannel();
    removeConversationChannel();
    activeUserId = null;
    showLogin();
    return;
  }
  const changedUser = activeUserId !== user.id;
  if (changedUser) {
    stopProfileStatusRefresh();
    removeInboxChannel();
    removeFriendshipsChannel();
  }
  activeUserId = user.id;
  subscribeFriendships(user.id);
  const sequence = ++loadSequence;
  if (changedUser || !document.getElementById('chatList')) createChatShell();

  try {
    await loadOwnProfile(user.id);
    if (sequence !== loadSequence || activeUserId !== user.id) return;
    updateDrawerProfile();
    renderMainActionBar();
    const { data: relationships, error: relationshipsError } = await window.bbmSupabase
      .from('friendships')
      .select('id,user_id,friend_id,status')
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
      subscribeInbox(user.id);
      renderTabContent();
      startProfileStatusRefresh(user.id);
      return;
    }

    const [profilesResult, messagesResult] = await Promise.all([
      window.bbmSupabase.from('profiles').select('id,display_name,avatar_url,status,status_text,is_verified,pin').in('id', friendIds),
      window.bbmSupabase.from('messages')
        .select('id,sender_id,recipient_id,body,created_at,message_type,attachment_name,attachment_type')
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
    friends = await Promise.all((profilesResult.data || [])
      .filter((profile) => allowedFriends.has(profile.id))
      .map(async (profile) => {
        const relationship = linksByFriend.get(profile.id);
        const image = profile.avatar_url
          ? await window.bbmSupabase.storage.from('profile-avatars').createSignedUrl(profile.avatar_url, 3600)
          : { data: null, error: null };
        if (image.error) console.error('Unable to load contact avatar:', image.error.message);
        return {
          ...profile,
          presence: profile.status,
          status: relationship?.status || 'pending',
          request_id: relationship?.id,
          incoming: relationship?.friend_id === user.id,
          avatar_signed_url: image.data?.signedUrl || ''
        };
      }));
    recentMessages = (messagesResult.data || []).filter((message) => {
      const peerId = message.sender_id === user.id ? message.recipient_id : message.sender_id;
      return allowedFriends.has(peerId);
    });
    subscribeInbox(user.id);
    renderTabContent();
    startProfileStatusRefresh(user.id);
  } catch (error) {
    if (sequence === loadSequence && activeUserId === user.id) {
      showChatError(`Obrolan tidak dapat dimuat: ${error?.message || 'Periksa koneksi dan akses Supabase.'}`);
    }
  }
}

async function loadFriends(userId = activeUserId) {
  if (!userId || userId !== activeUserId) return;
  const sequence = loadSequence;
  const isCurrentRequest = () => activeUserId === userId && loadSequence === sequence;
  const { data: relationships, error: relationshipError } = await window.bbmSupabase
    .from('friendships')
    .select('id,user_id,friend_id,status')
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
  if (!isCurrentRequest()) return;
  if (relationshipError) {
    showChatError(`Daftar kontak gagal dimuat: ${relationshipError.message}`);
    return;
  }
  const links = relationships || [];
  const friendIds = [...new Set(links.map((link) => (
    link.user_id === userId ? link.friend_id : link.user_id
  )).filter((id) => id && id !== userId))];
  if (!friendIds.length) {
    friends = [];
    recentMessages = [];
    renderPeople();
    renderChatRows(friends, recentMessages, userId);
    return;
  }
  const { data: profiles, error: profileError } = await window.bbmSupabase
    .from('profiles')
    .select('id,display_name,avatar_url,status,status_text,is_verified')
    .in('id', friendIds);
  if (!isCurrentRequest()) return;
  if (profileError) {
    showChatError(`Profil kontak gagal dimuat: ${profileError.message}`);
    return;
  }
  const nextFriends = await Promise.all((profiles || []).map(async (person) => {
    const relationship = links.find((link) => link.user_id === person.id || link.friend_id === person.id);
    const image = person.avatar_url
      ? await window.bbmSupabase.storage.from('profile-avatars').createSignedUrl(person.avatar_url, 3600)
      : { data: null, error: null };
    if (image.error) console.error('Unable to load contact avatar:', image.error.message);
    return {
      ...person,
      presence: person.status,
      status: relationship?.status || 'pending',
      request_id: relationship?.id,
      incoming: relationship?.friend_id === userId,
      avatar_signed_url: image.data?.signedUrl || ''
    };
  }));
  if (!isCurrentRequest()) return;
  friends = nextFriends;
  renderPeople();
  renderChatRows(friends, recentMessages, userId);
}

function broadcastDialog() {
  const userId = activeUserId;
  if (!userId) return;
  const recipients = friends
    .filter((friend) => friend.status === 'accepted' && friend.id !== userId)
    .sort((a, b) => (a.display_name || '').localeCompare(b.display_name || '', 'id'));
  if (!recipients.length) {
    showChatError('Belum ada kontak BBM yang sudah diterima untuk Broadcast.');
    return;
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'bbm-native-dialog';
  dialog.setAttribute('aria-labelledby', 'broadcastDialogTitle');
  dialog.innerHTML = `
    <form class="bbm-setup-body app-login-form" id="broadcastForm">
      <h2 class="bbm-setup-title" id="broadcastDialogTitle">Broadcast Message</h2>
      <p class="login-note">Pesan dikirim sebagai obrolan pribadi terpisah ke setiap kontak yang dipilih.</p>
      <label class="login-label" for="broadcastBody">Pesan</label>
      <textarea class="bbm-ownprofile-mood" id="broadcastBody" maxlength="4000" rows="4" required></textarea>
      <label class="remember-option"><input id="broadcastSelectAll" type="checkbox"> Pilih semua kontak</label>
      <div class="bbm-broadcast-recipients" id="broadcastRecipients"></div>
      <p class="login-note" id="broadcastStatus" role="status" aria-live="polite">Pilih minimal satu kontak.</p>
      <button class="bbm-setup-btn" id="broadcastSend" type="submit">Kirim Broadcast</button>
      <button class="bbm-setup-btn" id="broadcastCancel" type="button">Batal</button>
    </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('#broadcastForm');
  const recipientList = dialog.querySelector('#broadcastRecipients');
  const selectAll = dialog.querySelector('#broadcastSelectAll');
  const status = dialog.querySelector('#broadcastStatus');
  const send = dialog.querySelector('#broadcastSend');
  const cancel = dialog.querySelector('#broadcastCancel');
  const message = dialog.querySelector('#broadcastBody');
  const selected = new Set();
  const sentRecipients = new Set();
  const boxes = [];
  for (const friend of recipients) {
    const label = document.createElement('label');
    label.className = 'remember-option bbm-broadcast-recipient';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = friend.id;
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selected.add(friend.id);
      else selected.delete(friend.id);
      selectAll.checked = selected.size === recipients.length;
      selectAll.indeterminate = selected.size > 0 && selected.size < recipients.length;
      status.textContent = `${selected.size} kontak dipilih.`;
    });
    const name = document.createElement('span');
    name.textContent = friend.display_name || 'Pengguna BBM';
    label.append(checkbox, name);
    recipientList.append(label);
    boxes.push(checkbox);
  }
  selectAll.addEventListener('change', () => {
    selected.clear();
    boxes.forEach((checkbox) => {
      checkbox.checked = selectAll.checked;
      if (checkbox.checked) selected.add(checkbox.value);
    });
    selectAll.indeterminate = false;
    status.textContent = `${selected.size} kontak dipilih.`;
  });
  cancel.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = message.value.trim();
    const chosenIds = [...selected];
    if (activeUserId !== userId) {
      status.textContent = 'Sesi akun berubah. Buka kembali Broadcast.';
      return;
    }
    if (!body) {
      status.textContent = 'Tulis pesan Broadcast terlebih dahulu.';
      return;
    }
    if (!chosenIds.length) {
      status.textContent = 'Pilih minimal satu kontak.';
      return;
    }
    const pendingIds = chosenIds.filter((id) => !sentRecipients.has(id));
    if (!pendingIds.length) {
      status.textContent = `Broadcast sudah terkirim ke ${sentRecipients.size} kontak yang dipilih.`;
      return;
    }
    send.disabled = true;
    cancel.disabled = true;
    selectAll.disabled = true;
    boxes.forEach((checkbox) => { checkbox.disabled = true; });
    message.disabled = true;
    try {
      for (const recipientId of pendingIds) {
        if (activeUserId !== userId) break;
        status.textContent = `Mengirim ke ${sentRecipients.size + 1} dari ${chosenIds.length} kontak…`;
        const { error } = await window.bbmSupabase
          .from('messages')
          .insert({ sender_id: userId, recipient_id: recipientId, body });
        if (error) throw error;
        sentRecipients.add(recipientId);
      }
    } catch (error) {
      status.textContent = `Broadcast terhenti. Berhasil ke ${sentRecipients.size} dari ${chosenIds.length} kontak. Tekan Kirim Broadcast lagi untuk melanjutkan; penerima yang sudah terkonfirmasi berhasil dilewati. Jika koneksi terputus, periksa riwayat kontak yang gagal sebelum retry karena hasil request mungkin belum pasti. Penyebab: ${error?.message || 'koneksi bermasalah'}.`;
      send.disabled = false;
      cancel.disabled = false;
      selectAll.disabled = false;
      boxes.forEach((checkbox) => { checkbox.disabled = false; });
      message.disabled = false;
      return;
    }
    if (activeUserId !== userId) {
      status.textContent = `Sesi akun berubah setelah ${sentRecipients.size} pesan terkirim. Periksa riwayat obrolan sebelum melanjutkan.`;
      cancel.disabled = false;
      return;
    }
    status.textContent = `Broadcast berhasil dikirim ke ${sentRecipients.size} kontak.`;
    send.disabled = true;
    cancel.disabled = false;
    cancel.textContent = 'Tutup';
    cancel.focus();
  });
  dialog.showModal();
  message.focus();
}

function lookupFriendIdentifier(identifier) {
  const value = identifier.trim();
  if (value.includes('@')) {
    return window.bbmSupabase.rpc('find_profile_by_email', { p_email: value });
  }
  return window.bbmSupabase.rpc('find_profile_by_pin', { p_pin: value.toUpperCase().replace(/\s/g, '') });
}

function getOriginalDefaultAvatar(seed) {
  const key = String(seed || '');
  if (!key) return 'assets/original-apk/res/drawable-xhdpi/default_avatar.png';
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
  }
  const index = String(Math.abs(hash) % 15).padStart(2, '0');
  return `assets/original-apk/assets/default_avatars/default_avatar_${index}.jpg`;
}

function addFriendDialog() {
  if (currentTab !== 'contacts') switchTab('contacts');
  const list = document.getElementById('chatList');
  if (!list) return;
  const section = document.createElement('form');
  section.className = 'bbm-pin-section';
  section.id = 'addFriendForm';
  const methods = document.createElement('div');
  methods.className = 'bbm-invite-methods';
  methods.setAttribute('aria-hidden', 'true');
  const methodItems = [
    ['assets/original-apk/res/drawable-xhdpi/ic_overflow_invite.png', 'PIN'],
    ['assets/original-apk/res/drawable-xhdpi/invite_by_email.png', 'Email'],
    ['assets/original-apk/res/drawable-xhdpi/invite_by_barcode.png', 'Barcode']
  ];
  for (const [src, text] of methodItems) {
    const chip = document.createElement('span');
    chip.className = 'bbm-invite-method-chip';
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    const caption = document.createElement('span');
    caption.textContent = text;
    chip.append(img, caption);
    methods.append(chip);
  }
  const label = document.createElement('label');
  label.className = 'bbm-pin-label';
  label.htmlFor = 'friendIdentifier';
  label.textContent = 'PIN atau email kontak:';
  const input = document.createElement('input');
  input.className = 'bbm-pin-input';
  input.id = 'friendIdentifier';
  input.type = 'text';
  input.autocomplete = 'off';
  input.placeholder = 'Masukkan PIN atau email';
  input.required = true;
  const divider = document.createElement('div');
  divider.className = 'bbm-pin-divider';
  const status = document.createElement('div');
  status.className = 'bbm-pin-result';
  status.id = 'friendLookupStatus';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const submit = document.createElement('button');
  submit.className = 'bbm-setup-btn';
  submit.type = 'submit';
  submit.textContent = 'Kirim permintaan';
  const cancel = document.createElement('button');
  cancel.className = 'bbm-setup-btn';
  cancel.type = 'button';
  cancel.textContent = 'Batal';
  cancel.addEventListener('click', () => renderPeople());
  section.append(methods, label, input, divider, status, submit, cancel);
  list.replaceChildren(section);

  section.addEventListener('submit', async (event) => {
    event.preventDefault();
    const identifier = input.value.trim();
    if (!identifier) return;
    submit.disabled = true;
    status.textContent = 'Mencari akun…';
    try {
      const { data, error } = await lookupFriendIdentifier(identifier);
      if (error) throw error;
      const target = Array.isArray(data) ? data[0] : data;
      if (!target) {
        status.textContent = 'Akun tidak ditemukan. Periksa email atau PIN.';
        return;
      }
      if (target.id === activeUserId) {
        status.textContent = 'Tidak bisa menambahkan diri sendiri.';
        return;
      }
      const outgoing = await window.bbmSupabase.from('friendships')
        .select('id,status')
        .eq('user_id', activeUserId)
        .eq('friend_id', target.id)
        .maybeSingle();
      if (outgoing.error) throw outgoing.error;
      if (outgoing.data) {
        status.textContent = outgoing.data.status === 'accepted'
          ? 'Kalian sudah berteman.'
          : 'Permintaan kontak sudah pernah dikirim.';
        return;
      }
      const incoming = await window.bbmSupabase.from('friendships')
        .select('id,status')
        .eq('user_id', target.id)
        .eq('friend_id', activeUserId)
        .maybeSingle();
      if (incoming.error) throw incoming.error;
      if (incoming.data?.status === 'accepted') {
        status.textContent = 'Kalian sudah berteman.';
        return;
      }
      if (incoming.data) {
        const { error: acceptError } = await window.bbmSupabase.from('friendships')
          .update({ status: 'accepted' })
          .eq('id', incoming.data.id);
        if (acceptError) throw acceptError;
        status.textContent = 'Permintaan teman yang masuk diterima.';
      } else {
        const { error: insertError } = await window.bbmSupabase.from('friendships')
          .insert({ user_id: activeUserId, friend_id: target.id, status: 'pending' });
        if (insertError) throw insertError;
        status.textContent = 'Permintaan kontak dikirim.';
      }
      await loadFriends();
    } catch (error) {
      status.textContent = `Pencarian atau permintaan gagal: ${error?.message || 'Coba lagi.'}`;
    } finally {
      if (submit.isConnected) submit.disabled = false;
    }
  });
  input.focus();
}

async function acceptFriendRequest(friend) {
  const { error } = await window.bbmSupabase.from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friend.request_id);
  if (error) {
    showChatError(`Permintaan kontak gagal diterima: ${error.message}`);
    return;
  }
  await loadFriends();
}

async function loadFeed() {
  const list = document.getElementById('chatList');
  if (!list || currentTab !== 'feeds') return;
  list.hidden = false;
  const sequence = ++feedLoadSequence;
  const feed = document.createElement('div');
  feed.className = 'bbm-updates-list';
  const createArea = document.createElement('div');
  createArea.className = 'bbm-feed-create';
  const createButton = document.createElement('button');
  createButton.className = 'bbm-setup-btn';
  createButton.type = 'button';
  createButton.textContent = '＋ Bagikan status';
  createButton.addEventListener('click', statusDialog);
  createArea.append(createButton);
  const content = document.createElement('div');
  const loading = document.createElement('p');
  loading.className = 'bbm-chat-loading';
  loading.textContent = 'Memuat pembaruan…';
  content.append(loading);
  feed.append(createArea, content);
  list.replaceChildren(feed);

  const { data: statuses, error } = await window.bbmSupabase
    .from('status_posts')
    .select('id,user_id,body,created_at,expires_at')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(50);
  if (sequence !== feedLoadSequence || currentTab !== 'feeds') return;
  if (error) {
    const failure = document.createElement('p');
    failure.className = 'bbm-chat-error';
    failure.setAttribute('role', 'alert');
    failure.textContent = `Pembaruan gagal dimuat: ${error.message}`;
    content.replaceChildren(failure);
    return;
  }
  const updates = statuses || [];
  const userIds = [...new Set(updates.map((status) => status.user_id))];
  const peopleById = new Map();
  if (userIds.length) {
    const { data: people, error: peopleError } = await window.bbmSupabase
      .from('profiles')
      .select('id,display_name,avatar_url,is_verified')
      .in('id', userIds);
    if (sequence !== feedLoadSequence || currentTab !== 'feeds') return;
    if (peopleError) {
      const failure = document.createElement('p');
      failure.className = 'bbm-chat-error';
      failure.setAttribute('role', 'alert');
      failure.textContent = `Nama pemilik pembaruan gagal dimuat: ${peopleError.message}`;
      content.replaceChildren(failure);
      return;
    }
    for (const person of people || []) {
      let avatar_signed_url = '';
      if (person.avatar_url) {
        const signed = await window.bbmSupabase.storage
          .from('profile-avatars')
          .createSignedUrl(person.avatar_url, 3600);
        if (sequence !== feedLoadSequence || currentTab !== 'feeds') return;
        if (!signed.error) avatar_signed_url = signed.data?.signedUrl || '';
      }
      peopleById.set(person.id, {
        display_name: person.display_name || 'Pengguna BBM',
        is_verified: person.is_verified === true,
        avatar_signed_url
      });
    }
  }
  if (!updates.length) {
    const emptyWrap = document.createElement('div');
    emptyWrap.className = 'bbm-empty-state';
    const empty = document.createElement('p');
    empty.className = 'bbm-chat-empty';
    empty.textContent = 'Belum ada pembaruan aktif. Bagikan status untuk memulai.';
    emptyWrap.append(
      createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_updates_image.png', 91, 74),
      empty
    );
    content.replaceChildren(emptyWrap);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const status of updates) {
    const person = peopleById.get(status.user_id) || { display_name: 'Pengguna BBM', avatar_signed_url: '' };
    const name = person.display_name;
    const row = document.createElement('article');
    row.className = 'bbm-update-row';
    const avatar = document.createElement('div');
    avatar.className = 'bbm-update-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    if (person.avatar_signed_url) {
      const image = document.createElement('img');
      image.src = person.avatar_signed_url;
      image.alt = '';
      image.loading = 'lazy';
      avatar.append(image);
    } else {
      avatar.textContent = initials(name);
    }
    const body = document.createElement('div');
    body.className = 'bbm-update-body';
    const title = document.createElement('div');
    title.className = 'bbm-update-title';
    const author = document.createElement('b');
    author.textContent = name;
    title.append(author);
    const verifiedBadge = createVerifiedBadge(person.is_verified);
    if (verifiedBadge) title.append(verifiedBadge);
    title.append(document.createTextNode(` membagikan status: ${status.body || ''}`));
    const date = document.createElement('div');
    date.className = 'bbm-update-date';
    const createdAt = new Date(status.created_at);
    const elapsedSeconds = Math.max(0, Math.floor((Date.now() - createdAt.getTime()) / 1000));
    const relativeUnit = elapsedSeconds < 60 ? ['second', elapsedSeconds] : elapsedSeconds < 3600 ? ['minute', Math.floor(elapsedSeconds / 60)] : elapsedSeconds < 86400 ? ['hour', Math.floor(elapsedSeconds / 3600)] : ['day', Math.floor(elapsedSeconds / 86400)];
    date.textContent = elapsedSeconds < 10 ? 'Baru saja' : new Intl.RelativeTimeFormat('id', { numeric: 'auto' }).format(-relativeUnit[1], relativeUnit[0]);
    date.title = createdAt.toLocaleString('id-ID');
    date.setAttribute('aria-label', `Dibagikan ${createdAt.toLocaleString('id-ID')}`);
    body.append(title, date);
    row.append(avatar, body);
    fragment.append(row);
  }
  content.replaceChildren(fragment);
}

function statusDialog() {
  const userId = activeUserId;
  const dialog = document.createElement('dialog');
  dialog.className = 'bbm-native-dialog';
  dialog.setAttribute('aria-labelledby', 'statusDialogTitle');
  dialog.innerHTML = `
    <form class="bbm-setup-body app-login-form">
      <h2 class="bbm-setup-title" id="statusDialogTitle">Bagikan status</h2>
      <textarea class="bbm-ownprofile-mood" id="statusBody" maxlength="1000" rows="4" placeholder="Apa yang sedang kamu pikirkan?" required></textarea>
      <p class="login-note" id="statusSaveNote" role="status" aria-live="polite">Status akan aktif selama 24 jam.</p>
      <button class="bbm-setup-btn" id="publishStatus" type="submit">Bagikan</button>
      <button class="bbm-setup-btn" id="cancelStatus" type="button">Batal</button>
    </form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.querySelector('#cancelStatus').addEventListener('click', () => dialog.close());
  dialog.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = dialog.querySelector('#statusBody').value.trim();
    const note = dialog.querySelector('#statusSaveNote');
    const button = dialog.querySelector('#publishStatus');
    if (!body) {
      note.textContent = 'Tulis status terlebih dahulu.';
      return;
    }
    if (activeUserId !== userId) {
      note.textContent = 'Sesi akun berubah. Tutup dan buka kembali formulir status.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Membagikan…';
    note.classList.remove('bbm-profile-error');
    try {
      const { error } = await window.bbmSupabase
        .from('status_posts')
        .insert({ user_id: userId, body });
      if (error) throw error;
      dialog.close();
      if (currentTab === 'feeds') void loadFeed();
    } catch (error) {
      note.classList.add('bbm-profile-error');
      note.textContent = `Status gagal dibagikan: ${error?.message || 'Coba lagi.'}`;
      button.disabled = false;
      button.textContent = 'Bagikan';
    }
  });
  dialog.showModal();
  dialog.querySelector('#statusBody').focus();
}

async function loadGroups() {
  const list = document.getElementById('chatList');
  if (!list || currentTab !== 'groups') return;
  list.hidden = false;
  const panel = document.createElement('div');
  panel.className = 'bbm-groups-placeholder';

  const header = document.createElement('div');
  header.className = 'bbm-grouplobby-header';
  const icon = createBbmEmptyIllustration('assets/original-apk/res/drawable-xhdpi/no_groups.png', 58, 58);
  const titleWrap = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'bbm-groups-placeholder-title';
  title.textContent = 'Grup BBM';
  const note = document.createElement('p');
  note.className = 'bbm-groups-placeholder-note';
  note.textContent = 'Belum ada grup. Pratinjau tampilan Group Lobby — fitur grup akan hadir kembali.';
  titleWrap.append(title, note);
  header.append(icon, titleWrap);

  const lobby = document.createElement('div');
  lobby.className = 'bbm-grouplobby-grid';
  lobby.setAttribute('aria-label', 'Pratinjau fitur Group Lobby BBM 2013');
  const tiles = [
    ['chat', 'Obrolan Grup', 'assets/original-apk/res/drawable-xhdpi/ic_groups_start_chat.png'],
    ['pictures', 'Gambar Grup', 'assets/original-apk/res/drawable-xhdpi/ic_groups_add_picture.png'],
    ['lists', 'Daftar Bersama', 'assets/original-apk/res/drawable-xhdpi/ic_groups_add_list.png'],
    ['events', 'Acara Grup', 'assets/original-apk/res/drawable-xhdpi/ic_groups_add_event.png']
  ];
  for (const [kind, label, src] of tiles) {
    const tile = document.createElement('div');
    tile.className = `bbm-grouplobby-tile is-${kind}`;
    const tileIcon = document.createElement('img');
    tileIcon.src = src;
    tileIcon.alt = '';
    const tileLabel = document.createElement('span');
    tileLabel.className = 'bbm-grouplobby-tile-label';
    tileLabel.textContent = label;
    tile.append(tileIcon, tileLabel);
    lobby.append(tile);
  }

  const invitePreview = document.createElement('div');
  invitePreview.className = 'bbm-grouplobby-invite-preview';
  const inviteIcon = document.createElement('img');
  inviteIcon.src = 'assets/original-apk/res/drawable-xhdpi/ic_groups_invite_to_group.png';
  inviteIcon.alt = '';
  const inviteText = document.createElement('span');
  inviteText.textContent = 'Undang ke Grup (segera hadir)';
  invitePreview.append(inviteIcon, inviteText);

  panel.append(header, lobby, invitePreview);
  list.replaceChildren(panel);
}

function openContactProfile(friendId, options = {}) {
  if (voiceNoteMode) cancelVoiceNoteRecorder();
  const friend = friends.find((item) => item.id === friendId);
  if (!friend || friend.status !== 'accepted') return;
  const returnToConversation = activeChatId === friendId;
  const profileUserIdForContact = activeUserId;
  if (!options.fromHistory) pushBbmViewState('contact-profile', friendId);

  activeChatId = null;
  activeGroupId = null;
  chatLoadSequence += 1;
  removeConversationChannel();

  const actionBar = document.getElementById('actionBar');
  const list = document.getElementById('chatList');
  const conversation = document.getElementById('conversation');
  const composer = document.getElementById('composer');
  const nav = document.querySelector('.bbm-tab-bar');
  const footer = document.getElementById('conversationFooter');
  if (!actionBar || !list || !conversation || !composer) return;

  list.hidden = false;
  conversation.hidden = true;
  composer.hidden = true;
  if (footer) {
    footer.hidden = false;
    footer.classList.add('is-profile-activity');
  }
  const profileMore = document.getElementById('conversationMore');
  if (profileMore) profileMore.disabled = true;
  activeProfileBackAction = () => {
    if (returnToConversation) window.history.back();
    else switchTab(currentTab);
  };
  if (nav) nav.hidden = true;

  const name = friend.display_name || 'Pengguna BBM';
  const mood = String(friend.status_text || '').trim() || 'Tidak Ada Pesan Status';
  const availability = friend.presence === 'Busy' ? 'Sibuk' : 'Tersedia';
  const avatar = friend.avatar_signed_url
    ? `<img src="${escapeHtml(friend.avatar_signed_url)}" alt="">`
    : `<span>${escapeHtml(initials(name))}</span>`;

  actionBar.classList.remove('bbm-actionbar-home', 'bbm-actionbar-own-profile');
  actionBar.innerHTML = `
    <div class="bbm-actionbar-contact${friend.presence === 'Busy' ? ' is-busy' : ''}">
      <span class="bbm-actionbar-contact-avatar-wrap"><span class="bbm-actionbar-contact-avatar">${avatar}</span></span>
      <span class="bbm-actionbar-contact-text">
        <span class="bbm-actionbar-contact-name">${escapeHtml(name)}${friend.is_verified ? ' <span class="bbm-verified-badge" role="img" aria-label="Akun terverifikasi" title="Akun terverifikasi">✓</span>' : ''}</span>
        <span class="bbm-actionbar-contact-status">${escapeHtml(contactStatusText(friend))}</span>
      </span>
    </div>`;

  list.className = 'bbm-screen-body bbm-contact-profile-screen';
  list.removeAttribute('role');
  list.setAttribute('aria-live', 'polite');
  list.innerHTML = `
    <div class="bbm-ownprofile-segmented" role="tablist" aria-label="Bagian profil kontak">
      <button class="active" type="button" id="contactDetailTab" role="tab" aria-selected="true" aria-controls="contactDetailPanel">Detail</button>
      <button type="button" id="contactUpdatesTab" role="tab" aria-selected="false" aria-controls="contactUpdatesPanel">Pembaruan</button>
    </div>
    <div class="bbm-ownprofile-divider"></div>
    <section class="tab-panel active" id="contactDetailPanel" role="tabpanel" aria-labelledby="contactDetailTab">
      <div class="bbm-contact-profile">
        <div class="bbm-contact-mood">${escapeHtml(mood)}</div>
        <div class="bbm-contact-divider" aria-hidden="true"></div>
        <div class="bbm-contact-status-row">
          <span class="bbm-contact-status-label">Status:</span>
          <span class="bbm-contact-status-value">${escapeHtml(availability)}</span>
        </div>
        <div class="bbm-contact-divider" aria-hidden="true"></div>
        <div class="bbm-ownprofile-pin-row">
          <div class="bbm-ownprofile-pin-label" id="contactPinLabel">${friend.pin ? `PIN: ${escapeHtml(friend.pin)}` : 'PIN: belum tersedia'}</div>
          <button class="bbm-ownprofile-pin-copy" id="copyContactPin" type="button"${friend.pin ? '' : ' disabled'}>Copy PIN</button>
        </div>
        <p class="bbm-profile-pin-feedback" id="contactPinFeedback" role="status" aria-live="polite"></p>
      </div>
    </section>
    <section class="tab-panel" id="contactUpdatesPanel" role="tabpanel" aria-labelledby="contactUpdatesTab" hidden></section>`;

  const copyContactPin = list.querySelector('#copyContactPin');
  const contactPinFeedback = list.querySelector('#contactPinFeedback');
  if (copyContactPin) {
    copyContactPin.addEventListener('click', async () => {
      const pinValue = friend.pin;
      if (!pinValue) return;
      const copyViaFallback = () => {
        try {
          const helper = document.createElement('textarea');
          helper.value = pinValue;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.opacity = '0';
          document.body.append(helper);
          helper.select();
          const copied = document.execCommand('copy');
          helper.remove();
          return copied;
        } catch {
          return false;
        }
      };
      if (!navigator.clipboard?.writeText) {
        if (contactPinFeedback) {
          contactPinFeedback.textContent = copyViaFallback()
            ? 'PIN berhasil disalin.'
            : 'Fitur salin tidak tersedia di browser ini.';
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(pinValue);
        if (contactPinFeedback) contactPinFeedback.textContent = 'PIN berhasil disalin.';
      } catch (error) {
        if (copyViaFallback()) {
          if (contactPinFeedback) contactPinFeedback.textContent = 'PIN berhasil disalin.';
        } else {
          if (contactPinFeedback) contactPinFeedback.textContent = 'PIN belum dapat disalin. Periksa izin browser.';
          console.error('Contact PIN could not be copied:', error);
        }
      }
    });
  }

  const detailTab = list.querySelector('#contactDetailTab');
  const updatesTab = list.querySelector('#contactUpdatesTab');
  const detailPanel = list.querySelector('#contactDetailPanel');
  const updatesPanel = list.querySelector('#contactUpdatesPanel');
  let activeProfileTab = 'detail';
  const showContactTab = (tab) => {
    activeProfileTab = tab;
    const showingDetails = tab === 'detail';
    detailPanel.hidden = !showingDetails;
    updatesPanel.hidden = showingDetails;
    detailPanel.classList.toggle('active', showingDetails);
    updatesPanel.classList.toggle('active', !showingDetails);
    detailTab.classList.toggle('active', showingDetails);
    updatesTab.classList.toggle('active', !showingDetails);
    detailTab.setAttribute('aria-selected', String(showingDetails));
    updatesTab.setAttribute('aria-selected', String(!showingDetails));
    if (!showingDetails) void loadContactUpdates();
  };
  const loadContactUpdates = async () => {
    updatesPanel.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'bbm-chat-loading';
    loading.textContent = 'Memuat pembaruan…';
    updatesPanel.append(loading);
    const { data, error } = await window.bbmSupabase
      .from('status_posts').select('id,body,created_at')
      .eq('user_id', friendId)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false }).limit(50);
    if (activeUserId !== profileUserIdForContact || activeProfileTab !== 'updates' || !updatesPanel.isConnected) return;
    if (error) {
      const failure = document.createElement('p');
      failure.className = 'bbm-chat-error';
      failure.textContent = `Pembaruan gagal dimuat: ${error.message}`;
      updatesPanel.replaceChildren(failure);
      return;
    }
    if (!data?.length) {
      const empty = document.createElement('p');
      empty.className = 'bbm-chat-empty';
      empty.textContent = 'Belum ada pembaruan.';
      updatesPanel.replaceChildren(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const item of data) {
      const row = document.createElement('div');
      row.className = 'bbm-profile-update-row';
      const body = document.createElement('div');
      body.className = 'bbm-profile-update-text';
      body.textContent = item.body || '';
      const date = document.createElement('div');
      date.className = 'bbm-profile-update-date';
      date.textContent = formatChatTime(item.created_at);
      date.title = new Date(item.created_at).toLocaleString('id-ID');
      row.append(body, date);
      fragment.append(row);
    }
    updatesPanel.replaceChildren(fragment);
  };
  detailTab.addEventListener('click', () => showContactTab('detail'));
  updatesTab.addEventListener('click', () => showContactTab('updates'));

}
async function openChat(friendId, options = {}) {
  if (voiceNoteMode) cancelVoiceNoteRecorder();
  activeGroupId = null;
  syncConversationSecondaryMenuContext();
    const friend = friends.find((item) => item.id === friendId);
    if (!friend || friend.status !== 'accepted') return;
    if (!options.fromHistory) {
      const state = window.history.state;
      if (state?.bbmView === 'attachment' && state.bbmFriendId === friendId) {
        window.history.replaceState({ ...state, bbmView: 'chat' }, document.title, window.location.href);
      } else {
        pushBbmViewState('chat', friendId);
      }
    }
    activeChatId = friendId;
    const sequence = ++chatLoadSequence;
    removeConversationChannel();
    const actionBar = document.getElementById('actionBar');
    const list = document.getElementById('chatList');
    const conversation = document.getElementById('conversation');
    const composer = document.getElementById('composer');
    const nav = document.querySelector('.bbm-tab-bar');
    if (!actionBar || !list || !conversation || !composer) return;

    actionBar.classList.remove('bbm-actionbar-home', 'bbm-actionbar-own-profile');
    actionBar.innerHTML = `
      <button class="bbm-actionbar-contact${friend.presence === 'Busy' ? ' is-busy' : ''}" id="openContactProfile" type="button" aria-label="Lihat profil ${escapeHtml(friend.display_name || 'kontak')}">
        <span class="bbm-actionbar-contact-avatar-wrap"><span class="bbm-actionbar-contact-avatar">${friend.avatar_signed_url ? `<img src="${escapeHtml(friend.avatar_signed_url)}" alt="">` : escapeHtml(initials(friend.display_name))}</span><span class="bbm-actionbar-contact-busy" aria-label="Sibuk"></span></span>
        <span class="bbm-actionbar-contact-text">
          <span class="bbm-actionbar-contact-name">${escapeHtml(friend.display_name || 'Pengguna BBM')}</span>
          <span class="bbm-actionbar-contact-status">${escapeHtml(contactStatusText(friend))}</span>
        </span>
      </button>`;
    document.getElementById('openContactProfile')?.addEventListener('click', () => openContactProfile(friendId));

    list.hidden = true;
    conversation.hidden = false;
    composer.hidden = false;
    const footer = document.getElementById('conversationFooter');
    if (footer) {
      footer.hidden = false;
      footer.classList.remove('is-profile-activity', 'is-attachment-activity', 'is-voice-note-activity');
    }
    setVoiceNoteFooterMode(false);
    updateFooterSendActionState();
    activeProfileBackAction = null;
    const profileMore = document.getElementById('conversationMore');
    if (profileMore) profileMore.disabled = false;
    if (nav) nav.hidden = true;
    composer.querySelector('#messageInput').dataset.placeholder = 'Masukkan pesan';
    conversation.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'bbm-chat-empty';
    loading.textContent = 'Memuat pesan…';
    conversation.append(loading);

    const liveMessagesDuringLoad = new Map();
    let privateHistoryLoaded = false;
    try {
      conversationChannel = window.bbmSupabase
        .channel(`private-${[activeUserId, friendId].sort().join('-')}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
          const message = payload.new;
          if (!message || !(
            (message.sender_id === activeUserId && message.recipient_id === friendId)
            || (message.sender_id === friendId && message.recipient_id === activeUserId)
          )) return;
          if (message.id) liveMessagesDuringLoad.set(message.id, message);
          if (privateHistoryLoaded) draw(message);
          updateRecentMessage(message);
          if (payload.eventType === 'INSERT' && message.sender_id !== activeUserId) {
            void markIncomingMessagesRead([message], activeUserId);
            const chatIsForeground = activeChatId === message.sender_id &&
              document.visibilityState === 'visible' && document.hasFocus();
            if (message.message_type === 'ping') {
              // Ping is an attention action, including when its conversation is open.
              playIncomingPingSound();
              if (!chatIsForeground) notifyIncomingMessage(message);
            } else if (!chatIsForeground) {
              playIncomingMessageSound();
              notifyIncomingMessage(message);
            }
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
      if (sequence !== chatLoadSequence || activeChatId !== friendId) return;
      for (const message of [...messages].reverse()) draw(message);
      // Opening this conversation means incoming messages are both delivered and read.
      void markIncomingMessagesRead(messages, activeUserId);
      // Replay events received while the initial history query was in flight.
      // draw() de-duplicates rows already present in the fetched history.
      privateHistoryLoaded = true;
      for (const message of liveMessagesDuringLoad.values()) draw(message);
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

  function showConversationNotice(message) {
    const conversation = document.getElementById('conversation');
    if (!conversation) return;
    let note = conversation.querySelector('.bbm-realtime-note');
    if (!note) {
      note = document.createElement('p');
      note.className = 'bbm-chat-loading bbm-realtime-note';
      note.setAttribute('role', 'status');
      note.setAttribute('aria-live', 'polite');
      conversation.prepend(note);
    }
    note.className = 'bbm-chat-loading bbm-realtime-note';
    note.textContent = message;
  }
 
  async function sendAttachmentNote(body) {
    if (!activeUserId || !activeChatId || activeGroupId || !body) return;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({ sender_id: activeUserId, recipient_id: activeChatId, body })
        .select('*')
        .single();
      if (error) throw error;
      draw(data);
      updateRecentMessage(data);
    } catch (error) {
      showConversationError(`Lampiran gagal dikirim: ${error?.message || 'Coba lagi.'}`);
    }
  }

  async function shareContact() {
    if (!('contacts' in navigator) || typeof navigator.contacts.select !== 'function') {
      showConversationError('Pemilih kontak belum didukung browser ini. Fitur ini memerlukan browser yang mendukung Contact Picker.');
      return;
    }
    try {
      const friendId = activeChatId;
      const contacts = await navigator.contacts.select(['name', 'tel', 'email'], { multiple: false });
      const contact = contacts?.[0];
      if (!contact || !friendId) return;
      await openChat(friendId);
      if (activeChatId !== friendId) return;
      const lines = ['Kontak dibagikan:', ...(contact.name || []), ...(contact.tel || []).map((value) => `Telepon: ${value}`), ...(contact.email || []).map((value) => `Email: ${value}`)];
      await sendAttachmentNote(lines.join('\n'));
    } catch (error) {
      if (error?.name !== 'AbortError') showConversationError('Kontak tidak dapat dibagikan. Periksa izin browser lalu coba lagi.');
    }
  }

  function openAttachmentActivity(friendId, options = {}) {
    if (!activeChatId || activeChatId !== friendId || activeGroupId) return;
    if (!options.fromHistory) pushBbmViewState('attachment', friendId);
    const actionBar = document.getElementById('actionBar');
    const conversation = document.getElementById('conversation');
    const composer = document.getElementById('composer');
    const emojiPanel = document.getElementById('emojiPanel');
    if (!actionBar || !conversation || !composer) return;
    if (emojiPanel) emojiPanel.hidden = true;
    document.getElementById('conversationFooter')?.classList.add('is-attachment-activity');

    actionBar.innerHTML = `
      <div class="bbm-actionbar-title-wrap"><div class="bbm-actionbar-title">Lampirkan</div></div>`;

    // AttachActivity DEX: private chat rows are Camera (native adds it only
    // when hardware supports it), Gallery, and Voice Note. The browser has no
    // equivalent permission-free hardware check, so keep the Camera row visible.
    // Camera and Gallery share the APK picture icon.
    const items = [
      { label: 'Mengambil Gambar', icon: 'ic_attach_picture.png', accept: 'image/*', capture: 'environment' },
      { label: 'Pilih dari Galeri', icon: 'ic_attach_picture.png', accept: 'image/*' },
      {
        label: 'Catatan Suara',
        icon: 'ic_attach_voicenote.png',
        action: () => {
          if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
            showConversationError('Perekam suara tidak didukung browser ini atau halaman belum memakai koneksi aman.');
            return;
          }
          pendingVoiceNoteOpen = true;
          window.history.back();
        }
      }
    ];
    const list = document.createElement('div');
    list.id = 'attachmentActivity';
    list.className = 'bbm-attachment-activity';
    list.setAttribute('role', 'list');
    for (const item of items) {
      const button = document.createElement('button');
      button.className = 'bbm-attach-item';
      button.type = 'button';
      button.disabled = Boolean(item.disabled);
      button.dataset.attachIcon = item.icon;
      button.setAttribute('role', 'listitem');
      const image = document.createElement('img');
      image.className = 'bbm-attach-item-icon';
      image.src = 'assets/attach/' + item.icon;
      image.alt = '';
      image.draggable = false;
      const label = document.createElement('span');
      label.textContent = item.label;
      button.append(image, label);
      if (item.disabled) {
        button.setAttribute('aria-disabled', 'true');
      } else if (item.action) {
        button.addEventListener('click', () => {
          void item.action();
        });
      } else {
        button.addEventListener('click', () => {
          const picker = document.getElementById('fileInput');
          if (!picker) return;
          picker.accept = item.accept;
          if (item.capture) picker.setAttribute('capture', item.capture);
          else picker.removeAttribute('capture');
          picker.value = '';
          picker.click();
        });
      }
      list.append(button);
    }
    conversation.replaceChildren(list);
    composer.hidden = true;
  }

  async function handleAttachmentSelection() {
    const input = document.getElementById('fileInput');
    const file = input?.files?.[0];
    if (!file) return;
    const friendId = activeChatId;
    if (friendId && document.getElementById('attachmentActivity')) {
      await openChat(friendId);
    }
    await uploadAttachment(file);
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
    const body = composerToCanonical(input).trim();
    if (!body || !activeChatId) return;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({ sender_id: activeUserId, recipient_id: activeChatId, body })
        .select('*')
        .single();
      if (error) throw error;
      draw(data);
      updateRecentMessage(data);
      input.replaceChildren();
      updateFooterSendActionState();
      input.focus();
    } catch (error) {
      showConversationError(`Pesan gagal dikirim: ${error?.message || 'Coba lagi.'}`);
    }
  }

  async function sendPing() {
    const recipientId = activeChatId;
    if (!activeUserId) {
      showChatError('Sesi login tidak tersedia. Masuk kembali lalu coba Ping.');
      return;
    }
    if (!recipientId || activeGroupId) {
      showChatError('Ping hanya bisa dikirim dari percakapan pribadi.');
      return;
    }
    const friend = friends.find((item) => item.id === recipientId);
    if (!friend || friend.status !== 'accepted') {
      showConversationError('Kontak ini belum tersedia untuk menerima Ping.');
      return;
    }
    const action = document.getElementById('sendPingAction');
    if (action) action.disabled = true;
    try {
      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({ sender_id: activeUserId, recipient_id: recipientId, message_type: 'ping', body: '' })
        .select('*')
        .single();
      if (error) throw error;
      if (activeChatId === recipientId) draw(data);
      updateRecentMessage(data);
    } catch (error) {
      showConversationError(`Ping gagal dikirim: ${error?.message || 'Coba lagi.'}`);
    } finally {
      if (action?.isConnected) action.disabled = false;
    }
  }

  function attachmentPreviewIcon() {
    return 'assets/brand/attachment-file.svg';
  }

  function formatAttachmentSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function createAttachmentPreview(file, request) {
    const conversation = document.getElementById('conversation');
    if (!conversation) throw new Error('Area percakapan tidak tersedia.');
    const row = document.createElement('div');
    row.className = 'bbm-message-row outgoing bbm-attachment-pending-row';
    row.dataset.attachmentPending = 'true';

    const bubble = document.createElement('div');
    bubble.className = 'bbm-bubble outgoing bbm-attachment-preview';

    const icon = document.createElement('img');
    icon.className = 'bbm-attachment-preview-icon';
    icon.src = attachmentPreviewIcon();
    icon.alt = '';
    icon.width = 40;
    icon.height = 40;

    const details = document.createElement('div');
    details.className = 'bbm-attachment-preview-details';

    const name = document.createElement('div');
    name.className = 'bbm-attachment-preview-name';
    name.textContent = file.name;

    const size = document.createElement('div');
    size.className = 'bbm-attachment-preview-size';
    size.textContent = '(' + formatAttachmentSize(file.size) + ')';

    const progress = document.createElement('progress');
    progress.className = 'bbm-attachment-preview-progress';
    progress.max = 100;
    progress.value = 0;
    progress.setAttribute('aria-label', 'Progress upload lampiran');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', '0');

    const status = document.createElement('div');
    status.className = 'bbm-attachment-preview-status';
    status.textContent = 'Menyiapkan upload…';

    details.append(name, size, progress, status);

    const cancel = document.createElement('button');
    cancel.className = 'bbm-attachment-preview-cancel';
    cancel.type = 'button';
    cancel.textContent = 'Batal';
    cancel.setAttribute('aria-label', 'Batalkan upload lampiran');
    cancel.addEventListener('click', () => {
      if (cancel.disabled) return;
      request.cancelled = true;
      if (request.xhr && request.xhr.readyState !== XMLHttpRequest.DONE) {
        request.xhr.abort();
      }
    });

    bubble.append(icon, details, cancel);
    row.append(bubble);
    conversation.append(row);
    conversation.scrollTop = conversation.scrollHeight;
    request.row = row;
    request.progress = progress;
    request.status = status;
    request.cancelButton = cancel;
    return row;
  }

  async function uploadAttachmentFileWithProgress(file, path, request) {
    const { data, error } = await window.bbmSupabase.auth.getSession();
    if (error) throw error;
    if (request.cancelled) {
      const cancelled = new Error('Upload dibatalkan.');
      cancelled.name = 'AbortError';
      throw cancelled;
    }
    const accessToken = data?.session?.access_token;
    const projectUrl = String(window.BBM_CONFIG?.supabaseUrl || '').replace(/\/+$/, '');
    const apiKey = window.BBM_CONFIG?.supabaseAnonKey;
    if (!accessToken || !projectUrl || !apiKey) {
      throw new Error('Sesi atau konfigurasi upload tidak tersedia. Masuk kembali lalu coba lagi.');
    }

    const encodedPath = path.split('/').map((part) => encodeURIComponent(part)).join('/');
    const xhr = new XMLHttpRequest();
    request.xhr = xhr;
    xhr.open('POST', projectUrl + '/storage/v1/object/chat-attachments/' + encodedPath, true);
    xhr.setRequestHeader('apikey', apiKey);
    xhr.setRequestHeader('Authorization', 'Bearer ' + accessToken);
    xhr.setRequestHeader('cache-control', 'max-age=3600');
    xhr.setRequestHeader('content-type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'false');

    await new Promise((resolve, reject) => {
      xhr.upload.addEventListener('progress', (event) => {
        if (!event.lengthComputable || !request.progress) return;
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        request.progress.value = percent;
        request.progress.setAttribute('aria-valuenow', String(percent));
        if (request.status) request.status.textContent = 'Mengunggah… ' + percent + '%';
      });
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
          return;
        }
        let message = 'Upload gagal (HTTP ' + xhr.status + ').';
        try {
          const body = JSON.parse(xhr.responseText || '{}');
          message = body.message || body.error || message;
        } catch (_) {}
        reject(new Error(message));
      }, { once: true });
      xhr.addEventListener('error', () => reject(new Error('Koneksi upload terputus.')), { once: true });
      xhr.addEventListener('abort', () => {
        const cancelled = new Error('Upload dibatalkan.');
        cancelled.name = 'AbortError';
        reject(cancelled);
      }, { once: true });
      if (request.cancelled) {
        xhr.abort();
        return;
      }
      xhr.send(file);
    });
  }

  async function uploadAttachment(fileOverride = null) {
    const input = document.getElementById('fileInput');
    const file = fileOverride || input?.files?.[0];
    if (!file) return false;
    if (!activeChatId || activeGroupId) {
      showConversationError('Lampiran hanya dapat dikirim dalam obrolan pribadi.');
      if (input) input.value = '';
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      showConversationError('Ukuran maksimal lampiran adalah 10 MB.');
      if (input) input.value = '';
      return false;
    }
    if (activeAttachmentUpload) {
      showConversationError('Selesaikan atau batalkan upload lampiran sebelumnya terlebih dahulu.');
      if (input) input.value = '';
      return false;
    }

    const recipientId = activeChatId;
    const request = { cancelled: false, xhr: null, row: null, progress: null, status: null, cancelButton: null };
    activeAttachmentUpload = request;
    try {
      createAttachmentPreview(file, request);
      const path = activeUserId + '/' + recipientId + '/' + crypto.randomUUID();
      await uploadAttachmentFileWithProgress(file, path, request);
      if (request.cancelled) {
        const cancelled = new Error('Upload dibatalkan.');
        cancelled.name = 'AbortError';
        throw cancelled;
      }
      if (request.progress) {
        request.progress.value = 100;
        request.progress.setAttribute('aria-valuenow', '100');
      }
      if (request.status) request.status.textContent = 'Mengirim lampiran…';
      if (request.cancelButton) {
        request.cancelButton.disabled = true;
        request.cancelButton.textContent = 'Mengirim…';
      }

      const { data, error } = await window.bbmSupabase
        .from('messages')
        .insert({
          sender_id: activeUserId,
          recipient_id: recipientId,
          body: '',
          attachment_path: path,
          attachment_name: file.name,
          attachment_type: file.type || 'application/octet-stream'
        })
        .select('*')
        .single();
      if (error) {
        const cleanup = await window.bbmSupabase.storage.from('chat-attachments').remove([path]);
        if (cleanup.error) {
          throw new Error(error.message + '. File yang gagal terkirim juga gagal dibersihkan: ' + cleanup.error.message);
        }
        throw error;
      }
      if (activeChatId === recipientId) draw(data);
      updateRecentMessage(data);
      return true;
    } catch (error) {
      if (error?.name !== 'AbortError' && !request.cancelled) {
        showConversationError('Lampiran gagal dikirim: ' + (error?.message || 'Coba lagi.'));
      }
      return false;
    } finally {
      request.row?.remove();
      if (activeAttachmentUpload === request) activeAttachmentUpload = null;
      if (input) input.value = '';
    }
  }
  function addOlderMessagesButton(id) {
    const conversation = document.getElementById('conversation');
    if (!conversation || conversation.querySelector('#loadOlderMessages')) return;
    const button = document.createElement('button');
    button.id = 'loadOlderMessages';
    button.className = 'bbm-setup-btn';
    button.type = 'button';
    button.textContent = 'Muat pesan sebelumnya';
    button.addEventListener('click', () => void loadOlderMessages(id, button));
    conversation.prepend(button);
  }

  function composerToCanonical(editor) {
    if (!editor) return '';
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || '';
      if (node.nodeType !== Node.ELEMENT_NODE) return '';
      if (node.matches('img[data-bbm-code]')) return '[bbm:' + node.dataset.bbmCode + ']';
      if (node.tagName === 'BR') return '\n';
      return [...node.childNodes].map(walk).join('');
    };
    return [...editor.childNodes].map(walk).join('');
  }

  function composerImage(code, label = '') {
    const img = document.createElement('img');
    img.className = 'bbm-composer-emoticon';
    img.dataset.bbmCode = code;
    img.src = 'assets/emoticons/emoticon_' + code + '.png';
    img.alt = label || '';
    img.contentEditable = 'false';
    img.draggable = false;
    return img;
  }

  function renderComposerTokens(editor, canonical) {
    editor.replaceChildren();
    let offset = 0;
    const supported = new Set(BBM_EMOTICONS.map(([code]) => code));
    for (const match of canonical.matchAll(BBM_AUTOTEXT_PATTERN)) {
      const code = (match[1] || BBM_AUTOTEXT_ALIASES.get(match[2].toLowerCase())).toLowerCase();
      if (!supported.has(code)) continue;
      if (match.index > offset) editor.append(document.createTextNode(canonical.slice(offset, match.index)));
      editor.append(composerImage(code, BBM_EMOTICONS.find(([c]) => c === code)?.[1]));
      offset = match.index + match[0].length;
    }
    if (offset < canonical.length) editor.append(document.createTextNode(canonical.slice(offset)));
  }

  function setVoiceNoteFooterMode(active) {
    const footer = document.getElementById('conversationFooter');
    if (!footer) return;
    footer.classList.toggle('is-voice-note-activity', Boolean(active));
    ['footerInviteMoreAction', 'footerAttachAction', 'footerSendAction', 'conversationMore'].forEach((id) => {
      const action = document.getElementById(id);
      if (action) action.hidden = Boolean(active);
    });
    ['footerVoiceCancelAction', 'footerVoiceRerecordAction', 'footerVoiceSendAction'].forEach((id) => {
      const action = document.getElementById(id);
      if (action) action.hidden = !active;
    });
  }

  function formatVoiceNoteDuration(milliseconds) {
    const totalSeconds = Math.max(0, Math.floor((Number(milliseconds) || 0) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function clearVoiceNotePreview() {
    const audio = document.getElementById('voiceNotePreview');
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (voiceNoteObjectUrl) {
      URL.revokeObjectURL(voiceNoteObjectUrl);
      voiceNoteObjectUrl = '';
    }
  }

  function updateVoiceNoteFooter() {
    const ready = Boolean(voiceNoteFile && voiceNoteState === 'ready');
    const cancel = document.getElementById('footerVoiceCancelAction');
    const rerecord = document.getElementById('footerVoiceRerecordAction');
    const send = document.getElementById('footerVoiceSendAction');
    if (cancel) cancel.disabled = voiceNoteSending;
    if (rerecord) {
      rerecord.disabled = !ready || voiceNoteSending;
      const icon = rerecord.querySelector('img');
      if (icon) icon.src = ready ? icon.dataset.enabledSrc : icon.dataset.disabledSrc;
    }
    if (send) {
      send.disabled = !ready || voiceNoteSending;
      const icon = send.querySelector('img');
      if (icon) icon.src = ready ? icon.dataset.enabledSrc : icon.dataset.disabledSrc;
    }
  }

  function updateVoiceNoteProgress() {
    const audio = document.getElementById('voiceNotePreview');
    const fill = document.getElementById('voiceNoteProgressFill');
    const current = document.getElementById('voiceNoteCurrentTime');
    const durationLabel = document.getElementById('voiceNoteDuration');
    if (!audio || !fill || !current || !durationLabel) return;
    const elapsed = voiceNoteState === 'recording'
      ? Math.max(0, (Date.now() - voiceNoteStartedAt) / 1000)
      : (Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
    const duration = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : (voiceNoteState === 'recording' ? 0 : voiceNoteDurationMs / 1000);
    current.textContent = formatVoiceNoteDuration(elapsed * 1000);
    durationLabel.textContent = formatVoiceNoteDuration(duration * 1000);
    fill.style.width = duration > 0 ? Math.min(100, (elapsed / duration) * 100) + '%' : '0%';
  }

  function updateVoiceNoteUI() {
    const button = document.getElementById('voiceNoteRecordButton');
    const image = button?.querySelector('img');
    const status = document.getElementById('voiceNoteStatus');
    const labels = {
      idle: ['assets/original-apk/res/drawable-xhdpi/voicenote_record.png', 'Mulai merekam', 'Tekan tombol untuk mulai merekam'],
      requesting: ['assets/original-apk/res/drawable-xhdpi/voicenote_record.png', 'Meminta izin mikrofon', 'Meminta izin mikrofon…'],
      recording: ['assets/original-apk/res/drawable-xhdpi/voicenote_stop.png', 'Hentikan rekaman', 'Sedang merekam ' + formatVoiceNoteDuration(Date.now() - voiceNoteStartedAt)],
      processing: ['assets/original-apk/res/drawable-xhdpi/voicenote_stop.png', 'Menyiapkan rekaman', 'Menyiapkan rekaman…'],
      ready: ['assets/original-apk/res/drawable-xhdpi/voicenote_play.png', 'Putar rekaman', 'Rekaman siap. Putar untuk memeriksa.'],
      playing: ['assets/original-apk/res/drawable-xhdpi/voicenote_stop.png', 'Hentikan pemutaran', 'Memutar catatan suara…']
    };
    const state = labels[voiceNoteState] || labels.idle;
    if (image) image.src = state[0];
    if (button) {
      button.disabled = voiceNoteState === 'requesting' || voiceNoteState === 'processing' || voiceNoteSending;
      button.setAttribute('aria-label', state[1]);
    }
    if (status) status.textContent = state[2];
    updateVoiceNoteProgress();
    updateVoiceNoteFooter();
  }

  function showVoiceNoteRecorder() {
    if (!activeChatId || activeGroupId) {
      showConversationError('Catatan suara hanya tersedia di obrolan pribadi.');
      return;
    }
    const panel = document.getElementById('voiceNoteRecorderPanel');
    const composer = document.getElementById('composer');
    const footer = document.getElementById('conversationFooter');
    if (!panel || !composer || !footer) return;
    voiceNoteSession += 1;
    voiceNoteMode = true;
    voiceNoteState = 'idle';
    voiceNoteChunks = [];
    voiceNoteFile = null;
    voiceNoteDurationMs = 0;
    voiceNoteTooLarge = false;
    voiceNoteSending = false;
    clearVoiceNotePreview();
    panel.hidden = false;
    composer.hidden = true;
    footer.classList.remove('is-profile-activity', 'is-attachment-activity');
    setVoiceNoteFooterMode(true);
    updateVoiceNoteUI();
  }

  function cancelVoiceNoteRecorder() {
    voiceNoteSession += 1;
    if (voiceNoteTimer) window.clearInterval(voiceNoteTimer);
    voiceNoteTimer = 0;
    const recorder = voiceNoteMediaRecorder;
    voiceNoteMediaRecorder = null;
    if (recorder && recorder.state === 'recording') {
      try { recorder.stop(); } catch (_) {}
    }
    if (voiceNoteStream) voiceNoteStream.getTracks().forEach((track) => track.stop());
    voiceNoteStream = null;
    voiceNoteChunks = [];
    voiceNoteFile = null;
    voiceNoteDurationMs = 0;
    voiceNoteTooLarge = false;
    voiceNoteSending = false;
    voiceNoteState = 'idle';
    clearVoiceNotePreview();
    voiceNoteMode = false;
    const panel = document.getElementById('voiceNoteRecorderPanel');
    const composer = document.getElementById('composer');
    const footer = document.getElementById('conversationFooter');
    if (panel) panel.hidden = true;
    if (composer) composer.hidden = false;
    if (footer) footer.classList.remove('is-voice-note-activity');
    setVoiceNoteFooterMode(false);
    updateFooterSendActionState();
  }

  async function startVoiceNoteRecording() {
    if (!voiceNoteMode || voiceNoteSending) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
      showConversationError('Perekam suara tidak didukung browser ini atau halaman belum memakai koneksi aman.');
      return;
    }
    if (voiceNoteMediaRecorder?.state === 'recording') return;
    const session = ++voiceNoteSession;
    if (voiceNoteTimer) window.clearInterval(voiceNoteTimer);
    voiceNoteTimer = 0;
    if (voiceNoteStream) voiceNoteStream.getTracks().forEach((track) => track.stop());
    voiceNoteStream = null;
    clearVoiceNotePreview();
    voiceNoteChunks = [];
    voiceNoteFile = null;
    voiceNoteDurationMs = 0;
    voiceNoteTooLarge = false;
    voiceNoteState = 'requesting';
    updateVoiceNoteUI();

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (session !== voiceNoteSession || !voiceNoteMode) return;
      voiceNoteState = 'idle';
      updateVoiceNoteUI();
      showConversationError('Izin mikrofon tidak diberikan: ' + (error?.message || 'Periksa izin mikrofon browser.'));
      return;
    }
    if (session !== voiceNoteSession || !voiceNoteMode) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    voiceNoteStream = stream;
    const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
    const mimeType = mimeCandidates.find((type) =>
      typeof window.MediaRecorder.isTypeSupported === 'function' && window.MediaRecorder.isTypeSupported(type)
    );
    let recorder;
    try {
      recorder = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    } catch (error) {
      stream.getTracks().forEach((track) => track.stop());
      voiceNoteStream = null;
      voiceNoteState = 'idle';
      updateVoiceNoteUI();
      showConversationError('Perekam suara gagal disiapkan: ' + (error?.message || 'Format audio tidak didukung.'));
      return;
    }

    voiceNoteMediaRecorder = recorder;
    recorder.ondataavailable = (event) => {
      if (session !== voiceNoteSession || !voiceNoteMode || !event.data?.size) return;
      voiceNoteChunks.push(event.data);
      const totalBytes = voiceNoteChunks.reduce((total, chunk) => total + chunk.size, 0);
      if (totalBytes > 10 * 1024 * 1024) {
        voiceNoteTooLarge = true;
        stopVoiceNoteRecording();
      }
    };
    recorder.onerror = (event) => {
      if (session !== voiceNoteSession || !voiceNoteMode) return;
      if (voiceNoteTimer) window.clearInterval(voiceNoteTimer);
      voiceNoteTimer = 0;
      if (voiceNoteStream) voiceNoteStream.getTracks().forEach((track) => track.stop());
      voiceNoteStream = null;
      voiceNoteMediaRecorder = null;
      voiceNoteState = 'idle';
      updateVoiceNoteUI();
      showConversationError('Perekaman suara terhenti: ' + (event.error?.message || 'Coba lagi.'));
    };
    recorder.onstop = () => {
      if (session !== voiceNoteSession || !voiceNoteMode) return;
      if (voiceNoteTimer) window.clearInterval(voiceNoteTimer);
      voiceNoteTimer = 0;
      if (voiceNoteStream) voiceNoteStream.getTracks().forEach((track) => track.stop());
      voiceNoteStream = null;
      voiceNoteMediaRecorder = null;
      voiceNoteDurationMs = Math.max(0, Date.now() - voiceNoteStartedAt);
      if (voiceNoteTooLarge) {
        voiceNoteState = 'idle';
        voiceNoteChunks = [];
        updateVoiceNoteUI();
        showConversationError('Rekaman melebihi batas lampiran 10 MB. Silakan rekam ulang lebih singkat.');
        return;
      }
      const type = recorder.mimeType || voiceNoteChunks[0]?.type || 'audio/webm';
      const blob = new Blob(voiceNoteChunks, { type });
      if (!blob.size) {
        voiceNoteState = 'idle';
        updateVoiceNoteUI();
        showConversationError('Rekaman kosong. Coba rekam ulang.');
        return;
      }
      if (blob.size > 10 * 1024 * 1024) {
        voiceNoteState = 'idle';
        updateVoiceNoteUI();
        showConversationError('Rekaman melebihi batas lampiran 10 MB. Silakan rekam ulang lebih singkat.');
        return;
      }
      const uploadType = type.split(';', 1)[0].trim().toLowerCase();
      if (!['audio/webm', 'audio/ogg'].includes(uploadType)) {
        voiceNoteState = 'idle';
        updateVoiceNoteUI();
        showConversationError('Format rekaman browser ini belum didukung penyimpanan. Gunakan browser yang mendukung WebM atau Ogg.');
        return;
      }
      const extension = uploadType === 'audio/ogg' ? 'ogg' : 'webm';
      try {
        // Supabase's private chat bucket allows audio/webm and audio/ogg,
        // not codec-parameter MIME strings such as audio/webm;codecs=opus.
        // Keep the original Blob bytes; normalize only the uploaded File MIME.
        voiceNoteFile = new File([blob], 'Voice Note.' + extension, { type: uploadType });
        voiceNoteObjectUrl = URL.createObjectURL(blob);
        const audio = document.getElementById('voiceNotePreview');
        audio.src = voiceNoteObjectUrl;
        audio.load();
        voiceNoteState = 'ready';
        updateVoiceNoteUI();
      } catch (error) {
        voiceNoteState = 'idle';
        updateVoiceNoteUI();
        showConversationError('Pratinjau rekaman gagal dibuat: ' + (error?.message || 'Coba lagi.'));
      }
    };

    voiceNoteStartedAt = Date.now();
    voiceNoteState = 'recording';
    try {
      recorder.start(1000);
    } catch (error) {
      if (voiceNoteStream) voiceNoteStream.getTracks().forEach((track) => track.stop());
      voiceNoteStream = null;
      voiceNoteMediaRecorder = null;
      voiceNoteState = 'idle';
      updateVoiceNoteUI();
      showConversationError('Perekaman tidak dapat dimulai: ' + (error?.message || 'Coba lagi.'));
      return;
    }
    voiceNoteTimer = window.setInterval(updateVoiceNoteUI, 250);
    updateVoiceNoteUI();
  }

  function stopVoiceNoteRecording() {
    if (!voiceNoteMediaRecorder || voiceNoteMediaRecorder.state !== 'recording') return;
    voiceNoteState = 'processing';
    if (voiceNoteTimer) window.clearInterval(voiceNoteTimer);
    voiceNoteTimer = 0;
    updateVoiceNoteUI();
    try {
      voiceNoteMediaRecorder.stop();
    } catch (error) {
      voiceNoteState = 'idle';
      updateVoiceNoteUI();
      showConversationError('Rekaman tidak dapat dihentikan: ' + (error?.message || 'Coba lagi.'));
    }
  }

  async function playVoiceNotePreview() {
    const audio = document.getElementById('voiceNotePreview');
    if (!audio || !voiceNoteObjectUrl || voiceNoteState !== 'ready') return;
    try {
      await audio.play();
      voiceNoteState = 'playing';
      updateVoiceNoteUI();
    } catch (error) {
      showConversationError('Pratinjau suara tidak dapat diputar: ' + (error?.message || 'Coba lagi.'));
    }
  }

  function pauseVoiceNotePreview() {
    const audio = document.getElementById('voiceNotePreview');
    if (audio) audio.pause();
    voiceNoteState = 'ready';
    updateVoiceNoteUI();
  }

  function handleVoiceNoteRecordButton() {
    if (voiceNoteState === 'recording') {
      stopVoiceNoteRecording();
      return;
    }
    if (voiceNoteState === 'ready') {
      void playVoiceNotePreview();
      return;
    }
    if (voiceNoteState === 'playing') {
      pauseVoiceNotePreview();
      return;
    }
    if (voiceNoteState === 'idle') void startVoiceNoteRecording();
  }

  async function sendVoiceNote() {
    if (!voiceNoteFile || voiceNoteState !== 'ready' || voiceNoteSending) return;
    voiceNoteSending = true;
    updateVoiceNoteUI();
    const sent = await uploadAttachment(voiceNoteFile);
    voiceNoteSending = false;
    if (sent) {
      cancelVoiceNoteRecorder();
      return;
    }
    updateVoiceNoteUI();
  }

  function updateFooterSendActionState() {
    const editor = document.getElementById('messageInput');
    const enabled = Boolean(activeChatId && !activeGroupId && editor && composerToCanonical(editor).trim());
    const footerAction = document.getElementById('footerSendAction');
    const menuAction = document.getElementById('menuSendAction');
    if (footerAction) {
      footerAction.disabled = !enabled;
      const icon = footerAction.querySelector('img');
      if (icon) icon.src = enabled ? icon.dataset.enabledSrc : icon.dataset.disabledSrc;
    }
    if (menuAction) menuAction.disabled = !enabled;
  }

  function handleComposerInput(event) {
    const editor = event.currentTarget;
    const canonical = composerToCanonical(editor);
    updateFooterSendActionState();
    BBM_AUTOTEXT_PATTERN.lastIndex = 0;
    if (!BBM_AUTOTEXT_PATTERN.test(canonical)) return;
    BBM_AUTOTEXT_PATTERN.lastIndex = 0;
    renderComposerTokens(editor, canonical);
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function insertComposerText(value) {
    const editor = document.getElementById('messageInput');
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (selection && selection.rangeCount && editor.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const text = document.createTextNode(value);
      range.insertNode(text);
      range.setStartAfter(text);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else editor.append(document.createTextNode(value));
    handleComposerInput({ currentTarget: editor });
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
      image.width = 48;
      image.height = 38;
      image.draggable = false;
      button.append(image);
      button.addEventListener('click', () => insertComposerText(`[bbm:${code}]`));
      panel.append(button);
    }

    const footer = document.querySelector('#emojiPanel .bbm-emoticon-footer');
    if (!footer) return;
    footer.replaceChildren();
    const updatePage = () => {
      const pageCount = Math.max(1, Math.ceil(panel.scrollWidth / Math.max(1, panel.clientWidth)));
      const currentPage = Math.min(pageCount - 1, Math.round(
        panel.scrollLeft / Math.max(1, panel.scrollWidth - panel.clientWidth) * (pageCount - 1)
      ));
      footer.replaceChildren();
      for (let index = 0; index < pageCount; index += 1) {
        const dot = document.createElement('img');
        dot.src = index === currentPage
          ? 'assets/inputbar/emoticon_page_selected.png'
          : 'assets/inputbar/emoticon_page_unselected.png';
        dot.alt = '';
        footer.append(dot);
      }
    };
    panel.onscroll = updatePage;
    panel.scrollLeft = 0;
    updatePage();
  }

  function renderMessageBody(element, value) {
    renderBbmEmoticonText(element, value, 'bbm-message-emoticon');
  }

  async function loadOlderMessages(id, button) {
    const isOpen = () => activeChatId === id;
    if (button.disabled || !isOpen()) return;
    button.disabled = true;
    button.textContent = 'Memuat…';
    const conversation = document.getElementById('conversation');
    const beforeHeight = conversation.scrollHeight;
    const beforeTop = conversation.scrollTop;
    try {
      const { data, error } = await window.bbmSupabase.from('messages').select('*')
        .or(`and(sender_id.eq.${activeUserId},recipient_id.eq.${id}),and(sender_id.eq.${id},recipient_id.eq.${activeUserId})`)
        .range(privateOffset, privateOffset + privatePageSize - 1)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false });
      if (error) throw error;
      if (!isOpen()) return;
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

function playIncomingPingSound() {
  if (notificationsAreMuted()) return;
  if (appSettings.ringtone !== 'silent') {
    const audio = getPingAudioElement();
    if (audio) {
      audio.muted = false;
      audio.currentTime = 0;
      try {
        const playback = audio.play();
        if (playback && typeof playback.catch === 'function') {
          playback.catch((error) => console.warn('BBM Ping sound playback unavailable:', error));
        }
      } catch (error) {
        console.warn('BBM Ping sound playback unavailable:', error);
      }
    }
  }
  if (appSettings.vibration && document.visibilityState === 'visible' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate([90, 45, 90]); } catch (error) { console.warn('Ping vibration unavailable:', error); }
  }
}
function playIncomingMessageSound() {
  if (notificationsAreMuted()) return;
  if (appSettings.ringtone !== 'silent') {
    playNotificationTone(appSettings.ringtone === 'ping' ? 'ping' : 'message');
  }
  if (appSettings.vibration && document.visibilityState === 'visible' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate([90]); } catch (error) { console.warn('Message vibration unavailable:', error); }
  }
}

function renderMessageTimestamp(container, message) {
    container.replaceChildren();
    const time = document.createElement('span');
    time.className = 'bbm-message-time';
    time.textContent = formatChatTime(message.created_at);
    container.append(time);
    if (message.sender_id === activeUserId) {
      const status = document.createElement('span');
      status.className = 'bbm-message-status';
      const stateLabel = message.read_at ? 'Read' : (message.delivered_at ? 'Delivered' : 'Sent');
      const iconFile = message.read_at
        ? 'ic_item_message_r.png'
        : (message.delivered_at ? 'ic_item_message_delivered.png' : 'ic_item_message_sent.png');
      const icon = document.createElement('img');
      icon.className = 'bbm-message-status-icon';
      icon.src = 'assets/original-apk/res/drawable-xhdpi/' + iconFile;
      icon.alt = '';
      icon.width = 14;
      icon.height = 14;
      status.append(icon);
      status.classList.toggle('is-read', Boolean(message.read_at));
      status.classList.toggle('is-delivered', Boolean(message.delivered_at) && !message.read_at);
      status.setAttribute('aria-label', stateLabel);
      status.title = stateLabel;
      container.append(status);
    }
  }

function draw(message) {
    const conversation = document.getElementById('conversation');
    if (!conversation || !activeChatId) return;
    const existing = message.id
      ? conversation.querySelector(`[data-message-id="${CSS.escape(message.id)}"]`)
      : null;
    if (existing) {
      const body = existing.querySelector('.bbm-message-body');
      if (body && message.message_type !== 'ping') {
        body.replaceChildren();
        renderMessageBody(body, message.retracted_at ? 'Pesan ditarik' : (message.body || ''));
      }
      const timestamp = existing.querySelector('.bbm-timestamp');
      if (timestamp) renderMessageTimestamp(timestamp, message);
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
      if (friend?.avatar_signed_url) {
        const image = document.createElement('img');
        image.src = friend.avatar_signed_url;
        image.alt = '';
        image.loading = 'lazy';
        avatar.append(image);
      } else {
        avatar.textContent = initials(friend?.display_name);
      }
      row.append(avatar);
    }
    const bubble = document.createElement('div');
    bubble.className = `bbm-bubble ${outgoing ? 'outgoing' : 'incoming'}`;
    const body = document.createElement('div');
    body.className = 'bbm-message-body';
    if (message.message_type === 'ping') {
      body.classList.add('bbm-ping-content');
      const icon = document.createElement('img');
      icon.className = 'bbm-ping-symbol';
      icon.src = 'assets/ping/ic_item_message_ping.png';
      icon.alt = '';
      const label = document.createElement('span');
      label.textContent = 'PING';
      body.append(icon, label);
    } else {
      renderMessageBody(body, message.retracted_at ? 'Pesan ditarik' : (message.body || ''));
    }
    bubble.append(body);
    if (message.attachment_path && !message.retracted_at) {
      if (String(message.attachment_type || '').startsWith('audio/')) {
        const audio = document.createElement('audio');
        audio.className = 'bbm-message-audio';
        audio.controls = true;
        audio.preload = 'metadata';
        audio.setAttribute('aria-label', message.attachment_name || 'Catatan suara');
        bubble.append(audio);
        void window.bbmSupabase.storage
          .from('chat-attachments')
          .createSignedUrl(message.attachment_path, 3600)
          .then(({ data, error }) => {
            if (error) throw error;
            if (audio.isConnected) audio.src = data.signedUrl;
          })
          .catch((error) => showConversationError(`Catatan suara tidak dapat dimuat: ${error?.message || 'Coba lagi.'}`));
      } else {
        const attachment = document.createElement('a');
        attachment.className = 'bbm-message-attachment';
        attachment.href = '#';
        attachment.textContent = `Lampiran: ${message.attachment_name || 'Buka file'}`;
        attachment.addEventListener('click', async (event) => {
          event.preventDefault();
          const target = window.open('about:blank', '_blank');
          if (!target) {
            showConversationError('Izinkan pop-up untuk membuka lampiran.');
            return;
          }
          target.opener = null;
          try {
            const result = await window.bbmSupabase.storage
              .from('chat-attachments')
              .createSignedUrl(message.attachment_path, 3600);
            if (result.error) throw result.error;
            target.location.replace(result.data.signedUrl);
          } catch (error) {
            target.close();
            showConversationError(`Lampiran tidak dapat dibuka: ${error?.message || 'Coba lagi.'}`);
          }
        });
        bubble.append(attachment);
      }
    }
    const timestamp = document.createElement('div');
    timestamp.className = 'bbm-timestamp';
    renderMessageTimestamp(timestamp, message);
    bubble.append(timestamp);
    row.append(bubble);
    conversation.append(row);
    conversation.scrollTop = conversation.scrollHeight;
}

function loginErrorMessage(error) {
  const message = String(error?.message || '').toLowerCase();
  if (message.includes('invalid login credentials') || message.includes('invalid email or password') || message.includes('invalid credentials')) {
    return 'Email atau password salah. Periksa kembali lalu coba lagi.';
  }
  if (message.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Periksa email untuk tautan konfirmasi.';
  }
  if (message.includes('too many requests') || message.includes('rate limit')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.';
  }
  if (message.includes('fetch') || message.includes('network') || message.includes('timeout')) {
    return 'Koneksi bermasalah. Periksa internet lalu coba lagi.';
  }
  return 'Login belum berhasil. Periksa data akun dan coba lagi.';
}

function showLogin(message = '') {
  passwordRecoveryMode = false;
  app.innerHTML = '<main class="bbm-setup-screen"><form class="bbm-setup-body app-login-form" id="loginForm">' +
    '<div class="login-spacer" aria-hidden="true"></div>' +
    '<div class="bbm-setup-logo-placeholder" role="img" aria-label="Logo BBM"></div>' +
    '<h1 class="bbm-setup-title">Masuk ke BBM Nostalgia</h1>' +
    '<p class="bbm-setup-text">Masuk menggunakan email dan password untuk melanjutkan.</p>' +
    '<label class="login-label" for="email">Email</label>' +
    '<input class="bbm-setup-name-input login-input" id="email" name="email" type="email" placeholder="nama@email.com" autocomplete="email" required>' +
    '<label class="login-label" for="password">Password</label>' +
    '<input class="bbm-setup-name-input login-input" id="password" name="password" type="password" placeholder="Password" autocomplete="current-password" minlength="6" required>' +
    '<label class="remember-option" for="rememberSession"><input id="rememberSession" name="rememberSession" type="checkbox"><span>Ingat saya</span></label>' +
    '<p class="login-note" id="authNote" role="status" aria-live="polite"></p>' +
    '<div class="login-spacer" aria-hidden="true"></div>' +
    '<button class="bbm-setup-btn login-submit" id="signInBtn" type="submit">Masuk</button>' +
    '</form><footer class="bbm-setup-footer login-footer"><span>BBM Nostalgia</span></footer></main>';

  const form = document.getElementById('loginForm');
  const rememberInput = document.getElementById('rememberSession');
  const note = document.getElementById('authNote');
  const button = document.getElementById('signInBtn');
  rememberInput.checked = rememberSession;
  note.textContent = message || (rememberSession
    ? 'Sesi login akan disimpan di browser ini.'
    : 'Sesi login hanya berlaku selama sesi browser ini.');
  rememberInput.addEventListener('change', () => setRememberSessionPreference(rememberInput.checked));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || password.length < 6) {
      note.textContent = 'Masukkan email yang valid dan password minimal 6 karakter.';
      return;
    }
    setRememberSessionPreference(rememberInput.checked);
    button.disabled = true;
    button.textContent = 'Memasuki…';
    note.textContent = 'Memeriksa akun…';
    try {
      const { data, error } = await window.bbmSupabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data?.session?.user) {
        note.textContent = 'Sesi belum tersedia. Periksa status akun lalu coba lagi.';
        return;
      }
      note.textContent = 'Berhasil masuk. Membuka BBM…';
      await showChats(data.session.user);
    } catch (error) {
      note.textContent = loginErrorMessage(error);
    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = 'Masuk';
      }
    }
  });
}

function isPasswordRecoveryRoute() {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  return hash.get('type') === 'recovery' || query.get('type') === 'recovery';
}

function renderPasswordReset() {
  app.innerHTML = '<main class="bbm-setup-screen"><form class="bbm-setup-body app-login-form" id="passwordResetForm">' +
    '<div class="bbm-setup-logo-placeholder" role="img" aria-label="Logo BBM"></div>' +
    '<h1 class="bbm-setup-title">Buat password baru</h1>' +
    '<p class="bbm-setup-text">Masukkan password baru untuk akun BBM Nostalgia.</p>' +
    '<label class="login-label" for="newPassword">Password baru</label>' +
    '<input class="bbm-setup-name-input login-input" id="newPassword" type="password" minlength="6" autocomplete="new-password" required>' +
    '<label class="login-label" for="confirmPassword">Ulangi password</label>' +
    '<input class="bbm-setup-name-input login-input" id="confirmPassword" type="password" minlength="6" autocomplete="new-password" required>' +
    '<p class="login-note" id="authNote" role="status" aria-live="polite">Gunakan minimal 6 karakter.</p>' +
    '<button class="bbm-setup-btn login-submit" id="savePasswordBtn" type="submit">Simpan password</button>' +
    '<button class="bbm-setup-btn" id="cancelPasswordReset" type="button">Kembali</button>' +
    '</form><footer class="bbm-setup-footer login-footer"><span>BBM Nostalgia</span></footer></main>';

  const form = document.getElementById('passwordResetForm');
  const note = document.getElementById('authNote');
  const button = document.getElementById('savePasswordBtn');
  document.getElementById('cancelPasswordReset').addEventListener('click', () => showLogin());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const password = document.getElementById('newPassword').value;
    const confirmation = document.getElementById('confirmPassword').value;
    if (password.length < 6) {
      note.textContent = 'Password minimal 6 karakter.';
      return;
    }
    if (password !== confirmation) {
      note.textContent = 'Konfirmasi password belum sama.';
      return;
    }
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      const { data, error } = await window.bbmSupabase.auth.updateUser({ password });
      if (error) throw error;
      if (!data?.user) throw new Error('Sesi pemulihan tidak tersedia.');
      passwordRecoveryMode = false;
      window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
      note.textContent = 'Password berhasil diperbarui. Membuka BBM…';
      await showChats(data.user);
    } catch (error) {
      note.textContent = 'Password belum berhasil diperbarui. Tautan mungkin kedaluwarsa; minta tautan reset baru.';
      console.warn('BBM password recovery failed:', error);
      button.disabled = false;
      button.textContent = 'Simpan password';
    }
  });
}

async function start() {
  let initialSessionResolved = false;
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
  app.innerHTML = `
    <main class="bbm-setup-screen" role="status" aria-live="polite">
      <div class="bbm-setup-body">
        <div class="bbm-setup-logo-placeholder" role="img" aria-label="Logo BBM"></div>
        <h1 class="bbm-setup-title">BBM Nostalgia</h1>
        <p class="bbm-setup-text">Memulihkan sesi akun…</p>
      </div>
    </main>`;

  window.bbmSupabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      initialSessionResolved = true;
      passwordRecoveryMode = false;
      stopProfileStatusRefresh();
      removeInboxChannel();
      removeFriendshipsChannel();
      removeConversationChannel();
      activeUserId = null;
      showLogin();
    } else if (event === 'PASSWORD_RECOVERY') {
      initialSessionResolved = true;
      passwordRecoveryMode = true;
      renderPasswordReset();
    } else if (event === 'SIGNED_IN' && session?.user && initialSessionResolved) {
      if (!passwordRecoveryMode) window.setTimeout(() => {
        if (activeUserId !== session.user.id || !document.getElementById('chatList')) void showChats(session.user);
      }, 0);
    }
  });

  try {
    const { data, error } = await window.bbmSupabase.auth.getSession();
    if (error) throw error;
    initialSessionResolved = true;
    if (isPasswordRecoveryRoute()) {
      if (data.session?.user) {
        passwordRecoveryMode = true;
        renderPasswordReset();
      } else {
        showLogin('Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan reset baru.');
      }
    } else if (data.session?.user) {
      await showChats(data.session.user);
    } else {
      showLogin();
    }
  } catch (error) {
    showLogin(`Tidak dapat memeriksa sesi. Periksa koneksi lalu coba masuk lagi. ${error?.message || ''}`.trim());
  }
}

bindNotificationAudioUnlock();
start();
