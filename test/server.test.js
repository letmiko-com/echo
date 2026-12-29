const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const supertest = require('supertest');
const Database = require('better-sqlite3');

const { ADMIN_COOKIE_NAME, createApp } = require('../server');

const ADMIN_TOKEN = 'test-only-admin-token-0123456789';
const KEY_A = 'A'.repeat(43);
const KEY_B = 'B'.repeat(43);
const HISTORICAL = [
  { id: 'h-one', content: 'First words', created_at: '1969-07-20T20:17:00Z' },
  { id: 'h-two', content: 'Second words', created_at: '1968-12-25T02:34:00Z' }
];

function setup(options = {}) {
  const db = new Database(':memory:');
  const instance = createApp(db, {
    historicalSignals: [],
    secureCookies: false,
    ...options
  });

  return {
    ...instance,
    request: supertest(instance.app)
  };
}

async function teardown(ctx) {
  await ctx.close();
  ctx.db.close();
}

function insertMessage(db, content) {
  return Number(db.prepare('INSERT INTO messages (content) VALUES (?)').run(content).lastInsertRowid);
}

function send(ctx, content, { exclude, key } = {}) {
  const request = ctx.request.post('/api/message');
  if (key) {
    request.set('X-Echo-Key', key);
  }
  return request.send({ content, exclude });
}

// Receives the only signal in the sky, then reports it.
async function receiveAndReport(ctx, { ip = '203.0.113.1', reason } = {}) {
  const exchange = await ctx.request.post('/api/message').set('X-Forwarded-For', ip).send({ content: 'Hello' });
  const { id, reportToken } = exchange.body.received;
  const report = () => ctx.request
    .post('/api/report')
    .set('X-Forwarded-For', ip)
    .send({ messageId: id, reason, reportToken });
  ctx.db.prepare('DELETE FROM messages WHERE id = ?').run(exchange.body.id);
  return { id, report, response: await report() };
}

async function signIn(ctx, token = ADMIN_TOKEN) {
  const response = await ctx.request.post('/api/admin/session').send({ token });
  return { cookie: (response.headers['set-cookie'] || [''])[0].split(';')[0], response };
}

function statusOf(db, id) {
  return db.prepare('SELECT status FROM messages WHERE id = ?').get(id)?.status;
}

function createTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'echo-test-'));
}

async function createStandaloneContext(options = {}) {
  const dataDir = createTempDir();
  const instance = createApp({
    dataDir,
    port: 0,
    secureCookies: false,
    ...options
  });
  const server = await instance.start();
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  return {
    ...instance,
    baseUrl: `http://127.0.0.1:${port}`,
    async cleanup() {
      await instance.close();
      fs.rmSync(dataDir, { force: true, recursive: true });
    }
  };
}

