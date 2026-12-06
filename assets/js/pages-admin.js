/* ==========================================================================
   VVITU Admissions — administration console
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V;
  const esc = V.esc;

  /* ------------------------------------------------------------------ helpers */
  const DOC_KEYS = [
    { key: 'photo', label: 'Passport photograph', te: 'పాస్‌పోర్ట్ ఫోటో' },
    { key: 'signature', label: 'Signature', te: 'సంతకం' },
    { key: 'marksheet10', label: '10th marksheet', te: '10వ మార్క్‌షీట్' },
    { key: 'marksheet12', label: '12th / diploma marksheet', te: '12వ / డిప్లొమా మార్క్‌షీట్' },
    { key: 'idProof', label: 'Government ID proof', te: 'ప్రభుత్వ ID ప్రూఫ్' }
  ];

  const STATUS_FLOW = [
    { value: 'under_review', label: 'Mark under review', te: 'పరిశీలనలో ఉంచండి', variant: 'btn-outline' },
    { value: 'shortlisted', label: 'Shortlist', te: 'షార్ట్‌లిస్ట్ చేయండి', variant: 'btn-outline' },
    { value: 'selected', label: 'Select', te: 'ఎంపిక చేయండి', variant: 'btn-success' },
    { value: 'rejected', label: 'Reject', te: 'తిరస్కరించండి', variant: 'btn-danger' }
  ];

  const appState = { q: '', status: 'all', course: 'all', page: 1, size: 10 };

  function fileSize(bytes) {
    const n = Number(bytes || 0);
    if (!n) return '';
    return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  }

  function courseById(id) { return id ? V.store.course(id) : null; }

  function prefText(id) {
    const c = courseById(id);
    return c ? c.short + ' — ' + c.name : '—';
  }

  function docsVerified(app) {
    if (!app || !app.documents) return 0;
    return DOC_KEYS.filter(function (d) { return app.documents[d.key] && app.documents[d.key].verified; }).length;
  }

  function todayISO() { return new Date().toISOString().slice(0, 10); }

  function adminShell(opts) {
    const user = V.store.currentUser() || {};
    const stats = V.store.stats();
    const pending = stats.byStatus.submitted + stats.byStatus.under_review;
    const active = opts.active;
    const items = [
      ['dashboard', 'Overview', 'అవలోకనం', 'home'],
      ['applications', 'Applications', 'దరఖాస్తులు', 'file'],
      ['courses', 'Programmes & seats', 'కోర్సులు & సీట్లు', 'cap'],
      ['announcements', 'Announcements', 'ప్రకటనలు', 'bell']
    ];
    const navLink = function (i) {
      const on = active === i[0];
      return '<a href="' + (i[0] === 'dashboard' ? '#/admin' : '#/admin/' + i[0]) + '" class="' + (on ? 'is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' +
        V.icon(i[3], 17) + '<span>' + esc(V.localized(i[1], i[2])) + '</span>' +
        (i[0] === 'applications' && pending ? '<span class="badge">' + pending + '</span>' : '') + '</a>';
    };
    const theme = V.getTheme() === 'dark';
    return '<div class="admin-shell">' +
      '<aside class="admin-side">' +
      '<a class="admin-brand" href="#/admin">' + V.crest(36) +
      '<div><div class="brand__name">VVITU</div><div class="brand__sub">' + esc(V.localized('Admissions console', 'అడ్మిషన్ కన్సోల్')) + '</div></div></a>' +
      '<nav class="admin-nav" aria-label="' + esc(V.localized('Administration', 'నిర్వహణ')) + '">' +
      '<span class="admin-nav__label">' + esc(V.localized('Overview', 'అవలోకనం')) + '</span>' +
      navLink(items[0]) + navLink(items[1]) +
      '<span class="admin-nav__label">' + esc(V.localized('Manage', 'నిర్వహణ')) + '</span>' +
      navLink(items[2]) + navLink(items[3]) +
      '</nav>' +
      '<div class="admin-side__foot">' +
      '<a href="#/home" aria-label="' + esc(V.localized('View public site', 'పబ్లిక్ సైట్ చూడండి')) + '">' + V.icon('external', 15) + '<span>' + esc(V.localized('View public site', 'పబ్లిక్ సైట్ చూడండి')) + '</span></a>' +
      '<a href="#/admin/applications" aria-label="' + esc(V.localized('Review queue', 'సమీక్ష క్యూ')) + '">' + V.icon('clipboard', 15) + '<span>' + esc(V.localized('Review queue', 'సమీక్ష క్యూ')) + '</span></a>' +
      '</div></aside>' +
      '<div class="admin-main">' +
      '<header class="admin-top">' +
      '<div><h1>' + esc(opts.title) + '</h1><div class="sub">' + esc(opts.sub || '') + '</div></div>' +
      '<div class="admin-top__right">' +
      '<button class="icon-btn" type="button" data-theme-toggle aria-label="' + esc(V.localized('Toggle dark mode', 'డార్క్ మోడ్ మార్చండి')) + '" title="' + esc(V.localized('Toggle theme', 'థీమ్ మార్చండి')) + '">' + V.icon(theme ? 'sun' : 'moon', 17) + '</button>' +
      '<button class="icon-btn" type="button" data-lang-toggle aria-label="' + esc(V.localized('Switch language', 'భాష మార్చండి')) + '" title="' + esc(V.localized('English / Telugu', 'ఇంగ్లీష్ / తెలుగు')) + '">' + V.icon('globe', 17) + '</button>' +
      '<span class="admin-user"><span class="avatar" aria-hidden="true">' + esc(V.initials(user.name)) + '</span>' +
      '<span class="admin-user__meta"><b>' + esc(user.name || 'Administrator') + '</b><span>' + esc(user.email || '') + '</span></span></span>' +
      '<button class="icon-btn" type="button" data-logout aria-label="' + esc(V.localized('Sign out', 'సైన్ అవుట్')) + '" title="' + esc(V.localized('Sign out', 'సైన్ అవుట్')) + '">' + V.icon('logout', 17) + '</button>' +
      '</div></header>' +
      '<div class="admin-content">' + opts.body + '</div>' +
      '</div></div>';
  }

  function statCard(icon, value, label, note, tone) {
    return '<div class="admin-stat"><span class="icon-badge' + (tone ? ' ' + tone : '') + '">' + V.icon(icon, 20) + '</span>' +
      '<div><b>' + value + '</b><span>' + esc(label) + '</span>' + (note ? '<small class="admin-stat__note">' + note + '</small>' : '') + '</div></div>';
  }

  function pct(filled, seats) {
    if (!seats) return 0;
    return Math.min(100, Math.round((Number(filled || 0) / Number(seats)) * 100));
  }

  function feeBadge(app) {
    return app.fee && app.fee.status === 'paid'
      ? '<span class="badge badge-success">' + esc(V.localized('Paid', 'చెల్లించారు')) + '</span>'
      : '<span class="badge badge-neutral">' + esc(V.localized('Unpaid', 'చెల్లించలేదు')) + '</span>';
  }

  function eligibilityFlag(app) {
    const c = courseById(app.preferences && app.preferences[0]);
    if (!c) return '';
    const r = V.checkEligibility(c, app);
    if (r.ok) return '';
    return '<span class="flag-warn" role="img" title="' + esc(r.issues.join(' ')) + '" aria-label="' + esc(V.localized('Eligibility warning', 'అర్హత హెచ్చరిక')) + '">' + V.icon('alert', 14) + '</span>';
  }

  /* ------------------------------------------------------------------ review modal */
  function docsMarkup(app) {
    const docs = app.documents || {};
    return '<div class="doc-grid">' + DOC_KEYS.map(function (d) {
      const doc = docs[d.key];
      const thumb = doc && doc.dataUrl && /^image\//.test(doc.type || '')
        ? '<img src="' + doc.dataUrl + '" alt="">'
        : '<span class="doc-icon">' + V.icon('file', 18) + '</span>';
      return '<div class="review-drawer-doc">' + thumb +
        '<div class="doc-info"><b>' + esc(V.localized(d.label, d.te)) + '</b>' +
        '<span>' + (doc ? esc(doc.name) + ' · ' + fileSize(doc.size) : esc(V.localized('Not uploaded', 'అప్‌లోడ్ చేయలేదు'))) + '</span></div>' +
        (doc
          ? '<button class="btn btn-sm ' + (doc.verified ? 'btn-success' : 'btn-outline') + '" type="button" data-verify="' + esc(d.key) + '">' +
            (doc.verified ? esc(V.localized('Verified', 'ధృవీకరించారు')) : esc(V.localized('Verify', 'ధృవీకరించండి'))) + '</button>'
          : '<span class="badge badge-danger">' + esc(V.localized('Missing', 'లేదు')) + '</span>') +
        '</div>';
    }).join('') + '</div>';
  }

  function reviewMarkup(app) {
    const p = app.personal || {}, pa = app.parents || {}, ac = app.academics || {}, ad = app.address || {};
    const prefs = app.preferences || [];
    const prefRows = prefs.map(function (id, i) {
      const c = courseById(id);
      const check = c ? V.checkEligibility(c, app) : { ok: true, issues: [] };
      return '<li><span>' + esc(V.localized('Preference ', 'ఎంపిక ') + (i + 1)) + '</span><b>' + esc(c ? c.short + ' — ' + c.name : '—') +
        ' ' + (c && !check.ok ? '<span class="flag-warn" title="' + esc(check.issues.join(' ')) + '">' + V.icon('alert', 13) + '</span>' : '') + '</b></li>';
    }).join('');
    function list(title, rows) {
      return '<div class="review-block"><div class="review-block__head"><h3>' + esc(title) + '</h3></div>' +
        '<ul class="info-list">' + rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><b>' + (r[1] || '—') + '</b></li>'; }).join('') + '</ul></div>';
    }
    return '<div class="review-top">' +
      '<div><strong style="font-size:1.05rem">' + esc(p.fullName || 'Applicant') + '</strong>' +
      '<div class="small muted">' + esc(app.applicationNo || 'Draft') + ' · ' + esc(p.email || '') + ' · ' + esc(p.phone || '') + '</div></div>' +
      '<div class="cluster">' + V.statusBadge(app.status) + feeBadge(app) + '</div></div>' +
      '<div class="review-cols">' +
      list(V.localized('Personal', 'వ్యక్తిగతం'), [
        [V.localized('Date of birth', 'పుట్టిన తేదీ'), esc(V.fmtDate(p.dob))],
        [V.localized('Gender / category', 'లింగం / వర్గం'), esc([p.gender, p.category].filter(Boolean).join(' · '))],
        [V.localized('Father / mother', 'తండ్రి / తల్లి'), esc([pa.fatherName, pa.motherName].filter(Boolean).join(' · '))],
        [V.localized('Annual income', 'వార్షిక ఆదాయం'), pa.annualIncome ? V.money(pa.annualIncome) : '—']
      ]) +
      list(V.localized('Academics', 'విద్యార్హతలు'), [
        [V.localized('10th', '10వ'), esc((ac.tenth && ac.tenth.percentage ? ac.tenth.percentage + '%' : '') + (ac.tenth && ac.tenth.year ? ' · ' + ac.tenth.year : ''))],
        [V.localized('12th / diploma', '12వ / డిప్లొమా'), esc((ac.twelfth && ac.twelfth.percentage ? ac.twelfth.percentage + '%' : '') + (ac.twelfth && ac.twelfth.stream ? ' · ' + ac.twelfth.stream : ''))],
        [V.localized('Entrance', 'ప్రవేశ పరీక్ష'), esc((ac.entrance && ac.entrance.exam) || '—')],
        [V.localized('Rank / score', 'ర్యాంక్ / స్కోరు'), esc((ac.entrance && (ac.entrance.rank || ac.entrance.score)) || '—')]
      ]) +
      list(V.localized('Contact & address', 'సంప్రదింపు & చిరునామా'), [
        [V.localized('Address', 'చిరునామా'), esc([ad.line1, ad.line2, ad.city, ad.district].filter(Boolean).join(', '))],
        [V.localized('State / PIN', 'రస్ట్రం / పిన్'), esc([ad.state, ad.pincode].filter(Boolean).join(' · '))],
        [V.localized('Submitted', 'సమర్పించినది'), V.fmtDateTime(app.submittedAt)],
        [V.localized('Fee', 'ఫీజు'), app.fee && app.fee.status === 'paid' ? V.money(app.fee.amount) + ' · ' + esc(app.fee.receiptNo || '') : esc(V.localized('Pending', 'పెండింగ్'))]
      ]) +
      '</div>' +
      '<div class="review-block"><div class="review-block__head"><h3>' + esc(V.localized('Programme preferences', 'కోర్సు ఎంపికలు')) + '</h3></div>' +
      '<ul class="info-list">' + prefRows + '</ul></div>' +
      '<div class="review-block"><div class="review-block__head"><h3>' + esc(V.localized('Documents', 'పత్రాలు')) + '</h3>' +
      '<span class="small muted" id="docVerifyCount">' + docsVerified(app) + ' / 5 ' + esc(V.localized('verified', 'ధృవీకరించబడ్డాయి')) + '</span></div>' + docsMarkup(app) + '</div>' +
      '<div class="field"><label for="adminNote">' + esc(V.localized('Note to applicant (optional)', 'దరఖాస్తుదారుకు నోట్ (ఐచ్ఛికం)')) + '</label>' +
      '<textarea class="textarea" id="adminNote" rows="3" placeholder="' + esc(V.localized('Visible in the applicant’s tracking timeline and notification email.', 'దరఖాస్తుదారు ట్రాకింగ్ టైమ్‌లైన్, నోటిఫికేషన్ ఈమెయిల్‌లో కనిపిస్తుంది.')) + '">' + esc(app.adminNote || '') + '</textarea></div>';
  }

  function applyStatus(appId, status, root) {
    const noteEl = root ? root.querySelector('#adminNote') : null;
    const note = noteEl ? noteEl.value.trim() : '';
    const out = V.store.setStatus(appId, status, note, 'admin');
    if (!out.ok) { V.toast(out.error, 'error', 6000); return false; }
    V.toast(V.localized('Status updated to ', 'స్థితి మార్చబడింది: ') + V.statusLabel(status) + '. ' + V.localized('Email and SMS sent.', 'ఈమెయిల్, SMS పంపబడ్డాయి.'), 'success');
    setTimeout(function () { V.navigate({ keepScroll: true }); }, 60);
    return undefined;
  }

  function openReview(appId) {
    const app = V.store.application(appId);
    if (!app) { V.toast(V.localized('Application not found.', 'దరఖాస్తు కనబడలేదు.'), 'error'); return; }
    const body = document.createElement('div');
    body.innerHTML = reviewMarkup(app);
    body.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-verify]');
      if (!btn) return;
      const key = btn.dataset.verify;
      const doc = (app.documents || {})[key];
      if (!doc) return;
      const next = !doc.verified;
      V.store.verifyDocument(app.id, key, next, 'admin');
      doc.verified = next;
      btn.className = 'btn btn-sm ' + (next ? 'btn-success' : 'btn-outline');
      btn.textContent = next ? V.localized('Verified', 'ధృవీకరించారు') : V.localized('Verify', 'ధృవీకరించండి');
      const counter = body.querySelector('#docVerifyCount');
      if (counter) counter.textContent = docsVerified(app) + ' / 5 ' + V.localized('verified', 'ధృవీకరించబడ్డాయి');
      V.toast(next ? V.localized('Document verified.', 'పత్రం ధృవీకరించబడింది.') : V.localized('Verification removed.', 'ధృవీకరణ తీసివేయబడింది.'), next ? 'success' : 'info');
    });
    const actions = STATUS_FLOW.map(function (s) {
      return {
        label: V.localized(s.label, s.te),
        variant: s.variant,
        action: function (root) {
          if (app.status === s.value) { V.toast(V.localized('This application already has that status.', 'ఈ దరఖాస్తు ఇప్పటికే ఆ స్థితిలో ఉంది.'), 'info'); return false; }
          return applyStatus(app.id, s.value, root);
        }
      };
    });
    actions.push({ label: V.localized('Close', 'మూసివేయండి') });
    V.modal({ title: app.applicationNo ? V.localized('Review application ', 'దరఖాస్తు సమీక్ష ') + app.applicationNo : V.localized('Review draft application', 'డ్రాఫ్ట్ దరఖాస్తు సమీక్ష'), size: 'wide', body: body, actions: actions });
  }

  /* ------------------------------------------------------------------ exports */
  function exportRows(list) {
    return list.map(function (a) {
      const p = a.personal || {}, pa = a.parents || {}, ac = a.academics || {};
      const prefs = (a.preferences || []).map(function (id) { const c = courseById(id); return c ? c.short : ''; }).filter(Boolean);
      return {
        'Application ID': a.applicationNo || '',
        'Applicant name': p.fullName || '',
        'Email': p.email || '',
        'Mobile': p.phone || '',
        'Gender': p.gender || '',
        'Category': p.category || '',
        '10th %': (ac.tenth && ac.tenth.percentage) || '',
        '12th %': (ac.twelfth && ac.twelfth.percentage) || '',
        'Entrance exam': (ac.entrance && ac.entrance.exam) || '',
        'Rank': (ac.entrance && ac.entrance.rank) || '',
        'Preference 1': prefs[0] || '',
        'Preference 2': prefs[1] || '',
        'Preference 3': prefs[2] || '',
        'Status': V.statusLabel(a.status),
        'Submitted on': a.submittedAt ? V.fmtDateTime(a.submittedAt) : '',
        'Application fee': a.fee && a.fee.status === 'paid' ? V.money(a.fee.amount) : 'Pending',
        'Receipt no': (a.fee && a.fee.receiptNo) || '',
        'Documents verified': docsVerified(a) + ' / 5'
      };
    });
  }

  function csvCell(v) {
    return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  }

  function exportCsv(list) {
    const rows = exportRows(list);
    if (!rows.length) { V.toast(V.localized('No applications to export.', 'ఎగుమతి చేయడానికి దరఖాస్తులు లేవు.'), 'info'); return; }
    const headers = Object.keys(rows[0]);
    const csv = [headers.map(csvCell).join(',')].concat(rows.map(function (r) { return headers.map(function (h) { return csvCell(r[h]); }).join(','); })).join('\r\n');
    V.download('vvitu-applications-' + todayISO() + '.csv', '\ufeff' + csv, 'text/csv;charset=utf-8');
    V.toast(V.localized('CSV exported (' + rows.length + ' applications).', rows.length + ' దరఖాస్తులు CSV ఎగుమతి అయ్యాయి.'), 'success');
  }

  function exportExcel(list) {
    const rows = exportRows(list);
    if (!rows.length) { V.toast(V.localized('No applications to export.', 'ఎగుమతి చేయడానికి దరఖాస్తులు లేవు.'), 'info'); return; }
    const headers = Object.keys(rows[0]);
    const html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table border="1"><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + headers.map(function (h) { return '<td>' + esc(r[h]) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></body></html>';
    V.download('vvitu-applications-' + todayISO() + '.xls', html, 'application/vnd.ms-excel');
    V.toast(V.localized('Excel file exported (' + rows.length + ' applications).', rows.length + ' దరఖాస్తులు Excel ఎగుమతి అయ్యాయి.'), 'success');
  }

  /* ------------------------------------------------------------------ dashboard */
  V.route('/admin', {
    title: 'Admin overview',
    auth: 'admin',
    layout: 'admin',
    render() {
      const s = V.store.stats();
      const all = V.store.applications({});
      const recent = all.slice(0, 6);
      const queue = all.filter(function (a) { return a.status === 'submitted' || a.status === 'under_review'; }).slice(0, 5);
      const enquiries = V.store.enquiries().slice(0, 4);
      const seatRows = s.perCourse.map(function (c) {
        return '<div class="bar-row"><span class="bar-row__label" title="' + esc(c.name) + '">' + esc(c.short) + '</span>' +
          '<div class="bar" role="img" aria-label="' + esc(c.filled + ' of ' + c.seats + ' seats filled') + '"><span style="width:' + pct(c.filled, c.seats) + '%"></span></div>' +
          '<b>' + c.filled + '/' + c.seats + '</b></div>';
      }).join('');

      const body =
        '<div class="admin-head"><div><h2>' + esc(V.localized('Admissions overview', 'అడ్మిషన్ అవలోకనం')) + '</h2>' +
        '<p>' + esc(V.localized('Cycle 2027–28 · live data from this browser', 'సైకిల్ 2027–28 · ఈ బ్రౌజర్ నుంచి ప్రత్యక్ష డేటా')) + ' · ' + V.fmtDateTime(new Date().toISOString()) + '</p></div>' +
        '<div class="admin-head__actions">' +
        '<button class="btn btn-outline btn-sm" type="button" data-export="csv">' + V.icon('download', 15) + ' CSV</button>' +
        '<button class="btn btn-outline btn-sm" type="button" data-export="xls">' + V.icon('download', 15) + ' Excel</button>' +
        '<a class="btn btn-primary btn-sm" href="#/admin/applications">' + V.icon('clipboard', 15) + ' ' + esc(V.localized('Review queue', 'సమీక్ష క్యూ')) + '</a>' +
        '</div></div>' +
        '<div class="admin-stats">' +
        statCard('file', s.total, V.localized('Applications', 'దరఖాస్తులు'), s.drafts + ' ' + esc(V.localized('drafts in progress', 'డ్రాఫ్ట్‌లు పురోగతిలో'))) +
        statCard('clock', s.pending, V.localized('Awaiting action', 'చర్య పెండింగ్'), s.byStatus.submitted + ' ' + esc(V.localized('new', 'కొత్తవి'))) +
        statCard('checkCircle', s.byStatus.selected, V.localized('Selected', 'ఎంపికయ్యారు'), s.filled + ' / ' + s.totalSeats + ' ' + esc(V.localized('seats filled', 'సీట్లు నిండాయి')), 'icon-badge-gold') +
        statCard('creditCard', V.shortMoney(s.revenue), V.localized('Fees collected', 'వసూలైన ఫీజులు'), s.paid + ' ' + esc(V.localized('paid applications', 'చెల్లించిన దరఖాస్తులు'))) +
        '</div>' +
        '<div class="admin-grid">' +
        '<div>' +
        '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Seat utilisation by programme', 'కోర్సుల వారీగా సీట్ల వినియోగం')) + '</h2>' +
        '<a class="small" href="#/admin/courses">' + esc(V.localized('Manage seats', 'సీట్లు నిర్వహించండి')) + '</a></div>' +
        '<div class="panel__body">' + seatRows + '</div></div>' +
        '<div class="panel mt-3"><div class="panel__head"><h2>' + esc(V.localized('Recent applications', 'ఇటీవలి దరఖాస్తులు')) + '</h2>' +
        '<a class="small" href="#/admin/applications">' + esc(V.localized('View all', 'అన్నీ చూడండి')) + '</a></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>' + esc(V.localized('Applicant', 'దరఖాస్తుదారు')) + '</th><th>' + esc(V.localized('Programme', 'కోర్సు')) + '</th><th>' + esc(V.localized('Submitted', 'సమర్పించినది')) + '</th><th>' + esc(V.localized('Status', 'స్థితి')) + '</th><th><span class="sr-only">' + esc(V.localized('Actions', 'చర్యలు')) + '</span></th></tr></thead><tbody>' +
        (recent.length ? recent.map(function (a) {
          const c = courseById((a.preferences || [])[0]);
          return '<tr><td><b>' + esc(a.personal.fullName) + '</b><div class="small muted">' + esc(a.applicationNo || '—') + '</div></td>' +
            '<td>' + esc(c ? c.short : '—') + '</td>' +
            '<td class="num">' + V.fmtDate(a.submittedAt) + '</td>' +
            '<td>' + V.statusBadge(a.status) + '</td>' +
            '<td><button class="icon-btn" type="button" data-review="' + esc(a.id) + '" aria-label="' + esc(V.localized('Review', 'సమీక్షించండి')) + '" title="' + esc(V.localized('Review', 'సమీక్షించండి')) + '">' + V.icon('eye', 15) + '</button></td></tr>';
        }).join('') : '<tr><td colspan="5" class="muted">' + esc(V.localized('No applications yet.', 'ఇంకా దరఖాస్తులు లేవు.')) + '</td></tr>') +
        '</tbody></table></div></div>' +
        '</div>' +
        '<div>' +
        '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Review queue', 'సమీక్ష క్యూ')) + '</h2>' +
        '<span class="badge badge-warn">' + s.pending + '</span></div>' +
        (queue.length ? '<div class="queue-list">' + queue.map(function (a) {
          const c = courseById((a.preferences || [])[0]);
          return '<button class="queue-item" type="button" data-review="' + esc(a.id) + '">' +
            '<span class="avatar" aria-hidden="true">' + esc(V.initials(a.personal.fullName)) + '</span>' +
            '<span class="queue-item__body"><b>' + esc(a.personal.fullName) + '</b>' +
            '<span>' + esc(c ? c.short : '—') + ' · ' + V.fmtDate(a.submittedAt) + '</span></span>' +
            V.statusBadge(a.status) + '</button>';
        }).join('') + '</div>'
          : '<div class="panel__body"><p class="muted mb-0">' + esc(V.localized('The review queue is empty. New submissions appear here.', 'సమీక్ష క్యూ ఖాళీగా ఉంది. కొత్త దరఖాస్తులు ఇక్కడ కనిపిస్తాయి.')) + '</p></div>') +
        '</div>' +
        '<div class="panel mt-3"><div class="panel__head"><h2>' + esc(V.localized('Admissions snapshot', 'అడ్మిషన్ సారాంశం')) + '</h2></div>' +
        '<div class="panel__body"><ul class="info-list">' +
        '<li><span>' + esc(V.localized('Registered students', 'నమోదైన విద్యార్థులు')) + '</span><b>' + s.students + '</b></li>' +
        '<li><span>' + esc(V.localized('Shortlisted', 'షార్ట్‌లిస్ట్')) + '</span><b>' + s.byStatus.shortlisted + '</b></li>' +
        '<li><span>' + esc(V.localized('Rejected', 'తిరస్కరించబడినవి')) + '</span><b>' + s.byStatus.rejected + '</b></li>' +
        '<li><span>' + esc(V.localized('Seats remaining', 'మిగిలిన సీట్లు')) + '</span><b>' + Math.max(0, s.totalSeats - s.filled) + '</b></li>' +
        '<li><span>' + esc(V.localized('Enquiries', 'విచారణలు')) + '</span><b>' + s.enquiries + '</b></li>' +
        '</ul></div></div>' +
        '<div class="panel mt-3"><div class="panel__head"><h2>' + esc(V.localized('Recent enquiries', 'ఇటీవలి విచారణలు')) + '</h2></div>' +
        (enquiries.length ? '<div class="queue-list">' + enquiries.map(function (e) {
          return '<div class="queue-item queue-item--static"><span class="queue-item__body"><b>' + esc(e.name || 'Enquiry') + '</b>' +
            '<span>' + esc(e.subject || e.email || '') + '</span></span><time class="small muted">' + V.fmtDate(e.createdAt) + '</time></div>';
        }).join('') + '</div>'
          : '<div class="panel__body"><p class="muted mb-0">' + esc(V.localized('No enquiries yet.', 'ఇంకా విచారణలు లేవు.')) + '</p></div>') +
        '</div>' +
        '</div></div>';

      return adminShell({ active: 'dashboard', title: V.localized('Overview', 'అవలోకనం'), sub: V.localized('Admissions 2027–28', 'ప్రవేశాలు 2027–28'), body: body });
    },
    mount() {
      const body = V.$('#app');
      body.querySelectorAll('[data-review]').forEach(function (b) {
        b.addEventListener('click', function () { openReview(b.dataset.review); });
      });
      body.querySelectorAll('[data-export]').forEach(function (b) {
        b.addEventListener('click', function () {
          const list = V.store.applications({});
          if (b.dataset.export === 'xls') exportExcel(list); else exportCsv(list);
        });
      });
    }
  });

  /* ------------------------------------------------------------------ applications */
  function filteredApps() {
    return V.store.applications({ q: appState.q, status: appState.status, course: appState.course });
  }

  function appTableHtml() {
    const list = filteredApps();
    const pages = Math.max(1, Math.ceil(list.length / appState.size));
    if (appState.page > pages) appState.page = pages;
    const start = (appState.page - 1) * appState.size;
    const slice = list.slice(start, start + appState.size);
    const rows = slice.map(function (a) {
      const c = courseById((a.preferences || [])[0]);
      const ac = a.academics || {};
      return '<tr>' +
        '<td><div class="cluster" style="gap:.55rem"><span class="avatar avatar-sm" aria-hidden="true">' + esc(V.initials(a.personal.fullName)) + '</span>' +
        '<div><b>' + esc(a.personal.fullName) + '</b>' + eligibilityFlag(a) + '<div class="small muted">' + esc(a.personal.email) + '</div></div></div></td>' +
        '<td class="num"><b>' + esc(a.applicationNo || '—') + '</b><div class="small muted">' + esc(a.personal.phone || '') + '</div></td>' +
        '<td><b>' + esc(c ? c.short : '—') + '</b><div class="small muted">' + esc(c ? c.name : '') + '</div></td>' +
        '<td class="num"><b>' + ((ac.twelfth && ac.twelfth.percentage) ? esc(ac.twelfth.percentage) + '%' : '—') + '</b>' +
        '<div class="small muted">10th ' + ((ac.tenth && ac.tenth.percentage) ? esc(ac.tenth.percentage) + '%' : '—') + '</div></td>' +
        '<td class="num">' + V.fmtDate(a.submittedAt) + '</td>' +
        '<td>' + feeBadge(a) + '</td>' +
        '<td>' + V.statusBadge(a.status) + '</td>' +
        '<td><div class="table-actions"><button class="icon-btn" type="button" data-review="' + esc(a.id) + '" aria-label="' + esc(V.localized('Review application', 'దరఖాస్తు సమీక్షించండి')) + '" title="' + esc(V.localized('Review', 'సమీక్షించండి')) + '">' + V.icon('eye', 15) + '</button></div></td>' +
        '</tr>';
    }).join('');
    const empty = '<tr><td colspan="8"><div class="empty-state" style="padding:2rem 1rem">' + V.icon('search', 30) +
      '<h3>' + esc(V.localized('No matching applications', 'సరిపోయే దరఖాస్తులు లేవు')) + '</h3>' +
      '<p>' + esc(V.localized('Try a different search or clear the filters.', 'వేరే శోధన ప్రయత్నించండి లేదా ఫిల్టర్లు తొలగించండి.')) + '</p></div></td></tr>';
    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      '<th>' + esc(V.localized('Applicant', 'దరఖాస్తుదారు')) + '</th>' +
      '<th>' + esc(V.localized('Application ID', 'దరఖాస్తు ID')) + '</th>' +
      '<th>' + esc(V.localized('Programme', 'కోర్సు')) + '</th>' +
      '<th>' + esc(V.localized('Aggregate', 'మొత్తం మార్కులు')) + '</th>' +
      '<th>' + esc(V.localized('Submitted', 'సమర్పించినది')) + '</th>' +
      '<th>' + esc(V.localized('Fee', 'ఫీజు')) + '</th>' +
      '<th>' + esc(V.localized('Status', 'స్థితి')) + '</th><th><span class="sr-only">' + esc(V.localized('Actions', 'చర్యలు')) + '</span></th></tr></thead><tbody>' +
      (slice.length ? rows : empty) + '</tbody></table></div>' +
      '<div class="pager"><span>' + esc(V.localized('Showing ', 'చూపిస్తోంది ')) + (list.length ? (start + 1) : 0) + '–' + Math.min(start + appState.size, list.length) + ' ' + esc(V.localized('of', 'లో')) + ' ' + list.length + '</span>' +
      '<button class="btn btn-outline" type="button" data-page="prev" aria-label="' + esc(V.localized('Previous page', 'మునుపటి పేజీ')) + '"' + (appState.page <= 1 ? ' disabled' : '') + '>' + V.icon('chevronLeft', 14) + '</button>' +
      '<span>' + appState.page + ' / ' + pages + '</span>' +
      '<button class="btn btn-outline" type="button" data-page="next" aria-label="' + esc(V.localized('Next page', 'తర్వాతి పేజీ')) + '"' + (appState.page >= pages ? ' disabled' : '') + '>' + V.icon('chevronRight', 14) + '</button></div>';
  }

  V.route('/admin/applications', {
    title: 'Applications',
    auth: 'admin',
    layout: 'admin',
    render() {
      const courses = V.store.courses();
      const group = function (level, label) {
        const list = courses.filter(function (c) { return c.level === level; });
        if (!list.length) return '';
        return '<optgroup label="' + esc(label) + '">' + list.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (appState.course === c.id ? ' selected' : '') + '>' + esc(c.short + ' — ' + c.name) + '</option>';
        }).join('') + '</optgroup>';
      };
      const body =
        '<div class="admin-head"><div><h2>' + esc(V.localized('Applications', 'దరఖాస్తులు')) + '</h2>' +
        '<p>' + esc(V.localized('Search, review, verify documents and update admission decisions.', 'వెతకండి, సమీక్షించండి, పత్రాలు ధృవీకరించండి, ప్రవేశ నిర్ణయాలు అప్‌డేట్ చేయండి.')) + '</p></div>' +
        '<div class="admin-head__actions">' +
        '<button class="btn btn-outline btn-sm" type="button" data-export="csv">' + V.icon('download', 15) + ' CSV</button>' +
        '<button class="btn btn-outline btn-sm" type="button" data-export="xls">' + V.icon('download', 15) + ' Excel</button>' +
        '</div></div>' +
        '<div class="panel"><div class="table-toolbar">' +
        '<div class="input-with-icon grow">' + V.icon('search', 16) +
        '<input class="input" id="appSearch" type="search" value="' + esc(appState.q) + '" placeholder="' + esc(V.localized('Search name, email, phone or application ID', 'పేరు, ఈమెయిల్, ఫోన్ లేదా దరఖాస్తు ID వెతకండి')) + '" aria-label="' + esc(V.localized('Search applications', 'దరఖాస్తులు వెతకండి')) + '"></div>' +
        '<select class="select" id="appStatus" aria-label="' + esc(V.localized('Filter by status', 'స్థితి ద్వారా ఫిల్టర్')) + '">' +
        '<option value="all">' + esc(V.localized('All statuses', 'అన్ని స్థితులు')) + '</option>' +
        ['submitted', 'under_review', 'shortlisted', 'selected', 'rejected'].map(function (s) {
          return '<option value="' + s + '"' + (appState.status === s ? ' selected' : '') + '>' + esc(V.statusLabel(s)) + '</option>';
        }).join('') + '</select>' +
        '<select class="select" id="appCourse" aria-label="' + esc(V.localized('Filter by programme', 'కోర్సు ద్వారా ఫిల్టర్')) + '">' +
        '<option value="all">' + esc(V.localized('All programmes', 'అన్ని కోర్సులు')) + '</option>' +
        group('UG', V.localized('Undergraduate', 'అండర్‌గ్రాడ్యుయేట్')) + group('PG', V.localized('Postgraduate', 'పోస్ట్‌గ్రాడ్యుయేట్')) + '</select>' +
        '<span class="small muted" id="appCount"></span>' +
        '</div><div id="appTable">' + appTableHtml() + '</div></div>';

      return adminShell({ active: 'applications', title: V.localized('Applications', 'దరఖాస్తులు'), sub: V.localized('Review and decide on submitted applications', 'సమర్పించిన దరఖాస్తులను సమీక్షించి నిర్ణయించండి'), body: body });
    },
    mount() {
      const wrap = V.$('#appTable');
      if (!wrap) return;
      function refresh() {
        wrap.innerHTML = appTableHtml();
        const count = V.$('#appCount');
        if (count) count.textContent = filteredApps().length + ' ' + V.localized('applications', 'దరఖాస్తులు');
      }
      const search = V.$('#appSearch');
      if (search) {
        search.addEventListener('input', function () { appState.q = search.value; appState.page = 1; refresh(); });
      }
      const status = V.$('#appStatus');
      if (status) status.addEventListener('change', function () { appState.status = status.value; appState.page = 1; refresh(); });
      const course = V.$('#appCourse');
      if (course) course.addEventListener('change', function () { appState.course = course.value; appState.page = 1; refresh(); });
      wrap.addEventListener('click', function (e) {
        const review = e.target.closest('[data-review]');
        if (review) { openReview(review.dataset.review); return; }
        const page = e.target.closest('[data-page]');
        if (page) {
          appState.page += page.dataset.page === 'next' ? 1 : -1;
          refresh();
        }
      });
      V.$$('[data-export]').forEach(function (b) {
        b.addEventListener('click', function () {
          const list = filteredApps();
          if (b.dataset.export === 'xls') exportExcel(list); else exportCsv(list);
        });
      });
      refresh();
    }
  });

  /* ------------------------------------------------------------------ courses */
  function openCourseForm(course) {
    const isNew = !course;
    const c = course || {
      name: '', short: '', code: '', dept: 'Computer Science', level: 'UG',
      duration: '4 years · 8 semesters', fee: 120000, seats: 60, entrance: 'EAPCET / JEE Main',
      eligibility: { min10: 50, min12: 50, stream: 'MPC', minRank: 0, note: '' }, overview: ''
    };
    const el = c.eligibility || {};
    const depts = Array.from(new Set(V.store.courses().map(function (x) { return x.dept; })));
    const body = document.createElement('div');
    body.innerHTML = '<form id="courseForm" novalidate>' +
      '<div class="field-row">' +
      '<div class="field"><label for="cName">' + esc(V.localized('Programme name', 'కోర్సు పేరు')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cName" name="name" value="' + esc(c.name) + '" placeholder="B.Tech Computer Science & Engineering"></div>' +
      '<div class="field"><label for="cShort">' + esc(V.localized('Short name', 'చిన్న పేరు')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cShort" name="short" value="' + esc(c.short) + '" maxlength="18" placeholder="CSE"></div></div>' +
      '<div class="field-row--3">' +
      '<div class="field"><label for="cCode">' + esc(V.localized('Programme code', 'కోర్సు కోడ్')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cCode" name="code" value="' + esc(c.code) + '" placeholder="BT-CSE"></div>' +
      '<div class="field"><label for="cLevel">' + esc(V.localized('Level', 'స్థాయి')) + ' <span class="req">*</span></label>' +
      '<select class="select" id="cLevel" name="level"><option value="UG"' + (c.level === 'UG' ? ' selected' : '') + '>UG</option><option value="PG"' + (c.level === 'PG' ? ' selected' : '') + '>PG</option></select></div>' +
      '<div class="field"><label for="cDept">' + esc(V.localized('Department', 'విభాగం')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cDept" name="dept" list="deptList" value="' + esc(c.dept) + '">' +
      '<datalist id="deptList">' + depts.map(function (d) { return '<option value="' + esc(d) + '">'; }).join('') + '</datalist></div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="cDuration">' + esc(V.localized('Duration', 'వ్యవధి')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cDuration" name="duration" value="' + esc(c.duration) + '" placeholder="4 years · 8 semesters"></div>' +
      '<div class="field"><label for="cEntrance">' + esc(V.localized('Accepted entrance exams', 'అంగీకరించే ప్రవేశ పరీక్షలు')) + '</label>' +
      '<input class="input" id="cEntrance" name="entrance" value="' + esc(c.entrance) + '" placeholder="EAPCET / JEE Main"></div></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="cFee">' + esc(V.localized('Annual tuition fee (₹)', 'వార్షిక ట్యూషన్ ఫీజు (₹)')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cFee" name="fee" type="number" min="0" step="1000" value="' + esc(c.fee) + '"></div>' +
      '<div class="field"><label for="cSeats">' + esc(V.localized('Seat intake', 'సీట్ల సంఖ్య')) + ' <span class="req">*</span></label>' +
      '<input class="input" id="cSeats" name="seats" type="number" min="1" step="1" value="' + esc(c.seats) + '">' +
      '<p class="hint">' + esc(V.localized('Currently filled: ', 'ప్రస్తుతం నిండినవి: ')) + esc(c.filled || 0) + '</p></div></div>' +
      '<div class="field-row--3">' +
      '<div class="field"><label for="cMin10">' + esc(V.localized('Minimum 10th %', 'కనీస 10వ %')) + '</label>' +
      '<input class="input" id="cMin10" name="min10" type="number" min="0" max="100" value="' + esc(el.min10 == null ? 50 : el.min10) + '"></div>' +
      '<div class="field"><label for="cMin12">' + esc(V.localized('Minimum 12th %', 'కనీస 12వ %')) + '</label>' +
      '<input class="input" id="cMin12" name="min12" type="number" min="0" max="100" value="' + esc(el.min12 == null ? 50 : el.min12) + '"></div>' +
      '<div class="field"><label for="cStream">' + esc(V.localized('Required stream', 'అవసరమైన స్ట్రీమ్')) + '</label>' +
      '<input class="input" id="cStream" name="stream" value="' + esc(el.stream || 'MPC') + '"></div></div>' +
      '<div class="field"><label for="cOverview">' + esc(V.localized('Programme overview', 'కోర్సు వివరణ')) + '</label>' +
      '<textarea class="textarea" id="cOverview" name="overview" rows="3">' + esc(c.overview || '') + '</textarea></div>' +
      '</form>';
    const actions = [
      { label: V.localized('Cancel', 'రద్దు') },
      {
        label: isNew ? V.localized('Create programme', 'కోర్సు సృష్టించండి') : V.localized('Save changes', 'మార్పులు సేవ్ చేయండి'),
        variant: 'btn-primary',
        action: function () {
          const form = body.querySelector('#courseForm');
          const percent = function (label) {
            return function (v) {
              if (v === '' || v == null) return '';
              const n = Number(v);
              return n >= 0 && n <= 100 ? '' : label + ' must be between 0 and 100';
            };
          };
          const res = V.validate(form, {
            name: [V.check.required('Programme name'), function (v) { return String(v).trim().length >= 5 ? '' : 'Use at least 5 characters'; }],
            short: [V.check.required('Short name')],
            code: [V.check.required('Programme code')],
            level: [],
            dept: [V.check.required('Department')],
            duration: [V.check.required('Duration')],
            entrance: [],
            overview: [],
            min10: [percent('Minimum 10th %')],
            min12: [percent('Minimum 12th %')],
            stream: [],
            fee: [V.check.required('Annual fee'), function (v) { return Number(v) >= 0 ? '' : 'Enter a valid fee'; }],
            seats: [V.check.required('Seat intake'), function (v) {
              if (!(Number(v) > 0)) return 'Enter at least 1 seat';
              if (!isNew && Number(v) < Number(course.filled || 0)) return 'Intake cannot be below the ' + course.filled + ' seats already filled';
              return '';
            }]
          });
          if (!res.ok) { V.scrollToFirstError(form); return false; }
          const d = res.data;
          const payload = Object.assign({}, course || {}, {
            id: isNew ? V.store.newCourseId(d.code || d.name) : course.id,
            name: d.name, short: d.short, code: d.code, dept: d.dept, level: d.level || 'UG',
            duration: d.duration, entrance: d.entrance || 'Any',
            fee: Number(d.fee), seats: Math.round(Number(d.seats)),
            filled: isNew ? 0 : Number(course.filled || 0),
            overview: d.overview || '',
            eligibility: Object.assign({}, (course && course.eligibility) || {}, {
              min10: Number(d.min10 || 0), min12: Number(d.min12 || 0),
              stream: d.stream || 'Any', minRank: Number((course && course.eligibility && course.eligibility.minRank) || 0),
              note: (course && course.eligibility && course.eligibility.note) || 'Programme requirements are confirmed by the admissions office during document verification.'
            })
          });
          if (isNew) {
            payload.highlights = [];
            payload.labs = [];
            payload.syllabus = [];
            payload.careers = [];
            payload.faculty = [];
          }
          V.store.saveCourse(payload);
          V.toast(isNew ? V.localized('Programme created.', 'కోర్సు సృష్టించబడింది.') : V.localized('Programme updated.', 'కోర్సు అప్‌డేట్ అయింది.'), 'success');
          setTimeout(function () { V.navigate({ keepScroll: true }); }, 60);
        }
      }
    ];
    V.modal({ title: isNew ? V.localized('Add programme', 'కోర్సు జోడించండి') : V.localized('Edit programme', 'కోర్సు మార్చండి') + ' · ' + c.short, size: 'wide', body: body, actions: actions });
  }

  V.route('/admin/courses', {
    title: 'Programmes & seats',
    auth: 'admin',
    layout: 'admin',
    render() {
      const courses = V.store.courses();
      const rows = courses.map(function (c) {
        const fill = pct(c.filled, c.seats);
        return '<tr>' +
          '<td><b>' + esc(c.short) + '</b><div class="small muted">' + esc(c.name) + '</div><div class="small muted">' + esc(c.code) + '</div></td>' +
          '<td><span class="badge badge-neutral">' + esc(c.level) + '</span><div class="small muted">' + esc(c.dept) + '</div></td>' +
          '<td>' + esc(c.duration) + '</td>' +
          '<td class="seat-cell"><div class="cluster between small"><span>' + c.filled + ' / ' + c.seats + '</span><b>' + fill + '%</b></div>' +
          '<div class="bar" role="img" aria-label="' + esc(c.filled + ' of ' + c.seats + ' seats filled') + '"><span style="width:' + fill + '%"></span></div></td>' +
          '<td class="num">' + V.money(c.fee) + '<div class="small muted">' + esc(V.localized('per year', 'సంవత్సరానికి')) + '</div></td>' +
          '<td class="num">' + c.seats + '<div class="small muted">' + Math.max(0, c.seats - c.filled) + ' ' + esc(V.localized('left', 'మిగిలాయి')) + '</div></td>' +
          '<td><div class="table-actions">' +
          '<button class="icon-btn" type="button" data-edit-course="' + esc(c.id) + '" aria-label="' + esc(V.localized('Edit programme', 'కోర్సు మార్చండి')) + '" title="' + esc(V.localized('Edit', 'మార్చండి')) + '">' + V.icon('edit', 15) + '</button>' +
          '<button class="icon-btn" type="button" data-delete-course="' + esc(c.id) + '" aria-label="' + esc(V.localized('Delete programme', 'కోర్సు తొలగించండి')) + '" title="' + esc(V.localized('Delete', 'తొలగించండి')) + '">' + V.icon('trash', 15) + '</button>' +
          '</div></td></tr>';
      }).join('');
      const body =
        '<div class="admin-head"><div><h2>' + esc(V.localized('Programmes & seat intake', 'కోర్సులు & సీట్ల సంఖ్య')) + '</h2>' +
        '<p>' + esc(V.localized('Update fees, seat intake and eligibility thresholds. Changes appear on the public site immediately.', 'ఫీజులు, సీట్లు, అర్హత ప్రమాణాలు అప్‌డేట్ చేయండి. మార్పులు పబ్లిక్ సైట్‌లో వెంటనే కనిపిస్తాయి.')) + '</p></div>' +
        '<div class="admin-head__actions"><button class="btn btn-primary btn-sm" type="button" data-add-course>' + V.icon('plus', 15) + ' ' + esc(V.localized('Add programme', 'కోర్సు జోడించండి')) + '</button></div></div>' +
        '<div class="admin-stats">' +
        statCard('cap', courses.length, V.localized('Programmes', 'కోర్సులు'), courses.filter(function (c) { return c.level === 'UG'; }).length + ' UG · ' + courses.filter(function (c) { return c.level === 'PG'; }).length + ' PG') +
        statCard('users', V.store.stats().totalSeats, V.localized('Total seats', 'మొత్తం సీట్లు'), V.localized('Across all programmes', 'అన్ని కోర్సులలో')) +
        statCard('checkCircle', V.store.stats().filled, V.localized('Seats filled', 'నిండిన సీట్లు'), pct(V.store.stats().filled, V.store.stats().totalSeats) + '% ' + esc(V.localized('utilisation', 'వినియోగం')), 'icon-badge-gold') +
        statCard('creditCard', V.shortMoney(V.store.stats().totalSeats ? Math.round(courses.reduce(function (s2, c) { return s2 + c.fee * c.seats; }, 0)) : 0), V.localized('Annual fee capacity', 'వార్షిక ఫీజు సామర్థ్యం'), V.localized('At full intake', 'పూర్తి సీట్లపై')) +
        '</div>' +
        '<div class="panel"><div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>' + esc(V.localized('Programme', 'కోర్సు')) + '</th><th>' + esc(V.localized('Level / dept', 'స్థాయి / విభాగం')) + '</th>' +
        '<th>' + esc(V.localized('Duration', 'వ్యవధి')) + '</th><th>' + esc(V.localized('Seats filled', 'నిండిన సీట్లు')) + '</th>' +
        '<th>' + esc(V.localized('Annual fee', 'వార్షిక ఫీజు')) + '</th><th>' + esc(V.localized('Intake', 'సీట్లు')) + '</th><th><span class="sr-only">' + esc(V.localized('Actions', 'చర్యలు')) + '</span></th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
      return adminShell({ active: 'courses', title: V.localized('Programmes & seats', 'కోర్సులు & సీట్లు'), sub: V.localized('Fees, duration, eligibility and intake', 'ఫీజులు, వ్యవధి, అర్హత, సీట్లు'), body: body });
    },
    mount() {
      const root = V.$('#app');
      root.addEventListener('click', function (e) {
        const add = e.target.closest('[data-add-course]');
        if (add) { openCourseForm(null); return; }
        const edit = e.target.closest('[data-edit-course]');
        if (edit) { openCourseForm(V.store.course(edit.dataset.editCourse)); return; }
        const del = e.target.closest('[data-delete-course]');
        if (del) {
          const course = V.store.course(del.dataset.deleteCourse);
          if (!course) return;
          V.confirm({
            title: V.localized('Delete programme?', 'కోర్సు తొలగించాలా?'),
            message: course.name + '. ' + V.localized('Deletion is blocked if any application lists this programme as a preference.', 'ఏదైనా దరఖాస్తు ఈ కోర్సును ఎంపికగా కలిగి ఉంటే తొలగింపు నిరోధించబడుతుంది.'),
            confirmText: V.localized('Delete programme', 'కోర్సు తొలగించండి')
          }).then(function (ok) {
            if (!ok) return;
            const out = V.store.deleteCourse(course.id);
            if (!out.ok) { V.toast(out.error, 'error', 6000); return; }
            V.toast(V.localized('Programme deleted.', 'కోర్సు తొలగించబడింది.'), 'success');
            V.navigate({ keepScroll: true });
          });
        }
      });
    }
  });

  /* ------------------------------------------------------------------ announcements */
  V.route('/admin/announcements', {
    title: 'Announcements',
    auth: 'admin',
    layout: 'admin',
    render() {
      const list = V.store.announcements();
      const rows = list.map(function (a) {
        return '<div class="announcement"><div class="announcement__date"><b>' + esc(new Date(a.date).getDate()) + '</b><span>' +
          esc(new Date(a.date).toLocaleDateString('en-IN', { month: 'short' })) + '</span></div>' +
          '<div><h3>' + esc(a.title) + '</h3><p>' + esc(a.body) + '</p><div class="small muted">' + V.fmtDate(a.date) + '</div></div>' +
          '<div class="cluster"><span class="announcement__tag">' + esc(a.tag) + '</span>' +
          '<button class="icon-btn" type="button" data-del-ann="' + esc(a.id) + '" aria-label="' + esc(V.localized('Delete announcement', 'ప్రకటన తొలగించండి')) + '" title="' + esc(V.localized('Delete', 'తొలగించండి')) + '">' + V.icon('trash', 15) + '</button></div></div>';
      }).join('');
      const body =
        '<div class="admin-head"><div><h2>' + esc(V.localized('Announcements', 'ప్రకటనలు')) + '</h2>' +
        '<p>' + esc(V.localized('Post admissions news. Each announcement also notifies every registered student.', 'అడ్మిషన్ వార్తలు పోస్ట్ చేయండి. ప్రతి ప్రకటన నమోదైన విద్యార్థులందరికీ నోటిఫికేషన్ పంపుతుంది.')) + '</p></div></div>' +
        '<div class="admin-grid">' +
        '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Post an announcement', 'ప్రకటన పోస్ట్ చేయండి')) + '</h2></div>' +
        '<div class="panel__body"><form id="announceForm" novalidate>' +
        '<div class="field"><label for="annTitle">' + esc(V.localized('Title', 'శీర్షిక')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="annTitle" name="title" maxlength="120" placeholder="' + esc(V.localized('e.g. Counselling schedule released', 'ఉదా. కౌన్సెలింగ్ షెడ్యూల్ విడుదలైంది')) + '"></div>' +
        '<div class="field-row">' +
        '<div class="field"><label for="annTag">' + esc(V.localized('Category', 'వర్గం')) + ' <span class="req">*</span></label>' +
        '<select class="select" id="annTag" name="tag">' + ['Admissions', 'Ranking', 'Scholarships', 'Placements', 'Campus', 'Exam', 'General'].map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="annDate">' + esc(V.localized('Date', 'తేదీ')) + ' <span class="req">*</span></label>' +
        '<input class="input" id="annDate" name="date" type="date" value="' + todayISO() + '"></div></div>' +
        '<div class="field"><label for="annBody">' + esc(V.localized('Message', 'సందేశం')) + ' <span class="req">*</span></label>' +
        '<textarea class="textarea" id="annBody" name="body" rows="4" maxlength="600" placeholder="' + esc(V.localized('Short, clear message for applicants.', 'దరఖాస్తుదారులకు చిన్న, స్పష్టమైన సందేశం.')) + '"></textarea></div>' +
        '<button class="btn btn-primary" type="submit">' + V.icon('send', 15) + ' ' + esc(V.localized('Publish announcement', 'ప్రకటన ప్రచురించండి')) + '</button>' +
        '</form></div></div>' +
        '<div class="panel"><div class="panel__head"><h2>' + esc(V.localized('Published', 'ప్రచురించినవి')) + '</h2><span class="badge badge-neutral">' + list.length + '</span></div>' +
        (list.length ? '<div class="announcements">' + rows + '</div>'
          : '<div class="panel__body"><p class="muted mb-0">' + esc(V.localized('No announcements yet.', 'ఇంకా ప్రకటనలు లేవు.')) + '</p></div>') +
        '</div></div>';
      return adminShell({ active: 'announcements', title: V.localized('Announcements', 'ప్రకటనలు'), sub: V.localized('Publish news to the public site and student notifications', 'పబ్లిక్ సైట్, విద్యార్థి నోటిఫికేషన్లకు వార్తలు పంపండి'), body: body });
    },
    mount() {
      const form = V.$('#announceForm');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const res = V.validate(form, {
            title: [V.check.required('Title'), function (v) { return String(v).trim().length >= 5 ? '' : 'Use at least 5 characters'; }],
            tag: [V.check.select('category')],
            date: [V.check.required('Date')],
            body: [V.check.required('Message'), function (v) { return String(v).trim().length >= 12 ? '' : 'Write at least 12 characters'; }]
          });
          if (!res.ok) { V.scrollToFirstError(form); return; }
          V.store.addAnnouncement({ title: res.data.title, tag: res.data.tag, date: res.data.date, body: res.data.body });
          V.toast(V.localized('Announcement published and students notified.', 'ప్రకటన ప్రచురించబడింది, విద్యార్థులకు నోటిఫై చేయబడింది.'), 'success');
          V.navigate({ keepScroll: true });
        });
      }
      const root = V.$('#app');
      root.addEventListener('click', function (e) {
        const del = e.target.closest('[data-del-ann]');
        if (!del) return;
        V.confirm({
          title: V.localized('Delete announcement?', 'ప్రకటన తొలగించాలా?'),
          message: V.localized('It will be removed from the public home page. Student notifications already sent are not recalled.', 'ఇది పబ్లిక్ హోమ్ పేజీ నుంచి తొలగించబడుతుంది. ఇప్పటికే పంపిన విద్యార్థి నోటిఫికేషన్లు వెనక్కి తీసుకోబడవు.'),
          confirmText: V.localized('Delete', 'తొలగించండి')
        }).then(function (ok) {
          if (!ok) return;
          V.store.deleteAnnouncement(del.dataset.delAnn);
          V.toast(V.localized('Announcement deleted.', 'ప్రకటన తొలగించబడింది.'), 'success');
          V.navigate({ keepScroll: true });
        });
      });
    }
  });
})();
