/* ============================================================================
 * games/_shared/arcade_client.js — Y 아케이드 중앙 문항 풀 공용 클라이언트 (`arcade-bank-v1`)
 *
 * 정본 API (Vercel, ysystem 저장소)
 *   POST /api/arcade/questions  { subject, grade, difficulty?, unit?, unit_name?, semester?, types?, count, excludeIds? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questions:[{ id, subject, grade, semester, unitId, unitNo,
 *         unitName?, type:'객관식'|'OX'|'단답형', difficulty:'하'|'중'|'상', text, answerMode:'choice'|'ox'|'text',
 *         choices:[{ id, text }], answerCheck?:{ alg:'sha256-v1', salt, hash } }],
 *         unit, unitName, units:[{ unitId, unitNo, unitName, semester }], count, poolTotal, poolAvailable, fallbackUsed }
 *     ※ 정답·해설·is_answer 는 내려오지 않는다.
 *   POST /api/arcade/check     { questionId, answer, sessionId?, attempt?, maxAttempts?, attemptToken? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questionId, correct, firstTry, attempt, maxAttempts,
 *         canRetry, reveal:'solved'|'retry'|'final', explanation,
 *         correctAnswer, correctAnswerText, attemptToken }
 *
 * 즉시 채점 (`sha256-v1`) — 객관식·OX 문항은 서버 왕복 없이 0.01초 안에 판정한다.
 *   · 문항에 `answerCheck: { alg:'sha256-v1', salt, hash }` 가 있으면 Web Crypto 로
 *     `SHA-256( UTF-8( `${salt}:${normalizeChoiceKey(answer)}` ) )` 를 계산해 `hash` 와 비교한다.
 *   · normalizeChoiceKey(value) — ① Unicode NFC ② 모든 공백 제거 ③ 대문자
 *     ④ OX 표기 동치(○·ㅇ·true·맞다… → O, ×·false·아니다… → X).
 *     객관식은 `choice.id`(A~D) 를 보내는 것이 정석. 보기 본문을 보내도 같은 보기의 id 로 바꿔 해시한다.
 *   · `answerCheck` 가 없는 문항(단답형 `text`)이나 Web Crypto 를 쓸 수 없는 환경은 자동으로
 *     POST /api/arcade/check 로 폴백한다. 같은 문항을 다시 도전(retry)해도 같은 해시로 즉시 판정한다.
 *   · 즉시 채점 응답: { ok:true, local:true, questionId, correct, firstTry, attempt, maxAttempts,
 *     canRetry, reveal, explanation:'', correctAnswer, correctAnswerText, local:true }
 *     (해설은 응답에 없으므로 빈 문자열 — 해설이 필요하면 서버 채점 경로를 쓰면 된다.)
 *
 * 게임(별빛 서바이벌 · 슬라임 머지 · 보물 낚시왕)에 붙이는 순서
 *   1) HTML 에서 이 파일을 먼저 읽는다:  <script src="../_shared/arcade_client.js"></script>
 *   2) YSYSArcadeBank.configure({ baseUrl: 'https://ysystem-eight.vercel.app' });
 *      (같은 출처에서 서빙하면 baseUrl: '' — 기본값은 위 운영 주소)
 *   3) const r = await YSYSArcadeBank.nextQuestion({ subject: '수학', grade: 3 });
 *      r.ok 이면 r.question — subject 는 '수학'/'과학'/'사회'/'영어' 또는 'math'/'science'/'social'/'english'.
 *   4) 화면 그리기
 *      · answerMode 'choice' — question.choices(보기 {id,text})를 버튼으로. 답으로 보낼 값은 choice.id
 *      · answerMode 'ox'     — O / X 버튼. 답으로 보낼 값은 'O' 또는 'X'
 *      · answerMode 'text'   — 입력칸. 입력한 글자를 그대로
 *   5) const res = await YSYSArcadeBank.checkAnswer({ questionId: question.id, question, answer });
 *      · question(또는 answerCheck)을 함께 넘기면 answerCheck 가 있을 때 즉시 로컬 채점,
 *        없으면 자동으로 서버 POST /api/arcade/check 로 폴백한다. (questionId 만 넘기는 구버전 호출도 그대로 동작)
 *      · res.correct — 정답 여부
 *      · res.explanation — 1줄 해설(오답에도 내려온다)
 *      · res.canRetry 가 true 면 "한 번 더 도전" 버튼 → 같은 question.id 로 다시 checkAnswer()
 *        (attemptToken 을 헬퍼가 기억하므로 서버가 2번째 도전으로 센다)
 *      · res.reveal === 'final' 이면 res.correctAnswerText 로 최종 정답을 보여 준다
 *      · res.firstTry — 1번째 도전에서 맞혔는지(보상·기록용)
 *   6) 게임 내장 문항 형식 { q, choices[], a, ex } 를 쓰던 곳은 `a`·`ex` 대신 위 checkAnswer 응답을 쓴다.
 *      (중앙 문항에는 정답 index 가 없다 — 로컬 채점 금지)
 *
 * 세션·도전 상태
 *   · sessionId 는 익명 임의 문자열(개인정보 0). sessionStorage 에 유지한다(없으면 메모리).
 *   · 문항별 도전 횟수·attemptToken 도 sessionStorage 에 둔다(새로고침해도 재도전 상태 유지).
 *   · 실패해도 throw 하지 않고 { ok:false, code, message } 를 돌려준다 — 게임은 내장 문항으로 폴백하면 된다.
 *
 * 공용화(v1.2 통합) — games/slime · crypto · fishing · survivor 가 모두 같은 파일을 읽는다.
 *   · 게임별 차이는 configure({ baseUrl, fetch, sessionId, storage, recentKey, prefetch }) 옵션으로만 둔다.
 *     예) recentKey: 'ysys.arcade.recentQids.fishing' / prefetch: { initial: 40, refillBelow: 12, maxUsed: 200, maxExclude: 300 }
 *     (기본값은 v1.2: initial 40 · refillBelow 12 · maxUsed 200 · maxExclude 300 · recentMax 200 · maxBatch 50)
 *   · sha256-v1 즉시 채점 · formatMathHTML() 세로 분수 · 오프라인(서버 실패) 폴백을 그대로 유지한다.
 *
 * v1.1 — 0ms 프리페치 큐 (과목·학년·단원·유형별)
 *   · prefetchWarm(options)   최초 40문항 선로드(이미 12문항 초과로 차 있으면 즉시 반환). 응답의 units 도 보관.
 *   · takeQuestion(options)   큐에서 **동기로 즉시 pop** → { ok:true, question, cached:true, queueLeft } | { ok:false, code:'empty' }.
 *                             꺼낸 뒤 잔량이 12문항 이하이면 백그라운드에서 비동기 자동 보충(초기 40 수준).
 *   · nextQuestion(options)   큐에 문항이 있으면 Promise.resolve(마이크로태스크)로 즉시 반환 + 백그라운드 보충,
 *                             큐가 비었으면 선로드/inflight 를 기다렸다가 꺼낸다. (기존 API 그대로 호환)
 *   · prefetchState(options)  { key, count, inflight, used, hits, misses, refills, lastStatus, units }
 *   · clearPrefetch(options?) 해당 key(또는 전체) 큐를 비운다.
 *   · 낸 문항 id 는 key 별 used 에 쌓고, configure({ recentKey }) 의 localStorage 에 최근 200개를 남겨
 *     다음 보충 요청의 excludeIds(최대 300개)로 보낸다(중복 출제 방지 · 새 판에서도 반복 완화).
 *
 * v1.1 — 초등학생용 세로 분수·수학 표기 렌더러 (DB 문항 풀은 그대로, 프론트 렌더링만 변환)
 *   · formatMathHTML(rawText)  HTML escape 선행(XSS 안전) → 수학 표기 변환 후 HTML 문자열 반환.
 *       - 대분수 `2 3/4`, `2와 3/4`, `3과 2/5` → <span class="ys-mixed"><span class="ys-whole">2</span><span class="ys-frac">…
 *       - 진분수·가분수 `3/4`, `7/5`, `12/15` → <span class="ys-frac"><span class="ys-num">3</span><span class="ys-den">4</span></span>
 *       - 유니코드 분수 ½ ⅓ ⅔ ¼ ¾ ⅕ … → 같은 세로 분수. `1½` → 대분수.
 *       - 초등 보조: cm2→cm², m2→m², cm3→cm³, m3→m³, km2/km3, 숫자 사이 `*`→` × `.
 *       - 오탐 방지: O/X·A/B·URL·2026/12/30·1/2/3·12/30(수)·km/h·m/s·g/cm³·3개/4명 은 그대로 둔다.
 *   · injectMathStyles(doc?)  <style id="ysys-math-style"> 1회 주입(세로 분수 CSS: 2px 가로선, 0.82em 분자/분모, vertical-align:middle).
 * ========================================================================== */