describe('POST /api/message', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns 400 when content is missing', async () => {
    const res = await ctx.request.post('/api/message').send({});
    assert.equal(res.status, 400);
    assert.match(res.body.error, /content is required/i);
  });

  it('returns 400 when content is not a string', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 123 });
    assert.equal(res.status, 400);
  });

  it('returns 400 when content is empty or whitespace', async () => {
    const res = await ctx.request.post('/api/message').send({ content: '   ' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /empty/i);
  });

  it('returns 400 when content exceeds 140 characters', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'a'.repeat(141) });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /140/);
  });

  it('blocks protocol URLs', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'visit https://evil.com' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /link/i);
  });

  it('blocks www URLs', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'go to www.example.org' });
    assert.equal(res.status, 400);
  });

  it('blocks bare domains', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'viens sur example.ai ce soir' });
    assert.equal(res.status, 400);
  });

  it('blocks shorteners', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'click bit.ly/abc' });
    assert.equal(res.status, 400);
  });

  it('returns 201 with success for valid content', async () => {
    const res = await ctx.request.post('/api/message').send({ content: 'Hello void' });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.id);
  });

  it('trims whitespace from content', async () => {
    const res = await ctx.request.post('/api/message').send({ content: '  Hello  ' });
    assert.equal(res.status, 201);
    const row = ctx.db.prepare('SELECT content FROM messages WHERE id = ?').get(res.body.id);
    assert.equal(row.content, 'Hello');
  });

  it('blocks a message made only of invisible characters', async () => {
    for (const content of ['\u200D\u200C', '\u3164', '\u2800 \u200B']) {
      const res = await send(ctx, content);
      assert.equal(res.status, 400);
    }
  });

  it('blocks a link disguised with full-width dots, joiners or marks', async () => {
    for (const content of ['evil\uFF0Ecom', 'evil\u200D.com', 'evil.c\u0332om']) {
      assert.equal((await send(ctx, content)).body.code, 'link', JSON.stringify(content));
    }
    assert.equal((await send(ctx, 'Il fait 3.5 degrés\u2026 et toi ?')).status, 201);
  });

  it('removes characters that can disguise a text, and keeps emoji and scripts', async () => {
    const res = await send(ctx, 'abc\u202Edef\u200B 👨‍👩‍👧\nनमस्ते こんにちは a\u0301\u0302\u0303\u0304\u0305\u0306\u0307');
    const row = ctx.db.prepare('SELECT content FROM messages WHERE id = ?').get(res.body.id);
    assert.equal(row.content, 'abcdef 👨‍👩‍👧 नमस्ते こんにちは \u00E1\u0302\u0303\u0304\u0305');
  });

  it('sets no cookie', async () => {
    const res = await send(ctx, 'Hello');
    assert.equal(res.headers['set-cookie'], undefined);
  });
});

describe('Exchange: one signal against one signal', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns a stranger\'s signal with its real departure time', async () => {
    const id = insertMessage(ctx.db, 'Hello from the void');
    const res = await send(ctx, 'Mine');
    assert.match(res.body.created_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    assert.equal(res.body.received.kind, 'person');
    assert.equal(res.body.received.id, id);
    assert.equal(res.body.received.content, 'Hello from the void');
    assert.match(res.body.received.created_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  });

  it('never returns the sender their own signals', async () => {
    const first = await send(ctx, 'First', { key: KEY_A });
    const second = await send(ctx, 'Second', { key: KEY_A });
    const other = await send(ctx, 'Other', { key: KEY_B });
    assert.equal(first.body.received, null);
    assert.equal(second.body.received, null);
    assert.ok(['First', 'Second'].includes(other.body.received.content));
  });

  it('does not repeat a signal the visitor already received', async () => {
    const id = insertMessage(ctx.db, 'Only one');
    const res = await send(ctx, 'Mine', { exclude: [id, 'abc', -1, 0, 1.5, null] });
    assert.equal(res.body.received, null);
  });

  it('ignores an exclude value that is not a list', async () => {
    insertMessage(ctx.db, 'Only one');
    const res = await send(ctx, 'Mine', { exclude: 'not-an-array' });
    assert.equal(res.body.received.content, 'Only one');
  });

  it('serves the least received signal first and counts each reception', async () => {
    const popular = insertMessage(ctx.db, 'Popular');
    const unread = insertMessage(ctx.db, 'Unread');
    ctx.db.prepare('UPDATE messages SET received_count = 9 WHERE id = ?').run(popular);
    const res = await send(ctx, 'Mine');
    assert.equal(res.body.received.id, unread);
    assert.equal(ctx.db.prepare('SELECT received_count AS n FROM messages WHERE id = ?').get(unread).n, 1);
  });

  it('falls back to historical signals only when no one else is left', async () => {
    await teardown(ctx);
    ctx = setup({ historicalSignals: HISTORICAL });
    insertMessage(ctx.db, 'A person');

    const person = await send(ctx, 'One', { key: KEY_A });
    assert.equal(person.body.received.kind, 'person');

    const seen = [person.body.received.id];
    const contents = [];
    for (let index = 0; index < 2; index += 1) {
      const res = await send(ctx, 'More', { exclude: seen, key: KEY_A });
      assert.equal(res.body.received.kind, 'historical');
      assert.equal(res.body.received.reportToken, undefined);
      seen.push(res.body.received.id);
      contents.push(res.body.received.content);
    }
    assert.deepEqual(contents.sort(), ['First words', 'Second words']);

    const empty = await send(ctx, 'Last', { exclude: seen, key: KEY_A });
    assert.equal(empty.body.received, null);
  });

  it('never counts historical signals with the visitors\'', async () => {
    await teardown(ctx);
    ctx = setup({ historicalSignals: HISTORICAL });
    assert.equal((await ctx.request.get('/api/stats')).body.total, 0);
  });
});

