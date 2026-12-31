/*!
 * Y 시스템 교사실 — 인증 게이트 (teacher-gate.js)  v1.0.0
 * ---------------------------------------------------------------------------
 * teacher.html에 들어오는 사람을 잠그고, 정식 Supabase Auth(Google OAuth) 세션 +
 * public.profiles.role(teacher|admin) 확인을 통과한 교사에게만 교사실을 연다.
 *
 *  · 로그인 전에는 body.auth-lock 이 교사실 본문(헤더·본문·드로어 등)을 전부 가린다.
 *  · 세션 확인은 sb.auth.getSession() → sb.auth.getUser()(Auth 서버에 JWT 검증) →
 *    profiles 본인 행 select(RLS profiles_self) 순서로 한다. 로컬 토큰만 믿지 않는다.
 *  · 무슨 이유든(스크립트 로드 실패·네트워크 오류·권한 없음·미로그인) 확인이 끝나지 않으면
 *    잠김을 유지한다(fail-closed). URL 파라미터로 게이트를 우회하는 길은 없다.
 *
 *  ⚠ 한계(정직한 보안 경계):
 *    이 게이트는 **클라이언트 사이드 잠금문**이다. 교사실 화면의 데이터(명렬·PIN·설정 등)는
 *    이 브라우저의 localStorage에 있고, HTML/JS는 누구나 내려받을 수 있으므로 개발자도구·
 *    소스 보기 앞에서는 우회 가능하다. 실제 데이터 보안 경계는 Supabase RLS이며,
 *    교사실 데이터를 서버(Supabase 테이블 + RLS)로 옮기기 전까지는 "무인증 UI 진입 차단"까지가
 *    이 정적 페이지가 할 수 있는 전부다.
 *
 *  · 공개 설정: window.YSYS_AUTH (assets/auth/supabase-config.js)
 *  · 의존: window.supabase (assets/auth/vendor/supabase-js-2.121.0.umd.js)
 *  · 부팅 접합: teacher.html 마지막 줄의 ysysTeacherBoot() → window.YsysTeacherGate.require(cb)
 *  · 자동 검증용 읽기 훅: window.__TEACHER_GATE__ (상태 조회·재시도·로그아웃만 있고 우회 없음)
 */
