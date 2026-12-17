/* Sign-in page of HRIS with the server (port 3200).
 * The session is an HttpOnly cookie that this page cannot read. Passwords are only sent to the HRIS API and are never kept.
 * What a user may do is decided by the server; this page only shows it. */
(() => {
  'use strict';
  const app = document.getElementById('app'), toastEl = document.getElementById('toast');
  const LAST = 'hris-last-activity'; // only a time, shared by the tabs of this browser
  let me = null, csrf = '', last = 0, sent = 0, tick = 0, warned = false;

  /* ---------- helpers ---------- */
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k in n && k !== 'list') n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids.filter((x) => x !== null && x !== undefined));
    return n;
  };
  let toastT = 0;
  const toast = (t) => { toastEl.textContent = t; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.textContent = ''; }, 5000); };

  async function api(method, path, body) {
    let r, j = null;
    try {
      r = await fetch('/hris-api/' + path, {
        method, credentials: 'same-origin', cache: 'no-store', redirect: 'error',
        headers: Object.assign({ Accept: 'application/json' }, method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }),
        body: method === 'GET' ? undefined : JSON.stringify(body || {}),
      });
      j = await r.json();
    } catch {
      return { status: 0, code: 'OFFLINE', message: 'HRIS cannot be reached. Check that the HRIS server is running, then try again.' };
    }
    if (r.ok && j && j.success) return { status: r.status, data: j.data };
    const first = j && j.errors && Object.values(j.errors)[0];
    return { status: r.status, code: (j && j.code) || 'ERROR', message: (first && first[0]) || (j && j.message) || 'Something went wrong. Try again.' };
  }

  const draw = (card, focus) => { app.classList.toggle('full-page', card.classList.contains('split')); app.replaceChildren(card); const f = focus && document.getElementById(focus); if (f) f.focus(); };
  // the Informance logo (the user, 17-12-2026), the same as docs/logo/informance.svg; the colours are classes of app.css, because the
  // security policy of this page allows no style attribute and no picture in the code
  const logo = () => {
    const svg = (tag, at, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) n.setAttribute(k, at[k]); n.append(...kids); return n; };
    const bar = (x, y, h, c) => svg('rect', { x, y, width: 10.5, height: h, rx: 3, class: c });
    return svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, bar(11.5, 37, 15, 'l1'), bar(26.75, 30, 22, 'l2'), bar(42, 23, 29, 'l3'), svg('circle', { cx: 47.25, cy: 14, r: 6, class: 'l4' }));
  };
  // the sign-in page: a coloured panel with the name of the system next to the form (design A, the user, 04-12-2026)
  const hero = () => el('aside', { className: 'hero' },
    el('div', { className: 'brand' }, el('i', { ariaHidden: 'true' }, logo()), el('div', {}, el('b', {}, 'Informance HRIS'), el('span', {}, 'Human Capital Suite'))),
    el('div', {}, el('p', { className: 'claim' }, 'One system for the entire employee journey.'),
      el('ul', { className: 'chips', ariaLabel: 'Modules' }, ...['Employees', 'Organization', 'Payroll', 'THR & Bonus', 'Tax', 'Time & Leave'].map((x) => el('li', {}, x)))),
    el('p', { className: 'foot' }, 'Local server · only for your company network'));
  const brand = () => el('div', { className: 'brand' }, el('i', { ariaHidden: 'true' }, logo()), el('div', {}, el('b', {}, 'Informance'), el('span', {}, 'HRIS')));
  function password(id, label, auto) {
    const input = el('input', { id, name: id, type: 'password', autocomplete: auto, required: true, maxLength: 128 });
    const show = el('button', { type: 'button', className: 'show', 'aria-controls': id, 'aria-label': 'Show ' + label.toLowerCase(), onclick: () => {
      const on = input.type === 'password';
      input.type = on ? 'text' : 'password';
      show.textContent = on ? 'Hide' : 'Show';
      show.setAttribute('aria-label', (on ? 'Hide ' : 'Show ') + label.toLowerCase());
    } }, 'Show');
    return [el('label', { htmlFor: id }, label), el('div', { className: 'field pw' }, input, show)];
  }
  /* one request at a time; the button says what happens */
  function form(id, onsend, ...kids) {
    const f = el('form', { id, noValidate: true, onsubmit: async (e) => {
      e.preventDefault();
      const b = f.querySelector('[type=submit]');
      if (b.disabled) return;
      const text = b.textContent;
      b.disabled = true; b.textContent = 'Please wait…';
      try { await onsend(f); } finally { if (b.isConnected) { b.disabled = false; b.textContent = text; } }
    } }, ...kids);
    return f;
  }
  function problem(f, text, field) {
    f.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
    f.querySelector('.msg').textContent = text;
    const i = field && f.elements[field];
    if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); }
  }

  /* ---------- pages ---------- */
  function signIn(text = '', good = false) {
    stop(); me = null; csrf = '';
    const f = form('signin', async () => {
      const user = f.elements.user_id.value.trim(), pw = f.elements.password.value;
      if (!user) return problem(f, 'Enter your user ID.', 'user_id');
      if (!pw) return problem(f, 'Enter your password.', 'password');
      const r = await api('POST', 'auth/login', { user_id: user, password: pw });
      f.elements.password.value = '';
      // two-step sign-in: the password is right; the code of the authenticator app is asked next (kept in memory only)
      if (r.code === 'CODE_NEEDED') return askCode(user, pw);
      return r.data ? open(r.data) : problem(f, r.message, 'password');
    },
    el('p', { className: 'msg' + (good ? ' ok' : ''), role: 'alert' }, text),
    el('label', { htmlFor: 'user_id' }, 'User ID'),
    el('div', { className: 'field' }, el('input', { id: 'user_id', name: 'user_id', autocomplete: 'username', autocapitalize: 'none', spellcheck: false, required: true, maxLength: 50 })),
    ...password('password', 'Password', 'current-password'),
    el('button', { className: 'btn p full', type: 'submit' }, 'Sign in'));
    draw(el('div', { className: 'split' }, hero(), el('section', { className: 'card' }, el('div', { className: 'small-brand' }, brand()), el('h1', {}, 'Welcome back'), el('p', { className: 'sub' }, 'Sign in with your HRIS user ID.'), f)), 'user_id');
  }

  /* two-step sign-in (2FA, the user 04-12-2026): the 6-digit code of the authenticator app after the password */
  function askCode(user, pw) {
    const f = form('code', async () => {
      const code = f.elements.code.value.replace(/\s+/g, '');
      if (!/^\d{6}$/.test(code)) return problem(f, 'Enter the 6 digits of the code.', 'code');
      const r = await api('POST', 'auth/login', { user_id: user, password: pw, code });
      f.elements.code.value = '';
      if (r.data) { pw = ''; return open(r.data); }
      if (r.code === 'LOCKED' || r.code === 'WRONG' || r.code === 'TOO_MANY') { pw = ''; return signIn(r.message); }
      return problem(f, r.message, 'code');
    },
    el('p', { className: 'msg', role: 'alert' }),
    el('label', { htmlFor: 'code' }, 'Code'),
    el('div', { className: 'field' }, el('input', { id: 'code', name: 'code', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 7, required: true })),
    el('div', { className: 'row' }, el('button', { className: 'btn p', type: 'submit' }, 'Sign in'), el('button', { className: 'btn', type: 'button', onclick: () => { pw = ''; signIn(); } }, 'Back')));
    draw(el('section', { className: 'card' }, brand(), el('h1', {}, 'Two-step sign-in'),
      el('p', { className: 'sub' }, 'Open the authenticator app on your phone and enter the 6-digit code of HRIS (' + user + ').'), f), 'code');
  }

  /* turn two-step sign-in on: a new key for the app, then one good code */
  async function twoFactorOn() {
    const r = await api('POST', 'auth/2fa/setup');
    if (!r.data) { if (!ended(r)) toast(r.message); return; }
    const key = r.data.secret.replace(/(.{4})/g, '$1 ').trim();
    const f = form('tfon', async () => {
      const pw = f.elements.password.value, code = f.elements.code.value.replace(/\s+/g, '');
      if (!/^\d{6}$/.test(code)) return problem(f, 'Enter the 6 digits of the code.', 'code');
      if (!pw) return problem(f, 'Enter your password.', 'password');
      const x = await api('POST', 'auth/2fa/enable', { code, password: pw });
      f.elements.password.value = '';
      if (x.data) { me.two_factor = true; home(); return toast('Two-step sign-in is on. From now on HRIS asks for the code after your password.'); }
      if (ended(x)) return undefined;
      return problem(f, x.message, x.code === 'WRONG' ? 'password' : 'code');
    },
    el('p', { className: 'msg', role: 'alert' }),
    el('ol', { className: 'rules' },
      el('li', {}, 'Install an authenticator app on your phone, for example Google Authenticator or Microsoft Authenticator.'),
      el('li', {}, 'In the app choose “Add” › “Enter a setup key”. Account: HRIS ' + me.user_id + '. Key: '), 
      el('li', {}, 'Type the 6-digit code that the app shows.')),
    el('p', { className: 'key', style: 'font:600 18px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.06em;word-break:break-all;user-select:all' }, key),
    el('label', { htmlFor: 'code' }, 'Code of the app'),
    el('div', { className: 'field' }, el('input', { id: 'code', name: 'code', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 7, required: true })),
    ...password('password', 'Your password', 'current-password'),
    el('div', { className: 'row' }, el('button', { className: 'btn p', type: 'submit' }, 'Turn on'), el('button', { className: 'btn', type: 'button', onclick: home }, 'Cancel')));
    draw(el('section', { className: 'card' }, brand(), el('h1', {}, 'Turn on two-step sign-in'),
      el('p', { className: 'sub' }, 'Keep this key secret. Whoever has it can make your codes.'), f), 'code');
  }

  /* turn it off: the password and a code, so an open session alone cannot do it */
  function twoFactorOff() {
    const f = form('tfoff', async () => {
      const pw = f.elements.password.value, code = f.elements.code.value.replace(/\s+/g, '');
      if (!pw) return problem(f, 'Enter your password.', 'password');
      if (!/^\d{6}$/.test(code)) return problem(f, 'Enter the 6 digits of the code.', 'code');
      const x = await api('POST', 'auth/2fa/disable', { password: pw, code });
      f.elements.password.value = '';
      if (x.data) { me.two_factor = false; home(); return toast('Two-step sign-in is off.'); }
      if (ended(x)) return undefined;
      return problem(f, x.message, 'password');
    },
    el('p', { className: 'msg', role: 'alert' }),
    ...password('password', 'Password', 'current-password'),
    el('label', { htmlFor: 'code' }, 'Code of the app'),
    el('div', { className: 'field' }, el('input', { id: 'code', name: 'code', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 7, required: true })),
    el('div', { className: 'row' }, el('button', { className: 'btn d', type: 'submit' }, 'Turn off'), el('button', { className: 'btn', type: 'button', onclick: home }, 'Cancel')));
    draw(el('section', { className: 'card' }, brand(), el('h1', {}, 'Turn off two-step sign-in'), el('p', { className: 'sub' }, 'Your account is then protected by the password only.'), f), 'password');
  }

  function changePassword(must) {
    const f = form('change', async () => {
      const now = f.elements.current_password.value, next = f.elements.new_password.value;
      if (!now) return problem(f, 'Enter the current password.', 'current_password');
      if (!next) return problem(f, 'Enter a new password.', 'new_password');
      if (next !== f.elements.repeat_password.value) return problem(f, 'The two new passwords are not the same.', 'repeat_password');
      const r = await api('POST', 'auth/password', { current_password: now, password: next });
      if (r.data) { f.reset(); history.replaceState(null, '', '/?account=1'); open(r.data); return toast('Your password was changed.'); }
      if (ended(r)) return undefined;
      return problem(f, r.message, r.code === 'WRONG' ? 'current_password' : 'new_password');
    },
    el('p', { className: 'msg', role: 'alert' }),
    // helps password managers to save the new password for the right account
    el('input', { type: 'text', name: 'username', autocomplete: 'username', value: me.user_id, hidden: true, readOnly: true, tabIndex: -1 }),
    ...password('current_password', must ? 'Current or one-time password' : 'Current password', 'current-password'),
    ...password('new_password', 'New password', 'new-password'),
    ...password('repeat_password', 'Repeat the new password', 'new-password'),
    el('ul', { className: 'rules' }, el('li', {}, 'Follow the length and complexity of the Security Policy.'), el('li', {}, 'Do not use your user ID or name, or the current password.')),
    el('div', { className: 'row' }, el('button', { className: 'btn p', type: 'submit' }, 'Change password'),
      must ? el('button', { className: 'btn', type: 'button', onclick: signOut }, 'Sign out') : el('button', { className: 'btn', type: 'button', onclick: home }, 'Cancel')));
    draw(el('section', { className: 'card' }, brand(), el('h1', {}, 'Change password'),
      el('p', { className: 'sub' }, must ? 'Choose your own password before you continue.' : 'Your other sessions will end.'), f), 'current_password');
  }

  function home() {
    const menus = me.menus === null ? null : Object.entries(me.menus).sort((a, b) => a[0].localeCompare(b[0]));
    const row = (k, v) => [el('dt', {}, k), el('dd', {}, v)];
    draw(el('section', { className: 'card wide' }, brand(),
      el('h1', { id: 'hi', tabIndex: -1 }, 'Welcome, ' + me.name),
      el('p', { className: 'sub' }, 'You are signed in to the HRIS server.'),
      el('dl', {}, ...row('User ID', me.user_id), ...row('Access group', me.group.name), ...row('Session', 'Ends after ' + me.idle_minutes + ' minutes without activity'), ...row('Two-step sign-in', me.two_factor ? 'On' : 'Off'),
        ...row('Menus', menus === null ? 'All menus (Administrator)' : menus.length + (menus.length === 1 ? ' menu' : ' menus'))),
      menus && menus.length ? el('div', { className: 'menus', tabIndex: 0, role: 'region', 'aria-label': 'Your menus' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Menu'), el('th', {}, 'Buttons'))),
        el('tbody', {}, ...menus.map(([r, b]) => el('tr', {}, el('td', {}, r), el('td', {}, b.join(', ') || 'View only')))))) : null,
      el('p', { className: 'note' }, 'The data on this server is separate from port 3100.'),
      el('div', { className: 'row' }, el('button', { className: 'btn p', type: 'button', onclick: () => location.assign('/hris') }, 'Open HRIS'),
        el('button', { className: 'btn', type: 'button', onclick: () => changePassword(false) }, 'Change password'),
        el('button', { className: 'btn', type: 'button', onclick: me.two_factor ? twoFactorOff : twoFactorOn }, me.two_factor ? 'Turn off two-step sign-in' : 'Turn on two-step sign-in'),
        el('button', { className: 'btn', type: 'button', onclick: signOut }, 'Sign out'))), 'hi');
  }

  function open(data) {
    me = data; csrf = data.csrf_token;
    start();
    if (me.must_change_password) changePassword(true);
    else if (new URLSearchParams(location.search).has('account')) home();
    else {
      // a new sign-in starts with every menu closed (the user, 14-12-2026); a refresh inside HRIS keeps them
      try { localStorage.removeItem('hris.sb.open'); } catch (e) { /* no storage */ }
      location.replace('/hris');
    }
  }

  async function signOut() {
    const r = await api('POST', 'auth/logout');
    if (r.status === 0 || r.status >= 500) return toast('You are still signed in. ' + r.message);
    if (r.code === 'CSRF' || r.code === 'ORIGIN') { toast(r.message); return undefined; }
    return signIn('You are signed out.', true);
  }
  function ended(r) {
    if (r.status === 401) { signIn(r.code === 'SESSION_EXPIRED' ? r.message : 'Your session ended. Sign in again.'); return true; }
    if (r.code === 'LOCKED') { signIn(r.message); return true; }
    return false;
  }

  /* ---------- time without activity ---------- */
  const shared = () => { try { return +localStorage.getItem(LAST) || 0; } catch { return 0; } };
  function active() {
    if (!me) return;
    const now = Date.now();
    if (now - last < 1000) return;
    // after the limit only a new sign-in helps; do not wake the old session
    if (last && now - Math.max(last, shared()) >= me.idle_minutes * 60000) { check(); return; }
    last = now; warned = false;
    try { localStorage.setItem(LAST, String(now)); } catch { /* other tabs then use their own time */ }
    if (now - sent > Math.min(60000, me.idle_minutes * 20000)) { sent = now; keep(); }
  }
  async function keep() {
    const r = await api('GET', 'auth/me');
    if (!me) return;
    if (r.data) {
      if (r.data.user_id !== me.user_id || r.data.must_change_password !== me.must_change_password) open(r.data);
      else { csrf = r.data.csrf_token; me.idle_minutes = r.data.idle_minutes; }
    } else ended(r);
  }
  async function check() {
    if (!me) return;
    const limit = me.idle_minutes * 60000, idle = Date.now() - Math.max(last, shared());
    if (idle >= limit) {
      const mine = me; me = null; // stops a second check
      const r = await api('POST', 'auth/logout');
      if (r.status === 0) { me = mine; toast(r.message); return; }
      signIn('Your session ended after ' + mine.idle_minutes + ' minutes without activity. Sign in again.');
    } else if (!warned && limit > 120000 && limit - idle <= 60000) { warned = true; toast('Your session ends in one minute without activity.'); }
  }
  function start() { stop(); last = Date.now(); sent = last; warned = false; try { localStorage.setItem(LAST, String(last)); } catch { /* see active() */ } tick = setInterval(check, 5000); }
  function stop() { clearInterval(tick); tick = 0; last = 0; }
  for (const e of ['pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(e, active, { passive: true, capture: true });
  // another tab may have signed out or signed in as someone else
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me) { if (Date.now() - Math.max(last, shared()) >= me.idle_minutes * 60000) check(); else keep(); } });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  (async () => {
    const r = await api('GET', 'auth/me');
    if (r.data) open(r.data);
    else signIn(r.status === 401 ? (r.code === 'SESSION_EXPIRED' ? r.message : '') : r.message);
  })();
})();