describe('POST /api/signals', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns the signals sent with this key, and only those', async () => {
    await send(ctx, 'From A', { key: KEY_A });
    await send(ctx, 'From B', { key: KEY_B });
    const res = await ctx.request.post('/api/signals').set('X-Echo-Key', KEY_A);
    assert.equal(res.status, 200);
    assert.equal(res.body.signals.length, 1);
    assert.equal(res.body.signals[0].content, 'From A');
    assert.equal(res.body.signals[0].received_count, 1);
    assert.equal(res.body.signals[0].status, 'visible');
  });

  it('refuses a missing or malformed key', async () => {
    assert.equal((await ctx.request.post('/api/signals')).status, 400);
    assert.equal((await ctx.request.post('/api/signals').set('X-Echo-Key', 'short')).status, 400);
  });

  it('never stores the key itself', async () => {
    const { body } = await send(ctx, 'From A', { key: KEY_A });
    const row = ctx.db.prepare('SELECT * FROM messages WHERE id = ?').get(body.id);
    assert.ok(row.owner_hash);
    assert.ok(!JSON.stringify(row).includes(KEY_A));
  });
});

describe('POST /api/report', () => {
  let alerts;
  let ctx;

  beforeEach(() => {
    alerts = [];
    ctx = setup({
      adminToken: ADMIN_TOKEN,
      fetchImpl: async (url, init) => {
        alerts.push({ body: init.body, url });
        return new Response('ok');
      },
      publicUrl: 'https://echo.example/',
      reportWebhookUrl: 'https://hooks.example/alert',
      trustProxy: true
    });
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns 400 when messageId is not a positive integer', async () => {
    for (const bad of [undefined, 0, -1, 'abc', 1.5]) {
      const res = await ctx.request
        .post('/api/report')
        .set('X-Forwarded-For', `198.51.100.${Math.floor(Math.random() * 250)}`)
        .send({ messageId: bad });
      assert.equal(res.status, 400, `Expected 400 for messageId=${bad}`);
    }
  });

  it('refuses a report from someone who did not receive the signal', async () => {
    const id = insertMessage(ctx.db, 'Innocent');
    for (const reportToken of [undefined, 'guess', 42]) {
      const res = await ctx.request.post('/api/report').send({ messageId: id, reportToken });
      assert.equal(res.status, 403);
    }
    assert.equal(statusOf(ctx.db, id), 'visible');
  });

  it('hides a signal at the first report and stops serving it', async () => {
    const id = insertMessage(ctx.db, 'Offensive');
    const { response } = await receiveAndReport(ctx, { reason: '  spam  ' });
    assert.equal(response.status, 201);
    assert.equal(statusOf(ctx.db, id), 'hidden');
    assert.equal(ctx.db.prepare('SELECT reason FROM reports WHERE message_id = ?').get(id).reason, 'spam');

    const next = await send(ctx, 'Mine');
    assert.equal(next.body.received, null);
    assert.equal((await ctx.request.get('/api/stats')).body.total, 1);
  });

  it('alerts the owner without the words of the signal', async () => {
    insertMessage(ctx.db, 'Offensive words');
    const { id } = await receiveAndReport(ctx);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].url, 'https://hooks.example/alert');
    assert.ok(alerts[0].body.includes(String(id)));
    assert.equal(JSON.parse(alerts[0].body).text.split(' ').at(-1), 'https://echo.example/admin');
    assert.ok(!alerts[0].body.includes('Offensive'));
  });

  it('rejects a duplicate report from the same visitor', async () => {
    insertMessage(ctx.db, 'Offensive');
    const { report } = await receiveAndReport(ctx);
    const duplicate = await report();
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.code, 'already_reported');
  });

  it('keeps a restored signal visible when it is reported again', async () => {
    const id = insertMessage(ctx.db, 'Misunderstood');
    await receiveAndReport(ctx);
    const { cookie } = await signIn(ctx);
    await ctx.request.post(`/api/admin/signals/${id}`).set('Cookie', cookie).send({ action: 'restore' });
    assert.equal(statusOf(ctx.db, id), 'visible');

    const again = await receiveAndReport(ctx, { ip: '203.0.113.2' });
    assert.equal(again.response.status, 201);
    assert.equal(statusOf(ctx.db, id), 'visible');
    const queue = await ctx.request.get('/api/admin/signals').set('Cookie', cookie);
    assert.equal(queue.body.signals.length, 1);
    assert.equal(queue.body.signals[0].report_count, 1);
  });

  it('does not let the same visitor report a restored signal again', async () => {
    const id = insertMessage(ctx.db, 'Misunderstood');
    const { report } = await receiveAndReport(ctx);
    const { cookie } = await signIn(ctx);
    await ctx.request.post(`/api/admin/signals/${id}`).set('Cookie', cookie).send({ action: 'restore' });

    assert.equal((await report()).status, 409);
    assert.equal(alerts.length, 1);
    const queue = await ctx.request.get('/api/admin/signals').set('Cookie', cookie);
    assert.equal(queue.body.signals.length, 0);
  });

  it('stops hiding after 30 signals in one hour, but still alerts', async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const hide = async (index) => {
      const id = insertMessage(ctx.db, `Signal ${index}`);
      const { response } = await receiveAndReport(ctx, { ip: `203.0.113.${index}` });
      assert.equal(response.status, 201);
      return statusOf(ctx.db, id);
    };
    for (let index = 1; index <= 30; index += 1) {
      assert.equal(await hide(index), 'hidden');
    }
    assert.equal(await hide(31), 'visible');
    assert.equal(alerts.length, 31);

    ctx.db.prepare("DELETE FROM reports WHERE message_id IN (SELECT id FROM messages WHERE status = 'visible')").run();
    ctx.db.prepare("DELETE FROM messages WHERE status = 'visible'").run();
    t.mock.timers.tick(61 * 60 * 1000);
    assert.equal(await hide(32), 'hidden');
  });
});

