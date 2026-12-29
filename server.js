const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const net = require('net');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const pkg = require('./package.json');
const HISTORICAL_SIGNALS = require('./signals/historical.json');

const DEFAULT_PORT = 3000;
const MESSAGE_MAX_LENGTH = 140;
const EXCLUDE_MAX = 500;
const OWN_SIGNALS_MAX = 50;
const APP_SECRET_FILE = 'app-secret.key';
// Above this many callers in one window, the oldest counter is dropped.
const RATE_LIMIT_MAX_CLIENTS = 20000;
const DAY_MS = 24 * 60 * 60 * 1000;
// What one household may do in a day: far more than a visitor needs, far less than
// it takes to flood the sky or to hide it.
const DAILY_MESSAGES = 60;
const DAILY_REPORTS = 10;
// Beyond this many signals hidden in one hour, all visitors together, reports still
// alert the owner but stop hiding: nobody can empty the sky.
const HIDDEN_PER_HOUR_MAX = 30;
const ADMIN_COOKIE_NAME = 'echo_admin';
const ADMIN_TOKEN_MIN_LENGTH = 24;
const ADMIN_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const OWNER_KEY_HEADER = 'X-Echo-Key';
const OWNER_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?:\/\S*)?\b/i;

// Controls, bidirectional overrides and invisible characters can disguise a text.
// The joiners stay (U+200C, U+200D): emoji and several scripts need them.
const HIDDEN_CHARACTERS = /[\p{Cc}\p{Cs}\p{Co}\p{Cn}\u115F\u1160\u2800\u3164\uFFA0]|(?![\u200C\u200D])\p{Cf}/gu;
const VISIBLE_CHARACTER = /[\p{L}\p{N}\p{P}\p{S}]/u;
const STACKED_MARKS = /(\p{M}{4})\p{M}+/gu;
const ADMIN_PAGE = fs.readFileSync(path.join(__dirname, 'public', 'admin.html'), 'utf8');
const ASSET_VERSION = fs.readFileSync(path.join(__dirname, 'public', 'sw.js'), 'utf8').match(/APP_VERSION = '(\d+)'/)[1];
const SECURITY_CONTACT = 'https://github.com/letmiko-com/echo/security/advisories/new';
const PERMISSIONS_POLICY = ['camera', 'geolocation', 'microphone', 'payment', 'usb', 'browsing-topics']
  .map((feature) => `${feature}=()`)
  .join(', ');

function cleanText(value) {
  return value
    .normalize('NFC')
    .replace(/\s+/gu, ' ')
    .replace(HIDDEN_CHARACTERS, '')
    .replace(STACKED_MARKS, '$1')
    .trim();
}

// Full-width dots, invisible joiners and combining marks do not hide a link.
function containsLink(value) {
  return URL_PATTERN.test(value)
    || URL_PATTERN.test(value.normalize('NFKC').replace(/[\u200C\u200D]|\p{M}/gu, ''));
}

function isDatabaseLike(value) {
  return Boolean(
    value
    && typeof value.exec === 'function'
    && typeof value.prepare === 'function'
  );
}

function parseTrustProxy(value) {
  if (typeof value === 'boolean' || typeof value === 'number') {
    return value;
  }

  if (typeof value !== 'string') {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === 'false' || normalized === 'off') {
    return false;
  }
  if (normalized === 'true' || normalized === 'on') {
    return true;
  }
  if (/^\d+$/.test(normalized)) {
    return Number.parseInt(normalized, 10);
  }

  return value;
}

function refuseForNow(res, waitMs) {
  const waitTime = Math.ceil(waitMs / 1000);
  res.set('Retry-After', String(waitTime));
  return res.status(429).json({
    error: `Too many requests. Please wait ${waitTime} seconds.`
  });
}

