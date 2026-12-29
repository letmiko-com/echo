(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const when = (iso) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

  async function call(path, method = 'GET', body) {
    const response = await fetch(`/api/admin${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body && JSON.stringify(body)
    });
    return { data: await response.json().catch(() => ({})), ok: response.ok, status: response.status };
  }

  function say(text) { $('status').textContent = text; }

  function button(text, className, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `cta ${className}`;
    el.textContent = text;
    el.addEventListener('click', () => action(el));
    return el;
  }

  function paragraph(className, ...parts) {
    const el = document.createElement('p');
    el.className = className;
    parts.forEach((part) => {
      const span = document.createElement('span');
      span.textContent = part;
      el.append(span, ' ');
    });
    return el;
  }

  function render(signal) {
    const item = document.createElement('li');
    const choices = document.createElement('div');
    choices.className = 'choices';
    choices.append(
      button(signal.status === 'hidden' ? 'Restaurer' : 'Garder visible', '', () => review(signal.id, 'restore')),
      // Deleting cannot be undone: the first press only asks.
      button('Supprimer', 'plain', (el) => {
        if (el.dataset.sure) { review(signal.id, 'delete'); return; }
        el.dataset.sure = 'yes';
        el.textContent = 'Supprimer définitivement ?';
        el.className = 'cta danger';
      })
    );
    item.append(
      paragraph('words', signal.content),
      paragraph(
        'facts',
        signal.status === 'hidden' ? 'Masqué' : 'Visible',
        `Envoyé le ${when(signal.created_at)}`,
        ...(signal.report_count ? [`${signal.report_count} signalement${signal.report_count > 1 ? 's' : ''}, le dernier le ${when(signal.reported_at)}`] : []),
        `Reçu ${signal.received_count} fois`
      ),
      choices
    );
    return item;
  }

  async function review(id, action) {
    const { ok, status } = await call(`/signals/${id}`, 'POST', { action });
    if (!ok && status !== 404 && status !== 401) { say('L’action a échoué. Réessaie.'); return; }
    load();
  }

  async function load() {
    const { data, ok, status } = await call('/signals').catch(() => ({ data: {}, ok: false, status: 0 }));
    $('login').hidden = status !== 401;
    $('leave').hidden = !ok;
    $('signals').replaceChildren(...(ok ? data.signals.map(render) : []));
    if (ok) {
      const n = data.signals.length;
      say(`${n ? `${n} à relire` : 'Rien à relire'}. ${data.total} signaux en route.`);
    } else {
      say(status === 401 ? '' : 'Le serveur ne répond pas. Recharge la page.');
      if (status === 401) { $('token').focus(); }
    }
  }

  $('login').addEventListener('submit', async (event) => {
    event.preventDefault();
    const { ok, status } = await call('/session', 'POST', { token: $('token').value });
    $('token').value = '';
    if (ok) { load(); } else { say(status === 429 ? 'Trop d’essais. Attends un quart d’heure.' : 'Jeton refusé.'); }
  });
  $('leave').addEventListener('click', async () => { await call('/session', 'DELETE'); load(); });

  load();
})();
