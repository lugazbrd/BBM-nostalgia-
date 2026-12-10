import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const fail = (message) => { console.error('FAIL:', message); process.exitCode = 1; };
const migrations = [
  '0001_initial_schema.sql',
  '0002_owner_verified_badge.sql',
  '0003_security_and_friend_lookup.sql',
  '0004_groups_and_status.sql',
  '0005_private_attachments.sql',
  '0006_read_receipts.sql',
  '0007_group_invites.sql',
  '0008_message_edit_retract.sql',
  '0009_message_reactions.sql',
  '0010_group_message_membership_fix.sql',
  '0011_profile_and_message_privacy.sql',
  '0012_group_member_role_compat.sql',
  '0013_private_pin_lookup.sql',
  '0014_status_contact_privacy.sql',
  '0015_private_profile_email.sql',
  '0016_attachment_message_access.sql',
  '0017_friend_lookup_by_email_or_pin.sql',
  '0018_profile_avatars.sql',
  '0019_security_hardening.sql',
  '0020_profile_status_text_permissions.sql',
  '0021_delivered_and_realtime.sql',
  '0022_group_chat_foreign_keys.sql'
];

const bundle = read('supabase/BBMate_ALL_IN_ONE.sql');
const normalizeSql = (value) => value
  .split(String.fromCharCode(10))
  .map(line => line.trim())
  .filter(line => line.length > 0)
  .join(String.fromCharCode(10));
const normalizedBundle = normalizeSql(bundle);
for (const file of migrations) {
  const source = read('supabase/migrations/' + file);
  const body = source
    .split('\n')
    .filter(line => !/^\s*(?:begin|commit);\s*$/i.test(line))
    .join('\n')
    .trim();
  if (!normalizedBundle.includes(normalizeSql(body))) fail('SQL bundle is out of sync with ' + file);
}
if ((bundle.match(/^begin;$/gmi) || []).length !== 1) fail('SQL bundle must contain exactly one BEGIN;');
if ((bundle.match(/^commit;$/gmi) || []).length !== 1) fail('SQL bundle must contain exactly one COMMIT;');

const migrationBody = (file) => {
  const lines = read('supabase/migrations/' + file).split('\n');
  const outerBegin = lines.findIndex(line => /^\s*begin;\s*$/i.test(line));
  if (outerBegin >= 0) lines.splice(outerBegin, 1);
  const outerCommit = lines.findLastIndex(line => /^\s*commit;\s*$/i.test(line));
  if (outerCommit >= 0) lines.splice(outerCommit, 1);
  return lines.join('\n').trim();
};

const upgrade = read('supabase/NEXT_0009_TO_0011.sql');
for (const file of migrations.slice(8, 11)) {
  if (!normalizeSql(upgrade).includes(normalizeSql(migrationBody(file)))) {
    fail('Next-upgrade script is missing or out of sync with ' + file);
  }
}
if ((upgrade.match(/^begin;$/gmi) || []).length !== 1) fail('Next-upgrade script must contain exactly one BEGIN;');
if ((upgrade.match(/^commit;$/gmi) || []).length !== 1) fail('Next-upgrade script must contain exactly one COMMIT;');