// Kept in the database: the service may sleep or restart many times a day. The network
// is stored as a keyed hash, and forgotten after a day.
function createDailyLimiter({ db, max, name, secret }) {
  const forget = db.prepare('DELETE FROM daily_counts WHERE started_at <= ?');
  const count = db.prepare(`
    INSERT INTO daily_counts (key, count, started_at) VALUES (?, 1, ?)
    ON CONFLICT (key) DO UPDATE SET count = count + 1
    RETURNING count, started_at
  `);

  return function limitByDay(req, res, next) {
    const now = Date.now();
    forget.run(now - DAY_MS);
    const row = count.get(signValue(secret, `daily:${name}:${getClientNetwork(req, 56)}`), now);
    return row.count > max ? refuseForNow(res, row.started_at + DAY_MS - now) : next();
  };
}

function createRateLimiter(config) {
  const map = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of map.entries()) {
      if (now - data.windowStart > config.window) {
        map.delete(ip);
      }
    }
  }, 60000);
  cleanup.unref?.();

  function middleware(req, res, next) {
    const ip = getClientNetwork(req);
    const now = Date.now();

    if (!map.has(ip)) {
      if (map.size >= RATE_LIMIT_MAX_CLIENTS) {
        map.delete(map.keys().next().value);
      }
      map.set(ip, { count: 1, windowStart: now });
      return next();
    }

    const data = map.get(ip);
    if (now - data.windowStart > config.window) {
      map.delete(ip);
      map.set(ip, { count: 1, windowStart: now });
      return next();
    }

    if (data.count >= config.max) {
      return refuseForNow(res, config.window - (now - data.windowStart));
    }

    data.count += 1;
    return next();
  }

  middleware.destroy = () => clearInterval(cleanup);
  return middleware;
}

function ensureDataDir(dataDir) {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function loadOrCreateSecret(secretPath) {
  try {
    return fs.readFileSync(secretPath, 'utf8').trim();
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  const secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretPath, secret, { mode: 0o600, flag: 'wx' });
    return secret;
  } catch (error) {
    if (error.code === 'EEXIST') {
      return fs.readFileSync(secretPath, 'utf8').trim();
    }
    throw error;
  }
}

function signValue(secret, value) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

function createSessionToken(secret) {
  const payload = Buffer.from(JSON.stringify({
    issuedAt: Date.now(),
    version: 1
  }), 'utf8').toString('base64url');
  const signature = signValue(secret, payload);
  return `${payload}.${signature}`;
}

function verifySessionToken(secret, token, maxAgeMs, closedAt) {
  if (!token || typeof token !== 'string') {
    return false;
  }

  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    return false;
  }

  if (!safeEqual(signature, signValue(secret, payload))) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || typeof data.issuedAt !== 'number') {
      return false;
    }
    return data.issuedAt >= closedAt && (Date.now() - data.issuedAt) <= maxAgeMs;
  } catch {
    return false;
  }
}

function safeEqual(a, b) {
  const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(digest(a), digest(b));
}

function readCookie(cookieHeader, name) {
  const pair = String(cookieHeader || '').split(';').find((part) => part.trim().startsWith(`${name}=`));
  if (!pair) {
    return '';
  }
  const value = pair.slice(pair.indexOf('=') + 1).trim();
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function serializeCookie(name, value, options = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];

  if (options.path) {
    parts.push(`Path=${options.path}`);
  }
  if (options.httpOnly) {
    parts.push('HttpOnly');
  }
  if (options.sameSite) {
    parts.push(`SameSite=${options.sameSite}`);
  }
  if (options.secure) {
    parts.push('Secure');
  }
  if (typeof options.maxAge === 'number') {
    parts.push(`Max-Age=${Math.floor(options.maxAge)}`);
  }

  return parts.join('; ');
}

function normalizeIp(ip) {
  if (!ip || typeof ip !== 'string') {
    return '';
  }

  const value = ip.trim();
  if (!value) {
    return '';
  }

  if (value.startsWith('::ffff:')) {
    return value.slice(7);
  }

  return value;
}

