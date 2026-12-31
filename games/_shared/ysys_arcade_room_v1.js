/*! ysys_arcade_room_v1.js — Y-SYSTEM 아케이드 공용 방 어댑터 (YSYS_ARCADE_ROOM_V1)
 *  규격서: YSYS_ARCADE_ROOM_SPEC_V1.md  ·  버전 1.0.0  ·  의존성 0 (단일 HTML 인라인 가능)
 *
 *  공개 API — window.YSYSArcadeRoom
 *    configure({ supabaseUrl, supabaseAnonKey })   Supabase Realtime Broadcast 설정 주입(선택)
 *    createRoom(opts)  -> room 핸들 (교사·호스트)   opts { game, roomCode?, codeLength?, hostName?, transport? }
 *    joinRoom(opts)    -> room 핸들 (학생·플레이어) opts { game, roomCode, profile?, transport? }
 *    send(handle, type, payload) -> boolean         handle.send(type, payload) 와 동일
 *    on(handle, type, cb) -> off()                  handle.on(type, cb) · type '*' = 모든 이벤트
 *    close(handle)                                  handle.close()
 *    getMode(handle) -> 'supabase' | 'broadcastchannel' | 'simulation' | 'closed'
 *    getState(handle) · resync(handle) · setExtra(handle, patch) · makeRoomCode(len) · validateRoomCode(code) · channelName(game, code)
 *
 *  엔벨로프: { type, room, from, ts, payload }  — 알파 games/fishing partyTransport 와 1:1 호환
 *  공통 이벤트 8종: join, leave, host_settings, host_start, score_update, event, host_end, snapshot_sync
 *  전송 계층 3단 폴백: Supabase Realtime Broadcast → BroadcastChannel → 단일 기기 시뮬레이션(simulation)
 *  호스트 가드: 학생 핸들은 host_* / snapshot_sync 전송을 거부(false). 학생 수신측은 from === hostId 인
 *               호스트 메시지만 수용(첫 호스트 메시지에서 hostId 고정). 호스트는 남의 host_* 메시지를 절대 처리하지 않는다.
 *               hostToken 은 호스트 핸들 내부 비밀값으로 브로드캐스트 메시지에 싣지 않는다.
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var SPEC_ID = 'YSYS_ARCADE_ROOM_V1';
  var CHANNEL_PREFIX = 'ysys.arcade.';
  var EVENTS = ['join', 'leave', 'host_settings', 'host_start', 'score_update', 'event', 'host_end', 'snapshot_sync'];
  var HOST_ONLY = { host_settings: true, host_start: true, host_end: true, snapshot_sync: true };
  var SCORE_THROTTLE_MS = 400;
  var SNAPSHOT_INTERVAL_MS = 8000;
  var SNAPSHOT_MIN_INTERVAL_MS = 400; /* snapshot_sync 도 스로틀: 최소 400ms 간격으로 병합 */
  var CLAIM_WAIT_MS = 320;
  var MAX_COLLISION_RETRY = 5;
  var MAX_EVENTS = 64;

  var config = { supabaseUrl: '', supabaseAnonKey: '' };
  var lastMode = 'none';

  /* ───────────── 유틸 ───────────── */
  function cleanUrl(u) { return String(u == null ? '' : u).trim().replace(/\/+$/, ''); }
  function randStr(n) {
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789', out = '';
    for (var i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return {}; } }
  function hasBC() { return typeof global.BroadcastChannel === 'function'; }
  function isFn(f) { return typeof f === 'function'; }

  function configure(opts) {
    if (opts && typeof opts === 'object') {
      if (typeof opts.supabaseUrl === 'string') config.supabaseUrl = cleanUrl(opts.supabaseUrl);
      if (typeof opts.supabaseAnonKey === 'string') config.supabaseAnonKey = opts.supabaseAnonKey.trim();
    }
    return { supabaseUrl: config.supabaseUrl, supabaseAnonKey: config.supabaseAnonKey };
  }
  function effectiveConfig() {
    var out = { supabaseUrl: config.supabaseUrl, supabaseAnonKey: config.supabaseAnonKey };
    try {
      var g = global.YSYS_ARCADE_ROOM_CONFIG;
      if (g && typeof g === 'object') {
        if (!out.supabaseUrl && g.supabaseUrl) out.supabaseUrl = cleanUrl(g.supabaseUrl);
        if (!out.supabaseAnonKey && g.supabaseAnonKey) out.supabaseAnonKey = String(g.supabaseAnonKey).trim();
      }
    } catch (e) { }
    return out;
  }
  function supabaseReady() {
    var c = effectiveConfig();
    return !!(c.supabaseUrl && c.supabaseAnonKey && typeof global.WebSocket === 'function');
  }

  /* ───────────── 방 코드 · 채널명 ───────────── */
  function makeRoomCode(len) {
    var n = Number(len) === 4 ? 4 : 6, c = '', guard = 0;
    do {
      c = '';
      for (var i = 0; i < n; i++) c += String(Math.floor(Math.random() * 10));
      guard++;
    } while (guard < 40 && /^(\d)\1+$/.test(c)); /* 000000 · 111111 같은 같은 숫자 반복만 회피 */
    return c;
  }
  function validateRoomCode(code) {
    var s = String(code == null ? '' : code);
    return /^[0-9]{4}$/.test(s) || /^[0-9]{6}$/.test(s);
  }
  function normalizeGame(g) {
    var s = String(g == null ? 'game' : g).toLowerCase().replace(/[^a-z0-9_]/g, '');
    return s || 'game';
  }
  function channelName(game, roomCode) {
    return CHANNEL_PREFIX + normalizeGame(game) + '.' + String(roomCode == null ? '' : roomCode);
  }

  /* ───────────── 전송 계층 ① BroadcastChannel ───────────── */
  function createBroadcastTransport(channel, onEnvelope) {
    var bc = new global.BroadcastChannel(channel);
    bc.onmessage = function (ev) { onEnvelope(ev.data); };
    return {
      kind: 'broadcastchannel',
      send: function (env) { try { bc.postMessage(env); return true; } catch (e) { return false; } },
      close: function () { try { bc.close(); } catch (e) { } }
    };
  }

  /* ───────────── 전송 계층 ② Supabase Realtime Broadcast (Phoenix WS · 무료 플랜) ───────────── */
  function createSupabaseTransport(channel, onEnvelope, onReconnect, onFallback) {
    var c = effectiveConfig();
    var wsUrl = cleanUrl(c.supabaseUrl).replace(/^http/i, 'ws') +
      '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.supabaseAnonKey) + '&vsn=1.0.0';
    var topic = 'realtime:' + channel;
    var ws = null, ref = 0, closed = false, joined = false, everJoined = false;
    var attempts = 0, hb = null, joinTimer = null, retryTimer = null, pending = [];

    function sendRaw(obj) {
      try {
        if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; }
      } catch (e) { }
      return false;
    }
    function broadcast(env) {
      return sendRaw({
        topic: topic, event: 'broadcast',
        payload: { type: 'broadcast', event: 'msg', payload: env },
        ref: String(++ref)
      });
    }
    function flush() { while (pending.length) { broadcast(pending.shift()); } }
    function join() {
      joined = false;
      var ok = sendRaw({
        topic: topic, event: 'phx_join',
        payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' } } },
        ref: String(++ref)
      });
      if (!ok) return false;
      clearTimeout(joinTimer);
      joinTimer = setTimeout(function () {
        if (!joined && !closed && !everJoined) { try { onFallback('supabase_join_timeout'); } catch (e) { } }
      }, 4500);
      return true;
    }
    function scheduleReconnect() {
      if (closed) return;
      attempts++;
      var delay = Math.min(15000, 800 * Math.pow(2, Math.min(5, attempts)));
      clearTimeout(retryTimer);
      retryTimer = setTimeout(function () { if (!closed) connect(); }, delay);
    }
    function connect() {
      if (closed) return;
      try { ws = new global.WebSocket(wsUrl); } catch (e) { try { onFallback('supabase_websocket_error'); } catch (_) { } return; }
      ws.onopen = function () { attempts = 0; join(); };
      ws.onmessage = function (ev) {
        var m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (!m || typeof m !== 'object') return;
        if (m.event === 'phx_reply') {
          if (m.payload && m.payload.status === 'ok' && !joined) {
            joined = true;
            clearTimeout(joinTimer);
            flush();
            if (everJoined) { try { onReconnect(); } catch (e) { } }
            everJoined = true;
          }
          return;
        }
        if (m.event === 'broadcast' && m.payload && m.payload.event === 'msg') {
          onEnvelope(m.payload.payload);
        }
      };
      ws.onclose = function () {
        joined = false;
        if (closed) return;
        if (!everJoined) { try { onFallback('supabase_connect_failed'); } catch (e) { } }
        scheduleReconnect();
      };
      ws.onerror = function () { /* onclose 가 뒤따른다 */ };
    }
    connect();
    hb = setInterval(function () {
      sendRaw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) });
    }, 25000);

    return {
      kind: 'supabase',
      send: function (env) {
        if (closed) return false;
        if (!joined) { pending.push(env); if (pending.length > 200) pending.shift(); return true; }
        return broadcast(env);
      },
      close: function () {
        closed = true;
        clearInterval(hb); clearTimeout(joinTimer); clearTimeout(retryTimer);
        try { if (ws) ws.close(); } catch (e) { }
      },
      isJoined: function () { return joined; }
    };
  }

  /* ───────────── 전송 계층 ③ 단일 기기 시뮬레이션(오프라인·1인 테스트) ───────────── */
  function createSimTransport() {
    return {
      kind: 'simulation',
      send: function () { return false; },
      close: function () { }
    };
  }

  /* ───────────── 방 핸들 본체 ───────────── */
  function makeRoom(role, opts) {
    opts = opts || {};
    var game = normalizeGame(opts.game || 'crypto');
    var codeLen = Number(opts.codeLength) === 4 ? 4 : 6;
    var hasExplicitCode = opts.roomCode != null && String(opts.roomCode) !== '';
    var roomCode = hasExplicitCode ? String(opts.roomCode) : makeRoomCode(codeLen);
    var autoCode = !hasExplicitCode;
    if (!validateRoomCode(roomCode)) { roomCode = makeRoomCode(codeLen); autoCode = true; }

    var selfId = (role === 'host' ? 'h_' : 'p_') + randStr(8);
    var hostToken = role === 'host' ? randStr(24) : null; /* 호스트 핸들 비밀값 · 절대 브로드캐스트 금지 */
    var state = {
      role: role, room: roomCode, game: game, selfId: selfId,
      hostId: role === 'host' ? selfId : (opts.hostId ? String(opts.hostId) : null),
      started: false, ended: false, seq: 0, lastHostSeq: 0,
      settings: null, players: [], events: [], extra: {}, scores: {}
    };
    var closed = false, mode = 'none', transport = null;
    var handlers = {}, wildcard = [];
    var joinPayload = opts.profile ? { role: 'player', profile: clone(opts.profile) } : null;
    var lastScoreAt = 0, scoreTimer = null, pendingScore = null;
    var snapshotTimer = null, snapshotSoon = null, resyncTimer = null, lastSnapshotAt = 0;
    var claiming = false, collisionSeen = false, claimAttempts = 0;
    var onVis = null;

    /* ── 전송 선택 ── */
    function chooseKind() {
      var pref = String(opts.transport || 'auto').toLowerCase();
      if (pref === 'supabase') return supabaseReady() ? 'supabase' : (hasBC() ? 'broadcastchannel' : 'simulation');
      if (pref === 'broadcastchannel') return hasBC() ? 'broadcastchannel' : 'simulation';
      if (pref === 'simulation') return 'simulation';
      if (supabaseReady()) return 'supabase';
      if (hasBC()) return 'broadcastchannel';
      return 'simulation';
    }
    function closeTransport() {
      try { if (transport && isFn(transport.close)) transport.close(); } catch (e) { }
      transport = null;
    }
    function openTransport() {
      closeTransport();
      var kind = chooseKind();
      try {
        if (kind === 'supabase') {
          transport = createSupabaseTransport(channelName(game, roomCode), onEnvelope, function () {
            /* 재접속: 참가자는 마지막 join 을 다시 보내고, 호스트는 스냅숏을 다시 보낸다 */
            if (role !== 'host' && joinPayload) sendEnvelope('join', clone(joinPayload), true);
            if (role === 'host') scheduleSnapshot(0);
            emit('reconnected', { mode: mode });
          }, function (reason) {
            if (closed) return;
            if (hasBC()) {
              closeTransport();
              transport = createBroadcastTransport(channelName(game, roomCode), onEnvelope);
              mode = 'broadcastchannel'; lastMode = mode;
            }
            emit('transport_fallback', { from: 'supabase', to: mode, reason: reason });
          });
          mode = 'supabase';
        } else if (kind === 'broadcastchannel') {
          transport = createBroadcastTransport(channelName(game, roomCode), onEnvelope);
          mode = 'broadcastchannel';
        } else {
          transport = createSimTransport();
          mode = 'simulation';
        }
      } catch (e) {
        transport = createSimTransport();
        mode = 'simulation';
      }
      lastMode = mode;
    }

    /* ── 이벤트 전달 ── */
    function emit(type, payload, env) {
      var list = (handlers[type] || []).slice();
      for (var i = 0; i < list.length; i++) { try { list[i](payload, env || null); } catch (e) { } }
      var any = wildcard.slice();
      for (var j = 0; j < any.length; j++) { try { any[j]({ type: type, payload: payload, env: env || null }); } catch (e) { } }
    }

    /* ── 호스트 권한 가드 ── */
    function canSend(type) {
      if (closed) return false;
      if (HOST_ONLY[type] && role !== 'host') return false; /* 학생 핸들의 host_* · snapshot_sync 전송 거부 */
      return true;
    }

    /* ── 전송 ── */
    function sendEnvelope(type, payload, skipGuard) {
      if (!skipGuard && !canSend(type)) return false;
      if (closed) return false;
      var p = {};
      if (payload && typeof payload === 'object') {
        for (var k in payload) if (Object.prototype.hasOwnProperty.call(payload, k)) p[k] = payload[k];
      }
      if (role === 'host' && HOST_ONLY[type]) {
        delete p.hostToken; /* 비밀값은 절대 싣지 않는다 */
        p.seq = ++state.seq;
        p.hid = state.hostId;
        if (type === 'host_settings') { state.settings = p.settings || state.settings; }
        if (type === 'host_start') {
          state.started = true; state.ended = false; if (p.settings) state.settings = p.settings;
          /* 새 라운드: resetScores 를 실으면 호스트 스냅숏의 플레이어 점수·상태도 초기화 */
          if (p.resetScores) state.players.forEach(function (pl) { pl.score = 0; pl.exposed = false; pl.shield = 0; pl.decoy = 0; pl.double = 0; pl.streak = 0; });
        }
        if (type === 'host_end') { state.started = false; state.ended = true; }
      }
      if (type === 'score_update') { if (!p.id) p.id = selfId; }
      var env = { type: type, room: roomCode, from: selfId, ts: Date.now(), payload: p };
      if (role === 'host' && type === 'event') {
        state.events.push({ icon: p.icon || '', text: p.text || '', kind: p.kind || '', ts: env.ts });
        if (state.events.length > MAX_EVENTS) state.events.shift();
      }
      var sent = false;
      if (transport && isFn(transport.send)) {
        try { sent = transport.send(env) === true; } catch (e) { sent = false; }
      }
      if (role === 'host' && (type === 'host_start' || type === 'host_end')) scheduleSnapshot(60);
      return sent;
    }

    /* ── 점수 스로틀(≥400ms) ── */
    function flushScore() {
      if (scoreTimer) { clearTimeout(scoreTimer); scoreTimer = null; }
      if (closed || !pendingScore) return;
      var p = pendingScore; pendingScore = null;
      lastScoreAt = Date.now();
      if (p.id) { state.scores[p.id] = p.score; }
      sendEnvelope('score_update', p);
    }
    function sendScore(payload) {
      if (closed || role === 'host') return false;
      pendingScore = payload && typeof payload === 'object' ? payload : {};
      var wait = lastScoreAt + SCORE_THROTTLE_MS - Date.now();
      if (wait <= 0) { flushScore(); return true; }
      if (!scoreTimer) {
        scoreTimer = setTimeout(function () { scoreTimer = null; flushScore(); }, wait);
      }
      return true;
    }

    /* ── 수신 처리 ── */
    function upsertPlayer(rec) {
      var id = rec.id; if (!id) return;
      for (var i = 0; i < state.players.length; i++) {
        if (state.players[i].id === id) { state.players[i] = Object.assign({}, state.players[i], rec); return; }
      }
      state.players.push(rec);
    }
    function mergePlayer(id, p) {
      if (!id) return;
      for (var i = 0; i < state.players.length; i++) {
        if (state.players[i].id === id) {
          var r = state.players[i];
          for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k) && k !== 'id') r[k] = p[k];
          if (typeof p.score === 'number') state.scores[id] = p.score;
          return;
        }
      }
      /* 아직 join 을 못 본 플레이어의 score_update → 최소 기록 생성 */
      if (p.name || typeof p.score === 'number') {
        var rec = { id: id, name: p.name || '친구', score: typeof p.score === 'number' ? p.score : 0 };
        for (var k2 in p) if (Object.prototype.hasOwnProperty.call(p, k2) && k2 !== 'id') rec[k2] = p[k2];
        state.players.push(rec);
        state.scores[id] = rec.score;
      }
    }
    function removePlayer(id) {
      if (!id) return;
      state.players = state.players.filter(function (x) { return x.id !== id; });
      delete state.scores[id];
    }
    function applySnapshot(p) {
      state.started = !!p.started; state.ended = !!p.ended;
      if (p.settings) state.settings = p.settings;
      if (p.extra && typeof p.extra === 'object') state.extra = p.extra;
      if (Array.isArray(p.players)) state.players = p.players.map(clone);
      if (Array.isArray(p.events)) state.events = p.events.slice(-MAX_EVENTS);
      state.players.forEach(function (x) { if (x && x.id) state.scores[x.id] = x.score; });
    }

    function onEnvelope(env) {
      if (closed) return;
      if (!env || typeof env !== 'object') return;
      var type = env.type;
      if (typeof type !== 'string' || !type) return;
      if (env.room !== roomCode) return;
      if (env.from === selfId) return;
      var p = (env.payload && typeof env.payload === 'object') ? env.payload : {};

      if (HOST_ONLY[type]) {
        if (role === 'host') {
          /* 호스트는 남의 호스트 명령을 절대 처리하지 않는다. 단, 방 코드 점유 확인 중 다른 호스트의 snapshot_sync 는 충돌 신호 */
          if (claiming && type === 'snapshot_sync' && !collisionSeen) { collisionSeen = true; }
          return;
        }
        /* 학생: hostId 대조 + seq 단조 검사 + 첫 호스트 메시지로 hostId 고정 */
        if (p.hid && env.from !== p.hid) return;
        if (!state.hostId) state.hostId = env.from;
        if (env.from !== state.hostId) return;
        /* seq 없는 호스트 명령은 위조로 간주해 버린다(모듈이 붙인 호스트 이벤트에는 항상 seq 가 있다) */
        if (typeof p.seq !== 'number') return;
        if (p.seq <= state.lastHostSeq) return;
        state.lastHostSeq = p.seq;
        if (type === 'host_settings') { state.settings = p.settings || state.settings; }
        if (type === 'host_start') { state.started = true; state.ended = false; if (p.settings) state.settings = p.settings; }
        if (type === 'host_end') { state.started = false; state.ended = true; }
        if (type === 'snapshot_sync') applySnapshot(p);
        emit(type, p, env);
        return;
      }

      if (type === 'join') {
        if (role === 'host') {
          if (p.probe === 'host') { sendSnapshot(); } /* 다른 호스트의 점유 문의 → 기존 호스트 스냅숏으로 즉시 응답(점유 확인 320ms 안에 닿아야 함) */
          else if (p.profile) {
            upsertPlayer({
              id: env.from, name: p.profile.name || '친구', avatarId: p.profile.avatarId || '',
              sprite: p.profile.sprite || '', password: p.profile.password || '',
              score: 0, exposed: false, shield: 0, decoy: 0, double: 0, streak: 0, stats: {}
            });
            scheduleSnapshot(20);
          }
        }
        emit('join', p, env);
        return;
      }
      if (type === 'leave') {
        if (role === 'host') removePlayer(p.id || env.from);
        emit('leave', p, env);
        return;
      }
      if (type === 'score_update') {
        if (role === 'host') mergePlayer(p.id || env.from, p);
        else if (p.id) state.scores[p.id] = p.score;
        emit('score_update', p, env);
        return;
      }
      if (type === 'event') {
        if (role === 'host') {
          state.events.push({ icon: p.icon || '', text: p.text || '', kind: p.kind || '', ts: env.ts, from: env.from });
          if (state.events.length > MAX_EVENTS) state.events.shift();
        }
        emit('event', p, env);
        return;
      }
      emit(type, p, env);
    }

    /* ── 스냅숏(호스트) ── */
    function buildSnapshot() {
      return {
        hostId: state.hostId,
        started: state.started, ended: state.ended,
        settings: state.settings, extra: state.extra,
        players: state.players.map(clone),
        events: state.events.slice(-20)
      };
    }
    function sendSnapshot() {
      if (closed || role !== 'host') return false;
      lastSnapshotAt = Date.now();
      return sendEnvelope('snapshot_sync', buildSnapshot());
    }
    function scheduleSnapshot(delay) {
      if (closed || role !== 'host' || snapshotSoon) return;
      var wait = Math.max(delay || 30, lastSnapshotAt + SNAPSHOT_MIN_INTERVAL_MS - Date.now());
      if (wait < 0) wait = 0;
      snapshotSoon = setTimeout(function () { snapshotSoon = null; sendSnapshot(); }, wait);
    }
    function startSnapshotLoop() {
      if (snapshotTimer || role !== 'host') return;
      snapshotTimer = setInterval(function () {
        if (closed) return;
        if (state.players.length || state.started) sendSnapshot();
      }, SNAPSHOT_INTERVAL_MS);
    }
    function stopSnapshotLoop() { if (snapshotTimer) { clearInterval(snapshotTimer); snapshotTimer = null; } }

    /* ── 방 코드 점유(충돌) 처리 ── */
    function claimCode() {
      if (role !== 'host' || !autoCode) return Promise.resolve({ roomCode: roomCode, collision: false, attempts: 0 });
      claimAttempts = 0;
      return new Promise(function (resolve) {
        function probe() {
          if (closed) return resolve({ roomCode: roomCode, collision: true, closed: true });
          claiming = true; collisionSeen = false;
          openTransport();
          var env = { type: 'join', room: roomCode, from: selfId, ts: Date.now(), payload: { probe: 'host' } };
          try { if (transport && isFn(transport.send)) transport.send(env); } catch (e) { }
          setTimeout(function () {
            claiming = false;
            if (collisionSeen) {
              claimAttempts++;
              if (claimAttempts > MAX_COLLISION_RETRY) return resolve({ roomCode: roomCode, collision: true, exhausted: true, attempts: claimAttempts });
              roomCode = makeRoomCode(codeLen);
              state.room = roomCode;
              probe();
            } else {
              resolve({ roomCode: roomCode, collision: false, attempts: claimAttempts });
            }
          }, CLAIM_WAIT_MS);
        }
        probe();
      });
    }

    /* ── 핸들 ── */
    var handle = {
      id: selfId,
      role: role,
      isHost: role === 'host',
      game: game,
      get roomCode() { return roomCode; },
      get channel() { return channelName(game, roomCode); },
      get hostId() { return state.hostId; },
      get mode() { return closed ? 'closed' : mode; },
      ready: null,
      send: function (type, payload) {
        if (type === 'score_update') return sendScore(payload);
        if (type === 'join' && role !== 'host') {
          if (payload) joinPayload = clone(payload);
          return sendEnvelope('join', payload, true);
        }
        return sendEnvelope(type, payload);
      },
      on: function (type, cb) {
        if (isFn(type)) { wildcard.push(type); return function () { var i = wildcard.indexOf(type); if (i >= 0) wildcard.splice(i, 1); }; }
        if (!handlers[type]) handlers[type] = [];
        handlers[type].push(cb);
        return function () { var a = handlers[type] || []; var i = a.indexOf(cb); if (i >= 0) a.splice(i, 1); };
      },
      close: function () { closeRoom(); },
      getMode: function () { return closed ? 'closed' : mode; },
      getState: function () { return clone(Object.assign({ mode: mode, closed: closed }, state)); },
      resync: function () { resyncRoom(); },
      setExtra: function (patch) {
        if (role !== 'host' || !patch || typeof patch !== 'object') return false;
        for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) state.extra[k] = patch[k];
        scheduleSnapshot(30);
        return true;
      },
      /* 호스트 비밀값 대조 — 값 자체는 밖으로 내보내지 않는다 */
      checkHostToken: function (t) { return role === 'host' && typeof t === 'string' && t === hostToken; },
      _debugHostTokenLength: function () { return hostToken ? hostToken.length : 0; }
    };

    function resyncRoom() {
      if (closed) return false;
      if (role === 'host') { scheduleSnapshot(0); return true; } /* 스냅숏도 400ms 스로틀로 병합 */
      return sendEnvelope('join', clone(joinPayload || { role: 'player' }), true);
    }
    function closeRoom() {
      if (closed) return;
      closed = true;
      try { if (role !== 'host' && transport && isFn(transport.send)) transport.send({ type: 'leave', room: roomCode, from: selfId, ts: Date.now(), payload: { id: selfId } }); } catch (e) { }
      closeTransport();
      stopSnapshotLoop();
      if (snapshotSoon) { clearTimeout(snapshotSoon); snapshotSoon = null; }
      if (scoreTimer) { clearTimeout(scoreTimer); scoreTimer = null; }
      if (resyncTimer) { clearTimeout(resyncTimer); resyncTimer = null; }
      if (onVis) { try { global.document.removeEventListener('visibilitychange', onVis); } catch (e) { } onVis = null; }
    }

    /* ── 시작 ── */
    openTransport();
    if (role === 'host') {
      startSnapshotLoop();
      handle.ready = claimCode().then(function (res) {
        if (!closed) { startSnapshotLoop(); scheduleSnapshot(30); }
        return res;
      });
    } else {
      if (opts.profile) sendEnvelope('join', clone(opts.profile ? { role: 'player', profile: opts.profile } : null), true);
      handle.ready = Promise.resolve({ roomCode: roomCode, collision: false, attempts: 0 });
      /* 탭이 다시 보이면 스냅숏 재요청(재접속 자동 복구) */
      try {
        onVis = function () {
          if (closed) return;
          if (global.document && global.document.visibilityState === 'visible') resyncRoom();
        };
        global.document.addEventListener('visibilitychange', onVis);
      } catch (e) { }
    }
    return handle;
  }

  /* ───────────── 공개 API ───────────── */
  function createRoom(opts) { return makeRoom('host', opts || {}); }
  function joinRoom(opts) {
    opts = opts || {};
    if (!opts.roomCode) throw new Error('YSYSArcadeRoom.joinRoom: roomCode 가 필요합니다.');
    return makeRoom('player', opts);
  }
  function send(handle, type, payload) {
    if (!handle || !isFn(handle.send)) return false;
    return handle.send(type, payload);
  }
  function on(handle, type, cb) {
    if (!handle || !isFn(handle.on)) return function () { };
    return handle.on(type, cb);
  }
  function close(handle) { if (handle && isFn(handle.close)) handle.close(); }
  function getMode(handle) {
    if (handle && isFn(handle.getMode)) return handle.getMode();
    return lastMode;
  }
  function getState(handle) { return handle && isFn(handle.getState) ? handle.getState() : null; }
  function resync(handle) { return handle && isFn(handle.resync) ? handle.resync() : false; }
  function setExtra(handle, patch) { return handle && isFn(handle.setExtra) ? handle.setExtra(patch) : false; }

  var API = {
    version: VERSION,
    spec: SPEC_ID,
    EVENTS: EVENTS.slice(),
    HOST_ONLY_EVENTS: Object.keys(HOST_ONLY),
    SCORE_THROTTLE_MS: SCORE_THROTTLE_MS,
    SNAPSHOT_INTERVAL_MS: SNAPSHOT_INTERVAL_MS,
    SNAPSHOT_MIN_INTERVAL_MS: SNAPSHOT_MIN_INTERVAL_MS,
    configure: configure,
    isSupabaseConfigured: supabaseReady,
    makeRoomCode: makeRoomCode,
    validateRoomCode: validateRoomCode,
    channelName: channelName,
    createRoom: createRoom,
    joinRoom: joinRoom,
    send: send,
    on: on,
    close: close,
    getMode: getMode,
    getState: getState,
    resync: resync,
    setExtra: setExtra
  };
  global.YSYSArcadeRoom = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : this);
