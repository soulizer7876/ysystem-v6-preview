/* ============================================================================
 * games/_shared/ysys_arcade_sync.js — Y 아케이드 판 종료 1회 배치 학습 기록 훅
 *   (POST /api/arcade/sync 실계약 정합 · v2.0.0 · 의존성 0)
 *
 * 계약 정본: soulizer7876/ysystem `docs/3room_phase2_contract.md` §3 (0077)
 *   POST https://ysystem-eight.vercel.app/api/arcade/sync   Content-Type: application/json
 *   {
 *     "schema": "ysys.arcade.sync.batch.v1",
 *     "device_token": "<학생 기기 토큰 — student_qr_redeem/student_class_login/student_pin_set 응답의 64자 hex>",
 *     "events": [ 이벤트 1~100건 ]
 *   }
 *
 *   이벤트 1건 (§3-2)
 *     client_event_id : 필수 · [A-Za-z0-9_.:-]{1,120} · 전역 UNIQUE 멱등 키(결정적 UUID v4)
 *     module          : 'arcade' (서버 허용: map|lt|tower|angae|arcade|our|room2f)
 *     game            : 게임 id ≤40자 — 'survivor' | 'slime' | 'fishing' | 'crypto' | 'castle'
 *     subject         : 'kor'|'math'|'soc'|'sci'|'eng' (없으면 생략 · 모르는 값은 생략)
 *     unit_id         : [A-Za-z0-9_.:-]{1,64} (없거나 형식이 다르면 생략 — 빈 문자열을 보내면 invalid_unit)
 *     correct_cnt · total_cnt : 0~1000 · correct ≤ total
 *     duration_sec    : 0~86400
 *     occurred_at     : ISO-8601 (요약의 ts) — 계약 키는 occurred_at 이다(ended_at 은 서버가 모른다)
 *     payload         : 선택 JSON 객체 ≤2KB
 *
 *   응답 200(부분 수락 ack)
 *     { ok:true, schema:'ysys.arcade.sync.ack.v1', received, accepted, duplicates, rejected,
 *       results:[ { index, status:'accepted'|'duplicate'|'rejected', client_event_id, event_id?, code? } ] }
 *   HTTP 오류
 *     400 invalid · invalid_schema · invalid_device_token · invalid_events · empty_events · too_many_events
 *     401 invalid_device · device_revoked · device_expired
 *     403 pin_setup_required · student_inactive · class_archived
 *     503 unavailable
 *
 * 원칙
 *   · 문항별 POST 는 절대 하지 않는다. 채점은 기존 sha256-v1 즉시 채점 그대로.
 *   · 판이 끝날 때 이벤트 1건을 만들어 큐에 넣고, device_token 이 있으면 **딱 1회** 배치 POST.
 *   · device_token 이 없는 손님/데모 상태에서는 네트워크를 부르지 않는다.
 *       → 400/401 콘솔 오류 0, 조용히 localStorage['ysys.sync.queue.v1'] 대기큐에만 보관.
 *   · device_token 출처(우선순위)
 *       1) configure({ deviceToken }) / configure({ getDeviceToken: () => '…' })
 *       2) localStorage['ysys.student.device_token.v1']  ← 학생 로그인(0077)이 저장하는 정본 키
 *       3) 별칭 키 ysys.student.device_token · ysys.student.deviceToken ·
 *          ysys.arcade.device_token · ysys.device_token (여러 키를 찾지 못하면 하나만 있으면 사용)
 *       4) window.YSYS_STUDENT_DEVICE_TOKEN
 *     값은 [A-Za-z0-9_.:-]{16,200} 형식만 보낸다(64자 hex 권장). 형식이 아니면 없는 것으로 본다.
 *   · endpoint 기본값 DEFAULT_ENDPOINT. override(우선순위)
 *       configure({ endpoint }) → window.YSYS_ARCADE_SYNC_ENDPOINT →
 *       localStorage['ysys.arcade.sync.endpoint'] · ['ysys.sync.endpoint.v1'] →
 *       ?sync_endpoint=<url> → 기본값
 *       '' / 'off' / configure({ endpoint: null }) → 전송 안 함(비활성)
 *       ?sync=off 또는 localStorage['ysys.arcade.sync.enabled']='0' → 비활성
 *   · 응답 results[i] 로 이벤트별 처리: accepted·duplicate → 큐 제거(성공), rejected → 큐 제거(재전송 무의미).
 *     결과가 일부 비면 그 이벤트는 큐에 남겨 다음 기회에 재전송(같은 id 라 duplicate 로 안전).
 *   · 실패 처리
 *       400/401/403 → 같은 토큰으로 재시도하지 않음(authBlock · 콘솔 오류 0). 토큰이 바뀌면 자동 해제.
 *       503·네트워크 오류 → 큐 보관 + 지수 백오프(2·5·15·60초) 재시도, 20회 초과 시 폐기.
 *   · 다음 판 시작(begin) · online 복귀 · pagehide(keepalive) · attach() 시 대기열 flush.
 *   · client_event_id 는 결정적 UUID v4 — 시드 [game, subject, unit_id, occurred_at].
 *     같은 판의 요약(게임 페이지 finish 와 허브가 받은 요약)은 occurred_at(=summary.ts)이 같아 같은 id → 멱등.
 * ========================================================================== */