function getClientIp(req) {
  // Railway appends its own relay to X-Forwarded-For, so req.ip is an address
  // shared by many visitors there. X-Real-IP is the header it documents for them.
  if (req.app.get('trust real ip')) {
    const realIp = normalizeIp(req.get('X-Real-IP'));
    if (net.isIP(realIp)) {
      return realIp;
    }
  }

  return normalizeIp(req.ip || req.socket?.remoteAddress || '');
}

// One device can change address at will inside its IPv6 /64, and one household often
// holds a whole /56: short limits count the first, daily limits the second.
function getClientNetwork(req, prefix = 64) {
  const ip = getClientIp(req);
  if (!net.isIPv6(ip)) {
    return ip;
  }

  const [head, tail = ''] = ip.split('%')[0].toLowerCase().split('::');
  const before = head ? head.split(':') : [];
  const after = tail ? tail.split(':') : [];
  const missing = ip.includes('::') ? 8 - before.length - after.length : 0;
  const groups = [...before, ...Array(Math.max(missing, 0)).fill('0'), ...after];
  const network = groups.slice(0, 4).map((group, index) => {
    const kept = Math.min(16, Math.max(0, prefix - index * 16));
    return (Number.parseInt(group, 16) & (0xffff << (16 - kept)) & 0xffff).toString(16);
  });
  return `${network.join(':')}::/${prefix}`;
}

