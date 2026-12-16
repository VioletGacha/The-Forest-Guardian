// Run: node verify-pages.cjs. Real static-file HTTP checks; no browser or external network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const root = __dirname;
const dist = path.join(root, 'dist');
const entry = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const mime = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4'};
const runtimeAssets = new Set();

function localAsset(value, baseFile = 'index.html') {
  if (/^(?:https?:|data:|blob:|#)/.test(value)) return;
  assert(!value.startsWith('/'), 'Root-relative asset would escape the repository prefix: ' + value);
  assert(!value.includes('manus-storage'), 'Game asset still requires the Manus gateway');
  const clean = decodeURIComponent(value.split(/[?#]/)[0]);
  if (!clean) return;
  const relative = path.posix.normalize(path.posix.join(path.posix.dirname(baseFile), clean));
  assert(!relative.startsWith('../'), 'Asset escapes the game directory: ' + value);
  let current = dist;
  for (const segment of relative.split('/')) {
    assert(fs.readdirSync(current).includes(segment), 'Missing or incorrectly cased asset: ' + relative);
    current = path.join(current, segment);
    assert(!fs.lstatSync(current).isSymbolicLink(), 'Pages branch source must not depend on symlinks');
  }
  assert(fs.statSync(current).isFile(), 'Expected a regular asset file: ' + relative);
  runtimeAssets.add(relative);
}

async function main() {
  assert(fs.statSync(path.join(root, '.nojekyll')).isFile());
  assert(/href="\.\/dist\/"/.test(entry), 'Root entry needs an accessible fallback link');
  assert(!/<base\b/i.test(entry + html), 'Document base must not change in-page anchors');
  const script = entry.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const initial of ['https://example.test/', 'https://example.test/index.html', 'https://example.test/The-Forest-Guardian/', 'https://example.test/The-Forest-Guardian/index.html']) {
    for (const suffix of ['', '?music=off#field-notes', '#adventure']) {
      const location = new URL(initial + suffix);
      let target;
      location.replace = value => { target = value; };
      vm.runInNewContext(script, {URL, window: {location}});
      const expected = new URL('./dist/', initial);
      expected.search = location.search;
      expected.hash = location.hash;
      assert.equal(target, expected.href, 'Entry must retain prefix, query and fragment');
    }
  }

  for (const match of html.matchAll(/\b(?:src|href|poster)="([^"]+)"/g)) localAsset(match[1]);
  for (const filename of fs.readdirSync(dist)) {
    if (!/\.(?:js|css|html)$/.test(filename)) continue;
    const source = fs.readFileSync(path.join(dist, filename), 'utf8');
    assert(!source.includes('/manus-storage/'), filename + ' must be host-independent');
    if (filename.endsWith('.css')) {
      for (const match of source.matchAll(/url\(\s*['"]?([^\s)'";]+)['"]?\s*\)/g)) localAsset(match[1], filename);
    }
    if (filename.endsWith('.js')) {
      for (const match of source.matchAll(/['"`](assets\/[^'"`\s<>]+)['"`]/g)) localAsset(match[1]);
    }
  }
  const media = ['forest-guardians-opening.mp4', 'forest-guardians-opening-poster.jpg', 'forest-gameplay-lofi.mp3', 'forest-credits-lofi.mp3'];
  for (const name of media) {
    const relative = 'assets/media/' + name;
    assert(runtimeAssets.has(relative), 'Bundled media must be referenced: ' + relative);
    const bytes = fs.readFileSync(path.join(dist, relative));
    assert(bytes.length > 10000 && bytes.length < 30 * 1024 * 1024, 'Media size must be deployable: ' + name);
    if (name.endsWith('.mp4')) assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
    if (name.endsWith('.jpg')) assert.equal(bytes.readUInt16BE(0), 0xffd8);
    if (name.endsWith('.mp3')) assert(bytes.toString('ascii', 0, 3) === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0));
  }

  const requested = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    requested.push(url.pathname);
    let relative = url.pathname;
    if (relative.startsWith('/The-Forest-Guardian/')) relative = relative.slice('/The-Forest-Guardian'.length);
    else if (relative.startsWith('/site-root/')) relative = '/dist/' + relative.slice('/site-root/'.length);
    const file = path.join(root, decodeURIComponent(relative), relative.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    try {
      const bytes = fs.readFileSync(file);
      res.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Content-Length': bytes.length});
      res.end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const origin = 'http://127.0.0.1:' + server.address().port;
    for (const mount of ['/', '/The-Forest-Guardian/']) {
      const response = await fetch(origin + mount);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), entry);
    }
    for (const mount of ['/dist/', '/The-Forest-Guardian/dist/', '/site-root/']) {
      const response = await fetch(origin + mount);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), html);
      for (const asset of runtimeAssets) {
        const url = new URL(asset, origin + mount);
        const response = await fetch(url);
        assert.equal(response.status, 200, url.pathname);
        assert(response.headers.get('content-type').startsWith(mime[path.extname(asset)]), url.pathname + ' MIME');
        assert.deepEqual(Buffer.from(await response.arrayBuffer()), fs.readFileSync(path.join(dist, asset)), url.pathname + ' bytes');
      }
    }
    assert(requested.every(value => !value.includes('manus-storage')));
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  console.log('Passed: 12 real redirect executions retain prefix/query/hash; .nojekyll and fallback; ' + runtimeAssets.size + ' exact-case local assets including all four media files; ' + requested.length + ' HTTP requests at root and project-prefixed mounts match the source bytes and MIME types.');
  console.log('Limits: local HTTP/static-file checks, not a GitHub deployment or browser/audible-output certification.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
