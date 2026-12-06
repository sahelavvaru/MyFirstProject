/* ==========================================================================
   VVITU Admissions — app shell, router, chatbot
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V;
  const $ = V.$, $$ = V.$$;

  V.routes = V.routes || {};
  V.route = function (path, page) { V.routes[path] = page; };

  /* ------------------------------------------------------------------ routing */
  function parseHash() {
    let h = location.hash.replace(/^#/, '') || '/home';
    if (h.charAt(0) !== '/') h = '/' + h;
    const qi = h.indexOf('?');
    const path = (qi >= 0 ? h.slice(0, qi) : h).replace(/\/+$/, '') || '/home';
    return { path: path, query: V.parseQuery(qi >= 0 ? h.slice(qi + 1) : ''), raw: h };
  }
  function matchRoute(path) {
    if (V.routes[path]) return { page: V.routes[path], params: {} };
    const parts = path.split('/').filter(Boolean);
    for (const key of Object.keys(V.routes)) {
      const kp = key.split('/').filter(Boolean);
      if (kp.length !== parts.length) continue;
      const params = {}; let ok = true;
      for (let i = 0; i < kp.length; i++) {
        if (kp[i].charAt(0) === ':') params[kp[i].slice(1)] = decodeURIComponent(parts[i]);
        else if (kp[i] !== parts[i]) { ok = false; break; }
      }
      if (ok) return { page: V.routes[key], params };
    }
    return null;
  }
  V.go = function (hash) { location.hash = hash; };
  V.loginRedirect = function (next, role) {
    const q = [];
    if (next) q.push('next=' + encodeURIComponent(next));
    if (role === 'admin') q.push('role=admin');
    location.hash = '#/login' + (q.length ? '?' + q.join('&') : '');
  };

  /* ------------------------------------------------------------------ header / drawer */
  const NAV = [
    { href: '#/home', key: 'nav.home' },
    { href: '#/courses', key: 'nav.courses' },
    { href: '#/about', key: 'nav.about' },
    { href: '#/contact', key: 'nav.contact' },
    { href: '#/faq', key: 'nav.faq' }
  ];

  function brandMarkup(user) {
    return '<a class="brand" href="#/home">' +
      '<span class="brand__mark">' + V.crest(46) + '</span>' +
      '<span><span class="brand__name">VVITU</span><span class="brand__sub">' + V.localized('Vasireddy Venkatadri Intl. Technological University', 'వాసిరెడ్డి వెంకటాద్రి ఇంటర్నేషనల్ టెక్. యూనివర్సిటీ') + '</span></span>' +
      '</a>';
  }

  function navMarkup(path) {
    return NAV.map(n => {
      const active = path === n.href.slice(1) || (n.href === '#/courses' && path.startsWith('/course'));
      return '<a class="nav-link' + (active ? ' is-active' : '') + '" href="' + n.href + '">' + V.t(n.key) + '</a>';
    }).join('');
  }

  function toolsMarkup(user) {
    const theme = V.getTheme();
    const lang = V.getLang();
    let html = '<div class="header-tools">' +
      '<button class="lang-btn" type="button" data-lang-toggle aria-label="' + (lang === 'en' ? 'తెలుగు' : 'English') + ' — ' + V.t('lang.label') + '" title="' + V.t('lang.label') + '">' +
      V.icon('globe', 16) + '<span>' + (lang === 'en' ? 'తెలుగు' : 'English') + '</span></button>' +
      '<button class="theme-btn" type="button" data-theme-toggle aria-label="' + (theme === 'dark' ? V.t('theme.toLight') : V.t('theme.toDark')) + '" title="' + (theme === 'dark' ? V.t('theme.toLight') : V.t('theme.toDark')) + '">' +
      V.icon(theme === 'dark' ? 'sun' : 'moon', 17) + '</button></div>';
    if (user && user.role === 'student') {
      const unread = V.store.unreadCount(user.id);
      html += '<a class="icon-btn bell-wrap" href="#/notifications" aria-label="' + V.t('nav.notifications') + (unread ? ' (' + unread + ' unread)' : '') + '">' + V.icon('bell', 19) + (unread ? '<span class="bell-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</a>';
    }
    if (user) {
      html += '<div class="user-menu">' +
        '<button class="icon-btn" type="button" data-user-toggle aria-expanded="false" aria-haspopup="true" aria-label="Account menu, ' + V.esc(user.name) + ' (' + V.esc(V.initials(user.name)) + ')">' +
        '<span class="avatar" aria-hidden="true">' + V.esc(V.initials(user.name)) + '</span></button>' +
        '<div class="user-menu__panel" hidden>' +
        '<div class="user-menu__head"><strong>' + V.esc(user.name) + '</strong><span>' + V.esc(user.email) + '</span></div>' +
        (user.role === 'admin'
          ? '<a href="#/admin">' + V.icon('shield', 16) + ' Admin console</a><a href="#/admin/applications">' + V.icon('clipboard', 16) + ' Applications</a>'
          : '<a href="#/dashboard">' + V.icon('home', 16) + ' ' + V.t('nav.dashboard') + '</a>' +
          '<a href="#/application">' + V.icon('file', 16) + ' My application</a>' +
          '<a href="#/profile">' + V.icon('user', 16) + ' ' + V.t('nav.profile') + '</a>' +
          '<a href="#/notifications">' + V.icon('bell', 16) + ' ' + V.t('nav.notifications') + '</a>') +
        '<button type="button" data-logout>' + V.icon('logout', 16) + ' ' + V.t('nav.logout') + '</button>' +
        '</div></div>';
    } else {
      html += '<a class="nav-link desktop-login" href="#/login">' + V.t('nav.login') + '</a>' +
        '<a class="btn btn-primary btn-sm" href="#/apply">' + V.t('nav.apply') + '</a>';
    }
    return html;
  }

  function renderHeaderShell(path, user) {
    return '<div class="container header-inner">' + brandMarkup(user) +
      '<nav class="nav-links" aria-label="' + V.t('nav.main') + '">' + navMarkup(path) + '</nav>' +
      '<div class="nav-actions">' + toolsMarkup(user) +
      '<button class="icon-btn mobile-toggle" type="button" data-open-drawer aria-label="Open menu" aria-controls="mobileDrawer" aria-expanded="false">' + V.icon('menu', 22) + '</button>' +
      '</div></div>';
  }

  function drawerMarkup(path, user) {
    let links = NAV.map(n => {
      const active = path === n.href.slice(1) || (n.href === '#/courses' && path.startsWith('/course'));
      return '<a href="' + n.href + '" class="' + (active ? 'is-active' : '') + '">' + V.t(n.key) + '</a>';
    }).join('');
    if (user && user.role === 'student') {
      links += '<a href="#/dashboard">' + V.t('nav.dashboard') + '</a><a href="#/application">My application</a><a href="#/notifications">' + V.t('nav.notifications') + '</a><a href="#/profile">' + V.t('nav.profile') + '</a>';
    }
    if (user && user.role === 'admin') links += '<a href="#/admin">Admin console</a>';
    let actions = '';
    if (user) {
      actions = '<a class="btn btn-outline btn-block" href="' + (user.role === 'admin' ? '#/admin' : '#/dashboard') + '">' + (user.role === 'admin' ? 'Admin dashboard' : V.t('nav.dashboard')) + '</a>' +
        '<button class="btn btn-ghost btn-block" type="button" data-logout>' + V.t('nav.logout') + '</button>';
    } else {
      actions = '<a class="btn btn-primary btn-block" href="#/apply">' + V.t('nav.apply') + '</a>' +
        '<a class="btn btn-outline btn-block" href="#/login">' + V.t('nav.login') + '</a>';
    }
    return '<div class="drawer-head">' + brandMarkup(user) +
      '<button class="icon-btn" type="button" data-close-drawer aria-label="Close menu">' + V.icon('x', 20) + '</button></div>' +
      '<nav class="drawer-links" aria-label="' + V.t('nav.mobile') + '">' + links + '</nav>' +
      '<div class="drawer-actions">' + actions + '</div>';
  }

  function ensureDrawer() {
    let backdrop = $('#drawerBackdrop');
    let drawer = $('#mobileDrawer');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'drawer-backdrop';
      backdrop.id = 'drawerBackdrop';
      document.body.appendChild(backdrop);
    }
    if (!drawer) {
      drawer = document.createElement('aside');
      drawer.className = 'mobile-drawer';
      drawer.id = 'mobileDrawer';
      drawer.setAttribute('aria-label', 'Mobile navigation');
      document.body.appendChild(drawer);
    }
    return { drawer, backdrop };
  }
  V.openDrawer = function () {
    const { drawer, backdrop } = ensureDrawer();
    drawer.removeAttribute('inert');
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    const btn = $('[data-open-drawer]');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    const first = drawer.querySelector('a, button');
    if (first) setTimeout(() => first.focus(), 60);
  };
  V.closeDrawer = function () {
    const { drawer, backdrop } = ensureDrawer();
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    const btn = $('[data-open-drawer]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (btn) btn.focus();
  };

  function renderHeader(path, user) {
    const el = $('#site-header');
    if (!el) return;
    el.innerHTML = renderHeaderShell(path, user);
    const { drawer } = ensureDrawer();
    drawer.innerHTML = drawerMarkup(path, user);
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
  }

  /* ------------------------------------------------------------------ footer */
  function renderFooter(user) {
    const el = $('#site-footer');
    if (!el) return;
    const programmes = V.store.courses().slice(0, 5).map(c => '<li><a href="#/course/' + c.id + '">' + V.esc(c.short) + ' — ' + V.esc(c.level) + '</a></li>').join('');
    el.innerHTML =
      '<footer class="site-footer">' +
      '<div class="container footer-top"><div class="footer-grid">' +
      '<div class="footer-brand">' + brandMarkup(user) +
      '<p>' + V.localized('A private university in Nambur, Andhra Pradesh, shaping technically capable and socially responsible graduates since 2007.', 'నంబూరు, ఆంధ్రప్రదేశ్‌లో 2007 నుంచి సాంకేతిక సామర్థ్యం, సామాజిక బాధ్యత గల గ్రాడ్యుయేట్లను తయారు చేస్తున్న ప్రైవేట్ యూనివర్సిటీ.') + '</p>' +
      '<div class="socials" aria-label="Social media">' +
      '<a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">' + V.icon('facebook', 16) + '</a>' +
      '<a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">' + V.icon('instagram', 16) + '</a>' +
      '<a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">' + V.icon('linkedin', 16) + '</a>' +
      '<a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube">' + V.icon('youtube', 16) + '</a>' +
      '</div></div>' +
      '<div class="footer-col"><h3>' + V.t('nav.main') + '</h3><ul>' +
      NAV.map(n => '<li><a href="' + n.href + '">' + V.t(n.key) + '</a></li>').join('') +
      '<li><a href="#/login">' + V.t('nav.login') + '</a></li>' +
      '</ul></div>' +
      '<div class="footer-col"><h3>' + V.localized('Programmes', 'కోర్సులు') + '</h3><ul>' + programmes +
      '<li><a href="#/courses">' + V.localized('View all programmes', 'అన్ని కోర్సులు') + '</a></li></ul></div>' +
      '<div class="footer-col"><h3>' + V.localized('Contact', 'సంప్రదింపు') + '</h3><ul class="footer-contact">' +
      '<li>' + V.icon('pin', 16) + '<span>' + V.esc(V.UNIVERSITY.address) + '</span></li>' +
      '<li>' + V.icon('phone', 16) + '<span><a href="tel:+918632345679">' + V.UNIVERSITY.admissionsPhone + '</a></span></li>' +
      '<li>' + V.icon('mail', 16) + '<span><a href="mailto:' + V.UNIVERSITY.email + '">' + V.UNIVERSITY.email + '</a></span></li>' +
      '<li>' + V.icon('clock', 16) + '<span>' + V.localized('Mon–Sat, 9:00 am – 5:00 pm IST', 'సోమ–శని, 9:00 – 17:00 IST') + '</span></li>' +
      '</ul>' +
      '<form class="newsletter" id="newsletterForm" novalidate><label class="sr-only" for="newsletterEmail">Email for updates</label>' +
      '<input class="input" id="newsletterEmail" name="email" type="email" placeholder="' + V.localized('Email for admission updates', 'అడ్మిషన్ అప్‌డేట్ల కోసం ఈమెయిల్') + '" autocomplete="email">' +
      '<button class="btn btn-gold btn-sm" type="submit">' + V.localized('Join', 'చేరండి') + '</button></form>' +
      '</div></div></div>' +
      '<div class="footer-bottom"><div class="container footer-bottom__inner">' +
      '<span>© ' + new Date().getFullYear() + ' VVITU. ' + V.localized('All rights reserved.', 'సర్వ హక్కులు కలవు.') + '</span>' +
      '<div class="footer-legal">' +
      '<button class="btn btn-ghost btn-sm" type="button" data-legal="privacy">' + V.localized('Privacy', 'గోప్యత') + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-legal="terms">' + V.localized('Terms', 'నిబంధనలు') + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-legal="accessibility">' + V.localized('Accessibility', 'అందుబాటు') + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-reset-demo>' + V.localized('Reset demo data', 'డెమో డేటా రీసెట్') + '</button>' +
      '</div>' +
      '<span class="footer-note">' + V.localized('Demo build · data stays in this browser', 'డెమో · డేటా ఈ బ్రౌజర్‌లోనే') + '</span>' +
      '</div></div></footer>';
    bindFooter(user);
  }

  function bindFooter(user) {
    const form = $('#newsletterForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const input = $('#newsletterEmail');
        const ok = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(input.value.trim());
        if (!ok) { input.setAttribute('aria-invalid', 'true'); V.toast('Enter a valid email address.', 'error'); input.focus(); return; }
        input.removeAttribute('aria-invalid');
        V.toast('You are subscribed to admission updates at ' + input.value.trim() + '.', 'success');
        form.reset();
      });
    }
    $$('[data-legal]').forEach(btn => btn.addEventListener('click', () => showLegal(btn.dataset.legal)));
    const reset = $('[data-reset-demo]');
    if (reset) reset.addEventListener('click', async () => {
      if (await V.confirm({ title: 'Reset demo data?', message: 'This clears all accounts, applications, payments and enquiries stored in this browser, and restores the seeded demo. This cannot be undone.', confirmText: 'Reset everything', tone: 'danger' })) {
        V.store.reset();
        location.hash = '#/home';
        location.reload();
      }
    });
  }

  function showLegal(kind) {
    const content = {
      privacy: '<h3>Privacy notice</h3><p>This demonstration site stores everything you enter — including uploaded documents — only in your browser’s local storage. No data is transmitted to a server, and no analytics or third-party trackers are used.</p><p>In a production deployment, VVITU would process personal data only for admissions, in line with the Digital Personal Data Protection Act, 2023. Applicants would be able to request access, correction or deletion by writing to <a href="mailto:admissions@vvitu.edu.in">admissions@vvitu.edu.in</a>.</p><p>Passwords in this demo are stored as salted hashes. OTPs, email and SMS delivery, and payments are simulated.</p>',
      terms: '<h3>Terms of use</h3><p>This is a demonstration application created for evaluation. It is not an official VVITU admissions system. Programme details, fees, dates and seat counts are illustrative.</p><p>Do not enter real personal documents or payment information. The “Reset demo data” control permanently removes everything stored in this browser.</p>',
      accessibility: '<h3>Accessibility statement</h3><p>This site is designed to meet WCAG 2.2 AA guidance: semantic landmarks, visible focus indicators, labelled form controls, error messages announced to assistive technology, keyboard-operable dialogs, reduced-motion support and contrast-checked colours in both light and dark themes.</p><p>If you encounter a barrier, contact <a href="mailto:admissions@vvitu.edu.in">admissions@vvitu.edu.in</a> with the page and a short description.</p>'
    }[kind];
    V.modal({ title: kind.charAt(0).toUpperCase() + kind.slice(1), body: content, actions: [{ label: 'Close', variant: 'btn-primary' }] });
  }

  /* ------------------------------------------------------------------ shared actions */
  function startApplication(courseId) {
    const user = V.store.currentUser();
    const target = '#/apply' + (courseId ? '?course=' + encodeURIComponent(courseId) : '');
    if (!user || user.role !== 'student') {
      V.toast('Please sign in as a student to start your application.', 'info');
      V.loginRedirect(target);
      return;
    }
    let app = V.store.myApplication(user.id);
    if (app && app.status !== 'draft') {
      V.toast('You already have a submitted application. Open it to view your status.', 'info');
      location.hash = '#/application';
      return;
    }
    if (!app) app = V.store.createApplication(user.id);
    if (courseId && !app.preferences.includes(courseId)) {
      const idx = app.preferences.findIndex(p => !p);
      if (idx >= 0) app.preferences[idx] = courseId;
      else app.preferences[2] = courseId;
      V.store.saveApplication(app);
    }
    location.hash = target;
  }
  V.startApplication = startApplication;

  /* ------------------------------------------------------------------ navigation */
  let currentPath = null;
  function navigate(opts) {
    opts = opts || {};
    const { path, query, raw } = parseHash();
    const user = V.store.currentUser();
    let match = matchRoute(path);
    const isAdminPath = path === '/admin' || path.startsWith('/admin/');

    if (!match) {
      match = { page: V.routes['*'] || { title: 'Not found', render: () => '<div class="container section"><h1>Page not found</h1><p><a href="#/home">Back home</a></p></div>' }, params: {} };
    }
    const page = match.page;
    const ctx = { params: match.params || {}, query, path, user, raw };

    // Route guards
    if (page.auth === 'student' && (!user || user.role !== 'student')) {
      V.loginRedirect(raw);
      return;
    }
    if (page.auth === 'admin' && (!user || user.role !== 'admin')) {
      V.loginRedirect(raw, 'admin');
      return;
    }
    if (isAdminPath && user && user.role !== 'admin') {
      V.toast('Administrator access required.', 'error');
      location.hash = '#/dashboard';
      return;
    }

    const layout = page.layout || (isAdminPath ? 'admin' : 'public');
    document.body.dataset.layout = layout;
    const header = $('#site-header');
    const footer = $('#site-footer');
    if (header) header.style.display = layout === 'admin' ? 'none' : '';
    if (footer) footer.style.display = layout === 'admin' ? 'none' : '';
    if (layout !== 'admin') {
      renderHeader(path, user);
      renderFooter(user);
    } else {
      if (header) header.innerHTML = '';
      if (footer) footer.innerHTML = '';
    }

    const app = $('#app');
    try {
      app.innerHTML = page.render(ctx);
    } catch (err) {
      console.error(err);
      app.innerHTML = '<div class="container section"><div class="alert alert-danger"><div><strong>Something went wrong.</strong><p class="mb-0">Please reload the page. Details: ' + V.esc(err.message) + '</p></div></div></div>';
    }
    document.title = (page.title ? page.title + ' · ' : '') + 'VVITU Admissions 2027–28';
    try { if (page.mount) page.mount(ctx); } catch (err) { console.error('Mount error', err); }

    const samePath = currentPath === path;
    currentPath = path;
    if (!samePath || opts.forceTop) {
      if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }
    if (opts.focus !== false) {
      const h1 = app.querySelector('h1');
      if (h1) h1.setAttribute('tabindex', '-1');
    }
    V.closeDrawer && (layout !== 'admin') && (document.querySelector('#mobileDrawer.is-open') && V.closeDrawer());
  }
  V.navigate = navigate;

  /* ------------------------------------------------------------------ chat */
  const CHAT_INTENTS = [
    { keys: ['fee', 'fees', 'cost', 'tuition', 'ఫీజు'], q: 'What are the fees?', en: 'The application fee is ₹1,000 (non-refundable). Tuition ranges from ₹1.05 lakh to ₹1.65 lakh per year for B.Tech, ₹90,000–₹1.25 lakh for M.Tech/MBA. Hostel and transport are billed separately. See <a href="#/courses">programme fees</a>.', te: 'దరఖాస్తు ఫీజు ₹1,000 (తిరిగి చెల్లించబడదు). B.Tech ట్యూషన్ సంవత్సరానికి ₹1.05–1.65 లక్షలు, M.Tech/MBA ₹90,000–1.25 లక్షలు. <a href="#/courses">కోర్సుల ఫీజులు</a> చూడండి.' },
    { keys: ['eligib', 'marks', 'percentage', 'criteria', 'అర్హత'], q: 'Am I eligible?', en: 'B.Tech requires 10th and 12th aggregates between 45% and 65% depending on the branch, with Maths, Physics and Chemistry (MPC). M.Tech needs a relevant bachelor’s degree; MBA accepts any degree with 50%+. The application form checks your marks automatically. <a href="#/courses">Check programme requirements</a>.', te: 'B.Tech కోసం 10వ, 12వ తరగతిలో 45%–65% (బ్రాంచ్‌ను బట్టి), MPC తప్పనిసరి. M.Techకు సంబంధిత బ్యాచిలర్ డిగ్రీ; MBAకు ఏ డిగ్రీ అయినా 50%+. దరఖాస్తు ఫారమ్ మీ మార్కులను స్వయంగా తనిఖీ చేస్తుంది.' },
    { keys: ['date', 'deadline', 'last date', 'when', 'తేదీ', 'గడువు'], q: 'Important dates', en: 'Applications opened on 15 November 2026. The early decision deadline is 31 January 2027 and the regular deadline is 31 May 2027. Counselling begins 10 June and classes start 1 August 2027. <a href="#/home">See all dates</a>.', te: 'దరఖాస్తులు 15 నవంబర్ 2026న ప్రారంభమయ్యాయి. ముందస్తు గడువు 31 జనవరి 2027, సాధారణ గడువు 31 మే 2027. కౌన్సెలింగ్ 10 జూన్, తరగతులు 1 ఆగస్టు 2027.' },
    { keys: ['hostel', 'stay', 'accommodation', 'వసతి', 'హాస్టల్'], q: 'Hostel facilities', en: 'Separate male and female hostels offer furnished rooms, Wi-Fi, mess and 24×7 security. Hostel fees are billed separately and can be selected in your application. A virtual campus tour can be arranged through the admissions office.', te: 'బాలురు, బాలికలకు వేర్వేరు హాస్టళ్లు — ఫర్నిష్ చేసిన గదులు, Wi-Fi, మెస్, 24×7 భద్రత. హాస్టల్ ఫీజు విడిగా. దరఖాస్తులో ఎంచుకోవచ్చు.' },
    { keys: ['scholarship', 'scholarships', 'merit', 'fee waiver', 'స్కాలర్'], q: 'Scholarships', en: 'Merit scholarships cover 25%–100% of tuition for high scorers, with support for sports achievers, first-generation learners and economically weaker sections. Register for the VVITU Merit Scholarship Test from your dashboard. <a href="#/contact">Talk to a counsellor</a>.', te: 'మెరిట్ స్కాలర్‌షిప్‌లు 25%–100% ట్యూషన్ కవర్ చేస్తాయి. క్రీడలు, మొదటి తరం విద్యార్థులు, ఆర్థికంగా బలహీన వర్గాలకు అదనపు సహాయం. <a href="#/contact">కౌన్సెలర్‌ను సంప్రదించండి</a>.' },
    { keys: ['track', 'status', 'application status', 'స్థితి'], q: 'Track my application', en: 'Sign in and open your dashboard, then choose “Track application”. You will see Submitted, Under Review, Shortlisted, Selected or Rejected, with dates and notes. Status changes also trigger email and SMS alerts.', te: 'సైన్ ఇన్ చేసి డాష్‌బోర్డ్‌లో “దరఖాస్తు ట్రాకింగ్” ఎంచుకోండి. Submitted, Under Review, Shortlisted, Selected లేదా Rejected స్థితి తేదీలతో కనిపిస్తుంది.' },
    { keys: ['document', 'documents', 'upload', 'photo', 'signature', 'పత్రాలు'], q: 'Required documents', en: 'You need a passport photo, signature, 10th marksheet, 12th/diploma marksheet and a government ID proof (Aadhaar/passport/voter ID). JPG, PNG or PDF up to 5 MB each. Images are compressed before saving in this demo.', te: 'పాస్‌పోర్ట్ ఫోటో, సంతకం, 10వ మార్క్‌షీట్, 12వ/డిప్లొమా మార్క్‌షీట్, ప్రభుత్వ ID (ఆధార్/పాస్‌పోర్ట్/ఓటర్ ID) అవసరం. JPG, PNG, PDF — ఒక్కోటి 5 MB వరకు.' },
    { keys: ['contact', 'phone', 'email', 'call', 'address', 'సంప్రదించ'], q: 'Contact admissions', en: 'Call +91 863 234 5679 (Mon–Sat, 9 am–5 pm), email <a href="mailto:admissions@vvitu.edu.in">admissions@vvitu.edu.in</a>, or use the <a href="#/contact">enquiry form</a>. The campus is at Nambur, Guntur District, Andhra Pradesh 522508.', te: 'కాల్ +91 863 234 5679 (సోమ–శని, 9–5), ఈమెయిల్ <a href="mailto:admissions@vvitu.edu.in">admissions@vvitu.edu.in</a>, లేదా <a href="#/contact">విచారణ ఫారమ్</a> ఉపయోగించండి.' },
    { keys: ['apply', 'application', 'how to', 'register', 'దరఖాస్తు'], q: 'How do I apply?', en: 'Create an account with your email and mobile number, verify the OTP, then complete the seven-step application: personal details, parents, academics, address, documents, three course preferences and review. You can save a draft and return any time. <a href="#/signup">Start now</a>.', te: 'ఈమెయిల్, మొబైల్‌తో ఖాతా సృష్టించి OTP ధృవీకరించండి. ఆ తర్వాత ఏడు దశల దరఖాస్తు పూర్తి చేయండి. డ్రాఫ్ట్ సేవ్ చేసి తర్వాత కొనసాగించవచ్చు. <a href="#/signup">ఇప్పుడే ప్రారంభించండి</a>.' },
    { keys: ['payment', 'pay', 'card', 'receipt', 'చెల్లింపు'], q: 'Fee payment', en: 'After submission, open your dashboard and choose “Pay application fee”. The demo accepts any valid-looking card and generates a downloadable receipt. No real money is charged.', te: 'దరఖాస్తు సమర్పించిన తర్వాత డాష్‌బోర్డ్‌లో “దరఖాస్తు ఫీజు చెల్లించండి” ఎంచుకోండి. డెమోలో నిజమైన డబ్బు కట్టబడదు; రసీదు డౌన్‌లోడ్ చేసుకోవచ్చు.' }
  ];

  function initChat() {
    const launcher = $('#chatLauncher');
    const panel = $('#chatPanel');
    const log = $('#chatLog');
    const chips = $('#chatChips');
    const form = $('#chatForm');
    const input = $('#chatInput');
    if (!launcher || !panel) return;
    let opened = false;

    const chipsList = [
      { label: V.localized('Application fee', 'దరఖాస్తు ఫీజు'), text: 'What is the application fee?' },
      { label: V.localized('Eligibility', 'అర్హత'), text: 'Am I eligible?' },
      { label: V.localized('Key dates', 'ముఖ్య తేదీలు'), text: 'What are the important dates?' },
      { label: V.localized('Scholarships', 'స్కాలర్‌షిప్‌లు'), text: 'Tell me about scholarships' },
      { label: V.localized('Documents', 'పత్రాలు'), text: 'What documents are required?' }
    ];
    chips.innerHTML = chipsList.map(c => '<button type="button" data-chip="' + V.esc(c.text) + '">' + V.esc(c.label) + '</button>').join('');

    function bubble(html, who) {
      const el = document.createElement('div');
      el.className = 'msg msg-' + who;
      el.innerHTML = html;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }
    function time() { return new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); }
    function pushBot(html) {
      const wrap = document.createElement('div');
      wrap.innerHTML = html;
      bubble(V.esc(wrap.textContent) + '<span class="msg-time">' + time() + '</span>', 'bot');
      // re-render with safe allow-list of links: text escaped, then restore authored links is complex; use text only + links appended
    }
    function bot(html) {
      const el = bubble(html + '<span class="msg-time">' + time() + '</span>', 'bot');
      return el;
    }
    function greet() {
      if (log.children.length) return;
      bot(V.localized(
        'Namaste! I’m the VVITU admissions assistant. I can help with programmes, eligibility, fees, documents, dates and applications. What would you like to know?',
        'నమస్తే! నేను VVITU అడ్మిషన్ సహాయకుడిని. కోర్సులు, అర్హత, ఫీజులు, పత్రాలు, తేదీలు, దరఖాస్తుల గురించి సహాయం చేస్తాను. మీకు ఏమి తెలుసుకోవాలి?'
      ));
    }
    function answer(text) {
      const lower = text.toLowerCase();
      const intent = CHAT_INTENTS.find(i => i.keys.some(k => lower.includes(k)));
      if (intent) { bot(V.getLang() === 'te' ? intent.te : intent.en); return; }
      if (lower.includes('hi') || lower.includes('hello') || lower.includes('నమస్తే')) {
        bot(V.localized('Hello! Ask me about fees, eligibility, deadlines, documents or how to apply.', 'హలో! ఫీజులు, అర్హత, గడువులు, పత్రాలు లేదా దరఖాస్తు గురించి అడగండి.'));
        return;
      }
      bot(V.localized(
        'I could not find an exact answer. You can ask about fees, eligibility, deadlines, scholarships, hostel, documents, payments or tracking. For personalised help, call +91 863 234 5679 or <a href="#/contact">send an enquiry</a>.',
        'ఖచ్చితమైన సమాధానం కనుగొనలేకపోయాను. ఫీజులు, అర్హత, గడువులు, స్కాలర్‌షిప్‌లు, హాస్టల్, పత్రాలు, చెల్లింపులు లేదా ట్రాకింగ్ గురించి అడగండి. సహాయానికి +91 863 234 5679కు కాల్ చేయండి లేదా <a href="#/contact">విచారణ పంపండి</a>.'
      ));
    }
    function send(text) {
      text = String(text || '').trim();
      if (!text) return;
      bubble(V.esc(text) + '<span class="msg-time">' + time() + '</span>', 'user');
      input.value = '';
      const typing = bubble('<span class="typing" aria-label="Assistant is typing"><span></span><span></span><span></span></span>', 'bot');
      setTimeout(() => { typing.remove(); answer(text); }, 480);
    }
    function open() {
      panel.hidden = false;
      launcher.setAttribute('aria-expanded', 'true');
      opened = true;
      greet();
      setTimeout(() => input.focus(), 80);
    }
    function close() {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    }
    launcher.addEventListener('click', () => { panel.hidden ? open() : close(); });
    $('#chatClose').addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
    form.addEventListener('submit', e => { e.preventDefault(); send(input.value); });
    chips.addEventListener('click', e => {
      const b = e.target.closest('[data-chip]');
      if (b) send(b.dataset.chip);
    });
    // open chat when someone clicks "Ask the assistant" links
    document.addEventListener('click', e => {
      if (e.target.closest('[data-open-chat]')) { e.preventDefault(); open(); }
    });
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    // prefs
    const prefs = V.prefs.get();
    document.documentElement.setAttribute('data-theme', prefs.theme || 'light');
    document.documentElement.lang = prefs.lang || 'en';

    // mobile/drawer + header events (event delegation on document, bound once)
    document.addEventListener('click', e => {
      if (e.target.closest('[data-open-drawer]')) { e.preventDefault(); V.openDrawer(); }
      if (e.target.closest('[data-close-drawer]') || e.target.id === 'drawerBackdrop') { e.preventDefault(); V.closeDrawer(); }
      if (e.target.closest('[data-theme-toggle]')) {
        const next = V.getTheme() === 'dark' ? 'light' : 'dark';
        V.setTheme(next);
        V.toast(next === 'dark' ? V.t('theme.toDark') : V.t('theme.toLight'), 'info', 1800);
        navigate({ keepScroll: true });
      }
      if (e.target.closest('[data-lang-toggle]')) {
        V.setLang(V.getLang() === 'en' ? 'te' : 'en');
        navigate({ keepScroll: true });
        V.toast(V.getLang() === 'te' ? 'భాష తెలుగుకు మార్చబడింది' : 'Language set to English', 'success', 2000);
      }
      const ut = e.target.closest('[data-user-toggle]');
      if (ut) {
        const panel = $('.user-menu__panel', ut.parentElement);
        const isOpen = panel && !panel.hidden;
        $$('.user-menu__panel').forEach(p => { p.hidden = true; });
        if (panel) { panel.hidden = isOpen; ut.setAttribute('aria-expanded', String(!isOpen)); }
      }
      const logout = e.target.closest('[data-logout]');
      if (logout) {
        V.store.logout();
        V.closeDrawer();
        V.toast(V.t('auth.logoutSuccess'), 'success');
        location.hash = '#/home';
        navigate();
      }
      const apply = e.target.closest('[data-apply-course]');
      if (apply) {
        e.preventDefault();
        startApplication(apply.dataset.applyCourse);
      }
      if (e.target.closest('#demoBarClose')) {
        const bar = $('#demo-bar');
        if (bar) bar.remove();
      }
    });

    // scroll shadow
    const onScroll = () => {
      const h = $('#site-header');
      if (h) h.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    window.addEventListener('hashchange', () => navigate());
    if (!location.hash) history.replaceState(null, '', '#/home');
    navigate();
    initChat();
    onScroll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
