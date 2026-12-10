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
const required = ['logo', 'chats', 'contacts', 'groups', 'updates', 'invites', 'ping', 'send', 'attach', 'emoji', 'avatar', 'pingSound', 'emoticon'];
for (const slot of required) {
  if (!Object.prototype.hasOwnProperty.call(slots, slot)) fail('Required asset slot is missing: ' + slot);
}
if (slots.pingSound === null || slots.messageSound === null || slots.emoticon === null) fail('Bundled notification audio, message audio and emoticon assets must be mapped in the manifest.');
let checked = 0;
for (const [slot, file] of Object.entries(slots)) {
  if (file === null) continue;
  if (typeof file !== 'string' || !file.trim()) {
    fail('Asset slot must be a relative path or null: ' + slot);
    continue;
  }
  if (path.isAbsolute(file) || file.split(/[\\/]/).includes('..')) {
    fail('Unsafe asset path in slot ' + slot + ': ' + file);
    continue;
  }
  const full = path.join(root, 'assets/bbm', file);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    fail('Asset file not found for slot ' + slot + ': ' + file);
    continue;
  }
  checked++;
}
if (!process.exitCode) console.log('BBMate asset checks passed: ' + checked + ' original BBMate vector assets; emoticons and sound are generated locally.');
