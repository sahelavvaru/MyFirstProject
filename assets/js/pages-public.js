/* ==========================================================================
   VVITU Admissions — public pages
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V;
  const t = V.t;
  const esc = V.esc;

  /* ------------------------------------------------------------------ helpers */
  function pageBanner(opts) {
    const crumbs = opts.crumbs || [];
    return '<section class="page-banner"><div class="container">' +
      (crumbs.length ? '<ol class="breadcrumb">' + crumbs.map((c, i) =>
        '<li>' + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : esc(c.label)) + '</li>').join('') + '</ol>' : '') +
      (opts.badge ? '<span class="banner-badge">' + esc(opts.badge) + '</span>' : '') +
      '<h1>' + opts.title + '</h1>' +
      (opts.subtitle ? '<p>' + opts.subtitle + '</p>' : '') +
      (opts.actions ? '<div class="hero__actions" style="margin-top:1.4rem">' + opts.actions + '</div>' : '') +
      '</div></section>';
  }

  function eligibilitySummary(c) {
    const e = c.eligibility || {};
    if (c.level === 'PG') {
      return e.stream === 'Any' ? V.localized('Bachelor’s degree · 50%+', 'బ్యాచిలర్ డిగ్రీ · 50%+') : 'Bachelor’s degree · ' + e.min12 + '%+';
    }
    return '10th ' + e.min10 + '% · 12th ' + e.min12 + '% · ' + (e.stream || 'MPC');
  }

  function seatsLeft(c) { return Math.max(0, Number(c.seats) - Number(c.filled)); }
  function seatPct(c) { return Math.min(100, Math.round((Number(c.filled) / Math.max(1, Number(c.seats))) * 100)); }
  function feeLabel(c) { return V.money(c.fee) + ' <small>/ ' + V.localized('year', 'సంవత్సరం') + '</small>'; }

  function courseCard(c) {
    const left = seatsLeft(c);
    const pct = seatPct(c);
    const fillFast = left <= Math.max(8, c.seats * 0.15);
    return '<article class="course-card">' +
      '<div class="course-card__band">' +
      '<span class="course-card__code">' + esc(c.code) + '</span>' +
      '<span class="badge ' + (c.level === 'PG' ? 'badge-gold' : '') + '">' + (c.level === 'UG' ? t('courses.ug') : t('courses.pg')) + '</span>' +
      '</div>' +
      '<div class="course-card__body">' +
      '<h3><a href="#/course/' + c.id + '">' + esc(c.name) + '</a></h3>' +
      '<p class="small muted" style="margin-bottom:.4rem">' + esc(c.dept) + '</p>' +
      '<ul class="course-facts">' +
      '<li><span>' + t('courses.duration') + '</span><b>' + esc(c.duration.split('·')[0].trim()) + '</b></li>' +
      '<li><span>' + t('courses.fee') + '</span><b>' + feeLabel(c) + '</b></li>' +
      '<li style="grid-column:1/-1"><span>' + t('courses.eligibility') + '</span><b>' + esc(eligibilitySummary(c)) + '</b></li>' +
      '</ul>' +
      '<div class="seats">' +
      '<div class="seats__line"><span>' + (fillFast ? '<span class="badge badge-warn" style="font-size:.62rem;padding:.1rem .4rem">' + t('courses.fillsFast') + '</span> ' : '') + '<b>' + left + '</b> ' + t('courses.seatsAvailable') + '</span><span>' + c.seats + ' ' + t('common.seats') + '</span></div>' +
      '<div class="progress' + (fillFast ? ' progress--gold' : '') + '" role="img" aria-label="' + pct + '% seats filled"><span style="width:' + pct + '%"></span></div>' +
      '</div>' +
      '<div class="course-card__foot">' +
      '<a class="btn btn-primary btn-sm" href="#/apply?course=' + c.id + '" data-apply-course="' + c.id + '">' + t('courses.apply') + '</a>' +
      '<a class="btn btn-outline btn-sm" href="#/course/' + c.id + '">' + t('common.viewDetails') + '</a>' +
      '</div></div></article>';
  }
  V.courseCard = courseCard;

  /* ------------------------------------------------------------------ home */
  V.route('/home', {
    title: 'Admissions 2027–28',
    render() {
      const courses = V.store.courses();
      const anns = V.store.announcements().slice(0, 4);
      const allDates = V.store.dates();
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const upcoming = allDates.filter(d => new Date(d.date) >= today);
      const heroDates = (upcoming.length ? upcoming : allDates).slice(0, 3);

      const hero = '<section class="hero"><div class="container hero__inner">' +
        '<div class="hero__content">' +
        '<span class="hero__badge"><span class="dot"></span> ' + esc(t('home.heroBadge', { cycle: '2027–28' })) + '</span>' +
        '<h1>' + esc(t('home.heroTitle')) + ' <em>' + esc(t('home.heroTitleAccent')) + '</em></h1>' +
        '<p class="hero__lead">' + esc(t('home.heroLead')) + '</p>' +
        '<div class="hero__actions">' +
        '<a class="btn btn-hero btn-lg" href="#/apply">' + esc(t('home.heroCta')) + V.icon('arrowRight', 18) + '</a>' +
        '<a class="btn btn-on-dark btn-lg" href="#/courses">' + esc(t('home.heroCta2')) + '</a>' +
        '</div>' +
        '<div class="hero__stats">' +
        '<div class="stat"><strong>11</strong><span>' + esc(t('home.statsPrograms')) + '</span></div>' +
        '<div class="stat"><strong>96%</strong><span>' + esc(t('home.statsPlacement')) + '</span></div>' +
        '<div class="stat"><strong>186</strong><span>' + esc(t('home.statsRecruiters')) + '</span></div>' +
        '<div class="stat"><strong>25</strong><span>' + esc(t('home.statsAcres')) + '</span></div>' +
        '</div>' +
        '<div class="hero-trust"><span class="avatars" aria-hidden="true"><span>AR</span><span>KM</span><span>SV</span><span>+</span></span><span>' + esc(t('home.heroTrust')) + '</span></div>' +
        '</div>' +
        '<div class="hero__panel"><div class="hero-card">' +
        '<div class="hero-card__head"><h2>' + esc(t('home.heroCardTitle')) + '</h2><span>' + esc(t('home.heroCardNote')) + '</span></div>' +
        '<ul class="hero-dates">' + heroDates.map(d => {
          const dt = new Date(d.date);
          return '<li><span class="date-chip" aria-hidden="true"><b>' + dt.getDate() + '</b><span>' + dt.toLocaleDateString('en-IN', { month: 'short' }) + '</span></span>' +
            '<span><strong style="display:block;color:#fff;font-size:.84rem">' + esc(d.title) + '</strong>' + V.fmtDate(d.date) + ' · ' + esc(d.tag) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="hero-card__cta"><span style="font-size:.74rem;color:#e7cdb8">' + V.localized('Applications close 31 May 2027', 'దరఖాస్తులు 31 మే 2027 వరకు') + '</span><a href="#/home#dates">' + V.localized('All dates', 'అన్ని తేదీలు') + ' →</a></div>' +
        '</div><div class="hero-float" aria-hidden="true">' + V.icon('award', 26) + '<div><b>NAAC A+</b><span>' + V.localized('Accredited university', 'గుర్తింపు పొందిన యూనివర్సిటీ') + '</span></div></div></div>' +
        '</div></section>';

      const highlights = [
        { icon: 'cap', title: t('home.programs'), desc: t('home.programsDesc'), href: '#/courses' },
        { icon: 'briefcase', title: t('home.placements'), desc: t('home.placementsDesc'), href: '#/about' },
        { icon: 'building', title: t('home.facilities'), desc: t('home.facilitiesDesc'), href: '#/about' },
        { icon: 'award', title: t('home.scholarships'), desc: t('home.scholarshipsDesc'), href: '#/faq' },
        { icon: 'flask', title: t('home.research'), desc: t('home.researchDesc'), href: '#/about' },
        { icon: 'heart', title: t('home.support'), desc: t('home.supportDesc'), href: '#/contact' }
      ];
      const highlightsSection = '<section class="section"><div class="container">' +
        '<div class="section-head section-head--center"><span class="eyebrow">' + esc(t('home.highlightsEyebrow')) + '</span>' +
        '<h2>' + esc(t('home.highlightsTitle')) + '</h2><p>' + esc(t('home.highlightsLead')) + '</p></div>' +
        '<div class="grid grid-3">' + highlights.map(h =>
          '<a class="card feature-card card-hover" href="' + h.href + '" style="text-decoration:none;color:inherit">' +
          '<span class="icon-badge">' + V.icon(h.icon, 22) + '</span>' +
          '<h3>' + esc(h.title) + '</h3><p>' + esc(h.desc) + '</p>' +
          '<span class="link-arrow">' + esc(t('common.learnMore')) + V.icon('arrowRight', 15) + '</span></a>'
        ).join('') + '</div></div></section>';

      const intro = '<section class="section section--tint"><div class="container split">' +
        '<div><span class="eyebrow">' + esc(t('home.introEyebrow')) + '</span>' +
        '<h2 style="font-family:var(--font-display);font-weight:600;font-size:clamp(1.7rem,3.4vw,2.4rem)">' + esc(t('home.introTitle')) + '</h2>' +
        '<p class="lead">' + esc(t('home.introBody')) + '</p>' +
        '<ul class="check-list">' +
        '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(t('home.introPoint1')) + '</span></li>' +
        '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(t('home.introPoint2')) + '</span></li>' +
        '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(t('home.introPoint3')) + '</span></li>' +
        '</ul>' +
        '<div class="cluster mt-3"><a class="btn btn-primary" href="#/about">' + esc(t('home.introCta')) + V.icon('arrowRight', 16) + '</a>' +
        '<a class="btn btn-ghost" href="#/contact">' + esc(t('home.ctaContact')) + '</a></div></div>' +
        '<div class="intro-visual">' + V.crest(66) +
        '<p class="eyebrow" style="color:#f0d998;margin-top:1.4rem">' + V.localized('Established 2007 · Nambur, Andhra Pradesh', 'స్థాపన 2007 · నంబూరు, ఆంధ్రప్రదేశ్') + '</p>' +
        '<h3>' + V.localized('“Education is not preparation for life; education is life itself.”', '“విద్య అనేది జీవితానికి సన్నాహం కాదు; విద్యయే జీవితం.”') + '</h3>' +
        '<blockquote class="intro-quote"><p>' + V.localized('We measure our success by what our graduates do for the world.', 'మా విజయాన్ని మా గ్రాడ్యుయేట్లు ప్రపంచానికి చేసే సేవతో కొలుస్తాము.') + '</p><cite>— Vice-Chancellor, VVITU</cite></blockquote>' +
        '</div></section>';

      const datesSection = '<section class="section" id="dates"><div class="container">' +
        '<div class="section-head"><span class="eyebrow">' + esc(V.localized('Plan ahead', 'ముందుగా ప్లాన్ చేయండి')) + '</span>' +
        '<h2>' + esc(t('home.datesTitle')) + '</h2><p>' + esc(t('home.datesLead', { cycle: '2027–28' })) + '</p></div>' +
        '<div class="timeline-grid">' + allDates.map(d => {
          const past = new Date(d.date) < today;
          return '<article class="date-item' + (past ? ' is-past' : '') + '"><time datetime="' + d.date + '">' + V.fmtDate(d.date) + '</time>' +
            '<h3>' + esc(d.title) + '</h3><p>' + esc(d.desc) + '</p></article>';
        }).join('') + '</div></div></section>';

      const announcements = '<section class="section section--tint"><div class="container">' +
        '<div class="section-head"><span class="eyebrow">' + esc(V.localized('Newsroom', 'వార్తలు')) + '</span><h2>' + esc(t('home.announceTitle')) + '</h2><p>' + esc(t('home.announceLead')) + '</p></div>' +
        '<div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:start">' +
        '<div class="announcements">' + anns.map(a => {
          const dt = new Date(a.date);
          return '<article class="announcement"><div class="announcement__date"><b>' + dt.getDate() + '</b><span>' + dt.toLocaleDateString('en-IN', { month: 'short' }) + '</span></div>' +
            '<div><h3>' + esc(a.title) + '</h3><p>' + esc(a.body) + '</p></div>' +
            '<span class="announcement__tag">' + esc(a.tag) + '</span></article>';
        }).join('') + '</div>' +
        '<aside class="card card-pad">' +
        '<span class="icon-badge icon-badge-gold">' + V.icon('chat', 22) + '</span>' +
        '<h3 class="mt-2" style="font-size:1.15rem">' + V.localized('Not sure where to start?', 'ఎక్కడ ప్రారంభించాలో తెలియదా?') + '</h3>' +
        '<p class="small muted">' + V.localized('Our admissions counsellors can help you compare programmes, understand eligibility and plan your application.', 'మా కౌన్సెలర్లు కోర్సుల పోలిక, అర్హత, దరఖాస్తు ప్రణాళికలో సహాయం చేస్తారు.') + '</p>' +
        '<div class="stack mt-3"><button class="btn btn-primary btn-block" type="button" data-open-chat>' + V.icon('chat', 16) + ' ' + V.localized('Ask the assistant', 'సహాయకుడిని అడగండి') + '</button>' +
        '<a class="btn btn-outline btn-block" href="#/contact">' + esc(t('contact.formTitle')) + '</a></div>' +
        '<div class="marquee-note mt-3">' + V.icon('info', 16) + '<span>' + V.localized('Applications for 2027–28 close on 31 May 2027.', '2027–28 దరఖాస్తులు 31 మే 2027తో ముగుస్తాయి.') + '</span></div>' +
        '</aside></div></div></section>';

      const cta = '<section class="section"><div class="container"><div class="cta-band">' +
        '<div><span class="eyebrow" style="color:#f0d998">' + esc(V.localized('Admissions 2027–28', 'ప్రవేశాలు 2027–28')) + '</span>' +
        '<h2>' + esc(t('home.ctaTitle')) + '</h2><p>' + esc(t('home.ctaBody')) + '</p></div>' +
        '<div class="cta-band__actions"><a class="btn btn-gold btn-lg" href="#/apply">' + esc(t('home.ctaApply')) + '</a>' +
        '<a class="btn btn-on-dark btn-lg" href="#/contact">' + esc(t('home.ctaContact')) + '</a></div>' +
        '</div></div></section>';

      return hero + highlightsSection + intro + datesSection + announcements + cta;
    },
    mount() {
      // Ensure the announcements grid is responsive when narrow
      const grid = document.querySelector('#app .grid[style*="1.6fr"]');
      if (grid) {
        const mq = window.matchMedia('(max-width: 900px)');
        const apply = () => { grid.style.gridTemplateColumns = mq.matches ? '1fr' : 'minmax(0,1.6fr) minmax(0,1fr)'; };
        apply();
      }
    }
  });

  /* ------------------------------------------------------------------ courses */
  V.route('/courses', {
    title: 'Programmes',
    render() {
      const courses = V.store.courses();
      const depts = [...new Set(courses.map(c => c.dept))];
      return pageBanner({
        crumbs: [{ label: t('nav.home'), href: '#/home' }, { label: t('nav.courses') }],
        badge: V.localized('11 programmes · UG & PG', '11 కోర్సులు · UG & PG'),
        title: t('courses.title'),
        subtitle: t('courses.lead')
      }) +
        '<section class="section"><div class="container">' +
        '<div class="toolbar" role="search">' +
        '<div class="field grow"><label for="courseSearch">' + esc(t('courses.searchLabel')) + '</label>' +
        '<div class="input-suffix">' + V.icon('search', 18) + '</div>' +
        '<input class="input" id="courseSearch" type="search" name="courseSearch" placeholder="' + esc(t('courses.searchPlaceholder')) + '" autocomplete="off" style="padding-left:2.5rem">' +
        '</div>' +
        '<div class="field"><label for="deptFilter">' + esc(t('common.department')) + '</label><select class="select" id="deptFilter">' +
        '<option value="all">' + esc(t('courses.allDepts')) + '</option>' +
        depts.map(d => '<option value="' + esc(d) + '">' + esc(d) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="levelFilter">' + esc(t('common.level')) + '</label><select class="select" id="levelFilter">' +
        '<option value="all">' + esc(t('courses.allLevels')) + '</option><option value="UG">' + esc(t('courses.ug')) + '</option><option value="PG">' + esc(t('courses.pg')) + '</option></select></div>' +
        '<div class="field"><label for="sortFilter">' + esc(t('common.sort')) + '</label><select class="select" id="sortFilter">' +
        '<option value="featured">' + esc(t('courses.sortFeatured')) + '</option>' +
        '<option value="feeLow">' + esc(t('courses.sortFeeLow')) + '</option>' +
        '<option value="feeHigh">' + esc(t('courses.sortFeeHigh')) + '</option>' +
        '<option value="seats">' + esc(t('courses.sortSeats')) + '</option></select></div>' +
        '</div>' +
        '<div class="results-meta"><span id="resultsCount">' + esc(t('courses.results', { count: courses.length })) + '</span>' +
        '<button class="btn btn-ghost btn-sm" type="button" id="clearFilters">' + V.icon('refresh', 15) + ' ' + esc(t('courses.clearFilters')) + '</button></div>' +
        '<h2 class="sr-only">' + V.localized('Programme results', 'ప్రోగ్రామ్ ఫలితాలు') + '</h2>' +
        '<div class="grid grid-3" id="courseGrid">' + courses.map(courseCard).join('') + '</div>' +
        '<div class="empty-state hidden" id="courseEmpty">' + V.icon('search', 30) + '<h3>' + esc(t('courses.noResults')) + '</h3><p>' + esc(t('courses.noResultsHint')) + '</p>' +
        '<button class="btn btn-outline btn-sm mt-2" type="button" id="clearFilters2">' + esc(t('courses.clearFilters')) + '</button></div>' +
        '<div class="grid grid-3 mt-4" style="align-items:stretch">' +
        '<div class="support-card"><span class="icon-badge icon-badge-gold">' + V.icon('award', 20) + '</span><h3 class="mt-2" style="font-size:1rem">' + V.localized('Merit scholarships', 'మెరిట్ స్కాలర్‌షిప్‌లు') + '</h3><p class="small muted">' + V.localized('High scorers can receive up to a 100% tuition waiver. Ask us how.', 'అధిక మార్కులు సాధించినవారికి 100% వరకు ట్యూషన్ మినహాయింపు.') + '</p></div>' +
        '<div class="support-card"><span class="icon-badge">' + V.icon('users', 20) + '</span><h3 class="mt-2" style="font-size:1rem">' + V.localized('Talk to a counsellor', 'కౌన్సెలర్‌తో మాట్లాడండి') + '</h3><p class="small muted">' + V.localized('Get one-to-one guidance on choosing the right branch.', 'సరైన బ్రాంచ్ ఎంచుకోవడంపై వ్యక్తిగత మార్గదర్శనం.') + '</p><a class="link-arrow" href="#/contact">' + esc(t('contact.send')) + V.icon('arrowRight', 15) + '</a></div>' +
        '<div class="support-card"><span class="icon-badge">' + V.icon('file', 20) + '</span><h3 class="mt-2" style="font-size:1rem">' + V.localized('Apply in 20 minutes', '20 నిమిషాల్లో దరఖాస్తు') + '</h3><p class="small muted">' + V.localized('Save a draft and finish whenever you are ready.', 'డ్రాఫ్ట్ సేవ్ చేసి సిద్ధమైనప్పుడు పూర్తి చేయండి.') + '</p><a class="link-arrow" href="#/apply">' + esc(t('nav.apply')) + V.icon('arrowRight', 15) + '</a></div>' +
        '</div></div></section>';
    },
    mount() {
      const search = V.$('#courseSearch');
      const dept = V.$('#deptFilter');
      const level = V.$('#levelFilter');
      const sort = V.$('#sortFilter');
      const grid = V.$('#courseGrid');
      const empty = V.$('#courseEmpty');
      const count = V.$('#resultsCount');
      if (!grid) return;
      let state = { q: '', dept: 'all', level: 'all', sort: 'featured' };
      const all = V.store.courses();

      function apply() {
        const q = state.q.toLowerCase();
        let list = all.filter(c => {
          if (state.dept !== 'all' && c.dept !== state.dept) return false;
          if (state.level !== 'all' && c.level !== state.level) return false;
          if (!q) return true;
          return (c.name + ' ' + c.short + ' ' + c.code + ' ' + c.dept + ' ' + c.careers.join(' ')).toLowerCase().includes(q);
        });
        if (state.sort === 'feeLow') list.sort((a, b) => a.fee - b.fee);
        else if (state.sort === 'feeHigh') list.sort((a, b) => b.fee - a.fee);
        else if (state.sort === 'seats') list.sort((a, b) => seatsLeft(b) - seatsLeft(a));
        grid.innerHTML = list.map(courseCard).join('');
        empty.classList.toggle('hidden', list.length > 0);
        grid.classList.toggle('hidden', list.length === 0);
        count.innerHTML = t('courses.results', { count: '<strong>' + list.length + '</strong>' });
      }
      function reset() {
        state = { q: '', dept: 'all', level: 'all', sort: 'featured' };
        search.value = ''; dept.value = 'all'; level.value = 'all'; sort.value = 'featured';
        apply();
      }
      search.addEventListener('input', V.debounce(() => { state.q = search.value; apply(); }, 160));
      dept.addEventListener('change', () => { state.dept = dept.value; apply(); });
      level.addEventListener('change', () => { state.level = level.value; apply(); });
      sort.addEventListener('change', () => { state.sort = sort.value; apply(); });
      V.$('#clearFilters').addEventListener('click', reset);
      V.$('#clearFilters2').addEventListener('click', reset);
    }
  });

  /* ------------------------------------------------------------------ course details */
  V.route('/course/:id', {
    title: 'Programme details',
    render(ctx) {
      const c = V.store.course(ctx.params.id);
      if (!c) {
        return '<section class="section"><div class="container"><div class="empty-state">' + V.icon('search', 32) +
          '<h1>' + V.localized('Programme not found', 'కోర్సు కనుగొనబడలేదు') + '</h1><p>' + V.localized('It may have been removed by the administrator.', 'అడ్మిన్ దీన్ని తొలగించి ఉండవచ్చు.') + '</p>' +
          '<a class="btn btn-primary mt-2" href="#/courses">' + V.localized('Browse programmes', 'కోర్సులు చూడండి') + '</a></div></div></section>';
      }
      const left = seatsLeft(c);
      const pct = seatPct(c);
      const e = c.eligibility;
      const banner = pageBanner({
        crumbs: [{ label: t('nav.home'), href: '#/home' }, { label: t('nav.courses'), href: '#/courses' }, { label: c.short }],
        badge: c.code + ' · ' + (c.level === 'UG' ? t('courses.ug') : t('courses.pg')),
        title: esc(c.name),
        subtitle: esc(c.dept) + ' · ' + esc(c.duration) + ' · ' + V.localized('Admissions open for 2027–28', '2027–28 ప్రవేశాలు తెరిచి ఉన్నాయి')
      });

      const quick = '<div class="detail-section"><h2>' + esc(t('course.quickFacts')) + '</h2>' +
        '<dl class="quick-facts">' +
        '<div><dt>' + t('courses.duration') + '</dt><dd>' + esc(c.duration) + '</dd></div>' +
        '<div><dt>' + t('common.level') + '</dt><dd>' + (c.level === 'UG' ? t('courses.ug') : t('courses.pg')) + '</dd></div>' +
        '<div><dt>' + t('courses.fee') + '</dt><dd>' + V.money(c.fee) + ' / ' + t('common.year') + '</dd></div>' +
        '<div><dt>' + t('course.entrance') + '</dt><dd>' + esc(c.entrance) + '</dd></div>' +
        '<div><dt>' + t('common.seats') + '</dt><dd>' + c.seats + ' (' + left + ' ' + t('courses.seatsAvailable') + ')</dd></div>' +
        '<div><dt>' + V.localized('Department', 'విభాగం') + '</dt><dd>' + esc(c.dept) + '</dd></div>' +
        '</dl></div>';

      const eligibility = '<div class="detail-section"><h2>' + esc(t('course.eligibility')) + '</h2>' +
        '<ul class="check-list check-list--gold">' +
        (c.level === 'UG'
          ? '<li>' + V.icon('checkCircle', 18) + '<span>' + V.localized('At least ', 'కనీసం ') + e.min10 + '% ' + V.localized('in 10th (SSC) from a recognised board.', '10వ తరగతిలో (SSC) గుర్తింపు పొందిన బోర్డు నుంచి.') + '</span></li>' +
          '<li>' + V.icon('checkCircle', 18) + '<span>' + V.localized('At least ', 'కనీసం ') + e.min12 + '% ' + V.localized('in 12th / Intermediate with ', '12వ / ఇంటర్మీడియట్‌లో, ') + (e.stream || 'MPC') + V.localized(' stream.', ' స్ట్రీమ్‌తో.') + '</span></li>'
          : '<li>' + V.icon('checkCircle', 18) + '<span>' + (e.note || 'A relevant bachelor’s degree with at least 50% aggregate.') + '</span></li>') +
        '<li>' + V.icon('checkCircle', 18) + '<span>' + V.localized('A valid ', 'చెల్లుబాటు అయ్యే ') + esc(c.entrance) + V.localized(' score strengthens your application.', ' స్కోరు దరఖాస్తుకు బలం చేకూరుస్తుంది.') + '</span></li>' +
        '</ul>' +
        '<div class="alert alert-info mt-3">' + V.icon('info', 17) + '<div><strong>' + V.localized('Eligibility check', 'అర్హత తనిఖీ') + '</strong><p class="mb-0">' + esc(e.note || '') + '</p></div></div></div>';

      const syllabus = '<div class="detail-section"><h2>' + esc(t('course.syllabus')) + '</h2>' +
        c.syllabus.map((s, i) => '<details class="accordion"' + (i === 0 ? ' open' : '') + '><summary>' + esc(s.title) + '</summary><div class="accordion__body"><ul>' +
          s.items.map(it => '<li>' + esc(it) + '</li>').join('') + '</ul></div></details>').join('') + '</div>';

      const careers = '<div class="detail-section"><h2>' + esc(t('course.careers')) + '</h2><p class="muted small">' + esc(t('course.careersLead')) + '</p>' +
        '<ul class="career-list">' + c.careers.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';

      const faculty = '<div class="detail-section"><h2>' + esc(t('course.faculty')) + '</h2><p class="muted small">' + esc(t('course.facultyLead')) + '</p>' +
        '<div class="grid grid-3">' + c.faculty.map(f =>
          '<div class="faculty-card"><div class="faculty-avatar" aria-hidden="true">' + V.esc(V.initials(f.name)) + '</div><div><h3>' + esc(f.name) + '</h3><p>' + esc(f.role) + '</p><span>' + esc(f.qual) + ' · ' + esc(f.expertise) + '</span></div></div>'
        ).join('') + '</div></div>';

      const labs = '<div class="detail-section"><h2>' + esc(t('course.labs')) + '</h2><ul class="chip-list">' +
        c.labs.map(l => '<li class="chip">' + V.icon('flask', 14) + ' ' + esc(l) + '</li>').join('') + '</ul>' +
        '<div class="alert alert-gold mt-3">' + V.icon('briefcase', 17) + '<div><strong>' + V.localized('Industry connections', 'పరిశ్రమ అనుబంధాలు') + '</strong><p class="mb-0">' + V.localized('Students complete internships, live projects and a final-year capstone with our industry partners.', 'విద్యార్థులు ఇంటర్న్‌షిప్‌లు, లైవ్ ప్రాజెక్టులు, చివరి సంవత్సరం క్యాప్‌స్టోన్ పూర్తి చేస్తారు.') + '</p></div></div></div>';

      const aside = '<aside class="detail-aside">' +
        '<div class="card card-pad"><p class="small muted mb-1">' + esc(t('courses.fee')) + '</p>' +
        '<div class="aside-fee">' + V.money(c.fee) + '</div><p class="xs muted">' + esc(t('course.feeNote')) + '</p>' +
        '<div class="seats mt-2"><div class="seats__line"><span><b>' + left + '</b> ' + esc(t('courses.seatsAvailable')) + '</span><span>' + c.seats + ' ' + esc(t('common.seats')) + '</span></div>' +
        '<div class="progress"><span style="width:' + pct + '%"></span></div></div>' +
        '<ul class="meta-list"><li><span>' + esc(t('courses.duration')) + '</span><b>' + esc(c.duration) + '</b></li>' +
        '<li><span>' + esc(t('course.entrance')) + '</span><b>' + esc(c.entrance) + '</b></li>' +
        '<li><span>' + esc(t('common.level')) + '</span><b>' + (c.level === 'UG' ? t('courses.ug') : t('courses.pg')) + '</b></li></ul>' +
        '<a class="btn btn-primary btn-block mt-2" href="#/apply?course=' + c.id + '" data-apply-course="' + c.id + '">' + esc(t('course.applyCta')) + '</a>' +
        '<p class="xs muted center mt-1">' + esc(t('course.asideNote')) + '</p>' +
        '<div class="auth-divider">' + V.localized('or', 'లేదా') + '</div>' +
        '<a class="btn btn-outline btn-block" href="#/contact">' + V.localized('Ask a question', 'ప్రశ్న అడగండి') + '</a></div>' +
        '<div class="support-card"><h3 style="font-size:.95rem">' + esc(t('course.notSure')) + '</h3>' +
        '<p class="small muted">' + esc(t('course.notSureBody')) + '</p>' +
        '<a class="link-arrow mt-1" href="#/courses">' + esc(t('nav.courses')) + V.icon('arrowRight', 15) + '</a></div>' +
        '</aside>';

      return banner + '<section class="section"><div class="container"><div class="detail-layout">' +
        '<div>' + quick + eligibility +
        '<div class="detail-section"><h2>' + esc(t('course.overview')) + '</h2><p>' + esc(c.overview) + '</p>' +
        '<h3>' + V.localized('Programme highlights', 'కోర్సు ప్రత్యేకతలు') + '</h3><ul class="check-list">' +
        c.highlights.map(h => '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(h) + '</span></li>').join('') + '</ul></div>' +
        syllabus + careers + faculty + labs + '</div>' + aside + '</div></div></section>';
    }
  });

  /* ------------------------------------------------------------------ about */
  V.route('/about', {
    title: 'About VVITU',
    render() {
      const intro = pageBanner({
        crumbs: [{ label: t('nav.home'), href: '#/home' }, { label: t('nav.about') }],
        badge: V.localized('Established 2007 · NAAC A+', 'స్థాపన 2007 · NAAC A+'),
        title: t('about.title'),
        subtitle: t('about.lead')
      });

      const story = '<section class="section"><div class="container split">' +
        '<div><span class="eyebrow">' + V.localized('Our story', 'మా కథ') + '</span>' +
        '<h2 style="font-family:var(--font-display);font-weight:600;font-size:clamp(1.7rem,3.4vw,2.4rem)">' + V.localized('Built on a belief in accessible excellence', 'అందుబాటులో ఉన్న శ్రేష్ఠతపై నమ్మకంతో నిర్మించబడింది') + '</h2>' +
        '<p class="lead">' + V.localized('VVITU was founded in 2007 by the Vasireddy Venkatadri Educational Society with a simple conviction: talented students from every background deserve an education that competes with the best in the world.', 'VVITU 2007లో వాసిరెడ్డి వెంకటాద్రి విద్యా సంఘం చేత స్థాపించబడింది: ప్రతి నేపథ్యం నుంచి ప్రతిభావంతులైన విద్యార్థులకు ప్రపంచ స్థాయి విద్య అందాలి.') + '</p>' +
        '<p>' + V.localized('Today the university is home to 6,800 students and 420 faculty members across engineering, technology and management. Our 25-acre campus in Nambur combines rigorous academics with research, entrepreneurship and a strong sense of community.', 'నేడు ఇంజనీరింగ్, టెక్నాలజీ, మేనేజ్‌మెంట్‌లో 6,800 విద్యార్థులు, 420 అధ్యాపకులు ఉన్నారు. నంబూరులోని 25 ఎకరాల క్యాంపస్ అకడమిక్స్, పరిశోధన, వ్యవస్థాపకత, సమాజాన్ని కలుపుతుంది.') + '</p>' +
        '<div class="stats-band mt-3"><div><b>2007</b><span>' + V.localized('Founded', 'స్థాపన') + '</span></div><div><b>6,800+</b><span>' + V.localized('Students', 'విద్యార్థులు') + '</span></div><div><b>420</b><span>' + V.localized('Faculty', 'అధ్యాపకులు') + '</span></div><div><b>42</b><span>' + V.localized('Bus routes', 'బస్ మార్గాలు') + '</span></div></div></div>' +
        '<div class="intro-visual" style="min-height:420px">' + V.crest(70) +
        '<h3 class="mt-3">' + V.localized('25 acres of possibility', '25 ఎకరాల అవకాశం') + '</h3>' +
        '<p>' + V.localized('Academic blocks, research centres, a central library, hostels and sports facilities — all within a walkable, green campus.', 'అకడమిక్ బ్లాక్‌లు, పరిశోధన కేంద్రాలు, గ్రంథాలయం, హాస్టళ్లు, క్రీడా సౌకర్యాలు — నడక దూరంలో పచ్చని క్యాంపస్.') + '</p>' +
        '<div class="cluster mt-2"><span class="badge badge-gold">NAAC A+</span><span class="badge" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.2);color:#fff">AICTE</span><span class="badge" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.2);color:#fff">UGC</span></div></div>' +
        '</div></section>';

      const values = [
        { icon: 'target', title: t('about.value1'), desc: t('about.value1Desc') },
        { icon: 'heart', title: t('about.value2'), desc: t('about.value2Desc') },
        { icon: 'briefcase', title: t('about.value3'), desc: t('about.value3Desc') },
        { icon: 'globe', title: t('about.value4'), desc: t('about.value4Desc') }
      ];
      const mission = '<section class="section section--tint"><div class="container">' +
        '<div class="grid grid-2">' +
        '<div class="value-card"><span class="icon-badge">' + V.icon('target', 22) + '</span><h3>' + esc(t('about.mission')) + '</h3><p class="lead" style="font-size:.95rem">' + esc(t('about.missionBody')) + '</p></div>' +
        '<div class="value-card"><span class="icon-badge icon-badge-gold">' + V.icon('graduation', 22) + '</span><h3>' + esc(t('about.vision')) + '</h3><p class="lead" style="font-size:.95rem">' + esc(t('about.visionBody')) + '</p></div>' +
        '</div>' +
        '<div class="section-head section-head--center mt-4"><span class="eyebrow">' + V.localized('Our values', 'మా విలువలు') + '</span><h2>' + esc(t('about.values')) + '</h2></div>' +
        '<div class="grid grid-4">' + values.map(v => '<div class="value-card"><span class="icon-badge">' + V.icon(v.icon, 21) + '</span><h3>' + esc(v.title) + '</h3><p>' + esc(v.desc) + '</p></div>').join('') + '</div>' +
        '</div></section>';

      const campus = '<section class="section"><div class="container split">' +
        '<div class="support-card" style="padding:2rem">' + V.crest(56) +
        '<h2 class="mt-2" style="font-family:var(--font-display);font-weight:600">' + esc(t('about.campusTitle')) + '</h2>' +
        '<p>' + esc(t('about.campusBody')) + '</p>' +
        '<ul class="check-list">' +
        ['24×7 library with 60,000 volumes and digital journals', 'Separate hostels with mess, Wi-Fi and 24×7 security', '42 bus routes across Guntur, Vijayawada and nearby towns', 'Sports complex, gymnasium and student clubs'].map(x =>
          '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(x) + '</span></li>').join('') +
        '</ul></div>' +
        '<div>' +
        '<div class="grid grid-2">' +
        [{ n: '96%', l: V.localized('Placement rate', 'ప్లేస్‌మెంట్ రేటు') }, { n: '186', l: V.localized('Recruiters', 'రిక్రూటర్లు') }, { n: '₹44 LPA', l: V.localized('Highest package', 'అత్యధిక ప్యాకేజీ') }, { n: '18', l: V.localized('States represented', 'రాష్ట్రాలు') }].map(s =>
          '<div class="card card-pad center"><b class="stat-figure">' + s.n + '</b><p class="small muted mb-0">' + s.l + '</p></div>').join('') +
        '</div>' +
        '<div class="alert alert-info mt-3">' + V.icon('calendar', 18) + '<div><strong>' + V.localized('Visit the campus', 'క్యాంపస్ సందర్శించండి') + '</strong><p class="mb-0">' + V.localized('Guided campus visits run every Saturday at 10 am. Book through the admissions office.', 'ప్రతి శనివారం ఉదయం 10 గంటలకు క్యాంపస్ సందర్శన. అడ్మిషన్ల కార్యాలయం ద్వారా బుక్ చేయండి.') + '</p></div></div>' +
        '<a class="btn btn-primary mt-2" href="#/contact">' + V.localized('Book a visit', 'సందర్శన బుక్ చేయండి') + V.icon('arrowRight', 16) + '</a>' +
        '</div></div></section>';

      const cta = '<section class="section"><div class="container"><div class="cta-band"><div>' +
        '<h2>' + V.localized('Come and see for yourself.', 'మీరే స్వయంగా చూడండి.') + '</h2>' +
        '<p>' + V.localized('Applications for 2027–28 are open. Start yours today or speak with an admissions counsellor.', '2027–28 దరఖాస్తులు తెరిచి ఉన్నాయి. ఈరోజే ప్రారంభించండి లేదా కౌన్సెలర్‌తో మాట్లాడండి.') + '</p></div>' +
        '<div class="cta-band__actions"><a class="btn btn-gold" href="#/apply">' + esc(t('nav.apply')) + '</a><a class="btn btn-on-dark" href="#/contact">' + esc(t('nav.contact')) + '</a></div></div></div></section>';

      return intro + story + mission + campus + cta;
    }
  });

  /* ------------------------------------------------------------------ contact */
  V.route('/contact', {
    title: 'Contact admissions',
    render() {
      const banner = pageBanner({
        crumbs: [{ label: t('nav.home'), href: '#/home' }, { label: t('nav.contact') }],
        badge: V.localized('We reply within 2 working days', '2 పని దినాల్లో సమాధానం'),
        title: t('contact.title'),
        subtitle: t('contact.lead')
      });
      const info = '<div class="card card-pad">' +
        '<h2 style="font-family:var(--font-display);font-size:1.35rem">' + esc(t('contact.office')) + '</h2>' +
        '<div class="contact-item">' + V.icon('pin', 20) + '<div><h3>' + esc(t('contact.address')) + '</h3><p>' + esc(V.UNIVERSITY.address) + '</p></div></div>' +
        '<div class="contact-item">' + V.icon('phone', 20) + '<div><h3>' + esc(t('contact.call')) + '</h3><p><a href="tel:+918632345679">' + V.UNIVERSITY.admissionsPhone + '</a><br><a href="tel:+918632345678">' + V.UNIVERSITY.phone + '</a></p></div></div>' +
        '<div class="contact-item">' + V.icon('mail', 20) + '<div><h3>' + esc(t('contact.email')) + '</h3><p><a href="mailto:' + V.UNIVERSITY.email + '">' + V.UNIVERSITY.email + '</a><br><a href="mailto:' + V.UNIVERSITY.officeEmail + '">' + V.UNIVERSITY.officeEmail + '</a></p></div></div>' +
        '<div class="contact-item">' + V.icon('clock', 20) + '<div><h3>' + esc(t('contact.hours')) + '</h3><p>' + esc(t('contact.hoursValue')) + '</p></div></div>' +
        '</div>' +
        '<div class="map-wrap mt-3"><iframe title="' + esc(t('contact.mapLabel')) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.openstreetmap.org/export/embed.html?bbox=80.30%2C16.24%2C80.45%2C16.35&amp;layer=mapnik&amp;marker=16.2935%2C80.3712"></iframe>' +
        '<div class="map-fallback">' + V.icon('pin', 15) + '<span>' + V.localized('Nambur campus, Guntur District. The map may not load without an internet connection.', 'నంబూరు క్యాంపస్, గుంటూరు జిల్లా. ఇంటర్నెట్ లేకుంటే మ్యాప్ లోడ్ కాకపోవచ్చు.') + ' <a href="https://www.openstreetmap.org/?mlat=16.2935&amp;mlon=80.3712#map=14/16.2935/80.3712" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></span></div></div>';

      const form = '<div class="card card-pad">' +
        '<h2 style="font-family:var(--font-display);font-size:1.35rem">' + esc(t('contact.formTitle')) + '</h2>' +
        '<p class="small muted">' + esc(t('contact.formLead')) + '</p>' +
        '<div id="enquiryResult" aria-live="polite"></div>' +
        '<form id="enquiryForm" novalidate>' +
        '<div class="field-row">' +
        '<div class="field"><label for="enqName">' + esc(t('common.name')) + ' <span class="req">*</span></label><input class="input" id="enqName" name="name" type="text" autocomplete="name" required></div>' +
        '<div class="field"><label for="enqPhone">' + esc(t('common.phone')) + ' <span class="req">*</span></label><input class="input" id="enqPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="10" required></div>' +
        '</div>' +
        '<div class="field"><label for="enqEmail">' + esc(t('common.email')) + ' <span class="req">*</span></label><input class="input" id="enqEmail" name="email" type="email" autocomplete="email" required></div>' +
        '<div class="field"><label for="enqTopic">' + esc(t('contact.topic')) + ' <span class="req">*</span></label>' +
        '<select class="select" id="enqTopic" name="topic" required><option value="">' + V.localized('Select a topic', 'అంశం ఎంచుకోండి') + '</option>' +
        ['Admissions & eligibility', 'Programme details', 'Fees & scholarships', 'Hostel & transport', 'Campus visit', 'Other'].map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="enqMessage">' + esc(t('contact.message')) + ' <span class="req">*</span></label><textarea class="textarea" id="enqMessage" name="message" rows="5" maxlength="1200" required></textarea>' +
        '<p class="hint">' + V.localized('Please do not include sensitive personal documents in this form.', 'ఈ ఫారమ్‌లో సున్నితమైన వ్యక్తిగత పత్రాలు పంపవద్దు.') + '</p></div>' +
        '<button class="btn btn-primary btn-block btn-lg" type="submit">' + V.icon('send', 17) + ' ' + esc(t('contact.send')) + '</button>' +
        '<p class="form-note center mt-2">' + esc(t('auth.privacy')) + '</p>' +
        '</form></div>';

      return banner + '<section class="section"><div class="container"><div class="contact-grid">' +
        '<div>' + info + '<div class="support-card mt-3"><h3 style="font-size:.95rem">' + V.localized('Need an answer now?', 'ఇప్పుడే సమాధానం కావాలా?') + '</h3><p class="small muted">' + V.localized('Our admission assistant answers common questions instantly.', 'మా సహాయకుడు సాధారణ ప్రశ్నలకు వెంటనే సమాధానం ఇస్తాడు.') + '</p><button class="btn btn-outline btn-sm" type="button" data-open-chat>' + V.icon('chat', 15) + ' ' + V.localized('Open chat', 'చాట్ తెరవండి') + '</button></div></div>' +
        form + '</div></div></section>';
    },
    mount() {
      const form = V.$('#enquiryForm');
      if (!form) return;
      form.addEventListener('submit', e => {
        e.preventDefault();
        const res = V.validate(form, {
          name: [V.check.name('Full name')],
          phone: [V.check.phone],
          email: [V.check.email],
          topic: [V.check.required('A topic')],
          message: [v => v.trim().length >= 10 ? '' : 'Please add at least 10 characters']
        });
        if (!res.ok) { V.scrollToFirstError(form); V.toast('Please correct the highlighted fields.', 'error'); return; }
        const { name, phone, email, topic, message } = res.data;
        V.store.addEnquiry({ name, phone, email, topic, message });
        const box = V.$('#enquiryResult');
        box.innerHTML = '<div class="alert alert-success mb-2">' + V.icon('checkCircle', 18) + '<div><strong>' + esc(t('contact.success')) + '</strong></div></div>';
        form.reset();
        V.clearErrors(form);
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        V.toast(V.localized('Enquiry sent successfully.', 'విచారణ విజయవంతంగా పంపబడింది.'), 'success');
      });
      form.addEventListener('input', e => {
        if (e.target.matches('[aria-invalid="true"]')) V.setErr(e.target, '');
      });
    }
  });

  /* ------------------------------------------------------------------ FAQ */
  V.route('/faq', {
    title: 'Frequently asked questions',
    render() {
      const faqs = V.store.faqs();
      const topics = [...new Set(faqs.map(f => f.tag))];
      const banner = pageBanner({
        crumbs: [{ label: t('nav.home'), href: '#/home' }, { label: t('nav.faq') }],
        badge: V.localized('Admissions help centre', 'అడ్మిషన్ సహాయ కేంద్రం'),
        title: t('faq.title'),
        subtitle: t('faq.lead')
      });
      return banner + '<section class="section"><div class="container">' +
        '<div class="faq-list">' +
        '<div class="toolbar" style="grid-template-columns:1fr auto;margin-bottom:1.4rem">' +
        '<div class="field"><label for="faqSearch">' + V.localized('Search questions', 'ప్రశ్నలు వెతకండి') + '</label><input class="input" id="faqSearch" type="search" placeholder="' + V.localized('e.g. fees, hostel, documents', 'ఉదా: ఫీజు, హాస్టల్, పత్రాలు') + '"></div>' +
        '<div class="field"><label for="faqTopic">' + V.localized('Topic', 'అంశం') + '</label><select class="select" id="faqTopic"><option value="all">' + V.localized('All topics', 'అన్ని అంశాలు') + '</option>' +
        topics.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('') + '</select></div></div>' +
        '<h2 class="sr-only">' + V.localized('Questions and answers', 'ప్రశ్నలు మరియు సమాధానాలు') + '</h2>' +
        '<div id="faqList">' + faqs.map(f =>
          '<details class="accordion faq-item" data-topic="' + esc(f.tag) + '"><summary class="faq-q"><h3><span class="faq-topic">' + esc(f.tag) + '</span>' + esc(f.q) + '</h3></summary><div class="faq-a">' + esc(f.a) + '</div></details>'
        ).join('') + '</div>' +
        '<div class="empty-state hidden" id="faqEmpty">' + V.icon('search', 30) + '<h3>' + V.localized('No matching questions', 'సరిపోయే ప్రశ్నలు లేవు') + '</h3><p>' + V.localized('Try a different keyword or contact our team.', 'వేరే కీవర్డ్ ప్రయత్నించండి లేదా మా బృందాన్ని సంప్రదించండి.') + '</p></div>' +
        '<div class="support-card mt-4 center" style="text-align:center"><h2 style="font-size:1.2rem">' + esc(t('faq.stillHelp')) + '</h2>' +
        '<p class="muted small">' + esc(t('faq.stillHelpBody')) + '</p>' +
        '<div class="cluster" style="justify-content:center"><a class="btn btn-primary" href="#/contact">' + esc(t('faq.contact')) + '</a>' +
        '<button class="btn btn-outline" type="button" data-open-chat>' + V.localized('Chat with us', 'చాట్ చేయండి') + '</button></div></div>' +
        '</div></div></section>';
    },
    mount() {
      const search = V.$('#faqSearch');
      const topic = V.$('#faqTopic');
      const list = V.$('#faqList');
      const empty = V.$('#faqEmpty');
      if (!list) return;
      const all = V.$$('.faq-item', list);
      function apply() {
        const q = (search.value || '').toLowerCase();
        const tp = topic.value;
        let shown = 0;
        all.forEach(el => {
          const text = el.textContent.toLowerCase();
          const match = (!q || text.includes(q)) && (tp === 'all' || el.dataset.topic === tp);
          el.classList.toggle('hidden', !match);
          if (match) shown++;
        });
        empty.classList.toggle('hidden', shown > 0);
        list.classList.toggle('hidden', shown === 0);
      }
      search.addEventListener('input', V.debounce(apply, 120));
      topic.addEventListener('change', apply);
    }
  });

  /* ------------------------------------------------------------------ 404 */
  V.route('*', {
    title: 'Page not found',
    render() {
      return '<section class="section"><div class="container"><div class="empty-state" style="max-width:640px;margin:0 auto">' + V.crest(64) +
        '<h1 style="font-family:var(--font-display)">' + V.localized('We couldn’t find that page', 'ఆ పేజీ కనుగొనబడలేదు') + '</h1>' +
        '<p>' + V.localized('The link may be broken or the page may have moved. Try the homepage or browse programmes.', 'లింక్ పనిచేయకపోవచ్చు లేదా పేజీ మారి ఉండవచ్చు. హోమ్ లేదా కోర్సులు చూడండి.') + '</p>' +
        '<div class="cluster" style="justify-content:center"><a class="btn btn-primary" href="#/home">' + esc(t('common.backHome')) + '</a><a class="btn btn-outline" href="#/courses">' + esc(t('nav.courses')) + '</a></div></div></div></section>';
    }
  });
})();