describe('Administration', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup({ adminToken: ADMIN_TOKEN });
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('does not exist without a long enough token', async () => {
    for (const adminToken of ['', 'too-short']) {
      await teardown(ctx);
      ctx = setup({ adminToken });
      assert.equal((await ctx.request.get('/admin')).status, 404);
      assert.equal((await ctx.request.get('/admin.html')).status, 404);
      assert.equal((await signIn(ctx, adminToken)).response.status, 404);
      assert.equal((await ctx.request.get('/api/admin/signals')).status, 404);
    }
  });

  it('refuses a wrong token and a forged session', async () => {
    const { cookie, response } = await signIn(ctx, 'wrong');
    assert.equal(response.status, 401);
    assert.equal(cookie, '');
    for (const forged of ['', `${ADMIN_COOKIE_NAME}=a.b`, `__proto__=x; ${ADMIN_COOKIE_NAME}=`,
      // As many characters as a real signature, but more bytes.
      `${ADMIN_COOKIE_NAME}=a.${'%C3%A9'.repeat(43)}`]) {
      const res = await ctx.request.get('/api/admin/signals').set('Cookie', forged);
      assert.equal(res.status, 401);
    }
  });

  it('limits sign-in attempts', async () => {
    for (let index = 0; index < 10; index += 1) {
      await signIn(ctx, 'wrong');
    }
    assert.equal((await signIn(ctx)).response.status, 429);
  });

  it('opens a strict httpOnly session, and closes it', async () => {
    const { cookie, response } = await signIn(ctx);
    assert.equal(response.status, 201);
    const raw = response.headers['set-cookie'][0];
    assert.match(raw, /HttpOnly/);
    assert.match(raw, /SameSite=Strict/);
    assert.match(raw, /Path=\/api\/admin/);

    const closed = await ctx.request.delete('/api/admin/session').set('Cookie', cookie);
    assert.match(closed.headers['set-cookie'][0], /Max-Age=0/);
    assert.equal((await ctx.request.get('/api/admin/signals').set('Cookie', cookie)).status, 401);
  });

  it('lists hidden signals and deletes one for good', async () => {
    const id = insertMessage(ctx.db, 'Offensive');
    await receiveAndReport(ctx);
    const { cookie } = await signIn(ctx);

    const queue = await ctx.request.get('/api/admin/signals').set('Cookie', cookie);
    assert.equal(queue.body.signals[0].id, id);
    assert.equal(queue.body.signals[0].report_count, 1);
    assert.equal(queue.body.signals[0].owner_hash, undefined);

    const res = await ctx.request.post(`/api/admin/signals/${id}`).set('Cookie', cookie).send({ action: 'delete' });
    assert.equal(res.status, 200);
    assert.equal(statusOf(ctx.db, id), undefined);
    assert.equal(ctx.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 0);
  });

  it('refuses an unknown action or signal', async () => {
    const id = insertMessage(ctx.db, 'Signal');
    const { cookie } = await signIn(ctx);
    const act = (target, action) => ctx.request
      .post(`/api/admin/signals/${target}`).set('Cookie', cookie).send({ action });
    assert.equal((await act(id, 'explode')).status, 400);
    assert.equal((await act('abc', 'delete')).status, 400);
    assert.equal((await act(999, 'delete')).status, 404);
  });
});

