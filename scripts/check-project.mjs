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
const composerJs = read('bbm.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const bundle = normalizeSql(read('supabase/BBMate_ALL_IN_ONE.sql'));

const migrationDir = path.join(root, 'supabase/migrations');
const migrationFiles = fs.readdirSync(migrationDir)
  .filter((file) => /^\d{4}_.+\.sql$/.test(file))
  .sort();
if (migrationFiles.length !== 24) fail(`Expected 24 numbered migrations, found ${migrationFiles.length}`);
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
for (const match of index.matchAll(/<script\s+src="([^"]+)"/g)) {
  if (!match[1].startsWith('http') && !fs.existsSync(path.join(root, match[1]))) {
    fail(`Missing script referenced by index.html: ${match[1]}`);
  }
}
for (const file of ['index.html', 'bbm.js', 'config.js', 'sw.js', 'manifest.webmanifest',
  'README.md', 'ROADMAP.md', 'DEPLOY.md', '_headers']) {
  if (!fs.existsSync(path.join(root, file))) fail(`Missing required project file: ${file}`);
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
const cacheVersion = worker.match(/const CACHE_NAME = 'bbmate-v(\d+)';/);
if (!cacheVersion || Number(cacheVersion[1]) < 33) fail('Service worker cache version must be bumped to v17 or later');
if (!app.includes("navigator.serviceWorker.register('./sw.js')")) fail('Service worker registration is missing');
if (!app.includes("message_type: 'ping'") || !app.includes("message.message_type === 'ping'")) fail('Ping must be persisted and rendered as a distinct message type');
if (!app.includes("assets/ping/ic_item_message_ping.png") || !app.includes("assets/sounds/beep.ogg")) fail('Ping must use extracted APK drawable and original beep audio');
for (const statusIcon of ['ic_item_message_sent.png', 'ic_item_message_delivered.png', 'ic_item_message_r.png']) {
  if (!fs.existsSync(path.join(root, 'assets/original-apk/res/drawable-xhdpi', statusIcon))) fail(`Missing original BBM message-state drawable: ${statusIcon}`);
}
if (!read('chat-bubble.css').includes('width: 40px') || !read('chat-bubble.css').includes('height: 40px')) fail('Conversation avatar must use the APK 40dp dimension');
if (!app.includes("ic_item_message_delivered.png") || !app.includes("ic_item_message_r.png") || !app.includes("ic_item_message_sent.png")) fail('Outgoing message states must use the original APK sent, delivered, and read drawables');
if (!app.includes('renderMessageTimestamp(timestamp, message, outgoing)')) fail('Outgoing message timestamps must render the original BBM status icons');
if (!app.includes("rpc('mark_message_delivered'") || !app.includes("rpc('mark_message_read'")) fail('Incoming messages must update delivered/read state when received and opened');
if (!app.includes("function subscribeInbox(userId)") || !app.includes("event: 'INSERT'") || !app.includes("message.message_type !== 'ping'")) fail('Inbox Ping alerts must be limited to new incoming Ping events');
if (!app.includes('Belum ada grup.') || !app.includes('Belum ada pembaruan aktif.')) {
  fail('Empty states for Groups and Updates are missing');
}
if (!app.includes(".range(0, privatePageSize - 1)")) fail('Initial private chat history must be paged');
if (manifest.theme_color !== '#087fae') fail('Manifest theme_color does not match the active app theme');
if (!/\[hidden\]\s*\{[^}]*display:\s*none\s*!important/s.test(shellCss)) fail('Native hidden state must override component display rules');
if (!/\.bbm-contacts-items\.is-grid\s*\{[^}]*background:\s*transparent/s.test(contactsCss)) fail('Original contact grid must keep its transparent GridView background');
if (composerJs.includes('id="conversationAttach"') || composerJs.includes('assets/inputbar/attach.png') || composerJs.includes('>📎</button>')) fail('Native BBM composer must not contain an inline attachment button; attachments open in a separate activity');
if (!composerJs.includes('openAttachmentActivity') || !composerJs.includes('assets/attach/')) fail('Attachment menu must open the separate APK-style attachment activity using extracted APK drawables');
const inputCss = read('input-bar.css');
const bubbleCss = read('chat-bubble.css');
if (!inputCss.includes('assets/inputbar/edit_background_enabled.png') || !inputCss.includes('padding: 8px 5px 8px 8px')) fail('Composer must use extracted BB10Edit background and APK input-bar dimensions');
if (!bubbleCss.includes('background: #dbdbdb')) fail('Conversation pane must use APK conversation_pane_background color');
if (!composerJs.includes('id="conversationFooter"') || !composerJs.includes('id="conversationMore"')) fail('Conversation must use the original footer action bar overflow for attachment navigation');
for (const icon of ['ic_camera.png', 'ic_attach_contacts.png', 'ic_attach_file.png', 'ic_attach_location.png', 'ic_attach_picture.png', 'ic_attach_voicenote.png']) {
  if (!composerJs.includes(icon)) fail(`Attachment activity is missing the extracted APK drawable: ${icon}`);
}
const composerMarkup = composerJs.match(/<div class="bbm-input-bar" id="composer" hidden>([\s\S]*?)<div class="bbm-footer-actionbar"/)?.[1] || '';
if (!composerMarkup || composerMarkup.includes('id="sendBtn"') || composerMarkup.includes('>➤</button>')) fail('Native composer must not contain a separate send button; the original Send action belongs in the footer bar');
if (!composerJs.includes('id="sendBtn"') || !composerJs.includes('id="inviteMoreAction"') || !composerJs.includes('id="openAttachmentActivity"')) fail('Original conversation footer actions are incomplete');
if (!composerJs.includes('contactLayoutSetting') || !composerJs.includes('bbmate-contact-layout')) fail('Contacts must expose the original persistent Grid/List layout preference');
if (!app.includes('acceptedFriends.filter((friend) => latestByFriend.has(friend.id))') || !app.includes('bbm-chat-busy')) fail('Chats must show existing conversations only and render the original Busy indicator');
if (!chatListCss.includes('assets/original-apk/res/drawable-xhdpi/ic_busy_tiny.png') || !chatListCss.includes('.bbm-chat-row-top')) fail('Chat rows must use the original Busy drawable and top-aligned title/time layout');
if (!contactsCss.includes('.bbm-contacts-items.is-grid') || !contactsCss.includes('.bbm-contacts-items.is-list') || !contactsCss.includes('.bbm-contact-list-item')) fail('Contacts must implement both original grid and list layouts');
if (/service_role|sb_secret_/i.test(read('config.js'))) fail('A secret/service_role key must never be stored in frontend config');

const headers = read('_headers');
for (const required of ['Content-Security-Policy:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'X-Frame-Options: DENY']) {
  if (!headers.includes(required)) fail(`Missing deployment security header: ${required}`);
}
if (!process.exitCode) console.log('BBM Nostalgia checks passed: migrations 0001-0024, SQL bundles, app links, service worker, APK attachment activity and Ping, manifest, and security headers.');
