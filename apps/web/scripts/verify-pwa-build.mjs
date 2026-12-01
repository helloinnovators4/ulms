import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = resolve(packageRoot, 'dist');
const readOutput = async (path) => readFile(resolve(output, path), 'utf8');
const exists = async (path) => access(resolve(output, path)).then(() => true, () => false);

for (const asset of ['index.html', 'manifest.webmanifest', 'sw.js', 'ulms-icon.svg']) {
  assert.equal(await exists(asset), true, `PWA build output is missing ${asset}`);
}

const manifest = JSON.parse(await readOutput('manifest.webmanifest'));
assert.equal(manifest.name, 'University Learning Management System');
assert.equal(manifest.short_name, 'ULMS');
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, '/');
assert.equal(manifest.scope, '/');
assert.ok(
  manifest.icons?.some((icon) => icon.src === '/ulms-icon.svg' && icon.type === 'image/svg+xml'),
  'PWA manifest must declare the ULMS SVG application icon',
);

const serviceWorker = await readOutput('sw.js');
assert.match(serviceWorker, /api/, 'service worker must retain the API navigation-fallback exclusion');
assert.match(serviceWorker, /auth/, 'service worker must retain the auth navigation-fallback exclusion');
assert.doesNotMatch(
  serviceWorker,
  /new (?:NetworkFirst|CacheFirst|StaleWhileRevalidate|NetworkOnly|BackgroundSyncPlugin)\b/,
  'service worker must not add runtime network/data caching strategies',
);

process.stdout.write('PWA build verification passed: manifest, icon, service worker, and static-only cache boundary are present.\n');