describe('Migration from 2.0', () => {
  it('keeps every signal and sends the reported ones to review', async () => {
    const db = new Database(':memory:');
    db.exec(`
      CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL,
        country TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE reports (id INTEGER PRIMARY KEY AUTOINCREMENT, message_id INTEGER NOT NULL, reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP, reporter_hash TEXT,
        FOREIGN KEY (message_id) REFERENCES messages(id));
      INSERT INTO messages (content, created_at) VALUES ('Old', '2026-04-25 10:00:00'), ('Reported', '2026-05-01 10:00:00');
      INSERT INTO reports (message_id, reporter_hash) VALUES (2, 'someone');
    `);

    // Twice: a restart must not hide a signal restored in between.
    await createApp(db, { historicalSignals: [] }).close();
    assert.equal(statusOf(db, 2), 'hidden');
    db.exec("UPDATE messages SET status = 'visible' WHERE id = 2");
    const ctx = createApp(db, { historicalSignals: [], secureCookies: false });
    ctx.request = supertest(ctx.app);

    assert.equal(statusOf(db, 1), 'visible');
    assert.equal(statusOf(db, 2), 'visible');
    const res = await send(ctx, 'Mine', { exclude: [2] });
    assert.equal(res.body.received.content, 'Old');
    assert.equal(res.body.received.created_at, '2026-04-25T10:00:00Z');
    await teardown(ctx);
  });
});

describe('Interrupted migration from 2.0', () => {
  it('starts over instead of leaving a reported signal visible', async () => {
    const db = new Database(':memory:');
    db.exec(`
      CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL,
        country TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE reports (id INTEGER PRIMARY KEY AUTOINCREMENT, message_id INTEGER NOT NULL, reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      INSERT INTO messages (content) VALUES ('Reported');
      INSERT INTO reports (message_id) VALUES (1);
    `);
    const { exec } = db;
    db.exec = function interrupted(sql) {
      if (sql.startsWith('UPDATE messages')) {
        throw new Error('power cut');
      }
      return exec.call(this, sql);
    };
    assert.throws(() => createApp(db, { historicalSignals: [] }), /power cut/);
    db.exec = exec;

    await createApp(db, { historicalSignals: [] }).close();
    assert.equal(statusOf(db, 1), 'hidden');
    db.close();
  });
});

