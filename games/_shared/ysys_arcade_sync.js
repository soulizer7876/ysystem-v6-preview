/* ============================================================================
 * games/_shared/ysys_arcade_sync.js — Y 아케이드 판 종료 1회 배치 학습 기록 훅
 *   (ysys_sync Phase 2 준비 · v1.0.0 · 의존성 0)
 *
 * 원칙
 *   · 문항별 POST 는 절대 하지 않는다. 채점은 기존 `sha256-v1` 즉시 채점(또는 /api/arcade/check) 그대로.
 *   · 한 판이 끝날 때 **딱 1회** 판 요약 이벤트를 만든다(로컬 카운트만 세다가 종료 시 1회).
 *   · 엔드포인트가 아직 없거나(미설정) 오프라인이면 `localStorage['ysys.sync.queue.v1']` 에 안전 적재.
 *   · 다음 온라인(ping)·다음 판 종료·수동 flush 시 재시도. 보낸 이벤트 id 는 `sentIds` 에 보존해 중복 전송 0.
 *   · `client_event_id` 는 결정적 UUID v4(cyrb128 → 8-4-4-4-12). 같은 판 요약이 두 번 들어와도 같은 id → 멱등.
 *
 * ── 페이로드(이벤트) 필수 키 ────────────────────────────────────────────────
 *   client_event_id : 결정적 UUID v4 (같은 판 = 같은 값 → 서버 멱등 키)
 *   module          : 게임 ID — 'survivor' | 'slime' | 'fishing' | 'crypto' | 'castle'
 *   subject         : 과목 코드 — 'kor' | 'math' | 'soc' | 'sci' | 'eng' (없으면 '')
 *   unit_id         : 단원 ID 예 'curr_g3_s1_kor_01' (없으면 '')
 *   correct_cnt     : 정답 문항 수 (정수 ≥ 0)
 *   total_cnt       : 푼 문항 수 (정수 ≥ correct_cnt)
 *   duration_sec    : 판 진행 시간(초, 정수 ≥ 0)
 *   ended_at        : 판 종료 시각 ISO-8601 (UTC, 예 '2027-01-01T00:12:34.000Z')
 *   옵션(값이 있을 때만 포함) : class_id, student_token, score
 *   + schema:'ysys.arcade.sync.v1', module_version
 *
 * ── 전송 배치(HTTP) ────────────────────────────────────────────────────────
 *   POST {endpoint}   Content-Type: application/json
 *   { schema:'ysys.arcade.sync.batch.v1', batch_id, sent_at, count, events:[ 이벤트, ... ] }
 *   → 2xx + { ok:true, accepted:[client_event_id...], duplicates?:[...] } 이면 큐에서 제거·sentIds 보존.
 *   → 응답이 없거나 ok!==true 이면 큐 유지(다음 기회에 재시도, 20회 넘으면 폐기).
 *   · 큐에 1건만 있어도 배치 봉투(events[0])로 1회 POST 한다 → 서버는 한 가지 모양만 처리.
 *
 * ── 연결(게임 3줄) ─────────────────────────────────────────────────────────
 *   const sync = YSYSArcadeSync.createAdapter('survivor', { getContext: () => ({ subject: G.subject, grade: G.grade, unit_id: G.unit, class_id: G.classId }) });
 *   sync.begin();                    // 판 시작(로컬 카운트 0 · 세션 id 생성 · 대기열 flush 시도)
 *   sync.noteAnswer(correct);        // 문항 채점 직후 로컬 카운트만(네트워크 0)
 *   sync.finish(summary);            // 판 종료 1회 → 큐 적재 + (온라인·엔드포인트 있으면) 배치 1회 전송
 *
 *   허브(부모 창)는 아래 한 줄로 `ysys:arcade:finish` postMessage 를 자동 수신한다.
 *   const off = YSYSArcadeSync.attach(window);   // message + CustomEvent('ysys:arcade:finish') + online 수신
 *
 *   엔드포인트 설정(Phase 2 서버 준비 후): YSYSArcadeSync.configure({ endpoint: 'https://ysystem-eight.vercel.app/api/arcade/sync' });
 *   미설정(기본값 null)이면 절대 전송하지 않고 큐에만 쌓는다.
 * ========================================================================== */
