/* ============================================================================
 * games/_shared/arcade_client.js — Y 아케이드 중앙 문항 풀 공용 클라이언트 (`arcade-bank-v1`)
 *
 * 정본 API (Vercel, ysystem 저장소)
 *   POST /api/arcade/questions  { subject, grade, difficulty?, unit?, semester?, types?, count, excludeIds? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questions:[{ id, subject, grade, semester, unitId, unitNo,
 *         type:'객관식'|'OX'|'단답형', difficulty:'하'|'중'|'상', text, answerMode:'choice'|'ox'|'text',
 *         choices:[{ id, text }] }], count, poolTotal, poolAvailable, fallbackUsed }
 *     ※ 정답·해설·is_answer 는 내려오지 않는다.
 *   POST /api/arcade/check     { questionId, answer, sessionId?, attempt?, maxAttempts?, attemptToken? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questionId, correct, firstTry, attempt, maxAttempts,
 *         canRetry, reveal:'solved'|'retry'|'final', explanation,
 *         correctAnswer, correctAnswerText, attemptToken }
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
 *   5) const res = await YSYSArcadeBank.checkAnswer({ questionId: question.id, answer });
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
 * ========================================================================== */
(function (root) {
  'use strict';

  var SPEC = {
    bank: 'arcade-bank-v1',
    version: 1,
    defaultBaseUrl: 'https://ysystem-eight.vercel.app',
    paths: { questions: '/api/arcade/questions', check: '/api/arcade/check' },
    subjects: { math: '수학', science: '과학', social: '사회', english: '영어' }
  };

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

  function mergeExclude(a, b) {
    var out = [];
    var seen = {};
    var list = (a || []).concat(b || []);
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      if (typeof id !== 'string' || !id || seen[id]) continue;
      if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(id)) continue;
      seen[id] = true;
      out.push(id);
      if (out.length >= 200) break;
    }
    return out;
  }

  var api = {
    SPEC: SPEC,
    version: '1.0.0',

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
        semester: options.semester,
        types: options.types,
        count: options.count || 5,
        excludeIds: mergeExclude(options.excludeIds, [])
      });
    },

    /**
     * 한 문항씩 꺼내 쓴다. 내부 대기열에 `prefetch`(기본 4)개씩 받아 두고, 낸 문항 ID 는 자동으로
     * 다음 요청의 excludeIds 에 넣는다. 같은 조건(과목·학년·단위…)으로 계속 부르는 용도다.
     * → { ok:true, question } 또는 { ok:false, code, message }
     */
    nextQuestion: function (options) {
      options = options || {};
      if (queue.length > 0) return serveNext();
      var count = options.prefetch || 4;
      if (options.count) count = options.count;
      return api.questions({
        subject: options.subject,
        grade: options.grade,
        difficulty: options.difficulty,
        unit: options.unit,
        semester: options.semester,
        types: options.types,
        count: count,
        excludeIds: mergeExclude(options.excludeIds, usedIds)
      }).then(function (data) {
        if (!data || data.ok !== true) {
          return { ok: false, code: (data && data.code) || 'network_error', message: (data && data.message) || '문항을 불러오지 못했습니다.' };
        }
        queue = Array.isArray(data.questions) ? data.questions.slice() : [];
        if (queue.length === 0) {
          return { ok: false, code: 'empty_pool', message: '조건에 맞는 문항이 없습니다.' };
        }
        return serveNext();
      });
    },

    /**
     * 서버 채점. 도전 횟수·attemptToken 은 헬퍼가 문항별로 기억해 이어 보낸다.
     * options: { questionId, answer, maxAttempts?, attempt? }
     */
    checkAnswer: function (options) {
      options = options || {};
      loadAttempts();
      var qid = String(options.questionId || '');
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
            semester: ctx.semester,
            types: ctx.types,
            excludeIds: ctx.usedIds,
            count: 1
          }).then(function (res) { return res && res.ok ? res.question : null; });
        },
        checkAnswer: api.checkAnswer,
        subjectLabel: api.subjectLabel,
        resetAll: api.resetAll
      };
    },

    /** 시험용 — 대기열·제외 목록 (읽기 전용 스냅샷) */
    _state: function () {
      return { queue: queue.slice(), usedIds: usedIds.slice(), sessionId: cfg.sessionId };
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