(function (root) {
  'use strict';

  var VERSION = '2.0.0';
  var EVENT_SCHEMA = 'ysys.arcade.sync.v1';           /* 옛 이벤트 표식(마이그레이션 판별용) */
  var BATCH_SCHEMA = 'ysys.arcade.sync.batch.v1';
  var ACK_SCHEMA = 'ysys.arcade.sync.ack.v1';
  var SYNC_MODULE = 'arcade';
  var QUEUE_KEY = 'ysys.sync.queue.v1';
  var DEFAULT_ENDPOINT = 'https://ysystem-eight.vercel.app/api/arcade/sync';
  var MODULES = ['survivor', 'slime', 'fishing', 'crypto', 'castle'];
  var SERVER_MODULES = ['map', 'lt', 'tower', 'angae', 'arcade', 'our', 'room2f'];

  var DEVICE_TOKEN_KEYS = [
    'ysys.student.device_token.v1',
    'ysys.student.device_token',
    'ysys.student.deviceToken',
    'ysys.arcade.device_token',
    'ysys.device_token'
  ];
  var ENDPOINT_KEYS = ['ysys.arcade.sync.endpoint', 'ysys.sync.endpoint.v1'];
  var ENABLED_KEYS = ['ysys.arcade.sync.enabled', 'ysys.sync.enabled'];

  var TOKEN_RE = /^[A-Za-z0-9_.:-]{16,200}$/;
  var EVENT_ID_RE = /^[A-Za-z0-9_.:-]{1,120}$/;
  var UNIT_RE = /^[A-Za-z0-9_.:-]{1,64}$/;

  var LIMITS = {
    maxQueue: 200,
    maxSent: 1000,
    maxAttempts: 20,
    maxEventsPerBatch: 100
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
    c = '4' + c.slice(1);
    d = ((parseInt(d.charAt(0), 16) & 0x3) | 0x8).toString(16) + d.slice(1);
    return a + '-' + b + '-' + c + '-' + d + '-' + e;
  }

  function tokenTag(token) {
    var h = cyrb128('tok|' + String(token || ''));
    return (h[0] >>> 0).toString(16) + (h[1] >>> 0).toString(16);
  }

  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  /* ── 과목 정규화 — 5과목 kor · math · soc · sci · eng (모르는 값 → '') ── */
  var SUBJECT_ALIASES = {
    kor: 'kor', korean: 'kor', '국어': 'kor',
    math: 'math', mathematics: 'math', '수학': 'math',
    soc: 'soc', social: 'soc', '사회': 'soc',
    sci: 'sci', science: 'sci', '과학': 'sci',
    eng: 'eng', english: 'eng', '영어': 'eng'
  };
  function normalizeSubject(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase();
    if (!s) return '';
    return SUBJECT_ALIASES[s] || '';
  }

  var MODULE_ALIASES = {
    survivor: 'survivor', slime: 'slime', fishing: 'fishing', crypto: 'crypto', castle: 'castle',
    treasure: 'survivor'
  };
  function normalizeModule(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase();
    return MODULE_ALIASES[s] || s || 'arcade';
  }

  /* ── 설정·저장소 ───────────────────────────────────────────────────────── */
  var cfg = {
    endpoint: undefined,     /* undefined = 자동(기본값/override 규칙) · null = 비활성 · string = 지정 */
    deviceToken: undefined,
    getDeviceToken: null,
    fetchImpl: null,
    storage: undefined,
    now: null,
    autoFlush: true,
    autoRetry: true,
    keepalive: true,
    debug: false
  };
  var memState = null;       /* localStorage 못 쓰는 환경 폴백 */
  var flushing = null;       /* 진행 중 flush Promise */
  var retryTimer = null;
  var retryStep = 0;
  var sessions = {};         /* game id → 현재 판 세션 */
  var attached = [];
  var globalsHooked = false;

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
  function logDebug() {
    if (!cfg.debug) return;
    try { if (typeof root.console !== 'undefined' && root.console && root.console.debug) root.console.debug.apply(root.console, arguments); } catch (e) { }
  }

  /* ── device_token ──────────────────────────────────────────────────────── */
  function cleanToken(value) {
    if (typeof value !== 'string') return '';
    var t = value.trim();
    if (!t || t.length < 16 || t.length > 200) return '';
    return TOKEN_RE.test(t) ? t : '';
  }
  function parseTokenValue(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    var direct = cleanToken(raw);
    if (direct) return direct;
    try {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        return cleanToken(String(o.device_token || o.deviceToken || o.token ||
          (o.device && (o.device.device_token || o.device.deviceToken)) || o.device || ''));
      }
    } catch (e) { }
    return '';
  }
  function getDeviceToken() {
    if (cfg.deviceToken !== undefined && cfg.deviceToken !== null) {
      var c = cleanToken(String(cfg.deviceToken));
      if (c) return c;
    }
    if (typeof cfg.getDeviceToken === 'function') {
      try { var p = cleanToken(String(cfg.getDeviceToken() || '')); if (p) return p; } catch (e) { }
    }
    var st = storageGet();
    if (st) {
      for (var i = 0; i < DEVICE_TOKEN_KEYS.length; i++) {
        var raw = null;
        try { raw = st.getItem(DEVICE_TOKEN_KEYS[i]); } catch (e) { raw = null; }
        var t = parseTokenValue(raw);
        if (t) return t;
      }
    }
    try {
      var g = parseTokenValue(typeof root.YSYS_STUDENT_DEVICE_TOKEN === 'string' ? root.YSYS_STUDENT_DEVICE_TOKEN : '');
      if (g) return g;
    } catch (e) { }
    return '';
  }

  /* ── endpoint ──────────────────────────────────────────────────────────── */
  function normalizeEndpoint(value) {
    if (value === undefined) return undefined;
    if (value === null) return null;
    var s = String(value).trim();
    if (!s) return null;
    var low = s.toLowerCase();
    if (low === 'off' || low === 'false' || low === '0' || low === 'none' || low === 'disabled') return null;
    return s;
  }
  function queryParam(name) {
    try {
      var search = root && root.location ? String(root.location.search || '') : '';
      if (!search) return null;
      var re = new RegExp('[?&]' + name + '=([^&#]*)');
      var m = re.exec(search);
      if (!m) return null;
      try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
    } catch (e) { return null; }
  }
  function resolveEndpoint() {
    if (cfg.endpoint !== undefined) return cfg.endpoint;
    try {
      if (typeof root.YSYS_ARCADE_SYNC_ENDPOINT !== 'undefined') {
        var g = normalizeEndpoint(root.YSYS_ARCADE_SYNC_ENDPOINT);
        if (g !== undefined) return g;
      }
    } catch (e) { }
    var st = storageGet();
    if (st) {
      for (var e = 0; e < ENABLED_KEYS.length; e++) {
        var en = null;
        try { en = st.getItem(ENABLED_KEYS[e]); } catch (err) { en = null; }
        if (en !== null && en !== undefined) {
          var el = String(en).trim().toLowerCase();
          if (el === '0' || el === 'false' || el === 'off' || el === 'no') return null;
        }
      }
      for (var i = 0; i < ENDPOINT_KEYS.length; i++) {
        var raw = null;
        try { raw = st.getItem(ENDPOINT_KEYS[i]); } catch (err2) { raw = null; }
        if (raw !== null && raw !== undefined) return normalizeEndpoint(raw);
      }
    }
    var qOff = queryParam('sync');
    if (qOff !== null) {
      var ql = String(qOff).trim().toLowerCase();
      if (ql === 'off' || ql === '0' || ql === 'false') return null;
    }
    var q = queryParam('sync_endpoint');
    if (q !== null) return normalizeEndpoint(q);
    return DEFAULT_ENDPOINT;
  }

  /* ── 상태 저장 ─────────────────────────────────────────────────────────── */
  function emptyState() {
    return { v: 2, queue: [], sentIds: [], attempts: {}, authBlock: null, updatedAt: null };
  }

  function cleanInt(v) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return 0;
    return Math.floor(n);
  }
  function clampInt(v, min, max) {
    var n = cleanInt(v);
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }
  function cleanStr(v) {
    return String(v === undefined || v === null ? '' : v).trim().slice(0, 120);
  }
  function cleanUnitId(v) {
    var s = cleanStr(v);
    if (!s) return '';
    if (s.toLowerCase() === 'all') return '';
    if (!UNIT_RE.test(s)) return '';
    return s;
  }
  function cleanGame(v) {
    var s = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
    s = s.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 40);
    return s || SYNC_MODULE;
  }

  /* 옛(v1.0.0) 큐 항목(module=게임 id, ended_at, schema, class_id…)을 계약 모양으로 정리.
     계약과 맞지 않으면 null(버림). */
  function normalizeQueuedEvent(ev) {
    if (!ev || typeof ev !== 'object') return null;
    var id = typeof ev.client_event_id === 'string' ? ev.client_event_id.trim() : '';
    if (!id || !EVENT_ID_RE.test(id)) return null;

    var isLegacy = ev.schema === EVENT_SCHEMA || ev.ended_at !== undefined || ev.module_version !== undefined;
    var rawModule = String(ev.module === undefined || ev.module === null ? '' : ev.module).trim().toLowerCase();
    var game = cleanGame(ev.game || (isLegacy || SERVER_MODULES.indexOf(rawModule) < 0 ? rawModule : SYNC_MODULE));
    var total = clampInt(ev.total_cnt !== undefined ? ev.total_cnt : ev.totalCnt, 0, 1000);
    var correct = clampInt(ev.correct_cnt !== undefined ? ev.correct_cnt : ev.correctCnt, 0, 1000);
    if (correct > total) total = correct;
    if (total > 1000) { total = 1000; if (correct > total) correct = total; }
    var dur = clampInt(ev.duration_sec !== undefined ? ev.duration_sec : ev.durationSec, 0, 86400);
    var subject = normalizeSubject(ev.subject);
    var unit = cleanUnitId(ev.unit_id !== undefined ? ev.unit_id : ev.unitId);
    var occurred = ev.occurred_at || ev.occurredAt || ev.ended_at || ev.ts || null;
    var out = {
      client_event_id: id,
      module: SYNC_MODULE,
      game: game,
      correct_cnt: correct,
      total_cnt: total,
      duration_sec: dur,
      occurred_at: typeof occurred === 'string' && occurred ? occurred : new Date(nowMs()).toISOString()
    };
    if (subject) out.subject = subject;
    if (unit) out.unit_id = unit;
    if (ev.status === 'not_started' || ev.status === 'in_progress' || ev.status === 'done') out.status = ev.status;
    if (ev.progress_cur !== undefined && isFinite(Number(ev.progress_cur))) {
      out.progress_cur = clampInt(ev.progress_cur, 0, 100000);
    }
    if (ev.progress_total !== undefined && isFinite(Number(ev.progress_total))) {
      out.progress_total = clampInt(ev.progress_total, 0, 100000);
    }
    if (ev.payload && typeof ev.payload === 'object' && !Array.isArray(ev.payload)) {
      try { if (JSON.stringify(ev.payload).length <= 1024) out.payload = ev.payload; } catch (e) { }
    }
    return out;
  }

  function sanitizeState(raw) {
    var st = emptyState();
    if (!raw || typeof raw !== 'object') return st;
    if (Array.isArray(raw.queue)) {
      var seen = {};
      for (var i = 0; i < raw.queue.length; i++) {
        var ev = normalizeQueuedEvent(raw.queue[i]);
        if (!ev) continue;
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
    if (raw.authBlock && typeof raw.authBlock === 'object' && typeof raw.authBlock.tokenTag === 'string') {
      st.authBlock = {
        tokenTag: raw.authBlock.tokenTag,
        code: typeof raw.authBlock.code === 'string' ? raw.authBlock.code : '',
        status: Number(raw.authBlock.status) || 0,
        at: typeof raw.authBlock.at === 'string' ? raw.authBlock.at : ''
      };
    }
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
    state.v = 2;
    state.updatedAt = new Date(nowMs()).toISOString();
    memState = state;
    var st = storageGet();
    if (!st) return false;
    try { st.setItem(QUEUE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  /* ── 값 정리 ───────────────────────────────────────────────────────────── */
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
      if (typeof summary.occurred_at === 'string') { var p2 = Date.parse(summary.occurred_at); if (isFinite(p2)) return p2; }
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
      unit_id: cleanUnitId(ctx.unit_id || ctx.unitId || ctx.unit || ''),
      publisher: cleanStr(ctx.publisher || ''),
      grade: ctx.grade !== undefined && ctx.grade !== null && ctx.grade !== '' ? Number(ctx.grade) || null : null,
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
      return {
        correct_cnt: clampInt(session.correct_cnt, 0, 1000),
        total_cnt: clampInt(Math.max(cleanInt(session.correct_cnt), cleanInt(session.total_cnt)), 0, 1000)
      };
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
    correct = clampInt(correct === null ? 0 : correct, 0, 1000);
    total = clampInt(total === null ? 0 : total, 0, 1000);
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
    if (candidates.length) return clampInt(Math.round(candidates[0]), 0, 86400);
    if (session && session.started_at) return clampInt(Math.round(Math.max(0, endedMs - session.started_at) / 1000), 0, 86400);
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

  function buildPayload(summary, ctx, session, score) {
    var p = {};
    if (score !== null && isFinite(score)) p.score = score;
    var grade = summary.grade !== undefined && summary.grade !== null ? Number(summary.grade) : (ctx.grade !== undefined && ctx.grade !== null ? Number(ctx.grade) : (session ? session.grade : null));
    if (grade && isFinite(grade) && grade >= 1 && grade <= 6) p.grade = Math.round(grade);
    var publisher = cleanStr(summary.publisher || ctx.publisher || (session && session.publisher) || '').slice(0, 30);
    if (publisher) p.publisher = publisher;
    if (summary.mode !== undefined && summary.mode !== null && typeof summary.mode === 'string') p.mode = cleanStr(summary.mode).slice(0, 20);
    if (summary.milestone !== undefined && summary.milestone !== null && typeof summary.milestone === 'string') p.milestone = cleanStr(summary.milestone).slice(0, 40);
    if (typeof summary.victory === 'boolean') p.victory = summary.victory;
    if (typeof summary.rank === 'number' && isFinite(summary.rank)) p.rank = Math.max(1, Math.round(summary.rank));
    if (typeof summary.players === 'number' && isFinite(summary.players)) p.players = Math.max(1, Math.round(summary.players));
    var keys = 0;
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) keys++;
    if (!keys) return null;
    try {
      var json = JSON.stringify(p);
      if (json.length > 1024) return null;      /* 서버 한도 2KB(JSON 바이트) — 여유 있게 1KB 이하만 */
    } catch (e) { return null; }
    return p;
  }

  function buildEvent(module, summary, ctx) {
    summary = (summary && typeof summary === 'object') ? summary : {};
    ctx = ctx || {};
    var session = ctx.__session || null;
    var game = cleanGame(module);
    var endedMs = endedMsOf(summary);
    var occurred_at = toIso(endedMs);
    var counts = deriveCounts(game, summary, session);
    var duration_sec = deriveDuration(summary, session, endedMs);
    var subject = normalizeSubject(
      (ctx.subject !== undefined && ctx.subject !== null && ctx.subject !== '' ? ctx.subject : null) ||
      summary.subject || summary.subjectKo || summary.subject_ko || (session && session.subject) || '');
    var unit_id = cleanUnitId(
      summary.unit_id || summary.unitId || ctx.unit_id || ctx.unitId || ctx.unit ||
      (session && session.unit_id) || '');
    var score = deriveScore(summary, session);
    var payload = buildPayload(summary, ctx, session, score);

    /* 결정적 시드 — 게임 페이지와 허브가 같은 판을 두 번 처리해도 같은 id ( counts·duration 제외 ) */
    var seed = [game, subject, unit_id, occurred_at].join('|');
    var event = {
      client_event_id: deterministicUuid(seed),
      module: SYNC_MODULE,
      game: game,
      correct_cnt: counts.correct_cnt,
      total_cnt: counts.total_cnt,
      duration_sec: duration_sec,
      occurred_at: occurred_at
    };
    if (subject) event.subject = subject;
    if (unit_id) event.unit_id = unit_id;
    if (payload) event.payload = payload;
    if (summary.status === 'not_started' || summary.status === 'in_progress' || summary.status === 'done') {
      event.status = summary.status;
    }
    if (summary.progress_cur !== undefined && isFinite(Number(summary.progress_cur))) {
      event.progress_cur = clampInt(summary.progress_cur, 0, 100000);
    }
    if (summary.progress_total !== undefined && isFinite(Number(summary.progress_total))) {
      event.progress_total = clampInt(summary.progress_total, 0, 100000);
    }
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
    retryTimer = schedule(delay, function () { retryTimer = null; try { flush(); } catch (e) { } });
  }

  function flush(options) {
    options = options || {};
    if (flushing) return flushing;
    var state = loadState();
    if (!state.queue.length) return Promise.resolve({ ok: true, sent: 0, pending: 0, skipped: true });

    var endpoint = resolveEndpoint();
    if (!endpoint) return Promise.resolve({ ok: false, code: 'endpoint_unset', skipped: true, sent: 0, pending: state.queue.length });

    var token = getDeviceToken();
    if (!token) return Promise.resolve({ ok: false, code: 'no_device_token', skipped: true, sent: 0, pending: state.queue.length });

    if (state.authBlock && state.authBlock.tokenTag === tokenTag(token)) {
      return Promise.resolve({ ok: false, code: 'auth_blocked', reason: state.authBlock.code || '', skipped: true, sent: 0, pending: state.queue.length });
    }
    if (isOffline()) return Promise.resolve({ ok: false, code: 'offline', skipped: true, sent: 0, pending: state.queue.length });
    var doFetch = fetchFn();
    if (!doFetch) return Promise.resolve({ ok: false, code: 'no_fetch', skipped: true, sent: 0, pending: state.queue.length });

    var events = state.queue.slice(0, LIMITS.maxEventsPerBatch);
    var body = {
      schema: BATCH_SCHEMA,
      device_token: token,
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
      p = Promise.resolve(doFetch(endpoint, init)).then(function (res) {
        var status = res && typeof res.status === 'number' ? res.status : 0;
        var okHttp = res ? (res.ok === true || (status >= 200 && status < 300)) : false;
        var parse = (res && typeof res.json === 'function') ? res.json().catch(function () { return null; }) : Promise.resolve(null);
        return parse.then(function (data) { return { okHttp: okHttp, status: status, data: data }; });
      }).then(function (r) {
        return finishFlush(r, events, token);
      }, function (err) {
        return finishFlush({ okHttp: false, status: 0, data: null, error: String(err && err.message || err) }, events, token);
      });
    } catch (e) {
      p = Promise.resolve(finishFlush({ okHttp: false, status: 0, data: null, error: String(e && e.message || e) }, events, token));
    }
    flushing = p.then(function (r) { flushing = null; return r; }, function (e) { flushing = null; return { ok: false, code: 'internal', error: String(e && e.message || e), sent: 0, pending: loadState().queue.length }; });
    return flushing;
  }

  function finishFlush(r, events, token) {
    var state = loadState();
    var data = r && r.data && typeof r.data === 'object' ? r.data : null;
    var ok = !!(r && r.okHttp && (!data || data.ok !== false));
    var ids = {};
    for (var i = 0; i < events.length; i++) ids[events[i].client_event_id] = true;

    if (ok) {
      var done = {};       /* id → 'accepted' | 'duplicate' */
      var rejected = {};   /* id → code */
      var counts = { accepted: 0, duplicates: 0, rejected: 0 };

      if (data && Array.isArray(data.results)) {
        /* 계약 §3-3 — 이벤트별 부분 수락 결과 */
        for (var k = 0; k < data.results.length; k++) {
          var item = data.results[k];
          if (!item || typeof item !== 'object') continue;
          var idx = Number(item.index);
          var ev = (isFinite(idx) && idx >= 0 && idx < events.length) ? events[idx] : null;
          var evId = (ev && ev.client_event_id) || (typeof item.client_event_id === 'string' ? item.client_event_id : '');
          if (!evId || !ids[evId]) continue;
          if (item.status === 'accepted') { if (!done[evId]) { done[evId] = 'accepted'; counts.accepted++; } }
          else if (item.status === 'duplicate') { if (!done[evId]) { done[evId] = 'duplicate'; counts.duplicates++; } }
          else if (item.status === 'rejected') { if (!done[evId] && !rejected[evId]) { rejected[evId] = String(item.code || 'rejected'); counts.rejected++; } }
        }
      } else if (data && (Array.isArray(data.accepted) || Array.isArray(data.duplicates))) {
        /* 옛(v1) ack 모양 — id 배열 */
        if (Array.isArray(data.accepted)) {
          for (var a = 0; a < data.accepted.length; a++) {
            var aid = data.accepted[a];
            if (typeof aid === 'string' && ids[aid] && !done[aid]) { done[aid] = 'accepted'; counts.accepted++; }
          }
        }
        if (Array.isArray(data.duplicates)) {
          for (var d = 0; d < data.duplicates.length; d++) {
            var did = data.duplicates[d];
            if (typeof did === 'string' && ids[did] && !done[did]) { done[did] = 'duplicate'; counts.duplicates++; }
          }
        }
      } else {
        /* 결과 목록이 없는 ack — 이번 배치 전체를 접수로 본다 */
        for (var id in ids) {
          if (Object.prototype.hasOwnProperty.call(ids, id)) {
            done[id] = 'accepted';
            counts.accepted++;
          }
        }
      }

      var pendingIds = {};   /* 결과가 비어 큐에 남길 id */
      state.queue = state.queue.filter(function (ev) {
        var eid = ev.client_event_id;
        if (done[eid] || rejected[eid]) return false;
        if (ids[eid]) pendingIds[eid] = true;
        return true;
      });
      for (var eid2 in done) {
        if (!Object.prototype.hasOwnProperty.call(done, eid2)) continue;
        if (state.attempts[eid2] !== undefined) delete state.attempts[eid2];
        if (state.sentIds.indexOf(eid2) < 0) state.sentIds.push(eid2);
      }
      for (var eid3 in rejected) {
        if (!Object.prototype.hasOwnProperty.call(rejected, eid3)) continue;
        if (state.attempts[eid3] !== undefined) delete state.attempts[eid3];
      }
      if (state.sentIds.length > LIMITS.maxSent) state.sentIds = state.sentIds.slice(-LIMITS.maxSent);
      state.authBlock = null;
      retryStep = 0;
      clearRetry();
      saveState(state);
      if (rejected && counts.rejected > 0) {
        logDebug('[ysys_arcade_sync] rejected', JSON.stringify(rejected));
      }
      if (state.queue.length > 0) scheduleRetry();   /* 남은 큐(연속 배치 또는 결과 누락) 재시도 */
      var out = {
        ok: true,
        sent: counts.accepted + counts.duplicates,
        accepted: counts.accepted,
        duplicates: counts.duplicates,
        rejected: counts.rejected,
        pending: state.queue.length,
        client_event_ids: Object.keys(done)
      };
      if (counts.rejected > 0) out.rejected_codes = rejected;
      return out;
    }

    /* 실패 */
    var status = r ? r.status : 0;
    var code = (data && data.code) || (status ? 'http_' + status : (r && r.error ? 'network_error' : 'unknown'));

    if (status >= 400 && status < 500) {
      /* 400 봉투 오류 · 401 기기 토큰 · 403 PIN/학생/반 — 같은 토큰으로 재시도해도 같다 → 조용히 멈춤 */
      state.authBlock = { tokenTag: tokenTag(token), code: code, status: status, at: new Date(nowMs()).toISOString() };
      saveState(state);
      clearRetry();
      return { ok: false, code: code, status: status, sent: 0, pending: state.queue.length, auth_blocked: true };
    }

    /* 503 · 네트워크 오류 — 큐 유지, 시도 횟수 증가, 20회 초과분은 폐기 */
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
      code: code,
      status: status,
      sent: 0,
      pending: state.queue.length,
      dropped: dropped
    };
  }

  /* ── 판 종료 처리 ──────────────────────────────────────────────────────── */
  function finalizeEvent(module, summary, ctx, session) {
    if (session && session.finished_event_id) {
      return Promise.resolve({
        ok: true, skipped: 'session_already_finished', client_event_id: session.finished_event_id,
        pending: loadState().queue.length, transport: { ok: true, skipped: true, sent: 0 }
      });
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
    var canSend = !!(cfg.autoFlush && resolveEndpoint() && getDeviceToken() && !isOffline());
    if (canSend) {
      return flush().then(function (f) {
        result.transport = f;
        result.pending = f && typeof f.pending === 'number' ? f.pending : loadState().queue.length;
        return result;
      });
    }
    if (!resolveEndpoint()) result.transport = { ok: false, code: 'endpoint_unset', skipped: true, sent: 0, pending: q.pending };
    else if (!getDeviceToken()) result.transport = { ok: false, code: 'no_device_token', skipped: true, sent: 0, pending: q.pending };
    else if (isOffline()) result.transport = { ok: false, code: 'offline', skipped: true, sent: 0, pending: q.pending };
    else result.transport = { ok: false, code: 'skipped', skipped: true, sent: 0, pending: q.pending };
    return Promise.resolve(result);
  }

  /* ── 전역 online/pagehide 훅(스크립트를 싣는 모든 페이지에 1회) ─────────── */
  function hookGlobals() {
    if (globalsHooked) return;
    if (!root || typeof root.addEventListener !== 'function') return;
    globalsHooked = true;
    root.addEventListener('online', function () { try { flush(); } catch (e) { } });
    root.addEventListener('pagehide', function () {
      try {
        if (loadState().queue.length && getDeviceToken() && resolveEndpoint()) flush({ keepalive: true });
      } catch (e) { }
    });
  }

  /* ── 공개 API ──────────────────────────────────────────────────────────── */
  var api = {
    VERSION: VERSION,
    EVENT_SCHEMA: EVENT_SCHEMA,
    BATCH_SCHEMA: BATCH_SCHEMA,
    ACK_SCHEMA: ACK_SCHEMA,
    SYNC_MODULE: SYNC_MODULE,
    QUEUE_KEY: QUEUE_KEY,
    DEFAULT_ENDPOINT: DEFAULT_ENDPOINT,
    DEVICE_TOKEN_KEYS: DEVICE_TOKEN_KEYS,
    MODULES: MODULES,
    LIMITS: LIMITS,
    REQUIRED_KEYS: ['client_event_id', 'module', 'game', 'correct_cnt', 'total_cnt', 'duration_sec', 'occurred_at'],

    configure: function (options) {
      options = options || {};
      if (options.endpoint !== undefined) cfg.endpoint = normalizeEndpoint(options.endpoint);
      if (options.deviceToken !== undefined) cfg.deviceToken = options.deviceToken ? String(options.deviceToken) : undefined;
      if (options.getDeviceToken !== undefined) cfg.getDeviceToken = typeof options.getDeviceToken === 'function' ? options.getDeviceToken : null;
      if (options.fetch !== undefined) cfg.fetchImpl = options.fetch || null;
      if (options.storage !== undefined) cfg.storage = options.storage;
      if (options.now !== undefined) cfg.now = options.now || null;
      if (options.autoFlush !== undefined) cfg.autoFlush = !!options.autoFlush;
      if (options.autoRetry !== undefined) cfg.autoRetry = !!options.autoRetry;
      if (options.keepalive !== undefined) cfg.keepalive = !!options.keepalive;
      if (options.debug !== undefined) cfg.debug = !!options.debug;
      return api;
    },

    /** 5과목 코드 정규화(kor·math·soc·sci·eng) — 모르는 값은 '' */
    normalizeSubject: normalizeSubject,
    normalizeModule: normalizeModule,
    deterministicUuid: deterministicUuid,
    isUuid: function (v) { return typeof v === 'string' && UUID_RE.test(v); },

    /** 현재 설정 기준 endpoint(해석 결과) — null 이면 비활성 */
    resolveEndpoint: function () { return resolveEndpoint(); },
    /** 현재 읽히는 device_token(없으면 '') */
    getDeviceToken: function () { return getDeviceToken(); },
    hasDeviceToken: function () { return !!getDeviceToken(); },
    /** 기기 토큰을 정본 localStorage 키에 저장(학생 로그인 0077 응답 device_token) — 저장 후 authBlock 해제 */
    setDeviceToken: function (token) {
      var t = cleanToken(String(token || ''));
      if (!t) return false;
      var st = storageGet();
      if (st) {
        try { st.setItem(DEVICE_TOKEN_KEYS[0], t); } catch (e) { return false; }
      }
      cfg.deviceToken = t;
      var state = loadState();
      if (state.authBlock) { state.authBlock = null; saveState(state); }
      return true;
    },
    /** 400/401/403 로 멈춘 전송 재개(토큰을 고친 뒤 수동 호출) */
    clearAuthBlock: function () {
      var state = loadState();
      if (state.authBlock) { state.authBlock = null; saveState(state); clearRetry(); return true; }
      return false;
    },

    /** 로컬 큐·sentIds 스냅샷(읽기 전용 복사본) */
    pending: function () {
      var st = loadState();
      return {
        queue: st.queue.slice(),
        sentIds: st.sentIds.slice(),
        count: st.queue.length,
        attempts: JSON.parse(JSON.stringify(st.attempts || {})),
        authBlock: st.authBlock ? JSON.parse(JSON.stringify(st.authBlock)) : null
      };
    },
    pendingCount: function () { return loadState().queue.length; },
    sentIds: function () { return loadState().sentIds.slice(); },

    /** 엔드포인트·온라인 상태와 무관하게 큐를 비우고 다시 시작(시험·초기화용) */
    clearQueue: function () {
      saveState(emptyState());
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
      if (options.unit_id) s.unit_id = cleanUnitId(options.unit_id);
      if (options.subject) s.subject = normalizeSubject(options.subject);
      return { correct_cnt: s.correct_cnt, total_cnt: s.total_cnt };
    },

    /** 판 종료 1회 — 이벤트 생성·큐 적재(+가능하면 즉시 배치 1회 전송). Promise<결과> */
    finish: function (module, summary, context) {
      module = normalizeModule(module);
      var s = sessions[module] || null;
      var merged = mergeContext(s ? {
        subject: s.subject, unit_id: s.unit_id, publisher: s.publisher, grade: s.grade
      } : null, context || {});
      return finalizeEvent(module, summary || {}, merged, s);
    },

    /**
     * 게임 어댑터 — 한 페이지에 한 게임을 붙인다.
     *   createAdapter('survivor', { getContext: () => ({ subject, unit_id, grade, publisher }) })
     */
    createAdapter: function (module, options) {
      module = normalizeModule(module);
      options = options || {};
      function liveCtx() {
        var c = {};
        try { if (typeof options.getContext === 'function') c = options.getContext() || {}; } catch (e) { c = {}; }
        var s = sessions[module];
        if (s) c = mergeContext({ subject: s.subject, unit_id: s.unit_id, publisher: s.publisher, grade: s.grade }, c);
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
          if (p.unit_id !== undefined || p.unitId !== undefined) sessions[module].unit_id = cleanUnitId(p.unit_id || p.unitId);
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
     * `ysys:arcade:finish` 자동 수신 어댑터(임베드·팝업 호스트용 · 허브는 각 게임이 직접 보내므로 미사용).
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
      function onOnline() { try { flush(); } catch (e) { } }
      function onPageHide() { try { if (loadState().queue.length && getDeviceToken()) flush({ keepalive: true }); } catch (e) { } }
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

    /** 이벤트 객체 핸들러(호스트의 onGameFinish 등에서 직접 호출) — 요약에서 페이로드를 유도해 큐 적재+전송. */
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
        var s = sessions[moduleId];
        if (s) ctx = mergeContext({ subject: s.subject, unit_id: s.unit_id, publisher: s.publisher, grade: s.grade }, ctx);
      }
      return finalizeEvent(moduleId, sum, ctx, null);
    },

    flush: function (options) { return flush(options || {}); },

    /** 시험용 — 내부 상태 스냅샷 */
    _state: function () {
      var st = loadState();
      var tok = getDeviceToken();
      return {
        endpointConfigured: !!resolveEndpoint(),
        endpointResolved: resolveEndpoint(),
        defaultEndpoint: DEFAULT_ENDPOINT,
        deviceTokenPresent: !!tok,
        authBlocked: !!(st.authBlock && tok && st.authBlock.tokenTag === tokenTag(tok)),
        authBlock: st.authBlock ? JSON.parse(JSON.stringify(st.authBlock)) : null,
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
      cfg.endpoint = undefined; cfg.deviceToken = undefined; cfg.getDeviceToken = null;
      cfg.fetchImpl = null; cfg.storage = undefined; cfg.now = null;
      cfg.autoFlush = true; cfg.autoRetry = true; cfg.keepalive = true; cfg.debug = false;
      for (var i = 0; i < attached.length; i++) { try { attached[i](); } catch (e) { } }
      attached = [];
      return true;
    }
  };

  hookGlobals();

  root.YSYSArcadeSync = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