(function () {
  'use strict';

  var CFG = window.YSYS_AUTH || null;
  var STORAGE_FALLBACK = 'ysys.teacher.auth';
  var ROLE_LABEL = { teacher: '교사', admin: '관리자', student: '학생', guardian: '학부모' };

  /* 상태: checking | login | pupil-block | denied | error | module-error | ready */
  var STATE = {
    status: 'checking',
    reason: '',      /* login 안내: '' | 'expired' | 'oauth-failed' */
    detail: null,    /* denied/error 설명 문장 또는 기술 메모 */
    user: null,
    profile: null,
    account: ''
  };

  var sb = null;
  var bootStarted = false;
  var passCalled = false;
  var onPassCb = null;
  var globalBound = false;
  var authBound = false;
  var signingOut = false;
  var verifySeq = 0;
  var loggingIn = false;

  /* ---------------- 작은 도우미 ---------------- */
  function storageKey() { return (CFG && CFG.storageKey) || STORAGE_FALLBACK; }
  function homeHref() { return (CFG && CFG.studentHomeHref) || 'index.html?pupil=1'; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function cleanUrl() {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }
  function saveTabHint() {
    try {
      var t = new URLSearchParams(location.search).get('tab');
      if (t) sessionStorage.setItem('ysys_teacher_tab', t);
    } catch (e) {}
  }
  function hasPupilParam() {
    try {
      var p = new URLSearchParams(location.search).get('pupil');
      return p === '1' || p === 'true';
    } catch (e) { return false; }
  }
  /* URL에 OAuth 오류가 실려 돌아왔는지 — 문구는 쓰지 않고 존재 여부만 본다 */
  function hasUrlAuthError() {
    try {
      var s = new URLSearchParams(location.search);
      if (s.get('error') || s.get('error_code') || s.get('error_description')) return true;
      if (location.hash && location.hash.length > 1) {
        var h = new URLSearchParams(location.hash.slice(1));
        if (h.get('error') || h.get('error_code') || h.get('error_description')) return true;
      }
    } catch (e) {}
    return false;
  }
  function errText(err) {
    if (!err) return 'unknown';
    var s = '';
    try { s = String(err.message || err.msg || err.error_description || err.error || err); } catch (e) { s = 'error'; }
    return s.slice(0, 200);
  }
  function isAuthStatus(err) {
    var st = err && (err.status || err.statusCode);
    return st === 400 || st === 401 || st === 403;
  }

  /* ---------------- 렌더 ---------------- */
  function gateRoot() {
    var g = document.getElementById('tAuthGate');
    if (!g) {
      g = el('div');
      g.id = 'tAuthGate';
      g.setAttribute('role', 'dialog');
      g.setAttribute('aria-modal', 'true');
      g.setAttribute('aria-labelledby', 'tAuthGateTitle');
      document.body.appendChild(g);
    }
    return g;
  }

  function addMark(card) {
    var m = el('div', 't-gate-mark', 'Y');
    m.setAttribute('aria-hidden', 'true');
    card.appendChild(m);
  }
  function addTitle(card, text) {
    var h = el('h1', 't-gate-title', text);
    h.id = 'tAuthGateTitle';
    card.appendChild(h);
  }
  function addActions(card) {
    var a = el('div', 't-gate-actions');
    card.appendChild(a);
    return a;
  }
  function button(cls, label) {
    var b = el('button', 't-gate-btn ' + cls, label);
    b.type = 'button';
    return b;
  }
  function linkButton(cls, label) {
    var a = el('a', 't-gate-btn ' + cls, label);
    a.href = homeHref();
    return a;
  }

  function render() {
    var g = gateRoot();
    if (STATE.status === 'ready') {
      g.classList.add('t-gate-hide');
      g.setAttribute('hidden', '');
      var readyCard = document.getElementById('tAuthGateCard');
      if (readyCard) readyCard.textContent = '';
      return;
    }
    g.classList.remove('t-gate-hide');
    g.removeAttribute('hidden');
    g.setAttribute('aria-busy', STATE.status === 'checking' ? 'true' : 'false');

    var card = el('div', 't-gate-card');
    card.id = 'tAuthGateCard';
    var old = document.getElementById('tAuthGateCard');

    if (STATE.status === 'checking') {
      addMark(card);
      addTitle(card, '교사실');
      var sp = el('div', 't-gate-spin');
      sp.setAttribute('aria-hidden', 'true');
      card.appendChild(sp);
      card.appendChild(el('p', 't-gate-msg', '교사 확인 중…'));
      card.appendChild(el('p', 't-gate-note', '잠시만 기다려 주세요. 확인이 끝나면 교사실이 열려요.'));
    } else if (STATE.status === 'login') {
      addMark(card);
      addTitle(card, '교사실');
      card.appendChild(el('p', 't-gate-sub', 'Y 시스템 · 교사 전용'));
      card.appendChild(el('p', 't-gate-msg', '선생님, 환영해요.'));
      card.appendChild(el('p', 't-gate-note', '학교·개인 Google 계정으로 로그인하면 교사실이 열려요.'));
      if (STATE.reason === 'expired') card.appendChild(el('p', 't-gate-warn', '로그인이 만료됐어요. 다시 로그인해 주세요.'));
      else if (STATE.reason === 'oauth-failed') card.appendChild(el('p', 't-gate-warn', '로그인이 취소됐거나 끝나지 않았어요. 다시 시도해 주세요.'));

      var acts = addActions(card);
      var gb = button('t-gate-btn--google', '');
      var gi = el('span', 't-gate-gicon', 'G');
      gi.setAttribute('aria-hidden', 'true');
      gb.appendChild(gi);
      gb.appendChild(el('span', '', loggingIn ? 'Google 로그인 페이지로 이동 중…' : 'Google로 로그인'));
      gb.disabled = !!loggingIn;
      gb.setAttribute('data-gate-act', 'google');
      gb.addEventListener('click', function () { startGoogle(); });
      acts.appendChild(gb);
      acts.appendChild(linkButton('t-gate-btn--ghost', '← 학생 홈으로 돌아가기'));
      card.appendChild(el('p', 't-gate-foot', '교사 계정으로만 열 수 있어요. 학생은 학생 홈을 이용해 주세요.'));
    } else if (STATE.status === 'pupil-block') {
      addMark(card);
      addTitle(card, '교사실');
      card.appendChild(el('p', 't-gate-msg', '학생 화면에서는 교사실을 열 수 없어요.'));
      card.appendChild(el('p', 't-gate-note', '선생님 기기에서 교사실을 열어 주세요.'));
      var actsP = addActions(card);
      actsP.appendChild(linkButton('t-gate-btn--primary', '학생 홈으로 돌아가기'));
    } else if (STATE.status === 'denied') {
      addMark(card);
      addTitle(card, '교사실');
      card.appendChild(el('p', 't-gate-msg', '교사 계정으로만 접근할 수 있어요.'));
      if (STATE.account) {
        var chip = el('span', 't-gate-acct', STATE.account);
        chip.title = STATE.account;
        card.appendChild(chip);
      }
      card.appendChild(el('p', 't-gate-note', STATE.detail || '교사·관리자 계정으로 다시 로그인해 주세요.'));
      var actsD = addActions(card);
      var out = button('t-gate-btn--primary', '로그아웃');
      out.setAttribute('data-gate-act', 'logout');
      out.addEventListener('click', function () { signOutAndReload(); });
      actsD.appendChild(out);
      actsD.appendChild(linkButton('t-gate-btn--ghost', '학생 홈으로 돌아가기'));
    } else if (STATE.status === 'error') {
      addMark(card);
      addTitle(card, '교사실');
      card.appendChild(el('p', 't-gate-msg', '교사 확인 서버에 연결하지 못했어요.'));
      card.appendChild(el('p', 't-gate-note', '인터넷 연결을 확인한 뒤 다시 시도해 주세요. 확인되기 전에는 교사실이 열리지 않아요.'));
      var actsE = addActions(card);
      var re = button('t-gate-btn--primary', '다시 시도');
      re.setAttribute('data-gate-act', 'retry');
      re.addEventListener('click', function () { verify(); });
      actsE.appendChild(re);
      actsE.appendChild(linkButton('t-gate-btn--ghost', '학생 홈으로 돌아가기'));
    } else { /* module-error — 설정/스크립트를 못 불러옴 */
      addMark(card);
      addTitle(card, '교사실');
      card.appendChild(el('p', 't-gate-msg', '교사 인증 모듈을 불러오지 못했어요.'));
      card.appendChild(el('p', 't-gate-note', '인터넷 연결을 확인한 뒤 페이지를 새로고침해 주세요. 확인되기 전에는 교사실이 열리지 않아요.'));
      var actsM = addActions(card);
      var rr = button('t-gate-btn--primary', '다시 시도');
      rr.setAttribute('data-gate-act', 'reload');
      rr.addEventListener('click', function () { try { location.reload(); } catch (e) {} });
      actsM.appendChild(rr);
      actsM.appendChild(linkButton('t-gate-btn--ghost', '학생 홈으로 돌아가기'));
    }

    if (old && old.parentNode === g) g.replaceChild(card, old);
    else g.appendChild(card);
  }

  function setState(status, extra) {
    STATE.status = status;
    if (extra) { for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) STATE[k] = extra[k]; }
    render();
  }

  /* ---------------- 인증 흐름 ---------------- */
  function bindGlobal() {
    if (globalBound) return;
    globalBound = true;
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('#tSignOut') : null;
      if (t) { e.preventDefault(); signOutAndReload(); }
    });
    window.addEventListener('pageshow', function (ev) {
      if (ev && ev.persisted) { loggingIn = false; render(); }
    });
  }

  function bindAuth() {
    if (authBound || !sb) return;
    authBound = true;
    try {
      sb.auth.onAuthStateChange(function (event) {
        if (event === 'SIGNED_OUT' && STATE.status === 'ready' && !signingOut) {
          try { location.reload(); } catch (e) {}
        }
      });
    } catch (e) {}
  }

  function start() {
    bindGlobal();
    if (hasPupilParam()) { setState('pupil-block', { reason: 'pupil', detail: null }); return; }
    if (!CFG || !CFG.url || !CFG.publishableKey) { setState('module-error', { detail: 'config' }); return; }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') { setState('module-error', { detail: 'sdk' }); return; }
    try {
      sb = window.supabase.createClient(CFG.url, CFG.publishableKey, {
        auth: {
          storageKey: storageKey(),
          storage: window.localStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce'
        }
      });
    } catch (e) {
      sb = null;
      setState('module-error', { detail: 'client: ' + errText(e) });
      return;
    }
    bindAuth();
    verify();
  }

  function dropLocalSession() {
    try { if (sb) sb.auth.signOut({ scope: 'local' }).catch(function () {}); } catch (e) {}
    try {
      var base = storageKey();
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i);
        if (k && k.indexOf(base) === 0) localStorage.removeItem(k);
      }
      localStorage.removeItem('ysys.auth.teacher');
    } catch (e) {}
  }

  async function verify() {
    if (!sb) { start(); return; }
    var seq = ++verifySeq;
    setState('checking', { detail: null, reason: '' });

    var sres;
    try {
      sres = await sb.auth.getSession();
    } catch (e) {
      if (seq !== verifySeq) return;
      if (hasUrlAuthError()) { cleanUrl(); setState('login', { reason: 'oauth-failed', user: null, profile: null, detail: null }); }
      else setState('error', { detail: 'session: ' + errText(e) });
      return;
    }
    if (seq !== verifySeq) return;

    var session = sres && sres.data && sres.data.session;
    if (sres && sres.error && !session) {
      if (hasUrlAuthError()) { cleanUrl(); setState('login', { reason: 'oauth-failed', user: null, profile: null, detail: null }); }
      else setState('error', { detail: 'session: ' + errText(sres.error) });
      return;
    }
    if (!session || !session.access_token) {
      var oauthFailed = hasUrlAuthError();
      cleanUrl();
      setState('login', { reason: oauthFailed ? 'oauth-failed' : '', user: null, profile: null, detail: null, account: '' });
      return;
    }

    /* Auth 서버에 JWT를 직접 검증시킨다 — 로컬에 남은 토큰만 믿지 않는다 */
    var ure;
    try {
      ure = await sb.auth.getUser();
    } catch (e) {
      if (seq !== verifySeq) return;
      setState('error', { detail: 'user: ' + errText(e) });
      return;
    }
    if (seq !== verifySeq) return;
    if (ure && ure.error) {
      if (isAuthStatus(ure.error)) {
        dropLocalSession();
        setState('login', { reason: 'expired', user: null, profile: null, detail: null, account: '' });
      } else {
        setState('error', { detail: 'user: ' + errText(ure.error) });
      }
      return;
    }
    var user = ure && ure.data && ure.data.user;
    if (!user) {
      dropLocalSession();
      setState('login', { reason: 'expired', user: null, profile: null, detail: null, account: '' });
      return;
    }

    /* 역할 확인 — RLS(profiles_self)가 본인 행만 돌려준다 */
    var pres;
    try {
      pres = await sb.from('profiles').select('role,display_name,email').eq('id', user.id).maybeSingle();
    } catch (e) {
      if (seq !== verifySeq) return;
      setState('error', { detail: 'profile: ' + errText(e) });
      return;
    }
    if (seq !== verifySeq) return;
    if (pres && pres.error) {
      setState('error', { detail: 'profile: ' + errText(pres.error) });
      return;
    }
    decide(user, pres && pres.data);
  }

  function decide(user, profile) {
    var email = (profile && profile.email) || user.email || '';
    var isGoogle = (user.app_metadata && user.app_metadata.provider === 'google') ||
      (Array.isArray(user.identities) && user.identities.some(function (i) { return i && i.provider === 'google'; }));
    var allowed = (CFG.allowedRoles && CFG.allowedRoles.length) ? CFG.allowedRoles : ['teacher', 'admin'];
    /* 역할을 먼저 본다 — 학생·학부모 계정에는 그 역할에 맞는 안내를 준다 */
    if (profile && allowed.indexOf(profile.role) < 0) {
      var rl = ROLE_LABEL[profile.role] || String(profile.role || '알 수 없음');
      setState('denied', {
        user: user, profile: profile, account: email,
        detail: '지금 로그인한 계정은 ‘' + rl + '’ 계정이에요. 교사·관리자 계정으로 다시 로그인해 주세요.'
      });
      return;
    }
    if (CFG.requireGoogle && !isGoogle) {
      setState('denied', {
        user: user, profile: profile || null, account: email,
        detail: '교사 로그인은 Google 계정으로만 열 수 있어요. Google 계정으로 다시 로그인해 주세요.'
      });
      return;
    }
    if (!profile) {
      setState('denied', {
        user: user, profile: null, account: email,
        detail: '이 계정에 연결된 교사 프로필이 없어요. 운영 Y 시스템에서 교사로 등록된 계정인지 확인해 주세요.'
      });
      return;
    }
    grant(user, profile, email);
  }

  function decorateHeader(profile, email) {
    var chip = document.getElementById('tAcct');
    if (chip) {
      var nm = (profile && profile.display_name) || '';
      chip.textContent = '👤 ' + (nm || email || '교사');
      chip.title = email || nm || '';
      chip.hidden = false;
    }
    var out = document.getElementById('tSignOut');
    if (out) out.hidden = false;
  }

  function grant(user, profile, email) {
    STATE.status = 'ready';
    STATE.user = user;
    STATE.profile = profile;
    STATE.account = email;
    STATE.reason = '';
    STATE.detail = null;

    saveTabHint();   /* ?tab=… 은 OAuth 왕복에서 사라지므로 sessionStorage로 넘긴다 */
    cleanUrl();      /* ?code=·#access_token= 정리 */
    try { localStorage.setItem('ysys.auth.teacher', '1'); } catch (e) {}
    render();        /* 게이트 숨김 */
    document.body.classList.remove('auth-lock');
    decorateHeader(profile, email);

    if (onPassCb && !passCalled) {
      passCalled = true;
      var cb = onPassCb;
      onPassCb = null;
      try { cb(); } catch (e) { try { console.error(e); } catch (_) {} }
    }
  }

  async function startGoogle() {
    if (loggingIn) return;
    if (!sb) { try { location.reload(); } catch (e) {} return; }
    saveTabHint();
    loggingIn = true;
    render();
    try {
      var res = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: location.origin + location.pathname,   /* 쿼리·해시 없이 teacher.html 로만 돌아온다 */
          queryParams: { prompt: 'select_account' }
        }
      });
      if (res && res.error) {
        loggingIn = false;
        setState('error', { detail: 'oauth: ' + errText(res.error) });
        return;
      }
    } catch (e) {
      loggingIn = false;
      setState('error', { detail: 'oauth: ' + errText(e) });
    }
  }

  async function signOutAndReload() {
    if (signingOut) return;
    signingOut = true;
    try { if (sb) await sb.auth.signOut(); } catch (e) {}
    dropLocalSession();
    try { sessionStorage.removeItem('ysys_teacher_tab'); } catch (e) {}
    try { location.reload(); } catch (e) { try { location.href = location.pathname; } catch (_) {} }
  }

  /* ---------------- 공개 진입점 ---------------- */
  function requireGate(cb) {
    if (typeof cb === 'function') onPassCb = cb;
    if (!bootStarted) {
      bootStarted = true;
      try { start(); } catch (e) { setState('module-error', { detail: 'boot: ' + errText(e) }); }
    }
    if (STATE.status === 'ready' && onPassCb && !passCalled) {
      passCalled = true;
      var f = onPassCb;
      onPassCb = null;
      try { f(); } catch (e) { try { console.error(e); } catch (_) {} }
    }
    return STATE.status;
  }

  window.YsysTeacherGate = {
    version: '1.0.0',
    require: requireGate,
    isReady: function () { return STATE.status === 'ready'; }
  };

  /* 자동 검증용 읽기/재시도 훅 — 상태 조회·재시도·로그아웃뿐, 통과를 위조하는 길은 없다 */
  window.__TEACHER_GATE__ = {
    version: '1.0.0',
    get status() { return STATE.status; },
    snapshot: function () {
      return {
        status: STATE.status,
        reason: STATE.reason || null,
        detail: STATE.detail || null,
        account: STATE.account || null,
        email: (STATE.user && STATE.user.email) || null,
        role: (STATE.profile && STATE.profile.role) || null,
        locked: document.body.classList.contains('auth-lock'),
        passed: STATE.status === 'ready'
      };
    },
    retry: function () { return verify(); },
    signOut: function () { return signOutAndReload(); }
  };

  /* 스크립트가 본문을 다 읽기 전에 실행돼도(body.auth-lock 정적 유지) 문제없게,
     게이트 시작은 require() 호출(teacher.html 부팅 접점) 때 한다. */
})();
