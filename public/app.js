(function () {
  'use strict';

  const LIGHT_KM_PER_SECOND = 299792.458;
  const YEAR_SECONDS = 31557600;
  const MAX_LENGTH = 140;
  const SEEN_MAX = 500;
  const STEP_MS = 1050;
  // Light-time in seconds to the Moon, Jupiter, Saturn, Neptune, the place where Voyager 1
  // photographed the Earth as a dot, and past Voyager 1 itself (one light-day in November 2026,
  // about half an hour more every year).
  const LANDMARKS = [1.3, 2595, 4766, 15005, 20194, 93600];

  const texts = window.ECHO_I18N;
  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Storage: every read can fail (private mode, blocked storage), none is vital. */
  const memory = {};
  const store = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return memory[key] ?? null; }
    },
    set(key, value) {
      memory[key] = value;
      try { localStorage.setItem(key, value); } catch { /* Kept for this visit only. */ }
    }
  };
  ['echo_personal_stats', 'echo_reported_ids', 'echo_install_dismissed'].forEach((key) => {
    try { localStorage.removeItem(key); } catch { /* Nothing to clean. */ }
  });

  function readSeen() {
    try {
      const list = JSON.parse(store.get('echo_seen'));
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function remember(id) {
    store.set('echo_seen', JSON.stringify([...readSeen(), id].slice(-SEEN_MAX)));
  }

  // The private key that follows one's own signals. The server only keeps its fingerprint.
  function ownKey(create) {
    let key = store.get('echo_key');
    if (!key && create) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      key = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      store.set('echo_key', key);
    }
    return key;
  }

  /* Words and numbers */
  let lang = pickLanguage();
  let received = null;
  let own = null;
  let blockedUntil = 0;

  function pickLanguage() {
    const wanted = [store.get('echo_lang'), ...(navigator.languages || [navigator.language || 'en'])];
    return wanted.map((tag) => String(tag || '').slice(0, 2).toLowerCase()).find((tag) => Object.hasOwn(texts, tag)) || 'en';
  }

  function t(path, values = {}) {
    const text = path.split('.').reduce((node, part) => node[part], texts[lang]);
    return text.replace(/\{(\w+)\}/g, (hole, name) => values[name] ?? hole);
  }

  function plural(path, n) {
    const form = new Intl.PluralRules(lang).select(n) === 'one' ? 0 : 1;
    return t(`${path}.${form}`, { n: number(n) });
  }

  function number(value, digits = 0) {
    return new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(value);
  }

  function age(iso) {
    return Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  }

  // Distance is always the age of the signal multiplied by the speed of light.
  function distance(iso) {
    const seconds = age(iso);
    if (seconds >= 2 * YEAR_SECONDS) {
      return t('ly', { n: number(seconds / YEAR_SECONDS, 1) });
    }
    const km = seconds * LIGHT_KM_PER_SECOND;
    const units = texts[lang].units;
    // From twice the unit up, so that no language has to say "1 billion".
    const [size, text] = units.find(([unit]) => km >= 2 * unit) || units[units.length - 1];
    const value = km / size;
    return text.replace('{n}', number(value, value < 100 && size > 1 ? 1 : 0));
  }

  function day(iso) {
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
  }

  function wait(seconds) {
    const [size, unit] = seconds > 5400 ? [3600, 'hour'] : seconds > 60 ? [60, 'minute'] : [1, 'second'];
    return new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).format(Math.ceil(seconds / size));
  }

  // Chinese and Japanese need their own line height and spacing, whatever the page language.
  function write(el, words, tag = '') {
    el.textContent = words;
    el.lang = tag || (/[\u3040-\u30ff]/.test(words) ? 'ja' : /[\u3400-\u9fff]/.test(words) ? 'zh' : '');
  }

  function translate() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-t-alt]').forEach((el) => { el.alt = t(el.dataset.tAlt); });
    document.querySelectorAll('[data-t-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.tPlaceholder); });
    document.querySelectorAll('[data-t-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tLabel)); });
    $('lang').value = lang;
    explain();
    count();
    showTotal();
    if (received) { showSignal(); }
    if (!$('mine').hidden) { showOwn(); }
  }

  /* Server */
  async function call(path, body, { method = 'POST', withKey = false } = {}) {
    const headers = body ? { 'Content-Type': 'application/json' } : {};
    if (withKey && ownKey()) { headers['X-Echo-Key'] = ownKey(); }
    const response = await fetch(path, {
      method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(12000)
    });
    const data = await response.json().catch(() => ({}));
    return { data, ok: response.ok, retryAfter: Number(response.headers.get('Retry-After')), status: response.status };
  }

  let total = null;
  function showTotal() {
    $('total').hidden = !total;
    if (total) { $('total').textContent = plural('foot.total', total); }
  }

  async function loadTotal() {
    try {
      const { data, ok } = await call('/api/stats', null, { method: 'GET' });
      if (ok) { total = data.total; showTotal(); }
    } catch { /* The page works without it. */ }
  }

  /* Views */
  function show(view, focus) {
    ['home', 'signal', 'mine'].forEach((id) => { $(id).hidden = id !== view; });
    $('voyage').hidden = view === 'mine';
    watchBar();
    focus?.focus({ preventScroll: true });
  }

  function jump(top) {
    window.scrollTo({ behavior: 'instant', top });
  }

  function route() {
    const place = location.hash;
    if (place === '#mine') {
      show('mine', $('mine-title'));
      jump(0);
      showOwn();
    } else if (place === '#signal' && received) {
      show('signal', $('text'));
      jump(0);
    } else {
      show('home');
      if (place === '#voyage') { $('voyage').scrollIntoView(); } else { jump(0); }
    }
  }

  function watchBar() {
    $('nav').classList.toggle('over', window.scrollY > (($('mine').hidden) ? window.innerHeight * .5 : 8));
  }

  /* Sending */
  let busy = false;
  let unblock = null;

  // Browsers without field-sizing need the field to be stretched by hand.
  const stretches = CSS.supports('field-sizing', 'content');

  function count() {
    if (!stretches) {
      $('message').style.height = 'auto';
      $('message').style.height = `${$('message').scrollHeight}px`;
    }
    $('count').textContent = plural('home.left', MAX_LENGTH - $('message').value.length);
  }

  function showError(key, values) {
    $('error').textContent = key ? t(`err.${key}`, values) : '';
    $('form').classList.toggle('wrong', Boolean(key));
    $('message').setAttribute('aria-invalid', String(Boolean(key)));
  }

  // What currently prevents sending, if anything.
  function explain() {
    const left = Math.ceil((blockedUntil - Date.now()) / 1000);
    if (left > 0) { showError('limit', { t: wait(left) }); } else { showError(navigator.onLine ? null : 'offline'); }
  }

  function refreshSend() {
    const blocked = Date.now() < blockedUntil;
    $('send').disabled = busy || blocked;
    $('send').textContent = t(busy ? 'home.sending' : 'home.send');
    $('message').readOnly = busy;
  }

  function block(seconds) {
    blockedUntil = Date.now() + seconds * 1000;
    explain();
    clearTimeout(unblock);
    unblock = setTimeout(() => { explain(); refreshSend(); }, seconds * 1000);
  }

  async function submit(event) {
    event.preventDefault();
    const content = $('message').value.trim();
    if (busy || Date.now() < blockedUntil) { return; }
    if (!content) { showError('empty'); $('message').focus(); return; }
    if (!navigator.onLine) { showError('offline'); return; }

    showError(null);
    ownKey(true);
    busy = true;
    refreshSend();
    let failure = null;
    try {
      const answer = await call('/api/message', { content, exclude: readSeen() }, { withKey: true });
      if (answer.ok) {
        received = answer.data.received || { kind: 'empty' };
        if (received.id) { remember(received.id); }
      } else if (answer.status === 429) {
        block(answer.retryAfter > 0 ? answer.retryAfter : 120);
        failure = 'limit';
      } else {
        failure = ['empty', 'link', 'long'].includes(answer.data.code) ? answer.data.code : 'server';
        showError(failure);
      }
    } catch {
      failure = 'net';
      showError(failure);
    }
    busy = false;
    refreshSend();
    if (failure) {
      if (failure !== 'limit') { $('message').focus(); }
      return;
    }

    $('message').value = '';
    count();
    loadTotal();
    showSignal();
    playDeparture();
    await sail(content);
    arrive();
  }

  /* The voyage */
  let endSail = null;

  function prepareSail() {
    if (!calm.matches) {
      $('trip').querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    }
  }

  function sail(words) {
    if (calm.matches) { return Promise.resolve(); }
    return new Promise((resolve) => {
      const images = [...$('trip').querySelectorAll('img')];
      const animations = [];
      const behind = document.querySelectorAll('header, main, footer');
      let frame = 0;

      write($('fly'), words);
      $('trip').hidden = false;
      $('skip').hidden = false;
      behind.forEach((el) => { el.inert = true; });
      document.body.classList.add('sailing');
      $('skip').focus({ preventScroll: true });

      images.forEach((img, index) => {
        animations.push(img.animate([
          { opacity: index ? 0 : 1, transform: `scale(${index ? 1.45 : 1})`, easing: 'cubic-bezier(.2,.7,.2,1)' },
          { opacity: 1, transform: `scale(${index ? 1.12 : 1.05})`, offset: .24 },
          { opacity: 1, transform: 'scale(1.02)', offset: .66 },
          { opacity: 0, transform: 'scale(1)' }
        ], { delay: index * STEP_MS - (index ? STEP_MS * .12 : 0), duration: STEP_MS * 1.7, fill: 'both' }));
      });
      const flight = $('fly').animate([
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 1, transform: 'scale(.42)', offset: .3 },
        { opacity: 1, transform: 'scale(.1)', offset: .7 },
        { opacity: 0, transform: 'scale(.008)' }
      ], { duration: STEP_MS * images.length, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' });
      animations.push(flight);

      (function tick() {
        const stop = Math.min(images.length - 1, Math.floor((flight.currentTime || 0) / STEP_MS));
        const label = t(`trip.${stop}`);
        if ($('clock').textContent !== label) { $('clock').textContent = label; }
        frame = requestAnimationFrame(tick);
      })();

      endSail = () => {
        endSail = null;
        cancelAnimationFrame(frame);
        animations.forEach((animation) => { animation.onfinish = null; animation.cancel(); });
        $('trip').hidden = true;
        $('skip').hidden = true;
        behind.forEach((el) => { el.inert = false; });
        document.body.classList.remove('sailing');
        resolve();
      };
      flight.onfinish = () => endSail?.();
    });
  }

  /* Receiving */
  function arrive() {
    if (location.hash === '#signal') { route(); } else { location.hash = '#signal'; }
    playArrival();
    if (!calm.matches) {
      $('signal').querySelector('.copy').animate(
        [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }],
        { duration: 900, easing: 'cubic-bezier(.16, 1, .3, 1)' }
      );
    }
  }

  function showSignal() {
    const { by, content, created_at: sentAt, gloss, kind, source } = received;
    const old = kind === 'historical';
    const empty = kind === 'empty';
    write($('text'), empty ? t('got.emptyTitle') : content, received.lang || (empty ? lang : ''));
    $('gloss').hidden = !gloss;
    $('gloss').textContent = gloss?.[lang] || '';
    $('byline').hidden = !old;
    $('byline').textContent = old ? `${by}, ${day(sentAt)}` : '';
    if (empty) {
      $('where').textContent = t('got.empty');
    } else {
      // The distance is the one fact only Echo knows: it stands out from its sentence.
      const far = document.createElement('strong');
      far.textContent = distance(sentAt);
      const [before, after] = t(old ? 'got.whereOld' : 'got.where', { date: day(sentAt) }).split('{dist}');
      $('where').replaceChildren(old ? `${t('got.historical')} ` : '', before, far, after);
    }
    $('source').hidden = !old;
    if (old) { $('source').href = source; }
    $('report').hidden = kind !== 'person';
    $('report-status').textContent = received.reported ? t('got.done') : '';
    $('report-ask').hidden = Boolean(received.reported);
    $('report-confirm').hidden = true;
  }

  function askReport(open) {
    $('report-ask').hidden = open;
    $('report-confirm').hidden = !open;
    (open ? $('report-yes') : $('report-ask')).focus();
  }

  async function report() {
    const target = received;
    $('report-yes').disabled = true;
    try {
      const { ok, status } = await call('/api/report', { messageId: target.id, reportToken: target.reportToken });
      if (ok || status === 409 || status === 404) {
        target.reported = true;
        if (received === target) { showSignal(); }
      } else {
        $('report-status').textContent = t('err.server');
      }
    } catch {
      $('report-status').textContent = t('err.net');
    }
    $('report-yes').disabled = false;
  }

  /* One's own signals */
  async function showOwn() {
    if (!ownKey()) { own = []; }
    renderOwn();
    if (!ownKey()) { return; }
    try {
      const { data, ok } = await call('/api/signals', null, { withKey: true });
      if (ok) { own = data.signals; renderOwn(); } else if (!own) { $('mine-note').textContent = t('err.server'); }
    } catch {
      if (!own) { $('mine-note').textContent = t('err.net'); }
    }
  }

  function line(className, ...children) {
    const el = document.createElement('p');
    el.className = className;
    el.append(...children);
    return el;
  }

  function fact(text) {
    const el = document.createElement('span');
    el.textContent = text;
    return el;
  }

  function renderOwn() {
    $('signals').replaceChildren(...(own || []).map((signal) => {
      const item = document.createElement('li');
      const words = line('words');
      write(words, signal.content);
      words.dir = 'auto';
      const far = line('far');
      far.dataset.since = signal.created_at;
      const seen = signal.status === 'hidden'
        ? t('mine.hidden')
        : signal.received_count ? plural('mine.got', signal.received_count) : t('mine.got0');
      item.append(words, far, line('facts', fact(t('mine.sent', { date: day(signal.created_at) })), ' ', fact(seen)));
      return item;
    }));
    $('mine-note').textContent = own ? t(own.length ? 'mine.warn' : 'mine.none') : '';
    tickOwn();
  }

  function tickOwn() {
    $('signals').querySelectorAll('.far').forEach((el) => {
      const seconds = age(el.dataset.since);
      const passed = LANDMARKS.filter((limit) => seconds >= limit).length;
      el.textContent = `${number(Math.round(seconds * LIGHT_KM_PER_SECOND))} km. ${t(`mine.at.${passed}`)}`;
    });
  }

  /* Sound: two short notes, only after a press */
  let audio = null;
  let soundOn = store.get('echo_sound') !== 'false';

  function note({ from, length, to, type, volume }) {
    if (!soundOn || !window.AudioContext) { return; }
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') { audio.resume(); }
      const now = audio.currentTime;
      const voice = audio.createOscillator();
      const gain = audio.createGain();
      voice.type = type;
      voice.frequency.setValueAtTime(from, now);
      voice.frequency.exponentialRampToValueAtTime(to, now + length * .85);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + .06);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      voice.connect(gain).connect(audio.destination);
      voice.start(now);
      voice.stop(now + length);
    } catch { /* Sound is optional. */ }
  }

  function playDeparture() {
    note({ from: 220, length: .8, to: 880, type: 'sine', volume: .1 });
    note({ from: 330, length: .6, to: 660, type: 'triangle', volume: .05 });
  }

  function playArrival() {
    note({ from: 65, length: 1.5, to: 55, type: 'sine', volume: .16 });
    note({ from: 220, length: 1.1, to: 165, type: 'triangle', volume: .1 });
  }

  function showSound() {
    $('sound').setAttribute('aria-pressed', String(soundOn));
  }

  /* Wiring */
  Object.entries(texts).forEach(([tag, { name }]) => $('lang').add(new Option(name, tag)));
  $('lang').addEventListener('change', () => { lang = $('lang').value; store.set('echo_lang', lang); translate(); refreshSend(); });
  $('sound').addEventListener('click', () => { soundOn = !soundOn; store.set('echo_sound', String(soundOn)); showSound(); });
  $('message').addEventListener('input', () => { count(); explain(); });
  $('message').addEventListener('focus', prepareSail, { once: true });
  $('message').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $('form').requestSubmit();
    }
  });
  $('form').addEventListener('submit', submit);
  $('again').addEventListener('click', () => { location.hash = ''; requestAnimationFrame(() => $('message').focus()); });
  $('report-ask').addEventListener('click', () => askReport(true));
  $('report-no').addEventListener('click', () => askReport(false));
  $('report-yes').addEventListener('click', report);
  $('skip').addEventListener('click', () => endSail?.());
  document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', () => {
    if (link.hash === location.hash || (!link.hash && !location.hash)) { route(); }
  }));
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape') { endSail?.(); } });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', watchBar, { passive: true });
  window.addEventListener('offline', explain);
  window.addEventListener('online', explain);
  setInterval(() => { if (!$('mine').hidden && !document.hidden) { tickOwn(); } }, 1000);

  showSound();
  translate();
  refreshSend();
  if (location.hash) { route(); }
  loadTotal();

  if ('serviceWorker' in navigator) {
    // The security policy only accepts script addresses vouched for here.
    const policy = window.trustedTypes?.createPolicy('echo', {
      createScriptURL(url) {
        if (url !== '/sw.js') { throw new TypeError('Unexpected script'); }
        return url;
      }
    });
    navigator.serviceWorker.register(policy ? policy.createScriptURL('/sw.js') : '/sw.js').catch(() => {});
  }
})();