function initDb(db) {
  // Overwrite deleted signals on disk instead of only unlinking them.
  db.pragma('secure_delete = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      country TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id INTEGER NOT NULL,
      reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (message_id) REFERENCES messages(id)
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_counts (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      started_at INTEGER NOT NULL
    ) WITHOUT ROWID
  `);

  // All or nothing: an interrupted migration must not leave a reported signal visible.
  db.transaction(() => {
    const columnsOf = (table) => new Set(db.pragma(`table_info(${table})`).map((column) => column.name));
    const reports = columnsOf('reports');
    const messages = columnsOf('messages');
    if (!reports.has('reporter_hash')) {
      db.exec('ALTER TABLE reports ADD COLUMN reporter_hash TEXT');
    }
    if (!reports.has('resolved_at')) {
      db.exec('ALTER TABLE reports ADD COLUMN resolved_at DATETIME');
    }
    if (!messages.has('received_count')) {
      db.exec('ALTER TABLE messages ADD COLUMN received_count INTEGER NOT NULL DEFAULT 0');
    }
    if (!messages.has('owner_hash')) {
      db.exec('ALTER TABLE messages ADD COLUMN owner_hash TEXT');
    }
    if (!messages.has('reviewed_at')) {
      db.exec('ALTER TABLE messages ADD COLUMN reviewed_at DATETIME');
    }
    if (!messages.has('status')) {
      db.exec("ALTER TABLE messages ADD COLUMN status TEXT NOT NULL DEFAULT 'visible'");
      // Signals reported under the former three-report rule go to review too.
      db.exec("UPDATE messages SET status = 'hidden' WHERE id IN (SELECT message_id FROM reports)");
    }
  })();

  db.exec('CREATE INDEX IF NOT EXISTS idx_reports_message_id ON reports(message_id)');
  db.exec('CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at)');
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_reporter
    ON reports(message_id, reporter_hash)
    WHERE reporter_hash IS NOT NULL
  `);

  db.exec('CREATE INDEX IF NOT EXISTS idx_messages_owner_hash ON messages(owner_hash)');

  const isoDate = (column) => `strftime('%Y-%m-%dT%H:%M:%SZ', ${column})`;

  const stmts = {
    insertMessage: db.prepare('INSERT INTO messages (content, owner_hash) VALUES (?, ?)'),
    getCreatedAt: db.prepare(`SELECT ${isoDate('created_at')} AS created_at FROM messages WHERE id = ?`),
    // Least received first, so that every signal ends up being read by someone.
    pickMessage: db.prepare(`
      SELECT id, content, ${isoDate('created_at')} AS created_at
      FROM messages
      WHERE status = 'visible'
        AND id NOT IN (SELECT value FROM json_each(?))
        AND (owner_hash IS NULL OR owner_hash <> ?)
      ORDER BY received_count ASC, RANDOM()
      LIMIT 1
    `),
    markReceived: db.prepare('UPDATE messages SET received_count = received_count + 1 WHERE id = ?'),
    ownMessages: db.prepare(`
      SELECT id, content, status, received_count, ${isoDate('created_at')} AS created_at
      FROM messages
      WHERE owner_hash = ?
      ORDER BY created_at DESC, id DESC
      LIMIT ${OWN_SIGNALS_MAX}
    `),
    countMessages: db.prepare("SELECT COUNT(*) as total FROM messages WHERE status = 'visible'"),
    getModerationState: db.prepare('SELECT id, status, reviewed_at FROM messages WHERE id = ?'),
    hideMessage: db.prepare("UPDATE messages SET status = 'hidden' WHERE id = ?"),
    restoreMessage: db.prepare("UPDATE messages SET status = 'visible', reviewed_at = CURRENT_TIMESTAMP WHERE id = ?"),
    insertReport: db.prepare('INSERT INTO reports (message_id, reason, reporter_hash) VALUES (?, ?, ?)'),
    deleteReports: db.prepare('DELETE FROM reports WHERE message_id = ?'),
    // Kept after a restore, so that the same person cannot report the signal again.
    resolveReports: db.prepare('UPDATE reports SET resolved_at = CURRENT_TIMESTAMP WHERE message_id = ? AND resolved_at IS NULL'),
    deleteMessage: db.prepare('DELETE FROM messages WHERE id = ?'),
    reviewQueue: db.prepare(`
      SELECT m.id, m.content, m.status, m.received_count,
        ${isoDate('m.created_at')} AS created_at,
        COUNT(r.id) AS report_count,
        ${isoDate('MAX(r.created_at)')} AS reported_at
      FROM messages m
      LEFT JOIN reports r ON r.message_id = m.id AND r.resolved_at IS NULL
      WHERE m.status = 'hidden' OR r.id IS NOT NULL
      GROUP BY m.id
      ORDER BY m.status = 'hidden' DESC, reported_at DESC
    `),
    healthCheck: db.prepare('SELECT 1'),
  };

  let total = null;
  const countVisible = () => {
    total ??= stmts.countMessages.get().total;
    return total;
  };
  const addMessage = (content, ownerHash) => {
    total = null;
    return Number(stmts.insertMessage.run(content, ownerHash).lastInsertRowid);
  };

  const receiveMessage = db.transaction((excludeIds, ownerHash) => {
    const message = stmts.pickMessage.get(JSON.stringify(excludeIds), ownerHash || '');
    if (message) {
      stmts.markReceived.run(message.id);
    }
    return message || null;
  });

  let hiddenRecently = [];
  function mayHide() {
    const hourAgo = Date.now() - 60 * 60 * 1000;
    hiddenRecently = hiddenRecently.filter((time) => time > hourAgo);
    if (hiddenRecently.length >= HIDDEN_PER_HOUR_MAX) {
      return false;
    }
    hiddenRecently.push(Date.now());
    return true;
  }

  // One report hides a signal until the owner has reviewed it. Once restored,
  // it stays visible: later reports only put it back in the review queue.
  const reportMessage = db.transaction((messageId, reason, reporterHash) => {
    const message = stmts.getModerationState.get(messageId);
    if (!message) {
      return { notFound: true };
    }

    try {
      stmts.insertReport.run(messageId, reason, reporterHash);
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return { duplicate: true };
      }
      throw error;
    }

    const alreadyHidden = message.status === 'hidden';
    const hidden = alreadyHidden || (!message.reviewed_at && mayHide());
    if (hidden && !alreadyHidden) {
      stmts.hideMessage.run(messageId);
      total = null;
    }
    return { hidden };
  });

  const reviewMessage = db.transaction((messageId, action) => {
    if (!stmts.getModerationState.get(messageId)) {
      return false;
    }
    if (action === 'delete') {
      stmts.deleteReports.run(messageId);
      stmts.deleteMessage.run(messageId);
    } else {
      stmts.resolveReports.run(messageId);
      stmts.restoreMessage.run(messageId);
    }
    total = null;
    return true;
  });

  return { addMessage, countVisible, receiveMessage, reportMessage, reviewMessage, stmts };
}

