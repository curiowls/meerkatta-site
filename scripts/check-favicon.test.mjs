import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderPage} from '../i18n/render.mjs';
import {languages, pages} from '../i18n/config.mjs';

const readBin = path => readFileSync(new URL(`../${path}`, import.meta.url));
const readText = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function pngSize(buf) {
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

test('Root favicon.ico contains standard 16, 32, and 48px BMP-DIB frames', () => {
  const ico = readBin('public/favicon.ico');
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  const count = ico.readUInt16LE(4);
  assert.equal(count, 3);
  const dims = [];
  for (let i = 0; i < count; i++) {
    const off = 6 + i * 16;
    const w = ico[off];
    const h = ico[off + 1];
    const imgOff = ico.readUInt32LE(off + 12);
    // Classic 40-byte BITMAPINFOHEADER for maximum Bing/Windows ICO compatibility
    assert.equal(ico.readUInt32LE(imgOff), 40, `frame ${i} should use classic BMP DIB header`);
    assert.equal(w, h);
    dims.push(w);
  }
  assert.deepEqual(dims, [16, 32, 48]);
});

test('Stable root PNG favicons and web manifest exist with standard dimensions', () => {
  assert.deepEqual(pngSize(readBin('public/favicon-32x32.png')), [32, 32]);
  assert.deepEqual(pngSize(readBin('public/favicon-48x48.png')), [48, 48]);
  assert.deepEqual(pngSize(readBin('public/apple-touch-icon.png')), [180, 180]);
  assert.deepEqual(pngSize(readBin('public/favicon-192x192.png')), [192, 192]);
  const manifest = JSON.parse(readText('public/site.webmanifest'));
  assert.equal(manifest.name, 'MeerKatta');
  assert.ok(manifest.icons.some(icon => icon.src === '/favicon-48x48.png' && icon.sizes === '48x48'));
  assert.ok(manifest.icons.some(icon => icon.src === '/favicon-192x192.png' && icon.sizes === '192x192'));
});

test('Rendered pages declare multi-size favicon.ico and unconditional 48px root PNG icon', () => {
  for (const {code} of languages) {
    for (const page of pages) {
      const html = renderPage(code, page);
      assert.ok(html.includes('href="/favicon.ico" sizes="16x16 32x32 48x48"'), `${code}/${page} ico`);
      assert.ok(html.includes('<link rel="icon" type="image/png" href="/favicon-48x48.png" sizes="48x48">'), `${code}/${page} 48px png`);
      assert.ok(html.includes('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'), `${code}/${page} apple-touch-icon`);
      assert.ok(html.includes('<link rel="manifest" href="/site.webmanifest">'), `${code}/${page} manifest`);
    }
  }
});
