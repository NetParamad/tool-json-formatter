import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

const manifestPath = join(dist, 'manifest.json');
check(existsSync(manifestPath), 'dist/manifest.json is missing');

let manifest;
if (existsSync(manifestPath)) {
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    failures.push(`dist/manifest.json is not valid JSON: ${error.message}`);
  }
}

if (manifest) {
  check(manifest.manifest_version === 3, 'manifest_version must be 3');
  check(typeof manifest.name === 'string' && manifest.name.length > 0, 'manifest name is missing');
  check(typeof manifest.version === 'string', 'manifest version is missing');
  check(manifest.action?.default_popup === 'index.html', 'action.default_popup must be index.html');
  check(manifest.minimum_chrome_version === '110', 'minimum_chrome_version must be 110');
  check(Array.isArray(manifest.permissions) && manifest.permissions.includes('storage'), 'storage permission is missing');
  check(!('background' in manifest), 'no background service worker should be declared');
  check(!('host_permissions' in manifest), 'host_permissions should not be declared separately');

  const scripts = manifest.content_scripts ?? [];
  check(scripts.length === 1, 'expected exactly one content script declaration');
  check(scripts[0]?.js?.includes('content.js'), 'content.js is not declared as a content script');
  check(scripts[0]?.all_frames === false, 'content script must not run in sub-frames');
  check(scripts[0]?.run_at === 'document_end', 'content script must run at document_end');
  check(
    Array.isArray(scripts[0]?.matches) &&
      scripts[0].matches.includes('http://*/*') &&
      scripts[0].matches.includes('https://*/*'),
    'content script must match HTTP and HTTPS pages',
  );

  for (const size of [16, 32, 48, 128]) {
    check(existsSync(join(dist, 'icons', `icon${size}.png`)), `icons/icon${size}.png is missing`);
  }

  const declaredIcons = [manifest.icons, manifest.action?.default_icon].filter(Boolean);
  for (const icons of declaredIcons) {
    for (const [size, path] of Object.entries(icons)) {
      check(existsSync(join(dist, path)), `manifest icon ${size} (${path}) is missing`);
    }
  }

  for (const entry of manifest.web_accessible_resources ?? []) {
    for (const resource of entry.resources ?? []) {
      check(existsSync(join(dist, resource)), `web-accessible resource ${resource} is missing`);
    }
  }
}

for (const file of ['index.html', 'content.js']) {
  check(existsSync(join(dist, file)), `dist/${file} is missing`);
}

function bundleFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...bundleFiles(path));
    else if (/\.(js|html|css)$/.test(entry.name)) files.push(path);
  }
  return files;
}

for (const path of bundleFiles(dist)) {
  const relative = path.slice(dist.length + 1);
  const source = readFileSync(path, 'utf8');
  const urls = source.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  const remote = urls.filter((url) => !url.startsWith('http://www.w3.org/'));
  check(remote.length === 0, `dist/${relative} contains remote URLs: ${remote.join(', ')}`);
  check(!/\bfetch\s*\(/.test(source), `dist/${relative} contains a fetch call`);
  check(!/XMLHttpRequest/.test(source), `dist/${relative} contains XMLHttpRequest`);
}

if (failures.length > 0) {
  console.error('Build verification failed:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log('Build verification passed.');
