import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const fail = (message) => { console.error('FAIL:', message); process.exitCode = 1; };
const normalizeSql = (value) => value
  .split('\n')
  .filter((line) => !/^\s*(?:begin|commit);\s*$/i.test(line))
  .map((line) => line.trim())
  .filter(Boolean)
  .join('\n');

const index = read('index.html');
const app = read('bbm.js');
const worker = read('sw.js');
const shellCss = read('bbm-shell.css');
const contactsCss = read('search-bar.css');
const chatListCss = read('chat-list.css');
const inviteCss = read('invite-list.css');
const profileCss = read('profile.css');
const ownProfileCss = read('own-profile.css');
const contactProfileCss = read('contact-profile.css');
const statusFeedCss = read('status-feed.css');
const actionBarCss = read('action-bar.css');
const emoticonCss = read('input-bar.css');
const bottomNavCss = read('bottom-nav.css');
const attachmentCss = read('attach-picker.css');
const chatBubbleCss = read('chat-bubble.css');
const settingsCss = read('settings-screen.css');
const composerJs = read('bbm.js');
if (!app.includes('const privatePageSize = 50;') || !app.includes('let privateOffset = 0;')) {
  fail('Private chat history pagination must declare its page size and offset before use.');
}
if (!composerJs.includes('<div class="bbm-settings-blackberryid-label">BlackBerry ID</div>') ||
    !composerJs.includes('Identitas BlackBerry ID tidak tersedia di web') ||
    composerJs.includes('id="settingsCopyPin"') ||
    composerJs.includes('PIN BBM Anda')) {
  fail('Settings first row must represent the decoded BlackBerry ID identity row, not duplicate the profile PIN.');
}
if (!/\.app-screen\.bbm-screen\s*\{[^}]*font-family:\s*Roboto,\s*"Droid Sans",\s*sans-serif/s.test(shellCss)) {
  fail('The active app shell must inherit Android Roboto; setup/login retains its separate approved font.');
}
if (!contactProfileCss.includes('font-family: Roboto, "Droid Sans", sans-serif;') ||
    !settingsCss.includes('font-family: Roboto, "Droid Sans", sans-serif;') ||
    /font-family:\s*Arial/.test(contactProfileCss) ||
    /font-family:\s*Arial/.test(settingsCss)) {
  fail('Contact profile and Settings must inherit the APK Android sans-serif (Roboto) font, not override it with Arial');
}

const emoticonSourcePrefix = 'const BBM_EMOTICON_SOURCE = ';
const emoticonSourceStart = app.indexOf(emoticonSourcePrefix);
const emoticonSourceEnd = emoticonSourceStart < 0 ? -1 : app.indexOf(';\nconst BBM_EMOTICONS', emoticonSourceStart);
let emoticonRows = [];
if (emoticonSourceStart < 0 || emoticonSourceEnd < 0) {
  fail('Original BBM emoticon source data is missing.');
} else {
  try {
    emoticonRows = JSON.parse(app.slice(emoticonSourceStart + emoticonSourcePrefix.length, emoticonSourceEnd));
  } catch {
    fail('Original BBM emoticon source data is not valid JSON.');
  }
}
if (emoticonRows.length !== 73) fail(`Expected 73 original BBM emoticons, found ${emoticonRows.length}`);
const emoticonAliasCount = emoticonRows.reduce((total, row) => total + (Array.isArray(row[2]) ? row[2].length : 0), 0);
if (emoticonAliasCount !== 255) fail(`Expected 255 original BBM AutoText aliases, found ${emoticonAliasCount}`);
const emoticonAliasMap = new Map();
for (const [code, , aliases] of emoticonRows) {
  if (!/^0x[0-9a-f]{2}$/.test(code)) fail(`Invalid original emoticon code: ${code}`);
  if (!fs.existsSync(path.join(root, 'assets/emoticons/emoticon_' + code + '.png'))) {
    fail(`Missing original BBM emoticon bitmap: ${code}`);
  }
  for (const alias of aliases || []) {
    const key = String(alias).toLowerCase();
    if (emoticonAliasMap.has(key) && emoticonAliasMap.get(key) !== code) {
      fail(`Conflicting original BBM AutoText alias: ${alias}`);
    }
    emoticonAliasMap.set(key, code);
  }
}
if (!app.includes("renderBbmEmoticonText(preview, latest.body || 'Lampiran', 'bbm-chat-preview-emoticon')") ||
    !chatListCss.includes('.bbm-chat-preview-emoticon')) {
  fail('Chat-list previews must render original BBM AutoText as emoticon bitmaps.');
}
if (!app.includes('const BBM_AUTOTEXT_PATTERN = new RegExp(') ||
    !app.includes('const BBM_AUTOTEXT_ALIASES = new Map(') ||
    !app.includes('function renderComposerTokens(') ||
    !app.includes('function renderMessageBody(')) {
  fail('Composer and message history must both use the original BBM AutoText renderer.');
} else {
  const escapeAlias = (value) => [...value].map((char) => '.^$*+?()[]{}|\\/'.includes(char) ? '\\' + char : char).join('');
  const aliases = [...emoticonAliasMap.keys()].sort((a, b) => b.length - a.length).map(escapeAlias).join('|');
  const autoTextPattern = new RegExp('\\[bbm:(0x[0-9a-f]{2})\\]|(' + aliases + ')', 'gi');
  for (const [code, , values] of emoticonRows) {
    for (const value of values || []) {
      autoTextPattern.lastIndex = 0;
      const match = autoTextPattern.exec(value);
      const resolved = match ? (match[1] || emoticonAliasMap.get(match[2].toLowerCase())) : null;
      if (resolved !== code) fail(`AutoText alias does not resolve to ${code}: ${value}`);
    }
  }
  autoTextPattern.lastIndex = 0;
  const canonicalMatch = autoTextPattern.exec('[bbm:0x05]');
  if (!canonicalMatch || canonicalMatch[1] !== '0x05') fail('Canonical [bbm:0x05] token must resolve to the original ROFL emoticon.');
}

const manifest = JSON.parse(read('manifest.webmanifest'));
const bundle = normalizeSql(read('supabase/BBMate_ALL_IN_ONE.sql'));

const migrationDir = path.join(root, 'supabase/migrations');
const migrationFiles = fs.readdirSync(migrationDir)
  .filter((file) => /^\d{4}_.+\.sql$/.test(file))
  .sort();
if (migrationFiles.length !== 25) fail(`Expected 25 numbered migrations, found ${migrationFiles.length}`);
migrationFiles.forEach((file, index) => {
  const expected = String(index + 1).padStart(4, '0');
  if (!file.startsWith(expected + '_')) fail(`Migration sequence gap before ${file}`);
  const body = normalizeSql(read('supabase/migrations/' + file));
  if (!bundle.includes(body)) fail(`Fresh-install SQL bundle is missing or out of sync with ${file}`);
});
if ((read('supabase/BBMate_ALL_IN_ONE.sql').match(/^begin;$/gmi) || []).length !== 1) {
  fail('Fresh-install SQL bundle must contain exactly one BEGIN;');
}
if ((read('supabase/BBMate_ALL_IN_ONE.sql').match(/^commit;$/gmi) || []).length !== 1) {
  fail('Fresh-install SQL bundle must contain exactly one COMMIT;');
}