(function (root) {
  'use strict';

  var VERSION = '1.0.0';
  var EVENT_SCHEMA = 'ysys.arcade.sync.v1';
  var BATCH_SCHEMA = 'ysys.arcade.sync.batch.v1';
  var QUEUE_KEY = 'ysys.sync.queue.v1';
  var MODULES = ['survivor', 'slime', 'fishing', 'crypto', 'castle'];

  var LIMITS = {
    maxQueue: 200,
    maxSent: 1000,
    maxAttempts: 20,
    maxEventsPerBatch: 50
  };

  var RETRY_DELAYS = [2000, 5000, 15000, 60000];

  /* ── 의존성 없는 결정적 해시(cyrb128) → UUID v4 모양 ───────────────────── */
  function cyrb128(str) {
    var h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
    for (var i = 0; i < str.length; i++) {
      var k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
    return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
  }

  function deterministicUuid(seed) {
    var h = cyrb128(String(seed));
    var hex = '';
    for (var i = 0; i < 4; i++) hex += ('00000000' + h[i].toString(16)).slice(-8);
    var a = hex.slice(0, 8), b = hex.slice(8, 12), c = hex.slice(12, 16), d = hex.slice(16, 20), e = hex.slice(20, 32);
    c = ((parseInt(c.charAt(0), 16) & 0x3) | 0x4).toString(16) + c.slice(1);
    d = ((parseInt(d.charAt(0), 16) & 0x3) | 0x8).toString(16) + d.slice(1);
    return a + '-' + b + '-' + c + '-' + d + '-' + e;
  }

  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  /* ── 과목 정규화 — 5과목 kor · math · soc · sci · eng ────────────────── */
  var SUBJECT_ALIASES = {
    kor: 'kor', korean: 'kor', 국어: 'kor',
    math: 'math', mathematics: 'math', 수학: 'math',
    soc: 'soc', social: 'soc', 사회: 'soc',
    sci: 'sci', science: 'sci', 과학: 'sci',
    eng: 'eng', english: 'eng', 영어: 'eng'
  };
  function normalizeSubject(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase();
    if (!s) return '';
    return SUBJECT_ALIASES[s] || s;
  }

  var MODULE_ALIASES = { survivor: 'survivor', slime: 'slime', fishing: 'fishing', crypto: 'crypto', castle: 'castle' };
  function normalizeModule(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase();
    return MODULE_ALIASES[s] || s || 'arcade';
  }

  /* ── 설정·저장소 ───────────────────────────────────────────────────────── */
  var cfg = {
    endpoint: null,
    fetchImpl: null,
    storage: undefined,
    now: null,
    autoFlush: true,
    autoRetry: true,
    keepalive: true
  };
  var memState = null;       /* localStorage 못 쓰는 환경 폴백 */
  var flushing = null;       /* 진행 중 flush Promise */
  var retryTimer = null;
  var retryStep = 0;
  var sessions = {};         /* module → 현재 판 세션 */
  var attached = [];         /* attach() 해제 함수 */

  function nowMs() {
    if (typeof cfg.now === 'function') return Number(cfg.now());
    return Date.now();
  }
  function storageGet() {
    if (cfg.storage === null) return null;
    if (cfg.storage && typeof cfg.storage.getItem === 'function') return cfg.storage;
    try { if (root.localStorage) return root.localStorage; } catch (e) { /* 접근 금지 */ }
    return null;
  }
  function fetchFn() {
    if (cfg.fetchImpl) return cfg.fetchImpl;
    if (typeof root.fetch === 'function') return root.fetch.bind(root);
    return null;
  }
  function isOffline() {
    try { if (root.navigator && root.navigator.onLine === false) return true; } catch (e) { }
    return false;
  }
  function schedule(ms, fn) {
    if (!cfg.autoRetry) return null;
    try { if (typeof root.setTimeout === 'function') return root.setTimeout(fn, ms); } catch (e) { }
    return null;
  }
  function clearRetry() {
    if (retryTimer !== null) {
      try { if (typeof root.clearTimeout === 'function') root.clearTimeout(retryTimer); } catch (e) { }
      retryTimer = null;
    }
  }

  function emptyState() { return { v: 1, queue: [], sentIds: [], attempts: {}, updatedAt: null }; }

  function sanitizeState(raw) {
    var st = emptyState();
    if (!raw || typeof raw !== 'object') return st;
    if (Array.isArray(raw.queue)) {
      var seen = {};
      for (var i = 0; i < raw.queue.length; i++) {
        var ev = raw.queue[i];
        if (!ev || typeof ev !== 'object' || typeof ev.client_event_id !== 'string' || !ev.client_event_id) continue;
        if (seen[ev.client_event_id]) continue;
        seen[ev.client_event_id] = true;
        st.queue.push(ev);
      }
      if (st.queue.length > LIMITS.maxQueue) st.queue = st.queue.slice(-LIMITS.maxQueue);
    }
    if (Array.isArray(raw.sentIds)) {
      var s = {}, out = [];
      for (var j = 0; j < raw.sentIds.length; j++) {
        var id = raw.sentIds[j];
        if (typeof id === 'string' && id && !s[id]) { s[id] = true; out.push(id); }
      }
      st.sentIds = out.slice(-LIMITS.maxSent);
    }
    if (raw.attempts && typeof raw.attempts === 'object' && !Array.isArray(raw.attempts)) st.attempts = raw.attempts;
    if (typeof raw.updatedAt === 'string') st.updatedAt = raw.updatedAt;
    return st;
  }

  function loadState() {
    var raw = null;
    var st = storageGet();
    if (st) {
      try { raw = st.getItem(QUEUE_KEY); } catch (e) { raw = null; }
    }
    if (raw === null || raw === undefined) {
      if (memState) return sanitizeState(memState);
      return emptyState();
    }
    var parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    return sanitizeState(parsed);
  }

  function saveState(state) {
    state.v = 1;
    state.updatedAt = new Date(nowMs()).toISOString();
    memState = state;
    var st = storageGet();
    if (!st) return false;
    try { st.setItem(QUEUE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  /* ── 값 정리 ───────────────────────────────────────────────────────────── */
  function cleanInt(v) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return 0;
    return Math.floor(n);
  }
  function cleanStr(v) {
    return String(v === undefined || v === null ? '' : v).trim().slice(0, 120);
  }
  function toIso(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) n = nowMs();
    return new Date(n).toISOString();
  }
  function endedMsOf(summary) {
    if (summary && typeof summary === 'object') {
      if (summary.ts !== undefined && isFinite(Number(summary.ts)) && Number(summary.ts) > 0) return Number(summary.ts);
      if (summary.ended_at_ms !== undefined && isFinite(Number(summary.ended_at_ms))) return Number(summary.ended_at_ms);
      if (typeof summary.ended_at === 'string') { var p = Date.parse(summary.ended_at); if (isFinite(p)) return p; }
    }
    return nowMs();
  }

  /* ── 세션 컨텍스트 ─────────────────────────────────────────────────────── */
  function mergeContext() {
    var out = {};
    for (var i = 0; i < arguments.length; i++) {
      var c = arguments[i];
      if (!c || typeof c !== 'object') continue;
      for (var k in c) {
        if (!Object.prototype.hasOwnProperty.call(c, k)) continue;
        if (c[k] !== undefined && c[k] !== null && c[k] !== '') out[k] = c[k];
      }
    }
    return out;
  }
  function randHex(n) {
    var out = '';
    try {
      if (root.crypto && typeof root.crypto.getRandomValues === 'function') {
        var b = new Uint8Array(Math.ceil(n / 2));
        root.crypto.getRandomValues(b);
        for (var i = 0; i < b.length; i++) out += ('0' + b[i].toString(16)).slice(-2);
        return out.slice(0, n);
      }
    } catch (e) { }
    while (out.length < n) out += Math.floor(Math.random() * 16).toString(16);
    return out.slice(0, n);
  }
  function newSession(module, ctx, opts) {
    opts = opts || {};
    var start = nowMs();
    var sid = cleanStr(opts.session_id) || ('s_' + module + '_' + start.toString(36) + '_' + randHex(6));
    return {
      id: sid,
      module: module,
      subject: normalizeSubject(ctx.subject || ''),
      unit_id: cleanStr(ctx.unit_id || ctx.unitId || ctx.unit || ''),
      class_id: cleanStr(ctx.class_id || ctx.classId || ''),
      student_token: cleanStr(ctx.student_token || ctx.studentToken || ''),
      grade: ctx.grade !== undefined && ctx.grade !== null && ctx.grade !== '' ? Number(ctx.grade) || null : null,
      publisher: cleanStr(ctx.publisher || ''),
      started_at: Number(opts.started_at) || start,
      correct_cnt: 0,
      total_cnt: 0,
      score: null,
      round_no: cleanInt(opts.round_no),
      finished_event_id: null
    };
  }

  /* ── 판 요약 → 이벤트 페이로드 ─────────────────────────────────────────── */
  function deriveCounts(module, summary, session) {
    var correct = null, total = null;
    /* 어댑터 세션이 실제 채점 결과를 로컬 카운트(noteAnswer)로 갖고 있으면 그것이 정본. */
    if (session && session.total_cnt > 0) {
      return { correct_cnt: cleanInt(session.correct_cnt), total_cnt: Math.max(cleanInt(session.correct_cnt), cleanInt(session.total_cnt)) };
    }
    var q = summary && summary.quiz && typeof summary.quiz === 'object' ? summary.quiz : null;
    if (q) {
      if (typeof q.correct === 'number') correct = q.correct;
      else if (typeof q.firstTryCorrect === 'number') correct = q.firstTryCorrect;
      if (typeof q.total === 'number') total = q.total;
      else if (typeof q.asked === 'number') total = q.asked;
      else if (typeof q.correct === 'number' && typeof q.wrong === 'number') total = q.correct + q.wrong;
    }
    if (correct === null && summary && typeof summary.correct === 'number') {
      correct = summary.correct;
      if (typeof summary.wrong === 'number') total = correct + summary.wrong;
    }
    if (total === null && summary) {
      ['total', 'total_cnt', 'asked', 'question_cnt', 'quiz_cnt'].forEach(function (k) {
        if (total === null && typeof summary[k] === 'number') total = summary[k];
      });
    }
    if (correct === null && summary && typeof summary.solved === 'number' && module === 'slime') {
      correct = summary.correct || 0;
      total = summary.solved;
    }
    if (session && session.total_cnt > 0) {
      if (correct === null) correct = session.correct_cnt;
      if (total === null) total = session.total_cnt;
    }
    correct = cleanInt(correct === null ? 0 : correct);
    total = cleanInt(total === null ? 0 : total);
    if (total < correct) total = correct;
    return { correct_cnt: correct, total_cnt: total };
  }

  function deriveDuration(summary, session, endedMs) {
    var candidates = [];
    if (summary) {
      ['duration_sec', 'timeSec', 'durationSec', 'time_sec'].forEach(function (k) {
        if (summary[k] !== undefined && summary[k] !== null && isFinite(Number(summary[k]))) candidates.push(Number(summary[k]));
      });
    }
    if (candidates.length) return cleanInt(Math.round(candidates[0]));
    if (session && session.started_at) return cleanInt(Math.round(Math.max(0, endedMs - session.started_at) / 1000));
    return 0;
  }

  function deriveScore(summary, session) {
    if (summary) {
      var keys = ['score', 'cubes', 'kills'];
      for (var i = 0; i < keys.length; i++) {
        var v = summary[keys[i]];
        if (typeof v === 'number' && isFinite(v)) return Math.round(v);
      }
    }
    if (session && typeof session.score === 'number' && isFinite(session.score)) return Math.round(session.score);
    return null;
  }

  function buildEvent(module, summary, ctx) {
    summary = (summary && typeof summary === 'object') ? summary : {};
    ctx = ctx || {};
    var session = ctx.__session || null;
    var endedMs = endedMsOf(summary);
    var ended_at = toIso(endedMs);
    var counts = deriveCounts(module, summary, session);
    var duration_sec = deriveDuration(summary, session, endedMs);
    var subject = normalizeSubject(
      (ctx.subject !== undefined && ctx.subject !== null && ctx.subject !== '' ? ctx.subject : null) ||
      summary.subject || summary.subjectKo || summary.subject_ko || (session && session.subject) || '');
    var unit_id = cleanStr(
      summary.unit_id || summary.unitId || ctx.unit_id || ctx.unitId || ctx.unit ||
      (session && session.unit_id) || '');
    var class_id = cleanStr(summary.class_id || summary.classId || ctx.class_id || ctx.classId || (session && session.class_id) || '');
    var student_token = cleanStr(summary.student_token || summary.studentToken || ctx.student_token || ctx.studentToken || ctx.student || (session && session.student_token) || '');
    var score = deriveScore(summary, session);

    var seed = [
      module, subject, unit_id, counts.correct_cnt, counts.total_cnt, duration_sec, ended_at,
      student_token || class_id || (session && session.id) || '',
      score === null ? '' : score
    ].join('|');
    var event = {
      client_event_id: deterministicUuid(seed),
      module: normalizeModule(module),
      subject: subject,
      unit_id: unit_id,
      correct_cnt: counts.correct_cnt,
      total_cnt: counts.total_cnt,
      duration_sec: duration_sec,
      ended_at: ended_at,
      schema: EVENT_SCHEMA,
      module_version: VERSION
    };
    if (class_id) event.class_id = class_id;
    if (student_token) event.student_token = student_token;
    if (score !== null) event.score = score;
    return event;
  }

  /* ── 큐 적재 ───────────────────────────────────────────────────────────── */
  function enqueue(event) {
    var state = loadState();
    var id = event.client_event_id;
    if (state.sentIds.indexOf(id) >= 0) return { queued: false, duplicate: true, sent: true, client_event_id: id, pending: state.queue.length };
    for (var i = 0; i < state.queue.length; i++) {
      if (state.queue[i].client_event_id === id) return { queued: false, duplicate: true, sent: false, client_event_id: id, pending: state.queue.length };
    }
    state.queue.push(event);
    if (state.queue.length > LIMITS.maxQueue) state.queue = state.queue.slice(-LIMITS.maxQueue);
    saveState(state);
    return { queued: true, duplicate: false, client_event_id: id, pending: state.queue.length };
  }

  /* ── 배치 전송(1회 POST) ───────────────────────────────────────────────── */
  function scheduleRetry() {
    if (!cfg.autoRetry) return;
    clearRetry();
    var delay = RETRY_DELAYS[Math.min(retryStep, RETRY_DELAYS.length - 1)];
    retryStep++;
    retryTimer = schedule(delay, function () { retryTimer = null; flush(); });
  }

  function flush(options) {
    options = options || {};
    if (flushing) return flushing;
    var state = loadState();
    if (!state.queue.length) return Promise.resolve({ ok: true, sent: 0, pending: 0, skipped: true });
    if (!cfg.endpoint) return Promise.resolve({ ok: false, code: 'endpoint_unset', sent: 0, pending: state.queue.length });
    if (isOffline()) return Promise.resolve({ ok: false, code: 'offline', sent: 0, pending: state.queue.length });
    var doFetch = fetchFn();
    if (!doFetch) return Promise.resolve({ ok: false, code: 'no_fetch', sent: 0, pending: state.queue.length });

    var events = state.queue.slice(0, LIMITS.maxEventsPerBatch);
    var batch_id = deterministicUuid('batch|' + nowMs() + '|' + randHex(8));
    var body = {
      schema: BATCH_SCHEMA,
      batch_id: batch_id,
      sent_at: new Date(nowMs()).toISOString(),
      count: events.length,
      events: events
    };
    var init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store'
    };
    if (options.keepalive && cfg.keepalive) init.keepalive = true;

    var p;
    try {
      p = Promise.resolve(doFetch(cfg.endpoint, init)).then(function (res) {
        var status = res && typeof res.status === 'number' ? res.status : 0;
        var okHttp = res ? (res.ok === true || (status >= 200 && status < 300)) : false;
        var parse = (res && typeof res.json === 'function') ? res.json().catch(function () { return null; }) : Promise.resolve(null);
        return parse.then(function (data) { return { okHttp: okHttp, status: status, data: data }; });
      }).then(function (r) {
        return finishFlush(r, events, batch_id);
      }, function (err) {
        return finishFlush({ okHttp: false, status: 0, data: null, error: String(err && err.message || err) }, events, batch_id);
      });
    } catch (e) {
      p = Promise.resolve(finishFlush({ okHttp: false, status: 0, data: null, error: String(e && e.message || e) }, events, batch_id));
    }
    flushing = p.then(function (r) { flushing = null; return r; }, function (e) { flushing = null; throw e; });
    return flushing;
  }

  function finishFlush(r, events, batch_id) {
    var state = loadState();
    var data = r && r.data && typeof r.data === 'object' ? r.data : null;
    var ok = !!(r && r.okHttp && (!data || data.ok !== false));
    var ids = {};
    for (var i = 0; i < events.length; i++) ids[events[i].client_event_id] = true;

    if (ok) {
      var done = {};
      if (data && Array.isArray(data.accepted)) {
        for (var a = 0; a < data.accepted.length; a++) if (typeof data.accepted[a] === 'string') done[data.accepted[a]] = true;
      }
      if (data && Array.isArray(data.duplicates)) {
        for (var d = 0; d < data.duplicates.length; d++) if (typeof data.duplicates[d] === 'string') done[data.duplicates[d]] = true;
      }
      if (data && !Array.isArray(data.accepted) && !Array.isArray(data.duplicates)) {
        /* 응답에 명시 목록이 없으면 이번 배치 전체를 접수로 본다 */
        for (var id in ids) if (Object.prototype.hasOwnProperty.call(ids, id)) done[id] = true;
      }
      var sentCount = 0;
      state.queue = state.queue.filter(function (ev) {
        if (done[ev.client_event_id]) { sentCount++; return false; }
        return true;
      });
      for (var did in done) {
        if (!Object.prototype.hasOwnProperty.call(done, did)) continue;
        if (state.attempts[did] !== undefined) delete state.attempts[did];
        if (state.sentIds.indexOf(did) < 0) state.sentIds.push(did);
      }
      if (state.sentIds.length > LIMITS.maxSent) state.sentIds = state.sentIds.slice(-LIMITS.maxSent);
      saveState(state);
      retryStep = 0;
      clearRetry();
      var out = { ok: true, sent: sentCount, pending: state.queue.length, batch_id: batch_id, client_event_ids: Object.keys(done) };
      if (state.queue.length > 0) {
        /* 남은 큐가 있으면 다음 flush 예약(연속 배치) */
        scheduleRetry();
      }
      return out;
    }

    /* 실패 — 큐 유지, 시도 횟수 증가, 20회 초과분은 폐기 */
    var dropped = [];
    state.queue = state.queue.filter(function (ev) {
      if (!ids[ev.client_event_id]) return true;
      var n = (Number(state.attempts[ev.client_event_id]) || 0) + 1;
      if (n >= LIMITS.maxAttempts) { dropped.push(ev.client_event_id); delete state.attempts[ev.client_event_id]; return false; }
      state.attempts[ev.client_event_id] = n;
      return true;
    });
    saveState(state);
    scheduleRetry();
    return {
      ok: false,
      code: (data && data.code) || (r && r.status ? 'http_' + r.status : (r && r.error ? 'network_error' : 'unknown')),
      status: r ? r.status : 0,
      sent: 0,
      pending: state.queue.length,
      dropped: dropped,
      batch_id: batch_id
    };
  }

  /* ── 판 종료 처리 ──────────────────────────────────────────────────────── */
  function finalizeEvent(module, summary, ctx, session) {
    if (session && session.finished_event_id) {
      return { ok: true, skipped: 'session_already_finished', client_event_id: session.finished_event_id, pending: loadState().queue.length };
    }
    var event = buildEvent(module, summary, mergeContext(ctx, { __session: session }));
    if (session) session.finished_event_id = event.client_event_id;
    var q = enqueue(event);
    var result = {
      ok: true,
      client_event_id: event.client_event_id,
      event: event,
      queued: q.queued,
      duplicate: !!q.duplicate,
      already_sent: !!q.sent,
      pending: q.pending
    };
    if (cfg.autoFlush && cfg.endpoint && !isOffline()) {
      return flush().then(function (f) {
        result.transport = f;
        result.pending = f.pending;
        return result;
      });
    }
    if (cfg.endpoint && isOffline()) {
      result.transport = { ok: false, code: 'offline', sent: 0, pending: q.pending };
    } else if (!cfg.endpoint) {
      result.transport = { ok: false, code: 'endpoint_unset', sent: 0, pending: q.pending };
    }
    return Promise.resolve(result);
  }

  /* ── 공개 API ──────────────────────────────────────────────────────────── */
  var api = {
    VERSION: VERSION,
    EVENT_SCHEMA: EVENT_SCHEMA,
    BATCH_SCHEMA: BATCH_SCHEMA,
    QUEUE_KEY: QUEUE_KEY,
    MODULES: MODULES,
    LIMITS: LIMITS,
    REQUIRED_KEYS: ['client_event_id', 'module', 'subject', 'unit_id', 'correct_cnt', 'total_cnt', 'duration_sec', 'ended_at'],

    configure: function (options) {
      options = options || {};
      if (options.endpoint !== undefined) cfg.endpoint = options.endpoint ? String(options.endpoint) : null;
      if (options.fetch !== undefined) cfg.fetchImpl = options.fetch || null;
      if (options.storage !== undefined) cfg.storage = options.storage;
      if (options.now !== undefined) cfg.now = options.now || null;
      if (options.autoFlush !== undefined) cfg.autoFlush = !!options.autoFlush;
      if (options.autoRetry !== undefined) cfg.autoRetry = !!options.autoRetry;
      if (options.keepalive !== undefined) cfg.keepalive = !!options.keepalive;
      return api;
    },

    /** 5과목 코드 정규화(kor·math·soc·sci·eng) — 매핑 시험용으로도 노출 */
    normalizeSubject: normalizeSubject,
    normalizeModule: normalizeModule,
    deterministicUuid: deterministicUuid,
    isUuid: function (v) { return typeof v === 'string' && UUID_RE.test(v); },

    /** 로컬 큐·sentIds 스냅샷(읽기 전용 복사본) */
    pending: function () {
      var st = loadState();
      return { queue: st.queue.slice(), sentIds: st.sentIds.slice(), count: st.queue.length, attempts: JSON.parse(JSON.stringify(st.attempts || {})) };
    },
    pendingCount: function () { return loadState().queue.length; },
    sentIds: function () { return loadState().sentIds.slice(); },

    /** 엔드포인트·온라인 상태와 무관하게 큐를 비우고 다시 시작(시험·초기화용) */
    clearQueue: function () {
      var st = emptyState();
      saveState(st);
      clearRetry();
      return true;
    },

    /** 판 시작 — 세션 id·컨텍스트·로컬 카운터 초기화. 시작 시 대기열 flush 시도. */
    begin: function (module, options) {
      module = normalizeModule(module);
      options = options || {};
      var sess = newSession(module, mergeContext(options), options);
      sessions[module] = sess;
      if (options.flush !== false) { try { flush(); } catch (e) { } }
      return sess;
    },
    getSession: function (module) { return sessions[normalizeModule(module)] || null; },

    /** 문항 채점 직후 — 로컬 카운터만 올린다(네트워크 호출 0). */
    noteAnswer: function (module, correct, options) {
      module = normalizeModule(module);
      var s = sessions[module];
      if (!s) s = sessions[module] = newSession(module, options || {});
      options = options || {};
      s.total_cnt += 1;
      if (correct) s.correct_cnt += 1;
      if (options.unit_id) s.unit_id = cleanStr(options.unit_id);
      if (options.subject) s.subject = normalizeSubject(options.subject);
      return { correct_cnt: s.correct_cnt, total_cnt: s.total_cnt };
    },

    /** 판 종료 1회 — 이벤트 생성·큐 적재(+가능하면 즉시 배치 전송). Promise<결과> */
    finish: function (module, summary, context) {
      module = normalizeModule(module);
      var s = sessions[module] || null;
      var merged = mergeContext(s ? {
        subject: s.subject, unit_id: s.unit_id, class_id: s.class_id,
        student_token: s.student_token, grade: s.grade, publisher: s.publisher
      } : null, context || {});
      return finalizeEvent(module, summary || {}, merged, s);
    },

    /**
     * 게임 어댑터 — 한 페이지에 한 게임을 붙인다.
     *   createAdapter('survivor', { getContext: () => ({ subject, unit_id, class_id, student_token, grade, publisher }) })
     */
    createAdapter: function (module, options) {
      module = normalizeModule(module);
      options = options || {};
      function liveCtx() {
        var c = {};
        try { if (typeof options.getContext === 'function') c = options.getContext() || {}; } catch (e) { c = {}; }
        var s = sessions[module];
        if (s) c = mergeContext({ subject: s.subject, unit_id: s.unit_id, class_id: s.class_id, student_token: s.student_token, grade: s.grade, publisher: s.publisher }, c);
        return c;
      }
      return {
        module: module,
        begin: function (opts) {
          var ctx = mergeContext(liveCtx(), opts || {});
          var sess = newSession(module, ctx, opts || {});
          sessions[module] = sess;
          if (options.flushOnBegin !== false) { try { flush(); } catch (e) { } }
          return sess;
        },
        update: function (patch) {
          if (!sessions[module]) sessions[module] = newSession(module, liveCtx());
          var p = patch || {};
          if (p.subject !== undefined) sessions[module].subject = normalizeSubject(p.subject);
          if (p.unit_id !== undefined || p.unitId !== undefined) sessions[module].unit_id = cleanStr(p.unit_id || p.unitId);
          if (p.class_id !== undefined || p.classId !== undefined) sessions[module].class_id = cleanStr(p.class_id || p.classId);
          if (p.student_token !== undefined) sessions[module].student_token = cleanStr(p.student_token);
          if (p.publisher !== undefined) sessions[module].publisher = cleanStr(p.publisher);
          if (p.grade !== undefined) sessions[module].grade = p.grade === null || p.grade === '' ? null : Number(p.grade) || null;
          return sessions[module];
        },
        noteAnswer: function (correct, opts) { return api.noteAnswer(module, correct, opts); },
        count: function (correct, opts) { return api.noteAnswer(module, correct, opts); },
        finish: function (summary, extra) {
          var s = sessions[module] || null;
          var ctx = mergeContext(liveCtx(), extra || {});
          return finalizeEvent(module, summary || {}, ctx, s);
        },
        flush: function (opts) { return flush(opts); }
      };
    },

    /**
     * `ysys:arcade:finish` 자동 수신 어댑터.
     *   · window 'message' — 게임 → 허브 postMessage({ type:'ysys:arcade:finish', gameId, summary })
     *   · window CustomEvent('ysys:arcade:finish', { detail: summary | {gameId, summary} })
     *   · window 'online' → 대기열 flush
     *   · window 'pagehide' → 대기열 flush(keepalive)
     * options: { context, modules:[...] }  · 반환값은 해제(detach) 함수.
     */
    attach: function (target, options) {
      var win = target || root;
      options = options || {};
      if (!win || typeof win.addEventListener !== 'function') return function () { };
      function accepts(moduleId) {
        if (!moduleId) return true;
        if (Array.isArray(options.modules) && options.modules.length) return options.modules.indexOf(moduleId) >= 0;
        return true;
      }
      function onMessage(e) {
        var d = e && e.data;
        if (!d || typeof d !== 'object') return;
        if (d.type !== 'ysys:arcade:finish') return;
        var moduleId = normalizeModule(d.gameId || (d.summary && d.summary.gameId) || '');
        if (!accepts(moduleId)) return;
        api.handleFinish({ module: moduleId, summary: d.summary || {}, context: options.context || {} });
      }
      function onCustom(e) {
        var d = e && e.detail;
        if (!d || typeof d !== 'object') return;
        if (d.type === 'ysys:arcade:finish') d = d.detail || (d.summary ? { gameId: d.gameId, summary: d.summary } : null);
        if (!d || typeof d !== 'object') return;
        var moduleId = normalizeModule(d.gameId || d.module || (d.summary && d.summary.gameId) || '');
        if (!accepts(moduleId)) return;
        var summary = (d.summary && typeof d.summary === 'object') ? d.summary : d;
        api.handleFinish({ module: moduleId, summary: summary, context: options.context || {} });
      }
      function onOnline() { flush(); }
      function onPageHide() { if (loadState().queue.length) flush({ keepalive: true }); }
      win.addEventListener('message', onMessage);
      win.addEventListener('ysys:arcade:finish', onCustom);
      win.addEventListener('online', onOnline);
      win.addEventListener('pagehide', onPageHide);
      var detach = function () {
        try {
          win.removeEventListener('message', onMessage);
          win.removeEventListener('ysys:arcade:finish', onCustom);
          win.removeEventListener('online', onOnline);
          win.removeEventListener('pagehide', onPageHide);
        } catch (e) { }
      };
      attached.push(detach);
      return detach;
    },

    /** 이벤트 객체 핸들러(허브의 onGameFinish 등에서 직접 호출) — 요약에서 페이로드를 유도해 큐 적재+전송. */
    handleFinish: function (arg, summary, context) {
      var moduleId, sum, ctx;
      if (arg && typeof arg === 'object') {
        moduleId = arg.module || arg.gameId || (arg.summary && arg.summary.gameId) || '';
        sum = arg.summary || {};
        ctx = arg.context || {};
      } else {
        moduleId = arg;
        sum = summary || {};
        ctx = context || {};
      }
      moduleId = normalizeModule(moduleId);
      if (ctx && ctx.__session === undefined) {
        /* 세션이 이미 시작돼 있으면 그 컨텍스트(과목·단원·반)를 채운다 */
        var s = sessions[moduleId];
        if (s) ctx = mergeContext({ subject: s.subject, unit_id: s.unit_id, class_id: s.class_id, student_token: s.student_token, grade: s.grade }, ctx);
      }
      return finalizeEvent(moduleId, sum, ctx, null);
    },

    flush: function (options) { return flush(options || {}); },

    /** 시험용 — 내부 상태 스냅샷 */
    _state: function () {
      var st = loadState();
      return {
        endpointConfigured: !!cfg.endpoint,
        queue: st.queue.slice(),
        sentIds: st.sentIds.slice(),
        attempts: JSON.parse(JSON.stringify(st.attempts || {})),
        flushing: !!flushing,
        sessions: Object.keys(sessions).map(function (k) {
          var s = sessions[k];
          return { module: s.module, id: s.id, subject: s.subject, unit_id: s.unit_id, correct_cnt: s.correct_cnt, total_cnt: s.total_cnt, finished_event_id: s.finished_event_id };
        })
      };
    },

    /** 시험용 — 설정·세션·타이머 초기화(저장소는 유지) */
    _reset: function () {
      clearRetry();
      retryStep = 0;
      flushing = null;
      sessions = {};
      memState = null;
      cfg.endpoint = null; cfg.fetchImpl = null; cfg.storage = undefined; cfg.now = null;
      cfg.autoFlush = true; cfg.autoRetry = true; cfg.keepalive = true;
      for (var i = 0; i < attached.length; i++) { try { attached[i](); } catch (e) { } }
      attached = [];
      return true;
    }
  };

  root.YSYSArcadeSync = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
