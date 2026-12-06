/* ==========================================================================
   VVITU Admissions — authentication pages (login, signup, OTP, reset)
   ========================================================================== */
(function () {
  'use strict';
  const V = window.V;
  const esc = V.esc;
  const t = V.t;

  /* ------------------------------------------------------------------ helpers */
  function safeNext(next) {
    if (!next) return '';
    try { next = decodeURIComponent(next); } catch (e) { /* already decoded */ }
    return /^#\/[A-Za-z0-9]/.test(next) ? next : '';
  }

  function authShell(formHtml) {
    return '<div class="auth-wrap">' +
      '<aside class="auth-side">' +
      '<div class="auth-brand">' + V.crest(56) +
      '<div><strong>VVITU</strong><span>' + esc(V.localized('Office of Admissions', 'అడ్మిషన్ల కార్యాలయం')) + '</span></div>' +
      '</div>' +
      '<h2>' + esc(V.localized('Your application. One clear path.', 'మీ దరఖాస్తు. ఒక స్పష్టమైన మార్గం.')) + '</h2>' +
      '<p>' + esc(V.localized('Apply to eleven UG and PG programmes, upload your documents and follow every step of your admission in one secure place.', 'పదకొండు UG, PG కోర్సులకు దరఖాస్తు చేయండి, పత్రాలు అప్‌లోడ్ చేయండి, ప్రవేశానికి సంబంధించిన ప్రతి దశను ఒకే భద్రమైన ప్రదేశంలో చూడండి.')) + '</p>' +
      '<ul class="check-list">' +
      '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(V.localized('Save a draft and resume any time', 'డ్రాఫ్ట్ సేవ్ చేసి ఎప్పుడైనా కొనసాగించండి')) + '</span></li>' +
      '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(V.localized('Live status, documents and fee receipt', 'ప్రత్యక్ష స్థితి, పత్రాలు, ఫీజు రసీదు')) + '</span></li>' +
      '<li>' + V.icon('checkCircle', 18) + '<span>' + esc(V.localized('Email and SMS updates at every stage', 'ప్రతి దశలో ఈమెయిల్, SMS అప్‌డేట్లు')) + '</span></li>' +
      '</ul>' +
      '<div class="auth-side__foot">' + V.icon('lockShield', 18) +
      '<span>' + esc(V.localized('Your information is used only for admissions processing.', 'మీ సమాచారం అడ్మిషన్ ప్రక్రియకు మాత్రమే ఉపయోగించబడుతుంది.')) + '</span></div>' +
      '</aside>' +
      '<div class="auth-form-wrap"><div class="auth-card" id="authCard">' + formHtml + '</div></div>' +
      '</div>';
  }

  function pwField(opts) {
    opts = opts || {};
    const id = opts.id;
    return '<div class="field">' +
      '<label for="' + id + '">' + esc(opts.label) + (opts.optional ? ' <span class="muted" style="font-weight:500">(' + esc(V.localized('optional', 'ఐచ్ఛికం')) + ')</span>' : '') + '</label>' +
      '<div class="input-suffix">' +
      '<input class="input" id="' + id + '" name="' + (opts.name || id) + '" type="password" autocomplete="' + (opts.autocomplete || 'new-password') + '" ' + (opts.required === false ? '' : 'required') + ' aria-describedby="' + id + 'Hint">' +
      '<button class="pw-toggle" type="button" data-pw-target="' + id + '" aria-label="' + esc(V.localized('Show password', 'పాస్‌వర్డ్ చూపండి')) + '" aria-pressed="false">' + V.icon('eye', 18) + '</button>' +
      '</div>' +
      (opts.hint ? '<p class="field-hint" id="' + id + 'Hint">' + esc(opts.hint) + '</p>' : '') +
      '</div>';
  }

  function alertBox(id) {
    return '<div id="' + id + '" class="auth-alert" aria-live="assertive"></div>';
  }

  function showAlert(container, id, message, tone) {
    const box = container.querySelector('#' + id);
    if (!box) return;
    box.className = 'auth-alert';
    box.innerHTML = message ? '<div class="alert alert-' + (tone || 'danger') + '" role="alert">' + V.icon(tone === 'success' ? 'checkCircle' : tone === 'info' ? 'info' : 'alert', 17) + '<div>' + message + '</div></div>' : '';
  }

  function demoBox(role) {
    const admin = role === 'admin';
    return '<div class="auth-demo">' +
      '<div class="auth-demo__head">' + V.icon('info', 16) + '<strong>' + esc(t('auth.demoTitle')) + '</strong></div>' +
      '<p>' + esc(t('auth.demoNote')) + '</p>' +
      '<div class="auth-demo__row"><code>' + (admin ? 'admin@vvitu.edu.in' : 'student@vvitu.edu.in') + '</code><code>' + (admin ? 'Admin@123' : 'Student@123') + '</code>' +
      '<button class="btn btn-outline btn-sm" type="button" data-demo="' + (admin ? 'admin' : 'student') + '">' + esc(V.localized('Use these', 'వీటిని ఉపయోగించండి')) + '</button></div>' +
      '</div>';
  }

  function otpDemo(code) {
    return '<div class="alert alert-info auth-otp-demo" role="status">' + V.icon('info', 17) +
      '<div><strong>' + esc(V.localized('Demo verification code', 'డెమో ధృవీకరణ కోడ్')) + '</strong>' +
      '<p class="mb-0">' + esc(V.t('auth.otpDemo', { code: code })) + ' — ' + esc(V.localized('email and SMS delivery are simulated in this demo.', 'ఈ డెమోలో ఈమెయిల్, SMS పంపడం అనుకరించబడుతుంది.')) + '</p></div></div>';
  }

  function otpForm(opts) {
    return '<form id="' + opts.formId + '" novalidate>' +
      '<h1>' + esc(opts.title) + '</h1>' +
      '<p class="sub">' + esc(opts.sub) + '</p>' +
      alertBox('authAlert') +
      otpDemo(opts.code) +
      '<div class="field"><label for="otpCode">' + esc(V.localized('6-digit code', '6 అంకెల కోడ్')) + '</label>' +
      '<input class="input otp-input" id="otpCode" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">' + esc(opts.button) + '</button>' +
      '<div class="auth-inline">' +
      '<button class="btn btn-ghost btn-sm" type="button" data-resend="' + opts.resend + '">' + V.icon('refresh', 15) + ' ' + esc(t('auth.resend')) + '</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-' + (opts.backAction || 'back') + '>' + esc(opts.backLabel || t('auth.changeEmail')) + '</button>' +
      '</div>' +
      '</form>';
  }

  function signedInTarget(user, next) {
    if (next) return next;
    return user.role === 'admin' ? '#/admin' : '#/dashboard';
  }

  function finish(user, next) {
    V.toast(user.role === 'admin' ? 'Administrator session started.' : t('auth.loginSuccess'), 'success');
    location.hash = signedInTarget(user, next);
  }

  function bindPw(root) {
    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-pw-target]');
      if (!btn) return;
      const input = root.querySelector('#' + btn.dataset.pwTarget);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? V.localized('Hide password', 'పాస్‌వర్డ్ దాచండి') : V.localized('Show password', 'పాస్‌వర్డ్ చూపండి'));
      btn.classList.toggle('is-on', show);
    });
  }

  /* ------------------------------------------------------------------ login */
  function loginMarkup(state) {
    return '<h1 id="authTitle">' + (state.role === 'admin' ? esc(V.localized('Administrator sign in', 'అడ్మినిస్ట్రేటర్ సైన్ ఇన్')) : esc(t('auth.loginTitle'))) + '</h1>' +
      '<p class="sub">' + (state.role === 'admin' ? esc(V.localized('Review applications, verify documents and manage admissions.', 'దరఖాస్తులను సమీక్షించండి, పత్రాలను ధృవీకరించండి, ప్రవేశాలను నిర్వహించండి.')) : esc(t('auth.loginSub'))) + '</p>' +
      '<div class="auth-tabs" role="tablist" aria-label="' + esc(V.localized('Account type', 'ఖాతా రకం')) + '">' +
      '<button type="button" role="tab" data-role-tab="student" aria-selected="' + (state.role !== 'admin') + '" class="' + (state.role !== 'admin' ? 'is-active' : '') + '">' + esc(t('auth.studentTab')) + '</button>' +
      '<button type="button" role="tab" data-role-tab="admin" aria-selected="' + (state.role === 'admin') + '" class="' + (state.role === 'admin' ? 'is-active' : '') + '">' + esc(t('auth.adminTab')) + '</button>' +
      '</div>' +
      alertBox('authAlert') +
      '<form id="loginForm" novalidate>' +
      '<div class="field"><label for="loginEmail">' + esc(t('common.email')) + '</label>' +
      '<input class="input" id="loginEmail" name="email" type="email" autocomplete="username" placeholder="name@example.com" required value="' + (state.email ? esc(state.email) : '') + '"></div>' +
      pwField({ id: 'loginPassword', name: 'password', label: t('common.password'), autocomplete: 'current-password' }) +
      '<div class="auth-inline auth-inline--between">' +
      '<a class="small" href="#/forgot">' + esc(t('auth.forgot')) + '</a>' +
      '<a class="small" href="#/signup' + (state.next ? '?next=' + encodeURIComponent(state.next) : '') + '">' + esc(t('auth.createAccount')) + '</a>' +
      '</div>' +
      '<button class="btn btn-primary btn-block btn-lg mt-2" type="submit">' + esc(t('auth.loginBtn')) + V.icon('arrowRight', 17) + '</button>' +
      '</form>' +
      '<div class="auth-divider">' + esc(V.localized('or', 'లేదా')) + '</div>' +
      '<button class="btn btn-outline btn-block" type="button" data-otp-login>' + V.icon('lock', 16) + ' ' + esc(t('auth.orOtp')) + '</button>' +
      demoBox(state.role) +
      '<p class="auth-foot">' + (state.role === 'admin'
        ? esc(V.localized('Need help? Contact the IT help desk at helpdesk@vvitu.edu.in.', 'సహాయం కావాలా? helpdesk@vvitu.edu.inకు ఈమెయిల్ చేయండి.'))
        : esc(t('auth.noAccount')) + ' <a href="#/signup' + (state.next ? '?next=' + encodeURIComponent(state.next) : '') + '">' + esc(t('auth.createAccount')) + '</a>') + '</p>';
  }

  V.route('/login', {
    title: 'Sign in',
    render(ctx) {
      const state = {
        role: ctx.query.role === 'admin' ? 'admin' : 'student',
        next: safeNext(ctx.query.next),
        email: ctx.query.email || ''
      };
      return authShell(loginMarkup(state));
    },
    mount(ctx) {
      const user = V.store.currentUser();
      if (user) {
        V.toast(V.localized('You are already signed in.', 'మీరు ఇప్పటికే సైన్ ఇన్ అయ్యారు.'), 'info', 2400);
        location.hash = user.role === 'admin' ? '#/admin' : '#/dashboard';
        return;
      }
      const state = {
        role: ctx.query.role === 'admin' ? 'admin' : 'student',
        next: safeNext(ctx.query.next),
        email: ctx.query.email || ''
      };
      const card = V.$('#authCard');
      const step = V.$('#authStep') || card;
      if (!card) return;
      bindPw(card);

      function renderLogin() {
        card.innerHTML = loginMarkup(state);
      }

      card.addEventListener('click', e => {
        const tab = e.target.closest('[data-role-tab]');
        if (tab && tab.dataset.roleTab !== state.role) {
          state.role = tab.dataset.roleTab;
          renderLogin();
          V.toast(state.role === 'admin' ? V.localized('Administrator login selected.', 'అడ్మినిస్ట్రేటర్ లాగిన్ ఎంచుకోబడింది.') : V.localized('Student login selected.', 'విద్యార్థి లాగిన్ ఎంచుకోబడింది.'), 'info', 1800);
          return;
        }

        const demo = e.target.closest('[data-demo]');
        if (demo) {
          state.role = demo.dataset.demo;
          state.email = state.role === 'admin' ? 'admin@vvitu.edu.in' : 'student@vvitu.edu.in';
          state.password = state.role === 'admin' ? 'Admin@123' : 'Student@123';
          renderLogin();
          const em = V.$('#loginEmail', card);
          const pw = V.$('#loginPassword', card);
          if (em) em.value = state.email;
          if (pw) pw.value = state.password;
          if (pw) pw.focus();
          return;
        }

        if (e.target.closest('[data-otp-login]')) {
          const form = V.$('#loginForm', card);
          const email = form && form.elements.email.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) {
            V.setErr(form.elements.email, 'Enter a valid email address first.');
            V.toast(V.localized('Enter your email address to receive a code.', 'కోడ్ పొందడానికి మీ ఈమెయిల్ నమోదు చేయండి.'), 'warn');
            return;
          }
          const res = V.store.requestLoginOtp(email, state.role);
          if (!res.ok) { showAlert(card, 'authAlert', esc(res.error), 'danger'); V.toast(res.error, 'error'); return; }
          showLoginOtp(res.email || email, res.code);
          return;
        }

        const resend = e.target.closest('[data-resend="login"]');
        if (resend) {
          const email = card.dataset.otpEmail;
          const res = V.store.requestLoginOtp(email, state.role);
          if (!res.ok) { showAlert(card, 'authAlert', esc(res.error), 'danger'); return; }
          card.dataset.otpCode = res.code;
          updateOtpCode(card, res.code);
          V.toast(V.localized('A new demo code has been generated.', 'కొత్త డెమో కోడ్ సృష్టించబడింది.'), 'success');
          return;
        }

        if (e.target.closest('[data-back-login]')) renderLogin();
      });

      function showLoginOtp(email, code) {
        card.dataset.otpEmail = email;
        card.dataset.otpCode = code;
        card.innerHTML = otpForm({
          formId: 'loginOtpForm',
          title: t('auth.otpTitle'),
          sub: V.t('auth.otpSub', { email: email }),
          code: code,
          button: t('auth.otpBtn'),
          resend: 'login',
          backAction: 'back-login',
          backLabel: t('auth.backToSignIn')
        });
        const inp = V.$('#otpCode', card);
        if (inp) setTimeout(() => inp.focus(), 80);
      }

      card.addEventListener('submit', e => {
        const form = e.target;
        if (form.id === 'loginForm') {
          e.preventDefault();
          const res = V.validate(form, {
            email: [V.check.email],
            password: [V.check.password]
          });
          if (!res.ok) { showAlert(card, 'authAlert', esc(V.localized('Please correct the highlighted fields.', 'దయచేసి గుర్తించిన ఫీల్డ్‌లను సరిచేయండి.')), 'danger'); V.scrollToFirstError(form); return; }
          const login = V.store.login(res.data.email, res.data.password, state.role);
          if (!login.ok) {
            if (login.needsVerify) {
              showLoginOtp(login.email || res.data.email, login.demoCode);
              V.toast(V.localized('Verify your email to continue.', 'కొనసాగడానికి మీ ఈమెయిల్ ధృవీకరించండి.'), 'info');
              return;
            }
            showAlert(card, 'authAlert', esc(login.error), 'danger');
            V.toast(login.error, 'error');
            return;
          }
          finish(login.user, state.next);
          return;
        }

        if (form.id === 'loginOtpForm') {
          e.preventDefault();
          const codeInput = form.elements.code;
          const code = codeInput.value.trim();
          if (!/^\d{6}$/.test(code)) {
            V.setErr(codeInput, 'Enter the 6-digit code.');
            V.toast(V.localized('Enter the 6-digit code.', '6 అంకెల కోడ్ నమోదు చేయండి.'), 'warn');
            return;
          }
          const res = V.store.loginOtp(card.dataset.otpEmail, code, state.role);
          if (!res.ok) {
            showAlert(card, 'authAlert', esc(res.error), 'danger');
            V.setErr(codeInput, res.error);
            return;
          }
          finish(res.user, state.next);
        }
      });
    }
  });

  /* ------------------------------------------------------------------ signup */
  function signupMarkup(next) {
    return '<h1>' + esc(t('auth.signupTitle')) + '</h1>' +
      '<p class="sub">' + esc(t('auth.signupSub')) + '</p>' +
      alertBox('authAlert') +
      '<form id="signupForm" novalidate>' +
      '<div class="field"><label for="suName">' + esc(t('common.name')) + '</label>' +
      '<input class="input" id="suName" name="name" type="text" autocomplete="name" placeholder="Ananya Reddy" required></div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="suEmail">' + esc(t('common.email')) + '</label><input class="input" id="suEmail" name="email" type="email" autocomplete="email" placeholder="name@example.com" required></div>' +
      '<div class="field"><label for="suPhone">' + esc(t('common.phone')) + '</label><input class="input" id="suPhone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="98765 43210" maxlength="10" required></div>' +
      '</div>' +
      pwField({ id: 'suPassword', name: 'password', label: t('common.password'), hint: V.localized('At least 8 characters, including a letter and a number.', 'కనీసం 8 అక్షరాలు, ఒక అక్షరం, ఒక సంఖ్య ఉండాలి.'), autocomplete: 'new-password' }) +
      pwField({ id: 'suConfirm', name: 'confirm', label: t('auth.confirmPassword'), autocomplete: 'new-password' }) +
      '<div class="declaration" style="margin-bottom:1rem"><label class="checkbox"><input type="checkbox" name="terms" id="suTerms" required><span>' + esc(t('auth.terms')) + '</span></label></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">' + esc(t('auth.createAccount')) + V.icon('arrowRight', 17) + '</button>' +
      '</form>' +
      '<p class="auth-foot">' + esc(t('auth.haveAccount')) + ' <a href="#/login">' + esc(t('auth.loginBtn')) + '</a></p>';
  }

  V.route('/signup', {
    title: 'Create account',
    render(ctx) {
      return authShell(signupMarkup(safeNext(ctx.query.next)));
    },
    mount(ctx) {
      const user = V.store.currentUser();
      if (user) { location.hash = user.role === 'admin' ? '#/admin' : '#/dashboard'; return; }
      const card = V.$('#authCard');
      if (!card) return;
      const next = safeNext(ctx.query.next);
      const base = signupMarkup(next);
      bindPw(card);

      card.addEventListener('click', e => {
        const back = e.target.closest('[data-back-signup]');
        if (back) { card.innerHTML = base; return; }
        const resend = e.target.closest('[data-resend="signup"]');
        if (resend) {
          const res = V.store.resendSignup(card.dataset.otpEmail);
          if (!res.ok) { showAlert(card, 'authAlert', esc(res.error), 'danger'); return; }
          card.dataset.otpCode = res.code;
          updateOtpCode(card, res.code);
          V.toast(V.localized('A new demo code has been generated.', 'కొత్త డెమో కోడ్ సృష్టించబడింది.'), 'success');
        }
      });

      card.addEventListener('submit', e => {
        const form = e.target;

        if (form.id === 'signupForm') {
          e.preventDefault();
          const res = V.validate(form, {
            name: [V.check.name('Full name')],
            email: [V.check.email],
            phone: [V.check.phone],
            password: [V.check.password],
            confirm: [v => (v === form.elements.password.value ? '' : 'Passwords do not match')],
            terms: [V.check.checked('Please accept the privacy policy and terms to continue.')]
          });
          if (!res.ok) {
            showAlert(card, 'authAlert', esc(V.localized('Please correct the highlighted fields.', 'దయచేసి గుర్తించిన ఫీల్డ్‌లను సరిచేయండి.')), 'danger');
            V.scrollToFirstError(form);
            return;
          }
          const r = V.store.signup(res.data);
          if (!r.ok && !r.needsVerify) {
            showAlert(card, 'authAlert', esc(r.error), 'danger');
            V.toast(r.error, 'error');
            return;
          }
          if (!r.ok && r.needsVerify) {
            V.toast(r.error, 'info', 6000);
          }
          showSignupOtp(r.email || res.data.email, r.demoCode);
          return;
        }

        if (form.id === 'signupOtpForm') {
          e.preventDefault();
          const codeInput = form.elements.code;
          const code = codeInput.value.trim();
          if (!/^\d{6}$/.test(code)) {
            V.setErr(codeInput, 'Enter the 6-digit code.');
            V.toast(V.localized('Enter the 6-digit code.', '6 అంకెల కోడ్ నమోదు చేయండి.'), 'warn');
            return;
          }
          const r = V.store.verifySignup(card.dataset.otpEmail, code);
          if (!r.ok) {
            showAlert(card, 'authAlert', esc(r.error), 'danger');
            V.setErr(codeInput, r.error);
            return;
          }
          V.toast(t('auth.signupSuccess'), 'success');
          location.hash = next || '#/dashboard';
        }
      });

      function showSignupOtp(email, code) {
        card.dataset.otpEmail = email;
        card.dataset.otpCode = code;
        card.innerHTML = otpForm({
          formId: 'signupOtpForm',
          title: t('auth.otpTitle'),
          sub: V.t('auth.otpSub', { email: email }),
          code: code,
          button: t('auth.otpBtn'),
          resend: 'signup',
          backAction: 'back-signup',
          backLabel: V.localized('Edit my details', 'నా వివరాలు సవరించండి')
        });
        const inp = V.$('#otpCode', card);
        if (inp) setTimeout(() => inp.focus(), 80);
      }
    }
  });

  function updateOtpCode(card, code) {
    const p = V.$('.auth-otp-demo p', card);
    if (p) p.textContent = V.t('auth.otpDemo', { code: code }) + ' — ' + V.localized('email and SMS delivery are simulated in this demo.', 'ఈ డెమోలో ఈమెయిల్, SMS పంపడం అనుకరించబడుతుంది.');
  }

  /* ------------------------------------------------------------------ forgot password */
  function forgotEmailMarkup() {
    return '<h1>' + esc(t('auth.forgotTitle')) + '</h1>' +
      '<p class="sub">' + esc(t('auth.forgotSub')) + '</p>' +
      alertBox('authAlert') +
      '<form id="forgotForm" novalidate>' +
      '<div class="field"><label for="fpEmail">' + esc(t('common.email')) + '</label>' +
      '<input class="input" id="fpEmail" name="email" type="email" autocomplete="email" placeholder="name@example.com" required></div>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">' + esc(t('auth.sendCode')) + V.icon('arrowRight', 17) + '</button>' +
      '</form>' +
      '<p class="auth-foot"><a href="#/login">' + esc(t('auth.backToSignIn')) + '</a></p>';
  }

  V.route('/forgot', {
    title: 'Reset password',
    render() { return authShell(forgotEmailMarkup()); },
    mount() {
      const user = V.store.currentUser();
      if (user) { location.hash = user.role === 'admin' ? '#/admin' : '#/dashboard'; return; }
      const card = V.$('#authCard');
      if (!card) return;
      const initial = forgotEmailMarkup();
      bindPw(card);

      card.addEventListener('click', e => {
        if (e.target.closest('[data-back-forgot]')) { card.innerHTML = initial; }
      });

      card.addEventListener('submit', e => {
        const form = e.target;

        if (form.id === 'forgotForm') {
          e.preventDefault();
          const res = V.validate(form, { email: [V.check.email] });
          if (!res.ok) { V.scrollToFirstError(form); return; }
          const r = V.store.requestOtp(res.data.email, 'reset');
          if (!r.exists) {
            showAlert(card, 'authAlert', esc(V.localized('No account was found for this email address. Check the address or create an account.', 'ఈ ఈమెయిల్‌కు ఖాతా కనుగొనబడలేదు. చిరునామా తనిఖీ చేయండి లేదా ఖాతా సృష్టించండి.')), 'danger');
            V.setErr(form.elements.email, 'No account found for this email.');
            return;
          }
          showReset(res.data.email, r.code);
          return;
        }

        if (form.id === 'resetForm') {
          e.preventDefault();
          const res = V.validate(form, {
            code: [V.check.required('Verification code'), v => (/^\d{6}$/.test(String(v)) ? '' : 'Enter the 6-digit code')],
            password: [V.check.password],
            confirm: [v => (v === form.elements.password.value ? '' : 'Passwords do not match')]
          });
          if (!res.ok) { V.scrollToFirstError(form); return; }
          const r = V.store.resetPassword(card.dataset.resetEmail, res.data.code, res.data.password);
          if (!r.ok) {
            showAlert(card, 'authAlert', esc(r.error), 'danger');
            V.setErr(form.elements.code, r.error);
            return;
          }
          card.innerHTML = '<div class="auth-success">' + V.icon('checkCircle', 40) +
            '<h1>' + esc(V.localized('Password updated', 'పాస్‌వర్డ్ అప్‌డేట్ అయింది')) + '</h1>' +
            '<p class="sub">' + esc(V.localized('Your password has been changed. Sign in with your new password.', 'మీ పాస్‌వర్డ్ మార్చబడింది. కొత్త పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.')) + '</p>' +
            '<a class="btn btn-primary btn-block btn-lg" href="#/login">' + esc(t('auth.loginBtn')) + '</a></div>';
          V.toast(V.localized('Password updated successfully.', 'పాస్‌వర్డ్ విజయవంతంగా అప్‌డేట్ అయింది.'), 'success');
        }
      });

      function showReset(email, code) {
        card.dataset.resetEmail = email;
        card.innerHTML = '<h1>' + esc(V.localized('Choose a new password', 'కొత్త పాస్‌వర్డ్ ఎంచుకోండి')) + '</h1>' +
          '<p class="sub">' + V.t('auth.otpSub', { email: email }) + '</p>' +
          alertBox('authAlert') + otpDemo(code) +
          '<form id="resetForm" novalidate>' +
          '<div class="field"><label for="fpCode">' + esc(V.localized('6-digit code', '6 అంకెల కోడ్')) + '</label>' +
          '<input class="input otp-input" id="fpCode" name="code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required></div>' +
          pwField({ id: 'fpPassword', name: 'password', label: t('auth.newPassword'), autocomplete: 'new-password', hint: V.localized('At least 8 characters, including a letter and a number.', 'కనీసం 8 అక్షరాలు, ఒక అక్షరం, ఒక సంఖ్య ఉండాలి.') }) +
          pwField({ id: 'fpConfirm', name: 'confirm', label: t('auth.confirmPassword'), autocomplete: 'new-password' }) +
          '<button class="btn btn-primary btn-block btn-lg mt-2" type="submit">' + esc(t('auth.resetBtn')) + '</button>' +
          '<div class="auth-inline"><button class="btn btn-ghost btn-sm" type="button" data-back-forgot>' + V.icon('arrowLeft', 15) + ' ' + esc(V.localized('Start over', 'మళ్లీ ప్రారంభించండి')) + '</button></div>' +
          '</form>';
        const inp = V.$('#fpCode', card);
        if (inp) setTimeout(() => inp.focus(), 80);
      }
    }
  });
})();