function createReportNotifier({ fetchImpl = global.fetch, publicUrl, webhookUrl }) {
  if (!webhookUrl || !webhookUrl.startsWith('https://')) {
    return async () => false;
  }

  const link = URL.canParse('/admin', publicUrl) ? new URL('/admin', publicUrl).href : 'page /admin';

  // The signal's own words never leave the server: the alert only points to the page.
  return async function notifyReport(messageId, hidden) {
    const state = hidden ? 'signalé et masqué' : 'signalé de nouveau, toujours visible';
    try {
      const response = await fetchImpl(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `Echo : signal n° ${messageId} ${state}. À relire : ${link}` }),
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) {
        console.error(`Report notification refused: HTTP ${response.status}`);
      }
      return response.ok;
    } catch (error) {
      console.error('Report notification failed:', error.name);
      return false;
    }
  };
}

function buildApp(options) {
  const {
    adminToken,
    appSecret,
    db,
    fetchImpl,
    historicalSignals,
    publicUrl,
    reportWebhookUrl,
    secureCookies,
    trustProxy,
    trustRealIp
  } = options;

  const { addMessage, countVisible, receiveMessage, reportMessage, reviewMessage, stmts } = initDb(db);
  const notifyReport = createReportNotifier({ fetchImpl, publicUrl, webhookUrl: reportWebhookUrl });
  const adminEnabled = typeof adminToken === 'string' && adminToken.length >= ADMIN_TOKEN_MIN_LENGTH;
  // Derived from both secrets: changing ADMIN_TOKEN closes every open session.
  const adminSecret = adminEnabled ? signValue(appSecret, `admin:${adminToken}`) : null;
  const rateLimiterWrite = createRateLimiter({ window: 2 * 60 * 1000, max: 5 });
  const rateLimiterRead = createRateLimiter({ window: 60 * 1000, max: 30 });
  const rateLimiterReport = createRateLimiter({ window: 10 * 60 * 1000, max: 5 });
  const rateLimiterLogin = createRateLimiter({ window: 15 * 60 * 1000, max: 10 });
  const rateLimiterAdmin = createRateLimiter({ window: 60 * 1000, max: 120 });
  const rateLimiterWriteDaily = createDailyLimiter({ db, max: DAILY_MESSAGES, name: 'message', secret: appSecret });
  const rateLimiterReportDaily = createDailyLimiter({ db, max: DAILY_REPORTS, name: 'report', secret: appSecret });
  // Signing out or restarting closes every session, including a copied cookie.
  let sessionsClosedAt = Date.now();

  const app = express();
  app.set('trust proxy', trustProxy);
  app.set('trust real ip', trustRealIp);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        fontSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        manifestSrc: ["'self'"],
        workerSrc: ["'self'"],
        requireTrustedTypesFor: ["'script'"],
        trustedTypes: ['echo'],
        upgradeInsecureRequests: []
      }
    },
    crossOriginEmbedderPolicy: { policy: 'require-corp' },
    referrerPolicy: { policy: 'no-referrer' },
    xFrameOptions: { action: 'deny' }
  }));
  app.use((req, res, next) => {
    res.set('Permissions-Policy', PERMISSIONS_POLICY);
    next();
  });

  app.disable('x-powered-by');
  app.use(compression());

  // Nothing outside this site has a reason to write here. Browsers always send
  // Sec-Fetch-Site; scripts that omit it carry no visitor's cookies.
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('Sec-Fetch-Site');
    if (origin && origin !== 'same-origin' && !['GET', 'HEAD'].includes(req.method)) {
      return res.status(403).json({ error: 'Cross-site requests are not allowed' });
    }
    return next();
  });
  app.use(express.json({ limit: '10kb' }));

  app.get('/.well-known/security.txt', (req, res) => {
    const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();
    res.type('text/plain').send(`Contact: ${SECURITY_CONTACT}\nExpires: ${expires}\nPreferred-Languages: fr, en\n`);
  });

  app.get(['/admin', '/admin.html'], (req, res) => {
    if (!adminEnabled) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.set('X-Robots-Tag', 'noindex');
    res.set('Cache-Control', 'no-cache');
    return res.type('html').send(ADMIN_PAGE);
  });

  app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: '1d',
    etag: true,
    setHeaders(res, filePath) {
      // HTML and the service worker must revalidate on every request,
      // otherwise browsers and the CDN pin old asset versions for a day.
      if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
        res.set('Cache-Control', 'no-cache');
        return;
      }
      // Asked under another version number, a file must not be kept under that name:
      // the CDN would go on serving it once that version is really out.
      const { v } = res.req.query;
      if (v !== undefined && v !== ASSET_VERSION) {
        res.set('Cache-Control', 'no-store');
      }
    }
  }));

  function getOwnerHash(req) {
    const key = req.get(OWNER_KEY_HEADER);
    return key && OWNER_KEY_PATTERN.test(key) ? signValue(appSecret, `owner:${key}`) : null;
  }

  function getReportToken(messageId) {
    return signValue(appSecret, `report:${messageId}`);
  }

  // People first. Historical transmissions only fill an otherwise empty sky,
  // and are never counted with the visitors' signals.
  function pickSignal(exclude, ownerHash, ownId) {
    const seen = Array.isArray(exclude) ? exclude.slice(-EXCLUDE_MAX) : [];
    const seenIds = seen.filter((id) => Number.isInteger(id) && id > 0);
    if (ownId) {
      seenIds.push(ownId);
    }

    const message = receiveMessage(seenIds, ownerHash);
    if (message) {
      return { kind: 'person', ...message, reportToken: getReportToken(message.id) };
    }

    const remaining = historicalSignals.filter((signal) => !seen.includes(signal.id));
    if (remaining.length === 0) {
      return null;
    }
    return { kind: 'historical', ...remaining[crypto.randomInt(remaining.length)] };
  }

  app.post('/api/message', rateLimiterWrite, rateLimiterWriteDaily, (req, res) => {
    const { content, exclude } = req.body || {};

    if (typeof content !== 'string') {
      return res.status(400).json({ code: 'empty', error: 'Message content is required' });
    }

    const trimmedContent = cleanText(content);
    if (!VISIBLE_CHARACTER.test(trimmedContent)) {
      return res.status(400).json({ code: 'empty', error: 'Message cannot be empty' });
    }

    if (trimmedContent.length > MESSAGE_MAX_LENGTH) {
      return res.status(400).json({
        code: 'long',
        error: `Message cannot exceed ${MESSAGE_MAX_LENGTH} characters`
      });
    }

    if (containsLink(trimmedContent)) {
      return res.status(400).json({ code: 'link', error: 'Links are not allowed in signals' });
    }

    try {
      const ownerHash = getOwnerHash(req);
      const messageId = addMessage(trimmedContent, ownerHash);

      return res.status(201).json({
        success: true,
        id: messageId,
        created_at: stmts.getCreatedAt.get(messageId).created_at,
        received: pickSignal(exclude, ownerHash, messageId)
      });

    } catch (error) {
      console.error('Error saving message:', error);
      return res.status(500).json({ error: 'Error sending message' });
    }
  });

  app.post('/api/signals', rateLimiterRead, (req, res) => {
    const ownerHash = getOwnerHash(req);
    if (!ownerHash) {
      return res.status(400).json({ error: 'A valid key is required' });
    }

    try {
      return res.json({ signals: stmts.ownMessages.all(ownerHash) });
    } catch (error) {
      console.error('Error fetching own signals:', error);
      return res.status(500).json({ error: 'Error fetching signals' });
    }
  });

  app.post('/api/report', rateLimiterReport, rateLimiterReportDaily, (req, res) => {
    const { messageId, reason, reportToken } = req.body || {};

    if (!Number.isInteger(messageId) || messageId <= 0) {
      return res.status(400).json({ error: 'Valid message ID is required' });
    }

    // Only someone who actually received a signal can take it down.
    if (typeof reportToken !== 'string' || !safeEqual(reportToken, getReportToken(messageId))) {
      return res.status(403).json({ error: 'Only a signal you received can be reported' });
    }

    const trimmedReason = typeof reason === 'string' ? cleanText(reason) : null;
    if (trimmedReason && trimmedReason.length > 500) {
      return res.status(400).json({ error: 'Report reason cannot exceed 500 characters' });
    }

    try {
      const reporterHash = signValue(appSecret, `reporter:${getClientNetwork(req)}`);
      const result = reportMessage(messageId, trimmedReason || null, reporterHash);

      if (result.notFound) {
        return res.status(404).json({ error: 'Message not found' });
      }

      if (result.duplicate) {
        return res.status(409).json({
          code: 'already_reported',
          error: 'You have already reported this signal.'
        });
      }

      notifyReport(messageId, result.hidden);
      return res.status(201).json({ success: true });
    } catch (error) {
      console.error('Error saving report:', error);
      return res.status(500).json({ error: 'Error submitting report' });
    }
  });

  const admin = express.Router();

  admin.use((req, res, next) => (
    adminEnabled ? next() : res.status(404).json({ error: 'Not found' })
  ));
  admin.use(rateLimiterAdmin);

  admin.post('/session', rateLimiterLogin, (req, res) => {
    const { token } = req.body || {};
    if (typeof token !== 'string' || !safeEqual(token, adminToken)) {
      return res.status(401).json({ error: 'Wrong token' });
    }

    res.setHeader('Set-Cookie', serializeCookie(ADMIN_COOKIE_NAME, createSessionToken(adminSecret), {
      httpOnly: true,
      maxAge: ADMIN_SESSION_MAX_AGE_MS / 1000,
      path: '/api/admin',
      sameSite: 'Strict',
      secure: secureCookies
    }));
    return res.status(201).json({ success: true });
  });

  admin.use((req, res, next) => {
    const token = readCookie(req.headers.cookie, ADMIN_COOKIE_NAME);
    if (!verifySessionToken(adminSecret, token, ADMIN_SESSION_MAX_AGE_MS, sessionsClosedAt)) {
      return res.status(401).json({ error: 'Sign in first' });
    }
    return next();
  });

  admin.delete('/session', (req, res) => {
    sessionsClosedAt = Date.now() + 1;
    res.setHeader('Set-Cookie', serializeCookie(ADMIN_COOKIE_NAME, '', {
      httpOnly: true,
      maxAge: 0,
      path: '/api/admin',
      sameSite: 'Strict',
      secure: secureCookies
    }));
    return res.json({ success: true });
  });

  admin.get('/signals', (req, res) => {
    res.json({ signals: stmts.reviewQueue.all(), total: countVisible() });
  });

  admin.post('/signals/:id', (req, res) => {
    const id = Number(req.params.id);
    const { action } = req.body || {};
    if (!Number.isInteger(id) || id <= 0 || !['restore', 'delete'].includes(action)) {
      return res.status(400).json({ error: 'Expected a signal and "restore" or "delete"' });
    }
    if (!reviewMessage(id, action)) {
      return res.status(404).json({ error: 'Message not found' });
    }
    return res.json({ success: true });
  });

  app.use('/api/admin', admin);

  app.get('/api/version', (req, res) => {
    res.json({ version: pkg.version });
  });

  app.get('/api/stats', (req, res) => {
    try {
      return res.json({ total: countVisible() });
    } catch (error) {
      console.error('Error fetching stats:', error);
      return res.status(500).json({ error: 'Error fetching statistics' });
    }
  });

  app.get('/health', (req, res) => {
    try {
      stmts.healthCheck.get();
      return res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    } catch (error) {
      console.error('Health check failed:', error);
      return res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Database connection failed'
      });
    }
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }
    // A malformed request is the caller's mistake. Its error object carries the
    // raw body, so it is never logged: that would put a visitor's words in there.
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: 'Invalid request' });
    }
    console.error('Unhandled error:', err.stack || err.name);
    return res.status(500).json({ error: 'Internal server error' });
  });

  function destroy() {
    rateLimiterWrite.destroy();
    rateLimiterRead.destroy();
    rateLimiterReport.destroy();
    rateLimiterLogin.destroy();
    rateLimiterAdmin.destroy();
  }

  return {
    app,
    destroy,
    stmts
  };
}

