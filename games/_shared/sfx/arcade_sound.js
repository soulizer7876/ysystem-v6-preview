/*!
 * YSYS Arcade Sound — Y 아케이드 공용 CC0 사운드 헬퍼 v1.0.0
 * ------------------------------------------------------------------
 * 의존성 0. 이 파일 하나만 <script>로 넣으면 바로 쓸 수 있습니다.
 *   <script src="../_shared/sfx/arcade_sound.js"></script>
 *   <script>YSYSArcadeSound.init(); YSYSArcadeSound.play('ui_click');</script>
 *
 * - 공용 설정 키: localStorage['ysys.arcade.sound'] = { sfx:true, bgm:false, vol:0.7 }
 * - 탭 간 동기화(storage 이벤트): 한 탭에서 끄면 열린 다른 탭도 즉시 음소거.
 * - iOS/Android 자동재생 안전: 첫 pointerdown/keydown/touchstart 에 AudioContext.resume + 무음 unlock.
 * - 실제 MP3(Web Audio 디코드) 우선, 로드/디코드 실패 시 가벼운 신스 폴백(실패해도 조용히).
 * - 콘솔 에러 0 (모든 외부 호출은 try/catch).
 *
 * 자세한 사용법: 같은 폴더의 YSYS_ARCADE_SOUND_SPEC_V1.md / MANIFEST.json
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var STORAGE_KEY = 'ysys.arcade.sound';
  var MANUAL_KEY = 'ysys.arcade.sound.manual';
  var DEFAULTS = { sfx: true, bgm: false, vol: 0.7 };
  var SFX_MASTER = 1.5;   // RMS 정규화된 SFX(-18.8dBFS)를 살짝 올려 체감 음량 확보
  var BGM_MASTER = 0.95;  // BGM(-20dBFS)은 배경음으로 낮게

  // 슬롯 표 (MANIFEST.json의 slots와 1:1). kind: 'sfx' | 'bgm'
  var SLOTS = {
    ui_click: { kind: 'sfx', group: 'ui' },
    ui_toggle: { kind: 'sfx', group: 'ui' },
    ui_open: { kind: 'sfx', group: 'ui' },
    ui_error: { kind: 'sfx', group: 'ui' },
    quiz_correct: { kind: 'sfx', group: 'quiz' },
    quiz_wrong: { kind: 'sfx', group: 'quiz' },
    reward_pop: { kind: 'sfx', group: 'reward' },
    reward_jackpot: { kind: 'sfx', group: 'reward' },
    coin: { kind: 'sfx', group: 'reward' },
    block_wood: { kind: 'sfx', group: 'action' },
    block_stone: { kind: 'sfx', group: 'action' },
    block_gold: { kind: 'sfx', group: 'action' },
    impact_hit: { kind: 'sfx', group: 'action' },
    impact_break: { kind: 'sfx', group: 'action' },
    explosion: { kind: 'sfx', group: 'action' },
    repair: { kind: 'sfx', group: 'action' },
    upgrade: { kind: 'sfx', group: 'action' },
    countdown_tick: { kind: 'sfx', group: 'state' },
    phase_start: { kind: 'sfx', group: 'state' },
    fever_start: { kind: 'sfx', group: 'state' },
    game_win: { kind: 'sfx', group: 'state' },
    game_end: { kind: 'sfx', group: 'state' },
    bgm_calm: { kind: 'bgm', group: 'bgm' },
    bgm_adventure: { kind: 'bgm', group: 'bgm' },
    bgm_fever: { kind: 'bgm', group: 'bgm' }
  };

  // attachButton(el, kind)의 kind 별칭 → SFX 키
  var KIND_MAP = {
    click: 'ui_click', ui: 'ui_click', button: 'ui_click',
    toggle: 'ui_toggle', switch: 'ui_toggle',
    open: 'ui_open', close: 'ui_click',
    error: 'ui_error', cancel: 'ui_error', fail: 'ui_error',
    correct: 'quiz_correct', success: 'quiz_correct', ok: 'quiz_correct',
    wrong: 'quiz_wrong', incorrect: 'quiz_wrong',
    pop: 'reward_pop', reward: 'reward_pop', pluck: 'reward_pop',
    jackpot: 'reward_jackpot', win: 'game_win', gamewin: 'game_win', victory: 'game_win',
    end: 'game_end', gameover: 'game_end', lose: 'game_end', gameend: 'game_end',
    coin: 'coin', gold: 'block_gold',
    wood: 'block_wood', stone: 'block_stone', hit: 'impact_hit',
    break: 'impact_break', explosion: 'explosion', boom: 'explosion',
    repair: 'repair', upgrade: 'upgrade', levelup: 'upgrade',
    tick: 'countdown_tick', countdown: 'countdown_tick',
    start: 'phase_start', phase: 'phase_start', fever: 'fever_start'
  };

  // 경량 Web Audio 신스 폴백: [주파수Hz, 길이s, 파형, 게인]
  var SYNTH = {
    ui_click: [660, 0.05, 'square', 0.10],
    ui_toggle: [440, 0.08, 'square', 0.10],
    ui_open: [520, 0.12, 'sine', 0.12],
    ui_error: [160, 0.18, 'sawtooth', 0.14],
    quiz_correct: [660, 0.14, 'triangle', 0.14],
    quiz_wrong: [200, 0.20, 'sawtooth', 0.14],
    reward_pop: [900, 0.08, 'sine', 0.14],
    reward_jackpot: [880, 0.30, 'square', 0.12],
    coin: [1200, 0.10, 'square', 0.12],
    block_wood: [180, 0.06, 'square', 0.12],
    block_stone: [120, 0.07, 'square', 0.12],
    block_gold: [1000, 0.09, 'triangle', 0.12],
    impact_hit: [140, 0.08, 'square', 0.14],
    impact_break: [220, 0.15, 'sawtooth', 0.14],
    explosion: [70, 0.40, 'sawtooth', 0.16],
    repair: [400, 0.08, 'square', 0.10],
    upgrade: [700, 0.15, 'triangle', 0.14],
    countdown_tick: [880, 0.04, 'square', 0.09],
    phase_start: [520, 0.25, 'triangle', 0.14],
    fever_start: [600, 0.25, 'square', 0.12],
    game_win: [660, 0.35, 'triangle', 0.15],
    game_end: [240, 0.30, 'sawtooth', 0.14]
  };

  // 첫 제스처 뒤 미리 디코드해 둘 단골 SFX
  var PRELOAD_KEYS = [
    'ui_click', 'ui_toggle', 'ui_open', 'ui_error', 'countdown_tick',
    'quiz_correct', 'quiz_wrong', 'reward_pop', 'coin',
    'block_wood', 'block_stone', 'impact_hit', 'impact_break'
  ];

  // ---- 상태 ----
  var state = { sfx: DEFAULTS.sfx, bgm: DEFAULTS.bgm, vol: DEFAULTS.vol };
  var manual = { sfx: false, bgm: false, vol: false };
  var _roomDefaults = null; // { sfx?, bgm?, vol? }
  var _listeners = [];
  var _initDone = false;
  var _hotPreload = null;   // init(opts.preload)로 추가된 키
  var _baseUrl = null;
  var _scriptDir = '';

  // ---- 오디오 엔진 ----
  var _ctx = null;
  var _ctxFailed = false;
  var _buffers = {};
  var _loading = {};
  var _loadCbs = {};
  var _failed = {};
  var _voices = [];
  var _bgmSource = null;
  var _bgmGain = null;
  var _bgmKey = null;       // 지금 울리고 있는 BGM 키
  var _bgmWanted = null;    // 마지막으로 요청된 BGM 키 (BGM OFF면 기억해 두었다가 켜지면 재생)
  var _bgmAudioEl = null;   // AudioContext 미지원 폴백용
  var _unlocked = false;
  var _attached = (typeof WeakSet === 'function') ? new WeakSet() : null;
  var _gestureInstalled = false;
  var _storageInstalled = false;
  var _playCount = 0;
  var _fallbackCount = 0;

  try {
    if (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) {
      _scriptDir = new URL('.', document.currentScript.src).href;
    }
  } catch (e) { _scriptDir = ''; }

  // ---- 유틸 ----
  function noop() {}
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function copyState() {
    return {
      sfx: !!state.sfx,
      bgm: !!state.bgm,
      vol: state.vol,
      bgmKey: _bgmKey || _bgmWanted || null,
      bgmPlaying: !!(_bgmSource || _bgmAudioEl),
      unlocked: _unlocked
    };
  }

  function notify() {
    var s = copyState();
    var list = _listeners.slice();
    for (var i = 0; i < list.length; i++) {
      try { list[i](s); } catch (e) { /* 구독자 오류가 엔진을 멈추지 않게 */ }
    }
  }

  function resolveKey(key) {
    if (typeof key !== 'string') return null;
    if (SLOTS[key]) return key;
    if (KIND_MAP[key] && SLOTS[KIND_MAP[key]]) return KIND_MAP[key];
    return null;
  }

  function fileUrl(key) {
    var base = _baseUrl != null ? _baseUrl : (_scriptDir || '');
    if (base && base.charAt(base.length - 1) !== '/') base += '/';
    return base + key + '.mp3';
  }

  function readStored() {
    var out = null;
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          out = {};
          if (typeof o.sfx === 'boolean') out.sfx = o.sfx;
          if (typeof o.bgm === 'boolean') out.bgm = o.bgm;
          if (isNum(o.vol)) out.vol = clamp01(o.vol);
        }
      }
    } catch (e) { out = null; }
    return out;
  }

  function readManual() {
    try {
      var raw = global.localStorage.getItem(MANUAL_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          manual.sfx = !!o.sfx;
          manual.bgm = !!o.bgm;
          manual.vol = !!o.vol;
        }
      }
    } catch (e) { /* 무시 */ }
  }

  function writeStored() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        sfx: !!state.sfx, bgm: !!state.bgm, vol: state.vol
      }));
    } catch (e) { /* 사파리 프라이빗 등: 저장 실패해도 재생은 계속 */ }
    try {
      global.localStorage.setItem(MANUAL_KEY, JSON.stringify({
        sfx: !!manual.sfx, bgm: !!manual.bgm, vol: !!manual.vol
      }));
    } catch (e) { /* 무시 */ }
  }

  // ---- Web Audio ----
  function getCtx() {
    if (_ctx || _ctxFailed) return _ctx;
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) { _ctxFailed = true; return null; }
      _ctx = new AC();
    } catch (e) { _ctxFailed = true; _ctx = null; }
    return _ctx;
  }

  function resumeCtx() {
    var ctx = getCtx();
    if (!ctx) return null;
    try {
      if (ctx.state === 'suspended' && ctx.resume) {
        var p = ctx.resume();
        if (p && p.catch) p.catch(noop);
      }
    } catch (e) { /* 무시 */ }
    return ctx;
  }

  function decodeAudio(ctx, ab, cb) {
    var done = false;
    function finish(buf) { if (done) return; done = true; cb(buf || null); }
    try {
      var p = ctx.decodeAudioData(ab, function (b) { finish(b); }, function () { finish(null); });
      if (p && typeof p.then === 'function') {
        p.then(function (b) { finish(b); }, function () { finish(null); });
      }
    } catch (e) { finish(null); }
  }

  function loadBuffer(key, cb) {
    cb = cb || noop;
    if (_buffers[key]) { cb(_buffers[key]); return; }
    if (_failed[key]) { cb(null); return; }
    var ctx = getCtx();
    if (!ctx) { cb(null); return; }
    if (_loadCbs[key]) { _loadCbs[key].push(cb); return; }
    _loadCbs[key] = [cb];
    _loading[key] = true;

    var finishAll = function (buf) {
      var cbs = _loadCbs[key] || [];
      _loadCbs[key] = null;
      _loading[key] = false;
      for (var i = 0; i < cbs.length; i++) { try { cbs[i](buf); } catch (e) {} }
    };

    if (typeof global.fetch !== 'function') { _failed[key] = true; finishAll(null); return; }
    // 오프라인으로 확실할 때는 요청 자체를 하지 않고 바로 폴백 (네트워크 에러 소음 방지)
    try {
      if (global.navigator && global.navigator.onLine === false) {
        _failed[key] = true; finishAll(null); return;
      }
    } catch (e) { /* 무시 */ }
    try {
      global.fetch(fileUrl(key), { mode: 'cors' }).then(function (res) {
        if (!res || !res.ok) throw new Error('http ' + (res && res.status));
        return res.arrayBuffer();
      }).then(function (ab) {
        decodeAudio(ctx, ab, function (buf) {
          if (buf) { _buffers[key] = buf; }
          else { _failed[key] = true; }
          finishAll(buf);
        });
      }).catch(function () {
        _failed[key] = true;
        finishAll(null);
      });
    } catch (e) {
      _failed[key] = true;
      finishAll(null);
    }
  }

  function stopVoices() {
    for (var i = 0; i < _voices.length; i++) {
      try { _voices[i].src.onended = null; _voices[i].src.stop(0); } catch (e) {}
      try { _voices[i].src.disconnect(); } catch (e) {}
    }
    _voices = [];
  }

  function synthFallback(key, vol) {
    var cfg = SYNTH[key];
    if (!cfg) return;
    var ctx = getCtx();
    if (!ctx) return;
    try {
      var now = ctx.currentTime || 0;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = cfg[2];
      osc.frequency.setValueAtTime(cfg[0], now);
      g.gain.setValueAtTime(Math.max(0.0001, vol * cfg[3]), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + cfg[1]);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + cfg[1] + 0.02);
      _fallbackCount++;
    } catch (e) { /* 무시 */ }
  }

  // AudioContext가 아예 없는 구형 브라우저용 HTMLAudio 폴백
  function htmlAudioFallback(key, kind, opts) {
    try {
      var A = global.Audio;
      if (!A) return false;
      var a = new A(fileUrl(key));
      a.preload = 'auto';
      a.volume = clamp01(state.vol * (opts && isNum(opts.volume) ? opts.volume : 1));
      if (opts && isNum(opts.rate) && opts.rate > 0) {
        try { a.playbackRate = opts.rate; } catch (e) {}
      }
      if (kind === 'bgm') {
        a.loop = true;
        if (_bgmAudioEl) { try { _bgmAudioEl.pause(); } catch (e) {} }
        _bgmAudioEl = a;
        var pp = a.play();
        if (pp && pp.catch) pp.catch(noop);
      } else {
        var p = a.play();
        if (p && p.catch) p.catch(noop);
      }
      _fallbackCount++;
      return true;
    } catch (e) { return false; }
  }

  // ---- BGM ----
  function stopBgmEngine() {
    if (_bgmSource) {
      try { _bgmSource.onended = null; _bgmSource.stop(0); } catch (e) {}
      try { _bgmSource.disconnect(); } catch (e) {}
    }
    if (_bgmGain) { try { _bgmGain.disconnect(); } catch (e) {} }
    _bgmSource = null;
    _bgmGain = null;
    _bgmKey = null;
    if (_bgmAudioEl) {
      try { _bgmAudioEl.pause(); _bgmAudioEl.currentTime = 0; } catch (e) {}
      _bgmAudioEl = null;
    }
  }

  function startBgmEngine(key) {
    if (_bgmKey === key && (_bgmSource || _bgmAudioEl)) return true;
    stopBgmEngine();
    var ctx = getCtx();
    if (!ctx) {
      _bgmKey = key;
      return htmlAudioFallback(key, 'bgm', null);
    }
    loadBuffer(key, function (buf) {
      if (!buf) {
        // 디코드 실패: HTMLAudio로 마지막 시도
        if (state.bgm && _bgmWanted === key && !_bgmSource && !_bgmAudioEl) {
          _bgmKey = key;
          htmlAudioFallback(key, 'bgm', null);
        }
        return;
      }
      if (!state.bgm || _bgmWanted !== key) return;
      if (_bgmKey === key && _bgmSource) return;
      stopBgmEngine();
      try {
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        var g = ctx.createGain();
        g.gain.value = state.vol * BGM_MASTER;
        src.connect(g); g.connect(ctx.destination);
        src.start(0);
        _bgmSource = src;
        _bgmGain = g;
        _bgmKey = key;
      } catch (e) { /* 무시 */ }
    });
    _bgmKey = key; // 로딩 중 표시(중복 시작 방지용)
    return true;
  }

  function updateBgmGain() {
    if (_bgmGain) { try { _bgmGain.gain.value = state.vol * BGM_MASTER; } catch (e) {} }
    if (_bgmAudioEl) { try { _bgmAudioEl.volume = clamp01(state.vol * (state.bgm ? 1 : 0)); } catch (e) {} }
  }

  // 상태 변화를 실제 소리에 반영
  function applyAudio() {
    if (!state.sfx) stopVoices();
    if (state.bgm) {
      if (_bgmWanted) {
        var playingKey = _bgmKey;
        if (playingKey !== _bgmWanted) startBgmEngine(_bgmWanted);
      }
    } else {
      stopBgmEngine();
    }
    updateBgmGain();
  }

  // ---- 자동재생 unlock ----
  function preload(keys) {
    var list = keys && keys.length ? keys : [];
    for (var i = 0; i < list.length; i++) {
      var k = resolveKey(list[i]);
      if (k && SLOTS[k].kind === 'sfx') loadBuffer(k, noop);
    }
  }

  function unlock() {
    var ctx = resumeCtx();
    if (!ctx) return;
    try {
      // iOS Safari 무음 버퍼 unlock
      var b = ctx.createBuffer(1, 1, 22050);
      var s = ctx.createBufferSource();
      s.buffer = b;
      s.connect(ctx.destination);
      try { s.start(0); } catch (e) {}
    } catch (e) { /* 무시 */ }
    _unlocked = true;
    // 단골 SFX 미리 디코드
    preload(PRELOAD_KEYS);
    if (_hotPreload) preload(_hotPreload);
    if (state.bgm && _bgmWanted) startBgmEngine(_bgmWanted);
  }

  function onGesture() {
    unlock();
  }

  function installGesture() {
    if (_gestureInstalled || typeof global.addEventListener !== 'function') return;
    _gestureInstalled = true;
    var opts = { passive: true, capture: true };
    try {
      global.addEventListener('pointerdown', onGesture, opts);
      global.addEventListener('keydown', onGesture, opts);
      global.addEventListener('touchstart', onGesture, opts);
    } catch (e) {
      global.addEventListener('pointerdown', onGesture, false);
      global.addEventListener('keydown', onGesture, false);
    }
  }

  // ---- 크로스탭 동기화 ----
  function onStorage(e) {
    try {
      if (!e) return;
      if (e.key === STORAGE_KEY) {
        var o = null;
        if (e.newValue) { try { o = JSON.parse(e.newValue); } catch (er) { o = null; } }
        if (o && typeof o === 'object') {
          if (typeof o.sfx === 'boolean') state.sfx = o.sfx;
          if (typeof o.bgm === 'boolean') state.bgm = o.bgm;
          if (isNum(o.vol)) state.vol = clamp01(o.vol);
        } else {
          // 저장소가 비워졌다 → 기본값
          state.sfx = DEFAULTS.sfx; state.bgm = DEFAULTS.bgm; state.vol = DEFAULTS.vol;
          if (_roomDefaults) applyRoomFields(false);
        }
        applyAudio();
        notify();
      } else if (e.key === MANUAL_KEY) {
        readManual();
      } else if (e.key === null) {
        readManual();
        var st = readStored();
        if (st) {
          if (typeof st.sfx === 'boolean') state.sfx = st.sfx;
          if (typeof st.bgm === 'boolean') state.bgm = st.bgm;
          if (isNum(st.vol)) state.vol = clamp01(st.vol);
        }
        applyAudio();
        notify();
      }
    } catch (er) { /* 무시 */ }
  }

  function installStorage() {
    if (_storageInstalled || typeof global.addEventListener !== 'function') return;
    _storageInstalled = true;
    global.addEventListener('storage', onStorage);
  }

  function applyRoomFields(doWrite) {
    if (!_roomDefaults) return;
    if (typeof _roomDefaults.sfx === 'boolean' && !manual.sfx) state.sfx = _roomDefaults.sfx;
    if (typeof _roomDefaults.bgm === 'boolean' && !manual.bgm) state.bgm = _roomDefaults.bgm;
    if (isNum(_roomDefaults.vol) && !manual.vol) state.vol = clamp01(_roomDefaults.vol);
    if (doWrite) writeStored();
  }

  // ---- 공개 API ----
  var API = {
    version: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    slots: SLOTS,
    keys: function () { return Object.keys(SLOTS); },

    /**
     * init(opts)
     * @param {Object} [opts]
     * @param {string} [opts.baseUrl]  mp3 폴더 URL (기본: 이 스크립트가 있는 폴더)
     * @param {boolean} [opts.sfx]     첫 방문 기본값 (기본 true)
     * @param {boolean} [opts.bgm]     첫 방문 기본값 (기본 false)
     * @param {number}  [opts.vol]     첫 방문 기본 음량 0~1 (기본 0.7)
     * @param {Object}  [opts.roomDefaults]  교사 기본값 { sfx?, bgm?, vol? } (수동 설정 안 한 항목에만 적용)
     * @param {string[]}[opts.preload] 추가로 미리 디코드할 SFX 키
     * @returns {Object} state
     */
    init: function (opts) {
      opts = opts || {};
      if (typeof opts.baseUrl === 'string' && opts.baseUrl) {
        _baseUrl = opts.baseUrl.charAt(opts.baseUrl.length - 1) === '/' ? opts.baseUrl : opts.baseUrl + '/';
      }
      // 첫 방문 기본값 커스터마이즈
      if (typeof opts.sfx === 'boolean') DEFAULTS.sfx = opts.sfx;
      if (typeof opts.bgm === 'boolean') DEFAULTS.bgm = opts.bgm;
      if (isNum(opts.vol)) DEFAULTS.vol = clamp01(opts.vol);
      if (Array.isArray(opts.preload)) _hotPreload = opts.preload.slice();

      readManual();
      var st = readStored();
      if (st) {
        if (typeof st.sfx === 'boolean') state.sfx = st.sfx;
        if (typeof st.bgm === 'boolean') state.bgm = st.bgm;
        if (isNum(st.vol)) state.vol = clamp01(st.vol);
      } else {
        state.sfx = DEFAULTS.sfx;
        state.bgm = DEFAULTS.bgm;
        state.vol = DEFAULTS.vol;
      }
      if (opts.roomDefaults && typeof opts.roomDefaults === 'object') {
        if (!_roomDefaults) _roomDefaults = {};
        if (typeof opts.roomDefaults.sfx === 'boolean') _roomDefaults.sfx = opts.roomDefaults.sfx;
        if (typeof opts.roomDefaults.bgm === 'boolean') _roomDefaults.bgm = opts.roomDefaults.bgm;
        if (isNum(opts.roomDefaults.vol)) _roomDefaults.vol = clamp01(opts.roomDefaults.vol);
      }
      if (_roomDefaults) applyRoomFields(true);
      if (opts.autoUnlock !== false) installGesture();
      installStorage();
      _initDone = true;
      applyAudio();
      return copyState();
    },

    /**
     * 효과음 재생. sfx가 꺼져 있거나 없는 키면 false.
     * 재생을 "요청"했으면 true (버퍼 로드는 백그라운드).
     * @param {string} key  슬롯 키 또는 버튼 별칭
     * @param {{volume?:number, rate?:number}} [opts]
     */
    play: function (key, opts) {
      if (!state.sfx) return false;
      var k = resolveKey(key);
      if (!k || SLOTS[k].kind !== 'sfx') return false;
      var o = opts || {};
      var vol = (isNum(o.volume) ? Math.max(0, o.volume) : 1) * state.vol * SFX_MASTER;
      var rate = (isNum(o.rate) && o.rate > 0) ? o.rate : 1;
      _playCount++;

      var ctx = getCtx();
      if (!ctx) return htmlAudioFallback(k, 'sfx', o);
      if (ctx.state === 'suspended' && ctx.resume) {
        try { var p = ctx.resume(); if (p && p.catch) p.catch(noop); } catch (e) {}
      }
      loadBuffer(k, function (buf) {
        if (!state.sfx) return;
        if (!buf) { synthFallback(k, vol); return; }
        try {
          var src = ctx.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = rate;
          var g = ctx.createGain();
          g.gain.value = Math.max(0, vol);
          src.connect(g); g.connect(ctx.destination);
          var rec = { src: src, gain: g };
          _voices.push(rec);
          src.onended = function () {
            var idx = _voices.indexOf(rec);
            if (idx >= 0) _voices.splice(idx, 1);
            try { src.disconnect(); } catch (e) {}
            try { g.disconnect(); } catch (e) {}
          };
          src.start(0);
        } catch (e) {
          synthFallback(k, vol);
        }
      });
      return true;
    },

    /**
     * BGM 재생 요청. bgm이 꺼져 있으면 기억만 해 두고 false
     * (사용자가 BGM을 켜면 그때 재생됨).
     */
    playBgm: function (key) {
      var k = resolveKey(key);
      if (!k || SLOTS[k].kind !== 'bgm') return false;
      _bgmWanted = k;
      if (!state.bgm) return false;
      startBgmEngine(k);
      return true;
    },

    stopBgm: function () {
      _bgmWanted = null;
      stopBgmEngine();
      return true;
    },

    setSfx: function (on) {
      state.sfx = !!on; manual.sfx = true;
      writeStored(); applyAudio(); notify();
      return state.sfx;
    },

    setBgm: function (on) {
      state.bgm = !!on; manual.bgm = true;
      writeStored(); applyAudio(); notify();
      return state.bgm;
    },

    toggleSfx: function () { return API.setSfx(!state.sfx); },
    toggleBgm: function () { return API.setBgm(!state.bgm); },

    setVol: function (v) {
      if (!isNum(v)) return state.vol;
      state.vol = clamp01(v); manual.vol = true;
      writeStored(); updateBgmGain(); notify();
      return state.vol;
    },

    /**
     * 교사/교실 기본값 적용. 사용자가 직접 토글한 항목(manual)은 건드리지 않음.
     * @param {{sfx?:boolean, bgm?:boolean, vol?:number}} d
     */
    applyDefaultFromRoom: function (d) {
      if (!d || typeof d !== 'object') return copyState();
      if (!_roomDefaults) _roomDefaults = {};
      if (typeof d.sfx === 'boolean') _roomDefaults.sfx = d.sfx;
      if (typeof d.bgm === 'boolean') _roomDefaults.bgm = d.bgm;
      if (isNum(d.vol)) _roomDefaults.vol = clamp01(d.vol);
      readManual();
      applyRoomFields(true);
      applyAudio();
      notify();
      return copyState();
    },

    getState: function () { return copyState(); },

    /** 상태가 바뀔 때마다 fn(state) 호출. 구독 즉시 현재 상태로 1회 호출됨. 반환값은 해지 함수. */
    subscribe: function (fn) {
      if (typeof fn !== 'function') return noop;
      _listeners.push(fn);
      try { fn(copyState()); } catch (e) {}
      return function () {
        var i = _listeners.indexOf(fn);
        if (i >= 0) _listeners.splice(i, 1);
      };
    },

    /**
     * 버튼에 효과음을 붙임. kind: 'click'|'toggle'|'open'|'error'|'correct'|'wrong'|'pop'|'coin'|'start'|'win'|'end' 등
     * 또는 SFX 슬롯 키 직접. 같은 요소에 중복 부착해도 한 번만 울림. el을 그대로 반환.
     */
    attachButton: function (el, kind) {
      if (!el || typeof el.addEventListener !== 'function') return el;
      if (_attached && _attached.has(el)) return el;
      if (_attached) _attached.add(el);
      var k = resolveKey(kind) || 'ui_click';
      var handler = function () { API.play(k); };
      try { el.addEventListener('pointerdown', handler, { passive: true }); }
      catch (e) { el.addEventListener('pointerdown', handler, false); }
      try { el.setAttribute('data-ysys-sound', k); } catch (e) {}
      return el;
    },

    /** 디버그용 스냅샷 (Playwright 검증·현장 점검용) */
    getDebug: function () {
      return {
        version: VERSION,
        initDone: _initDone,
        unlocked: _unlocked,
        ctxState: _ctx ? _ctx.state : null,
        ctxSupported: !_ctxFailed,
        baseUrl: _baseUrl != null ? _baseUrl : _scriptDir,
        loaded: Object.keys(_buffers),
        failed: Object.keys(_failed),
        voices: _voices.length,
        bgmPlaying: _bgmKey,
        bgmWanted: _bgmWanted,
        playCount: _playCount,
        fallbackCount: _fallbackCount,
        manual: { sfx: manual.sfx, bgm: manual.bgm, vol: manual.vol }
      };
    },

    /** 수동 잠금 해제(테스트·특수 상황용) */
    unlock: unlock,
    preload: preload
  };

  global.YSYSArcadeSound = API;
})(typeof window !== 'undefined' ? window : this);