const next0012 = read('supabase/NEXT_0012.sql');
if (!normalizeSql(next0012).includes(normalizeSql(migrationBody('0012_group_member_role_compat.sql')))) {
  fail('NEXT_0012.sql is missing or out of sync with migration 0012');
}
if ((next0012.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0012.sql must contain exactly one BEGIN;');
if ((next0012.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0012.sql must contain exactly one COMMIT;')

const next0013 = read('supabase/NEXT_0013.sql');
if (!normalizeSql(next0013).includes(normalizeSql(migrationBody('0013_private_pin_lookup.sql')))) {
  fail('NEXT_0013.sql is missing or out of sync with migration 0013');
}
if ((next0013.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0013.sql must contain exactly one BEGIN;');
if ((next0013.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0013.sql must contain exactly one COMMIT;')

const next0014 = read('supabase/NEXT_0014.sql');
if (!normalizeSql(next0014).includes(normalizeSql(migrationBody('0014_status_contact_privacy.sql')))) {
  fail('NEXT_0014.sql is missing or out of sync with migration 0014');
}
if ((next0014.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0014.sql must contain exactly one BEGIN;');
if ((next0014.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0014.sql must contain exactly one COMMIT;');

const next0015 = read('supabase/NEXT_0015.sql');
if (!normalizeSql(next0015).includes(normalizeSql(migrationBody('0015_private_profile_email.sql')))) {
  fail('NEXT_0015.sql is missing or out of sync with migration 0015');
}
if ((next0015.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0015.sql must contain exactly one BEGIN;');
if ((next0015.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0015.sql must contain exactly one COMMIT;');


const next0016 = read('supabase/NEXT_0016.sql');
if (!normalizeSql(next0016).includes(normalizeSql(migrationBody('0016_attachment_message_access.sql')))) {
  fail('NEXT_0016.sql is missing or out of sync with migration 0016');
}
if ((next0016.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0016.sql must contain exactly one BEGIN;');
if ((next0016.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0016.sql must contain exactly one COMMIT;');


const next0017 = read('supabase/NEXT_0017.sql');
if (!normalizeSql(next0017).includes(normalizeSql(migrationBody('0017_friend_lookup_by_email_or_pin.sql')))) {
  fail('NEXT_0017.sql is missing or out of sync with migration 0017');
}
if ((next0017.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0017.sql must contain exactly one BEGIN;');
if ((next0017.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0017.sql must contain exactly one COMMIT;');

const next0018 = read('supabase/NEXT_0018.sql');
if (!normalizeSql(next0018).includes(normalizeSql(migrationBody('0018_profile_avatars.sql')))) {
  fail('NEXT_0018.sql is missing or out of sync with migration 0018');
}
if ((next0018.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0018.sql must contain exactly one BEGIN;');
if ((next0018.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0018.sql must contain exactly one COMMIT;');

const next0021 = read('supabase/NEXT_0021.sql');
if (!normalizeSql(next0021).includes(normalizeSql(migrationBody('0021_delivered_and_realtime.sql')))) {
  fail('NEXT_0021.sql is missing or out of sync with migration 0021');
}
if ((next0021.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0021.sql must contain exactly one BEGIN;');
if ((next0021.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0021.sql must contain exactly one COMMIT;');

const next0022 = read('supabase/NEXT_0022.sql');
if (!normalizeSql(next0022).includes(normalizeSql(migrationBody('0022_group_chat_foreign_keys.sql')))) {
  fail('NEXT_0022.sql is missing or out of sync with migration 0022');
}
if ((next0022.match(/^begin;$/gmi) || []).length !== 1) fail('NEXT_0022.sql must contain exactly one BEGIN;');
if ((next0022.match(/^commit;$/gmi) || []).length !== 1) fail('NEXT_0022.sql must contain exactly one COMMIT;');

const appSource = read('app.js');
if (!appSource.includes('Ruang nostalgia BBM independen · Buat seru-seruan')) {
  fail('Menu copy must describe BBMate as a playful nostalgia project, not a serious messenger service');
}
const projectReadme = read('README.md');
if (!projectReadme.includes('not to compete with WhatsApp') || !projectReadme.includes('not enterprise scale')) {
  fail('README must preserve the nostalgia-first, casual-use project scope');
}
for (const required of [
  "document.querySelectorAll('[data-tab]').forEach",
  "$('menuBtn').onclick=showMenu",
  "$('profileBtn').onclick=editProfile",
  "$('filter').oninput=renderPeople",
  "$('sendBtn').onclick=sendMsg"
]) {
  if (!appSource.includes(required)) fail('Missing core UI event binding: ' + required);
}

for (const required of [
  "d.classList.toggle('ping-message',m.body==='📣 PING!')",
  "Belum ada update dari kontakmu.",
  "function loadOlderMessages",
  "function playPingSound(){return playBbmSound('ping')}",
  "function playNotificationSound(){return playBbmSound('notification')}",
  "function playMessageSound(){return playBbmSound('message')}",
  "function unlockAudio(){",
  "const BBM_SOUND_PATTERNS={",
  "async function playBbmSound(kind){",
  "document.addEventListener('pointerdown',()=>{unlockAudio()}",
  "if(tab==='contacts')showContactProfile(friend)",
  "const blockedResult=await sb.from('blocks').select('blocked_id').eq('blocker_id',me.id);",\n  "function showBlockedContacts()",\n  "await sb.from('blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id)",
  "data-profile-view",
  "function showContactProfile(friend)",
  "const profileButton=f.status==='accepted'&&(tab==='chats'||tab==='contacts')",
  "$('profileHead').onclick=()=>{const contact=friends.find(item=>item.id===id);if(contact)showContactProfile(contact)}",
  "const BBM_SOUND_SLOT={ping:'pingSound',notification:'notificationSound',message:'messageSound'}",
  "if(tab==='contacts')showContactProfile(friend)",
  "async function playBbmSound(kind){",
  "BBM_ORIGINAL_TEXT_EMOTICONS=entries.flatMap",
  "await bbmEmoticonMapReady",
  "await bbmFlagMapReady",
  "BBM_ORIGINAL_FLAG_TOKENS=entries.flatMap",
  "function bbmFlagEmoji(code)",
  "bbmflag:"
]) {
  if (!appSource.includes(required)) fail('Missing BBMate regression guard: ' + required);
}
if (!read('style.css').includes('.contact-profile .profile-large-avatar img{width:100%;height:100%;object-fit:cover}')) fail('Contact profile avatar layout is missing');
if (!read('style.css').includes('white-space:nowrap;overflow-wrap:normal')) {
  fail('Message timestamps must stay on one line');
}

const html = read('index.html');
const supabaseAt = html.indexOf('supabase-js');
const configAt = html.indexOf('config.js');
const appAt = html.indexOf('app.js');
if (!(supabaseAt >= 0 && configAt > supabaseAt && appAt > configAt)) {
  fail('index.html script order must be Supabase SDK, config.js, then app.js');
}

for (const file of [
  'index.html', 'style.css', 'ui-modes.css', 'skin-nostalgia.css', 'skin-android-2013.css', 'app.js', 'config.js',
  'manifest.webmanifest', 'sw.js', '_headers', 'icons/bbmate.svg'
]) {
  if (!fs.existsSync(path.join(root, file))) fail('Missing required asset: ' + file);
}

const bbm2013Required = [
  'assets/bbm/android2013/res/drawable-mdpi-v4/actionbar_background.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_chats.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_contacts.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_groups.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_actionoverflow_centered.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/default_avatar.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_navigationbar_help.png',
  'assets/bbm/android2013/res/drawable-mdpi-v4/ic_navigationbar_settings.png',
  'assets/bbm/android2013/res/drawable/emoticon_0x01.png',
  'assets/bbm/android2013/res/raw/notification_bbm.wav',
  'assets/bbm/android2013/res/raw/beep.ogg',
  'assets-reserve/bbm-2013/res/layout/activity_main.xml',
  'assets-reserve/bbm-2013/res/layout/view_main_tab_bar.xml'
];
for (const file of bbm2013Required) {
  if (!fs.existsSync(path.join(root, file))) fail('Missing original BBM 1.0.0.72 source/port resource: ' + file);
}
if (!read('index.html').includes('skin-android-2013.css')) fail('2013 source-based skin must be loaded after the legacy skins');
if (!read('skin-android-2013.css').includes('62.5px')) fail('2013 native bottom tab-bar height must remain mapped from 62.5dip');
if (!appSource.includes('id="leftMenuBtn"') || !appSource.includes('id="rightOverflowBtn"') || !appSource.includes('BBM2013_EMOTICONS') || !appSource.includes('data-nav-help') || !appSource.includes('data-overflow-new-chat')) {
  fail('2013 bottom navigation and original emoticon mapping must remain wired');
}
if (!read('.assetsignore').includes('!assets/bbm/**')) fail('Versioned BBM web assets must be included in static asset deployment');
if (!read('.assetsignore').includes('/assets-reserve/')) fail('Reserved source APK resources must stay excluded from static deployment');

const serviceWorker = read('sw.js');
const cacheVersion = serviceWorker.match(/const C='bbmate-v(\d+)';/);
if (!cacheVersion || Number(cacheVersion[1]) < 32) fail('Service worker cache version must be at least bbmate-v32 after the current UI asset changes');

const uiModes = read('ui-modes.css');
if (!uiModes.includes('html[data-bbm-ui="original"] .workspace.chat-open .sidebar') && !uiModes.includes('html[data-bbm-ui="original"] .workspace.chat-open .chat-panel')) {
  fail('BBM Original handheld navigation styles are missing');
}

const appHtml = read('index.html') + appSource;
if (appHtml.includes('upload.wikimedia.org/wikipedia/commons/4/46/Blackberry-Messenger-Logo.png')) {
  fail('BBMate logo must be served locally, not loaded from an external Wikimedia URL');
}
if (!read('index.html').includes('./icons/bbmate.svg') || !appSource.includes('./icons/bbmate.svg')) {
  fail('Local BBMate logo asset must be used by both boot and authentication screens');
}
const freshAssets = (serviceWorker.match(/const FRESH=\[([^\]]+)\]/) || [,''])[1];
if (!freshAssets.includes("'./ui-modes.css'") || !freshAssets.includes("'./skin-nostalgia.css'") || !freshAssets.includes("'./skin-android-2013.css'")) {
  fail('Service worker must precache and refresh ui-modes.css and skin-nostalgia.css');
}

const headers = read('_headers');
for (const required of ['Content-Security-Policy:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'X-Frame-Options: DENY']) {
  if (!headers.includes(required)) fail('Missing deployment security header: ' + required);
}
if (!process.exitCode) console.log('BBMate checks passed: assets, script order, deployment headers, SQL transaction, and migrations 0001-0022 bundle parity and upgrade-script parity.');
