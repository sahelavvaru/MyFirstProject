/* ==========================================================================
   VVITU Admissions — core (utilities, i18n, validation, store, UI helpers)
   No build step. Runs directly from the local file system.
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V = window.V || {};

  // Route registry lives in core so page modules can register themselves before app.js loads.
  V.routes = V.routes || {};
  V.route = function (path, page) { V.routes[path] = page; };

  V.UNIVERSITY = {
    name: 'Vasireddy Venkatadri International Technological University',
    short: 'VVITU',
    tagline: 'Learn. Innovate. Lead.',
    address: 'Nambur, Guntur District, Andhra Pradesh 522508, India',
    phone: '+91 863 234 5678',
    admissionsPhone: '+91 863 234 5679',
    email: 'admissions@vvitu.edu.in',
    officeEmail: 'info@vvitu.edu.in',
    cycle: '2027–28',
    fee: 1000
  };
  V.FEE_APPLICATION = 1000;
  V.SCHEMA = 1;

  /* ------------------------------------------------------------------ utils */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  V.$ = $; V.$$ = $$;

  V.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };
  V.money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  V.shortMoney = n => {
    n = Number(n || 0);
    if (n >= 10000000) return '₹' + (n / 10000000).toFixed(1).replace(/\.0$/, '') + ' Cr';
    if (n >= 100000) return '₹' + (n / 100000).toFixed(1).replace(/\.0$/, '') + ' L';
    if (n >= 1000) return '₹' + (n / 1000).toFixed(0) + 'K';
    return '₹' + n;
  };
  V.fmtDate = (d, opts) => {
    if (!d) return '—';
    const dt = new Date(d);
    if (isNaN(dt)) return '—';
    return dt.toLocaleDateString('en-IN', Object.assign({ day: 'numeric', month: 'short', year: 'numeric' }, opts || {}));
  };
  V.fmtDateTime = d => {
    if (!d) return '—';
    const dt = new Date(d);
    if (isNaN(dt)) return '—';
    return dt.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  };
  V.uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  V.clone = o => { try { return structuredClone(o); } catch (e) { return JSON.parse(JSON.stringify(o)); } };
  V.debounce = (fn, ms = 400) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  V.sleep = ms => new Promise(r => setTimeout(r, ms));
  V.range = n => Array.from({ length: n }, (_, i) => i);
  V.initials = name => (name || 'Student').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  V.slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  V.parseQuery = str => Object.fromEntries(new URLSearchParams(str || '').entries());
  V.deepGet = (obj, path, fallback = '') => path.split('.').reduce((o, k) => (o && o[k] != null) ? o[k] : undefined, obj) ?? fallback;
  V.escapeRegExp = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  V.download = function (filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  };
  V.copy = async function (text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove(); return ok;
    }
  };

  /* ------------------------------------------------------------------ icons */
  const ICONS = {
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m18 13-6 6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    x: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
    alert: '<path d="M10.3 3.8 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-5"/><path d="M12 8h.01"/>',
    menu: '<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M3 11h18"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18"/><path d="M12 3a15 15 0 0 0 0 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    building: '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="m8.8 13.3-1.3 8 4.5-2.6 4.5 2.6-1.3-8"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    upload: '<path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',
    print: '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    download: '<path d="M12 3v12"/><path d="m6 9 6 6 6-6"/><path d="M4 21h16"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    creditCard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    receipt: '<path d="M5 3v18l2-1.5L9 21l2-1.5L13 21l2-1.5L17 21l2-1.5V3l-2 1.5L15 3l-2 1.5L11 3 9 4.5 7 3Z"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h6"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5Z"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2l-5-4.9 6.9-1Z"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>',
    bus: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 11h18"/><path d="M7 17v3"/><path d="M17 17v3"/><circle cx="7.5" cy="14.5" r=".5"/><circle cx="16.5" cy="14.5" r=".5"/>',
    wifi: '<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5.5 5.5 0 0 1 7 0"/><path d="M12 20h.01"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9Z"/>',
    graduation: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 10v6"/>',
    id: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.5-1.8 1.6-2.5 3-2.5s2.5.7 3 2.5"/><path d="M14 10h4"/><path d="M14 14h4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    bookOpen: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7Z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
    lockShield: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4V9h4v2a5 5 0 0 1 2-3Z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    youtube: '<path d="M22 12s0-3.5-.5-5a2.8 2.8 0 0 0-2-2C17.5 4.5 12 4.5 12 4.5s-5.5 0-7.5.5a2.8 2.8 0 0 0-2 2C2 8.5 2 12 2 12s0 3.5.5 5a2.8 2.8 0 0 0 2 2c2 .5 7.5.5 7.5.5s5.5 0 7.5-.5a2.8 2.8 0 0 0 2-2c.5-1.5.5-5 .5-5Z"/><path d="m10 9 5 3-5 3Z"/>',
    twitter: '<path d="M4 4l7.5 9.5L4.5 20h2l6.2-6.6L18 20h2l-7.8-10L19 4h-2l-5.5 5.9L7 4Z"/>'
  };
  V.icon = function (name, size) {
    const p = ICONS[name] || ICONS.info;
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
  };
  V.crest = function (size, opts) {
    const s = size || 46;
    const gold = opts && opts.mono ? 'currentColor' : '#c9a227';
    const white = opts && opts.mono ? 'currentColor' : '#ffffff';
    return '<svg class="crest" viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' +
      '<path d="M32 3 58 14v19c0 14-11 24-26 28C17 57 6 47 6 33V14Z" fill="#7c2d12"/>' +
      '<path d="M32 3 58 14v19c0 14-11 24-26 28C17 57 6 47 6 33V14Z" fill="none" stroke="' + gold + '" stroke-width="1.6"/>' +
      '<path d="M32 10 52 19v13c0 10-8 18-20 22-12-4-20-12-20-22V19Z" fill="none" stroke="' + white + '" stroke-opacity=".25" stroke-width=".8"/>' +
      '<path d="M32 14 47 21 32 28 17 21Z" fill="' + gold + '"/>' +
      '<path d="M21 25v10c0 4 5 7 11 7s11-3 11-7V25l-11 5Z" fill="' + white + '"/>' +
      '<path d="M32 30v9" stroke="#7c2d12" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M27 20.5h10" stroke="#7c2d12" stroke-width="1.2" stroke-linecap="round"/>' +
      '</svg>';
  };

  /* ------------------------------------------------------------------ prefs */
  const PREF_KEY = 'vvitu.prefs.v1';
  V.prefs = {
    get() {
      try { return Object.assign({ theme: 'light', lang: 'en' }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); }
      catch (e) { return { theme: 'light', lang: 'en' }; }
    },
    set(patch) {
      const next = Object.assign(this.get(), patch);
      try { localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch (e) { }
      return next;
    }
  };
  V.getLang = () => V.prefs.get().lang || 'en';
  V.setLang = function (lang) {
    V.prefs.set({ lang });
    document.documentElement.lang = lang;
    document.dispatchEvent(new CustomEvent('vvitu:lang', { detail: { lang } }));
  };
  V.getTheme = () => V.prefs.get().theme || 'light';
  V.setTheme = function (theme) {
    document.documentElement.setAttribute('data-theme', theme);
    V.prefs.set({ theme });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1b110a' : '#7c2d12');
    document.dispatchEvent(new CustomEvent('vvitu:theme', { detail: { theme } }));
  };
  V.t = function (key, vars) {
    const lang = V.getLang();
    const d = V.dict || { en: {}, te: {} };
    let out = (d[lang] && d[lang][key]) || (d.en && d.en[key]) || key;
    if (vars) Object.keys(vars).forEach(k => { out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return out;
  };
  V.localized = function (en, te) { return V.getLang() === 'te' && te ? te : en; };

  /* ------------------------------------------------------------------ validation */
  V.check = {
    required: label => v => (v !== undefined && v !== null && String(v).trim() !== '') ? '' : (label || 'This field') + ' is required',
    name: label => v => {
      const s = String(v || '').trim();
      if (!s) return (label || 'Name') + ' is required';
      if (s.length < 3) return 'Enter at least 3 characters';
      if (!/^[A-Za-z][A-Za-z .'’\-]*$/.test(s)) return 'Use letters, spaces, apostrophes and hyphens only';
      return '';
    },
    email: v => (!v || String(v).trim() === '') ? 'Email address is required' : (/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(String(v).trim()) ? '' : 'Enter a valid email address, e.g. name@example.com'),
    phone: v => {
      const s = String(v || '').replace(/[\s-]/g, '');
      if (!s) return 'Mobile number is required';
      if (!/^[6-9]\d{9}$/.test(s)) return 'Enter a valid 10-digit Indian mobile number';
      return '';
    },
    pincode: v => (!v ? 'PIN code is required' : (/^\d{6}$/.test(String(v).trim()) ? '' : 'Enter a valid 6-digit PIN code')),
    aadhaar: v => (!v ? '' : (/^\d{12}$/.test(String(v).replace(/\s/g, '')) ? '' : 'Aadhaar must be 12 digits')),
    password: v => {
      if (!v) return 'Password is required';
      if (String(v).length < 8) return 'Password must be at least 8 characters';
      if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Include at least one letter and one number';
      return '';
    },
    percent: label => v => {
      if (v === '' || v == null) return (label || 'Percentage') + ' is required';
      const n = Number(v);
      if (isNaN(n)) return 'Enter a number';
      if (n < 0 || n > 100) return 'Enter a percentage between 0 and 100';
      return '';
    },
    year: label => v => {
      const n = Number(v); const y = new Date().getFullYear();
      if (!v) return (label || 'Year') + ' is required';
      if (!Number.isInteger(n) || n < 1990 || n > y) return 'Enter a valid year between 1990 and ' + y;
      return '';
    },
    dob: v => {
      if (!v) return 'Date of birth is required';
      const d = new Date(v); const now = new Date();
      if (isNaN(d)) return 'Enter a valid date of birth';
      let age = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      if (age < 15) return 'Applicant must be at least 15 years old';
      if (age > 60) return 'Please check the date of birth';
      return '';
    },
    rank: v => (!v ? '' : (/^\d+$/.test(String(v)) && Number(v) > 0 ? '' : 'Rank must be a positive number')),
    score: v => (!v ? '' : (Number(v) >= 0 ? '' : 'Enter a valid score')),
    select: label => v => (v ? '' : 'Please select ' + (label || 'an option')),
    checked: msg => v => (v ? '' : (msg || 'Please confirm to continue')),
    currentYear: v => {
      const n = Number(v); const y = new Date().getFullYear();
      return (n === y || n === y - 1) ? '' : 'Year of passing should be ' + (y - 1) + ' or ' + y;
    }
  };

  V.validate = function (form, spec) {
    const errors = {};
    const data = {};
    Object.keys(spec).forEach(name => {
      const el = form.elements[name];
      let value = '';
      if (el) {
        if (el.type === 'checkbox') value = el.checked;
        else if (el.type === 'radio') { const r = form.querySelector('input[name="' + name + '"]:checked'); value = r ? r.value : ''; }
        else if (el.type === 'file') value = el.files && el.files.length ? el.files[0] : null;
        else value = el.value;
      } else {
        value = form.querySelector('[name="' + name + '"]') ? '' : '';
      }
      if (typeof value === 'string') value = value.trim();
      data[name] = value;
      const checks = spec[name];
      for (const check of checks) {
        let msg = '';
        try { msg = check(value, data) || ''; } catch (e) { msg = ''; }
        if (msg) { errors[name] = msg; break; }
      }
      if (el && el.type !== 'file' && el.type !== 'hidden') {
        V.setErr(el, errors[name] || '');
      }
    });
    return { ok: Object.keys(errors).length === 0, errors, data };
  };

  V.setErr = function (el, msg) {
    if (!el) return;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const field = el.closest('.field, .doc-upload, .declaration') || el.parentElement;
    if (!field) return;
    let box = field.querySelector('.field-error');
    if (!box && msg) {
      box = document.createElement('p');
      box.className = 'field-error';
      box.id = 'err_' + (el.name || V.uid('f'));
      box.setAttribute('role', 'alert');
      box.innerHTML = V.icon('alert', 13) + '<span></span>';
      field.appendChild(box);
    }
    if (box) {
      if (msg) {
        box.querySelector('span').textContent = msg;
        el.setAttribute('aria-describedby', box.id);
        box.classList.remove('hidden');
      } else {
        box.remove();
        el.removeAttribute('aria-describedby');
      }
    }
  };
  V.clearErrors = function (root) {
    $$('.field-error', root).forEach(e => e.remove());
    $$('[aria-invalid]', root).forEach(e => e.setAttribute('aria-invalid', 'false'));
  };
  V.scrollToFirstError = function (root) {
    const el = root.querySelector('[aria-invalid="true"]');
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); }
  };

  /* ------------------------------------------------------------------ files */
  V.readDocument = function (file, opts) {
    opts = opts || {};
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No file selected'));
      const maxMB = opts.maxMB || 5;
      if (file.size > maxMB * 1024 * 1024) return reject(new Error('File must be smaller than ' + maxMB + ' MB'));
      const okTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
      if (!okTypes.includes(file.type)) return reject(new Error('Use JPG, PNG, WEBP or PDF'));
      const meta = { name: file.name, size: file.size, type: file.type, dataUrl: null, verified: false, uploadedAt: new Date().toISOString() };
      if (file.type === 'application/pdf') {
        if (file.size > 1.6 * 1024 * 1024) return resolve(meta);
        const reader = new FileReader();
        reader.onload = () => { meta.dataUrl = reader.result; resolve(meta); };
        reader.onerror = () => resolve(meta);
        reader.readAsDataURL(file);
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const maxDim = opts.maxDim || 900;
          let { width, height } = img;
          const ratio = Math.min(1, maxDim / Math.max(width, height));
          width = Math.round(width * ratio); height = Math.round(height * ratio);
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          meta.dataUrl = canvas.toDataURL('image/jpeg', opts.quality || 0.78);
          meta.size = Math.round(meta.dataUrl.length * 0.75);
          URL.revokeObjectURL(url);
          resolve(meta);
        } catch (e) { URL.revokeObjectURL(url); resolve(meta); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read this image')); };
      img.src = url;
    });
  };

  /* ------------------------------------------------------------------ toasts */
  V.toast = function (message, type, ms) {
    const root = $('#toastRoot');
    if (!root) return;
    type = type || 'info';
    const icons = { success: 'checkCircle', error: 'xCircle', warn: 'alert', info: 'info' };
    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = V.icon(icons[type] || 'info', 18) + '<div>' + V.esc(message) + '</div>';
    root.appendChild(el);
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 240);
    }, ms || 4200);
  };

  /* ------------------------------------------------------------------ modal */
  let modalPreviousFocus = null;
  V.modal = function (cfg) {
    const root = $('#modalRoot');
    if (!root) return;
    const dialog = $('.modal__dialog', root);
    $('#modalTitle', root).textContent = cfg.title || '';
    dialog.className = 'modal__dialog' + (cfg.size === 'wide' ? ' modal__dialog--wide' : cfg.size === 'sm' ? ' modal__dialog--sm' : '');
    const body = $('#modalBody', root);
    body.innerHTML = '';
    if (typeof cfg.body === 'string') body.innerHTML = cfg.body; else if (cfg.body) body.appendChild(cfg.body);
    const foot = $('#modalFoot', root);
    foot.innerHTML = '';
    (cfg.actions || []).forEach((a, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.variant || 'btn-outline');
      b.textContent = a.label;
      b.addEventListener('click', async () => {
        if (a.action) {
          const res = await a.action(root);
          if (res === false) return;
        }
        if (a.close !== false) V.closeModal();
      });
      foot.appendChild(b);
      if (i === 0) setTimeout(() => b.focus(), 40);
    });
    if (!(cfg.actions || []).length) foot.innerHTML = '<button type="button" class="btn btn-outline" data-modal-close>Close</button>';
    modalPreviousFocus = document.activeElement;
    root.hidden = false;
    document.body.classList.add('no-scroll');
    const onKey = e => {
      if (e.key === 'Escape') { V.closeModal(); }
      if (e.key === 'Tab') {
        const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', dialog).filter(el => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    root._onKey = onKey;
    root._onClose = cfg.onClose;
    if (cfg.onMount) cfg.onMount(root);
    return root;
  };
  V.closeModal = function () {
    const root = $('#modalRoot');
    if (!root || root.hidden) return;
    root.hidden = true;
    document.body.classList.remove('no-scroll');
    if (root._onKey) document.removeEventListener('keydown', root._onKey);
    const cb = root._onClose;
    if (modalPreviousFocus && document.contains(modalPreviousFocus)) modalPreviousFocus.focus();
    if (cb) cb();
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-modal-close]')) V.closeModal();
    const menuBtn = e.target.closest('[data-menu-toggle]');
    if (!menuBtn) {
      const pending = document.querySelector('.user-menu__panel');
      if (pending && !e.target.closest('.user-menu')) pending.remove();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const panel = document.querySelector('.user-menu__panel');
      if (panel) panel.remove();
      const drawer = $('#mobileDrawer');
      if (drawer && drawer.classList.contains('is-open')) V.closeDrawer();
    }
  });

  V.confirm = function (cfg) {
    return new Promise(resolve => {
      let settled = false;
      V.modal({
        title: cfg.title || 'Please confirm',
        size: 'sm',
        body: '<p style="margin:0">' + V.esc(cfg.message || 'Are you sure?') + '</p>',
        actions: [
          { label: cfg.cancelText || 'Cancel', variant: 'btn-outline', action: () => { settled = true; resolve(false); } },
          { label: cfg.confirmText || 'Confirm', variant: cfg.tone === 'danger' ? 'btn-danger' : 'btn-primary', action: () => { settled = true; resolve(true); } }
        ],
        onClose: () => { if (!settled) resolve(false); }
      });
    });
  };

  /* ------------------------------------------------------------------ password hash (demo only) */
  function randomToken(len) {
    let s = '';
    const arr = new Uint32Array(len || 8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 4294967296);
    arr.forEach(n => { s += n.toString(36); });
    return s.slice(0, len || 16);
  }
  function hashPassword(password, salt) {
    let h1 = 2166136261, h2 = 0x9e3779b9;
    const str = salt + '|' + password + '|vvitu';
    for (let r = 0; r < 800; r++) {
      for (let i = 0; i < str.length; i++) {
        h1 ^= (str.charCodeAt(i) + r);
        h1 = Math.imul(h1, 16777619) >>> 0;
        h2 = (Math.imul(h2 ^ str.charCodeAt(i), 2246822519) + r) >>> 0;
      }
      h1 = (h1 ^ (h1 >>> 13)) >>> 0;
      h2 = (h2 ^ (h2 >>> 15)) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }
  V.hashPassword = hashPassword;

  /* ------------------------------------------------------------------ application models */
  V.STATUS = {
    draft: { label: 'Draft', tone: 'draft', step: -1 },
    submitted: { label: 'Submitted', tone: 'submitted', step: 0 },
    under_review: { label: 'Under Review', tone: 'under_review', step: 1 },
    shortlisted: { label: 'Shortlisted', tone: 'shortlisted', step: 2 },
    selected: { label: 'Selected', tone: 'selected', step: 3 },
    rejected: { label: 'Rejected', tone: 'rejected', step: 3 }
  };
  V.statusLabel = s => {
    const map = {
      draft: V.localized('Draft', 'డ్రాఫ్ట్'),
      submitted: V.localized('Submitted', 'సమర్పించబడింది'),
      under_review: V.localized('Under Review', 'పరిశీలనలో'),
      shortlisted: V.localized('Shortlisted', 'షార్ట్‌లిస్ట్'),
      selected: V.localized('Selected', 'ఎంపికయ్యారు'),
      rejected: V.localized('Rejected', 'తిరస్కరించబడింది')
    };
    return map[s] || s || '—';
  };
  V.statusBadge = s => '<span class="status-badge status-' + V.esc(s) + '">' + V.esc(V.statusLabel(s)) + '</span>';

  V.emptyApplication = function (user) {
    user = user || {};
    return {
      id: null,
      applicationNo: null,
      userId: user.id || null,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      submittedAt: null,
      personal: {
        fullName: user.name || '', email: user.email || '', phone: user.phone || '',
        dob: '', gender: '', category: '', nationality: 'Indian', aadhaar: '', bloodGroup: ''
      },
      parents: { fatherName: '', motherName: '', fatherOccupation: '', motherOccupation: '', annualIncome: '', parentPhone: '', guardianName: '' },
      academics: {
        tenth: { board: '', institution: '', year: '', percentage: '', rollNo: '' },
        twelfth: { examType: '12th', stream: '', board: '', institution: '', year: '', percentage: '', rollNo: '' },
        entrance: { exam: '', hallTicket: '', rank: '', score: '' }
      },
      address: { line1: '', line2: '', city: '', district: '', state: 'Andhra Pradesh', pincode: '', country: 'India', hostel: false },
      documents: { photo: null, signature: null, marksheet10: null, marksheet12: null, idProof: null },
      preferences: ['', '', ''],
      declaration: false,
      fee: { status: 'unpaid', amount: V.FEE_APPLICATION, currency: 'INR', txnId: null, paidAt: null, receiptNo: null, method: null, last4: null },
      verifiedDocs: {},
      statusHistory: [],
      adminNote: '',
      seatAllocated: false
    };
  };

  /* ------------------------------------------------------------------ local store */
  const DB_KEY = 'vvitu.db.v1';
  const SESSION_KEY = 'vvitu.session.v1';
  let db = null;

  function nowISO() { return new Date().toISOString(); }

  function readDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schema !== V.SCHEMA) return null;
      return parsed;
    } catch (e) { return null; }
  }
  function writeDB() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      console.error('VVITU storage error', e);
      V.toast('Local storage is full. Remove a large upload to continue saving.', 'error', 6000);
      return false;
    }
  }

  function makeUser(cfg) {
    const salt = randomToken(12);
    return {
      id: cfg.id || V.uid('u'),
      role: cfg.role || 'student',
      name: cfg.name,
      email: String(cfg.email).toLowerCase(),
      phone: cfg.phone || '',
      salt,
      passwordHash: hashPassword(cfg.password, salt),
      verified: cfg.verified !== false,
      createdAt: cfg.createdAt || nowISO(),
      otp: null,
      profile: cfg.profile || {}
    };
  }

  function seedCourseFill(c) {
    c.filled = Math.min(c.seats, c.filled || 0);
    return c;
  }

  function buildSeedApp(user, cfg) {
    const app = V.emptyApplication(user);
    app.id = V.uid('app');
    app.userId = user.id;
    app.status = cfg.status || 'submitted';
    app.personal = Object.assign(app.personal, cfg.personal || {});
    app.parents = Object.assign(app.parents, cfg.parents || {});
    app.academics = {
      tenth: Object.assign(app.academics.tenth, cfg.tenth || {}),
      twelfth: Object.assign(app.academics.twelfth, cfg.twelfth || {}),
      entrance: Object.assign(app.academics.entrance, cfg.entrance || {})
    };
    app.address = Object.assign(app.address, cfg.address || {});
    app.preferences = cfg.preferences || ['', '', ''];
    app.declaration = true;
    app.submittedAt = cfg.submittedAt || new Date(Date.now() - 86400000 * 4).toISOString();
    app.createdAt = app.submittedAt;
    app.updatedAt = cfg.updatedAt || app.submittedAt;
    app.adminNote = cfg.adminNote || '';
    app.documents = cfg.documents || {
      photo: { name: 'photo.jpg', size: 148000, type: 'image/jpeg', dataUrl: null, verified: true, seeded: true },
      signature: { name: 'signature.png', size: 42000, type: 'image/png', dataUrl: null, verified: true, seeded: true },
      marksheet10: { name: '10th-marksheet.pdf', size: 620000, type: 'application/pdf', dataUrl: null, verified: true, seeded: true },
      marksheet12: { name: '12th-marksheet.pdf', size: 710000, type: 'application/pdf', dataUrl: null, verified: false, seeded: true },
      idProof: { name: 'aadhaar.jpg', size: 210000, type: 'image/jpeg', dataUrl: null, verified: true, seeded: true }
    };
    app.statusHistory = [];
    const path = cfg.history || ['submitted', 'under_review', 'shortlisted', 'selected'];
    const start = new Date(app.submittedAt).getTime();
    const idx = path.indexOf(app.status);
    const trail = idx >= 0 ? path.slice(1, idx + 1) : [];
    app.statusHistory.push({ status: 'submitted', at: app.submittedAt, note: 'Application submitted successfully', by: 'student' });
    trail.forEach((s, i) => {
      app.statusHistory.push({ status: s, at: new Date(start + 86400000 * (i + 1.4)).toISOString(), note: cfg.notesByStatus?.[s] || '', by: 'admin' });
    });
    if (app.status === 'rejected') {
      app.statusHistory.push({ status: 'rejected', at: new Date(start + 86400000 * 3).toISOString(), note: cfg.adminNote || 'Application did not meet the cut-off for the selected programme.', by: 'admin' });
    }
    app.fee = Object.assign(app.fee, cfg.fee || {});
    app.seatAllocated = app.status === 'selected';
    return app;
  }

  function seed() {
    db = {
      schema: V.SCHEMA,
      users: [],
      applications: [],
      courses: V.clone(V.data.courses || []).map(seedCourseFill),
      announcements: V.clone(V.data.announcements || []),
      notifications: [],
      enquiries: [],
      counters: { appNo: 1, receiptNo: 1 },
      createdAt: nowISO(),
      seeded: true
    };

    const admin = makeUser({ id: 'u_admin', role: 'admin', name: 'Dr. A. Raghavendra', email: 'admin@vvitu.edu.in', phone: '9876500001', password: 'Admin@123', verified: true });
    const demo = makeUser({ id: 'u_demo', role: 'student', name: 'Ananya Reddy', email: 'student@vvitu.edu.in', phone: '9876543210', password: 'Student@123', verified: true });
    db.users.push(admin, demo);

    // Demo student's complete draft (ready to review and submit)
    const draft = V.emptyApplication(demo);
    draft.id = V.uid('app');
    draft.personal = Object.assign(draft.personal, {
      fullName: 'Ananya Reddy', email: 'student@vvitu.edu.in', phone: '9876543210',
      dob: '2007-06-14', gender: 'Female', category: 'BC-B', nationality: 'Indian', aadhaar: '123456789012', bloodGroup: 'O+'
    });
    draft.parents = {
      fatherName: 'Suresh Reddy', motherName: 'Lakshmi Reddy', fatherOccupation: 'Business',
      motherOccupation: 'Homemaker', annualIncome: '800000', parentPhone: '9876543211', guardianName: ''
    };
    draft.academics.tenth = { board: 'Board of Secondary Education, AP', institution: 'Nambur ZP High School', year: '2022', percentage: '92.4', rollNo: 'AP2022240112' };
    draft.academics.twelfth = { examType: '12th', stream: 'MPC', board: 'Board of Intermediate Education, AP', institution: 'Sri Chaitanya Junior College, Guntur', year: '2024', percentage: '94.2', rollNo: 'BIE202498711' };
    draft.academics.entrance = { exam: 'EAPCET', hallTicket: 'EAPCET202712345', rank: '3456', score: '98.21' };
    draft.address = { line1: '12-4-56, Gandhi Nagar', line2: 'Near Ramalayam', city: 'Guntur', district: 'Guntur', state: 'Andhra Pradesh', pincode: '522001', country: 'India', hostel: true };
    draft.preferences = ['cse', 'aiml', 'ece'];
    draft.documents = {
      photo: { name: 'ananya-photo.jpg', size: 128000, type: 'image/jpeg', dataUrl: null, verified: false, seeded: true },
      signature: { name: 'ananya-signature.png', size: 38000, type: 'image/png', dataUrl: null, verified: false, seeded: true },
      marksheet10: { name: '10th-marksheet.pdf', size: 512000, type: 'application/pdf', dataUrl: null, verified: false, seeded: true },
      marksheet12: { name: '12th-marksheet.pdf', size: 604000, type: 'application/pdf', dataUrl: null, verified: false, seeded: true },
      idProof: { name: 'aadhaar-card.jpg', size: 192000, type: 'image/jpeg', dataUrl: null, verified: false, seeded: true }
    };
    draft.declaration = false;
    db.applications.push(draft);

    // Seeded applicants for the admin dashboard
    (V.data.seedApplicants || []).forEach(cfg => {
      const user = makeUser({
        role: 'student', name: cfg.name, email: cfg.email, phone: cfg.phone,
        password: randomToken(10) + 'A1', verified: true,
        createdAt: cfg.submittedAt || nowISO()
      });
      // keep a stable id for seeded users
      user.id = cfg.id || V.uid('u');
      db.users.push(user);
      const app = buildSeedApp(user, cfg);
      app.applicationNo = 'VVITU-2027-' + String(db.counters.appNo++).padStart(4, '0');
      db.applications.push(app);
    });

    // Notifications for the demo student
    const pushNotif = (userId, cfg) => db.notifications.push(Object.assign({
      id: V.uid('n'), userId, read: false, createdAt: nowISO(), channels: ['email'], type: 'info'
    }, cfg));
    pushNotif(demo.id, {
      title: 'Welcome to the VVITU admissions portal',
      body: 'Your account is ready. Complete your application before 31 January 2027 to be considered for the early decision round.',
      type: 'info', channels: ['email', 'sms'], read: true,
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
    });
    pushNotif(demo.id, {
      title: 'Your draft application is 90% complete',
      body: 'Uploaded documents are pending final review. Add your declaration and submit to receive your application ID.',
      type: 'reminder', channels: ['email'], read: false,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    });
    pushNotif(demo.id, {
      title: 'Important: application deadline approaching',
      body: 'Early decision applications close on 31 January 2027. Submit early to secure your preferred programme.',
      type: 'deadline', channels: ['email', 'sms'], read: false,
      createdAt: new Date(Date.now() - 3600000 * 9).toISOString()
    });

    // A couple of enquiries from the public site
    db.enquiries.push(
      { id: V.uid('enq'), name: 'Karthik Rao', email: 'karthik.rao@example.com', phone: '9876512345', topic: 'Hostel & transport', message: 'Could you share hostel fee details for first-year B.Tech students?', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'new' },
      { id: V.uid('enq'), name: 'Meera Joshi', email: 'meera.j@example.com', phone: '9866123450', topic: 'Scholarships', message: 'I scored 96% in Intermediate. Am I eligible for a merit scholarship?', createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), status: 'new' }
    );

    writeDB();
    return db;
  }

  function init() {
    const existing = readDB();
    if (existing) {
      db = existing;
      db.users = db.users || [];
      db.applications = db.applications || [];
      db.courses = db.courses || [];
      db.notifications = db.notifications || [];
      db.enquiries = db.enquiries || [];
      db.announcements = db.announcements || [];
      db.counters = db.counters || { appNo: 1, receiptNo: 1 };
    } else {
      seed();
    }
  }

  const store = V.store = {
    init,
    reset() {
      try { localStorage.removeItem(DB_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) { }
      db = null;
      seed();
    },
    raw() { return V.clone(db); },
    courses() { return V.clone(db.courses); },
    course(id) { const c = db.courses.find(c => c.id === id); return c ? V.clone(c) : null; },
    coursesByDept() {
      const set = [...new Set(db.courses.map(c => c.dept))];
      return set;
    },
    saveCourse(course) {
      const idx = db.courses.findIndex(c => c.id === course.id);
      if (idx >= 0) db.courses[idx] = Object.assign({}, db.courses[idx], course);
      else db.courses.push(course);
      writeDB();
      return this.course(course.id);
    },
    newCourseId() {
      let base = V.slug(arguments[0] || 'course') || 'course'; let id = base; let i = 2;
      while (db.courses.some(c => c.id === id)) id = base + '-' + i++;
      return id;
    },
    deleteCourse(id) {
      const refs = db.applications.filter(a => a.preferences.includes(id));
      if (refs.length) return { ok: false, error: refs.length + ' application(s) list this programme as a preference. Reassign or archive them before deleting.' };
      db.courses = db.courses.filter(c => c.id !== id);
      writeDB();
      return { ok: true };
    },
    announcements() { return V.clone(db.announcements).sort((a, b) => new Date(b.date) - new Date(a.date)); },
    addAnnouncement(a) {
      const item = Object.assign({ id: V.uid('ann'), date: nowISO().slice(0, 10), tag: 'Admissions' }, a);
      db.announcements.unshift(item);
      // notify all students
      db.users.filter(u => u.role === 'student').forEach(u => {
        db.notifications.unshift({
          id: V.uid('n'), userId: u.id, title: a.title, body: a.body || 'A new announcement has been posted.',
          type: 'announcement', read: false, channels: ['email'], createdAt: nowISO()
        });
      });
      writeDB();
      return item;
    },
    deleteAnnouncement(id) {
      db.announcements = db.announcements.filter(a => a.id !== id);
      writeDB();
    },
    dates() { return V.clone(V.data.importantDates || []); },
    faqs() { return V.clone(V.data.faqs || []); },
    addEnquiry(cfg) {
      const item = Object.assign({ id: V.uid('enq'), createdAt: nowISO(), status: 'new' }, cfg);
      db.enquiries.unshift(item);
      writeDB();
      return item;
    },
    enquiries() { return V.clone(db.enquiries); },

    /* ---------------------------------------------------------------- auth */
    session() {
      try {
        const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        if (!s || !s.userId) return null;
        const u = db.users.find(u => u.id === s.userId);
        if (!u) return null;
        return { userId: u.id, role: u.role, at: s.at };
      } catch (e) { return null; }
    },
    setSession(user) {
      try { localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, role: user.role, at: nowISO() })); } catch (e) { }
    },
    currentUser() {
      const s = this.session();
      if (!s) return null;
      const u = db.users.find(u => u.id === s.userId);
      return u ? V.clone(u) : null;
    },
    logout() {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { }
    },
    findUser(email) {
      return db.users.find(u => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
    },
    signup(cfg) {
      const email = String(cfg.email || '').trim().toLowerCase();
      const existing = this.findUser(email);
      if (existing) {
        if (!existing.verified) {
          const otp = this.requestOtp(email, 'signup');
          return { ok: false, error: 'This email is registered but not verified. A fresh code has been sent.', needsVerify: true, email, demoCode: otp.code };
        }
        return { ok: false, error: 'An account with this email already exists. Please log in instead.' };
      }
      const user = makeUser({ role: 'student', name: cfg.name.trim(), email, phone: cfg.phone.trim(), password: cfg.password, verified: false });
      const code = String(Math.floor(100000 + Math.random() * 900000));
      user.otp = { code, purpose: 'signup', expiresAt: Date.now() + 10 * 60 * 1000 };
      db.users.push(user);
      writeDB();
      return { ok: true, userId: user.id, email, demoCode: code };
    },
    requestOtp(email, purpose) {
      const user = this.findUser(email);
      const code = String(Math.floor(100000 + Math.random() * 900000));
      if (user) {
        user.otp = { code, purpose: purpose || 'reset', expiresAt: Date.now() + 10 * 60 * 1000 };
        writeDB();
      }
      return { ok: true, exists: !!user, code: user ? code : null };
    },
    verifySignup(email, code) {
      const user = this.findUser(email);
      if (!user) return { ok: false, error: 'We could not find this email address.' };
      if (!user.otp || user.otp.purpose !== 'signup') return { ok: false, error: 'No active verification code. Please request a new one.' };
      if (Date.now() > user.otp.expiresAt) return { ok: false, error: 'This code has expired. Request a new code.' };
      if (String(code).trim() !== user.otp.code) return { ok: false, error: 'Incorrect verification code. Please check and try again.' };
      user.verified = true;
      user.otp = null;
      writeDB();
      this.setSession(user);
      return { ok: true, user: V.clone(user) };
    },
    resendSignup(email) {
      const user = this.findUser(email);
      if (!user || user.verified) return { ok: false, error: 'Account not found or already verified.' };
      const r = this.requestOtp(email, 'signup');
      return { ok: true, code: r.code };
    },
    login(email, password, role) {
      const user = this.findUser(email);
      if (!user) return { ok: false, error: 'No account found for this email address.' };
      if (role && user.role !== role) return { ok: false, error: role === 'admin' ? 'This email is not registered as an administrator.' : 'Please use the administrator login for this account.' };
      if (!user.verified) {
        const r = this.requestOtp(email, 'signup');
        return { ok: false, error: 'Please verify your email address to continue.', needsVerify: true, email, demoCode: r.code };
      }
      if (hashPassword(password, user.salt) !== user.passwordHash) return { ok: false, error: 'Incorrect password. Please try again or reset it.' };
      this.setSession(user);
      return { ok: true, user: V.clone(user) };
    },
    loginOtp(email, code, role) {
      const user = this.findUser(email);
      if (!user) return { ok: false, error: 'No account found for this email address.' };
      if (role && user.role !== role) return { ok: false, error: 'This email is not registered for that role.' };
      if (!user.otp || user.otp.purpose !== 'login') return { ok: false, error: 'No active login code. Please request one.' };
      if (Date.now() > user.otp.expiresAt) return { ok: false, error: 'This code has expired. Please request a new one.' };
      if (String(code).trim() !== user.otp.code) return { ok: false, error: 'Incorrect code. Please try again.' };
      user.otp = null;
      user.verified = true;
      writeDB();
      this.setSession(user);
      return { ok: true, user: V.clone(user) };
    },
    requestLoginOtp(email, role) {
      const user = this.findUser(email);
      if (!user) return { ok: false, error: 'No account found for this email address.' };
      if (role && user.role !== role) return { ok: false, error: 'This email is not registered for that role.' };
      const r = this.requestOtp(email, 'login');
      return { ok: true, code: r.code, email: user.email };
    },
    verifyResetOtp(email, code) {
      const user = this.findUser(email);
      if (!user) return { ok: false, error: 'No account found for this email address.' };
      if (!user.otp || user.otp.purpose !== 'reset') return { ok: false, error: 'No active reset code. Please request one.' };
      if (Date.now() > user.otp.expiresAt) return { ok: false, error: 'This code has expired. Please request a new one.' };
      if (String(code).trim() !== user.otp.code) return { ok: false, error: 'Incorrect verification code.' };
      return { ok: true };
    },
    resetPassword(email, code, newPassword) {
      const v = this.verifyResetOtp(email, code);
      if (!v.ok) return v;
      const user = this.findUser(email);
      user.salt = randomToken(12);
      user.passwordHash = hashPassword(newPassword, user.salt);
      user.otp = null;
      writeDB();
      return { ok: true };
    },
    changePassword(userId, current, next) {
      const user = db.users.find(u => u.id === userId);
      if (!user) return { ok: false, error: 'User not found' };
      if (hashPassword(current, user.salt) !== user.passwordHash) return { ok: false, error: 'Your current password is incorrect.' };
      user.salt = randomToken(12);
      user.passwordHash = hashPassword(next, user.salt);
      writeDB();
      return { ok: true };
    },
    updateProfile(userId, patch) {
      const user = db.users.find(u => u.id === userId);
      if (!user) return { ok: false };
      if (patch.name) user.name = patch.name;
      if (patch.phone != null) user.phone = patch.phone;
      if (patch.profile) user.profile = Object.assign({}, user.profile, patch.profile);
      writeDB();
      return { ok: true, user: V.clone(user) };
    },

    /* ---------------------------------------------------------------- applications */
    myApplication(userId) {
      const app = db.applications.find(a => a.userId === userId);
      return app ? V.clone(app) : null;
    },
    application(id) {
      const app = db.applications.find(a => a.id === id || a.applicationNo === id);
      return app ? V.clone(app) : null;
    },
    applications(filter) {
      filter = filter || {};
      let list = db.applications.filter(a => {
        if (filter.excludeDrafts !== false && a.status === 'draft') return false;
        return true;
      });
      if (filter.status && filter.status !== 'all') list = list.filter(a => a.status === filter.status);
      if (filter.course && filter.course !== 'all') list = list.filter(a => a.preferences.includes(filter.course));
      if (filter.q) {
        const q = filter.q.toLowerCase();
        list = list.filter(a => (a.personal.fullName + ' ' + a.personal.email + ' ' + (a.applicationNo || '') + ' ' + a.personal.phone).toLowerCase().includes(q));
      }
      return V.clone(list).sort((a, b) => new Date(b.submittedAt || b.updatedAt) - new Date(a.submittedAt || a.updatedAt));
    },
    createApplication(userId) {
      const existing = db.applications.find(a => a.userId === userId);
      if (existing) return V.clone(existing);
      const user = db.users.find(u => u.id === userId) || {};
      const app = V.emptyApplication(user);
      app.id = V.uid('app');
      app.preferences = ['', '', ''];
      db.applications.push(app);
      writeDB();
      return V.clone(app);
    },
    saveApplication(app) {
      if (!app || !app.id) return null;
      const idx = db.applications.findIndex(a => a.id === app.id);
      if (idx < 0) return null;
      const clone = V.clone(app);
      clone.updatedAt = nowISO();
      db.applications[idx] = clone;
      writeDB();
      return V.clone(clone);
    },
    submitApplication(appId) {
      const app = db.applications.find(a => a.id === appId);
      if (!app) return { ok: false, error: 'Application not found.' };
      if (app.status !== 'draft') return { ok: false, error: 'This application has already been submitted.' };
      const missing = V.applicationMissing(app);
      if (missing.length) return { ok: false, error: 'Please complete: ' + missing.slice(0, 3).join(', ') + (missing.length > 3 ? ' and more' : '') };
      app.status = 'submitted';
      app.submittedAt = nowISO();
      app.updatedAt = app.submittedAt;
      app.applicationNo = 'VVITU-2027-' + String(db.counters.appNo++).padStart(4, '0');
      app.statusHistory.push({ status: 'submitted', at: app.submittedAt, note: 'Application submitted successfully', by: 'student' });
      db.notifications.unshift({
        id: V.uid('n'), userId: app.userId, type: 'success',
        title: 'Application submitted — ' + app.applicationNo,
        body: 'We have received your application. You can track its status from your dashboard. Email and SMS confirmation sent to ' + app.personal.email + ' and ' + app.personal.phone + '.',
        channels: ['email', 'sms'], read: false, createdAt: nowISO(), link: '#/application'
      });
      writeDB();
      return { ok: true, app: V.clone(app) };
    },
    setStatus(appId, status, note, actor) {
      const app = db.applications.find(a => a.id === appId);
      if (!app) return { ok: false, error: 'Application not found.' };
      if (!V.STATUS[status] || status === 'draft') return { ok: false, error: 'Invalid status.' };
      if (status === 'selected' && app.status !== 'selected') {
        const c = db.courses.find(c => c.id === app.preferences[0]);
        if (c && c.filled >= c.seats) return { ok: false, error: 'No seats remain in ' + c.short + '. Increase seat intake before selecting this applicant.' };
        if (c && !app.seatAllocated) { c.filled = Math.min(c.seats, c.filled + 1); app.seatAllocated = true; }
      }
      if (app.status === 'selected' && status !== 'selected' && app.seatAllocated) {
        const c = db.courses.find(c => c.id === app.preferences[0]);
        if (c) c.filled = Math.max(0, c.filled - 1);
        app.seatAllocated = false;
      }
      app.status = status;
      app.adminNote = note || app.adminNote || '';
      app.updatedAt = nowISO();
      app.statusHistory.push({ status, at: nowISO(), note: note || '', by: actor || 'admin' });
      const labels = { submitted: 'Submitted', under_review: 'Under Review', shortlisted: 'Shortlisted', selected: 'Selected', rejected: 'Rejected' };
      const messages = {
        submitted: 'Your application is back in the submitted queue.',
        under_review: 'Our admissions team has started reviewing your application and documents.',
        shortlisted: 'Congratulations — you have been shortlisted. Watch your email for counselling instructions.',
        selected: 'Congratulations! You have been selected. Please pay the admission fee from your dashboard to confirm your seat.',
        rejected: 'We regret that we cannot offer you a seat in this cycle. Your counselling team can guide you on next steps.'
      };
      db.notifications.unshift({
        id: V.uid('n'), userId: app.userId, type: status === 'rejected' ? 'error' : status === 'selected' ? 'success' : 'status',
        title: 'Application status updated: ' + labels[status],
        body: messages[status] + (note ? ' Note from admissions: ' + note : ''),
        channels: ['email', 'sms'], read: false, createdAt: nowISO(),
        link: '#/application'
      });
      writeDB();
      return { ok: true, app: V.clone(app) };
    },
    verifyDocument(appId, key, verified, actor) {
      const app = db.applications.find(a => a.id === appId);
      if (!app || !app.documents[key]) return { ok: false };
      app.documents[key].verified = !!verified;
      app.verifiedDocs = app.verifiedDocs || {};
      app.verifiedDocs[key] = !!verified;
      writeDB();
      return { ok: true };
    },
    payFee(appId, details) {
      const app = db.applications.find(a => a.id === appId);
      if (!app) return { ok: false, error: 'Application not found.' };
      if (app.fee.status === 'paid') return { ok: false, error: 'This fee has already been paid.' };
      if (app.status === 'draft') return { ok: false, error: 'Submit your application before paying the fee.' };
      app.fee = {
        status: 'paid', amount: V.FEE_APPLICATION, currency: 'INR',
        txnId: 'TXN' + Date.now().toString().slice(-10) + Math.floor(Math.random() * 90 + 10),
        paidAt: nowISO(),
        receiptNo: 'RCPT-2027-' + String(db.counters.receiptNo++).padStart(5, '0'),
        method: details.method || 'Card',
        last4: details.last4 || '4242'
      };
      app.statusHistory.push({ status: 'fee_paid', at: nowISO(), note: 'Application fee ' + V.money(V.FEE_APPLICATION) + ' paid', by: 'student' });
      db.notifications.unshift({
        id: V.uid('n'), userId: app.userId, type: 'success',
        title: 'Payment received — ' + V.money(V.FEE_APPLICATION),
        body: 'Receipt ' + app.fee.receiptNo + ' has been generated. Transaction ID ' + app.fee.txnId + '. Email and SMS receipts sent.',
        channels: ['email', 'sms'], read: false, createdAt: nowISO(), link: '#/payment'
      });
      writeDB();
      return { ok: true, app: V.clone(app) };
    },

    /* ---------------------------------------------------------------- notifications */
    notifications(userId) { return V.clone(db.notifications.filter(n => n.userId === userId)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); },
    unreadCount(userId) { return db.notifications.filter(n => n.userId === userId && !n.read).length; },
    markRead(id, userId) { const n = db.notifications.find(n => n.id === id && n.userId === userId); if (n) { n.read = true; writeDB(); } },
    markAllRead(userId) { db.notifications.forEach(n => { if (n.userId === userId) n.read = true; }); writeDB(); },

    /* ---------------------------------------------------------------- stats */
    stats() {
      const apps = db.applications.filter(a => a.status !== 'draft');
      const byStatus = { submitted: 0, under_review: 0, shortlisted: 0, selected: 0, rejected: 0 };
      apps.forEach(a => { if (byStatus[a.status] != null) byStatus[a.status]++; });
      const paid = apps.filter(a => a.fee && a.fee.status === 'paid').length;
      const totalSeats = db.courses.reduce((s, c) => s + c.seats, 0);
      const filled = db.courses.reduce((s, c) => s + c.filled, 0);
      const perCourse = db.courses.map(c => {
        const first = apps.filter(a => a.preferences[0] === c.id).length;
        const anyPref = apps.filter(a => a.preferences.includes(c.id)).length;
        return { id: c.id, code: c.code, name: c.name, short: c.short, level: c.level, seats: c.seats, filled: c.filled, applications: first, anyPref };
      });
      return {
        total: apps.length,
        drafts: db.applications.filter(a => a.status === 'draft').length,
        byStatus,
        paid,
        totalSeats,
        filled,
        pending: byStatus.submitted + byStatus.under_review + byStatus.shortlisted,
        students: db.users.filter(u => u.role === 'student').length,
        perCourse,
        revenue: paid * V.FEE_APPLICATION,
        enquiries: db.enquiries.length
      };
    }
  };

  V.applicationMissing = function (app) {
    const missing = [];
    const p = app.personal || {}, pa = app.parents || {}, a = app.academics || {}, ad = app.address || {};
    if (!p.fullName || !p.dob || !p.gender || !p.category) missing.push('personal details');
    if (!p.email || !p.phone) missing.push('contact details');
    if (!pa.fatherName || !pa.motherName || !pa.annualIncome) missing.push('parent details');
    if (!a.tenth?.percentage || !a.tenth?.institution || !a.tenth?.year) missing.push('10th marks');
    if (!a.twelfth?.percentage || !a.twelfth?.institution || !a.twelfth?.year) missing.push('12th / diploma marks');
    if (!a.entrance?.exam) missing.push('entrance exam');
    if (!ad.line1 || !ad.city || !ad.state || !ad.pincode) missing.push('address');
    const docs = app.documents || {};
    ['photo', 'signature', 'marksheet10', 'marksheet12', 'idProof'].forEach(k => { if (!docs[k]) missing.push(k.replace(/([A-Z])/g, ' $1').toLowerCase()); });
    if (!app.preferences || !app.preferences[0] || !app.preferences[1] || !app.preferences[2]) missing.push('three course preferences');
    if (!app.declaration) missing.push('declaration');
    return missing;
  };

  V.applicationCompletion = function (app) {
    if (!app) return 0;
    const checks = [];
    const p = app.personal || {}, pa = app.parents || {}, ac = app.academics || {}, ad = app.address || {};
    checks.push(p.fullName, p.dob, p.gender, p.category, p.email, p.phone, p.aadhaar);
    checks.push(pa.fatherName, pa.motherName, pa.annualIncome, pa.parentPhone);
    checks.push(ac.tenth?.percentage, ac.twelfth?.percentage, ac.entrance?.exam, ac.entrance?.rank);
    checks.push(ad.line1, ad.city, ad.state, ad.pincode);
    checks.push(app.documents?.photo, app.documents?.signature, app.documents?.marksheet10, app.documents?.marksheet12, app.documents?.idProof);
    checks.push(app.preferences?.[0], app.preferences?.[1], app.preferences?.[2]);
    checks.push(app.declaration);
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  };

  V.checkEligibility = function (course, app) {
    const issues = [];
    const info = [];
    if (!course) return { ok: false, issues: ['Programme not found.'], info };
    const a = app && app.academics ? app.academics : {};
    const tenth = Number(a.tenth?.percentage);
    const twelfth = Number(a.twelfth?.percentage);
    const stream = (a.twelfth?.stream || '').toUpperCase();
    const el = course.eligibility || {};
    if (tenth && el.min10 && tenth < el.min10) issues.push('10th aggregate ' + tenth + '% is below the required ' + el.min10 + '%.');
    if (!tenth) info.push('Add your 10th percentage to confirm eligibility.');
    if (twelfth && el.min12 && twelfth < el.min12) issues.push('12th / diploma aggregate ' + twelfth + '% is below the required ' + el.min12 + '%.');
    if (!twelfth) info.push('Add your 12th / diploma percentage to confirm eligibility.');
    if (stream && el.stream && el.stream !== 'Any' && !el.stream.split('/').map(s => s.trim().toUpperCase()).includes(stream)) {
      issues.push('This programme requires a ' + el.stream + ' background. Your stream is ' + stream + '.');
    }
    if (el.minRank && a.entrance?.rank && Number(a.entrance.rank) > el.minRank) {
      issues.push('Your entrance rank (' + a.entrance.rank + ') is outside the typical cut-off (≤ ' + el.minRank + ').');
    }
    if (el.entrance && a.entrance?.exam && el.entrance !== 'Any' && !el.entrance.toLowerCase().includes(a.entrance.exam.toLowerCase())) {
      info.push('Accepted entrance exams: ' + el.entrance + '.');
    }
    return { ok: issues.length === 0, issues, info };
  };

  V.statusHistoryFor = function (app) {
    const steps = [
      { key: 'submitted', title: 'Application Submitted', desc: 'Application received and acknowledgement generated.' },
      { key: 'under_review', title: 'Under Review', desc: 'Admissions team is verifying your documents and eligibility.' },
      { key: 'shortlisted', title: 'Shortlisted', desc: 'You meet the criteria and have been shortlisted for counselling.' },
      { key: 'selected', title: 'Selected', desc: 'Offer issued. Pay the admission fee to confirm your seat.' }
    ];
    const currentIdx = app.status === 'rejected' ? -1 : (V.STATUS[app.status]?.step ?? -1);
    return steps.map((s, i) => {
      const hist = (app.statusHistory || []).find(h => h.status === s.key);
      return Object.assign({}, s, {
        done: i < currentIdx || (app.status === 'selected' && i === currentIdx),
        current: i === currentIdx && app.status !== 'selected',
        at: hist ? hist.at : null,
        note: hist ? hist.note : ''
      });
    });
  };

  V.cycleYear = 2027;

  init();
})();
