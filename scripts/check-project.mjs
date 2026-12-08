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
  '0012_group_member_role_compat.sql'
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

const upgrade = read('supabase/NEXT_0009_TO_0011.sql');
for (const file of migrations.slice(8, 11)) {
  const source = read('supabase/migrations/' + file);
  const body = source
    .split('\n')
    .filter(line => !/^\s*(?:begin|commit);\s*$/i.test(line))
    .join('\n')
    .trim();
  if (!normalizeSql(upgrade).includes(normalizeSql(body))) fail('Next-upgrade script is missing or out of sync with ' + file);
}
if ((upgrade.match(/^begin;$/gmi) || []).length !== 1) fail('Next-upgrade script must contain exactly one BEGIN;');
if ((upgrade.match(/^commit;$/gmi) || []).length !== 1) fail('Next-upgrade script must contain exactly one COMMIT;');

const html = read('index.html');
const supabaseAt = html.indexOf('supabase-js');
const configAt = html.indexOf('config.js');
const appAt = html.indexOf('app.js');
if (!(supabaseAt >= 0 && configAt > supabaseAt && appAt > configAt)) {
  fail('index.html script order must be Supabase SDK, config.js, then app.js');
}

for (const file of [
  'index.html', 'style.css', 'app.js', 'config.js',
  'manifest.webmanifest', 'sw.js', 'icons/bbmate.svg'
]) {
  if (!fs.existsSync(path.join(root, file))) fail('Missing required asset: ' + file);
}

if (!process.exitCode) console.log('BBMate checks passed: assets, script order, SQL transaction, and migrations 0001-0011 bundle parity.');
