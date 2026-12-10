import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const fail = (message) => {
  console.error('FAIL:', message);
  process.exitCode = 1;
};
const manifestPath = path.join(root, 'assets/bbm/manifest.json');
if (!fs.existsSync(manifestPath)) {
  fail('Missing assets/bbm/manifest.json');
  process.exit(1);
}
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
} catch (error) {
  fail('Invalid assets/bbm/manifest.json: ' + error.message);
  process.exit(1);
}
const slots = manifest.slots || manifest;
const assetIgnore = fs.readFileSync(path.join(root, '.assetsignore'), 'utf8');
for (const soundPath of [
  '!/assets-reserve/bbm-all/res/raw/high_priority.wav',
  '!/assets-reserve/bbm-all/res/raw/beep.ogg'
]) {
  if (!assetIgnore.includes(soundPath)) fail('Original BBM sound must be explicitly included in deployment assets: ' + soundPath);
}
const android2013Slots = ['logo','chats','contacts','groups','updates','invites','ping','pingMessage','send','attach','emoji','avatar','receiptSent','receiptDelivered','receiptRead','availability','pingSound','notificationSound','messageSound'];
if (!String(manifest.source || '').includes('1.0.0.72')) fail('The BBM Android 1.0.0.72 resource source is not declared.');
for (const slot of android2013Slots) {
  const file = slots[slot];
  if (typeof file !== 'string' || !file.startsWith('android2013/')) {
    fail('BBM Android 1.0.0.72 source mapping is missing for slot: ' + slot);
  }
}
const privateSourceArchive = path.join(root, 'assets-reserve/bbm-2013');
if (!fs.existsSync(privateSourceArchive)) fail('Missing private decoded BBM 1.0.0.72 source archive.');
if (!assetIgnore.includes('/assets-reserve/bbm-2013/')) fail('The decoded BBM 1.0.0.72 source archive must be excluded from public deployment assets.');
const required = ['logo', 'chats', 'contacts', 'groups', 'updates', 'invites', 'ping', 'send', 'attach', 'emoji', 'avatar', 'emoticon', 'pingSound', 'notificationSound', 'messageSound'];
for (const slot of required) {
  if (!Object.prototype.hasOwnProperty.call(slots, slot)) fail('Required asset slot is missing: ' + slot);
}
if (!fs.readFileSync(path.join(root, 'app.js'), 'utf8').includes('async function playBbmSound(kind)')) {
  fail('BBMate mobile audio playback with Web Audio fallback is missing.');
}
let checked = 0;
for (const [slot, file] of Object.entries(slots)) {
  if (file === null) continue;
  if (typeof file !== 'string' || !file.trim()) {
    fail('Asset slot must be a relative path or null: ' + slot);
    continue;
  }
  let full;
  if (file.startsWith('../assets-reserve/')) {
    const relative = file.slice('../assets-reserve/'.length);
    if (!relative || relative.split(/[\\/]/).includes('..')) {
      fail('Unsafe reserved asset path in slot ' + slot + ': ' + file);
      continue;
    }
    full = path.join(root, 'assets-reserve', relative);
  } else {
    if (path.isAbsolute(file) || file.split(/[\\/]/).includes('..')) {
      fail('Unsafe asset path in slot ' + slot + ': ' + file);
      continue;
    }
    full = path.join(root, 'assets/bbm', file);
  }
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    fail('Asset file not found for slot ' + slot + ': ' + file);
    continue;
  }
  checked++;
}
if (!process.exitCode) console.log('BBMate asset checks passed: ' + checked + ' mapped assets including original BBM audio and mobile fallback.');