describe('GET /api/stats', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns 0 on empty database', async () => {
    const res = await ctx.request.get('/api/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 0);
  });

  it('returns correct count after inserting messages', async () => {
    insertMessage(ctx.db, 'msg 1');
    insertMessage(ctx.db, 'msg 2');
    insertMessage(ctx.db, 'msg 3');
    const res = await ctx.request.get('/api/stats');
    assert.equal(res.body.total, 3);
  });
});

describe('GET /health and headers', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns healthy status', async () => {
    const res = await ctx.request.get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'healthy');
    assert.ok(res.body.timestamp);
    assert.ok(typeof res.body.uptime === 'number');
  });

  it('exposes expected security headers', async () => {
    const health = await ctx.request.get('/health');
    const stats = await ctx.request.get('/api/stats');

    assert.equal(health.headers['x-powered-by'], undefined);
    const csp = health.headers['content-security-policy'] || '';
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /require-trusted-types-for 'script'/);
    assert.doesNotMatch(csp, /unsafe-/);
    assert.equal(health.headers['x-frame-options'], 'DENY');
    assert.match(health.headers['strict-transport-security'], /max-age=31536000/);
    assert.match(health.headers['permissions-policy'], /camera=\(\)/);
    assert.equal(stats.headers['cache-control'], 'no-store');
  });

  it('serves HTML and service worker with no-cache, other assets with max-age', async () => {
    const home = await ctx.request.get('/');
    const sw = await ctx.request.get('/sw.js');
    const css = await ctx.request.get('/style.css');

    assert.equal(home.headers['cache-control'], 'no-cache');
    assert.equal(sw.headers['cache-control'], 'no-cache');
    assert.match(css.headers['cache-control'] || '', /max-age=86400/);
  });

  it('never lets a file be cached under a version that is not running', async () => {
    const version = fs.readFileSync(path.join(__dirname, '../public/sw.js'), 'utf8').match(/APP_VERSION = '(\d+)'/)[1];
    const current = await ctx.request.get(`/app.js?v=${version}`);
    const next = await ctx.request.get(`/app.js?v=${Number(version) + 1}`);
    assert.match(current.headers['cache-control'], /max-age=86400/);
    assert.equal(next.headers['cache-control'], 'no-store');
  });
});

