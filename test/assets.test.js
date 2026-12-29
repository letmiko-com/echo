const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const supertest = require('supertest');
const Database = require('better-sqlite3');

const { createApp } = require('../server');
const historical = require('../signals/historical.json');

const read = (name) => fs.readFileSync(path.join(__dirname, '..', 'public', name), 'utf8');
const LANGUAGES = ['en', 'fr', 'es', 'de', 'it', 'pt', 'ja', 'zh'];

function loadTexts() {
  const context = { window: {} };
  vm.runInNewContext(read('i18n.js'), context);
  return JSON.parse(JSON.stringify(context.window.ECHO_I18N));
}

// { 'home.title': ['{n}'], … }: every text with the placeholders it must carry.
function outline(node, prefix = '') {
  if (typeof node === 'string') {
    assert.ok(node.trim(), `${prefix} is empty`);
    return [[prefix, (node.match(/\{\w+\}/g) || []).sort()]];
  }
  return Object.entries(node)
    .filter(([key]) => key !== 'units')
    .flatMap(([key, value]) => outline(value, prefix ? `${prefix}.${key}` : key));
}

describe('Front-end consistency', () => {
  it('ships the same version in the service worker and in every page', () => {
    const version = read('sw.js').match(/APP_VERSION = '(\d+)'/)[1];
    assert.equal(read('sw.js').match(/CACHE_NAME = 'echo-v(\d+)'/)[1], version);
    for (const name of ['index.html', 'admin.html', 'manifest.json']) {
      const versions = [...read(name).matchAll(/\?v=(\d+)/g)].map((match) => match[1]);
      assert.ok(versions.length > 0, name);
      assert.deepEqual([...new Set(versions)], [version], name);
    }
  });

  it('only links to files that exist', () => {
    const sources = read('index.html') + read('admin.html') + read('manifest.json');
    const files = [...sources.matchAll(/["\s](\/[\w./-]+\.\w+)(?=["?\s])/g)].map((match) => match[1]);
    assert.ok(files.length > 20);
    for (const file of new Set(files)) {
      assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', file)), file);
    }
  });

  it('stays within the security policy: no inline style, script or HTML injection', () => {
    for (const name of ['index.html', 'admin.html']) {
      assert.doesNotMatch(read(name), /<style|\sstyle=|\son\w+=|<script(?![^>]*\ssrc=)/i, name);
    }
    for (const name of ['app.js', 'admin.js', 'sw.js']) {
      assert.doesNotMatch(read(name), /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(/, name);
    }
  });

  it('says everything in all eight languages, with the same placeholders', () => {
    const texts = loadTexts();
    assert.deepEqual(Object.keys(texts), LANGUAGES);
    const reference = outline(texts.en);
    for (const lang of LANGUAGES) {
      assert.deepEqual(outline(texts[lang]), reference, lang);
      assert.equal(texts[lang].units.at(-1)[0], 1, lang);
    }
  });

  it('only asks for texts that exist', () => {
    const known = new Set(outline(loadTexts().en).map(([key]) => key));
    const asked = [...read('index.html').matchAll(/data-t(?:-\w+)?="([\w.]+)"/g)].map((match) => match[1]);
    assert.ok(asked.length > 20);
    asked.forEach((key) => assert.ok(known.has(key), key));
  });
});

describe('Historical transmissions', () => {
  it('are dated, sourced, attributed, and translated when they are not in English', () => {
    assert.ok(historical.length > 0);
    assert.equal(new Set(historical.map(({ id }) => id)).size, historical.length);
    for (const signal of historical) {
      assert.ok(signal.content.length <= 140, signal.id);
      assert.ok(signal.by, signal.id);
      assert.match(signal.source, /^https:\/\//, signal.id);
      assert.ok(Date.parse(signal.created_at) < Date.parse('2000-01-01'), signal.id);
      if (signal.lang !== 'en') {
        assert.deepEqual(Object.keys(signal.gloss), LANGUAGES, signal.id);
      }
    }
  });
});

describe('Error codes read by the page', () => {
  let instance;
  let db;
  before(() => {
    db = new Database(':memory:');
    instance = createApp(db, { secureCookies: false });
  });
  after(async () => {
    await instance.close();
    db.close();
  });

  for (const [code, content] of [['empty', '   '], ['long', 'a'.repeat(141)], ['link', 'see https://example.com']]) {
    it(`names a refused message: ${code}`, async () => {
      const response = await supertest(instance.app).post('/api/message').send({ content });
      assert.equal(response.status, 400);
      assert.equal(response.body.code, code);
    });
  }

  it('keeps the scroll animations tied to the page, not to each leg', () => {
    const css = read('style.css');
    const [, legs] = css.match(/\n\.hero, \.leg \{([^}]*)\}/);
    assert.match(legs, /overflow: clip/);
  });
});
