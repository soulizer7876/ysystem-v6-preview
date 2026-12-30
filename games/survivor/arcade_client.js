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
        unitName: options.unitName,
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
        unitName: options.unitName,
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
            excludeIds: ctx.usedIds,
            count: 1
          }).then(function (res) { return res && res.ok ? res.question : null; });
        },
        checkAnswer: api.checkAnswer,
        checkAnswerLocal: api.checkAnswerLocal,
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