const upgradePairs = [
  ['supabase/NEXT_0009_TO_0011.sql', migrationFiles.slice(8, 11)],
  ...migrationFiles.slice(11).map((file, index) => [
    `supabase/NEXT_${String(index + 12).padStart(4, '0')}.sql`,
    [file]
  ])
];
for (const [upgradePath, files] of upgradePairs) {
  const upgrade = read(upgradePath);
  const normalizedUpgrade = normalizeSql(upgrade);
  for (const file of files) {
    const body = normalizeSql(read('supabase/migrations/' + file));
    if (!normalizedUpgrade.includes(body)) fail(`${upgradePath} is missing or out of sync with ${file}`);
  }
  if ((upgrade.match(/^begin;$/gmi) || []).length !== 1) fail(`${upgradePath} must contain exactly one BEGIN;`);
  if ((upgrade.match(/^commit;$/gmi) || []).length !== 1) fail(`${upgradePath} must contain exactly one COMMIT;`);
}

for (const match of index.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)) {
  if (!match[1].startsWith('http') && !fs.existsSync(path.join(root, match[1]))) {
    fail(`Missing stylesheet referenced by index.html: ${match[1]}`);
  }
}
const localStylesheets = [...index.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((stylesheet) => !stylesheet.startsWith('http'));
for (const stylesheet of localStylesheets) {
  const css = read(stylesheet).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, asset] of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/g)) {
    const reference = asset.trim().replace(/^['"]|['"]$/g, '');
    if (!reference || /^(?:data:|https?:|\/\/|#)/i.test(reference)) continue;
    const assetPath = path.resolve(root, path.dirname(stylesheet), reference.split(/[?#]/, 1)[0]);
    const relative = path.relative(root, assetPath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      fail('Stylesheet asset escapes the project root: ' + stylesheet + ' -> ' + reference);
    } else if (!fs.existsSync(assetPath)) {
      fail('Missing local asset referenced by stylesheet: ' + stylesheet + ' -> ' + reference);
    }
  }
}
for (const match of index.matchAll(/<script\s+src="([^"]+)"/g)) {
  if (!match[1].startsWith('http') && !fs.existsSync(path.join(root, match[1]))) {
    fail(`Missing script referenced by index.html: ${match[1]}`);
  }
}
for (const file of ['index.html', 'bbm.js', 'config.js', 'sw.js', 'manifest.webmanifest',
  'README.md', 'ROADMAP.md', 'DEPLOY.md', '_headers']) {
  if (!fs.existsSync(path.join(root, file))) fail(`Missing required project file: ${file}`);
}

const appAssetReferences = new Set(
  [...app.matchAll(/['"](assets\/[^'"]+)['"]/g)].map((match) => match[1])
);
for (const reference of appAssetReferences) {
  if (reference.endsWith('/') || reference.endsWith('_')) continue;
  if (!fs.existsSync(path.join(root, reference))) {
    fail('Missing static asset referenced by bbm.js: ' + reference);
  }
}

const shellMatch = worker.match(/const SHELL_ASSETS = \[([\s\S]*?)\];/);
if (!shellMatch) fail('Service worker shell asset list is missing');
else {
  for (const [, asset] of shellMatch[1].matchAll(/'([^']+)'/g)) {
    if (!fs.existsSync(path.join(root, asset.replace(/^\.\//, '')))) {
      fail(`Service worker references a missing shell asset: ${asset}`);
    }
  }
}
if (shellMatch) {
  const shellAssets = new Set([...shellMatch[1].matchAll(/'([^']+)'/g)]
    .map(([, asset]) => asset.replace(/^\.\//, '')));
  const localScripts = [...index.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((script) => !script.startsWith('http'));
  for (const required of [...localStylesheets, ...localScripts].map((asset) => asset.replace(/^\.\//, ''))) {
    if (!shellAssets.has(required)) fail('App shell asset is not precached: ' + required);
  }
}
const cacheVersion = worker.match(/const CACHE_NAME = 'bbmate-v(\d+)';/);
if (!cacheVersion || Number(cacheVersion[1]) < 33) fail('Service worker cache version must be v33 or later');
if (!app.includes("navigator.serviceWorker.register('./sw.js')")) fail('Service worker registration is missing');
if (!app.includes('const authStorage = {') ||
    !app.includes('function showLogin(message = \'\')') ||
    !app.includes("window.bbmSupabase.auth.signInWithPassword({ email, password })") ||
    !app.includes("document.getElementById('loginForm')") ||
    !app.includes('function isPasswordRecoveryRoute()') ||
    !app.includes('function renderPasswordReset()')) {
  fail('Login must define session storage, bind the login form to Supabase Auth, and handle password recovery.');
}
if (!app.includes("message_type: 'ping'") || !app.includes("message.message_type === 'ping'")) fail('Ping must be persisted and rendered as a distinct message type');
if (!app.includes('const nextVerified = latest.is_verified === true;') ||
    !app.includes('friend.is_verified === nextVerified')) {
  fail('Contact status refresh must update verified badges even when presence and status text are unchanged.');
}
if (!app.includes('function startProfileStatusRefresh(userId)') ||
    !app.includes('function stopProfileStatusRefresh()') ||
    !app.includes('window.setInterval(() => { void refresh(); }, 60000)') ||
    !app.includes('stopProfileStatusRefresh();')) {
  fail('Contact profile presence refresh must be defined, periodically refresh safely, and stop on session changes.');
}
if (app.includes('assets/sounds/notification_bbm.wav') ||
    app.includes('assets/original-apk/res/drawable-xhdpi/edit.png') ||
    ownProfileCss.includes('profile_selector_background_test.9.png')) {
  fail('Runtime profile must not reference unapproved or unverified APK media assets');
}
if (!composerJs.includes('function bindBbmHistory()') ||
    !composerJs.includes("state?.bbmView === 'chat'") ||
    !composerJs.includes("state?.bbmView === 'contact-profile'") ||
    !composerJs.includes("state?.bbmView === 'attachment'")) {
  fail('Browser Back must restore chat, contact profile, and attachment navigation states');
}
if (!attachmentCss.includes('.bbm-footer-actionbar-back {') ||
    !attachmentCss.includes('.bbm-footer-actionbar.is-attachment-activity .bbm-footer-actionbar-back') ||
    !attachmentCss.includes('.bbm-footer-actionbar.is-attachment-activity .bbm-footer-actionbar-divider')) {
  fail('Native FooterActionBar Back, divider, and AttachActivity-only Back state must be styled');
}
if (!app.includes('bindNotificationAudioUnlock();\nstart();') ||
    !app.includes('function playNotificationTone(kind = \'message\')') ||
    !app.includes('function unlockPingAudio()')) {
  fail('Notification audio and original Ping audio must unlock from the first user gesture');
}
if (!app.includes("icon.src = 'assets/ping/ic_item_message_ping.png'") ||
    !app.includes('assets/original-apk/res/drawable-xhdpi/ic_overflow_ping.png') ||
    !app.includes('bbm-ping-symbol') || !chatBubbleCss.includes('.bbm-ping-symbol') ||
    !chatBubbleCss.includes('width: 24px;')) {
  fail('Ping message must render the original APK Ping drawable and the native secondary menu must retain its original Ping bitmap');
}
if (!app.includes('function bindNotificationAudioUnlock()') ||
    !app.includes("Ping is an attention action, including when its conversation is open.")) {
  fail('Incoming Ping must unlock browser audio after a user gesture and play even while the conversation is foregrounded');
}
if (!app.includes('function playIncomingPingSound()') ||
    !app.includes("new Audio('./assets/sounds/beep.ogg')") ||
    !app.includes('audio.play()') || !app.includes('audio.currentTime = 0')) {
  fail('Incoming Ping must play the original APK beep.ogg asset');
}
if (!app.includes('async function markIncomingMessagesDelivered') || !app.includes('async function markIncomingMessagesRead') || !app.includes("rpc('mark_message_delivered'") || !app.includes("rpc('mark_message_read'") || !app.includes('bbm-message-status') || !app.includes('message.read_at') || !app.includes('message.delivered_at')) fail('Private chat must persist and render BBM Delivered/Read receipts');
for (const receiptIcon of ['ic_item_message_sent.png', 'ic_item_message_delivered.png', 'ic_item_message_read.png']) {
  if (!fs.existsSync(path.join(root, 'assets/original-apk/res/drawable-xhdpi', receiptIcon))) fail(`Missing original BBM message receipt drawable: ${receiptIcon}`);
}
if (!read('chat-bubble.css').includes('width: 40px') || !read('chat-bubble.css').includes('height: 40px')) fail('Conversation avatar must use the APK 40dp dimension');
const inboxStart = app.indexOf('function subscribeInbox(userId)');
const inboxEnd = inboxStart < 0 ? -1 : app.indexOf('\nfunction unlockNotificationAudio', inboxStart);
const inboxSource = inboxStart < 0 || inboxEnd < 0 ? '' : app.slice(inboxStart, inboxEnd);
if (!inboxSource.includes("event: 'INSERT'") || !inboxSource.includes("filter: 'recipient_id=eq.' + userId") || !inboxSource.includes("event: 'UPDATE'") || !inboxSource.includes("filter: 'sender_id=eq.' + userId") || !inboxSource.includes('inbox-messages-')) fail('Inbox must subscribe to every incoming private message and outgoing receipt update');
if (!app.includes("void markIncomingMessagesRead(messages, activeUserId)") || !app.includes("void markIncomingMessagesRead([message], activeUserId)")) fail('Opening a private conversation and live incoming messages must be marked read');
if (!app.includes('Belum ada grup.') || !app.includes('Belum ada pembaruan aktif.')) {
  fail('Empty states for Groups and Updates are missing');
}
const updateRowRule = statusFeedCss.match(/\.bbm-update-row\s*\{([^}]*)\}/s)?.[1] || '';
if (!updateRowRule.includes('background-image: url(') || !updateRowRule.includes('background-color: #ffffff') || /background\s*:\s*#ffffff/.test(updateRowRule)) {
  fail('Updates rows must preserve the native divider image while setting the white background color.');
}
if (['function groupDialog()', 'async function openGroup(', 'async function sendGroupMsg()', 'function drawGroup(', 'chat_groups', 'group_messages', 'group_members'].some((token) => app.includes(token))) {
  fail('Groups must remain a UI placeholder with no group CRUD, chat, or database handlers.');
}
if (!app.includes('async function showNotificationSettings()') || !app.includes("id=\"openNotificationSettings\"") || !app.includes('id="requestNotificationPermission"')) {
  fail('Notification preferences must remain a separate drill-down screen with explicit browser permission control.');
}
if (!app.includes(".range(0, privatePageSize - 1)")) fail('Initial private chat history must be paged');
if (manifest.theme_color !== '#087fae') fail('Manifest theme_color does not match the active app theme');
if (!/\.bbm-actionbar\s*\{[^}]*height:\s*48px/s.test(actionBarCss) || !/\.bbm-actionbar-contact-avatar-wrap\s*\{[^}]*width:\s*55px;\s*height:\s*55px/s.test(actionBarCss) || !/\.bbm-actionbar:has\(\.bbm-actionbar-contact\)\s*\{[^}]*height:\s*64px;[^}]*min-height:\s*64px/s.test(actionBarCss)) fail('Home/title ActionBar must use 48dp; conversation contact ActionBar must use 64dp and 55dp avatar');
if (!actionBarCss.includes('font-size: 20px') || !actionBarCss.includes('font-size: 19px') || !actionBarCss.includes('font-size: 13px') || !actionBarCss.includes('width: 40px; height: 40px')) fail('Top ActionBar title, contact status, and quick-chat dimensions must match APK resources');
if (!/\[hidden\]\s*\{[^}]*display:\s*none\s*!important/s.test(shellCss)) fail('Native hidden state must override component display rules');
if (!/\.bbm-contacts-items\.is-grid\s*\{[^}]*background:\s*transparent/s.test(contactsCss)) fail('Original contact grid must keep its transparent GridView background');
if (composerJs.includes('id="conversationAttach"') || composerJs.includes('assets/inputbar/attach.png') || composerJs.includes('>📎</button>')) fail('Native BBM composer must not contain an inline attachment button; attachments open in a separate activity');
if (!composerJs.includes('openAttachmentActivity') || !composerJs.includes('assets/attach/')) fail('Attachment menu must open the separate APK-style attachment activity using extracted APK drawables');
if (!composerJs.includes("label: 'Catatan Suara'") || !composerJs.includes("label: 'Mengambil Gambar'") || !composerJs.includes("label: 'Pilih dari Galeri'")) fail('Private AttachActivity must retain Camera/Gallery and the enabled Voice Note action');
if (["label: 'Lokasi'", "label: 'Kontak'", "label: 'File'"].some((row) => composerJs.includes(row))) fail('Non-native Location, Contact, and File rows must not be inserted into the private AttachActivity list');
if (!composerJs.includes('id="voiceNoteRecorderPanel"') ||
    !composerJs.includes('id="voiceNoteRecordButton"') ||
    !composerJs.includes('id="footerVoiceCancelAction"') ||
    !composerJs.includes('id="footerVoiceRerecordAction"') ||
    !composerJs.includes('id="footerVoiceSendAction"') ||
    !composerJs.includes('navigator.mediaDevices.getUserMedia') ||
    !composerJs.includes('new window.MediaRecorder') ||
    !composerJs.includes('async function sendVoiceNote()') ||
    !composerJs.includes("startsWith('audio/')")) {
  fail('Voice Note must include microphone capture, preview, cancel/re-record/send controls, and audio message playback.');
}
if (!composerJs.includes("file.size > 10 * 1024 * 1024") ||
    !composerJs.includes("voiceNoteTooLarge") ||
    !composerJs.includes("URL.revokeObjectURL")) {
  fail('Voice Note must enforce the existing 10 MB attachment limit and release temporary audio resources.');
}
if (!index.includes('href="attach-picker.css"') ||
    !worker.includes("'./attach-picker.css'") ||
    !attachmentCss.includes('.bbm-voice-note-recorder {') ||
    !attachmentCss.includes('.bbm-voice-note-recorder[hidden] {') ||
    !attachmentCss.includes('.bbm-footer-actionbar.is-voice-note-activity')) {
  fail('Voice Note recorder styles must be loaded by the app and included in the offline cache.');
}
if (!composerJs.includes("new File([blob], 'Voice Note.' + extension") ||
    !composerJs.includes("audio.controls = true") ||
    !composerJs.includes(".createSignedUrl(message.attachment_path, 3600)") ||
    !composerJs.includes("audio.src = data.signedUrl")) {
  fail('Voice Note must become an uploadable audio file and render with authenticated signed-URL playback.');
}
if (!composerJs.includes("const uploadType = type.split(';', 1)[0].trim().toLowerCase()") ||
    !composerJs.includes("['audio/webm', 'audio/ogg'].includes(uploadType)") ||
    !composerJs.includes("{ type: uploadType }")) {
  fail('Voice Note upload MIME must match the private chat bucket allowlist (audio/webm or audio/ogg).');
}

const inputCss = read('input-bar.css');
const bubbleCss = read('chat-bubble.css');
if (!inputCss.includes('border: 1px solid #a6a6a6') || !inputCss.includes('padding: 8px 5px 8px 8px')) fail('Composer must recreate the native input field border and APK input-bar dimensions in CSS');
if (!bubbleCss.includes('background: #dbdbdb')) fail('Conversation pane must use APK conversation_pane_background color');
if (!bubbleCss.includes('font-size: 17px; /* ConversationSender = 17sp */') || !bubbleCss.includes('color: #262626; /* ConversationSender text color */') || !bubbleCss.includes('font-size: 13px; /* ConversationDate = 13sp */') || !bubbleCss.includes('color: #686868; /* ConversationDate text color */') || !bubbleCss.includes('color: #000000; /* conversation_chat_content = #ff000000 */')) fail('Conversation sender/date typography and message body color must match audit v2.');
const footerMarkup = composerJs.match(/<div class="bbm-footer-actionbar" id="conversationFooter"[\s\S]*?<\/div>/)?.[0] || '';
const footerActionIds = ['footerBack','footerInviteMoreAction','footerAttachAction','footerSendAction','conversationMore'];
const footerActionAssets = [
  'assets/actionbar/back.png',
  'assets/original-apk/res/drawable-mdpi/actionbar_back_divider.png',
  'assets/original-apk/res/drawable-xhdpi/invite_more.png',
  'assets/original-apk/res/drawable-xhdpi/attach.png',
  'assets/original-apk/res/drawable-xhdpi/ic_overflow_send.png',
  'assets/original-apk/res/drawable-xhdpi/ic_overflow_send_grey.png',
  'assets/original-apk/res/drawable-mdpi/ic_tab_actionoverflow_centered.png'
];
if (footerActionIds.some((id) => !footerMarkup.includes('id="' + id + '"')) ||
    footerActionAssets.some((asset) => !footerMarkup.includes(asset)) ||
    !footerMarkup.includes('aria-controls="conversationMenu"') ||
    composerJs.includes('id="conversationTools"') ||
    composerJs.includes('id="conversationOverflowMenu"') ||
    composerJs.includes('id="menuInviteMoreAction"') ||
    composerJs.includes('id="menuLeaveChatAction"')) {
  fail('Conversation FooterActionBar must contain native Back, Invite More, Attach, Send, divider, and overflow; overflow opens the secondary slide menu directly.');
}
if (!attachmentCss.includes('assets/tabbar-original/actions_bar.png') ||
    !attachmentCss.includes('flex: 208 1 0') ||
    !attachmentCss.includes('flex: 197.333 1 0') ||
    !attachmentCss.includes('flex: 200 1 0') ||
    !attachmentCss.includes('.bbm-footer-actionbar-overflow-image')) {
  fail('FooterActionBar background, native action weights, and original overflow bitmap must be styled.');
}
if (!composerJs.includes("conversationMore.addEventListener('click', () => {") ||
    !composerJs.includes('if (conversationMenu.hidden) openConversationMenu();') ||
    !composerJs.includes('else closeConversationMenu();') ||
    composerJs.includes('closeConversationOverflowMenu')) {
  fail('Native overflow button must open/close the secondary slide menu without a separate popup.');
}
if (!composerJs.includes('function updateFooterSendActionState()') ||
    !composerJs.includes('footerAction.disabled = !enabled;') ||
    !composerJs.includes('menuAction.disabled = !enabled;') ||
    !composerJs.includes('updateFooterSendActionState();')) {
  fail('Footer and secondary-menu Send actions must mirror native enabled/disabled state.');
}
if (!composerJs.includes('assets/tabicons/ic_tab_chats.png') ||
    !composerJs.includes('assets/tabicons/ic_tab_contacts.png') ||
    !composerJs.includes('assets/tabicons/ic_tab_groups.png') ||
    !composerJs.includes('assets/tabicons/ic_tab_invites.png') ||
    !composerJs.includes('assets/tabicons/ic_tab_updates.png') ||
    !composerJs.includes('assets/tabicons/ic_tab_taboverflow.png') ||
    !composerJs.includes('assets/tabbar-original/ic_tab_actionoverflow_centered.png')) {
  fail('All seven navigation slots must use their original APK bitmap assets');
}
if (!composerJs.includes('assets/inputbar/emoticon_button.png') ||
    !emoticonCss.includes('assets/inputbar/emoticon_button_selected.png')) fail('Composer emoticon toggle must use original normal and selected APK bitmap assets');
const actionBarCssRuntime = actionBarCss.replace(/\/\*[\s\S]*?\*\//g, '');
if (!actionBarCssRuntime.includes('linear-gradient(180deg, #0074BC 0%, #0D8DC6 100%)') ||
    actionBarCssRuntime.includes('assets/settings/actionbar_background.png') ||
    actionBarCssRuntime.includes('assets/actionbar/ic_top_new_chat.png') ||
    actionBarCssRuntime.includes('assets/contacts/ic_busy_tiny.png')) {
  fail('ActionBar fallback CSS must not embed APK media; the verified APK background and controls are applied by bbm-shell.css.');
}
if (!shellCss.includes('background-image: url("assets/settings/actionbar_background.png")') ||
    !shellCss.includes('background-image: url("assets/actionbar/ic_top_new_chat.png")')) {
  fail('Final ActionBar cascade must use the verified original APK background and Quick Chat bitmap.');
}
if (!composerJs.includes("icon: 'ic_attach_picture.png'") || !composerJs.includes("icon: 'ic_attach_voicenote.png'")) fail('AttachActivity must use the APK picture icon for Camera/Gallery and the APK Voice Note icon');
const attachmentRows = composerJs.match(/const items = \[([\s\S]*?)\n    \];/)?.[1] || '';
if ((attachmentRows.match(/label:/g) || []).length !== 3 || (attachmentRows.match(/icon: 'ic_attach_picture\.png'/g) || []).length !== 2) fail('Private AttachActivity must render exactly three native rows and reuse the picture drawable for Camera/Gallery');
const attachmentAssets = [
  'assets/attach/ic_camera.png',
  'assets/attach/ic_attach_contacts.png',
  'assets/attach/ic_attach_file.png',
  'assets/attach/ic_attach_location.png',
  'assets/attach/ic_attach_picture.png',
  'assets/attach/ic_attach_voicenote.png',
  'assets/original-apk/res/drawable-mdpi/divider_attach_list.png',
  'assets/original-apk/res/drawable-xhdpi/ic_attach_location.png',
  'assets/original-apk/res/drawable-xhdpi/ic_attach_voicenote.png'
];
for (const asset of attachmentAssets) {
  if (!fs.existsSync(path.join(root, asset))) fail(`Missing original Attachment visual asset: ${asset}`);
}
if (!attachmentCss.includes('assets/original-apk/res/drawable-mdpi/divider_attach_list.png') ||
    !attachmentCss.includes('.bbm-attach-item:not(:last-child)::after') ||
    !attachmentCss.includes('height: 2px;') ||
    !attachmentCss.includes('border-bottom: 0;') ||
    attachmentCss.includes('border-bottom: 1px solid #c4c4c4')) {
  fail('AttachActivity rows must use the original 2dp APK ListView divider, not a synthetic 1px CSS border');
}
const attachPressedRule = attachmentCss.slice(
  attachmentCss.indexOf('.bbm-attach-item::before {'),
  attachmentCss.indexOf('.bbm-attach-item:active::before')
);
if (!attachPressedRule.includes('inset: 0 0 1px;') ||
    !attachPressedRule.includes('border: 2px solid #00a8df;') ||
    !attachPressedRule.includes('background: #33b5e5;') ||
    !attachmentCss.includes('.bbm-attach-item:active::before')) {
  fail('AttachActivity pressed state must reproduce the APK selector fill, stroke, and bottom inset');
}
const composerMarkup = composerJs.match(/<div class="bbm-input-bar" id="composer" hidden>([\s\S]*?)<div class="bbm-footer-actionbar"/)?.[1] || '';
if (!composerMarkup || composerMarkup.includes('id="sendBtn"') || composerMarkup.includes('>➤</button>')) fail('Native composer must not contain a separate Send button; message sending uses the keyboard IME action.');
const composerInputIndex = composerMarkup.indexOf('id="messageInput"');
const composerEmoticonIndex = composerMarkup.indexOf('id="emojiToggle"');
if (composerInputIndex < 0 || composerEmoticonIndex <= composerInputIndex) {
  fail('Composer order must match APK: message input followed by the emoticon ImageButton.');
}
if (composerJs.includes('id="sendBtn"') || composerJs.includes('id="backToChats"') || !composerJs.includes('id="menuInviteMoreSecondaryAction"') || !composerJs.includes('id="menuAttachAction"') || !composerJs.includes('id="menuSendAction"')) fail('Composer must not show a Send button; native secondary slide-menu actions remain available.');
if (!composerJs.includes("event.key === 'Enter' && !event.shiftKey") || !composerJs.includes('event.preventDefault();') || !composerJs.includes('void sendMsg()') || composerJs.includes('sendGroupMsg')) fail('Composer must send private messages on Enter, preserve Shift+Enter, and contain no Group Chat send handler');
const homeNavMarkup = composerJs.match(/<nav class="bbm-tab-bar"[\s\S]*?<\/nav>/)?.[0] || '';
const nativeTabOrder = ['leftTabMenuButton', 'data-tab="invites"', 'data-tab="feeds"', 'data-tab="chats"', 'data-tab="contacts"', 'data-tab="groups"', 'rightTabMenuButton'];
if ([...homeNavMarkup.matchAll(/<button class="bbm-tab\b/g)].length !== 7 || nativeTabOrder.some((token) => !homeNavMarkup.includes(token)) || nativeTabOrder.some((token, i) => i > 0 && homeNavMarkup.indexOf(token) <= homeNavMarkup.indexOf(nativeTabOrder[i - 1]))) fail('Native seven-slot bottom navigation must be ordered: left overflow, Invites, Updates, Chats, Contacts, Groups, right overflow');
if (!/data-tab="chats"[^>]*aria-current="page"/.test(homeNavMarkup)) fail('Chats must be the initially active native center tab');
const mainDrawerMarkup = composerJs.match(/<aside class="bbm-slidemenu"[\s\S]*?<\/aside>/)?.[0] || '';
if (/data-drawer-tab=/.test(mainDrawerMarkup)) fail('All five main navigation tabs must remain in the seven-slot bottom bar, not the drawer');
if (!/\.bbm-update-avatar\s*\{[^}]*width:\s*55px;[^}]*height:\s*55px/s.test(statusFeedCss) || !statusFeedCss.includes('margin-right: 10px; /* update_avatar_margin_right = 10dp */')) fail('Status feed avatar must use the native 55dp size and 10dp spacing');
if (!statusFeedCss.includes('font-size: 14px; /* update_title_text_size = 14sp */') || !statusFeedCss.includes('font-size: 12px; /* update_date_text_size = 12sp */')) fail('Status feed title/date text sizes must match APK 14sp/12sp');
if (!statusFeedCss.includes('drawable-mdpi/list_item_default_divider.9.png') || !statusFeedCss.includes('padding: 2px 10px 1px 0;')) fail('Status feed rows must use native divider and 10dp/1dp padding');
if (!statusFeedCss.includes('padding: 0 10px 8px;') || !statusFeedCss.includes('margin-top: 4px; /* native XML margin = 4dp */')) fail('Profile update history must retain native padding and text spacing');
if (!/\.bbm-tab-bar\s*\{[^}]*height:\s*62\.5px;[^}]*min-height:\s*62\.5px/s.test(bottomNavCss) || !bottomNavCss.includes('background: #000000;') || !/\.bbm-tab\s*\{[^}]*flex:\s*1 1 0;[^}]*height:\s*62\.5px/s.test(bottomNavCss) || !bottomNavCss.includes('font-size: 10px;') || !bottomNavCss.includes('color: #ffffff;') || !bottomNavCss.includes('bottom: 8px') || !bottomNavCss.includes('top: 12px')) fail('Seven-slot bottom tab bar must use native 62.5dp height, black background, equal slot sizing, white 10sp labels, and native icon/label offsets');
if (!/\.bbm-tab-invites\s+\.bbm-tab-icon-image\s*,\s*\.bbm-tab-updates\s+\.bbm-tab-icon-image\s*\{[^}]*width:\s*28\.5px;[^}]*height:\s*28\.5px/s.test(bottomNavCss)) fail('Invites and Updates tabs must use the original 28.5dp tab icon sizing');
if (!bottomNavCss.includes('#313131 0%, #252525 100%') || !bottomNavCss.includes('#3d3d3d 0%, #323232 100%') || !bottomNavCss.includes('background-size: 0.5px 4.5px, 100% 100%')) fail('Bottom tab selected/unselected gradients and native nine-patch line must match APK resources');
if (!bottomNavCss.includes('main_tab_bar_tab_pressed.png') || !bottomNavCss.includes('main_tab_bar_tab_pressed_left.png')) fail('Bottom tab controls must retain native pressed-state overlays');
const rightOverflowPressedAssets = [
  'assets/original-apk/res/drawable-xhdpi/actionbar_highlight.png',
  'assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_overflow_shadow.png'
];
for (const asset of rightOverflowPressedAssets) {
  if (!fs.existsSync(path.join(root, asset))) fail(`Right overflow pressed-state APK asset is missing: ${asset}`);
}
if (!/\.bbm-tab-overflow-right:active\s*\{[^}]*actionbar_highlight\.png[^}]*main_tab_bar_tab_overflow_shadow\.png[^}]*main_tab_bar_tab_overflow_shadow\.png/s.test(bottomNavCss) ||
    /\.bbm-tab-overflow-right:active\s*\{[^}]*outline:/s.test(bottomNavCss)) {
  fail('Right overflow pressed state must use the original APK shadow/highlight layers, not a CSS outline substitute');
}
if (!bottomNavCss.includes('width: 28.5px;') || !bottomNavCss.includes('height: 28.5px;') || !bottomNavCss.includes('width: 31.5px;') || !bottomNavCss.includes('height: 26px;')) fail('Bottom tab icon dimensions must match xhdpi APK drawables');
if (!composerJs.includes('id="menuBroadcast"') || !composerJs.includes('function broadcastDialog()')) fail('Broadcast must be accessible from the home Option menu');
if (!composerJs.includes("from('messages')") || !composerJs.includes("sender_id: userId, recipient_id: recipientId, body")) fail('Broadcast must send independent private messages without a new database schema');
if (!composerJs.includes('sentRecipients.has(id)')) fail('Broadcast retries must skip recipients whose message was already sent');
const nativeSecondaryMenuStart = composerJs.indexOf('<div class="bbm-conversation-menu"');
const nativeSecondaryMenuEnd = composerJs.indexOf('<nav class="bbm-tab-bar"', nativeSecondaryMenuStart);
const nativeSecondaryMenuMarkup = nativeSecondaryMenuStart >= 0 && nativeSecondaryMenuEnd > nativeSecondaryMenuStart
  ? composerJs.slice(nativeSecondaryMenuStart, nativeSecondaryMenuEnd)
  : '';
const nativeSecondaryMenuList = nativeSecondaryMenuMarkup.match(/<div class="bbm-conversation-menu-list">[\s\S]*?<\/div>/)?.[0] || '';
const nativeSecondaryMenuBottom = nativeSecondaryMenuMarkup.match(/<div class="bbm-conversation-menu-bottom" id="conversationMenuBottom">[\s\S]*?<\/div>/)?.[0] || '';
const nativeSecondaryMenuOrder = ['menuInviteMoreSecondaryAction', 'menuAttachAction', 'menuSendAction', 'sendPingAction', 'copyChatAction'];
if (nativeSecondaryMenuOrder.some((id, index) =>
  !nativeSecondaryMenuList.includes('id="' + id + '"') ||
  (index > 0 && nativeSecondaryMenuList.indexOf('id="' + id + '"') <= nativeSecondaryMenuList.indexOf('id="' + nativeSecondaryMenuOrder[index - 1] + '"')))) {
  fail('Native secondary slide-menu list must retain the five private-chat rows in APK order');
}
if (!nativeSecondaryMenuBottom.includes('id="menuEndChatSecondaryAction"') ||
    !nativeSecondaryMenuBottom.includes('Akhiri Obrolan') ||
    !composerJs.includes('endChatAction.hidden = isGroupConversation;') ||
    !composerJs.includes('bottomAction.hidden = isGroupConversation;')) {
  fail('Native End Chat must be a separate bottom action shown for private chats and hidden for group chats.');
}
for (const asset of ['invite_more.png', 'attach.png', 'ic_overflow_send.png', 'ic_overflow_ping.png', 'ic_overflow_copy_chat.png', 'ic_overflow_delete.png']) {
  if (!nativeSecondaryMenuMarkup.includes('assets/original-apk/res/drawable-xhdpi/' + asset)) {
    fail('Native secondary slide-menu must use the original APK drawable: ' + asset);
  }
}
if (!composerJs.includes('function syncConversationSecondaryMenuContext()') ||
    !composerJs.includes('const isGroupConversation = Boolean(activeGroupId);') ||
    !composerJs.includes('syncConversationSecondaryMenuContext();')) {
  fail('Secondary-menu End Chat bottom-action visibility must follow the native private-chat/group condition');
}
if (!composerJs.includes('Akhiri Obrolan belum diaktifkan; tidak ada percakapan yang dihapus.')) fail('Akhiri Obrolan must remain a visible, non-destructive placeholder until its behavior is explicitly implemented');
if (!attachmentCss.includes('.bbm-broadcast-recipients') || !attachmentCss.includes('.bbm-conversation-menu button img')) fail('Broadcast recipient picker and conversation action menu styles are missing');
if (!attachmentCss.includes('.bbm-conversation-menu button:active') || !attachmentCss.includes('#00a8df calc(100% - 1px)')) fail('Conversation secondary slide-menu pressed state must match the APK blue fill with 1dp bottom inset');
if (!attachmentCss.includes('.bbm-conversation-menu-list') ||
    !attachmentCss.includes('.bbm-conversation-menu-bottom') ||
    !attachmentCss.includes('flex: 0 0 57px') ||
    !attachmentCss.includes('border-top: 1px solid #282828') ||
    !attachmentCss.includes('.bbm-conversation-menu button[hidden]')) {
  fail('Native slide menu must keep its scrollable action list and separate fixed bottom End Chat row.');
}
if (!attachmentCss.includes('assets/original-apk/res/drawable-mdpi/divider_attach_list.png') || !attachmentCss.includes('height: 2px;') || !attachmentCss.includes('width: 37.5px') || attachmentCss.includes('data-attach-icon="ic_camera.png"')) fail('Attachment list must use the original 2dp APK divider and preserve xhdpi picture-icon density sizing');
if (!attachmentCss.includes('.bbm-footer-actionbar-item') ||
    !attachmentCss.includes('.bbm-footer-actionbar-divider') ||
    !attachmentCss.includes('.bbm-footer-actionbar-overflow-image') ||
    attachmentCss.includes('.bbm-conversation-overflow-menu') ||
    attachmentCss.includes('.bbm-footer-actionbar-tools')) {
  fail('Native FooterActionBar action items, divider, and overflow bitmap must be styled without non-native popup/Aksi controls.');
}
if (/bbm-menu-action-icon|bbm-ping-action-icon/.test(nativeSecondaryMenuMarkup)) {
  fail('Native secondary slide-menu rows must use original APK bitmap icons, not Unicode/glyph substitutes');
}
if (!composerJs.includes("document.getElementById('menuSendAction').addEventListener('click', () => {") || !composerJs.includes("if (activeChatId && !activeGroupId) void sendMsg();")) fail('Original Send menu row must invoke the private-message sender');
if (!composerJs.includes("Memulihkan sesi akun…") || composerJs.includes("  showLogin();\\n\\n  window.bbmSupabase.auth.onAuthStateChange") || !composerJs.includes("initialSessionResolved = true;")) fail('Startup must restore an existing session before rendering the login screen.');
if (!composerJs.includes("auth.signOut({ scope: 'local' })") || !composerJs.includes('id="drawerSignOut"') || !composerJs.includes("document.getElementById('menuSignOut').addEventListener")) fail('Logout must be accessible from both utility drawer and action overflow, and must end only the current device session.');
if (!composerJs.includes("rpc('get_my_bbm_pin')") || !composerJs.includes('id="copyProfilePin"') || !composerJs.includes('navigator.clipboard.writeText(ownPin)')) fail('Profile PIN must load from the approved RPC and expose its copy action');
if (!composerJs.includes(".from('status_posts')") || !composerJs.includes("expires_at')") || !composerJs.includes("body });")) fail('Status updates must use the existing expiring status_posts flow');
if (!composerJs.includes('Pesan obrolan yang sedang dimuat berhasil disalin.')) fail('Copy Chat must accurately describe that it copies the currently loaded messages only');
if (!composerJs.includes('function showConversationNotice(message)')) fail('Successful Copy Chat feedback must use a neutral status notice');
if (!composerJs.includes("from('blocks').select('blocked_id,created_at')") ||
    !composerJs.includes("from('blocks').delete()") ||
    !composerJs.includes("id=\"editBlockedContacts\"")) {
  fail('Settings must expose the existing per-user blocked-contact list and unblock action');
}
if (!composerJs.includes("from('reports').insert({ reporter_id: userId, reason })") ||
    !composerJs.includes("id=\"settingsReportProblem\"") ||
    !composerJs.includes("id=\"drawerReportProblem\"")) {
  fail('Problem reports must be submittable from Settings and the utility drawer using the existing reports table');
}


if (!composerJs.includes('function createAttachmentPreview(file, request)') ||
    !composerJs.includes('bbm-attachment-preview-progress') ||
    !composerJs.includes('bbm-attachment-preview-cancel')) {
  fail('Attachment preview must show file metadata, progress, and a cancel control before upload');
}
if (!composerJs.includes("xhr.upload.addEventListener('progress'") ||
    !composerJs.includes("xhr.addEventListener('abort'") ||
    !composerJs.includes('request.xhr.abort()')) {
  fail('Attachment upload must report real XHR progress and abort the in-flight transfer on cancel');
}
if (!composerJs.includes('file.size > 10 * 1024 * 1024') ||
    !composerJs.includes('if (activeAttachmentUpload)')) {
  fail('Attachment upload must enforce the 10 MB limit and prevent concurrent uploads');
}
if (!composerJs.includes("storage.from('chat-attachments').remove([path])") ||
    !composerJs.includes('if (activeAttachmentUpload === request) activeAttachmentUpload = null')) {
  fail('Failed attachment message inserts must clean up the uploaded object and release the upload lock');
}
if (!attachmentCss.includes('.bbm-attachment-preview-progress') ||
    !attachmentCss.includes('.bbm-attachment-preview-cancel') ||
    !attachmentCss.includes('.bbm-attachment-preview-name')) {
  fail('Attachment preview progress, filename, and cancel controls must have dedicated styles');
}


if (!composerJs.includes('contactLayoutSetting') || !composerJs.includes('bbmate-contact-layout')) fail('Contacts must expose the original persistent Grid/List layout preference');
if (!composerJs.includes("const settingsStorageKey = 'bbmate-app-settings'") ||
    !composerJs.includes('data-setting-toggle="notifications"') ||
    !composerJs.includes('data-setting-toggle="vibration"') ||
    !composerJs.includes('data-setting-toggle="actionBarWithKeyboard"') ||
    !composerJs.includes('Notification.requestPermission()') ||
    !composerJs.includes('doNotDisturbUntil') ||
    !composerJs.includes('notifyIncomingMessage(message)')) {
  fail('Settings must persist notification, vibration, ringtone, Do Not Disturb, and browser notification preferences');
}
if (!settingsCss.includes('.bbm-settings-switch-toggle:focus-visible') ||
    !settingsCss.includes('.bbm-settings-notification-permission')) {
  fail('Functional settings controls must expose visible keyboard focus and browser permission guidance');
}
if (!composerJs.includes('const dndActive = isDoNotDisturbActive();') ||
    !composerJs.includes("dnd.value = dndActive ? 'active' : '0';") ||
    !composerJs.includes("dndActive ? '' : 'disabled hidden'")) {
  fail('Do Not Disturb must not expose the inactive-status option as a selectable no-op.');
}
const cacheVersionMatch = worker.match(/const CACHE_NAME = 'bbmate-v(\d+)';/);
if (!cacheVersionMatch || Number(cacheVersionMatch[1]) < 84) fail('Service worker cache must be bumped to at least bbmate-v84 for the APK UI fidelity pass');
if (!app.includes('ic_item_message_r.png') || !app.includes('ic_item_message_delivered.png') || !app.includes('ic_item_message_sent.png')) {
  fail('Private chat message receipts must render original APK Sent/D/R bitmap assets');
}
for (const emptyAsset of ['no_chats_guy.png', 'no_contacts_guy.png', 'no_groups.png', 'no_invitations.png', 'no_blocked_guy.png', 'no_updates_image.png']) {
  if (!app.includes(emptyAsset)) fail('Missing APK empty-state illustration in bbm.js: ' + emptyAsset);
}
if (!settingsCss.includes('list_header_blue_divider.png') || !contactsCss.includes('list_header_blue_divider.png')) {
  fail('Settings and Contacts headers must use the original APK blue ListHeaderView divider');
}
if (!settingsCss.includes('assets/settings/spinner_bg_normal_clean.png') || !settingsCss.includes('assets/settings/button_bg_normal_clean.png') || !ownProfileCss.includes('assets/settings/button_bg_normal_clean.png')) {
  fail('Settings and Own Profile spinners/buttons must use the clean APK nine-patch assets');
}
if (!attachmentCss.includes('actionbar_drop_shadow.png')) {
  fail('FooterActionBar must include the original APK drop shadow drawable');
}
if (!contactsCss.includes('contact_search_cancel_mark.png') || !contactsCss.includes('list_item_default_divider.9.png')) {
  fail('Contacts screen must use original APK search clear mark and list item divider');
}
if (!worker.includes('./assets/ping/ic_item_message_ping.png') || !worker.includes('./assets/sounds/beep.ogg')) fail('Service worker must precache the original Ping drawable and beep.ogg audio');
for (const asset of ['assets/ping/ic_item_message_ping.png', 'assets/sounds/beep.ogg']) {
  if (!fs.existsSync(path.join(root, asset))) fail('Missing original Ping asset: ' + asset);
}
if (!app.includes('acceptedFriends.filter((friend) => latestByFriend.has(friend.id))') || !app.includes('bbm-chat-busy')) fail('Chats must show existing conversations only and render the original Busy indicator');
if (!/\.bbm-chat-avatar\s*\{[^}]*border-radius:\s*3px/s.test(chatListCss)) fail('Chat-list avatar must use the native 3dp corner radius');
if (!chatListCss.includes('.bbm-chat-row:active') || !chatListCss.includes('outline: 2px solid #00a8df;') || !chatListCss.includes('calc(100% - 1px)')) fail('Chat row pressed/activated states must match the decoded native selector.');
if (!chatListCss.includes('assets/original-apk/res/drawable-xhdpi/ic_busy_tiny.png') || !chatListCss.includes('.bbm-chat-row-top')) fail('Chat rows must use the original Busy drawable and top-aligned title/time layout');
if (!chatListCss.includes('drawable-mdpi/list_item_default_divider.9.png') || !chatListCss.includes('background-position: left bottom')) fail('Chat list rows must use the original APK list_item_default_divider drawable');
if (!/\.bbm-chat-avatar\s*\{[^}]*width:\s*55px;\s*height:\s*55px/s.test(chatListCss) || !chatListCss.includes('font-size: 19px') || !chatListCss.includes('font-size: 16px') || !chatListCss.includes('font-size: 12px') || !chatListCss.includes('width: 14px') || !chatListCss.includes('height: 14px')) fail('Chat list avatar, Busy indicator, title, subtitle, and date must match resolved APK dimensions/styles');
if (!contactsCss.includes('.bbm-contacts-items.is-grid') || !contactsCss.includes('.bbm-contacts-items.is-list') || !contactsCss.includes('.bbm-contact-list-item')) fail('Contacts must implement both original grid and list layouts');
if (!/\.bbm-contact-list-avatar\s*\{[^}]*width:\s*55px;[^}]*height:\s*55px/s.test(contactsCss) || !contactsCss.includes('font-size: 19px; /* fontSizeListItemTitle */') || !contactsCss.includes('font-size: 16px; /* fontSizeListItemSubTitle */') || !contactsCss.includes('margin-top: 10px; /* contact_list_busy_icon_margin_top */') || !contactsCss.includes('width: 14px;') || !contactsCss.includes('height: 14px;')) fail('Contacts list avatar, typography, and Busy indicator must match resolved APK resources');
if (!contactsCss.includes('padding: 0 10px 1px 0;') || !contactsCss.includes('gap: 2px; /* contacts_grid_spacing = 2dp */')) fail('Contacts row padding and GridView spacing must match APK dimensions');
if (!contactsCss.includes('height: 56px; /* contacts_search_area_height = 56sp */') || !contactsCss.includes('font-size: 18px; /* contacts_status_text_size = 18sp */') || !contactsCss.includes('font-size: 13px; /* contacts_name_text_size = 13sp */')) fail('Contacts search/header/name dimensions must match APK resources');
if ((contactsCss.match(/\.bbm-contact-grid-busy\s*\{[^}]*width:\s*14px/s) || []).length < 1 || contactsCss.includes('assets/contacts/ic_busy_tiny.png') || !contactsCss.includes('background: rgb(0 0 0 / 62.5%); /* contacts_contact_name_overlay = #A0000000 */')) fail('Contacts GridView must use native Busy geometry and contact-name overlay');
if (!/\.bbm-invite-avatar\s*\{[^}]*width:\s*55px;[^}]*height:\s*55px/s.test(inviteCss) || !inviteCss.includes('font-size: 19px; /* fontSizeListItemTitle */') || !inviteCss.includes('font-size: 16px; /* fontSizeListItemSubTitle */') || !inviteCss.includes('font-size: 12px; /* contact_list_date_text_size */')) fail('Invite row avatar, title, greeting, and date must match resolved APK dimensions');
if (!inviteCss.includes('padding: 0 10px 1px 0; /* contact_list_item_padding_right/bottom */') || !inviteCss.includes('drawable-mdpi/list_item_default_divider.9.png') || !inviteCss.includes('margin: 0 10px 0 0; /* invites_list_item_avatar_margin = 10dp */')) fail('Invite row spacing and divider must use original APK resources');
const drawerCss = read('slide-menu.css');
if (!drawerCss.includes('.bbm-slidemenu-item:active') || !drawerCss.includes('outline: 2px solid #00a8df;')) fail('Drawer pressed state must match the native slide-menu selector.');
if (!drawerCss.includes('height: 55px; /* slide_menu_item_height = 55dp */') || !drawerCss.includes('width: 55px; height: 55px; /* slide_menu_item_height = 55dp */') || !drawerCss.includes('width: 35px; height: 35px; /* slide_menu_icon_size = 35dp */') || !drawerCss.includes('font-size: 22px; /* style/SlideMenuTitle = 22sp */') || !drawerCss.includes('font-size: 14px; /* style/SlideMenuSubtitle = 14sp */')) fail('Drawer geometry and typography must match resolved APK resources');
if (!drawerCss.includes('background-size: 27.5px 26px;') || !drawerCss.includes('background-size: 31.5px 26px;') || !drawerCss.includes('background-size: 29.5px 25px;')) fail('Drawer icons must retain their APK xhdpi intrinsic dimensions');
if (!profileCss.includes('font-size: 16px; /* style/InvitePinLabel = 16sp')) fail('Invite-by-PIN label must use the native 16sp style size');
if (!profileCss.includes('margin: 7px 5px; /* profile_actionbar_name_margin_top/bottom = 7dp') || !profileCss.includes('padding: 10px; /* own_profile_status_list_item_padding = 10dp') || !profileCss.includes('padding: 10px; /* changestatus_busy_padding = 10dp') || !profileCss.includes('margin-left: 15px; /* changestatus_status_margin_left = 15dp')) fail('Own-profile layout spacing must use native dp values without halving');
if (!contactProfileCss.includes('padding: 7px 10px; /* native profile details padding: 7dp vertical / 10dp horizontal.') || !contactProfileCss.includes('height: 1px; /* profile_divider_height = 1dp. */')) fail('Contact profile details padding and divider must use native dp values without halving');
if (!app.includes('list.hidden = false;') || !app.includes('conversation.hidden = true;')) fail('Contact profile must reveal its content after leaving the conversation.');
if (!app.includes("const mood = String(friend.status_text || '').trim() || 'Tidak Ada Pesan Status';")) fail('Contact profile mood must use the personal message without duplication.');
if (!app.includes("const availability = friend.presence === 'Busy' ? 'Sibuk' : 'Tersedia';")) fail('Contact profile availability must be separate from the personal message.');
if (!app.includes('bbm-actionbar-own-profile') ||
    !app.includes('ownProfileActionAvatar') ||
    !app.includes('saveDisplayName') ||
    app.includes('id="ownProfileAvatar"') ||
    app.includes('id="profileCurrentStatus"')) {
  fail('Own profile must use the native ActionBar avatar/name editor and avoid duplicate non-native body header rows');
}
if (!app.includes('activeProfileBackAction = closeProfile') ||
    !app.includes("footer.classList.add('is-profile-activity')") ||
    !app.includes("activeProfileBackAction = () => {") ||
    !app.includes("id=\"settingsReportProblem\"")) {
  fail('Own/contact profiles and Settings must use the native generic Back/overflow footer for navigation');
}
if (!index.includes('href="contact-profile.css"') || !/function openContactProfile\(friendId(?:,\s*options\s*=\s*\{\})?\)/.test(app) || !app.includes("id=\"openContactProfile\"") || !app.includes("id=\"contactDetailTab\"") || !app.includes("id=\"contactUpdatesTab\"") || !app.includes("if (returnToConversation) window.history.back();")) fail('Contact profile must use the native ActionBar header, Detail/Updates tabs, and restore the previous conversation through history');
if (!contactProfileCss.includes('.bbm-contact-profile-header') || !contactProfileCss.includes('width: 55px;') || !contactProfileCss.includes('height: 55px;')) fail('Contact profile screen must render the native-sized 55dp avatar header');

for (const asset of ['ic_mainmenu_chats.png', 'ic_mainmenu_contacts.png', 'ic_mainmenu_groups.png', 'ic_mainmenu_invite.png', 'ic_mainmenu_updates.png']) {
  if (!drawerCss.includes('assets/original-apk/res/drawable-xhdpi/' + asset)) fail('Drawer must use original APK menu icon: ' + asset);
}
if (/service_role|sb_secret_/i.test(read('config.js'))) fail('A secret/service_role key must never be stored in frontend config');

const headers = read('_headers');
for (const required of ['Content-Security-Policy:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'X-Frame-Options: DENY']) {
  if (!headers.includes(required)) fail(`Missing deployment security header: ${required}`);
}
if (!headers.includes('Permissions-Policy: camera=(), microphone=(self), geolocation=()')) {
  fail('Permissions-Policy must keep camera and geolocation disabled while allowing same-origin microphone access for Voice Note.');
}

if (!headers.includes('media-src \'self\' blob: https://ixvemxtjztenhvswmwsz.supabase.co')) {
  fail('Content-Security-Policy must permit local preview audio and signed Supabase attachment playback.');
}
if (!app.includes('function createVerifiedBadge(isVerified)') || !app.includes('is_verified') || !app.includes('bbm-verified-badge') || !profileCss.includes('.bbm-verified-badge')) fail('Verified badge must be driven by profiles.is_verified and styled consistently');
if (!process.exitCode) console.log('BBM Nostalgia checks passed: migrations 0001-0025, SQL bundles, app links, service worker, original seven-slot tab bitmaps, two-item text-only conversation overflow, separate Attach/Send/Ping/Copy Chat actions, native Camera/Gallery rows and browser Voice Note recorder, blocked-contact management, problem reports, original Attachment assets, upload preview/cancel, manifest, and security headers.');