function createApp(input = {}, maybeOptions = {}) {
  const dbProvidedDirectly = isDatabaseLike(input);
  const options = dbProvidedDirectly ? maybeOptions : (input || {});
  const port = options.port ?? process.env.PORT ?? DEFAULT_PORT;
  const trustProxy = options.trustProxy ?? parseTrustProxy(process.env.TRUST_PROXY);
  const trustRealIp = options.trustRealIp ?? Boolean(process.env.RAILWAY_ENVIRONMENT_NAME);
  const adminToken = options.adminToken ?? process.env.ADMIN_TOKEN ?? '';
  const publicUrl = options.publicUrl ?? process.env.PUBLIC_URL ?? '';
  const reportWebhookUrl = options.reportWebhookUrl ?? process.env.REPORT_WEBHOOK_URL ?? '';
  const secureCookies = options.secureCookies ?? process.env.NODE_ENV === 'production';

  let db = dbProvidedDirectly ? input : options.db;
  let dbPath = options.dbPath || null;
  let ownsDb = false;
  let appSecret = options.appSecret || null;

  if (!db) {
    const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, 'data');
    ensureDataDir(dataDir);
    dbPath = path.join(dataDir, 'messages.db');
    db = new Database(dbPath);
    ownsDb = true;

    if (!appSecret) {
      appSecret = loadOrCreateSecret(path.join(dataDir, APP_SECRET_FILE));
    }
  }

  if (!appSecret) {
    appSecret = crypto.randomBytes(32).toString('hex');
  }

  const built = buildApp({
    adminToken,
    appSecret,
    db,
    fetchImpl: options.fetchImpl,
    historicalSignals: options.historicalSignals ?? HISTORICAL_SIGNALS,
    publicUrl,
    reportWebhookUrl,
    secureCookies,
    trustProxy,
    trustRealIp
  });

  let server = null;

  async function start(listenPort = port) {
    if (server) {
      return server;
    }

    server = await new Promise((resolve, reject) => {
      const instance = built.app.listen(listenPort, (error) => (
        error ? reject(error) : resolve(instance)
      ));
      // Every request fits in 10 kB: a slow one is a stuck or hostile client.
      instance.headersTimeout = 10 * 1000;
      instance.requestTimeout = 15 * 1000;
    });

    return server;
  }

  async function close() {
    built.destroy();

    if (server) {
      await new Promise((resolve) => server.close(resolve));
      server = null;
    }

    if (ownsDb) {
      try {
        db.close();
      } catch {
        // Ignore duplicate close attempts during shutdown.
      }
    }
  }

  return {
    app: built.app,
    close,
    db,
    dbPath,
    start,
    stmts: built.stmts
  };
}

async function main() {
  // The database and the secret are readable by this process only.
  process.umask(0o077);
  const instance = createApp();
  const server = await instance.start();
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : DEFAULT_PORT;

  console.log(`Echo server listening on port ${port}`);
  console.log(`Database: ${instance.dbPath}`);

  async function shutdown() {
    const forceExit = setTimeout(() => process.exit(1), 5000);
    forceExit.unref?.();

    try {
      await instance.close();
      process.exit(0);
    } catch {
      process.exit(1);
    }
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

module.exports = {
  ADMIN_COOKIE_NAME,
  createApp,
  parseTrustProxy
};