describe('Rate limiting', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('blocks after 5 write requests', async () => {
    for (let index = 0; index < 5; index += 1) {
      const res = await ctx.request.post('/api/message').send({ content: `msg ${index}` });
      assert.equal(res.status, 201);
    }

    const res = await ctx.request.post('/api/message').send({ content: 'one too many' });
    assert.equal(res.status, 429);
    assert.match(res.body.error, /too many requests/i);
    assert.match(res.headers['retry-after'] || '', /^\d+$/);
    const retryAfter = Number(res.headers['retry-after']);
    assert.ok(retryAfter > 0 && retryAfter <= 120);
  });

  it('does not let X-Forwarded-For bypass write limits when trust proxy is disabled', async () => {
    for (let index = 0; index < 5; index += 1) {
      const res = await ctx.request
        .post('/api/message')
        .set('X-Forwarded-For', `203.0.113.${index + 1}`)
        .send({ content: `Signal ${index}` });
      assert.equal(res.status, 201);
    }

    const blocked = await ctx.request
      .post('/api/message')
      .set('X-Forwarded-For', '198.51.100.42')
      .send({ content: 'Signal bloque' });

    assert.equal(blocked.status, 429);
  });

  describe('behind the Railway edge', () => {
    const PROXIES = 'loopback, 100.64.0.0/10, 172.64.0.0/13';

    // Railway appends its own relay to X-Forwarded-For and puts the visitor in X-Real-IP.
    function send(visitor, relay) {
      return ctx.request
        .post('/api/message')
        .set('X-Forwarded-For', `${visitor}, 172.70.1.2, ${relay}`)
        .set('X-Real-IP', visitor)
        .send({ content: 'Signal' });
    }

    beforeEach(async () => {
      await teardown(ctx);
      ctx = setup({ trustProxy: PROXIES, trustRealIp: true });
    });

    it('limits one visitor whichever relay carries the request', async () => {
      for (let index = 0; index < 5; index += 1) {
        const res = await send('203.0.113.9', `153.52.255.${index + 1}`);
        assert.equal(res.status, 201);
      }

      const blocked = await send('203.0.113.9', '153.52.255.6');
      assert.equal(blocked.status, 429);
    });

    it('does not block another visitor on the same relay', async () => {
      for (let index = 0; index < 6; index += 1) {
        await send('203.0.113.9', '153.52.255.1');
      }

      const other = await send('2001:db8::7', '153.52.255.1');
      assert.equal(other.status, 201);
    });

    it('falls back to the connection when X-Real-IP is not an address', async () => {
      for (let index = 0; index < 5; index += 1) {
        await ctx.request.post('/api/message').set('X-Real-IP', `bogus-${index}`).send({ content: 'Signal' });
      }

      const blocked = await ctx.request.post('/api/message').set('X-Real-IP', 'bogus-9').send({ content: 'Signal' });
      assert.equal(blocked.status, 429);
    });
  });

  it('ignores X-Real-IP outside Railway', async () => {
    for (let index = 0; index < 5; index += 1) {
      await ctx.request.post('/api/message').set('X-Real-IP', `203.0.113.${index + 1}`).send({ content: 'Signal' });
    }

    const blocked = await ctx.request
      .post('/api/message')
      .set('X-Real-IP', '198.51.100.42')
      .send({ content: 'Signal' });

    assert.equal(blocked.status, 429);
  });

  it('counts a whole IPv6 network as one visitor', async () => {
    await teardown(ctx);
    ctx = setup({ trustProxy: true });
    const from = (ip) => ctx.request.post('/api/message').set('X-Forwarded-For', ip).send({ content: 'Signal' });

    for (const ip of ['2001:db8:1:2::1', '2001:db8:1:2::2', '2001:db8:1:2:a:b:c:d', '2001:DB8:1:2::4', '2001:0db8:0001:0002::5']) {
      assert.equal((await from(ip)).status, 201);
    }
    assert.equal((await from('2001:db8:1:2:ffff::9')).status, 429);
    assert.equal((await from('2001:db8:1:3::1')).status, 201);
  });

  it('limits one household by the day, even from many IPv6 networks', async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    await teardown(ctx);
    ctx = setup({ trustProxy: true });
    const from = (ip) => ctx.request.post('/api/message').set('X-Forwarded-For', ip).send({ content: 'Signal' });

    // Sixty messages from twenty /64 networks of the same /56.
    for (let index = 0; index < 60; index += 1) {
      assert.equal((await from(`2001:db8:1:${(index % 20).toString(16)}::1`)).status, 201);
    }
    const blocked = await from('2001:db8:1:ff::1');
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers['retry-after']) > 23 * 60 * 60);
    assert.equal((await from('2001:db8:1:100::1')).status, 201);

    t.mock.timers.tick(24 * 60 * 60 * 1000 + 1000);
    assert.equal((await from('2001:db8:1:ff::1')).status, 201);
  });

  it('remembers the daily count after a restart, without the address', async () => {
    const options = { appSecret: 'test-secret', historicalSignals: [], secureCookies: false, trustProxy: true };
    const db = new Database(':memory:');
    const from = (instance, ip) => supertest(instance.app)
      .post('/api/message').set('X-Forwarded-For', ip).send({ content: 'Signal' });
    for (let start = 0; start < 12; start += 1) {
      const instance = createApp(db, options);
      for (let index = 0; index < 5; index += 1) {
        assert.equal((await from(instance, '203.0.113.7')).status, 201);
      }
      await instance.close();
    }
    const instance = createApp(db, options);
    assert.equal((await from(instance, '203.0.113.7')).status, 429);
    assert.equal((await from(instance, '203.0.113.8')).status, 201);
    assert.ok(!JSON.stringify(db.prepare('SELECT * FROM daily_counts').all()).includes('203.0.113'));
    await instance.close();
    db.close();
  });

  it('blocks after 30 read requests', async () => {
    const read = () => ctx.request.post('/api/signals').set('X-Echo-Key', KEY_A);
    for (let index = 0; index < 30; index += 1) {
      assert.equal((await read()).status, 200);
    }
    assert.equal((await read()).status, 429);
  });
});

