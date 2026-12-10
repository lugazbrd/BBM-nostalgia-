import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicMode = process.argv.includes('--public');
const fail = (m) => { console.error('FAIL:', m); process.exitCode = 1; };
const manifestPath = path.join(root, 'assets/bbm/manifest.json');
if (!fs.existsSync(manifestPath)) { fail('assets/bbm/manifest.json missing'); process.exit(); }
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const slots = manifest.slots ?? {};
for (const [slot, relative] of Object.entries(slots)) {
  if (typeof relative !== 'string' || !relative.trim()) {
    fail('Invalid active asset path for slot ' + slot);
    continue;
  }
  let p;
  if (relative.startsWith('../assets-reserve/')) {
    const reserved = relative.slice('../assets-reserve/'.length);
    if (!reserved || reserved.split(/[\\/]/).includes('..')) {
      fail('Unsafe reserved asset path for slot ' + slot + ': ' + relative);
      continue;
    }
    p = path.join(root, 'assets-reserve', reserved);
  } else {
    if (path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..')) {
      fail('Unsafe active asset path for slot ' + slot + ': ' + relative);
      continue;
    }
    p = path.join(root, 'assets/bbm', relative);
  }
  if (!fs.existsSync(p) || !fs.statSync(p).isFile()) fail('Missing active asset for slot ' + slot + ': ' + relative);
}
const ignore = fs.existsSync(path.join(root, '.assetsignore'))
  ? fs.readFileSync(path.join(root, '.assetsignore'), 'utf8') : '';
if (!ignore.split(/\\r?\\n/).some(line => line.trim() === '/assets-reserve/')) {
  fail('.assetsignore must exclude /assets-reserve/ from deployment');
}
if (publicMode) {
  const evidenceDir = path.join(root, 'docs/permission');
  if (!fs.existsSync(evidenceDir) || !fs.readdirSync(evidenceDir).some(n => fs.statSync(path.join(evidenceDir,n)).isFile())) {
    fail('Public launch requires non-personal permission evidence in docs/permission/');
  }
  const allowPath = path.join(root, 'docs/public-assets-allowlist.json');
  if (!fs.existsSync(allowPath)) {
    fail('Create docs/public-assets-allowlist.json and explicitly classify every active manifest asset as created or public-permission-verified');
  } else {
    const allow = JSON.parse(fs.readFileSync(allowPath, 'utf8'));
    for (const [slot, relative] of Object.entries(slots)) {
      const status = allow[relative];
      if (!['created', 'permission-verified-public'].includes(status)) {
        fail('Asset not cleared for public release (' + slot + '): ' + relative);
      }
    }
  }
  const appFiles = ['index.html', 'app.js'];
  const disclaimer = 'Independen, tidak berafiliasi dengan BlackBerry';
  if (!appFiles.some(f => fs.existsSync(path.join(root,f)) && fs.readFileSync(path.join(root,f),'utf8').includes(disclaimer))) {
    fail('Required independence disclaimer not found in index.html or app.js');
  }
}
if (process.exitCode) console.error(publicMode ? 'Public asset gate FAILED.' : 'Asset checks FAILED.');
else console.log(publicMode ? 'Public asset gate passed.' : 'Asset checks passed.');
