// Exercise the shared locale state without browser or network dependencies.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const pending = [];
const listeners = [];
const applied = [];
let currentUrl = 'https://example.test/projects.html?lang=de&q=pi#chapter';
const storage = new Map();
const attrs = new Map();
const btn = { classList: { toggle: (key, value) => applied.push([key, value]) },
  setAttribute: (key, value) => attrs.set(key, value) };
const doc = { documentElement: { lang: 'de' },
  querySelectorAll: selector => selector === '[data-lang-toggle]' ? [btn] : [],
  addEventListener: () => {} };
const window = { location: { get href() { return currentUrl; } } };
const context = { window, document: doc, URL, navigator: { language: 'en-US' },
  localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  history: { replaceState: (_state, _title, url) => { currentUrl = String(url); } },
  fetch: url => new Promise(resolve => pending.push({ url, resolve })),
  console: { error: () => {} } };
vm.runInNewContext(await fs.readFile('assets/js/i18n.js', 'utf8'), context);
assert.equal(window.i18n.getLang(), 'de');
window.i18n.onChange(lang => listeners.push(lang));
window.i18nInit();
const en = window.i18n.setLang('en');
const de = window.i18n.setLang('de');
const respond = (index, label) => pending[index].resolve({ ok: true, json: async () => ({ nav: { language: label } }) });
respond(2, 'Deutsch');
await de;
respond(1, 'English');
await en;
respond(0, 'Initial');
await new Promise(resolve => setImmediate(resolve));
assert.equal(window.i18n.getLang(), 'de');
assert.equal(window.i18n.t('nav.language'), 'Deutsch');
assert.equal(doc.documentElement.lang, 'de');
assert.equal(storage.get('lang'), 'de');
assert.deepEqual(listeners, ['de']);
assert.equal(attrs.get('aria-pressed'), 'false');
const success = window.i18n.setLang('en');
respond(3, 'English');
await success;
assert.equal(doc.documentElement.lang, 'en');
assert.equal(attrs.get('aria-pressed'), 'true');
assert.match(currentUrl, /lang=en&q=pi#chapter$/);
const failure = window.i18n.setLang('de');
pending[4].resolve({ ok: false, status: 503 });
await failure;
assert.equal(window.i18n.getLang(), 'en');
assert.equal(doc.documentElement.lang, 'en');
assert.deepEqual(listeners, ['de', 'en']);
console.log('Language switching check passed: priority, stale responses, failed requests, URL and ARIA state.');