describe('Hostile requests', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('refuses writes coming from another site', async () => {
    for (const site of ['cross-site', 'same-site', 'none']) {
      const res = await ctx.request.post('/api/message').set('Sec-Fetch-Site', site).send({ content: 'Forged' });
      assert.equal(res.status, 403);
    }
    const own = await ctx.request.post('/api/message').set('Sec-Fetch-Site', 'same-origin').send({ content: 'Mine' });
    assert.equal(own.status, 201);
  });

  it('answers 4xx to a malformed or oversized body, and logs none of it', async (t) => {
    const logged = t.mock.method(console, 'error', () => {});
    const broken = await ctx.request
      .post('/api/message').set('Content-Type', 'application/json').send('{"content":"private words');
    const huge = await ctx.request.post('/api/message').send({ content: 'a'.repeat(20000) });
    assert.equal(broken.status, 400);
    assert.equal(huge.status, 413);
    assert.ok(!broken.text.includes('private'));
    assert.equal(logged.mock.callCount(), 0);
  });

  it('publishes where to report a vulnerability', async () => {
    const res = await ctx.request.get('/.well-known/security.txt');
    assert.equal(res.status, 200);
    assert.match(res.text, /^Contact: https:\/\//);
    assert.ok(Date.parse(res.text.match(/^Expires: (.+)$/m)[1]) > Date.now());
  });
});

describe('404 handler', () => {
  let ctx;

  beforeEach(() => {
    ctx = setup();
  });

  afterEach(async () => {
    await teardown(ctx);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await ctx.request.get('/api/nonexistent');
    assert.equal(res.status, 404);
    assert.equal(res.body.error, 'Not found');
  });

  it('returns 404 for unsupported methods', async () => {
    const res = await ctx.request.delete('/api/message');
    assert.equal(res.status, 404);
  });
});

describe('Standalone integration', () => {
  it('starts and serves /health with a file-backed database', async () => {
    const ctx = await createStandaloneContext();

    try {
      const response = await fetch(`${ctx.baseUrl}/health`);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.status, 'healthy');
    } finally {
      await ctx.cleanup();
    }
  });

  it('contacts no third party when a signal is sent', async () => {
    let fetchCalled = false;
    const ctx = await createStandaloneContext({
      fetchImpl: async () => {
        fetchCalled = true;
        return new Response('ok');
      }
    });

    try {
      const response = await fetch(`${ctx.baseUrl}/api/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: 'Pas de fuite vers un tiers' })
      });

      assert.equal(response.status, 201);
      await new Promise((resolve) => setTimeout(resolve, 25));
      assert.equal(fetchCalled, false);
    } finally {
      await ctx.cleanup();
    }
  });

  it('refuses to start on a port already in use', async () => {
    const ctx = await createStandaloneContext();
    const other = createApp(new Database(':memory:'), { port: Number(new URL(ctx.baseUrl).port) });
    try {
      await assert.rejects(other.start(), { code: 'EADDRINUSE' });
    } finally {
      await other.close();
      await ctx.cleanup();
    }
  });
});
