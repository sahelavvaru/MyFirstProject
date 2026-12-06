/* ==========================================================================
   VVITU Admissions — student portal (dashboard, profile, application wizard,
   tracking, payment and notifications)
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V;
  const esc = V.esc;
  const t = V.t;

  /* ------------------------------------------------------------------ helpers */
  function pageHead(opts) {
    return '<section class="page-banner"><div class="container">' +
      '<ol class="breadcrumb"><li><a href="#/home">' + esc(V.localized('Home', 'హోమ్')) + '</a></li>' +
      (opts.crumb ? '<li>' + esc(opts.crumb) + '</li>' : '') + '</ol>' +
      '<h1>' + opts.title + '</h1>' +
      (opts.subtitle ? '<p>' + opts.subtitle + '</p>' : '') +
      (opts.actions ? '<div class="hero__actions" style="margin-top:1.2rem">' + opts.actions + '</div>' : '') +
      '</div></section>';
  }

  function studentNav(active) {
    const user = V.store.currentUser();
    const unread = user ? V.store.unreadCount(user.id) : 0;
    const items = [
      ['dashboard', 'Dashboard', 'డాష్‌బోర్డ్', 'home'],
      ['application', 'My application', 'నా దరఖాస్తు', 'file'],
      ['track', 'Track status', 'స్థితి ట్రాక్', 'target'],
      ['payment', 'Fee payment', 'ఫీజు చెల్లింపు', 'creditCard'],
      ['notifications', 'Notifications', 'నోటిఫికేషన్లు', 'bell'],
      ['profile', 'Profile', 'ప్రొఫైల్', 'user']
    ];
    return '<div class="container"><nav class="student-nav" aria-label="' + esc(V.localized('Student portal', 'విద్యార్థి పోర్టల్')) + '">' +
      items.map(function (i) {
        const on = active === i[0];
        return '<a href="#/' + i[0] + '" class="student-nav__link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' +
          V.icon(i[3], 16) + '<span>' + esc(V.localized(i[1], i[2])) + '</span>' +
          (i[0] === 'notifications' && unread ? '<span class="badge badge-danger" style="font-size:.6rem;padding:.05rem .35rem">' + unread + '</span>' : '') +
          '</a>';
      }).join('') + '</nav></div>';
  }

  function emptyState(icon, title, body, actions) {
    return '<div class="empty-state">' + V.icon(icon, 40) +
      '<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p>' +
      (actions ? '<div class="cluster" style="justify-content:center;margin-top:1rem">' + actions + '</div>' : '') +
      '</div>';
  }

  function notifIcon(type) {
    return ({ success: 'checkCircle', error: 'xCircle', announcement: 'bell', status: 'refresh', warning: 'alert' })[type] || 'info';
  }

  function notifItem(n, opts) {
    opts = opts || {};
    const channels = (n.channels || []).map(function (c) {
      return '<span class="badge badge-neutral">' + (c === 'sms' ? 'SMS' : c === 'email' ? 'Email' : esc(c)) + '</span>';
    }).join('');
    return '<div class="notif-item' + (n.read ? '' : ' is-unread') + '">' +
      '<span class="notif-icon">' + V.icon(notifIcon(n.type), 17) + '</span>' +
      '<div style="min-width:0;flex:1">' +
      '<h3>' + esc(n.title) + '</h3>' +
      '<p>' + esc(n.body) + '</p>' +
      '<time datetime="' + esc(n.createdAt) + '">' + V.fmtDateTime(n.createdAt) + '</time>' +
      (channels ? '<div class="notif-channels">' + channels + '</div>' : '') +
      ((opts.actions && (n.link || !n.read)) ? '<div class="cluster mt-1">' +
        (n.link ? '<a class="btn btn-ghost btn-sm" href="' + esc(n.link) + '">' + esc(V.localized('Open', 'తెరవండి')) + '</a>' : '') +
        (!n.read ? '<button class="btn btn-ghost btn-sm" type="button" data-mark-read="' + esc(n.id) + '">' + esc(V.localized('Mark as read', 'చదివినట్లు గుర్తించండి')) + '</button>' : '') +
        '</div>' : '') +
      '</div>' +
      (!opts.actions && !n.read ? '<button class="icon-btn" type="button" data-mark-read="' + esc(n.id) + '" aria-label="' + esc(V.localized('Mark as read', 'చదివినట్లు గుర్తించండి')) + '" title="' + esc(V.localized('Mark as read', 'చదివినట్లు గుర్తించండి')) + '">' + V.icon('check', 15) + '</button>' : '') +
      '</div>';
  }

  function quickAction(href, icon, title, desc) {
    return '<a class="quick-action" href="' + href + '">' + V.icon(icon, 20) +
      '<b>' + esc(title) + '</b><span>' + esc(desc) + '</span></a>';
  }

  function statusText(app) {
    return app ? V.statusBadge(app.status) : V.statusBadge('draft');
  }

  function docsVerified(app) {
    if (!app || !app.documents) return 0;
    return ['photo', 'signature', 'marksheet10', 'marksheet12', 'idProof'].filter(function (k) {
      return app.documents[k] && app.documents[k].verified;
    }).length;
  }

  function preferenceText(id) {
    const c = id ? V.store.course(id) : null;
    return c ? c.short + ' — ' + c.name : esc(V.localized('Not selected', 'ఎంచుకోలేదు'));
  }

  function feePill(app) {
    if (!app) return '<span class="badge badge-neutral">' + esc(V.localized('Not started', 'ప్రారంభించలేదు')) + '</span>';
    return app.fee && app.fee.status === 'paid'
      ? '<span class="badge badge-success">' + esc(V.localized('Paid', 'చెల్లించారు')) + '</span>'
      : '<span class="badge badge-warn">' + esc(V.localized('Unpaid', 'చెల్లించలేదు')) + '</span>';
  }

  /* ------------------------------------------------------------------ dashboard */
  V.route('/dashboard', {
    title: 'Dashboard',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const app = V.store.myApplication(user.id);
      const notes = V.store.notifications(user.id);
      const unread = notes.filter(function (n) { return !n.read; }).length;
      const first = esc((user.name || 'Student').split(' ')[0]);
      const completion = app ? V.applicationCompletion(app) : 0;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const nextDates = V.store.dates().filter(function (d) { return new Date(d.date) >= today; }).slice(0, 3);
      const prefs = app ? (app.preferences || []).filter(Boolean) : [];

      let heroActions = '';
      if (!app) {
        heroActions = '<a class="btn btn-gold btn-lg" href="#/apply">' + V.icon('sparkles', 17) + ' ' + esc(V.localized('Start your application', 'దరఖాస్తు ప్రారంభించండి')) + '</a>';
      } else if (app.status === 'draft') {
        heroActions = '<a class="btn btn-gold btn-lg" href="#/apply">' + esc(completion >= 100 ? V.localized('Review & submit', 'సమీక్షించి సమర్పించండి') : V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి')) + V.icon('arrowRight', 17) + '</a>';
      } else {
        heroActions = '<a class="btn btn-on-dark btn-lg" href="#/application">' + V.icon('file', 17) + ' ' + esc(V.localized('View application', 'దరఖాస్తు చూడండి')) + '</a>' +
          (app.fee && app.fee.status !== 'paid' ? '<a class="btn btn-gold btn-lg" href="#/payment">' + esc(V.localized('Pay fee', 'ఫీజు చెల్లించండి')) + '</a>' : '');
      }

      const hero = '<section class="section section--tight"><div class="container">' +
        '<div class="dash-hero">' +
        '<div class="dash-hero__avatar"><span class="avatar" aria-hidden="true">' + esc(V.initials(user.name)) + '</span>' +
        '<div><h1>' + esc(V.localized('Welcome back, ', 'మళ్లీ స్వాగతం, ')) + first + '</h1>' +
        '<p>' + esc(V.localized('Admissions 2027–28 · Your application journey at a glance.', 'ప్రవేశాలు 2027–28 · మీ దరఖాస్తు ప్రయాణం ఒక్క చూపులో.')) + '</p></div></div>' +
        '<div class="hero__actions" style="position:relative;z-index:1">' + heroActions + '</div>' +
        '</div></div></section>';

      const stats = '<div class="stat-cards">' +
        '<div class="stat-card"><p class="label">' + esc(V.localized('Application status', 'దరఖాస్తు స్థితి')) + '</p><b style="font-size:1.05rem">' + statusText(app) + '</b><small>' + (app && app.applicationNo ? esc(app.applicationNo) : esc(V.localized('Draft — not submitted', 'డ్రాఫ్ట్ — సమర్పించలేదు'))) + '</small></div>' +
        '<div class="stat-card"><p class="label">' + esc(V.localized('Profile completion', 'ప్రొఫైల్ పూర్తి')) + '</p><b>' + completion + '%</b><small>' + esc(app ? V.localized('of application sections complete', 'దరఖాస్తు విభాగాలు పూర్తయ్యాయి') : V.localized('Start your application', 'దరఖాస్తు ప్రారంభించండి')) + '</small></div>' +
        '<div class="stat-card"><p class="label">' + esc(V.localized('Application fee', 'దరఖాస్తు ఫీజు')) + '</p><b style="font-size:1.05rem">' + feePill(app) + '</b><small>' + V.money(V.FEE_APPLICATION) + ' · ' + esc(V.localized('non-refundable', 'తిరిగి చెల్లించబడదు')) + '</small></div>' +
        '<div class="stat-card"><p class="label">' + esc(V.localized('Unread alerts', 'చదవని అలర్ట్లు')) + '</p><b>' + unread + '</b><small><a href="#/notifications">' + esc(V.localized('View notifications', 'నోటిఫికేషన్లు చూడండి')) + '</a></small></div>' +
        '</div>';

      let appPanel;
      if (!app) {
        appPanel = '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Your application', 'మీ దరఖాస్తు')) + '</h2></div>' +
          '<div class="panel__body">' + emptyState('clipboard', V.localized('No application yet', 'ఇంకా దరఖాస్తు లేదు'),
            V.localized('Create your application in seven guided steps. Save a draft whenever you like and finish later.', 'ఏడు సులభ దశల్లో దరఖాస్తు పూర్తి చేయండి. ఎప్పుడైనా డ్రాఫ్ట్ సేవ్ చేసి తర్వాత కొనసాగించవచ్చు.'),
            '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Start application', 'దరఖాస్తు ప్రారంభించండి')) + '</a>') + '</div></div>';
      } else {
        const docs = docsVerified(app);
        const rows = [
          [V.localized('Application ID', 'దరఖాస్తు ID'), app.applicationNo ? '<b>' + esc(app.applicationNo) + '</b>' : '<span class="muted">' + esc(V.localized('Generated on submission', 'సమర్పించినప్పుడు ఉత్పత్తి అవుతుంది')) + '</span>'],
          [V.localized('First preference', 'మొదటి ఎంపిక'), esc(preferenceText(prefs[0]))],
          [V.localized('All preferences', 'అన్ని ఎంపికలు'), prefs.length ? esc(prefs.map(preferenceText).join(' · ')) : '<span class="muted">—</span>'],
          [V.localized('Last updated', 'చివరి అప్‌డేట్'), V.fmtDateTime(app.updatedAt)],
          [V.localized('Documents verified', 'ధృవీకరించిన పత్రాలు'), docs + ' / 5'],
          [V.localized('Entrance rank', 'ప్రవేశ ర్యాంక్'), app.academics && app.academics.entrance && app.academics.entrance.rank ? esc(app.academics.entrance.rank) : '<span class="muted">—</span>']
        ];
        appPanel = '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Your application', 'మీ దరఖాస్తు')) + '</h2>' + statusText(app) + '</div>' +
          '<div class="panel__body">' +
          (app.status === 'draft' ? '<div class="progress-line mb-2"><div class="progress" role="img" aria-label="' + completion + '% complete"><span style="width:' + completion + '%"></span></div><span>' + completion + '%</span></div>' : '') +
          '<ul class="info-list">' + rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + r[1] + '</b></li>'; }).join('') + '</ul>' +
          '<div class="cluster mt-3">' +
          (app.status === 'draft'
            ? '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి')) + '</a>'
            : '<a class="btn btn-primary" href="#/application">' + esc(V.localized('View acknowledgment', 'అంగీకార పత్రం చూడండి')) + '</a>' +
              '<a class="btn btn-outline" href="#/track">' + esc(V.localized('Track status', 'స్థితి ట్రాక్')) + '</a>' +
              (app.fee && app.fee.status !== 'paid' ? '<a class="btn btn-gold" href="#/payment">' + esc(V.localized('Pay fee', 'ఫీజు చెల్లించండి')) + '</a>' : '')) +
          '</div></div></div>';
      }

      const quick = '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Quick actions', 'త్వరిత చర్యలు')) + '</h2></div>' +
        '<div class="panel__body"><div class="quick-grid">' +
        quickAction(app && app.status !== 'draft' ? '#/track' : '#/apply', app && app.status !== 'draft' ? 'target' : 'edit',
          app && app.status !== 'draft' ? V.localized('Track application', 'దరఖాస్తు ట్రాక్') : V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి'),
          app && app.status !== 'draft' ? V.localized('See every stage and note', 'ప్రతి దశ, నోట్ చూడండి') : V.localized('Pick up where you left off', 'ఆపిన చోటినుంచి కొనసాగించండి')) +
        quickAction('#/payment', 'creditCard', V.localized('Fee payment', 'ఫీజు చెల్లింపు'), V.localized('Pay ₹1,000 and get a receipt', '₹1,000 చెల్లించి రసీదు పొందండి')) +
        quickAction('#/profile', 'user', V.localized('Update profile', 'ప్రొఫైల్ అప్‌డేట్'), V.localized('Phone, password and account', 'ఫోన్, పాస్‌వర్డ్, ఖాతా')) +
        quickAction('#/courses', 'cap', V.localized('Explore programmes', 'కోర్సులు చూడండి'), V.localized('Compare fees, seats and eligibility', 'ఫీజులు, సీట్లు, అర్హత పోల్చండి')) +
        '</div></div></div>';

      const datesPanel = '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Coming up', 'రాబోయేవి')) + '</h2><a class="small" href="#/home">' + esc(V.localized('All dates', 'అన్ని తేదీలు')) + '</a></div>' +
        '<div class="panel__body"><ul class="info-list">' +
        (nextDates.length ? nextDates.map(function (d) {
          return '<li><span>' + esc(d.label || d.title || d.event) + '</span><b>' + V.fmtDate(d.date) + '</b></li>';
        }).join('') : '<li><span>' + esc(V.localized('No upcoming dates', 'రాబోయే తేదీలు లేవు')) + '</span><b>—</b></li>') +
        '</ul></div></div>';

      const recent = notes.slice(0, 4);
      const notifPanel = '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Recent notifications', 'ఇటీవలి నోటిఫికేషన్లు')) + '</h2>' +
        '<a class="small" href="#/notifications">' + esc(V.localized('View all', 'అన్నీ చూడండి')) + '</a></div>' +
        (recent.length ? '<div class="notif-list">' + recent.map(function (n) { return notifItem(n, { actions: true }); }).join('') + '</div>'
          : '<div class="panel__body"><p class="muted mb-0">' + esc(V.localized('You have no notifications yet. Status updates will appear here.', 'ఇంకా నోటిఫికేషన్లు లేవు. స్థితి అప్‌డేట్లు ఇక్కడ కనిపిస్తాయి.')) + '</p></div>') +
        '</div>';

      return hero + studentNav('dashboard') +
        '<section class="section" style="padding-top:0"><div class="container">' +
        stats +
        '<div class="dash-grid"><div>' + appPanel + datesPanel + '</div><div>' + quick + notifPanel + '</div></div>' +
        '</div></section>' +
        '<section class="section--tight"></section>';
    },
    mount(ctx) {
      const user = ctx.user;
      const root = V.$('#app');
      root.querySelectorAll('[data-mark-read]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          V.store.markRead(btn.dataset.markRead, user.id);
          V.navigate({ keepScroll: true });
        });
      });
    }
  });

  /* ------------------------------------------------------------------ profile */
  V.route('/profile', {
    title: 'My profile',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const app = V.store.myApplication(user.id);
      return pageHead({
        crumb: V.localized('My profile', 'నా ప్రొఫైల్'),
        title: V.localized('Account & security', 'ఖాతా & భద్రత'),
        subtitle: V.localized('Keep your contact details up to date. We use them for application updates by email and SMS.', 'మీ సంప్రదింపు వివరాలు తాజాగా ఉంచండి. దరఖాస్తు అప్‌డేట్ల కోసం ఈమెయిల్, SMS ఉపయోగిస్తాము.')
      }) + studentNav('profile') +
        '<section class="section" style="padding-top:1.6rem"><div class="container">' +
        '<div class="dash-grid">' +
        '<div>' +
        '<form class="panel" id="profileForm" novalidate>' +
        '<div class="panel__head"><h2>' + esc(V.localized('Personal details', 'వ్యక్తిగత వివరాలు')) + '</h2></div>' +
        '<div class="panel__body">' +
        '<div class="cluster mb-3"><span class="avatar" style="width:56px;height:56px;font-size:1.1rem" aria-hidden="true">' + esc(V.initials(user.name)) + '</span>' +
        '<div><strong>' + esc(user.name) + '</strong><div class="small muted">' + esc(user.email) + ' · ' + esc(user.role === 'admin' ? 'Administrator' : 'Student') + '</div>' +
        '<div class="small muted">' + esc(V.localized('Member since ', 'సభ్యులుగా ')) + V.fmtDate(user.createdAt) + '</div></div></div>' +
        '<div class="field-row">' +
        '<div class="field"><label for="profileName">' + esc(V.localized('Full name', 'పూర్తి పేరు')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="profileName" name="name" value="' + esc(user.name) + '" autocomplete="name" required></div>' +
        '<div class="field"><label for="profilePhone">' + esc(V.localized('Mobile number', 'మొబైల్ నంబర్')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="profilePhone" name="phone" type="tel" value="' + esc(user.phone || '') + '" inputmode="numeric" maxlength="10" autocomplete="tel" required></div>' +
        '</div>' +
        '<div class="field"><label for="profileEmail">' + esc(V.localized('Email address', 'ఈమెయిల్ చిరునామా')) + '</label>' +
        '<input class="input" id="profileEmail" name="email" type="email" value="' + esc(user.email) + '" readonly aria-describedby="profileEmailHint">' +
        '<p class="hint" id="profileEmailHint">' + esc(V.localized('Contact admissions to change the email on your account.', 'ఖాతా ఈమెయిల్ మార్చాలంటే అడ్మిషన్ కార్యాలయాన్ని సంప్రదించండి.')) + '</p></div>' +
        '<button class="btn btn-primary" type="submit">' + V.icon('check', 16) + ' ' + esc(V.localized('Save changes', 'మార్పులు సేవ్ చేయండి')) + '</button>' +
        '</div></form>' +
        '<div class="panel mt-3"><div class="panel__head"><h2>' + esc(V.localized('Application snapshot', 'దరఖాస్తు సారాంశం')) + '</h2></div>' +
        '<div class="panel__body">' + (app
          ? '<ul class="info-list"><li><span>' + esc(V.localized('Status', 'స్థితి')) + '</span><b>' + V.statusBadge(app.status) + '</b></li>' +
            '<li><span>' + esc(V.localized('Application ID', 'దరఖాస్తు ID')) + '</span><b>' + esc(app.applicationNo || '—') + '</b></li>' +
            '<li><span>' + esc(V.localized('First preference', 'మొదటి ఎంపిక')) + '</span><b>' + esc(preferenceText(app.preferences[0])) + '</b></li></ul>' +
            '<a class="btn btn-outline btn-sm mt-2" href="#/application">' + esc(V.localized('Open application', 'దరఖాస్తు తెరవండి')) + '</a>'
          : '<p class="muted mb-2">' + esc(V.localized('You have not started an application yet.', 'మీరు ఇంకా దరఖాస్తు ప్రారంభించలేదు.')) + '</p><a class="btn btn-primary btn-sm" href="#/apply">' + esc(V.localized('Start application', 'దరఖాస్తు ప్రారంభించండి')) + '</a>') +
        '</div></div>' +
        '</div>' +
        '<div>' +
        '<form class="panel" id="passwordForm" novalidate>' +
        '<div class="panel__head"><h2>' + esc(V.localized('Change password', 'పాస్‌వర్డ్ మార్చండి')) + '</h2></div>' +
        '<div class="panel__body">' +
        '<p class="small muted">' + esc(V.localized('Use at least 8 characters with one letter and one number.', 'కనీసం 8 అక్షరాలు, ఒక అక్షరం, ఒక సంఖ్య ఉండాలి.')) + '</p>' +
        '<div class="field"><label for="currentPassword">' + esc(V.localized('Current password', 'ప్రస్తుత పాస్‌వర్డ్')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="currentPassword" name="current" type="password" autocomplete="current-password" required></div>' +
        '<div class="field"><label for="newPassword">' + esc(V.localized('New password', 'కొత్త పాస్‌వర్డ్')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="newPassword" name="next" type="password" autocomplete="new-password" required></div>' +
        '<div class="field"><label for="confirmPassword">' + esc(V.localized('Confirm new password', 'కొత్త పాస్‌వర్డ్ నిర్ధారించండి')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="confirmPassword" name="confirm" type="password" autocomplete="new-password" required></div>' +
        '<button class="btn btn-primary" type="submit">' + V.icon('lock', 15) + ' ' + esc(V.localized('Update password', 'పాస్‌వర్డ్ అప్‌డేట్')) + '</button>' +
        '</div></form>' +
        '<div class="support-card mt-3">' + V.icon('lockShield', 24) +
        '<h3 style="font-size:.95rem;margin:.6rem 0 .3rem">' + esc(V.localized('Privacy first', 'గోప్యత ముఖ్యం')) + '</h3>' +
        '<p class="small muted mb-2">' + esc(V.localized('Your password is stored as a salted hash in this demo. Uploaded documents never leave your browser.', 'ఈ డెమోలో పాస్‌వర్డ్ సాల్ట్ హాష్‌గా నిల్వ ఉంటుంది. అప్‌లోడ్ చేసిన పత్రాలు బ్రౌజర్ దాటి వెళ్లవు.')) + '</p>' +
        '<a class="link-arrow small" href="#/contact">' + esc(V.localized('Contact admissions', 'అడ్మిషన్లను సంప్రదించండి')) + V.icon('arrowRight', 14) + '</a></div>' +
        '</div></div></div></section>';
    },
    mount(ctx) {
      const user = ctx.user;
      const profileForm = V.$('#profileForm');
      if (profileForm) {
        profileForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const res = V.validate(profileForm, {
            name: [V.check.name('Full name')],
            phone: [V.check.phone]
          });
          if (!res.ok) { V.scrollToFirstError(profileForm); return; }
          V.store.updateProfile(user.id, { name: res.data.name, phone: res.data.phone });
          V.toast(V.localized('Profile updated.', 'ప్రొఫైల్ అప్‌డేట్ అయింది.'), 'success');
          V.navigate({ keepScroll: true });
        });
      }
      const pwForm = V.$('#passwordForm');
      if (pwForm) {
        pwForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const res = V.validate(pwForm, {
            current: [V.check.required('Current password')],
            next: [V.check.password],
            confirm: [V.check.required('Confirm password'), function (v, d) { return v === d.next ? '' : 'Passwords do not match'; }]
          });
          if (!res.ok) { V.scrollToFirstError(pwForm); return; }
          const out = V.store.changePassword(user.id, res.data.current, res.data.next);
          if (!out.ok) { V.setErr(pwForm.elements.current, out.error); pwForm.elements.current.focus(); return; }
          pwForm.reset();
          V.toast(V.localized('Password updated successfully.', 'పాస్‌వర్డ్ విజయవంతంగా అప్‌డేట్ అయింది.'), 'success');
        });
      }
    }
  });

  /* ------------------------------------------------------------------ acknowledgment */
  function pseudoQr(seed) {
    let h = 2166136261;
    const str = String(seed || 'VVITU');
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const n = 21;
    let cells = '';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = ((h ^ Math.imul(x + 7, 73856093) ^ Math.imul(y + 3, 19349663)) >>> 0) % 7;
        if (v < 2) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
    }
    function finder(fx, fy) {
      return '<rect x="' + fx + '" y="' + fy + '" width="7" height="7" fill="none" stroke="#7c2d12" stroke-width="1"/>' +
        '<rect x="' + (fx + 1.5) + '" y="' + (fy + 1.5) + '" width="4" height="4"/>' +
        '<rect x="' + (fx + 2.6) + '" y="' + (fy + 2.6) + '" width="1.8" height="1.8" fill="#fff"/>';
    }
    return '<svg viewBox="0 0 21 21" role="img" aria-label="Verification QR code (demo)"><rect width="21" height="21" fill="#fff"/><g fill="#7c2d12">' +
      cells + finder(0.5, 0.5) + finder(13.5, 0.5) + finder(0.5, 13.5) + '</g></svg>';
  }

  function acknowledgement(app) {
    const p = app.personal || {}, pa = app.parents || {}, ac = app.academics || {}, ad = app.address || {};
    function row(label, value) {
      return '<div><dt>' + esc(label) + '</dt><dd>' + (value || '—') + '</dd></div>';
    }
    const prefs = (app.preferences || []).map(function (id, i) {
      const c = id ? V.store.course(id) : null;
      return '<li><span>' + esc(V.localized('Preference ', 'ఎంపిక ') + (i + 1)) + '</span><b>' + esc(c ? c.short + ' — ' + c.name : '—') + '</b></li>';
    }).join('');
    const fee = app.fee && app.fee.status === 'paid';
    return '<div class="ack-wrap print-area"><div class="ack">' +
      '<div class="ack__head"><span class="ack__crest">' + V.crest(52) + '</span>' +
      '<div><h1>Vasireddy Venkatadri International Technological University</h1>' +
      '<p>' + esc(V.UNIVERSITY.address) + ' · ' + esc(V.UNIVERSITY.email) + '</p></div>' +
      '<div class="ack__id"><span>' + esc(V.localized('Application ID', 'దరఖాస్తు ID')) + '</span><b>' + esc(app.applicationNo || '—') + '</b></div></div>' +
      '<div class="ack__body">' +
      '<div class="cluster between mb-2"><h2 style="font-family:var(--font-display);font-size:1.25rem;margin:0">' + esc(V.localized('Application acknowledgment', 'దరఖాస్తు అంగీకార పత్రం')) + '</h2>' +
      '<div class="cluster">' + V.statusBadge(app.status) + (fee ? '<span class="badge badge-success">' + esc(V.localized('Fee paid', 'ఫీజు చెల్లించారు')) + '</span>' : '<span class="badge badge-warn">' + esc(V.localized('Fee pending', 'ఫీజు పెండింగ్')) + '</span>') + '</div></div>' +
      '<p class="small muted">' + esc(V.localized('This document confirms that VVITU received your application for the 2027–28 academic year. Keep it for your records. It is not an offer of admission.', '2027–28 విద్యా సంవత్సరానికి మీ దరఖాస్తు VVITUకు అందిందని ఈ పత్రం నిర్ధారిస్తుంది. దీన్ని భద్రంగా ఉంచుకోండి. ఇది ప్రవేశ ఆఫర్ కాదు.')) + '</p>' +
      '<div class="ack-grid">' +
      row(V.localized('Applicant name', 'దరఖాస్తుదారు పేరు'), esc(p.fullName)) +
      row(V.localized('Date of birth', 'పుట్టిన తేదీ'), esc(V.fmtDate(p.dob))) +
      row(V.localized('Email', 'ఈమెయిల్'), esc(p.email)) +
      row(V.localized('Mobile', 'మొబైల్'), esc(p.phone)) +
      row(V.localized('Category', 'వర్గం'), esc(p.category)) +
      row(V.localized('Gender', 'లింగం'), esc(p.gender)) +
      row(V.localized('Father / guardian', 'తండ్రి / సంరక్షకుడు'), esc(pa.fatherName || pa.guardianName)) +
      row(V.localized('Annual family income', 'వార్షిక కుటుంబ ఆదాయం'), pa.annualIncome ? V.money(pa.annualIncome) : '—') +
      row(V.localized('10th aggregate', '10వ తరగతి మొత్తం'), ac.tenth && ac.tenth.percentage ? esc(ac.tenth.percentage) + '%' : '—') +
      row(V.localized('12th / diploma aggregate', '12వ / డిప్లొమా మొత్తం'), ac.twelfth && ac.twelfth.percentage ? esc(ac.twelfth.percentage) + '% (' + esc(ac.twelfth.stream || '') + ')' : '—') +
      row(V.localized('Entrance exam', 'ప్రవేశ పరీక్ష'), esc((ac.entrance && ac.entrance.exam) || '—')) +
      row(V.localized('Rank / score', 'ర్యాంక్ / స్కోరు'), esc((ac.entrance && (ac.entrance.rank || ac.entrance.score)) || '—')) +
      row(V.localized('Address', 'చిరునామా'), esc([ad.line1, ad.line2, ad.city, ad.district, ad.state, ad.pincode].filter(Boolean).join(', '))) +
      row(V.localized('Submitted on', 'సమర్పించిన తేదీ'), V.fmtDateTime(app.submittedAt)) +
      row(V.localized('Application fee', 'దరఖాస్తు ఫీజు'), V.money(V.FEE_APPLICATION) + (fee ? ' · ' + esc(V.localized('Paid', 'చెల్లించారు')) : ' · ' + esc(V.localized('Pending', 'పెండింగ్')))) +
      row(V.localized('Receipt number', 'రసీదు నంబర్'), fee ? esc(app.fee.receiptNo) : '—') +
      '</div>' +
      '<div class="review-block mt-3"><div class="review-block__head"><h3>' + esc(V.localized('Programme preferences', 'కోర్సు ఎంపికలు')) + '</h3></div>' +
      '<ul class="info-list">' + prefs + '</ul></div>' +
      '<p class="ack-note"><strong>' + esc(V.localized('Next steps: ', 'తదుపరి దశలు: ')) + '</strong>' +
      esc(app.status === 'draft'
        ? V.localized('Complete all sections and submit to generate your application ID.', 'అన్ని విభాగాలు పూర్తి చేసి సమర్పించి మీ దరఖాస్తు ID పొందండి.')
        : V.localized('Track your status from the dashboard. Shortlisted applicants receive counselling instructions by email and SMS. Carry original documents to counselling.', 'డాష్‌బోర్డ్ నుంచి మీ స్థితిని ట్రాక్ చేయండి. షార్ట్‌లిస్ట్ అయిన వారికి కౌన్సెలింగ్ సూచనలు ఈమెయిల్, SMS ద్వారా అందుతాయి. కౌన్సెలింగ్‌కు అసలు పత్రాలు తీసుకురండి.')) + '</p>' +
      '<div class="ack-sign"><span>' + esc(V.localized('Applicant signature', 'దరఖాస్తుదారు సంతకం')) + '</span>' +
      '<div class="qr">' + pseudoQr(app.applicationNo || app.id || 'VVITU') + '</div>' +
      '<span>' + esc(V.localized('Admissions officer', 'అడ్మిషన్ అధికారి')) + '</span></div>' +
      '</div></div></div>';
  }

  V.route('/application', {
    title: 'My application',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const app = V.store.myApplication(user.id);
      if (!app) {
        return pageHead({ crumb: V.localized('My application', 'నా దరఖాస్తు'), title: V.localized('My application', 'నా దరఖాస్తు'), subtitle: V.localized('Start your application to see it here.', 'ఇక్కడ చూడటానికి మీ దరఖాస్తు ప్రారంభించండి.') }) +
          studentNav('application') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="panel"><div class="panel__body">' +
          emptyState('file', V.localized('No application yet', 'ఇంకా దరఖాస్తు లేదు'),
            V.localized('Your application, acknowledgment and fee status will appear here once you begin.', 'మీరు ప్రారంభించిన తర్వాత దరఖాస్తు, అంగీకార పత్రం, ఫీజు స్థితి ఇక్కడ కనిపిస్తాయి.'),
            '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Start application', 'దరఖాస్తు ప్రారంభించండి')) + '</a>') +
          '</div></div></div></section>';
      }

      if (app.status === 'draft') {
        const completion = V.applicationCompletion(app);
        const missing = V.applicationMissing(app);
        return pageHead({
          crumb: V.localized('My application', 'నా దరఖాస్తు'),
          title: V.localized('Your application is in progress', 'మీ దరఖాస్తు పురోగతిలో ఉంది'),
          subtitle: V.localized('Finish the remaining sections and submit to receive your application ID. Nothing is final until you submit.', 'మిగిలిన విభాగాలు పూర్తి చేసి సమర్పించి దరఖాస్తు ID పొందండి. మీరు సమర్పించే వరకు ఏదీ తుది కాదు.')
        }) + studentNav('application') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="dash-grid">' +
          '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Draft application', 'డ్రాఫ్ట్ దరఖాస్తు')) + '</h2>' + V.statusBadge('draft') + '</div>' +
          '<div class="panel__body"><div class="progress-line mb-2"><div class="progress" role="img" aria-label="' + completion + '% complete"><span style="width:' + completion + '%"></span></div><span>' + completion + '%</span></div>' +
          '<p class="small muted">' + esc(V.localized('Last saved ', 'చివరిగా సేవ్ చేసింది ')) + V.fmtDateTime(app.updatedAt) + '</p>' +
          '<h3 style="font-size:.9rem;margin:1.2rem 0 .5rem">' + esc(V.localized('Still to complete', 'ఇంకా పూర్తి చేయాల్సినవి')) + '</h3>' +
          (missing.length ? '<ul class="check-list">' + missing.map(function (m) { return '<li>' + V.icon('alert', 16) + '<span>' + esc(m) + '</span></li>'; }).join('') + '</ul>'
            : '<div class="alert alert-success">' + V.icon('checkCircle', 17) + '<div><strong>' + esc(V.localized('Everything is ready', 'అన్నీ సిద్ధంగా ఉన్నాయి')) + '</strong><p class="mb-0">' + esc(V.localized('Open the review step to declare and submit.', 'ప్రకటన ఇచ్చి సమర్పించడానికి సమీక్ష దశ తెరవండి.')) + '</p></div></div>') +
          '<div class="cluster mt-3"><a class="btn btn-primary" href="#/apply">' + esc(V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి')) + V.icon('arrowRight', 16) + '</a>' +
          '<a class="btn btn-outline" href="#/courses">' + esc(V.localized('Review programmes', 'కోర్సులు చూడండి')) + '</a></div></div></div>' +
          '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Need help?', 'సహాయం కావాలా?')) + '</h2></div><div class="panel__body">' +
          '<p class="small muted">' + esc(V.localized('Applications are saved automatically in this browser. Your application ID is generated only after submission.', 'ఈ బ్రౌజర్‌లో దరఖాస్తులు స్వయంచాలకంగా సేవ్ అవుతాయి. సమర్పించిన తర్వాత మాత్రమే దరఖాస్తు ID ఉత్పత్తి అవుతుంది.')) + '</p>' +
          '<a class="link-arrow small" href="#/contact">' + esc(V.localized('Contact admissions', 'అడ్మిషన్లను సంప్రదించండి')) + V.icon('arrowRight', 14) + '</a></div></div>' +
          '</div></div></section>';
      }

      const banner = ctx.query.submitted === '1'
        ? '<div class="alert alert-success mb-3" role="status">' + V.icon('checkCircle', 18) + '<div><strong>' + esc(V.localized('Application submitted successfully', 'దరఖాస్తు విజయవంతంగా సమర్పించబడింది')) + '</strong><p class="mb-0">' + esc(V.localized('Your application ID is ', 'మీ దరఖాస్తు ID ')) + '<strong>' + esc(app.applicationNo) + '</strong>. ' + esc(V.localized('Print or save the acknowledgment below for your records.', 'కింద ఉన్న అంగీకార పత్రాన్ని ప్రింట్ చేసుకోండి లేదా సేవ్ చేసుకోండి.')) + '</p></div></div>'
        : '';
      return pageHead({
        crumb: V.localized('My application', 'నా దరఖాస్తు'),
        title: V.localized('Application & acknowledgment', 'దరఖాస్తు & అంగీకార పత్రం'),
        subtitle: V.localized('Download, print or share your application summary. Status updates appear on the tracking page.', 'మీ దరఖాస్తు సారాంశాన్ని డౌన్‌లోడ్, ప్రింట్ లేదా షేర్ చేయండి. స్థితి అప్‌డేట్లు ట్రాకింగ్ పేజీలో కనిపిస్తాయి.'),
        actions: '<button class="btn btn-primary" type="button" data-print>' + V.icon('print', 17) + ' ' + esc(V.localized('Print / save PDF', 'ప్రింట్ / PDF సేవ్')) + '</button>' +
          '<button class="btn btn-outline" type="button" data-copy="' + esc(app.applicationNo) + '">' + V.icon('clipboard', 16) + ' ' + esc(V.localized('Copy application ID', 'దరఖాస్తు ID కాపీ')) + '</button>'
      }) + studentNav('application') +
        '<section class="section" style="padding-top:1.4rem"><div class="container">' + banner +
        '<div class="track-layout"><div>' + acknowledgement(app) + '</div>' +
        '<div><div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Status', 'స్థితి')) + '</h2>' + V.statusBadge(app.status) + '</div>' +
        '<div class="panel__body"><ul class="info-list">' +
        '<li><span>' + esc(V.localized('Submitted', 'సమర్పించినది')) + '</span><b>' + V.fmtDate(app.submittedAt) + '</b></li>' +
        '<li><span>' + esc(V.localized('Last update', 'చివరి అప్‌డేట్')) + '</span><b>' + V.fmtDateTime(app.updatedAt) + '</b></li>' +
        '<li><span>' + esc(V.localized('Fee', 'ఫీజు')) + '</span><b>' + (app.fee && app.fee.status === 'paid' ? V.money(app.fee.amount) + ' · ' + esc(V.localized('Paid', 'చెల్లించారు')) : V.money(V.FEE_APPLICATION) + ' · ' + esc(V.localized('Pending', 'పెండింగ్'))) + '</b></li>' +
        '</ul><div class="cluster mt-3"><a class="btn btn-outline btn-sm" href="#/track">' + esc(V.localized('Full timeline', 'పూర్తి టైమ్‌లైన్')) + '</a>' +
        (app.fee && app.fee.status !== 'paid' ? '<a class="btn btn-gold btn-sm" href="#/payment">' + esc(V.localized('Pay fee', 'ఫీజు చెల్లించండి')) + '</a>' : '<a class="btn btn-outline btn-sm" href="#/payment">' + esc(V.localized('View receipt', 'రసీదు చూడండి')) + '</a>') +
        '</div></div></div>' +
        '<div class="support-card mt-3"><h3 style="font-size:.9rem;margin-bottom:.3rem">' + esc(V.localized('Documents', 'పత్రాలు')) + '</h3>' +
        '<p class="small muted mb-2">' + esc(V.localized('Document verification is done by the admissions team. You will be notified if a document needs replacement.', 'పత్రాల ధృవీకరణ అడ్మిషన్ బృందం చేస్తుంది. పత్రం మార్చాల్సి ఉంటే మీకు తెలియజేస్తారు.')) + '</p>' +
        '<p class="small mb-0"><strong>' + docsVerified(app) + ' / 5</strong> ' + esc(V.localized('verified', 'ధృవీకరించబడ్డాయి')) + '</p></div>' +
        '</div></div></div></section>';
    },
    mount() {
      const print = V.$('[data-print]');
      if (print) print.addEventListener('click', function () { window.print(); });
      const copy = V.$('[data-copy]');
      if (copy) copy.addEventListener('click', async function () {
        const ok = await V.copy(copy.dataset.copy);
        V.toast(ok ? V.localized('Application ID copied.', 'దరఖాస్తు ID కాపీ అయింది.') : V.localized('Could not copy. Please select the ID manually.', 'కాపీ చేయలేకపోయాం. IDని మాన్యువల్‌గా ఎంచుకోండి.'), ok ? 'success' : 'error');
      });
    }
  });

  /* ------------------------------------------------------------------ application wizard */
  const STEP_TITLES = ['app.step1', 'app.step2', 'app.step3', 'app.step4', 'app.step5', 'app.step6', 'app.step7'];
  const STEP_ICONS = ['user', 'users', 'book', 'pin', 'upload', 'cap', 'checkCircle'];
  const STEP_SUBS = [
    V.localized('Enter your name exactly as it appears on your 10th marksheet.', '10వ తరగతి మార్క్‌షీట్‌లో ఉన్నట్లుగా మీ పేరు నమోదు చేయండి.'),
    V.localized('We use these details for correspondence and counselling.', 'ఉత్తర ప్రత్యుత్తరాలు, కౌన్సెలింగ్ కోసం ఈ వివరాలు ఉపయోగిస్తాము.'),
    V.localized('Enter marks exactly as printed on your marksheets. We check eligibility automatically.', 'మార్క్‌షీట్‌లలో ఉన్నట్లుగా మార్కులు నమోదు చేయండి. అర్హత స్వయంచాలకంగా తనిఖీ చేస్తాము.'),
    V.localized('Your current postal address for admission correspondence.', 'ప్రవేశ ఉత్తరాల కోసం మీ ప్రస్తుత చిరునామా.'),
    V.localized('Upload clear scans or photos. JPG, PNG or PDF up to 5 MB each.', 'స్పష్టమైన స్కాన్‌లు లేదా ఫోటోలు అప్‌లోడ్ చేయండి. JPG, PNG లేదా PDF, ఒక్కోటి 5 MB వరకు.'),
    V.localized('Rank three programmes in order of preference. Seats are offered in that order.', 'మీకు నచ్చిన మూడు కోర్సులను క్రమంలో ఎంచుకోండి. అదే క్రమంలో సీట్లు ఇవ్వబడతాయి.'),
    V.localized('Check every detail, accept the declaration and submit. You can edit until you submit.', 'ప్రతి వివరం తనిఖీ చేసి, ప్రకటన అంగీకరించి సమర్పించండి. సమర్పించే వరకు మార్చుకోవచ్చు.')
  ];

  const STATES = ['Andhra Pradesh', 'Telangana', 'Tamil Nadu', 'Karnataka', 'Kerala', 'Maharashtra', 'Odisha', 'Chhattisgarh', 'Madhya Pradesh', 'Delhi', 'Puducherry', 'Other'];

  function field(opts) {
    opts = opts || {};
    const id = opts.id || ('f_' + String(opts.name).replace(/\./g, '_'));
    const req = opts.required !== false;
    const value = opts.value == null ? '' : opts.value;
    let control;
    if (opts.type === 'select') {
      control = '<select class="select" id="' + id + '" name="' + esc(opts.name) + '" data-path="' + esc(opts.path) + '"' + (req ? ' required' : '') + '>' +
        '<option value="">' + esc(opts.placeholder || 'Select an option') + '</option>' +
        (opts.options || []).map(function (o) {
          const v = Array.isArray(o) ? o[0] : o;
          const l = Array.isArray(o) ? o[1] : o;
          return '<option value="' + esc(v) + '"' + (String(value) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
        }).join('') + '</select>';
    } else if (opts.type === 'textarea') {
      control = '<textarea class="textarea" id="' + id + '" name="' + esc(opts.name) + '" data-path="' + esc(opts.path) + '"' + (req ? ' required' : '') + (opts.rows ? ' rows="' + opts.rows + '"' : '') + '>' + esc(value) + '</textarea>';
    } else {
      control = '<input class="input" id="' + id + '" name="' + esc(opts.name) + '" data-path="' + esc(opts.path) + '" type="' + esc(opts.type || 'text') + '" value="' + esc(value) + '"' +
        (req ? ' required' : '') +
        (opts.inputmode ? ' inputmode="' + esc(opts.inputmode) + '"' : '') +
        (opts.maxlength ? ' maxlength="' + opts.maxlength + '"' : '') +
        (opts.min != null ? ' min="' + opts.min + '"' : '') +
        (opts.max != null ? ' max="' + opts.max + '"' : '') +
        (opts.step != null ? ' step="' + opts.step + '"' : '') +
        (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') +
        (opts.autocomplete ? ' autocomplete="' + esc(opts.autocomplete) + '"' : '') + '>';
    }
    return '<div class="field"><label for="' + id + '">' + esc(opts.label) + (req ? ' <span class="req">*</span>' : '') + '</label>' +
      control + (opts.hint ? '<p class="hint">' + esc(opts.hint) + '</p>' : '') + '</div>';
  }

  function fileSize(bytes) {
    const n = Number(bytes || 0);
    if (!n) return '';
    return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  }

  function eligibilityBox(course, app) {
    if (!course) return '';
    const r = V.checkEligibility(course, app);
    const tone = r.ok ? 'eligibility-ok' : 'eligibility-warn';
    const issues = r.issues.length
      ? '<ul>' + r.issues.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'
      : '<p class="mb-0">' + esc(V.localized('No blocking issues found against the published thresholds. Final eligibility is confirmed during document verification.', 'ప్రచురిత ప్రమాణాల ప్రకారం అడ్డంకులు లేవు. పత్రాల ధృవీకరణ సమయంలో తుది అర్హత నిర్ధారించబడుతుంది.')) + '</p>';
    return '<div class="eligibility-box ' + tone + ' mt-1">' +
      '<h4>' + V.icon(r.ok ? 'checkCircle' : 'alert', 16) + ' ' + esc(course.short) + ' — ' + esc(r.ok ? V.localized('Eligible so far', 'ఇప్పటివరకు అర్హులు') : V.localized('Check required', 'తనిఖీ అవసరం')) + '</h4>' + issues +
      (r.info.length ? '<p class="small muted mt-1 mb-0">' + esc(r.info.join(' ')) + '</p>' : '') + '</div>';
  }

  function reviewBlock(title, stepIndex, rows) {
    return '<div class="review-block"><div class="review-block__head"><h3>' + esc(title) + '</h3>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-step-go="' + stepIndex + '">' + V.icon('edit', 14) + ' ' + esc(V.localized('Edit', 'మార్చండి')) + '</button></div>' +
      '<dl class="review-grid">' + rows.map(function (r) {
        return '<div><dt>' + esc(r[0]) + '</dt><dd>' + (r[1] || '—') + '</dd></div>';
      }).join('') + '</dl></div>';
  }

  function stepPersonal(app) {
    const p = app.personal || {};
    return '<form id="stepForm" novalidate>' +
      '<div class="field-row">' +
      field({ label: V.localized('Full name', 'పూర్తి పేరు'), name: 'fullName', path: 'personal.fullName', value: p.fullName, autocomplete: 'name', hint: V.localized('As printed on your 10th marksheet.', '10వ మార్క్‌షీట్‌లో ఉన్నట్లుగా.') }) +
      field({ label: V.localized('Email address', 'ఈమెయిల్ చిరునామా'), name: 'email', path: 'personal.email', value: p.email, type: 'email', autocomplete: 'email' }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('Mobile number', 'మొబైల్ నంబర్'), name: 'phone', path: 'personal.phone', value: p.phone, type: 'tel', inputmode: 'numeric', maxlength: 10, autocomplete: 'tel', hint: V.localized('10-digit Indian mobile number.', '10 అంకెల భారతీయ మొబైల్ నంబర్.') }) +
      field({ label: V.localized('Date of birth', 'పుట్టిన తేదీ'), name: 'dob', path: 'personal.dob', value: p.dob, type: 'date', max: new Date().toISOString().slice(0, 10) }) +
      '</div>' +
      '<div class="field-row--3">' +
      field({ label: V.localized('Gender', 'లింగం'), name: 'gender', path: 'personal.gender', value: p.gender, type: 'select', options: ['Female', 'Male', 'Other', 'Prefer not to say'] }) +
      field({ label: V.localized('Category', 'వర్గం'), name: 'category', path: 'personal.category', value: p.category, type: 'select', options: ['General', 'EWS', 'OBC', 'BC-A', 'BC-B', 'BC-C', 'BC-D', 'BC-E', 'SC', 'ST', 'Other'] }) +
      field({ label: V.localized('Blood group (optional)', 'రక్త వర్గం (ఐచ్ఛికం)'), name: 'bloodGroup', path: 'personal.bloodGroup', value: p.bloodGroup, type: 'select', required: false, options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'] }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('Nationality', 'జాతీయత'), name: 'nationality', path: 'personal.nationality', value: p.nationality || 'Indian', required: false }) +
      field({ label: V.localized('Aadhaar number (optional)', 'ఆధార్ నంబర్ (ఐచ్ఛికం)'), name: 'aadhaar', path: 'personal.aadhaar', value: p.aadhaar, inputmode: 'numeric', maxlength: 12, hint: V.localized('12 digits. Stored only in this browser.', '12 అంకెలు. ఈ బ్రౌజర్‌లో మాత్రమే నిల్వ ఉంటుంది.') }) +
      '</div></form>';
  }

  function stepParents(app) {
    const p = app.parents || {};
    return '<form id="stepForm" novalidate>' +
      '<div class="field-row">' +
      field({ label: V.localized("Father's name", 'తండ్రి పేరు'), name: 'fatherName', path: 'parents.fatherName', value: p.fatherName, autocomplete: 'off' }) +
      field({ label: V.localized("Mother's name", 'తల్లి పేరు'), name: 'motherName', path: 'parents.motherName', value: p.motherName }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized("Father's occupation", 'తండ్రి వృత్తి'), name: 'fatherOccupation', path: 'parents.fatherOccupation', value: p.fatherOccupation, placeholder: V.localized('e.g. Farmer, Teacher, Business', 'ఉదా. రైతు, ఉపాధ్యాయుడు, వ్యాపారం') }) +
      field({ label: V.localized("Mother's occupation", 'తల్లి వృత్తి'), name: 'motherOccupation', path: 'parents.motherOccupation', value: p.motherOccupation, placeholder: V.localized('e.g. Homemaker, Teacher', 'ఉదా. గృహిణి, ఉపాధ్యాయిని') }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('Annual family income (₹)', 'వార్షిక కుటుంబ ఆదాయం (₹)'), name: 'annualIncome', path: 'parents.annualIncome', value: p.annualIncome, type: 'number', min: 0, step: 1000, inputmode: 'numeric', placeholder: '600000' }) +
      field({ label: V.localized('Parent / guardian mobile', 'తల్లిదండ్రుల / సంరక్షకుల మొబైల్'), name: 'parentPhone', path: 'parents.parentPhone', value: p.parentPhone, type: 'tel', inputmode: 'numeric', maxlength: 10 }) +
      '</div>' +
      field({ label: V.localized('Guardian name (if different)', 'సంరక్షకుడి పేరు (భిన్నమైతే)'), name: 'guardianName', path: 'parents.guardianName', value: p.guardianName, required: false }) +
      '<div class="alert alert-info">' + V.icon('info', 17) + '<div><p class="mb-0">' + esc(V.localized('Income details help us assess scholarship eligibility. They are not used for seat allotment.', 'ఆదాయ వివరాలు స్కాలర్‌షిప్ అర్హతను అంచనా వేయడానికి సహాయపడతాయి. సీటు కేటాయింపుకు ఉపయోగించబడవు.')) + '</p></div></div>' +
      '</form>';
  }

  function stepAcademics(app) {
    const a = app.academics || {};
    const tenth = a.tenth || {}, twelfth = a.twelfth || {}, ent = a.entrance || {};
    return '<form id="stepForm" novalidate>' +
      '<h3 class="form-section-title">' + esc(V.localized('10th / SSC', '10వ / SSC')) + '</h3>' +
      '<div class="field-row">' +
      field({ label: V.localized('Board', 'బోర్డు'), name: 'tenthBoard', path: 'academics.tenth.board', value: tenth.board, placeholder: 'Board of Secondary Education, AP' }) +
      field({ label: V.localized('School', 'పాఠశాల'), name: 'tenthInstitution', path: 'academics.tenth.institution', value: tenth.institution }) +
      '</div>' +
      '<div class="field-row--3">' +
      field({ label: V.localized('Year of passing', 'ఉత్తీర్ణత సంవత్సరం'), name: 'tenthYear', path: 'academics.tenth.year', value: tenth.year, type: 'number', min: 1990, max: 2027, inputmode: 'numeric' }) +
      field({ label: V.localized('Aggregate %', 'మొత్తం %'), name: 'tenthPercentage', path: 'academics.tenth.percentage', value: tenth.percentage, type: 'number', min: 0, max: 100, step: 0.01, inputmode: 'decimal' }) +
      field({ label: V.localized('Roll number (optional)', 'రోల్ నంబర్ (ఐచ్ఛికం)'), name: 'tenthRollNo', path: 'academics.tenth.rollNo', value: tenth.rollNo, required: false }) +
      '</div>' +
      '<h3 class="form-section-title">' + esc(V.localized('12th / Intermediate / Diploma', '12వ / ఇంటర్మీడియట్ / డిప్లొమా')) + '</h3>' +
      '<div class="field-row--3">' +
      field({ label: V.localized('Qualification', 'అర్హత'), name: 'twelfthExamType', path: 'academics.twelfth.examType', value: twelfth.examType || '12th', type: 'select', options: [['12th', '12th / Intermediate'], ['Diploma', 'Diploma (lateral entry)']] }) +
      field({ label: V.localized('Stream', 'స్ట్రీమ్'), name: 'twelfthStream', path: 'academics.twelfth.stream', value: twelfth.stream, type: 'select', options: ['MPC', 'BiPC', 'MEC', 'CEC', 'Diploma', 'Any'] }) +
      field({ label: V.localized('Year of passing', 'ఉత్తీర్ణత సంవత్సరం'), name: 'twelfthYear', path: 'academics.twelfth.year', value: twelfth.year, type: 'number', min: 1990, max: 2027, inputmode: 'numeric' }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('Board / university', 'బోర్డు / యూనివర్సిటీ'), name: 'twelfthBoard', path: 'academics.twelfth.board', value: twelfth.board }) +
      field({ label: V.localized('School / college', 'పాఠశాల / కళాశాల'), name: 'twelfthInstitution', path: 'academics.twelfth.institution', value: twelfth.institution }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('Aggregate %', 'మొత్తం %'), name: 'twelfthPercentage', path: 'academics.twelfth.percentage', value: twelfth.percentage, type: 'number', min: 0, max: 100, step: 0.01, inputmode: 'decimal' }) +
      field({ label: V.localized('Roll number (optional)', 'రోల్ నంబర్ (ఐచ్ఛికం)'), name: 'twelfthRollNo', path: 'academics.twelfth.rollNo', value: twelfth.rollNo, required: false }) +
      '</div>' +
      '<h3 class="form-section-title">' + esc(V.localized('Entrance examination', 'ప్రవేశ పరీక్ష')) + '</h3>' +
      '<div class="field-row--3">' +
      field({ label: V.localized('Exam', 'పరీక్ష'), name: 'entranceExam', path: 'academics.entrance.exam', value: ent.exam, type: 'select', options: ['EAPCET', 'JEE Main', 'ECET', 'GATE', 'CAT', 'MAT', 'CUET', 'Other'] }) +
      field({ label: V.localized('Hall ticket number (optional)', 'హాల్ టికెట్ నంబర్ (ఐచ్ఛికం)'), name: 'entranceHallTicket', path: 'academics.entrance.hallTicket', value: ent.hallTicket, required: false }) +
      field({ label: V.localized('Rank (optional)', 'ర్యాంక్ (ఐచ్ఛికం)'), name: 'entranceRank', path: 'academics.entrance.rank', value: ent.rank, inputmode: 'numeric', required: false }) +
      '</div>' +
      field({ label: V.localized('Score / percentile (optional)', 'స్కోరు / పర్సెంటైల్ (ఐచ్ఛికం)'), name: 'entranceScore', path: 'academics.entrance.score', value: ent.score, inputmode: 'decimal', required: false }) +
      '<div class="alert alert-info">' + V.icon('info', 17) + '<div><p class="mb-0">' + esc(V.localized('If your results are awaited, enter your most recent aggregate and upload the available marksheet. Admission will be provisional until final marks are verified.', 'ఫలితాలు రావాల్సి ఉంటే, తాజా మొత్తం మార్కులు నమోదు చేసి ఉన్న మార్క్‌షీట్ అప్‌లోడ్ చేయండి. తుది మార్కులు ధృవీకరించే వరకు ప్రవేశం తాత్కాలికం.')) + '</p></div></div>' +
      '</form>';
  }

  function stepAddress(app) {
    const a = app.address || {};
    return '<form id="stepForm" novalidate>' +
      field({ label: V.localized('Address line 1', 'చిరునామా పంక్తి 1'), name: 'line1', path: 'address.line1', value: a.line1, autocomplete: 'address-line1' }) +
      field({ label: V.localized('Address line 2 (optional)', 'చిరునామా పంక్తి 2 (ఐచ్ఛికం)'), name: 'line2', path: 'address.line2', value: a.line2, required: false, autocomplete: 'address-line2' }) +
      '<div class="field-row--3">' +
      field({ label: V.localized('City / town', 'నగరం / పట్టణం'), name: 'city', path: 'address.city', value: a.city, autocomplete: 'address-level2' }) +
      field({ label: V.localized('District', 'జిల్లా'), name: 'district', path: 'address.district', value: a.district, autocomplete: 'address-level1' }) +
      field({ label: V.localized('PIN code', 'పిన్ కోడ్'), name: 'pincode', path: 'address.pincode', value: a.pincode, inputmode: 'numeric', maxlength: 6, autocomplete: 'postal-code' }) +
      '</div>' +
      '<div class="field-row">' +
      field({ label: V.localized('State', 'రాష్ట్రం'), name: 'state', path: 'address.state', value: a.state || 'Andhra Pradesh', type: 'select', options: STATES }) +
      field({ label: V.localized('Country', 'దేశం'), name: 'country', path: 'address.country', value: a.country || 'India', required: false }) +
      '</div>' +
      '<label class="declaration" style="display:flex;gap:.7rem;align-items:flex-start;cursor:pointer">' +
      '<input type="checkbox" name="hostel" data-path="address.hostel"' + (a.hostel ? ' checked' : '') + ' style="margin-top:.25rem">' +
      '<span><strong class="small">' + esc(V.localized('I would like hostel accommodation', 'నాకు హాస్టల్ వసతి కావాలి')) + '</strong>' +
      '<span class="small muted" style="display:block">' + esc(V.localized('Optional. Hostel fees are billed separately. Selecting this now does not reserve a room.', 'ఐచ్ఛికం. హాస్టల్ ఫీజు విడిగా ఉంటుంది. ఇప్పుడు ఎంచుకోవడం గదిని రిజర్వ్ చేయదు.')) + '</span></span></label>' +
      '</form>';
  }

  const DOC_DEFS = [
    { key: 'photo', label: V.localized('Passport photograph', 'పాస్‌పోర్ట్ ఫోటో'), hint: V.localized('Recent colour photo, plain background', 'తాజా రంగు ఫోటో, సాదా నేపథ్యం') },
    { key: 'signature', label: V.localized('Signature', 'సంతకం'), hint: V.localized('Signed on white paper', 'తెల్ల కాగితంపై సంతకం') },
    { key: 'marksheet10', label: V.localized('10th marksheet', '10వ మార్క్‌షీట్'), hint: V.localized('Front and back if applicable', 'వర్తిస్తే ముందు, వెనుక భాగం') },
    { key: 'marksheet12', label: V.localized('12th / diploma marksheet', '12వ / డిప్లొమా మార్క్‌షీట్'), hint: V.localized('Or provisional / latest marksheet', 'లేదా తాత్కాలిక / తాజా మార్క్‌షీట్') },
    { key: 'idProof', label: V.localized('Government ID proof', 'ప్రభుత్వ ID ప్రూఫ్'), hint: V.localized('Aadhaar, passport or voter ID', 'ఆధార్, పాస్‌పోర్ట్ లేదా ఓటర్ ID') }
  ];

  function docPreview(doc, key) {
    if (!doc) return '';
    const isImg = doc.type && doc.type.indexOf('image/') === 0;
    const thumb = doc.dataUrl && isImg
      ? '<img src="' + doc.dataUrl + '" alt="">'
      : '<span class="doc-icon">' + V.icon(doc.type === 'application/pdf' ? 'file' : 'id', 20) + '</span>';
    return '<div class="doc-preview">' + thumb +
      '<div class="doc-preview__meta"><b>' + esc(doc.name || 'Document') + '</b><span>' + esc(fileSize(doc.size)) + ' · ' +
      (doc.verified ? '<span class="badge badge-success">' + esc(V.localized('Verified', 'ధృవీకరించబడింది')) + '</span>' : '<span class="badge badge-neutral">' + esc(V.localized('Pending verification', 'ధృవీకరణ పెండింగ్')) + '</span>') + '</span></div>' +
      '<button class="icon-btn" type="button" data-doc-remove="' + key + '" aria-label="' + esc(V.localized('Remove document', 'పత్రం తొలగించండి')) + '" title="' + esc(V.localized('Remove', 'తొలగించండి')) + '">' + V.icon('trash', 15) + '</button>' +
      '</div>';
  }

  function stepDocs(app) {
    const docs = app.documents || {};
    const missing = DOC_DEFS.filter(function (d) { return !docs[d.key]; }).length;
    return '<div id="stepForm">' +
      (missing ? '<div class="alert alert-warn">' + V.icon('alert', 17) + '<div><strong>' + esc(V.localized(missing + ' document(s) still needed', missing + ' పత్రం(లు) ఇంకా అవసరం')) + '</strong><p class="mb-0">' + esc(V.localized('All five uploads are required before you can submit.', 'సమర్పించడానికి ముందు ఐదు అప్‌లోడ్‌లు తప్పనిసరి.')) + '</p></div></div>' : '<div class="alert alert-success">' + V.icon('checkCircle', 17) + '<div><p class="mb-0">' + esc(V.localized('All required documents are uploaded. You can replace any file before submitting.', 'అవసరమైన పత్రాలన్నీ అప్‌లోడ్ అయ్యాయి. సమర్పించే ముందు ఏ ఫైల్‌నైనా మార్చుకోవచ్చు.')) + '</p></div></div>') +
      '<div class="doc-grid">' + DOC_DEFS.map(function (d) {
        const doc = docs[d.key];
        return '<div class="doc-upload" data-drop="' + d.key + '">' +
          '<div class="doc-upload__head"><div><h4>' + esc(d.label) + ' <span class="doc-required">' + esc(V.localized('Required', 'తప్పనిసరి')) + '</span></h4>' +
          '<p>' + esc(d.hint) + ' · JPG, PNG, PDF · 5 MB</p></div>' + (doc ? V.icon('checkCircle', 18) : '') + '</div>' +
          docPreview(doc, d.key) +
          '<input type="file" data-doc="' + d.key + '" accept="image/jpeg,image/png,image/webp,application/pdf" aria-label="' + esc(V.localized('Upload ', 'అప్‌లోడ్ ') + d.label) + '"' + (doc ? '' : ' required') + '>' +
          '</div>';
      }).join('') + '</div>' +
      '<p class="hint mt-2">' + esc(V.localized('Files are compressed and stored only in this browser for the demo. Do not upload real identity documents.', 'ఈ డెమోలో ఫైల్‌లు కుదించి ఈ బ్రౌజర్‌లో మాత్రమే నిల్వ చేయబడతాయి. నిజమైన గుర్తింపు పత్రాలు అప్‌లోడ్ చేయవద్దు.')) + '</p>' +
      '</div>';
  }

  function courseOptions(selected) {
    const courses = V.store.courses();
    function group(level, label) {
      const list = courses.filter(function (c) { return c.level === level; });
      if (!list.length) return '';
      return '<optgroup label="' + esc(label) + '">' + list.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (selected === c.id ? ' selected' : '') + '>' + esc(c.short + ' — ' + c.name) + ' (' + esc(c.code) + ')</option>';
      }).join('') + '</optgroup>';
    }
    return '<option value="">' + esc(V.localized('Select a programme', 'కోర్సు ఎంచుకోండి')) + '</option>' +
      group('UG', V.localized('Undergraduate', 'అండర్‌గ్రాడ్యుయేట్')) + group('PG', V.localized('Postgraduate', 'పోస్ట్‌గ్రాడ్యుయేట్'));
  }

  function stepPrefs(app) {
    const prefs = app.preferences || ['', '', ''];
    const chosen = prefs.filter(Boolean);
    const dup = chosen.length !== new Set(chosen).size;
    return '<div id="stepForm">' +
      '<p class="small muted">' + esc(V.localized('Choose three different programmes. Use the arrow buttons to change the order. During counselling, seats are offered by preference and merit.', 'మూడు వేర్వేరు కోర్సులు ఎంచుకోండి. క్రమం మార్చడానికి బాణం బటన్లు ఉపయోగించండి. కౌన్సెలింగ్‌లో ఎంపిక క్రమం, మెరిట్ ప్రకారం సీట్లు ఇవ్వబడతాయి.')) + '</p>' +
      (dup ? '<div class="alert alert-warn">' + V.icon('alert', 17) + '<div><p class="mb-0">' + esc(V.localized('Each preference must be a different programme.', 'ప్రతి ఎంపిక వేర్వేరు కోర్సు అయి ఉండాలి.')) + '</p></div></div>' : '') +
      V.range(3).map(function (i) {
        const course = prefs[i] ? V.store.course(prefs[i]) : null;
        return '<div class="pref-row"><span class="pref-rank">' + (i + 1) + '</span>' +
          '<select class="select" name="pref' + i + '" data-path="preferences.' + i + '" aria-label="' + esc(V.localized('Preference ', 'ఎంపిక ') + (i + 1)) + '" required>' + courseOptions(prefs[i]) + '</select>' +
          '<div class="pref-order">' +
          '<button class="icon-btn" type="button" data-pref-move="' + i + ':up"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + esc(V.localized('Move preference up', 'ఎంపికను పైకి కదిలించండి')) + '">' + V.icon('arrowUp', 15) + '</button>' +
          '<button class="icon-btn" type="button" data-pref-move="' + i + ':down"' + (i === 2 ? ' disabled' : '') + ' aria-label="' + esc(V.localized('Move preference down', 'ఎంపికను కిందకి కదిలించండి')) + '">' + V.icon('arrowDown', 15) + '</button>' +
          '</div></div>' +
          (course ? '<div class="cluster between mt-1" style="align-items:flex-start"><div style="flex:1">' + eligibilityBox(course, app) + '</div>' +
            '<a class="btn btn-outline btn-sm" href="#/course/' + course.id + '">' + esc(V.localized('Details', 'వివరాలు')) + '</a></div>' : '');
      }).join('') +
      '<div class="alert alert-info mt-2">' + V.icon('info', 17) + '<div><p class="mb-0">' + esc(V.localized('Your eligibility warnings are advisory. The admissions team makes the final decision after document verification.', 'అర్హత హెచ్చరికలు సూచనాత్మకం. పత్రాల ధృవీకరణ తర్వాత అడ్మిషన్ బృందం తుది నిర్ణయం తీసుకుంటుంది.')) + '</p></div></div>' +
      '</div>';
  }

  function stepReview(app) {
    const p = app.personal || {}, pa = app.parents || {}, ac = app.academics || {}, ad = app.address || {};
    const prefs = app.preferences || [];
    const docs = app.documents || {};
    const uploaded = DOC_DEFS.filter(function (d) { return docs[d.key]; }).length;
    const prefsMarkup = V.range(3).map(function (i) {
      const c = prefs[i] ? V.store.course(prefs[i]) : null;
      return '<div style="margin-bottom:.7rem"><div class="cluster between"><strong class="small">' + esc(V.localized('Preference ', 'ఎంపిక ') + (i + 1)) + '</strong>' +
        '<span class="small muted">' + esc(c ? c.duration : '') + '</span></div>' +
        '<div class="small">' + esc(c ? c.name : V.localized('Not selected', 'ఎంచుకోలేదు')) + '</div>' +
        (c ? eligibilityBox(c, app) : '') + '</div>';
    }).join('');
    return '<div id="stepForm">' +
      reviewBlock(V.localized('Personal details', 'వ్యక్తిగత వివరాలు'), 0, [
        [V.localized('Full name', 'పూర్తి పేరు'), esc(p.fullName)],
        [V.localized('Email', 'ఈమెయిల్'), esc(p.email)],
        [V.localized('Mobile', 'మొబైల్'), esc(p.phone)],
        [V.localized('Date of birth', 'పుట్టిన తేదీ'), esc(V.fmtDate(p.dob))],
        [V.localized('Gender / category', 'లింగం / వర్గం'), esc(p.gender + ' · ' + p.category)],
        [V.localized('Aadhaar', 'ఆధార్'), p.aadhaar ? 'XXXX XXXX ' + esc(String(p.aadhaar).slice(-4)) : '—']
      ]) +
      reviewBlock(V.localized('Parents / guardian', 'తల్లిదండ్రులు / సంరక్షకుడు'), 1, [
        [V.localized('Father', 'తండ్రి'), esc(pa.fatherName)],
        [V.localized('Mother', 'తల్లి'), esc(pa.motherName)],
        [V.localized('Occupations', 'వృత్తులు'), esc([pa.fatherOccupation, pa.motherOccupation].filter(Boolean).join(' · '))],
        [V.localized('Annual income', 'వార్షిక ఆదాయం'), pa.annualIncome ? V.money(pa.annualIncome) : '—'],
        [V.localized('Contact', 'సంప్రదింపు'), esc(pa.parentPhone)],
        [V.localized('Guardian', 'సంరక్షకుడు'), esc(pa.guardianName || '—')]
      ]) +
      reviewBlock(V.localized('Academics', 'విద్యార్హతలు'), 2, [
        [V.localized('10th', '10వ'), esc((ac.tenth && ac.tenth.percentage) ? ac.tenth.percentage + '% · ' + (ac.tenth.year || '') : '—')],
        [V.localized('12th / diploma', '12వ / డిప్లొమా'), esc((ac.twelfth && ac.twelfth.percentage) ? ac.twelfth.percentage + '% · ' + (ac.twelfth.stream || '') : '—')],
        [V.localized('Entrance exam', 'ప్రవేశ పరీక్ష'), esc((ac.entrance && ac.entrance.exam) || '—')],
        [V.localized('Rank / score', 'ర్యాంక్ / స్కోరు'), esc((ac.entrance && (ac.entrance.rank || ac.entrance.score)) || '—')]
      ]) +
      reviewBlock(V.localized('Address', 'చిరునామా'), 3, [
        [V.localized('Address', 'చిరునామా'), esc([ad.line1, ad.line2, ad.city, ad.district].filter(Boolean).join(', '))],
        [V.localized('State / PIN', 'రాష్ట్రం / పిన్'), esc([ad.state, ad.pincode].filter(Boolean).join(' · '))],
        [V.localized('Hostel', 'హాస్టల్'), ad.hostel ? V.localized('Requested', 'కోరారు') : V.localized('Not requested', 'కోరలేదు')],
        [V.localized('Country', 'దేశం'), esc(ad.country || 'India')]
      ]) +
      reviewBlock(V.localized('Documents', 'పత్రాలు'), 4, [
        [V.localized('Uploaded', 'అప్‌లోడ్ చేసినవి'), uploaded + ' / 5'],
        [V.localized('Verified by admissions', 'అడ్మిషన్ ధృవీకరించినవి'), docsVerified(app) + ' / 5'],
        [V.localized('Verification', 'ధృవీకరణ'), esc(V.localized('Pending review after submission', 'సమర్పించిన తర్వాత సమీక్ష పెండింగ్'))],
        [V.localized('Format', 'ఫార్మాట్'), 'JPG, PNG, PDF']
      ]) +
      '<div class="review-block"><div class="review-block__head"><h3>' + esc(V.localized('Programme preferences', 'కోర్సు ఎంపికలు')) + '</h3>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-step-go="5">' + V.icon('edit', 14) + ' ' + esc(V.localized('Edit', 'మార్చండి')) + '</button></div>' + prefsMarkup + '</div>' +
      '<div class="review-block"><div class="review-block__head"><h3>' + esc(V.localized('Fee summary', 'ఫీజు సారాంశం')) + '</h3></div>' +
      '<ul class="info-list"><li><span>' + esc(V.localized('Application fee', 'దరఖాస్తు ఫీజు')) + '</span><b>' + V.money(V.FEE_APPLICATION) + '</b></li>' +
      '<li><span>' + esc(V.localized('Payment status', 'చెల్లింపు స్థితి')) + '</span><b>' + feePill(app) + '</b></li>' +
      '<li><span>' + esc(V.localized('Payable', 'చెల్లించాల్సినది')) + '</span><b>' + esc(V.localized('After submission, from your dashboard', 'సమర్పించిన తర్వాత, డాష్‌బోర్డ్ నుంచి')) + '</b></li></ul></div>' +
      '<label class="declaration" style="display:flex;gap:.75rem;align-items:flex-start;cursor:pointer">' +
      '<input type="checkbox" id="declarationBox" name="declaration" data-path="declaration"' + (app.declaration ? ' checked' : '') + ' style="margin-top:.3rem">' +
      '<span class="small"><strong>' + esc(V.localized('Declaration', 'ప్రకటన')) + '</strong><br>' +
      esc(V.localized('I declare that the information and documents provided in this application are true, complete and correct. I understand that any false statement may lead to cancellation of admission. I consent to VVITU processing this information for admissions and related communication.', 'ఈ దరఖాస్తులో ఇచ్చిన సమాచారం, పత్రాలు నిజమైనవి, పూర్తిగా ఉన్నాయని ప్రకటిస్తున్నాను. తప్పుడు సమాచారం ఇస్తే ప్రవేశం రద్దు కావచ్చని అర్థం చేసుకున్నాను. ప్రవేశాలు, సంబంధిత సంప్రదింపుల కోసం ఈ సమాచారాన్ని VVITU ప్రాసెస్ చేయడానికి అంగీకరిస్తున్నాను.')) + '</span></label>' +
      '</div>';
  }

  function stepHtml(app, step) {
    return [stepPersonal, stepParents, stepAcademics, stepAddress, stepDocs, stepPrefs, stepReview][step](app);
  }

  function stepperMarkup(step) {
    return '<ol class="stepper" aria-label="' + esc(V.localized('Application steps', 'దరఖాస్తు దశలు')) + '">' +
      V.range(7).map(function (i) {
        const done = i < step;
        return '<li><button type="button" class="stepper__item' + (i === step ? ' is-active' : '') + (done ? ' is-done' : '') + '" data-step-go="' + i + '"' + (i === step ? ' aria-current="step"' : '') + '>' +
          '<span class="stepper__num">' + (done ? V.icon('check', 12) : (i + 1)) + '</span>' +
          '<span class="stepper__label">' + esc(t(STEP_TITLES[i])) + '<small>' + esc(done ? V.localized('Completed', 'పూర్తయింది') : i === step ? V.localized('In progress', 'పురోగతిలో') : V.localized('Not started', 'ప్రారంభించలేదు')) + '</small></span>' +
          '</button></li>';
      }).join('') + '</ol>';
  }

  function wizardMarkup(app, step) {
    const last = step === 6;
    return '<div class="app-layout">' +
      '<div>' + stepperMarkup(step) +
      '<div class="save-state" id="saveState">' + V.icon('checkCircle', 14) + '<span>' + esc(V.localized('Draft saved ', 'డ్రాఫ్ట్ సేవ్ అయింది ')) + V.fmtDateTime(app.updatedAt) + '</span></div></div>' +
      '<div class="panel"><div class="panel__head"><div><h2>' + esc(t(STEP_TITLES[step])) + '</h2>' +
      '<p class="small muted mb-0">' + esc(STEP_SUBS[step]) + '</p></div>' +
      '<span class="badge badge-neutral">' + esc(t('app.progress', { n: step + 1, total: 7 })) + '</span></div>' +
      '<div class="panel__body"><div id="stepBody">' + stepHtml(app, step) + '</div></div>' +
      '<div class="panel__body" style="padding-top:0"><div class="wizard-actions">' +
      '<button class="btn btn-ghost" type="button" data-prev' + (step === 0 ? ' disabled' : '') + '>' + V.icon('arrowLeft', 16) + ' ' + esc(V.localized('Back', 'వెనుకకు')) + '</button>' +
      '<div class="right"><button class="btn btn-outline" type="button" data-save>' + V.icon('download', 15) + ' ' + esc(V.localized('Save draft', 'డ్రాఫ్ట్ సేవ్')) + '</button>' +
      (last ? '<button class="btn btn-success" type="button" data-submit>' + V.icon('checkCircle', 16) + ' ' + esc(V.localized('Submit application', 'దరఖాస్తు సమర్పించండి')) + '</button>'
        : '<button class="btn btn-primary" type="button" data-next>' + esc(V.localized('Save & continue', 'సేవ్ చేసి కొనసాగండి')) + V.icon('arrowRight', 16) + '</button>') +
      '</div></div></div></div></div>';
  }

  V.route('/apply', {
    title: 'Course application',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      let app = V.store.myApplication(user.id) || V.store.createApplication(user.id);
      if (app.status !== 'draft') {
        return pageHead({
          crumb: V.localized('Application', 'దరఖాస్తు'),
          title: V.localized('Application already submitted', 'దరఖాస్తు ఇప్పటికే సమర్పించబడింది'),
          subtitle: V.localized('You can view, print and track your submitted application from the pages below.', 'సమర్పించిన దరఖాస్తును కింది పేజీల నుంచి చూడవచ్చు, ప్రింట్ చేయవచ్చు, ట్రాక్ చేయవచ్చు.')
        }) + studentNav('application') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="panel"><div class="panel__body">' +
          emptyState('checkCircle', V.localized('Your application is submitted', 'మీ దరఖాస్తు సమర్పించబడింది'),
            V.localized('Application ID ', 'దరఖాస్తు ID ') + (app.applicationNo || '') + '. ' + V.localized('Submitted applications cannot be edited.', 'సమర్పించిన దరఖాస్తులను మార్చలేరు.'),
            '<a class="btn btn-primary" href="#/application">' + esc(V.localized('View acknowledgment', 'అంగీకార పత్రం చూడండి')) + '</a><a class="btn btn-outline" href="#/track">' + esc(V.localized('Track status', 'స్థితి ట్రాక్')) + '</a>') +
          '</div></div></div></section>';
      }
      let step = parseInt(ctx.query.step, 10);
      if (isNaN(step) || step < 0 || step > 6) step = 0;
      if (ctx.query.course) {
        const id = String(ctx.query.course);
        if (V.store.course(id) && !app.preferences.includes(id)) {
          const idx = app.preferences.findIndex(function (p) { return !p; });
          app.preferences[idx >= 0 ? idx : 2] = id;
          app = V.store.saveApplication(app) || app;
        }
      }
      return pageHead({
        crumb: V.localized('Course application', 'కోర్సు దరఖాస్తు'),
        title: esc(t('app.title')),
        subtitle: esc(t('app.lead')),
        actions: '<a class="btn btn-ghost btn-sm" href="#/dashboard">' + V.icon('home', 15) + ' ' + esc(V.localized('Dashboard', 'డాష్‌బోర్డ్')) + '</a>' +
          '<span class="badge badge-gold">' + esc(V.localized('Draft — autosaves', 'డ్రాఫ్ట్ — ఆటోసేవ్')) + '</span>'
      }) +
        '<section class="section" style="padding-top:1.4rem"><div class="container"><div id="wizardRoot">' + wizardMarkup(app, step) + '</div></div></section>';
    },
    mount(ctx) {
      let app = V.store.myApplication(ctx.user.id);
      if (!app || app.status !== 'draft') return;
      let step = parseInt(ctx.query.step, 10);
      if (isNaN(step) || step < 0 || step > 6) step = 0;
      const root = V.$('#wizardRoot');
      if (!root) return;

      function updateSaveState(saving) {
        const el = V.$('#saveState');
        if (!el) return;
        el.innerHTML = V.icon(saving ? 'refresh' : 'checkCircle', 14) + '<span>' +
          esc(saving ? V.localized('Saving…', 'సేవ్ అవుతోంది…') : V.localized('Draft saved ', 'డ్రాఫ్ట్ సేవ్ అయింది ') + V.fmtDateTime(app.updatedAt)) + '</span>';
      }

      function readStep() {
        const body = V.$('#stepBody');
        if (!body) return;
        body.querySelectorAll('[data-path]').forEach(function (el) {
          const val = el.type === 'checkbox' ? el.checked : el.value;
          const parts = el.dataset.path.split('.');
          let cur = app;
          for (let i = 0; i < parts.length - 1; i++) {
            if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
            cur = cur[parts[i]];
          }
          cur[parts[parts.length - 1]] = val;
        });
      }
      function persist() {
        readStep();
        const saved = V.store.saveApplication(app);
        if (saved) app = saved;
        updateSaveState(false);
        return app;
      }
      const autosave = V.debounce(function () { persist(); }, 700);

      function paint() {
        root.innerHTML = wizardMarkup(app, step);
        const h = root.querySelector('h2');
        if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }

      function specFor(s) {
        if (s === 0) return {
          fullName: [V.check.name('Full name')],
          email: [V.check.email],
          phone: [V.check.phone],
          dob: [V.check.dob],
          gender: [V.check.select('gender')],
          category: [V.check.select('category')],
          aadhaar: [V.check.aadhaar]
        };
        if (s === 1) return {
          fatherName: [V.check.name("Father's name")],
          motherName: [V.check.name("Mother's name")],
          fatherOccupation: [V.check.required("Father's occupation")],
          motherOccupation: [V.check.required("Mother's occupation")],
          annualIncome: [V.check.required('Annual income'), function (v) { return Number(v) >= 0 ? '' : 'Enter a valid amount'; }],
          parentPhone: [V.check.phone]
        };
        if (s === 2) return {
          tenthBoard: [V.check.required('10th board')],
          tenthInstitution: [V.check.required('10th school')],
          tenthYear: [V.check.year('10th year of passing')],
          tenthPercentage: [V.check.percent('10th percentage')],
          twelfthExamType: [V.check.select('qualification')],
          twelfthStream: [V.check.select('stream')],
          twelfthBoard: [V.check.required('12th board')],
          twelfthInstitution: [V.check.required('12th institution')],
          twelfthYear: [V.check.year('12th year of passing')],
          twelfthPercentage: [V.check.percent('12th percentage')],
          entranceExam: [V.check.select('entrance exam')],
          entranceRank: [V.check.rank],
          entranceScore: [V.check.score]
        };
        if (s === 3) return {
          line1: [V.check.required('Address')],
          city: [V.check.required('City')],
          district: [V.check.required('District')],
          state: [V.check.select('state')],
          pincode: [V.check.pincode]
        };
        return null;
      }

      function validateStep() {
        const form = V.$('#stepForm');
        if (step === 4) {
          const missing = DOC_DEFS.filter(function (d) { return !(app.documents || {})[d.key]; });
          if (missing.length) {
            V.toast(V.localized('Please upload: ', 'దయచేసి అప్‌లోడ్ చేయండి: ') + missing.map(function (d) { return d.label; }).join(', '), 'error', 5000);
            return false;
          }
          return true;
        }
        if (step === 5) {
          const prefs = app.preferences || [];
          if (!prefs[0] || !prefs[1] || !prefs[2]) {
            V.toast(V.localized('Select all three programme preferences.', 'మూడు కోర్సు ఎంపికలు ఎంచుకోండి.'), 'error');
            return false;
          }
          if (new Set(prefs).size !== 3) {
            V.toast(V.localized('Each preference must be a different programme.', 'ప్రతి ఎంపిక వేర్వేరు కోర్సు అయి ఉండాలి.'), 'error');
            return false;
          }
          return true;
        }
        if (step === 6) return true;
        if (!form) return true;
        const res = V.validate(form, specFor(step));
        if (!res.ok) {
          V.scrollToFirstError(form);
          V.toast(V.localized('Please check the highlighted fields.', 'హైలైట్ చేసిన ఫీల్డ్‌లను తనిఖీ చేయండి.'), 'error');
          return false;
        }
        return true;
      }

      function submitApplication() {
        persist();
        const decl = V.$('#declarationBox');
        if (!app.declaration) {
          if (decl) { V.setErr(decl, V.localized('Please accept the declaration to submit.', 'సమర్పించడానికి ప్రకటన అంగీకరించండి.')); decl.focus(); }
          V.toast(V.localized('Please accept the declaration.', 'దయచేసి ప్రకటన అంగీకరించండి.'), 'error');
          return;
        }
        const missing = V.applicationMissing(app);
        if (missing.length) {
          V.modal({
            title: V.localized('Almost there', 'దాదాపు పూర్తయింది'),
            body: '<p>' + esc(V.localized('Please complete these sections before submitting:', 'సమర్పించడానికి ముందు ఈ విభాగాలు పూర్తి చేయండి:')) + '</p><ul class="check-list">' +
              missing.map(function (m) { return '<li>' + V.icon('alert', 16) + '<span>' + esc(m) + '</span></li>'; }).join('') + '</ul>',
            actions: [{ label: V.localized('Continue editing', 'సవరించడం కొనసాగించండి'), variant: 'btn-primary' }]
          });
          return;
        }
        V.confirm({
          title: V.localized('Submit application?', 'దరఖాస్తు సమర్పించాలా?'),
          message: V.localized('Once submitted you cannot edit this application. Your application ID will be generated immediately and the ₹1,000 application fee becomes payable from your dashboard.', 'సమర్పించిన తర్వాత ఈ దరఖాస్తును మార్చలేరు. వెంటనే దరఖాస్తు ID ఉత్పత్తి అవుతుంది. ₹1,000 దరఖాస్తు ఫీజు డాష్‌బోర్డ్ నుంచి చెల్లించవచ్చు.'),
          confirmText: V.localized('Submit application', 'దరఖాస్తు సమర్పించండి')
        }).then(function (ok) {
          if (!ok) return;
          const res = V.store.submitApplication(app.id);
          if (!res.ok) { V.toast(res.error, 'error', 6000); return; }
          V.toast(V.localized('Application submitted — ', 'దరఖాస్తు సమర్పించబడింది — ') + res.app.applicationNo, 'success', 6000);
          location.hash = '#/application?submitted=1';
        });
      }

      root.addEventListener('input', function (e) {
        if (e.target.matches('[data-doc]')) return;
        if (e.target.matches('[data-path]')) autosave();
      });
      root.addEventListener('change', async function (e) {
        const fileInput = e.target.closest('[data-doc]');
        if (fileInput) {
          const key = fileInput.dataset.doc;
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          const card = fileInput.closest('.doc-upload');
          if (card) card.classList.add('is-drag');
          try {
            const meta = await V.readDocument(file, { maxMB: 5, maxDim: 900, quality: 0.78 });
            app.documents = app.documents || {};
            app.documents[key] = meta;
            app = V.store.saveApplication(app) || app;
            V.toast(V.localized('Document uploaded: ', 'పత్రం అప్‌లోడ్ అయింది: ') + file.name, 'success');
          } catch (err) {
            V.toast(err.message || 'Upload failed.', 'error', 5000);
            fileInput.value = '';
          }
          paint();
          return;
        }
        if (e.target.matches('[data-path]')) { persist(); }
      });

      root.addEventListener('click', function (e) {
        const go = e.target.closest('[data-step-go]');
        if (go) {
          persist();
          step = Number(go.dataset.stepGo);
          paint();
          return;
        }
        if (e.target.closest('[data-prev]')) {
          persist();
          if (step > 0) step--;
          paint();
          return;
        }
        if (e.target.closest('[data-next]')) {
          persist();
          if (!validateStep()) return;
          persist();
          if (step < 6) step++;
          paint();
          return;
        }
        if (e.target.closest('[data-save]')) {
          persist();
          V.toast(V.localized('Draft saved. You can resume any time.', 'డ్రాఫ్ట్ సేవ్ అయింది. ఎప్పుడైనా కొనసాగించవచ్చు.'), 'success');
          return;
        }
        if (e.target.closest('[data-submit]')) { submitApplication(); return; }
        const move = e.target.closest('[data-pref-move]');
        if (move) {
          persist();
          const parts = move.dataset.prefMove.split(':');
          const i = Number(parts[0]);
          const dir = parts[1];
          const j = dir === 'up' ? i - 1 : i + 1;
          if (j >= 0 && j < 3) {
            const tmp = app.preferences[i];
            app.preferences[i] = app.preferences[j];
            app.preferences[j] = tmp;
            app = V.store.saveApplication(app) || app;
            paint();
          }
          return;
        }
        const rm = e.target.closest('[data-doc-remove]');
        if (rm) {
          const key = rm.dataset.docRemove;
          if (app.documents && app.documents[key]) {
            delete app.documents[key];
            app = V.store.saveApplication(app) || app;
            paint();
            V.toast(V.localized('Document removed.', 'పత్రం తొలగించబడింది.'), 'info');
          }
          return;
        }
        if (e.target.closest('[data-doc-view]')) {
          V.toast(V.localized('Preview is stored locally. Use the file picker to replace it.', 'ప్రివ్యూ స్థానికంగా నిల్వ ఉంది. మార్చడానికి ఫైల్ పికర్ ఉపయోగించండి.'), 'info');
        }
      });

      root.addEventListener('keydown', function (e) {
        const go = e.target.closest('[data-step-go]');
        if (go && e.key === 'Enter') { e.preventDefault(); persist(); step = Number(go.dataset.stepGo); paint(); }
      });
    }
  });

  /* ------------------------------------------------------------------ tracking */
  V.route('/track', {
    title: 'Track application',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const app = V.store.myApplication(user.id);
      if (!app || app.status === 'draft') {
        return pageHead({
          crumb: V.localized('Track application', 'దరఖాస్తు ట్రాకింగ్'),
          title: V.localized('Track your application', 'మీ దరఖాస్తును ట్రాక్ చేయండి'),
          subtitle: V.localized('Status tracking begins after you submit your application.', 'దరఖాస్తు సమర్పించిన తర్వాత స్థితి ట్రాకింగ్ ప్రారంభమవుతుంది.')
        }) + studentNav('track') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="panel"><div class="panel__body">' +
          emptyState('target', V.localized('Nothing to track yet', 'ఇంకా ట్రాక్ చేయడానికి ఏమీ లేదు'),
            V.localized('Submit your application to receive an application ID and follow each stage of the review.', 'దరఖాస్తు ID పొంది ప్రతి సమీక్ష దశను ట్రాక్ చేయడానికి మీ దరఖాస్తును సమర్పించండి.'),
            '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి')) + '</a>') +
          '</div></div></div></section>';
      }
      const steps = V.statusHistoryFor(app);
      const history = (app.statusHistory || []).slice().reverse();
      const timeline = steps.map(function (s) {
        return '<div class="timeline-step' + (s.done ? ' is-done' : '') + (s.current ? ' is-current' : '') + '">' +
          '<h3>' + esc(s.title) + '</h3><p>' + esc(s.desc) + '</p>' +
          (s.at ? '<time datetime="' + esc(s.at) + '">' + V.fmtDateTime(s.at) + '</time>' : '<time>' + esc(V.localized('Pending', 'పెండింగ్')) + '</time>') +
          (s.note ? '<p class="small mt-1 mb-0"><strong>' + esc(V.localized('Note: ', 'నోట్: ')) + '</strong>' + esc(s.note) + '</p>' : '') +
          '</div>';
      }).join('');
      const rejected = app.status === 'rejected'
        ? '<div class="timeline-step is-rejected"><h3>' + esc(V.localized('Application closed', 'దరఖాస్తు ముగిసింది')) + '</h3>' +
          '<p>' + esc(V.localized('This application was not successful in this cycle. Contact admissions for guidance on other options.', 'ఈ సైకిల్‌లో ఈ దరఖాస్తు విజయవంతం కాలేదు. ఇతర అవకాశాల కోసం అడ్మిషన్లను సంప్రదించండి.')) + '</p>' +
          (app.adminNote ? '<time>' + esc(app.adminNote) + '</time>' : '') + '</div>'
        : '';
      return pageHead({
        crumb: V.localized('Track application', 'దరఖాస్తు ట్రాకింగ్'),
        title: V.localized('Application journey', 'దరఖాస్తు ప్రయాణం'),
        subtitle: V.localized('Live status, dates and notes from the admissions team.', 'ప్రత్యక్ష స్థితి, తేదీలు, అడ్మిషన్ బృందం నోట్స్.'),
        actions: '<span class="badge badge-gold" style="font-size:.8rem;padding:.45rem .8rem">' + esc(app.applicationNo || '') + '</span>' +
          '<a class="btn btn-outline btn-sm" href="#/application">' + V.icon('file', 15) + ' ' + esc(V.localized('Acknowledgment', 'అంగీకార పత్రం')) + '</a>'
      }) + studentNav('track') +
        '<section class="section" style="padding-top:1.4rem"><div class="container">' +
        (app.status === 'rejected' ? '<div class="alert alert-danger mb-3">' + V.icon('xCircle', 18) + '<div><strong>' + esc(V.localized('Application not selected', 'దరఖాస్తు ఎంపిక కాలేదు')) + '</strong><p class="mb-0">' + esc(V.localized('You may apply again in the next cycle or contact the admissions office to discuss other programmes.', 'తదుపరి సైకిల్‌లో మళ్లీ దరఖాస్తు చేయవచ్చు లేదా ఇతర కోర్సుల గురించి అడ్మిషన్ కార్యాలయాన్ని సంప్రదించండి.')) + '</p></div></div>' : '') +
        '<div class="track-layout"><div><div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Progress', 'పురోగతి')) + '</h2>' + V.statusBadge(app.status) + '</div>' +
        '<div class="panel__body"><div class="timeline">' + timeline + rejected + '</div></div></div>' +
        '<div class="panel mt-3"><div class="panel__head"><h2>' + esc(V.localized('Status history', 'స్థితి చరిత్ర')) + '</h2></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(V.localized('Date', 'తేదీ')) + '</th><th>' + esc(V.localized('Status', 'స్థితి')) + '</th><th>' + esc(V.localized('Note', 'నోట్')) + '</th><th>' + esc(V.localized('By', 'చే')) + '</th></tr></thead><tbody>' +
        (history.length ? history.map(function (h) {
          return '<tr><td class="num">' + V.fmtDateTime(h.at) + '</td><td>' + (h.status === 'fee_paid' ? '<span class="badge badge-success">' + esc(V.localized('Fee paid', 'ఫీజు చెల్లించారు')) + '</span>' : V.statusBadge(h.status)) + '</td><td>' + esc(h.note || '-') + '</td><td>' + esc(h.by || '-') + '</td></tr>';
        }).join('') : '<tr><td colspan="4" class="muted">' + esc(V.localized('No history yet.', 'ఇంకా చరిత్ర లేదు.')) + '</td></tr>') +
        '</tbody></table></div></div></div>' +
        '<div><div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Application summary', 'దరఖాస్తు సారాంశం')) + '</h2></div>' +
        '<div class="panel__body"><ul class="info-list">' +
        '<li><span>' + esc(V.localized('Application ID', 'దరఖాస్తు ID')) + '</span><b>' + esc(app.applicationNo) + '</b></li>' +
        '<li><span>' + esc(V.localized('Applicant', 'దరఖాస్తుదారు')) + '</span><b>' + esc(app.personal.fullName) + '</b></li>' +
        '<li><span>' + esc(V.localized('Submitted', 'సమర్పించినది')) + '</span><b>' + V.fmtDate(app.submittedAt) + '</b></li>' +
        '<li><span>' + esc(V.localized('First preference', 'మొదటి ఎంపిక')) + '</span><b>' + esc(preferenceText(app.preferences[0])) + '</b></li>' +
        '<li><span>' + esc(V.localized('Documents', 'పత్రాలు')) + '</span><b>' + docsVerified(app) + ' / 5 ' + esc(V.localized('verified', 'ధృవీకరించబడ్డాయి')) + '</b></li>' +
        '<li><span>' + esc(V.localized('Fee', 'ఫీజు')) + '</span><b>' + feePill(app) + '</b></li>' +
        '</ul>' +
        (app.adminNote ? '<div class="alert alert-info mt-2">' + V.icon('info', 16) + '<div><strong>' + esc(V.localized('Admissions note', 'అడ్మిషన్ నోట్')) + '</strong><p class="mb-0">' + esc(app.adminNote) + '</p></div></div>' : '') +
        '<div class="cluster mt-3">' +
        (app.fee && app.fee.status !== 'paid' ? '<a class="btn btn-primary btn-sm" href="#/payment">' + esc(V.localized('Pay fee', 'ఫీజు చెల్లించండి')) + '</a>' : '<a class="btn btn-outline btn-sm" href="#/payment">' + esc(V.localized('Receipt', 'రసీదు')) + '</a>') +
        '<a class="btn btn-outline btn-sm" href="#/application">' + esc(V.localized('View application', 'దరఖాస్తు చూడండి')) + '</a></div>' +
        '</div></div>' +
        '<div class="support-card mt-3">' + V.icon('bell', 22) + '<h3 style="font-size:.9rem;margin:.6rem 0 .3rem">' + esc(V.localized('Stay informed', 'సమాచారం అందుకోండి')) + '</h3>' +
        '<p class="small muted mb-2">' + esc(V.localized('Every status change also sends an email and SMS to the contacts on your application.', 'ప్రతి స్థితి మార్పు మీ దరఖాస్తులోని ఈమెయిల్, మొబైల్‌కు కూడా పంపబడుతుంది.')) + '</p>' +
        '<a class="link-arrow small" href="#/notifications">' + esc(V.localized('Open notifications', 'నోటిఫికేషన్లు తెరవండి')) + V.icon('arrowRight', 14) + '</a></div>' +
        '</div></div></div></section>';
    }
  });

  /* ------------------------------------------------------------------ payment */
  function receiptMarkup(app) {
    const fee = app.fee || {};
    return '<div class="receipt print-area">' +
      '<div class="receipt__head"><div><h2>' + esc(V.localized('Payment receipt', 'చెల్లింపు రసీదు')) + '</h2>' +
      '<p class="small muted mb-0">VVITU · ' + esc(V.localized('Application fee 2027–28', 'దరఖాస్తు ఫీజు 2027–28')) + '</p></div>' +
      '<span class="badge badge-success">' + esc(V.localized('Paid', 'చెల్లించారు')) + '</span></div>' +
      '<div class="receipt__body"><ul class="info-list">' +
      '<li><span>' + esc(V.localized('Receipt number', 'రసీదు నంబర్')) + '</span><b>' + esc(fee.receiptNo || '—') + '</b></li>' +
      '<li><span>' + esc(V.localized('Transaction ID', 'లావాదేవీ ID')) + '</span><b>' + esc(fee.txnId || '—') + '</b></li>' +
      '<li><span>' + esc(V.localized('Paid on', 'చెల్లించిన తేదీ')) + '</span><b>' + V.fmtDateTime(fee.paidAt) + '</b></li>' +
      '<li><span>' + esc(V.localized('Payment method', 'చెల్లింపు పద్ధతి')) + '</span><b>' + esc((fee.method || 'Card') + (fee.last4 ? ' ···· ' + fee.last4 : '')) + '</b></li>' +
      '<li><span>' + esc(V.localized('Applicant', 'దరఖాస్తుదారు')) + '</span><b>' + esc(app.personal.fullName) + '</b></li>' +
      '<li><span>' + esc(V.localized('Application ID', 'దరఖాస్తు ID')) + '</span><b>' + esc(app.applicationNo) + '</b></li>' +
      '<li><span>' + esc(V.localized('Programme', 'కోర్సు')) + '</span><b>' + esc(preferenceText(app.preferences[0])) + '</b></li>' +
      '</ul><div class="receipt__total"><span>' + esc(V.localized('Total paid', 'మొత్తం చెల్లించినది')) + '</span><span>' + V.money(fee.amount || V.FEE_APPLICATION) + '</span></div>' +
      '<p class="small muted mt-2 mb-0">' + esc(V.localized('This is a demo receipt. No real payment was processed and it is not a tax invoice.', 'ఇది డెమో రసీదు. నిజమైన చెల్లింపు జరగలేదు, ఇది పన్ను ఇన్‌వాయిస్ కాదు.')) + '</p>' +
      '<p class="small muted mb-0">' + esc(V.UNIVERSITY.name) + ' · ' + esc(V.UNIVERSITY.address) + '</p>' +
      '</div></div>';
  }

  V.route('/payment', {
    title: 'Fee payment',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const app = V.store.myApplication(user.id);
      if (!app) {
        return pageHead({ crumb: V.localized('Fee payment', 'ఫీజు చెల్లింపు'), title: V.localized('Application fee', 'దరఖాస్తు ఫీజు'), subtitle: V.localized('Submit an application before paying the fee.', 'ఫీజు చెల్లించడానికి ముందు దరఖాస్తు సమర్పించండి.') }) +
          studentNav('payment') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="panel"><div class="panel__body">' +
          emptyState('creditCard', V.localized('No application to pay for', 'చెల్లించడానికి దరఖాస్తు లేదు'),
            V.localized('The ₹1,000 application fee becomes payable after you submit your application.', 'దరఖాస్తు సమర్పించిన తర్వాత ₹1,000 దరఖాస్తు ఫీజు చెల్లించాలి.'),
            '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Start application', 'దరఖాస్తు ప్రారంభించండి')) + '</a>') +
          '</div></div></div></section>';
      }
      if (app.status === 'draft') {
        return pageHead({ crumb: V.localized('Fee payment', 'ఫీజు చెల్లింపు'), title: V.localized('Application fee', 'దరఖాస్తు ఫీజు'), subtitle: V.localized('Your application is still a draft.', 'మీ దరఖాస్తు ఇంకా డ్రాఫ్ట్‌లో ఉంది.') }) +
          studentNav('payment') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="panel"><div class="panel__body">' +
          emptyState('alert', V.localized('Submit before paying', 'చెల్లించే ముందు సమర్పించండి'),
            V.localized('Complete and submit your application to unlock the fee payment and receipt.', 'ఫీజు చెల్లింపు, రసీదు కోసం దరఖాస్తు పూర్తి చేసి సమర్పించండి.'),
            '<a class="btn btn-primary" href="#/apply">' + esc(V.localized('Continue application', 'దరఖాస్తు కొనసాగించండి')) + '</a>') +
          '</div></div></div></section>';
      }
      if (app.fee && app.fee.status === 'paid') {
        return pageHead({
          crumb: V.localized('Fee payment', 'ఫీజు చెల్లింపు'),
          title: V.localized('Payment complete', 'చెల్లింపు పూర్తయింది'),
          subtitle: V.localized('Your application fee has been received. Print or save the receipt below.', 'మీ దరఖాస్తు ఫీజు అందింది. కింది రసీదును ప్రింట్ చేసుకోండి లేదా సేవ్ చేసుకోండి.'),
          actions: '<button class="btn btn-primary" type="button" data-print>' + V.icon('print', 16) + ' ' + esc(V.localized('Print / save PDF', 'ప్రింట్ / PDF సేవ్')) + '</button>'
        }) + studentNav('payment') +
          '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="pay-card">' + receiptMarkup(app) +
          '<div class="print-actions"><button class="btn btn-outline" type="button" data-print-receipt>' + V.icon('print', 15) + ' ' + esc(V.localized('Print receipt', 'రసీదు ప్రింట్')) + '</button>' +
          '<a class="btn btn-outline" href="#/application">' + esc(V.localized('Application acknowledgment', 'దరఖాస్తు అంగీకార పత్రం')) + '</a>' +
          '<a class="btn btn-outline" href="#/track">' + esc(V.localized('Track status', 'స్థితి ట్రాక్')) + '</a></div>' +
          '<p class="print-hint">' + esc(V.localized('Tip: choose “Save as PDF” in the print dialog to download this receipt.', 'సూచన: ఈ రసీదు డౌన్‌లోడ్ చేయడానికి ప్రింట్ డైలాగ్‌లో “Save as PDF” ఎంచుకోండి.')) + '</p>' +
          '</div></div></section>';
      }
      return pageHead({
        crumb: V.localized('Fee payment', 'ఫీజు చెల్లింపు'),
        title: V.localized('Pay application fee', 'దరఖాస్తు ఫీజు చెల్లించండి'),
        subtitle: V.localized('A single ₹1,000 fee covers application processing and document verification. It is non-refundable.', '₹1,000 ఒకే ఫీజు దరఖాస్తు ప్రాసెసింగ్, పత్రాల ధృవీకరణకు. ఇది తిరిగి చెల్లించబడదు.'),
        actions: '<span class="badge badge-gold">' + esc(app.applicationNo) + '</span>'
      }) + studentNav('payment') +
        '<section class="section" style="padding-top:1.6rem"><div class="container"><div class="pay-card"><div class="panel">' +
        '<div class="panel__head"><div><h2>' + esc(V.localized('Secure payment', 'సురక్షిత చెల్లింపు')) + '</h2><p class="small muted mb-0">' + esc(V.localized('Demo gateway — no real money is charged.', 'డెమో గేట్‌వే — నిజమైన డబ్బు వసూలు కాదు.')) + '</p></div><span class="badge badge-warn">' + esc(V.localized('Unpaid', 'చెల్లించలేదు')) + '</span></div>' +
        '<div class="panel__body">' +
        '<div class="card-preview"><div class="cluster between"><span class="chip-icon"></span><span class="demo-ribbon">' + esc(V.localized('Demo', 'డెమో')) + '</span></div>' +
        '<b>•••• •••• •••• 4242</b><div class="cluster between mt-2"><span>' + esc(app.personal.fullName) + '</span><span>' + V.money(V.FEE_APPLICATION) + '</span></div></div>' +
        '<form id="payForm" class="mt-3" novalidate>' +
        field({ label: V.localized('Name on card', 'కార్డుపై పేరు'), name: 'cardName', value: app.personal.fullName, autocomplete: 'cc-name' }) +
        field({ label: V.localized('Card number', 'కార్డు నంబర్'), name: 'cardNumber', value: '', inputmode: 'numeric', maxlength: 19, autocomplete: 'cc-number', placeholder: '4242 4242 4242 4242', hint: V.localized('Use any 16-digit test number.', 'ఏదైనా 16 అంకెల టెస్ట్ నంబర్ ఉపయోగించండి.') }) +
        '<div class="field-row">' +
        field({ label: V.localized('Expiry (MM/YY)', 'గడువు (MM/YY)'), name: 'expiry', value: '', inputmode: 'numeric', maxlength: 5, autocomplete: 'cc-exp', placeholder: '12/28' }) +
        field({ label: 'CVV', name: 'cvv', value: '', type: 'password', inputmode: 'numeric', maxlength: 4, autocomplete: 'cc-csc', placeholder: '123' }) +
        '</div>' +
        '<button class="btn btn-primary btn-block btn-lg" type="submit" id="payBtn">' + V.icon('lock', 16) + ' ' + esc(V.localized('Pay ', 'చెల్లించండి ')) + V.money(V.FEE_APPLICATION) + '</button>' +
        '<p class="hint center">' + esc(V.localized('Payments are simulated. Do not enter real card details.', 'చెల్లింపులు అనుకరించబడతాయి. నిజమైన కార్డు వివరాలు నమోదు చేయవద్దు.')) + '</p>' +
        '</form></div></div>' +
        '<div class="panel mt-3"><div class="panel__body"><ul class="info-list">' +
        '<li><span>' + esc(V.localized('Fee', 'ఫీజు')) + '</span><b>' + V.money(V.FEE_APPLICATION) + '</b></li>' +
        '<li><span>' + esc(V.localized('Application', 'దరఖాస్తు')) + '</span><b>' + esc(app.applicationNo) + '</b></li>' +
        '<li><span>' + esc(V.localized('Receipt', 'రసీదు')) + '</span><b>' + esc(V.localized('Generated instantly', 'వెంటనే ఉత్పత్తి అవుతుంది')) + '</b></li></ul></div></div>' +
        '</div></div></section>';
    },
    mount() {
      const print = V.$('[data-print]') || V.$('[data-print-receipt]');
      if (print) print.addEventListener('click', function () { window.print(); });
      const form = V.$('#payForm');
      if (!form) return;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const res = V.validate(form, {
          cardName: [V.check.name('Name on card')],
          cardNumber: [V.check.required('Card number'), function (v) { return /^\d{16}$/.test(String(v).replace(/\s/g, '')) ? '' : 'Enter a 16-digit card number'; }],
          expiry: [V.check.required('Expiry date'), function (v) {
            const m = String(v).trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
            if (!m) return 'Use MM/YY format';
            const mm = Number(m[1]), yy = 2000 + Number(m[2]);
            if (mm < 1 || mm > 12) return 'Enter a valid month';
            const now = new Date();
            if (yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) return 'This card has expired';
            return '';
          }],
          cvv: [V.check.required('CVV'), function (v) { return /^\d{3,4}$/.test(String(v)) ? '' : 'Enter a 3 or 4-digit CVV'; }]
        });
        if (!res.ok) { V.scrollToFirstError(form); return; }
        const app = V.store.myApplication(V.store.currentUser().id);
        if (!app) { V.toast('Application not found.', 'error'); return; }
        const btn = V.$('#payBtn');
        if (btn) { btn.disabled = true; btn.innerHTML = '<span class="typing"><span></span><span></span><span></span></span> ' + esc(V.localized('Processing…', 'ప్రాసెస్ అవుతోంది…')); }
        setTimeout(function () {
          const out = V.store.payFee(app.id, { method: 'Card', last4: String(res.data.cardNumber).replace(/\s/g, '').slice(-4) });
          if (!out.ok) {
            V.toast(out.error, 'error', 6000);
            if (btn) { btn.disabled = false; btn.innerHTML = V.icon('lock', 16) + ' ' + esc(V.localized('Pay ', 'చెల్లించండి ')) + V.money(V.FEE_APPLICATION); }
            return;
          }
          V.toast(V.localized('Payment successful. Receipt ', 'చెల్లింపు విజయవంతం. రసీదు ') + out.app.fee.receiptNo, 'success', 5000);
          V.navigate({ keepScroll: true });
        }, 900);
      });
    }
  });

  /* ------------------------------------------------------------------ notifications */
  V.route('/notifications', {
    title: 'Notifications',
    auth: 'student',
    render(ctx) {
      const user = ctx.user;
      const all = V.store.notifications(user.id);
      const unread = all.filter(function (n) { return !n.read; });
      const onlyUnread = ctx.query.filter === 'unread';
      const list = onlyUnread ? unread : all;
      return pageHead({
        crumb: V.localized('Notifications', 'నోటిఫికేషన్లు'),
        title: V.localized('Notifications', 'నోటిఫికేషన్లు'),
        subtitle: V.localized('Status changes, payment receipts and admission announcements, all in one place.', 'స్థితి మార్పులు, చెల్లింపు రసీదులు, ప్రవేశ ప్రకటనలు — అన్నీ ఒకే చోట.'),
        actions: '<button class="btn btn-outline btn-sm" type="button" data-mark-all' + (unread.length ? '' : ' disabled') + '>' + V.icon('check', 15) + ' ' + esc(V.localized('Mark all as read', 'అన్నీ చదివినట్లు గుర్తించండి')) + '</button>'
      }) + studentNav('notifications') +
        '<section class="section" style="padding-top:1.4rem"><div class="container">' +
        '<div class="cluster between mb-2"><div class="cluster">' +
        '<a class="btn btn-sm ' + (onlyUnread ? 'btn-outline' : 'btn-primary') + '" href="#/notifications">' + esc(V.localized('All', 'అన్నీ')) + ' <span class="badge badge-neutral">' + all.length + '</span></a>' +
        '<a class="btn btn-sm ' + (onlyUnread ? 'btn-primary' : 'btn-outline') + '" href="#/notifications?filter=unread">' + esc(V.localized('Unread', 'చదవనివి')) + ' <span class="badge badge-gold">' + unread.length + '</span></a>' +
        '</div><span class="small muted">' + esc(V.localized('Email and SMS notifications are simulated in this demo.', 'ఈ డెమోలో ఈమెయిల్, SMS నోటిఫికేషన్లు అనుకరించబడతాయి.')) + '</span></div>' +
        '<h2 class="sr-only">' + esc(V.localized('Notification list', 'నోటిఫికేషన్ జాబితా')) + '</h2>' +
        '<div class="panel">' + (list.length
          ? '<div class="notif-list">' + list.map(function (n) { return notifItem(n, { actions: true }); }).join('') + '</div>'
          : '<div class="panel__body">' + emptyState('bell', onlyUnread ? V.localized('No unread notifications', 'చదవని నోటిఫికేషన్లు లేవు') : V.localized('No notifications yet', 'ఇంకా నోటిఫికేషన్లు లేవు'),
            V.localized('Application status updates, payment receipts and announcements will appear here.', 'దరఖాస్తు స్థితి అప్‌డేట్లు, చెల్లింపు రసీదులు, ప్రకటనలు ఇక్కడ కనిపిస్తాయి.'),
            onlyUnread ? '<a class="btn btn-outline" href="#/notifications">' + esc(V.localized('View all notifications', 'అన్ని నోటిఫికేషన్లు చూడండి')) + '</a>' : '') + '</div>') +
        '</div></div></section>';
    },
    mount(ctx) {
      const user = ctx.user;
      V.$$('[data-mark-read]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          V.store.markRead(btn.dataset.markRead, user.id);
          V.navigate({ keepScroll: true });
        });
      });
      const all = V.$('[data-mark-all]');
      if (all) all.addEventListener('click', function () {
        V.store.markAllRead(user.id);
        V.toast(V.localized('All notifications marked as read.', 'అన్ని నోటిఫికేషన్లు చదివినట్లు గుర్తించబడ్డాయి.'), 'success');
        V.navigate({ keepScroll: true });
      });
    }
  });

})();
