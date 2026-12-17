import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('the flag is the tab icon and appears in header, intro and footer', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="icon"[^>]+href="\.\/flag\.svg"/);
  assert.equal(html.match(/<img[^>]+src="\.\/flag\.svg"/g)?.length, 3);
});

test('the flag has nine stripes, four of them blue, and a sun with sixteen rays', () => {
  const svg = read('public/flag.svg');
  assert.equal(svg.match(/class="stripe"/g).length, 4);
  assert.equal(svg.match(/class="ray"/g).length, 16);
});

test('the content policy allows the flag', () => {
  assert.match(read('vite.config.js'), /img-src 'self' data:/);
});
