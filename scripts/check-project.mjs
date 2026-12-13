import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const required = [
  'index.html',
  'chats.html',
  'chats.js',
  'chats.css',
  'app.js',
  'style.css',
  'config.js',
  'bbm-nostalgia-ui-v20-source.zip',
  'supabase/migrations/0001_initial_schema.sql',
  'supabase/migrations/0021_delivered_and_realtime.sql'
];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) {
    console.error('Missing required file:', file);
    process.exitCode = 1;
  }
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!html.includes('BBM Nostalgia') || html.includes('BBMate')) {
  console.error('Branding check failed in index.html');
  process.exitCode = 1;
}
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const chats = fs.readFileSync(path.join(root, 'chats.js'), 'utf8');
if (!chats.includes("from('profiles')") || !chats.includes("from('friendships')") || !chats.includes("from('messages')")) {
  console.error('Chats must read real Supabase profiles, friendships, and messages');
  process.exitCode = 1;
}
if (!chats.includes("postgres_changes")) {
  console.error('Chats Realtime subscriptions are missing');
  process.exitCode = 1;
}
if (!app.includes("./chats.html")) {
  console.error('Login must redirect authenticated users to Chats');
  process.exitCode = 1;
}
if (app.includes('bbmate-remember-session')) {
  console.error('Legacy session key is still present');
  process.exitCode = 1;
}
if (!app.includes('bbm-nostalgia-remember-session')) {
  console.error('New BBM Nostalgia session key is missing');
  process.exitCode = 1;
}
const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).filter(name => /^\d{4}_.*\.sql$/.test(name));
if (migrations.length < 21) {
  console.error('Expected migrations 0001–0021 to remain present');
  process.exitCode = 1;
}
if (process.exitCode) process.exit(process.exitCode);
console.log('BBM Nostalgia source checks passed.');