(function (root) {
  'use strict';

  var SPEC = {
    bank: 'arcade-bank-v1',
    version: 1,
    defaultBaseUrl: 'https://ysystem-eight.vercel.app',
    paths: { questions: '/api/arcade/questions', check: '/api/arcade/check' },
    subjects: { math: '수학', science: '과학', social: '사회', english: '영어' },
    answerCheckAlg: 'sha256-v1'
  };

  var OX_TRUE = { 'O': 1, '○': 1, 'ㅇ': 1, 'TRUE': 1, 'T': 1, 'YES': 1, '맞다': 1, '맞음': 1, '예': 1 };
  var OX_FALSE = { 'X': 1, '×': 1, 'FALSE': 1, 'F': 1, 'NO': 1, '아니다': 1, '틀림': 1, '아니오': 1, '아니요': 1 };

  /** 정답·선택 키 정규화 — 서버 src/lib/arcade/answer_check.ts normalizeChoiceKey 와 1:1 같은 규칙. */
  function normalizeChoiceKey(value) {
    var s = String(value === undefined || value === null ? '' : value);
    try { if (typeof s.normalize === 'function') s = s.normalize('NFC'); } catch { /* 구형 환경 */ }
    s = s.replace(/\s+/g, '').toUpperCase();
    if (Object.prototype.hasOwnProperty.call(OX_TRUE, s)) return 'O';
    if (Object.prototype.hasOwnProperty.call(OX_FALSE, s)) return 'X';
    return s;
  }

  function subtleAvailable() {
    return !!(root.crypto && root.crypto.subtle && typeof root.crypto.subtle.digest === 'function'
      && typeof root.TextEncoder === 'function');
  }

  function isAnswerCheck(v) {
    return !!(v && typeof v === 'object' && v.alg === SPEC.answerCheckAlg
      && typeof v.salt === 'string' && v.salt.length >= 8
      && typeof v.hash === 'string' && /^[0-9a-fA-F]{64}$/.test(v.hash));
  }

  /** SHA-256(UTF-8(text)) → 소문자 hex 64자. Web Crypto 불가면 null Promise. */
  function sha256Hex(text) {
    if (!subtleAvailable()) return Promise.resolve(null);
    try {
      var bytes = new root.TextEncoder().encode(text);
      return root.crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
        var arr = new Uint8Array(buf), out = '';
        for (var i = 0; i < arr.length; i++) out += ('0' + arr[i].toString(16)).slice(-2);
        return out;
      }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  /** 객관식: 보기 id(대소문자·공백 무시) 또는 보기 본문 → 보기 id 정규화 키 */
  function resolveChoiceKey(question, answer) {
    var key = normalizeChoiceKey(answer);
    if (!question || question.answerMode !== 'choice' || !Array.isArray(question.choices)) return key;
    var byText = null;
    for (var i = 0; i < question.choices.length; i++) {
      var c = question.choices[i];
      if (!c || c.id === undefined || c.id === null) continue;
      var cid = normalizeChoiceKey(c.id);
      if (cid === key) return cid;
      if (byText === null && c.text !== undefined && normalizeChoiceKey(c.text) === key) byText = cid;
    }
    return byText !== null ? byText : key;
  }

  function findCorrectChoice(check, question) {
    if (!question || !Array.isArray(question.choices) || question.choices.length === 0) return Promise.resolve(null);
    var list = [], hashes = [];
    for (var i = 0; i < question.choices.length; i++) {
      var c = question.choices[i];
      if (!c || c.id === undefined || c.id === null) continue;
      list.push(c);
      hashes.push(sha256Hex(check.salt + ':' + normalizeChoiceKey(c.id)));
    }
    if (list.length === 0) return Promise.resolve(null);
    return Promise.all(hashes).then(function (got) {
      var target = String(check.hash).toLowerCase();
      for (var j = 0; j < got.length; j++) {
        if (got[j] && got[j] === target) return list[j];
      }
      return null;
    });
  }

  var SESSION_KEY = 'ysys.arcade.bank.session.v1';
  var ATTEMPTS_KEY = 'ysys.arcade.bank.attempts.v1';

  var cfg = {
    baseUrl: SPEC.defaultBaseUrl,
    fetchImpl: null,
    sessionId: null,
    storage: undefined
  };
  var mem = {};
  var attempts = null;
  var queue = [];
  var usedIds = [];
  var loaded = false;

  function defaultFetch() {
    if (typeof root.fetch === 'function') return root.fetch.bind(root);
    return null;
  }

  function storage() {
    if (cfg.storage === null) return null;
    if (cfg.storage && typeof cfg.storage.getItem === 'function') return cfg.storage;
    try {
      if (root.sessionStorage) return root.sessionStorage;
    } catch { /* 접근 금지 환경 */ }
    return null;
  }

  function storeGet(key) {
    var s = storage();
    if (s) {
      try { var v = s.getItem(key); if (v !== null && v !== undefined) return v; } catch { /* 무시 */ }
    }
    return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
  }

  function storeSet(key, value) {
    mem[key] = value;
    var s = storage();
    if (s) {
      try { s.setItem(key, value); } catch { /* 무시 */ }
    }
  }

  function randomId() {
    var rnd = '';
    try {
      if (root.crypto && typeof root.crypto.getRandomValues === 'function') {
        var buf = new Uint8Array(6);
        root.crypto.getRandomValues(buf);
        for (var i = 0; i < buf.length; i++) rnd += ('0' + buf[i].toString(16)).slice(-2);
      }
    } catch { /* 무시 */ }
    if (!rnd) rnd = Math.random().toString(36).slice(2, 10);
    return 'arcade-' + Date.now().toString(36) + '-' + rnd;
  }

  function ensureSession() {
    if (cfg.sessionId) return cfg.sessionId;
    var existing = storeGet(SESSION_KEY);
    if (!existing || !/^[A-Za-z0-9_.:-]{1,64}$/.test(existing)) {
      existing = randomId();
      storeSet(SESSION_KEY, existing);
    }
    cfg.sessionId = existing;
    return cfg.sessionId;
  }

  function loadAttempts() {
    if (loaded) return;
    loaded = true;
    attempts = {};
    var raw = storeGet(ATTEMPTS_KEY);
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) attempts = parsed;
    } catch { attempts = {}; }
  }

  function saveAttempts() {
    var out = {};
    for (var key in attempts) {
      if (!Object.prototype.hasOwnProperty.call(attempts, key)) continue;
      var item = attempts[key];
      if (item && (item.attempt || item.token)) out[key] = item;
    }
    storeSet(ATTEMPTS_KEY, JSON.stringify(out));
  }

  function trimBase(url) {
    return String(url || '').replace(/\/+$/, '');
  }

  function endpoint(path) {
    return trimBase(cfg.baseUrl) + path;
  }

  function postJson(path, body) {
    var doFetch = cfg.fetchImpl || defaultFetch();
    if (!doFetch) {
      return Promise.resolve({ ok: false, bank: SPEC.bank, code: 'network_error', message: 'fetch 를 쓸 수 없습니다.' });
    }
    var payload = {};
    for (var key in body) {
      if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined && body[key] !== null) {
        payload[key] = body[key];
      }
    }
    return doFetch(endpoint(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (data && typeof data === 'object') {
          if (res.ok) return data;
          if (data.ok === false) return data;
        }
        return {
          ok: false,
          bank: SPEC.bank,
          code: (data && data.code) || (res.ok ? 'invalid_response' : 'network_error'),
          message: (data && data.message) || ('문항 서버 오류 (' + res.status + ')')
        };
      });
    }).catch(function () {
      return { ok: false, bank: SPEC.bank, code: 'network_error', message: '문항 서버에 연결하지 못했습니다.' };
    });
  }

  /* 제외 목록 합치기 — 뒤에 올수록 최신. 최근 것부터 최대 maxExclude(300)개를 남긴다. */
  function mergeExclude(a, b, c) {
    var all = (a || []).concat(b || [], c || []);
    var out = [];
    var seen = {};
    for (var i = all.length - 1; i >= 0; i--) {
      var id = all[i];
      if (typeof id !== 'string' || !id || seen[id]) continue;
      if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(id)) continue;
      seen[id] = true;
      out.push(id);
      if (out.length >= PREFETCH.maxExclude) break;
    }
    out.reverse();
    return out;
  }

  /* ==========================================================================
   * 0ms 프리페치 큐 (v1.2)
   *   key = 과목|학년|단원|단원명|학기|난이도|유형  → key 별 대기열·사용목록을 따로 둔다.
   *   · 최초 40문항 선로드(initial 40 · 배치 최대 50) · 잔량 12 이하에서 자동 보충(refillBelow 12)
   *   · 최근 푼 문항 ID 는 localStorage[recentKey] 에 최대 200개 보관 → 다음 배치 요청 excludeIds(최대 300)로 전달
   *   · 풀 전체가 제외 목록에 걸려 빈 응답이 오면 최근 목록·사용 목록을 한 번 비우고 재요청(순환)
   * ========================================================================== */
  var PREFETCH = { initial: 40, refillBelow: 12, maxUsed: 200, maxExclude: 300, recentMax: 200, maxBatch: 50, maxStores: 4, failCooldownMs: 8000 };
  var pq = {};
  var pqOrder = [];
  var recentKey = null;
  var recentPersist = [];

  function loadRecentPersist() {
    recentPersist = [];
    if (!recentKey) return;
    try {
      var raw = root.localStorage ? root.localStorage.getItem(recentKey) : null;
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) recentPersist = arr.filter(function (x) { return typeof x === 'string' && x; }).slice(-PREFETCH.recentMax);
    } catch (e) { recentPersist = []; }
  }
  function saveRecentPersist() {
    if (!recentKey) return;
    try { root.localStorage.setItem(recentKey, JSON.stringify(recentPersist.slice(-PREFETCH.recentMax))); } catch (e) { /* 저장 실패는 무시 */ }
  }
  function rememberRecent(id) {
    if (!recentKey || typeof id !== 'string' || !id) return;
    var i = recentPersist.indexOf(id);
    if (i >= 0) recentPersist.splice(i, 1);
    recentPersist.push(id);
    if (recentPersist.length > PREFETCH.recentMax) recentPersist = recentPersist.slice(-PREFETCH.recentMax);
    saveRecentPersist();
  }
  function clearRecentPersist() {
    recentPersist = [];
    try { if (recentKey && root.localStorage) root.localStorage.removeItem(recentKey); } catch (e) { /* 무시 */ }
  }

  function prefetchKey(options) {
    var o = options || {};
    var types = Array.isArray(o.types) ? o.types.slice().sort().join(',') : String(o.types || '');
    return [String(o.subject || ''), Number(o.grade || 0), String(o.unit || ''), String(o.unitName || ''),
      String(o.semester || ''), String(o.difficulty || ''), types].join('|');
  }

  function getPrefetchStore(key, create) {
    var st = pq[key];
    if (st) return st;
    if (!create) return null;
    st = {
      key: key, items: [], queued: {}, used: [], inflight: null, units: [],
      lastStatus: 'idle', lastError: null, lastTryAt: 0,
      hits: 0, misses: 0, refills: 0, received: 0, retriedExhaust: false
    };
    pq[key] = st;
    pqOrder.push(key);
    while (pqOrder.length > PREFETCH.maxStores) {
      var old = pqOrder.shift();
      if (old !== key) delete pq[old];
    }
    return st;
  }

  function prefetchQuery(options, count, used) {
    var o = options || {};
    return {
      subject: o.subject,
      grade: o.grade,
      difficulty: o.difficulty,
      unit: o.unit,
      unitName: o.unitName,
      semester: o.semester,
      types: o.types,
      count: count,
      excludeIds: mergeExclude(used || [], recentPersist, o.excludeIds || [])
    };
  }

  function prefetchRefill(key, st, options, count) {
    if (st.inflight) return st.inflight;
    var want = Math.max(1, Math.min(PREFETCH.maxBatch, count || PREFETCH.initial));
    st.lastStatus = 'pending';
    st.lastTryAt = Date.now();
    st.refills++;
    var p = postJson(SPEC.paths.questions, prefetchQuery(options, want, st.used)).then(function (data) {
      st.inflight = null;
      if (!data || data.ok !== true || !Array.isArray(data.questions)) {
        st.lastStatus = (data && data.code) || 'empty';
        st.lastError = (data && data.message) || null;
        return { ok: false, code: st.lastStatus, message: st.lastError || '문항을 불러오지 못했습니다.', units: st.units || [] };
      }
      if (Array.isArray(data.units) && data.units.length) st.units = data.units.slice();
      st.lastStatus = 'ok';
      st.lastError = null;
      var added = 0;
      for (var i = 0; i < data.questions.length; i++) {
        var q = data.questions[i];
        if (!q || !q.id) continue;
        if (st.queued[q.id] || st.used.indexOf(q.id) >= 0) continue;
        if (recentPersist.indexOf(q.id) >= 0) continue;   /* 서버가 제외 목록을 무시해도 최근 문항은 다시 넣지 않는다 */
        st.items.push(q);
        st.queued[q.id] = true;
        added++;
      }
      st.received += data.questions.length;
      if (added === 0 && st.items.length === 0) {
        /* 풀 전체가 최근 제외 목록에 걸려 빈 응답 → 최근 목록·사용 목록을 비우고 한 번만 다시 요청(순환) */
        if (!st.retriedExhaust) {
          st.retriedExhaust = true;
          clearRecentPersist();
          st.used = [];
          return prefetchRefill(key, st, options, count);
        }
        st.lastStatus = 'empty';
        return { ok: false, code: 'empty', key: key, message: '조건에 맞는 문항이 없습니다.', units: st.units || [], count: 0 };
      }
      if (added > 0) st.retriedExhaust = false;
      return {
        ok: true, bank: data.bank || SPEC.bank, cached: true, key: key, queued: added, count: st.items.length,
        units: st.units || (Array.isArray(data.units) ? data.units : []),
        poolTotal: data.poolTotal, poolAvailable: data.poolAvailable
      };
    }, function (e) {
      st.inflight = null;
      st.lastStatus = 'network_error';
      st.lastError = String(e && e.message || e);
      return { ok: false, code: 'network_error', message: st.lastError, units: st.units || [] };
    });
    st.inflight = p;
    return p;
  }

  function prefetchFill(key, st, options) {
    /* 잔량이 refillBelow 이하일 때 initial 수준까지 채운다 */
    var count = Math.max(PREFETCH.refillBelow, PREFETCH.initial - st.items.length);
    return prefetchRefill(key, st, options, count);
  }

  function prefetchWarmImpl(options) {
    options = options || {};
    var key = prefetchKey(options);
    var st = getPrefetchStore(key, true);
    if (st.inflight) return st.inflight;
    if (st.lastStatus === 'ok') {
      if (st.items.length > PREFETCH.refillBelow) {
        return Promise.resolve({ ok: true, cached: true, key: key, queued: 0, count: st.items.length, units: st.units || [] });
      }
      if (st.items.length > 0) return prefetchFill(key, st, options);
      /* 풀이 바닥난 경우 — 같은 실패를 연달아 반복하지 않도록 잠시 쿨다운 */
      if (Date.now() - st.lastTryAt < PREFETCH.failCooldownMs) {
        return Promise.resolve({ ok: false, code: 'empty', key: key, count: 0, units: st.units || [] });
      }
      return prefetchRefill(key, st, options, Math.max(PREFETCH.initial, Math.min(PREFETCH.maxBatch, Number(options.count) || 0)));
    }
    if ((st.lastStatus === 'network_error' || st.lastStatus === 'empty' || st.lastStatus === 'invalid_response')
      && Date.now() - st.lastTryAt < PREFETCH.failCooldownMs && st.items.length === 0) {
      return Promise.resolve({ ok: false, code: st.lastStatus, key: key, message: st.lastError, count: 0, units: st.units || [] });
    }
    return prefetchRefill(key, st, options, Math.max(PREFETCH.initial, Math.min(PREFETCH.maxBatch, Number(options.count) || 0)));
  }

  function takeQuestionImpl(options) {
    options = options || {};
    var key = prefetchKey(options);
    var st = getPrefetchStore(key, false);
    if (!st) return { ok: false, code: 'empty', key: key, queueLeft: 0 };
    var extra = Array.isArray(options.excludeIds) ? options.excludeIds : null;
    var q = null;
    while (st.items.length) {
      var cand = st.items.shift();
      delete st.queued[cand.id];
      if ((extra && extra.indexOf(cand.id) >= 0) || recentPersist.indexOf(cand.id) >= 0) {
        st.used.push(cand.id);
        if (st.used.length > PREFETCH.maxUsed) st.used.shift();
        continue;
      }
      q = cand;
      break;
    }
    if (!q) { st.misses++; st.lastStatus = st.lastStatus === 'ok' ? 'empty' : st.lastStatus; return { ok: false, code: 'empty', key: key, queueLeft: 0 }; }
    st.used.push(q.id);
    if (st.used.length > PREFETCH.maxUsed) st.used.shift();
    rememberRecent(q.id);
    st.hits++;
    var left = st.items.length;
    if (left <= PREFETCH.refillBelow && !st.inflight) {
      try { prefetchFill(key, st, options); } catch (e) { /* 백그라운드 보충 실패는 무시 */ }
    }
    return { ok: true, question: q, cached: true, key: key, queueLeft: left, refilling: left <= PREFETCH.refillBelow };
  }

  /* ==========================================================================
   * 초등학생용 세로 분수·수학 표기 렌더러 (v1.1) — HTML escape 선행(XSS 안전)
   * ========================================================================== */
  var YS_MATH_STYLE_ID = 'ysys-math-style';
  var YS_MATH_CSS = [
    '.ys-frac{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:middle;font-size:.82em;line-height:1.06;margin:0 .18em 0 .14em;text-align:center;letter-spacing:0;text-indent:0;font-style:normal;white-space:nowrap}',
    '.ys-frac>.ys-num,.ys-frac>.ys-den{display:block;padding:0 .24em;line-height:1.12}',
    '.ys-frac>.ys-num{border-bottom:2px solid currentColor;padding-bottom:.05em}',
    '.ys-frac>.ys-den{padding-top:.05em}',
    '.ys-mixed{display:inline-flex;align-items:center;vertical-align:middle;gap:.1em;line-height:1.05;margin:0 .18em 0 .1em;white-space:nowrap}',
    '.ys-mixed>.ys-whole{font-size:1em;line-height:1}',
    '.ys-mixed>.ys-frac{font-size:.84em;margin:0}'
  ].join('\n');

  function injectMathStyles(doc) {
    try {
      doc = doc || (typeof document !== 'undefined' ? document : null);
      if (!doc || !doc.head) return false;
      if (doc.getElementById(YS_MATH_STYLE_ID)) return true;
      var st = doc.createElement('style');
      st.id = YS_MATH_STYLE_ID;
      st.textContent = YS_MATH_CSS;
      doc.head.appendChild(st);
      return true;
    } catch (e) { return false; }
  }

  function escapeMathHTML(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (m) {
      return m === '&' ? '&amp;' : m === '<' ? '&lt;' : m === '>' ? '&gt;' : m === '"' ? '&quot;' : '&#39;';
    });
  }

  var UNI_FRAC = {
    '\u00BD': [1, 2], '\u2153': [1, 3], '\u2154': [2, 3], '\u00BC': [1, 4], '\u00BE': [3, 4],
    '\u2155': [1, 5], '\u2156': [2, 5], '\u2157': [3, 5], '\u2158': [4, 5],
    '\u2159': [1, 6], '\u215A': [5, 6], '\u2150': [1, 7],
    '\u215B': [1, 8], '\u215C': [3, 8], '\u215D': [5, 8], '\u215E': [7, 8],
    '\u2151': [1, 9], '\u2152': [1, 10]
  };

  function ysFracHTML(num, den) {
    return '<span class="ys-frac"><span class="ys-num">' + num + '</span><span class="ys-den">' + den + '</span></span>';
  }
  function ysMixedHTML(whole, num, den) {
    return '<span class="ys-mixed"><span class="ys-whole">' + whole + '</span>' + ysFracHTML(num, den) + '</span>';
  }

  function formatMathHTML(rawText) {
    var s = escapeMathHTML(rawText);
    if (!s) return s;
    var tokens = [];
    function tok(html) {
      tokens.push(html);
      return '\uE000' + (tokens.length - 1) + '\uE001';
    }
    function goodPrev(str, offset) {
      if (offset <= 0) return true;
      var c = str.charAt(offset - 1);
      if (c >= '0' && c <= '9') return false;
      if (c === '.' || c === '/' || c === '\uE001') return false;
      if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) return false;
      return true;
    }
    function isDateTail(str, end) {
      var rest = str.slice(end, end + 5);
      return /^\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\)/.test(rest);
    }
    function looksLikeYear(n) {
      return n.length === 4 && Number(n) >= 1900 && Number(n) <= 2100;
    }

    /* 0) URL 은 건드리지 않는다 */
    s = s.replace(/https?:\/\/[^\s<>"']+/g, function (m) { return tok(m); });

    /* 1) 유니코드 대분수 : `1½` */
    s = s.replace(/(\d{1,2})\s*([\u00BC-\u00BE\u2150-\u215E])/g, function (m, whole, ch, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var f = UNI_FRAC[ch];
      if (!f || Number(whole) < 1) return m;
      return tok(ysMixedHTML(String(Number(whole)), String(f[0]), String(f[1])));
    });

    /* 2) 한국 교과서 대분수 : `2와 3/4`, `1과 1/2`, `3과 2/5` */
    s = s.replace(/(\d{1,2})\s*[\uACFC\uC640]\s*(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, whole, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var w = Number(whole), n = Number(num), d = Number(den);
      if (!(w >= 1 && n >= 1 && d >= 1 && n < d)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysMixedHTML(String(w), String(n), String(d)));
    });

    /* 3) 공백 대분수 : `2 3/4` (정수 + 공백 + 분자/분모, 분자<분모) */
    s = s.replace(/(\d{1,2})[ \t\u00A0]+(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, whole, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var w = Number(whole), n = Number(num), d = Number(den);
      if (!(w >= 1 && n >= 1 && d >= 1 && n < d)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysMixedHTML(String(w), String(n), String(d)));
    });

    /* 4) 유니코드 단일 분수 : `½`, `⅓`, `¾` … */
    s = s.replace(/([\u00BC-\u00BE\u2150-\u215E])/g, function (m, ch, offset, str) {
      var f = UNI_FRAC[ch];
      if (!f) return m;
      var pc = offset > 0 ? str.charAt(offset - 1) : '';
      if (pc >= '0' && pc <= '9') return m;
      return tok(ysFracHTML(String(f[0]), String(f[1])));
    });

    /* 5) 진분수·가분수 : `3/4`, `7/5`, `12/15` */
    s = s.replace(/(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      if (looksLikeYear(num) || looksLikeYear(den)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysFracHTML(num, den));
    });

    /* 6) 단위 지수 : cm2→cm², m2→m², cm3→cm³, m3→m³, km2/km3 (앞이 영문자면 제외) */
    s = s.replace(/(cm|km|m)([23])(?![A-Za-z0-9])/g, function (m, unit, p, offset, str) {
      var pc = offset > 0 ? str.charAt(offset - 1) : '';
      if ((pc >= 'a' && pc <= 'z') || (pc >= 'A' && pc <= 'Z')) return m;
      return unit + (p === '2' ? '\u00B2' : '\u00B3');
    });

    /* 7) 숫자 사이 곱셈 `*` → ` × ` */
    s = s.replace(/([0-9])\s*\*\s*([0-9])/g, function (m, a, b) { return a + ' \u00D7 ' + b; });

    /* 8) 토큰 복원 */
    s = s.replace(/\uE000(\d+)\uE001/g, function (m, i) { return tokens[Number(i)] !== undefined ? tokens[Number(i)] : m; });
    return s;
  }

  var api = {
    SPEC: SPEC,
    version: '1.2.0',
    PREFETCH: PREFETCH,

    /** baseUrl · fetch · sessionId · storage 를 바꾼다. */
    configure: function (options) {
      options = options || {};
      if (options.baseUrl !== undefined) cfg.baseUrl = trimBase(options.baseUrl || '');
      if (options.fetch !== undefined) cfg.fetchImpl = options.fetch || null;
      if (options.sessionId !== undefined) {
        var sid = options.sessionId ? String(options.sessionId) : null;
        if (sid === null || /^[A-Za-z0-9_.:-]{1,64}$/.test(sid)) {
          cfg.sessionId = sid;
          if (sid) storeSet(SESSION_KEY, sid);
        }
      }
      if (options.storage !== undefined) cfg.storage = options.storage;
      if (options.recentKey !== undefined) {
        recentKey = options.recentKey ? String(options.recentKey) : null;
        loadRecentPersist();
      }
      if (options.prefetch && typeof options.prefetch === 'object') {
        var pfKeys = ['initial', 'refillBelow', 'maxUsed', 'maxExclude', 'recentMax', 'maxBatch', 'maxStores', 'failCooldownMs'];
        for (var pi = 0; pi < pfKeys.length; pi++) {
          var pk = pfKeys[pi], pv = options.prefetch[pk];
          if (typeof pv === 'number' && isFinite(pv) && pv >= 0) PREFETCH[pk] = pv;
        }
      }
      return api;
    },

    getSessionId: function () { return ensureSession(); },

    /** 과목 코드 → 한글 이름 */
    subjectLabel: function (code) { return SPEC.subjects[code] || code || ''; },

    /** 문항 여러 개를 받는다. 응답은 API 모양 그대로(정답·해설 없음). */
    questions: function (options) {
      options = options || {};
      return postJson(SPEC.paths.questions, {
        subject: options.subject,
        grade: options.grade,
        difficulty: options.difficulty,
        unit: options.unit,
        unitName: options.unitName,
        semester: options.semester,
        types: options.types,
        count: options.count || 5,
        excludeIds: mergeExclude(options.excludeIds, recentPersist, [])
      });
    },

    /**
     * 0ms 프리페치 큐 — 미리 선로드(최초 12문항, 잔량 4 이하에서 자동 보충). 응답의 units 도 보관.
     * → Promise<{ ok, cached, key, count, units, queued }>
     */
    prefetchWarm: function (options) { return prefetchWarmImpl(options || {}); },

    /** 큐에서 **동기로 즉시** 꺼낸다(렌더링 0ms). → { ok:true, question, cached:true, queueLeft, refilling } | { ok:false, code:'empty' } */
    takeQuestion: function (options) { return takeQuestionImpl(options || {}); },

    /** key 별 큐 상태 스냅샷 (읽기 전용) */
    prefetchState: function (options) {
      var key = prefetchKey(options || {});
      var st = pq[key];
      if (!st) return { key: key, count: 0, inflight: false, units: [], used: 0, hits: 0, misses: 0, refills: 0, received: 0, lastStatus: 'idle', lastError: null };
      return {
        key: key, count: st.items.length, inflight: !!st.inflight, units: st.units.slice(), used: st.used.length,
        hits: st.hits, misses: st.misses, refills: st.refills, received: st.received, lastStatus: st.lastStatus, lastError: st.lastError
      };
    },

    /** 해당 key(옵션 없으면 전체) 프리페치 큐를 비운다. */
    clearPrefetch: function (options) {
      if (!options || typeof options !== 'object') { pq = {}; pqOrder = []; return true; }
      var key = prefetchKey(options);
      delete pq[key];
      var i = pqOrder.indexOf(key);
      if (i >= 0) pqOrder.splice(i, 1);
      return true;
    },

    prefetchKey: prefetchKey,

    /** 최근 푼 문항 ID 목록(localStorage recentKey 에 보관, 최대 200개). 읽기 전용 복사본. */
    getRecentQids: function () { return recentPersist.slice(); },
    /** 최근 푼 문항 ID 목록을 비운다. */
    clearRecentQids: clearRecentPersist,

    /**
     * 한 문항씩 꺼내 쓴다. 큐에 문항이 있으면 Promise 마이크로태스크로 **즉시** 반환하고
     * 잔량이 4 이하면 백그라운드에서 보충한다. 큐가 비었으면 선로드(12문항)를 기다렸다가 꺼낸다.
     * → Promise<{ ok:true, question, cached?, queueLeft? }> 또는 { ok:false, code, message }
     */
    nextQuestion: function (options) {
      options = options || {};
      var key = prefetchKey(options);
      var st = getPrefetchStore(key, true);
      if (st.items.length > 0) return Promise.resolve(takeQuestionImpl(options));
      var pending = st.inflight || prefetchWarmImpl(options);
      return pending.then(function () {
        if (st.items.length > 0) return takeQuestionImpl(options);
        if (st.inflight) {
          return st.inflight.then(function () {
            if (st.items.length > 0) return takeQuestionImpl(options);
            return { ok: false, code: st.lastStatus || 'empty_pool', message: st.lastError || '조건에 맞는 문항이 없습니다.' };
          });
        }
        return { ok: false, code: st.lastStatus || 'empty_pool', message: st.lastError || '조건에 맞는 문항이 없습니다.' };
      });
    },

    /** 초등학생용 세로 분수·수학 표기 렌더러 — HTML escape 선행(XSS 안전). */
    formatMathHTML: formatMathHTML,
    escapeHTML: escapeMathHTML,
    /** 세로 분수 CSS(<style id="ysys-math-style">)를 문서에 1회 주입. */
    injectMathStyles: injectMathStyles,
    MATH_CSS: YS_MATH_CSS,

    /** 정답 키 정규화(서버와 같은 규칙) — 게임에서 직접 쓸 일이 있으면 노출. */
    normalizeChoiceKey: normalizeChoiceKey,

    /**
     * 0.01초 즉시 로컬 채점 — `answerCheck` 해시와 Web Crypto SHA-256 만 쓴다(네트워크 0).
     * options: { question, answer, maxAttempts?, attempt? } 또는 { questionId, answerCheck, answer, choices?, answerMode? }
     * → Promise<{ ok:true, local:true, questionId, correct, firstTry, attempt, maxAttempts, canRetry, reveal,
     *              explanation:'', correctAnswer, correctAnswerText }> 또는 해시/Web Crypto 가 없으면
     *   { ok:false, code:'local_unavailable' } (이 경우 checkAnswer() 가 서버로 폴백한다).
     */
    checkAnswerLocal: function (options) {
      options = options || {};
      var q = options.question && typeof options.question === 'object' ? options.question : null;
      var check = isAnswerCheck(options.answerCheck) ? options.answerCheck
        : (isAnswerCheck(options) ? options : (q && isAnswerCheck(q.answerCheck) ? q.answerCheck : null));
      var qid = String(options.questionId || (q && q.id) || '');
      var unavailable = { ok: false, bank: SPEC.bank, code: 'local_unavailable', message: '즉시 채점 해시를 쓸 수 없습니다.' };
      if (!check || !qid) return Promise.resolve(unavailable);
      if (q && q.answerMode === 'text') return Promise.resolve(unavailable);
      if (!subtleAvailable()) return Promise.resolve(unavailable);

      var maxAttempts = options.maxAttempts === undefined || options.maxAttempts === null ? 2 : Number(options.maxAttempts);
      if (!(maxAttempts >= 1 && maxAttempts <= 3)) maxAttempts = 2;
      loadAttempts();
      var state = attempts[qid] || null;
      var attempt;
      if (options.attempt !== undefined && options.attempt !== null && options.attempt !== '') {
        attempt = Math.max(1, Math.min(9, Number(options.attempt) || 1));
      } else {
        attempt = Math.min(9, Math.max(1, (state && state.attempt ? state.attempt : 0) + 1));
      }
      var key = resolveChoiceKey(q || { answerMode: options.answerMode, choices: options.choices }, options.answer);

      return sha256Hex(check.salt + ':' + key).then(function (got) {
        if (!got) return unavailable;
        var correct = got === String(check.hash).toLowerCase();
        var firstTry = correct && attempt === 1;
        var canRetry = !correct && attempt < maxAttempts;
        var reveal = correct ? 'solved' : (canRetry ? 'retry' : 'final');
        var revealAnswer = correct || !canRetry;

        if (canRetry) attempts[qid] = { attempt: attempt, token: null };
        else delete attempts[qid];
        saveAttempts();

        var finish = function (found) {
          return {
            ok: true, bank: SPEC.bank, version: SPEC.version, local: true,
            questionId: qid, correct: correct, firstTry: firstTry,
            attempt: attempt, maxAttempts: maxAttempts, canRetry: canRetry, reveal: reveal,
            explanation: '',
            correctAnswer: revealAnswer && found ? String(found.id) : null,
            correctAnswerText: revealAnswer && found ? String(found.text !== undefined && found.text !== null ? found.text : found.id) : null
          };
        };

        if (!revealAnswer) return finish(null);
        if (correct) {
          var qq = q || { answerMode: options.answerMode, choices: options.choices };
          if (qq && Array.isArray(qq.choices)) {
            for (var i = 0; i < qq.choices.length; i++) {
              var c = qq.choices[i];
              if (c && c.id !== undefined && c.id !== null && normalizeChoiceKey(c.id) === key) return finish(c);
            }
          }
          return finish({ id: key, text: key });
        }
        return findCorrectChoice(check, q || { answerMode: options.answerMode, choices: options.choices }).then(finish);
      });
    },

    /**
     * 채점 — 문항에 `answerCheck`(객관식·OX)가 있고 Web Crypto 가 있으면 즉시 로컬 채점,
     * 아니면 기존 POST /api/arcade/check 로 자동 폴백한다.
     * options: { questionId, question?, answerCheck?, answer, maxAttempts?, attempt? }
     */
    checkAnswer: function (options) {
      options = options || {};
      var q = options.question && typeof options.question === 'object' ? options.question : null;
      var qid = String(options.questionId || (q && q.id) || '');
      var check = isAnswerCheck(options.answerCheck) ? options.answerCheck : (q && isAnswerCheck(q.answerCheck) ? q.answerCheck : null);
      if (check && qid && !(q && q.answerMode === 'text') && subtleAvailable()) {
        return api.checkAnswerLocal(options);
      }
      loadAttempts();
      var state = attempts[qid] || null;
      var body = {
        questionId: qid,
        answer: String(options.answer === undefined || options.answer === null ? '' : options.answer),
        sessionId: ensureSession(),
        maxAttempts: options.maxAttempts
      };
      if (state && state.token) body.attemptToken = state.token;
      else if (state && state.attempt) body.attempt = state.attempt + 1;
      else if (options.attempt) body.attempt = options.attempt;

      return postJson(SPEC.paths.check, body).then(function (data) {
        if (data && data.ok === true) data.local = false;
        if (data && data.ok === true) {
          if (data.canRetry) {
            attempts[qid] = { attempt: data.attempt || 1, token: data.attemptToken || null };
          } else {
            delete attempts[qid];
          }
          saveAttempts();
        }
        return data;
      });
    },

    /** 한 문항의 도전 상태를 지운다(같은 문항을 처음부터 다시). */
    resetQuestion: function (questionId) {
      loadAttempts();
      delete attempts[String(questionId || '')];
      saveAttempts();
    },

    /** 대기열·제외 목록·도전 상태를 모두 비운다(새 게임 시작). */
    resetAll: function () {
      queue = [];
      usedIds = [];
      attempts = {};
      pq = {};
      pqOrder = [];
      saveAttempts();
    },

    /** 게임 어댑터 — 별빛 서바이벌의 `getQuestion(ctx)` 같은 자리에 끼운다. */
    createAdapter: function () {
      return {
        bank: SPEC.bank,
        version: SPEC.version,
        configure: api.configure,
        getQuestion: function (ctx) {
          ctx = ctx || {};
          return api.nextQuestion({
            subject: ctx.subject,
            grade: ctx.grade,
            difficulty: ctx.difficulty,
            unit: ctx.unit,
            unitName: ctx.unitName,
            semester: ctx.semester,
            types: ctx.types,
            excludeIds: ctx.usedIds
          }).then(function (res) { return res && res.ok ? res.question : null; });
        },
        checkAnswer: api.checkAnswer,
        checkAnswerLocal: api.checkAnswerLocal,
        subjectLabel: api.subjectLabel,
        resetAll: api.resetAll
      };
    },

    /** 시험용 — 대기열·제외 목록·프리페치 큐 (읽기 전용 스냅샷) */
    _state: function () {
      var pk = {};
      for (var k in pq) {
        if (!Object.prototype.hasOwnProperty.call(pq, k)) continue;
        pk[k] = { count: pq[k].items.length, used: pq[k].used.length, inflight: !!pq[k].inflight, hits: pq[k].hits, misses: pq[k].misses, refills: pq[k].refills, lastStatus: pq[k].lastStatus };
      }
      return { queue: queue.slice(), usedIds: usedIds.slice(), sessionId: cfg.sessionId, prefetch: pk, recent: recentPersist.slice(), recentKey: recentKey };
    }
  };

  function serveNext() {
    var q = queue.shift();
    if (!q || !q.id) return { ok: false, code: 'empty_pool', message: '조건에 맞는 문항이 없습니다.' };
    if (usedIds.indexOf(q.id) < 0) {
      usedIds.push(q.id);
      if (usedIds.length > 200) usedIds.shift();
    }
    return { ok: true, question: q };
  }

  root.YSYSArcadeBank = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
