/* ============================================================================
 * Y-SYSTEM · 2층 진열실 독립 모듈 — display_hall_2f.js
 * window.DISPLAY_HALL_2F  (IIFE · ES 모듈 아님 · 어떤 본체에도 붙일 수 있음)
 *
 *   DISPLAY_HALL_2F.mount(container, options) → 인스턴스 반환
 *   DISPLAY_HALL_2F.open(zoneId?)             → 진열실 표시(또는 구역 모달까지)
 *   DISPLAY_HALL_2F.setData(payload)          → 데이터 교체·재렌더
 *   DISPLAY_HALL_2F.destroy()                 → DOM·리스너 제거
 *
 * 데이터 계약·RPC 슬롯은 INTEGRATION_CONTRACT.md 참조.
 *  · 1층 아바타룸 0069 6칸(shelf·chest·desk·pot·plant·stool)은 건드리지 않는다.
 * ========================================================================== */
(function (global) {
  'use strict';

  var VERSION = '2.0.0';
  var SCHEMA_VERSION = '0073';

  /* ─────────────── 구역 메타 ─────────────── */
  var ZONES = [
    {
      id: 'learn', name: '배움', desc: '수호자·칭호·마그넷',
      lead: '무한의 탑을 오르며 만난 층 수호자와 칭호, 기념 마그넷을 모아 둔 진열대예요.',
      emptyStrong: '아직 배움 진열대는 비어 있어요',
      emptyHint: '무한의 탑에 첫 발을 들이면 첫 증표가 여기에 놓여요.',
      emptySheet: '〈무한의 탑〉에서 층을 지나면 수호자·칭호·기념 마그넷이 하나씩 이 진열대에 올라와요.',
      icon: 'assets/learn/icon_tower_emblem.webp', iconPx: false,
      mark: 'assets/learn/icon_tower_emblem.webp'
    },
    {
      id: 'adventure', name: '모험', desc: '유물·기념품',
      lead: '「안개바람」 여덟 대륙을 지나며 얻은 유물과 기념품이에요. 테마마다 하나씩, 여기 모아 두었어요.',
      emptyStrong: '아직 모험 진열대는 비어 있어요',
      emptyHint: '「안개바람」 모험에서 첫 유물을 만나면 여기에 놓여요.',
      emptySheet: '「안개바람」의 여덟 대륙에서 유물·기념품을 얻으면 테마별로 이 진열대에 차곡차곡 쌓여요.',
      icon: 'assets/souvenirs/item_01_coral_stamp.webp', iconPx: false,
      mark: 'assets/souvenirs/souv_38_01.webp'
    },
    {
      id: 'our', name: '우리', desc: '방문 도장·황금 나무',
      lead: '우리 반 친구들의 집을 방문하며 받은 도장과, 함께 키운 황금 나무의 증표예요.',
      emptyStrong: '아직 우리 진열대는 비어 있어요',
      emptyHint: '친구 집에 놀러 가거나 함께 증표를 모으면 여기에 쌓여요.',
      emptySheet: '친구 집에 놀러 가 받은 방문 도장과, 우리 반이 함께 키운 황금 나무의 협동 증표가 여기에 모여요.',
      icon: 'assets/our/tree_s3.png', iconPx: true,
      mark: 'assets/our/tree_s6.png', markPx: true
    },
    {
      id: 'arcade', name: 'Y 아케이드', desc: '1/1 우승 트로피',
      lead: '실시간 방에서 1등을 한 사람에게만 주어지는 1/1 한정 트로피예요. 게임마다 하나씩, 다섯 자리가 있어요.',
      emptyStrong: '아직 주인 없는 트로피만 있어요',
      emptyHint: '실시간 방에서 1등을 하면 1/1 트로피가 여기에 놓여요.',
      emptySheet: '다섯 게임의 1/1 한정 트로피가 아직 주인을 기다리고 있어요. 실시간 방에서 1등을 하면 여기에 놓여요. (낚시 도감은 두지 않아요.)',
      icon: 'assets/icons/ic_zone_arcade.png', iconPx: true,
      mark: 'assets/learn/icon_star.webp'
    }
  ];
  var ZONE_MAP = {};
  ZONES.forEach(function (z) { ZONE_MAP[z.id] = z; });

  /* ─────────────── 트로피 스펙 (ARCADE_TROPHY_SPEC_V1) ─────────────── */
  var GAME_ORDER = ['survivor', 'slime', 'fishing', 'crypto', 'siege'];
  var GAME_META = {
    survivor: { ko: '별빛 서바이벌', short: '서바이벌', gem: [24, 20], gs: 9, ribbonDy: -2 },
    slime: { ko: '슬라임 진화 머지', short: '슬라임', gem: [24, 9.5], gs: 6.5, ribbonDy: 0 },
    fishing: { ko: '보물 낚시왕', short: '낚시왕', gem: [22, 22], gs: 7, ribbonDy: 0 },
    crypto: { ko: '암호를 지켜라!', short: '암호 지켜라', gem: [24, 25], gs: 9, ribbonDy: 4 },
    siege: { ko: '뚝딱 성 공성전', short: '공성전', gem: [24, 15], gs: 9, ribbonDy: -1 }
  };
  var MATERIALS = ['mat_gold', 'mat_rose_gold', 'mat_silver', 'mat_bronze', 'mat_sapphire',
    'mat_emerald', 'mat_amethyst', 'mat_crystal', 'mat_opal'];
  var MATERIAL_KO = {
    mat_gold: '금', mat_rose_gold: '로즈골드', mat_silver: '실버', mat_bronze: '브론즈',
    mat_sapphire: '사파이어', mat_emerald: '에메랄드', mat_amethyst: '아메시스트',
    mat_crystal: '크리스탈', mat_opal: '오팔'
  };
  var GEMS = { gem_none: null, gem_ruby: '#e0455f', gem_topaz: '#f2c14e', gem_emerald: '#3fbf7f', gem_sapphire: '#4f8df0', gem_amethyst: '#a26be0', gem_diamond: '#ffffff' };
  var GEM_KO = { gem_none: '없음', gem_ruby: '루비', gem_topaz: '토파즈', gem_emerald: '에메랄드', gem_sapphire: '사파이어', gem_amethyst: '아메시스트', gem_diamond: '다이아몬드' };
  var RIBBONS = { ribbon_none: null, ribbon_teal: '#40a090', ribbon_crimson: '#c23a4a', ribbon_navy: '#25406a', ribbon_ivory: '#f4efe4' };
  var RIBBON_KO = { ribbon_none: '없음', ribbon_teal: '청록', ribbon_crimson: '진홍', ribbon_navy: '남청', ribbon_ivory: '아이보리' };
  var AURAS = ['aura_none', 'aura_sparkle', 'aura_glow', 'aura_ring', 'aura_rainbow'];
  var AURA_KO = { aura_none: '없음', aura_sparkle: '반짝별', aura_glow: '광채', aura_ring: '회전 점선 링', aura_rainbow: '무지개' };
  var RARITY_KO = { common: '일반', uncommon: '고급', rare: '희귀', legendary: '전설' };
  var RARITIES = ['common', 'uncommon', 'rare', 'legendary'];

  /* ─────────────── 미니 오르골 (CC0 자체 멜로디 · WebAudio · 기본 OFF) ─────────────── */
  var TRACKS = [
    { id: 'attic_lullaby', name: '다락방 자장가', bpm: 82,
      notes: [[76,1],[79,1],[84,1],[81,1],[79,1],[76,1],[74,1],[76,1],[79,1],[76,1],[74,1],[72,2],[74,1],[76,1],[72,3]] },
    { id: 'window_waltz', name: '창가의 왈츠', bpm: 104,
      notes: [[67,1],[71,1],[74,1],[79,1],[77,1],[74,1],[76,1],[72,1],[74,1],[71,1],[67,1],[71,1],[74,2],[72,1],[71,3]] }
  ];
  var music = { on: false, track: 0, ctx: null, master: null, timer: null, next: 0, idx: 0 };

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function ensureAudio() {
    if (music.ctx) return true;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return false;
    try {
      music.ctx = new AC();
      music.master = music.ctx.createGain();
      music.master.gain.value = 0.075;
      music.master.connect(music.ctx.destination);
      return true;
    } catch (e) { music.ctx = null; return false; }
  }
  function musicNote(t, midi, dur) {
    var c = music.ctx;
    var layers = [['triangle', 0, 0.5, 0.62], ['sine', 12, 0.24, 0.55]];
    for (var i = 0; i < layers.length; i++) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = layers[i][0];
      o.frequency.value = midiHz(midi + layers[i][1]);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(layers[i][2], t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.3, dur * layers[i][3]));
      o.connect(g); g.connect(music.master);
      o.start(t); o.stop(t + Math.max(0.35, dur * layers[i][3]) + 0.08);
    }
  }
  function musicTick() {
    if (!music.on || !music.ctx) return;
    var tr = TRACKS[music.track], beat = 60 / tr.bpm;
    var now = music.ctx.currentTime;
    if (music.next < now) music.next = now + 0.05;
    var guard = 0;
    while (music.next < now + 0.7 && guard++ < 12) {
      var n = tr.notes[music.idx % tr.notes.length];
      if (n[0] != null) musicNote(music.next, n[0], n[1] * beat);
      music.next += n[1] * beat;
      music.idx++;
    }
  }
  function musicStart() {
    if (!ensureAudio()) return false;
    if (music.ctx.state === 'suspended') { try { music.ctx.resume(); } catch (e) {} }
    try {
      music.master.gain.cancelScheduledValues(music.ctx.currentTime);
      music.master.gain.setValueAtTime(0.075, music.ctx.currentTime);
    } catch (e) { music.master.gain.value = 0.075; }
    music.on = true; music.idx = 0; music.next = music.ctx.currentTime + 0.1;
    if (music.timer) clearInterval(music.timer);
    music.timer = setInterval(musicTick, 110);
    musicTick();
    return true;
  }
  function musicStop() {
    music.on = false;
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    if (music.master && music.ctx) {
      try { music.master.gain.setTargetAtTime(0.0001, music.ctx.currentTime, 0.06); }
      catch (e) { try { music.master.gain.value = 0.0001; } catch (e2) {} }
    }
  }

  /* ─────────────── 유틸 ─────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { n = Number(n) || 0; return n < 10 ? '0' + n : '' + n; }
  function fmtDate(d) {
    if (!d) return '';
    var s = String(d).slice(0, 10);
    return s.replace(/-/g, '.');
  }
  function toArray(x) { return Array.isArray(x) ? x : []; }
  function pick(valid, v, fallback) { return valid.indexOf(v) >= 0 ? v : fallback; }
  function clamp01(v) { v = +v; if (!isFinite(v)) return 0.5; return Math.min(1, Math.max(0, v)); }
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function cloneList(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) { var it = list[i]; out.push({ item_key: it.item_key, x: it.x, y: it.y, z: it.z, flip: !!it.flip, rot: it.rot || 0 }); }
    return out;
  }
  function furnSlug(itemKey) { return String(itemKey || '').replace(/^room:/, '').replace(/[^a-z0-9_]/gi, ''); }
  var FURN_ROTS = [0, 90, 180, 270];
  var SLOT_KO = { shelf: '선반', chest: '상자', desk: '탁자', pot: '화분', plant: '식물', stool: '걸상' };
  function cmpFloor(a, b) {
    if (a.z !== b.z) return a.z - b.z;
    if (a.y !== b.y) return a.y - b.y;
    if (a.x !== b.x) return a.x - b.x;
    return a.item_key < b.item_key ? -1 : (a.item_key > b.item_key ? 1 : 0);
  }

  var ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    sofa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5V11"/><path d="M3 11.5a1.8 1.8 0 0 1 3.6 0V14h10.8v-2.5a1.8 1.8 0 0 1 3.6 0V18H3z"/><path d="M5.5 18v2M18.5 18v2"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 8.5h13l1 11.5h-15z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
    flip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18"/><path d="M8 7l-5 5 5 5z"/><path d="M16 7l5 5-5 5z"/></svg>',
    front: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>',
    backz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M6 13l6 6 6-6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4.8h6V7"/><path d="M6.5 7l.9 12.2h9.2L17.5 7"/><path d="M10 10.5v5.5M14 10.5v5.5"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/></svg>'
  };

  /* ─────────────── 데이터 정규화 ─────────────── */
  function normalizeTrophy(t) {
    if (!t || typeof t !== 'object') return null;
    var game = GAME_ORDER.indexOf(t.game_id) >= 0 ? t.game_id : 'survivor';
    var mat = pick(MATERIALS, t.material, 'mat_gold');
    var gem = GEMS.hasOwnProperty(t.gem) ? t.gem : 'gem_none';
    var rgb = RIBBONS.hasOwnProperty(t.ribbon) ? t.ribbon : (game === 'crypto' ? 'ribbon_teal' : 'ribbon_none');
    var aura = pick(AURAS, t.aura, 'aura_none');
    var rarity = pick(RARITIES, t.rarity, 'common');
    var serialNo = Number(t.serial_no);
    if (!isFinite(serialNo)) serialNo = 0;
    var serial = t.serial || ('#' + (serialNo < 1000 ? ('000' + serialNo).slice(-4) : serialNo));
    var wonOn = t.won_on || (t.won_at ? String(t.won_at).slice(0, 10) : '');
    var np = t.nameplate || {};
    return {
      id: t.id != null ? String(t.id) : (game + '-' + serialNo),
      serial: serial, serial_no: serialNo, game_id: game,
      student_id: t.student_id || null,
      display_name: t.display_name || '',
      won_on: wonOn, won_at: t.won_at || '',
      score: t.score != null ? t.score : null,
      room_title: t.room_title || '', unit_label: t.unit_label || '',
      material: mat, gem: gem, ribbon: rgb, aura: aura, rarity: rarity,
      visual_seed: t.visual_seed != null ? t.visual_seed : 0,
      nameplate: {
        line1: np.line1 || serial,
        line2: np.line2 || fmtDate(wonOn),
        line3: np.line3 || t.display_name || '',
        game_id: np.game_id || game,
        room_title: np.room_title || t.room_title || '',
        unit_label: np.unit_label || t.unit_label || ''
      }
    };
  }

  function buildCounts(trophies) {
    var by = {};
    GAME_ORDER.forEach(function (g) { by[g] = 0; });
    trophies.forEach(function (t) { if (by[t.game_id] != null) by[t.game_id]++; });
    return { total: trophies.length, by_game: by };
  }

  function normalizeItem(it, zone) {
    if (!it || typeof it !== 'object') return null;
    var o = {};
    for (var k in it) if (Object.prototype.hasOwnProperty.call(it, k)) o[k] = it[k];
    o.id = o.id != null ? String(o.id) : (zone + '-' + Math.random().toString(36).slice(2, 8));
    o.name = o.name || '이름 없는 증표';
    o.date = o.date || o.acquired_on || o.acquired_at || '';
    o.img = o.img || '';
    o.caption = o.caption || '';
    o.imgKind = o.imgKind || (zone === 'adventure' ? 'souv' : (o.px ? 'px' : ''));
    return o;
  }

  function normalizePayload(payload) {
    payload = payload && typeof payload === 'object' ? payload : {};
    var learn = toArray(payload.learn).map(function (x) { return normalizeItem(x, 'learn'); }).filter(Boolean);
    var adventure = toArray(payload.adventure).map(function (x) { return normalizeItem(x, 'adventure'); }).filter(Boolean);
    var our = toArray(payload.our).map(function (x) { return normalizeItem(x, 'our'); }).filter(Boolean);

    var arcade = (payload.arcade && typeof payload.arcade === 'object') ? payload.arcade : null;
    var srcTrophies = toArray(payload.arcadeTrophies);
    if (arcade && Array.isArray(arcade.trophies)) srcTrophies = arcade.trophies;
    var trophies = srcTrophies.map(normalizeTrophy).filter(Boolean);
    // 최신순(serial_no desc) 정렬
    trophies.sort(function (a, b) { return b.serial_no - a.serial_no; });

    var slots = null;
    if (arcade && Array.isArray(arcade.slots)) {
      slots = arcade.slots.slice(0, 5).map(function (s) {
        if (s === null || s === undefined) return null;
        var n = normalizeTrophy(s);
        return n && n.game_id ? n : null;
      });
      // slots 는 고정 5칸 순서: survivor → slime → fishing → crypto → siege
      while (slots.length < 5) slots.push(null);
    }
    if (!slots || slots.every(function (s) { return s === null; }) && trophies.length) {
      slots = GAME_ORDER.map(function (g) {
        for (var i = 0; i < trophies.length; i++) if (trophies[i].game_id === g) return trophies[i];
        return null;
      });
    }
    var counts = buildCounts(trophies);
    if (arcade && arcade.counts && typeof arcade.counts.total === 'number' && arcade.counts.by_game) {
      counts = arcade.counts;
    }
    return {
      meta: payload.meta || {},
      learn: learn, adventure: adventure, our: our,
      arcade: arcade,
      trophies: trophies, slots: slots, counts: counts,
      arcadeSchemaVersion: arcade && arcade.schema_version ? arcade.schema_version : null,
      viewerRole: arcade && arcade.viewer_role ? arcade.viewer_role : (payload.meta && payload.meta.viewerRole) || 'student',
      floor2Furniture: (payload.floor2_furniture && typeof payload.floor2_furniture === 'object') ? payload.floor2_furniture : null,
      floor2Items: toArray(payload.floor2_items)
    };
  }

  /* ─────────────── 그림 조각 ─────────────── */
  function ribbonSvg(dy) {
    var t = 'translate(0 ' + dy + ')';
    return '<svg class="dh2f-tro__ribbon" viewBox="0 0 48 64" aria-hidden="true" focusable="false">' +
      '<g transform="' + t + '" fill="var(--ribbon)" stroke="rgba(20,14,10,.55)" stroke-width=".55" stroke-linejoin="round">' +
      '<path d="M5.5 48.4 Q24 52 42.5 48.4 L42.5 52.2 Q24 55.8 5.5 52.2 Z"/>' +
      '<path d="M23.4 47 L20.2 55.6 L22.6 55.2 L24 50 Z"/>' +
      '<path d="M24.6 47 L27.8 55.6 L25.4 55.2 L24 50 Z"/>' +
      '<path d="M24 46.4 C19 41.4 12.6 42.2 12.2 46 C12.6 49.8 19 50.6 24 46.4 Z"/>' +
      '<path d="M24 46.4 C29 41.4 35.4 42.2 35.8 46 C35.4 49.8 29 50.6 24 46.4 Z"/>' +
      '<circle cx="24" cy="46.4" r="2.3"/>' +
      '</g>' +
      '<g transform="' + t + '" fill="none" stroke="rgba(255,255,255,.34)" stroke-width=".5" stroke-linecap="round">' +
      '<path d="M7 49.4 Q24 52.8 41 49.4"/>' +
      '<path d="M17.6 45.2 C15.5 43.4 13.7 43.5 12.9 45"/>' +
      '<path d="M30.4 45.2 C32.5 43.4 34.3 43.5 35.1 45"/>' +
      '</g></svg>';
  }

  function gemInfo(t) {
    var meta = GAME_META[t.game_id] || GAME_META.survivor;
    if (t.gem === 'gem_none' || !GEMS[t.gem]) {
      // 보석이 없어도 게임 기본 자리(앵커)는 쓰지 않음
      return { html: '', anchor: meta.gem, size: meta.gs };
    }
    var x = meta.gem[0], y = meta.gem[1], gs = meta.gs;
    if (t.game_id === 'siege') { x = 24; y = 15; }
    return {
      anchor: [x, y], size: gs,
      html: '<span class="dh2f-tro__gem" style="left:' + (x / 48 * 100).toFixed(2) + '%;top:' + (y / 64 * 100).toFixed(2) +
        '%;--gs:' + gs + ';--gem:' + GEMS[t.gem] + '" aria-hidden="true"></span>'
    };
  }

  function trophyFigure(t, k, base) {
    var meta = GAME_META[t.game_id] || GAME_META.survivor;
    var aura = t.aura || 'aura_none';
    var sparks = '';
    if (aura === 'aura_sparkle') sparks = '<span class="dh2f-spark"></span><span class="dh2f-spark"></span><span class="dh2f-spark"></span><span class="dh2f-spark"></span><span class="dh2f-spark"></span>';
    var ribbonHtml = '';
    if (t.ribbon !== 'ribbon_none' && RIBBONS[t.ribbon]) ribbonHtml = ribbonSvg(meta.ribbonDy);
    var gem = gemInfo(t);
    var src = base + 'assets/trophies/tro_' + t.game_id + '_' + t.material + '.png';
    return '<span class="dh2f-tro" data-aura="' + esc(aura) + '" data-game="' + esc(t.game_id) + '" data-material="' + esc(t.material) + '"' +
      ' style="--k:' + k + ';--ribbon:' + (RIBBONS[t.ribbon] || '#c23a4a') + '">' +
      '<span class="dh2f-tro__aura" aria-hidden="true">' + sparks + '</span>' +
      '<img class="dh2f-tro__sprite" src="' + esc(src) + '" alt="" draggable="false">' +
      ribbonHtml + gem.html + '</span>';
  }

  function rarityChip(r) {
    return '<span class="dh2f-rarity" data-rarity="' + esc(r) + '">' + esc(RARITY_KO[r] || r) + '</span>';
  }

  /* ─────────────── 구역별 항목 파생 정보 ─────────────── */
  function itemKicker(zone, it) {
    if (zone === 'learn') {
      if (it.kicker) return it.kicker;
      if (it.kind === 'keeper') return (it.floor ? it.floor + '층' : '') + ' 수호자';
      if (it.kind === 'title') return '칭호';
      return '기념 마그넷';
    }
    if (zone === 'adventure') {
      if (it.kicker) return it.kicker;
      var no = it.theme_no ? (String(it.theme_no).length < 2 ? '0' + it.theme_no : it.theme_no) : '';
      return (no ? no + ' ' : '') + (it.theme_name || '안개바람');
    }
    if (zone === 'our') {
      if (it.kicker) return it.kicker;
      return it.kind === 'stamp' ? '방문 도장' : (it.kind === 'tree' ? '황금 나무' : '우리 증표');
    }
    return '';
  }
  function itemInfo(zone, it) {
    if (Array.isArray(it.info) && it.info.length) return it.info;
    var dateStr = fmtDate(it.date) || '—';
    var rows = [];
    if (zone === 'learn') {
      rows.push(['종류', it.kind === 'keeper' ? '층 수호자' : (it.kind === 'title' ? '칭호' : '기념 마그넷')]);
      if (it.floor) rows.push(['만난 층', it.floor + '층']);
      rows.push(['받은 날', dateStr]);
    } else if (zone === 'adventure') {
      rows.push(['테마', it.theme_name || '—']);
      rows.push(['종류', it.kind === 'relic' ? '유물' : '기념품']);
      rows.push(['받은 날', dateStr]);
    } else if (zone === 'our') {
      rows.push(['종류', it.kind === 'stamp' ? '방문 도장' : (it.kind === 'tree' ? '협동 증표' : '증표')]);
      if (it.kind === 'stamp') rows.push(['함께한 집', it.house || it.from || '—']);
      if (it.kind === 'tree') rows.push(['나무 단계', (it.stage ? it.stage + '단계' : '—')]);
      rows.push(['받은 날', dateStr]);
    }
    return rows;
  }

  /* ─────────────── 인스턴스 ─────────────── */
  function getLayoutAdapter() { return global.YSYS_ROOM2F_LAYOUT || null; }
  function hasBatchim(word) {
    var s = String(word == null ? '' : word).replace(/[^\uAC00-\uD7A3]/g, '');
    if (!s) return false;
    return ((s.charCodeAt(s.length - 1) - 0xAC00) % 28) !== 0;
  }
  function josaTopic(word) { return hasBatchim(word) ? '은' : '는'; }
  function josaObj(word) { return hasBatchim(word) ? '을' : '를'; }

  function createInstance() {
    var st = {
      el: null, container: null, base: 'assets/', opts: {},
      data: normalizePayload({}),
      modal: null,            // { zone, view:'list'|'detail', id } | { type:'bag', view:'list' }
      lastFocus: null,
      mounted: false,
      /* 2단계 — 2층 바닥 가구 배치 */
      editing: false,
      floor: { layout: [], saved: [], meta: {}, limits: { max_items: 24, max_bytes: 8192 }, grid: { cols: 20, rows: 8 }, canSave: false, error: null, loaded: false },
      catalog: [], catMap: {}, unlockedKeys: [], unlockedExtras: [],
      selKey: null,
      drag: null,
      dirty: false,
      toast: null, toastTimer: null
    };

    function onClick(e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-dh2f]') : null;
      if (!el) {
        if (e.target && e.target.classList && e.target.classList.contains('dh2f-modal__backdrop')) closeModal();
        return;
      }
      var act = el.getAttribute('data-dh2f');
      if (act === 'back') {
        if (st.modal) { closeModal(); return; }
        if (typeof st.opts.onBack === 'function') st.opts.onBack();
        else hide();
      } else if (act === 'zone') {
        openZone(el.getAttribute('data-zone'));
      } else if (act === 'close') {
        closeModal();
      } else if (act === 'trophy') {
        var tr = findTrophy(el.getAttribute('data-id'));
        if (tr) { st.modal.view = 'detail'; st.modal.id = tr.id; renderModal(); }
      } else if (act === 'item') {
        st.modal.view = 'detail'; st.modal.id = el.getAttribute('data-id'); renderModal();
      } else if (act === 'list') {
        st.modal.view = 'list'; st.modal.id = null; renderModal();
      } else if (act === 'pick') {
        var top = st.data.trophies[0];
        if (top) {
          if (!st.modal) st.lastFocus = document.activeElement;
          st.modal = { zone: 'arcade', view: 'detail', id: top.id };
          renderModal();
          if (typeof st.opts.onZone === 'function') { try { st.opts.onZone('arcade'); } catch (e) {} }
        } else {
          openZone('arcade');
        }
      } else if (act === 'music') {
        toggleMusic();
      } else if (act === 'nexttrack') {
        nextTrack();
      } else if (act === 'edit') {
        enterEdit();
      } else if (act === 'done') {
        exitEdit();
      } else if (act === 'bag') {
        openBag();
      } else if (act === 'save') {
        doSave();
      } else if (act === 'revert') {
        doRevert();
      } else if (act === 'rot') {
        rotateSel();
      } else if (act === 'flip') {
        flipSel();
      } else if (act === 'zfront') {
        reorderSel(1);
      } else if (act === 'zback') {
        reorderSel(-1);
      } else if (act === 'remove') {
        removeSel();
      } else if (act === 'floor') {
        if (st.editing && st.selKey) deselectItem();
      } else if (act === 'cat') {
        onCatalogTap(el.getAttribute('data-cat-key'));
      } else if (act === 'furn') {
        if (st.editing) selectItem(el.getAttribute('data-item-key'));
      }
    }

    function onKey(e) {
      if (!st.el) return;
      if (e.key === 'Escape') {
        if (st.modal) { e.preventDefault(); closeModal(); return; }
        if (st.editing) {
          e.preventDefault();
          if (st.selKey) deselectItem(); else exitEdit();
          return;
        }
        return;
      }
      if (e.key === 'Tab' && st.modal) {
        var sheet = st.el.root.querySelector('.dh2f-sheet');
        if (!sheet) return;
        var f = sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      /* 키보드 대안 — 선택한 가구: 방향키 미세 이동(Shift 크게) · R 회전 · F 반전 · Delete/Backspace 빼기 */
      if (st.editing && !st.modal && st.selKey) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var it = getSelItem();
        if (!it) return;
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSel(); return; }
        if (e.key === 'r' || e.key === 'R') { e.preventDefault(); rotateSel(); return; }
        if (e.key === 'f' || e.key === 'F') { e.preventDefault(); flipSel(); return; }
        var step = e.shiftKey ? 0.05 : 0.01;
        var nx = it.x, ny = it.y;
        if (e.key === 'ArrowLeft') nx -= step;
        else if (e.key === 'ArrowRight') nx += step;
        else if (e.key === 'ArrowUp') ny -= step;
        else if (e.key === 'ArrowDown') ny += step;
        else return;
        e.preventDefault();
        var p = clampXY(it, nx, ny);
        if (p.x === it.x && p.y === it.y) return;
        it.x = p.x; it.y = p.y;
        markDirty(); renderFloorItems(); renderDock();
      }
    }

    /* ═══════════ 2단계 — 2층 바닥 가구 배치 ═══════════ */
    function catByKey(key) { return st.catMap[key] || null; }
    function maxItems() { return (st.floor.limits && st.floor.limits.max_items) || 24; }
    function studentIdOf() { return (st.floor.meta && st.floor.meta.studentId) || (st.data.meta && st.data.meta.studentId) || 'demo-01'; }
    function readonlyMessage() {
      var A = getLayoutAdapter();
      if (A && A.READONLY_MESSAGE) return A.READONLY_MESSAGE;
      return '선생님 검수 모드에서는 저장되지 않아요';
    }
    function syncCatalog() {
      var A = getLayoutAdapter();
      var cat = [];
      if (A && typeof A.catalogFor === 'function') { try { cat = A.catalogFor(st.unlockedExtras) || []; } catch (e) { cat = []; } }
      st.catalog = cat;
      st.catMap = {};
      st.unlockedKeys = [];
      for (var i = 0; i < cat.length; i++) {
        st.catMap[cat[i].item_key] = cat[i];
        if (cat[i].unlocked) st.unlockedKeys.push(cat[i].item_key);
      }
    }
    function normalizeFloorList(list) {
      if (!Array.isArray(list)) return [];
      var out = [], seen = {};
      var max = maxItems();
      for (var i = 0; i < list.length && out.length < max; i++) {
        var it = list[i];
        if (!it || typeof it !== 'object') continue;
        var key = String(it.item_key || it.itemKey || it.item_id || '').trim();
        if (!key || seen[key]) continue;
        if (st.catalog.length && !st.catMap[key]) continue;
        var x = Number(it.x), y = Number(it.y);
        if (!isFinite(x) || !isFinite(y)) continue;
        var z = Math.round(Number(it.z)); if (!isFinite(z)) z = 0;
        z = Math.max(0, Math.min(999, z));
        var rot = Number(it.rot); if (FURN_ROTS.indexOf(rot) < 0) rot = 0;
        seen[key] = 1;
        out.push({ item_key: key, x: clamp01(x), y: clamp01(y), z: z, flip: !!it.flip, rot: rot });
      }
      return out;
    }
    function adoptFloor(rawPayload) {
      var A = getLayoutAdapter();
      var payload = rawPayload || {};
      var meta = st.data.meta || {};
      var f2 = (payload.floor2_furniture && typeof payload.floor2_furniture === 'object') ? payload.floor2_furniture : (st.data.floor2Furniture || {});
      st.floor.meta = meta;
      st.floor.limits = {
        max_items: (f2.limits && +f2.limits.max_items) || 24,
        max_bytes: (f2.limits && +f2.limits.max_bytes) || 8192,
        z_min: 0, z_max: 999, rot_choices: [0, 90, 180, 270]
      };
      st.floor.grid = (f2.grid && f2.grid.cols && f2.grid.rows) ? { cols: +f2.grid.cols, rows: +f2.grid.rows } : { cols: 20, rows: 8 };
      st.unlockedExtras = Array.isArray(f2.unlocked_keys) ? f2.unlocked_keys.slice() : [];
      st.floor.canSave = (A && typeof A.canSaveLayout === 'function') ? !!A.canSaveLayout(meta) : false;
      syncCatalog();
      var list = null;
      if (A && typeof A.loadLayout === 'function') { try { list = A.loadLayout(studentIdOf(), meta); } catch (e) { list = null; } }
      if (!Array.isArray(list)) list = payload.floor2_items || st.data.floor2Items || [];
      list = normalizeFloorList(list);
      if (!st.editing || !st.dirty) {
        st.floor.saved = cloneList(list);
        st.floor.layout = cloneList(list);
        st.dirty = false;
      }
      st.floor.loaded = true;
    }

    function floorMetrics() {
      var el = st.el && st.el.root ? st.el.root.querySelector('.dh2f-floor__items') : null;
      var w = el ? el.clientWidth : 0, h = el ? el.clientHeight : 0;
      var fs = 2;
      try { fs = parseFloat(global.getComputedStyle(st.el.root).getPropertyValue('--dh2f-fs')) || 2; } catch (e) { fs = 2; }
      return { w: w, h: h, fs: fs };
    }
    function itemDims(item) {
      var c = catByKey(item && item.item_key) || { px_w: 16, px_h: 16 };
      var m = floorMetrics();
      var w = m.w > 0 ? m.w : 360, h = m.h > 0 ? m.h : 230;
      var bw = Math.max(44, (c.px_w || 16) * m.fs), bh = Math.max(44, (c.px_h || 16) * m.fs);
      var halfW = Math.min(0.45, (bw / 2) / w);
      var hNorm = Math.min(0.96, bh / h);
      return { halfW: halfW, hNorm: hNorm, minX: Math.min(0.5, halfW), maxX: Math.max(0.5, 1 - halfW), minY: Math.min(0.96, hNorm), maxY: 0.985 };
    }
    function clampToDims(d, x, y) {
      return { x: round3(Math.min(d.maxX, Math.max(d.minX, x))), y: round3(Math.min(d.maxY, Math.max(d.minY, y))) };
    }
    function clampXY(item, x, y) { return clampToDims(itemDims(item), x, y); }
    function getItem(key) {
      for (var i = 0; i < st.floor.layout.length; i++) if (st.floor.layout[i].item_key === key) return st.floor.layout[i];
      return null;
    }
    function getSelItem() { return st.selKey ? getItem(st.selKey) : null; }
    function markDirty() { st.dirty = true; st.floor.error = null; }

    function furnStyle(it) {
      var c = catByKey(it.item_key) || { px_w: 16, px_h: 16 };
      return 'left:' + (it.x * 100).toFixed(3) + '%;top:' + (it.y * 100).toFixed(3) + '%;' +
        '--rot:' + (it.rot || 0) + 'deg;--flip:' + (it.flip ? -1 : 1) + ';--w:' + (c.px_w || 16) + ';--h:' + (c.px_h || 16) + ';';
    }
    function furnSrc(itemKey) { return st.base + 'assets/furniture/' + furnSlug(itemKey) + '.png'; }
    function floorItemHtml(it, edit) {
      var c = catByKey(it.item_key);
      var label = c ? c.label : String(it.item_key).replace(/^room:/, '');
      var img = '<img class="dh2f-furn__spr dh2f-px" src="' + esc(furnSrc(it.item_key)) + '" alt="" draggable="false" width="' + ((c && c.px_w) || 16) + '" height="' + ((c && c.px_h) || 16) + '">';
      if (!edit) {
        return '<span class="dh2f-furn dh2f-furn--view" role="img" aria-label="2층 바닥 가구 — ' + esc(label) + '" style="' + furnStyle(it) + '">' + img + '</span>';
      }
      var sel = st.selKey === it.item_key;
      var locked = !!(c && !c.unlocked);
      var aria = label + ' — 선택해서 옮기기. 지금 위치 가로 ' + Math.round(it.x * 100) + '%, 세로 ' + Math.round(it.y * 100) + '%' + (locked ? ', 잠긴 가구' : '');
      return '<button type="button" class="dh2f-furn dh2f-furn--edit' + (sel ? ' is-sel' : '') + (locked ? ' is-locked' : '') + '"' +
        ' data-dh2f="furn" data-item-key="' + esc(it.item_key) + '" data-x="' + it.x + '" data-y="' + it.y + '"' +
        ' aria-pressed="' + (sel ? 'true' : 'false') + '" aria-label="' + esc(aria) + '" style="' + furnStyle(it) + '">' + img + '</button>';
    }
    function floorItemsHtml() {
      var order = st.floor.layout.slice().sort(cmpFloor);
      var h = '';
      for (var i = 0; i < order.length; i++) h += floorItemHtml(order[i], !!st.editing);
      return h;
    }
    function renderFloorItems() {
      if (!st.el || !st.el.root) return;
      var box = st.el.root.querySelector('.dh2f-floor__items');
      if (!box) return;
      var ae = document.activeElement;
      var fk = (ae && ae.getAttribute) ? ae.getAttribute('data-item-key') : null;
      box.innerHTML = floorItemsHtml();
      var emptyEl = st.el.root.querySelector('.dh2f-floor__empty');
      if (emptyEl) emptyEl.hidden = st.floor.layout.length > 0;
      if (fk) {
        var btns = box.querySelectorAll('[data-item-key]');
        for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute('data-item-key') === fk) {
          try { btns[i].focus({ preventScroll: true }); } catch (e) { btns[i].focus(); }
          break;
        }
      }
    }
    function syncSelDom() {
      if (!st.el || !st.el.root) return;
      var els = st.el.root.querySelectorAll('.dh2f-furn--edit');
      for (var i = 0; i < els.length; i++) {
        var on = els[i].getAttribute('data-item-key') === st.selKey;
        els[i].classList.toggle('is-sel', on);
        els[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    function selectItem(key) {
      if (!st.editing) return;
      if (!getItem(key)) return;
      if (st.selKey === key) return;
      st.selKey = key;
      syncSelDom();
      renderDock();
    }
    function deselectItem() {
      if (!st.selKey) return;
      st.selKey = null;
      syncSelDom();
      renderDock();
    }

    /* ── 토스트 ── */
    function toast(msg, kind, ms) {
      var prevId = st.toast ? (st.toast.id || 0) : 0;
      st.toast = { msg: String(msg == null ? '' : msg), kind: kind || 'info', id: prevId + 1 };
      renderToast();
      if (st.toastTimer) clearTimeout(st.toastTimer);
      var id = st.toast.id;
      st.toastTimer = setTimeout(function () {
        st.toastTimer = null;
        if (st.toast && st.toast.id === id) { st.toast = null; renderToast(); }
      }, ms || (kind === 'lock' ? 4200 : 3000));
    }
    function renderToast() {
      if (!st.el || !st.el.root) return;
      var box = st.el.root.querySelector('.dh2f-toast');
      if (!box) return;
      if (!st.toast) { box.hidden = true; box.className = 'dh2f-toast'; box.innerHTML = ''; return; }
      box.hidden = false;
      box.className = 'dh2f-toast dh2f-toast--' + st.toast.kind;
      box.innerHTML = '<span class="dh2f-toast__dot" aria-hidden="true"></span><span class="dh2f-toast__txt">' + esc(st.toast.msg) + '</span>';
    }

    /* ── 편집 도크 ── */
    function dockBtn(act, icon, label, title, extraCls) {
      return '<button type="button" class="dh2f-dbtn' + (extraCls ? ' ' + extraCls : '') + '" data-dh2f="' + act + '" aria-label="' + esc(title || label) + '">' + icon + '<span class="dh2f-dbtn__t">' + esc(label) + '</span></button>';
    }
    function dockInnerHtml() {
      if (!st.editing) return '<div class="dh2f-dock" hidden></div>';
      var maxN = maxItems();
      var n = st.floor.layout.length;
      var sel = getSelItem();
      var c = sel ? catByKey(sel.item_key) : null;
      var selHtml = '';
      if (sel) {
        selHtml = '<div class="dh2f-dock__sel" role="group" aria-label="선택한 가구 조작">' +
          '<div class="dh2f-dock__selhead"><span class="dh2f-dock__selname">' + esc(c ? c.label : sel.item_key) + '</span>' +
          '<span class="dh2f-dock__selmeta">' + (sel.rot || 0) + '°' + (sel.flip ? ' · 좌우 반전' : '') + ' · z ' + sel.z + '</span></div>' +
          '<div class="dh2f-dock__btns dh2f-dock__btns--sel">' +
            dockBtn('rot', ICON.rotate, '회전', '오른쪽으로 90° 회전 (R)') +
            dockBtn('flip', ICON.flip, '반전', '좌우 반전 (F)') +
            dockBtn('zfront', ICON.front, '앞으로', '한 겹 앞으로 (z 올리기)') +
            dockBtn('zback', ICON.backz, '뒤로', '한 겹 뒤로 (z 내리기)') +
            dockBtn('remove', ICON.trash, '빼기', '바닥에서 빼기 (Delete)', 'dh2f-dbtn--danger') +
          '</div>' +
        '</div>';
      }
      var stateHtml = st.dirty
        ? '<span class="dh2f-state dh2f-state--dirty"><i aria-hidden="true"></i>저장하지 않은 변경이 있어요</span>'
        : '<span class="dh2f-state dh2f-state--ok"><i aria-hidden="true"></i>저장된 상태예요</span>';
      return '<div class="dh2f-dock" role="region" aria-label="가구 배치 도구"><div class="dh2f-dock__inner">' +
        selHtml +
        '<div class="dh2f-dock__btns dh2f-dock__btns--main">' +
          '<button type="button" class="dh2f-dbtn dh2f-dbtn--bag" data-dh2f="bag" aria-haspopup="dialog" aria-label="가구 가방 열기 — 바닥에 ' + n + '개 놓였어요">' +
            ICON.bag + '<span class="dh2f-dbtn__t">가구 가방</span><span class="dh2f-dbtn__badge">' + n + '/' + maxN + '</span></button>' +
          dockBtn('revert', ICON.undo, '되돌리기', '마지막 저장 상태로 되돌리기') +
          dockBtn('save', ICON.save, '저장', '2층 바닥 배치 저장', 'dh2f-dbtn--gold') +
          dockBtn('done', ICON.check, '완료', '가구 배치 마치기 (Esc)') +
        '</div>' +
        '<div class="dh2f-dock__status"><span class="dh2f-dock__state">' + stateHtml + '</span>' +
        '<span class="dh2f-count">바닥 <b>' + n + '</b> / ' + maxN + '</span></div>' +
        (!st.floor.canSave ? '<div class="dh2f-dock__lock">' + ICON.lock + '<span>' + esc(readonlyMessage()) + '</span></div>' : '') +
        (st.floor.error ? '<div class="dh2f-dock__err" role="alert"><span>' + esc(st.floor.error) + '</span></div>' : '') +
      '</div></div>';
    }
    function renderDock() {
      if (!st.el || !st.el.root) return;
      var old = st.el.root.querySelector('.dh2f-dock');
      if (!old) return;
      var ae = document.activeElement;
      var fk = null;
      if (ae && ae.getAttribute && old.contains(ae)) fk = ae.getAttribute('data-dh2f');
      var tmp = document.createElement('div');
      tmp.innerHTML = dockInnerHtml();
      var fresh = tmp.firstChild;
      old.parentNode.replaceChild(fresh, old);
      st.el.dock = fresh;
      if (fk) {
        var btns = fresh.querySelectorAll('[data-dh2f]');
        for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute('data-dh2f') === fk) {
          try { btns[i].focus({ preventScroll: true }); } catch (e) { btns[i].focus(); }
          break;
        }
      }
    }
    function editBtnHtml(n) {
      return '<button type="button" class="dh2f-editbtn' + (st.dirty ? ' is-dirty' : '') + '" data-dh2f="edit" aria-label="가구 배치 시작 — 1층 가구를 2층 바닥에 놓아 꾸미기' + (n ? ', 지금 ' + n + '개 놓임' : '') + '">' +
        '<span class="dh2f-editbtn__ic" aria-hidden="true">' + ICON.sofa + '</span>' +
        '<span class="dh2f-editbtn__txt">가구 배치</span>' +
        (n ? '<span class="dh2f-editbtn__n" aria-hidden="true">' + n + '</span>' : '') +
      '</button>';
    }

    /* ── 편집 진입·종료 ── */
    function enterEdit() {
      if (st.editing) return;
      if (st.modal) closeModal();
      st.editing = true; st.selKey = null; st.floor.error = null; st.drag = null;
      renderHall();
      try { if (st.el.main) st.el.main.scrollTop = st.el.main.scrollHeight; } catch (e) {}
      if (!st.floor.canSave) toast(readonlyMessage(), 'lock', 4200);
      var bag = st.el.root.querySelector('[data-dh2f="bag"]');
      if (bag) { try { bag.focus({ preventScroll: true }); } catch (e) { bag.focus(); } }
    }
    function exitEdit() {
      if (!st.editing) return;
      if (st.modal) closeModal();
      st.editing = false; st.selKey = null; st.floor.error = null; st.drag = null;
      var wasDirty = st.dirty;
      renderHall();
      var btn = st.el.root.querySelector('[data-dh2f="edit"]');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }
      if (wasDirty) toast('아직 저장하지 않은 배치가 있어요. 다시 [가구 배치]를 누르면 이어서 저장할 수 있어요.', 'warn', 3600);
    }
    function openBag() {
      if (!st.editing) return;
      if (!st.modal) st.lastFocus = document.activeElement;
      st.modal = { type: 'bag', zone: null, view: 'list', id: null };
      renderModal();
    }

    /* ── 카탈로그(가방) ── */
    function lockMessage(c) {
      var A = getLayoutAdapter();
      var deco = (A && A.SETS && A.SETS.room_deco) || {};
      var minG = deco.min_gateways || 5;
      var note = c.lock_note || deco.label || '내 방 꾸미기 — 가구·소품';
      return "'" + c.label + "'" + josaTopic(c.label) + ' 아직 잠겨 있어요 — ' + note + ' (관문 ' + minG + '개를 통과하면 열려요)';
    }
    function bagCellHtml(c) {
      var placed = !!getItem(c.item_key);
      var locked = !c.unlocked;
      var cls = 'dh2f-bagcell' + (locked ? ' is-locked' : '') + (placed ? ' is-placed' : '');
      var aria = c.label + (locked ? ' — 잠김. ' + lockMessage(c) : (placed ? ' — 이미 배치됨' : ' — 바닥에 놓기'));
      var meta = (SLOT_KO[c.slot_key] || c.slot_key) + ' · ' + (locked ? '잠금' : (c.set_key === 'room_basic' ? '기본' : '꾸미기')) + (placed ? ' · 배치됨' : '');
      return '<button type="button" class="' + cls + '" data-dh2f="cat" data-cat-key="' + esc(c.item_key) + '" aria-label="' + esc(aria) + '">' +
        '<span class="dh2f-bagcell__stage">' +
          '<img class="dh2f-bagcell__spr dh2f-px" src="' + esc(furnSrc(c.item_key)) + '" alt="" draggable="false" width="' + (c.px_w || 16) + '" height="' + (c.px_h || 16) + '" style="--w:' + (c.px_w || 16) + ';--h:' + (c.px_h || 16) + ';">' +
          (locked ? '<span class="dh2f-bagcell__lock" aria-hidden="true">' + ICON.lock + '잠금</span>' : '') +
          (placed ? '<span class="dh2f-bagcell__badge" aria-hidden="true">배치됨</span>' : '') +
        '</span>' +
        '<span class="dh2f-bagcell__tag"><span class="dh2f-bagcell__name">' + esc(c.label) + '</span><span class="dh2f-bagcell__meta">' + esc(meta) + '</span></span>' +
      '</button>';
    }
    function findFreeSpot(c) {
      var d = itemDims({ item_key: c.item_key });
      var cx = 0.5, cy = Math.min(d.maxY, Math.max(d.minY, (d.minY + d.maxY) / 2));
      var cands = [[cx, cy]];
      var ax = [0, 1, 0, -1, 1, -1, 1, -1], ay = [-1, 0, 1, 0, -1, -1, 1, 1];
      for (var ring = 1; ring <= 4; ring++) {
        for (var i = 0; i < 8; i++) cands.push([cx + ax[i] * ring * 0.12, cy + ay[i] * ring * 0.10]);
      }
      for (var k = 0; k < cands.length; k++) {
        var p = clampToDims(d, cands[k][0], cands[k][1]);
        if (!overlapsAny(p, d)) return p;
      }
      return clampToDims(d, cx, cy);
    }
    function staticObstacles() {
      var out = [];
      if (!st.el || !st.el.root) return out;
      var box = st.el.root.querySelector('.dh2f-floor__items');
      if (!box) return out;
      var fr = box.getBoundingClientRect();
      if (!fr.width || !fr.height) return out;
      var els = st.el.root.querySelectorAll('.dh2f-pick, .dh2f-stair, .dh2f-music');
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (!r.width || !r.height) continue;
        out.push({
          l: (r.left - fr.left) / fr.width - 0.01, r: (r.right - fr.left) / fr.width + 0.01,
          t: (r.top - fr.top) / fr.height - 0.01, b: (r.bottom - fr.top) / fr.height + 0.03
        });
      }
      return out;
    }
    function overlapsAny(pos, d) {
      var aL = pos.x - d.halfW, aR = pos.x + d.halfW, aT = pos.y - d.hNorm, aB = pos.y;
      for (var i = 0; i < st.floor.layout.length; i++) {
        var it = st.floor.layout[i]; var od = itemDims(it);
        if (aL < it.x + od.halfW && aR > it.x - od.halfW && aT < it.y && aB > it.y - od.hNorm) return true;
      }
      var obs = staticObstacles();
      for (var j = 0; j < obs.length; j++) {
        if (aL < obs[j].r && aR > obs[j].l && aT < obs[j].b && aB > obs[j].t) return true;
      }
      return false;
    }
    function addFromCatalog(c) {
      var pos = findFreeSpot(c);
      var item = { item_key: c.item_key, x: pos.x, y: pos.y, z: Math.max(0, Math.min(999, Math.round(pos.y * 999))), flip: false, rot: 0 };
      var cand = cloneList(st.floor.layout); cand.push(item);
      var A = getLayoutAdapter();
      var v = (A && typeof A.validateLayout === 'function') ? A.validateLayout(cand, { unlockedKeys: st.unlockedKeys }) : null;
      if (v && !v.ok) { toast(v.message || '지금은 놓을 수 없어요.', 'warn', 3600); return; }
      st.floor.layout.push(item);
      st.selKey = item.item_key;
      markDirty();
      renderFloorItems(); renderDock();
      if (st.modal && st.modal.type === 'bag') renderModal();
      toast("'" + c.label + "'" + josaObj(c.label) + ' 바닥 가운데에 놓았어요. 끌어서 옮겨 보세요.', 'ok', 3000);
    }
    function onCatalogTap(key) {
      var c = catByKey(key);
      if (!c) return;
      if (!c.unlocked) { toast(lockMessage(c), 'lock', 4200); return; }
      if (getItem(key)) {
        var A = getLayoutAdapter();
        var cand = cloneList(st.floor.layout);
        cand.push({ item_key: key, x: 0.5, y: 0.5, z: 0, flip: false, rot: 0 });
        var v = (A && typeof A.validateLayout === 'function') ? A.validateLayout(cand, { unlockedKeys: st.unlockedKeys }) : null;
        toast((v && !v.ok && v.message) ? v.message : '같은 가구는 한 번만 놓을 수 있습니다.', 'warn', 3600);
        return;
      }
      addFromCatalog(c);
    }

    /* ── 선택 가구 조작 ── */
    function rotateSel() {
      var it = getSelItem(); if (!it) return;
      it.rot = (Number(it.rot) + 90) % 360;
      markDirty(); renderFloorItems(); renderDock();
    }
    function flipSel() {
      var it = getSelItem(); if (!it) return;
      it.flip = !it.flip;
      markDirty(); renderFloorItems(); renderDock();
    }
    function reorderSel(dir) {
      var it = getSelItem(); if (!it) return;
      var order = st.floor.layout.slice().sort(cmpFloor);
      var i = order.indexOf(it), j = i + dir;
      if (j < 0 || j >= order.length) { toast(dir > 0 ? '이미 가장 앞에 있어요.' : '이미 가장 뒤에 있어요.', 'info', 2200); return; }
      var other = order[j];
      if (dir > 0) {
        if (other.z > it.z) { var t = it.z; it.z = other.z; other.z = t; }
        else if (other.z < 999) { it.z = other.z + 1; }
        else if (it.z > 0) { other.z = it.z - 1; }
        else { toast('이미 가장 앞에 있어요.', 'info', 2200); return; }
      } else {
        if (other.z < it.z) { var t2 = it.z; it.z = other.z; other.z = t2; }
        else if (other.z > 0) { it.z = other.z - 1; }
        else if (it.z < 999) { other.z = it.z + 1; }
        else { toast('이미 가장 뒤에 있어요.', 'info', 2200); return; }
      }
      markDirty(); renderFloorItems(); renderDock();
      toast(dir > 0 ? '한 겹 앞으로 보냈어요.' : '한 겹 뒤로 보냈어요.', 'info', 1600);
    }
    function removeSel() {
      var it = getSelItem(); if (!it) return;
      var idx = st.floor.layout.indexOf(it);
      if (idx >= 0) st.floor.layout.splice(idx, 1);
      var c = catByKey(it.item_key);
      st.selKey = null;
      markDirty(); renderFloorItems(); renderDock();
      if (st.modal && st.modal.type === 'bag') renderModal();
      toast("'" + (c ? c.label : it.item_key) + "'" + josaObj(c ? c.label : it.item_key) + ' 바닥에서 뺐어요.', 'info', 2600);
    }
    function doRevert() {
      if (!st.dirty) { toast('되돌릴 변경이 없어요 — 지금이 마지막 저장 상태예요.', 'info', 2400); return; }
      st.floor.layout = cloneList(st.floor.saved);
      st.selKey = null; st.dirty = false; st.floor.error = null; st.drag = null;
      renderFloorItems(); renderDock();
      if (st.modal && st.modal.type === 'bag') renderModal();
      toast('마지막 저장 상태로 되돌렸어요.', 'ok', 2600);
    }
    function doSave() {
      var A = getLayoutAdapter();
      if (!A || typeof A.saveLayout !== 'function') { toast('2층 배치 저장 도구를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.', 'err', 3600); return; }
      var meta = {}, src = st.floor.meta || {};
      for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) meta[k] = src[k];
      meta.unlockedKeys = st.unlockedKeys.slice();
      var res = null;
      try { res = A.saveLayout(studentIdOf(), cloneList(st.floor.layout), meta); }
      catch (e) { res = { ok: false, reason: 'exception', message: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' }; }
      if (res && res.ok) {
        var saved = Array.isArray(res.layout) ? res.layout : cloneList(st.floor.layout);
        st.floor.saved = cloneList(normalizeFloorList(saved));
        st.floor.layout = cloneList(st.floor.saved);
        st.floor.error = null; st.dirty = false; st.drag = null;
        renderFloorItems(); renderDock();
        if (st.modal && st.modal.type === 'bag') renderModal();
        toast('2층 바닥 배치를 저장했어요' + (res.provider === 'localStorage' ? ' — 이 기기에 저장됐어요.' : ' — 저장됐어요.'), 'ok', 3000);
      } else {
        var msg = (res && res.message) || '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
        if (!res || res.reason !== 'readonly_mode') st.floor.error = msg;
        st.dirty = true;
        renderDock();
        toast(msg, (res && res.reason === 'readonly_mode') ? 'lock' : 'err', 4200);
      }
    }

    /* ── 포인터: 끌어서 옮기기 (터치·마우스) ── */
    function onPointerDown(e) {
      if (!st.editing || st.modal) return;
      if (e.button != null && e.button !== 0) return;
      var el = e.target && e.target.closest ? e.target.closest('[data-dh2f="furn"]') : null;
      if (!el || !st.el.root.contains(el)) return;
      var key = el.getAttribute('data-item-key');
      var it = getItem(key); if (!it) return;
      selectItem(key);
      var box = st.el.root.querySelector('.dh2f-floor__items');
      if (!box) return;
      var rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      st.drag = {
        key: key, el: el, pointerId: e.pointerId, moved: false,
        startX: e.clientX, startY: e.clientY,
        itemX: it.x, itemY: it.y,
        rectW: rect.width, rectH: rect.height, dims: itemDims(it)
      };
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    }
    function onPointerMove(e) {
      var dr = st.drag;
      if (!dr || e.pointerId !== dr.pointerId) return;
      var dx = e.clientX - dr.startX, dy = e.clientY - dr.startY;
      if (!dr.moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      dr.moved = true;
      var it = getItem(dr.key); if (!it) return;
      var p = clampToDims(dr.dims, dr.itemX + dx / dr.rectW, dr.itemY + dy / dr.rectH);
      it.x = p.x; it.y = p.y;
      dr.el.classList.add('is-drag');
      dr.el.style.left = (it.x * 100).toFixed(3) + '%';
      dr.el.style.top = (it.y * 100).toFixed(3) + '%';
      dr.el.setAttribute('data-x', String(it.x));
      dr.el.setAttribute('data-y', String(it.y));
      if (e.cancelable) e.preventDefault();
    }
    function onPointerUp(e) {
      var dr = st.drag;
      if (!dr || (e.pointerId != null && e.pointerId !== dr.pointerId)) return;
      st.drag = null;
      try { dr.el.releasePointerCapture(dr.pointerId); } catch (err) {}
      dr.el.classList.remove('is-drag');
      if (!dr.moved) return;
      markDirty();
      renderFloorItems(); renderDock();
    }

    function findTrophy(id) {
      var arr = st.data.trophies;
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
      return null;
    }
    function findItem(zone, id) {
      var arr = zone === 'learn' ? st.data.learn : zone === 'adventure' ? st.data.adventure : st.data.our;
      for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
      return null;
    }

    function zoneCount(zone) {
      if (zone === 'learn') return st.data.learn.length;
      if (zone === 'adventure') return st.data.adventure.length;
      if (zone === 'our') return st.data.our.length;
      return st.data.trophies.length;
    }
    function totalCount() { return zoneCount('learn') + zoneCount('adventure') + zoneCount('our') + zoneCount('arcade'); }

    /* ── 벽면 유리 진열장(방 안 핫스팟) ── */
    function wallCells(zone) {
      var out = [];
      if (zone === 'arcade') {
        st.data.trophies.slice(0, 4).forEach(function (t, i) { out.push({ trophy: t, isNew: i === 0 }); });
      } else {
        var arr = zone === 'learn' ? st.data.learn : zone === 'adventure' ? st.data.adventure : st.data.our;
        arr.slice(0, 4).forEach(function (it, i) { out.push({ item: it, isNew: i === 0 }); });
      }
      return out;
    }

    function wallFigure(zone, cell) {
      if (cell.trophy) return trophyFigure(cell.trophy, 0.6, st.base);
      var it = cell.item;
      var cls = 'dh2f-fig' + (it.kind === 'stamp' ? ' dh2f-fig--stamp' : '') + (it.imgKind === 'souv' ? ' dh2f-fig--souv' : '') + (it.imgKind === 'px' || it.px ? ' dh2f-px' : '');
      return '<img class="' + cls + '" src="' + esc(st.base + it.img) + '" alt="" draggable="false" loading="lazy">';
    }

    function cabinetHtml(z) {
      var c = zoneCount(z.id);
      var cells = wallCells(z.id);
      var cellHtml = '';
      for (var i = 0; i < 4; i++) {
        var cell = cells[i];
        if (cell) {
          cellHtml += '<span class="dh2f-cab__cell">' +
            '<span class="dh2f-cab__spot" aria-hidden="true"></span>' +
            '<span class="dh2f-cab__figwrap">' + wallFigure(z.id, cell) + '</span>' +
            (cell.isNew ? '<span class="dh2f-cab__new" aria-hidden="true">NEW</span>' : '') +
            '<span class="dh2f-cab__sheen" aria-hidden="true"></span>' +
            '</span>';
        } else {
          cellHtml += '<span class="dh2f-cab__cell dh2f-cab__cell--empty">' +
            '<span class="dh2f-cab__spot" aria-hidden="true"></span>' +
            '<span class="dh2f-cab__plus" aria-hidden="true">+</span>' +
            '<span class="dh2f-cab__sheen" aria-hidden="true"></span>' +
            '</span>';
        }
      }
      return '<button type="button" class="dh2f-cab dh2f-cab--' + z.id + '" data-dh2f="zone" data-zone="' + z.id + '" aria-haspopup="dialog" aria-label="' + esc(z.name) + ' 진열장 ' + c + '점 — 열어 보기">' +
        '<span class="dh2f-cab__plate">' +
        '<img class="dh2f-cab__ic' + (z.iconPx ? ' dh2f-px' : '') + '" src="' + esc(st.base + z.icon) + '" alt="" draggable="false">' +
        '<span class="dh2f-cab__name">' + esc(z.name) + '</span>' +
        '<span class="dh2f-cab__count" data-empty="' + (c === 0 ? 'true' : 'false') + '">' + c + '</span>' +
        '</span>' +
        '<span class="dh2f-cab__glass">' +
        '<span class="dh2f-cab__grid">' + cellHtml + '</span>' +
        '<span class="dh2f-cab__shine" aria-hidden="true"></span>' +
        '</span>' +
        '</button>';
    }

    function pickHtml() {
      var t = st.data.trophies[0] || null;
      var label = t
        ? ('오늘의 1픽 — ' + (GAME_META[t.game_id] ? GAME_META[t.game_id].ko : '') + ' ' + t.serial + ' ' + t.display_name)
        : '오늘의 1픽 — 아직 비어 있어요';
      return '<button type="button" class="dh2f-pick" data-dh2f="pick" aria-haspopup="dialog" aria-label="' + esc(label) + '">' +
        '<span class="dh2f-pick__frame" aria-hidden="true">' +
        (t ? trophyFigure(t, 0.56, st.base) : '<span class="dh2f-pick__none" aria-hidden="true">+</span>') +
        '</span>' +
        '<span class="dh2f-pick__cap" aria-hidden="true">오늘의 1픽</span>' +
        '</button>';
    }

    function musicPanelHtml() {
      return '<div class="dh2f-musicpanel" hidden>' +
        '<span class="dh2f-musicpanel__k" aria-hidden="true">♪</span>' +
        '<span class="dh2f-musicpanel__name">' + esc(TRACKS[music.track].name) + '</span>' +
        '<button type="button" class="dh2f-musicpanel__next" data-dh2f="nexttrack" aria-label="다음 곡 듣기">다음 곡</button>' +
        '</div>';
    }

    function renderHall() {
      if (!st.el) return;
      var total = totalCount();
      var isEmpty = total === 0;
      var title = st.opts.label || '2층 진열실';
      var editing = !!st.editing;
      var placedN = st.floor.layout.length;

      var note = isEmpty
        ? '증표는 배움·모험·우리 활동을 마치면 하나씩 늘어나요. 벽면의 빈 진열장이 첫 증표를 기다리고 있어요.'
        : '벽면 유리 진열장을 누르면 안을 들여다볼 수 있어요. 바닥은 1층 가구를 올려 꾸밀 수 있는 자리예요.';

      var prevMain = st.el.root.querySelector('.dh2f-main');
      var prevScroll = prevMain ? prevMain.scrollTop : 0;
      var ae = document.activeElement;
      var focusAct = (ae && ae.getAttribute && st.el.root.contains(ae)) ? ae.getAttribute('data-dh2f') : null;
      var focusKey = (ae && ae.getAttribute) ? ae.getAttribute('data-item-key') : null;

      st.el.root.classList.toggle('dh2f-root--edit', editing);
      st.el.root.innerHTML =
        '<header class="dh2f-bar">' +
        '<button type="button" class="dh2f-back" data-dh2f="back" aria-label="1층 아바타룸으로 돌아가기">' + ICON.back + '<span>1층</span></button>' +
        '<div class="dh2f-titles"><h1>' + esc(title) + '</h1><span class="dh2f-sub">1층 위, 우리가 모은 증표를 진열한 곳</span></div>' +
        '<span class="dh2f-tally" aria-label="모은 증표 ' + total + '점"><img class="dh2f-px" src="' + esc(st.base + 'assets/icons/ic_zone_arcade.png') + '" alt="">모은 증표 <b>' + total + '</b></span>' +
        '</header>' +
        '<main class="dh2f-main" tabindex="-1">' +
        '<div class="dh2f-roomwrap">' +
        '<div class="dh2f-room' + (isEmpty ? ' dh2f-room--empty' : '') + (editing ? ' dh2f-room--edit' : '') + '" role="group" aria-label="2층 진열실 방">' +
        '<div class="dh2f-room__bg dh2f-room__bg--m" aria-hidden="true"></div>' +
        '<div class="dh2f-room__bg dh2f-room__bg--pc" aria-hidden="true"></div>' +
        '<div class="dh2f-floor' + (editing ? ' dh2f-floor--edit' : '') + '" data-dh2f="floor" role="group" aria-label="2층 바닥 가구 배치' + (editing ? ' — 빈 곳을 누르면 선택이 풀려요' : '') + '">' +
          '<div class="dh2f-floor__grid" aria-hidden="true"></div>' +
          '<div class="dh2f-floor__items">' + floorItemsHtml() + '</div>' +
          (editing ? '<div class="dh2f-floor__empty"' + (placedN ? ' hidden' : '') + ' aria-hidden="true"><b>바닥이 비어 있어요</b><span>[가구 가방]에서 가구를 골라 놓아 보세요</span></div>' : '') +
        '</div>' +
        ZONES.map(cabinetHtml).join('') +
        '<div class="dh2f-avwrap">' +
        '<span class="dh2f-avshadow" aria-hidden="true"></span>' +
        '<img class="dh2f-av dh2f-px" src="' + esc(st.base + 'assets/room/av_me_live.png') + '" alt="2층 방에 올라온 내 아바타" draggable="false">' +
        '</div>' +
        pickHtml() +
        '<button type="button" class="dh2f-stair" data-dh2f="back" aria-label="1층 아바타룸으로 내려가기">' + ICON.back + '<span class="dh2f-stair__label">1층 계단</span></button>' +
        '<button type="button" class="dh2f-music" data-dh2f="music" aria-pressed="' + (music.on ? 'true' : 'false') + '" aria-label="미니 오르골 켜기·끄기"><span class="dh2f-music__ic" aria-hidden="true">♪</span><span class="dh2f-music__on" aria-hidden="true">ON</span></button>' +
        musicPanelHtml() +
        (editing ? '' : editBtnHtml(placedN)) +
        '</div>' +
        '<p class="dh2f-note">' + esc(note) + '</p>' +
        '</div>' +
        '</main>' +
        dockInnerHtml() +
        '<div class="dh2f-toast" role="status" aria-live="polite" hidden></div>' +
        '<div class="dh2f-modal" hidden></div>';

      st.el.main = st.el.root.querySelector('.dh2f-main');
      st.el.modal = st.el.root.querySelector('.dh2f-modal');
      st.el.dock = st.el.root.querySelector('.dh2f-dock');
      st.el.toast = st.el.root.querySelector('.dh2f-toast');
      if (st.el.main) st.el.main.scrollTop = prevScroll;
      renderToast();
      renderMusicUi();
      if (st.modal) renderModal();
      if (focusAct) {
        var cands = st.el.root.querySelectorAll('[data-dh2f]');
        for (var i = 0; i < cands.length; i++) {
          if (cands[i].getAttribute('data-dh2f') === focusAct && (!focusKey || cands[i].getAttribute('data-item-key') === focusKey)) {
            try { cands[i].focus({ preventScroll: true }); } catch (e) { cands[i].focus(); }
            break;
          }
        }
      }
    }

    /* ── 모달 ── */
    function zoneShell(Z, sub, bodyHtml, extraClass) {
      return '<div class="dh2f-modal__backdrop" data-dh2f="close"></div>' +
        '<section class="dh2f-sheet' + (extraClass ? ' ' + extraClass : '') + '" role="dialog" aria-modal="true" aria-labelledby="dh2f-sheet-title">' +
        '<span class="dh2f-sheet__grab" aria-hidden="true"></span>' +
        '<header class="dh2f-sheet__head">' +
        '<img class="dh2f-sheet__ic' + (Z.iconPx ? ' dh2f-px' : '') + '" src="' + esc(st.base + Z.icon) + '" alt="">' +
        '<div class="dh2f-sheet__titles"><h2 class="dh2f-sheet__title" id="dh2f-sheet-title">' + esc(Z.name) + '</h2>' +
        '<div class="dh2f-sheet__sub">' + esc(sub) + '</div></div>' +
        '<button type="button" class="dh2f-sheet__x" data-dh2f="close" aria-label="닫기">' + ICON.close + '</button>' +
        '</header>' +
        '<div class="dh2f-sheet__body">' + bodyHtml + '</div>' +
        '<footer class="dh2f-sheet__foot"><button type="button" class="dh2f-btn dh2f-btn--gold" data-dh2f="close">닫기</button></footer>' +
        '</section>';
    }

    function emptyBlock(Z) {
      return '<div class="dh2f-empty">' +
        '<span class="dh2f-empty__ic"><img class="dh2f-px" src="' + esc(st.base + 'assets/icons/ic_zone_arcade.png') + '" alt=""></span>' +
        '<strong class="dh2f-empty__strong">' + esc(Z.emptyStrong) + '</strong>' +
        '<p class="dh2f-empty__p">' + esc(Z.emptySheet) + '</p></div>';
    }

    function cellImgCls(it) {
      var isStamp = it.kind === 'stamp';
      return 'dh2f-cel__img' + (it.imgKind === 'souv' ? ' dh2f-cel__img--souv' : '') +
        (isStamp || it.imgKind === 'px' || it.px ? ' dh2f-px' : '') + (isStamp ? ' dh2f-cel__img--stamp' : '');
    }

    function itemCellHtml(zone, it, idx) {
      var isStamp = it.kind === 'stamp';
      var style = isStamp ? ' style="height:55px;width:55px"' : '';
      return '<button type="button" class="dh2f-cel dh2f-cel--item" data-dh2f="item" data-id="' + esc(it.id) + '" aria-label="' + esc(it.name) + ' — 상세 보기">' +
        '<span class="dh2f-cel__spot" aria-hidden="true"></span>' +
        '<span class="dh2f-cel__fig"><img class="' + cellImgCls(it) + '" src="' + esc(st.base + it.img) + '" alt="" draggable="false"' + style + ' loading="lazy"></span>' +
        (idx === 0 ? '<span class="dh2f-cel__new" aria-hidden="true">NEW</span>' : '') +
        '<span class="dh2f-cel__sheen" aria-hidden="true"></span>' +
        '<span class="dh2f-cel__tag"><span class="dh2f-cel__name">' + esc(it.name) + '</span>' +
        '<span class="dh2f-cel__meta">' + esc(itemKicker(zone, it)) + ' · ' + esc(fmtDate(it.date) || '—') + '</span></span>' +
        '</button>';
    }

    function emptyCellHtml() {
      return '<div class="dh2f-cel dh2f-cel--empty" role="listitem" aria-label="아직 비어 있어요">' +
        '<span class="dh2f-cel__spot" aria-hidden="true"></span>' +
        '<span class="dh2f-cel__fig"><span class="dh2f-cel__ghost" aria-hidden="true">+</span></span>' +
        '<span class="dh2f-cel__emptyTxt">아직 비어 있어요</span>' +
        '</div>';
    }

    /* 유리 진열장 격자 — 빈 칸은 점선 실루엣 + `아직 비어 있어요`.
       4칸 배수로 맞춰 2열(모바일)·4열(PC) 모두 줄이 어긋나지 않는다. */
    function cabinetGridHtml(zone, arr) {
      var n = arr.length;
      var total = n === 0 ? 4 : Math.max(8, Math.ceil(n / 4) * 4);
      var cells = '';
      for (var i = 0; i < n; i++) cells += itemCellHtml(zone, arr[i], i);
      for (var k = n; k < total; k++) cells += emptyCellHtml();
      return '<div class="dh2f-cabgrid" role="list" aria-label="' + esc(ZONE_MAP[zone].name) + ' 유리 진열장">' + cells + '</div>';
    }

    function slotsHtml() {
      var slots = st.data.slots || [];
      return '<div class="dh2f-cabgrid dh2f-cabgrid--slots" role="list">' + GAME_ORDER.map(function (g, i) {
        var t = slots[i] || null;
        var gname = GAME_META[g].ko;
        var gshort = GAME_META[g].short;
        if (!t) {
          return '<div class="dh2f-cel dh2f-slot dh2f-slot--empty dh2f-cel--empty" role="listitem" aria-label="' + esc(gname) + ' 트로피 자리 — 주인 없음">' +
            '<span class="dh2f-cel__spot" aria-hidden="true"></span>' +
            '<span class="dh2f-cel__fig"><img class="dh2f-slot__spr dh2f-px" src="' + esc(st.base + 'assets/trophies/sil_' + g + '.png') + '" alt="" draggable="false"></span>' +
            '<span class="dh2f-cel__tag dh2f-slot__tag"><span class="dh2f-cel__name dh2f-slot__game">' + esc(gshort) + '</span>' +
            '<span class="dh2f-cel__meta dh2f-slot__none">주인 없음</span></span>' +
            '</div>';
        }
        return '<button type="button" class="dh2f-cel dh2f-slot dh2f-cel--item" role="listitem" data-dh2f="trophy" data-id="' + esc(t.id) + '" aria-label="' + esc(gname) + ' 트로피 ' + esc(t.serial) + ' — 상세 보기">' +
          '<span class="dh2f-cel__spot" aria-hidden="true"></span>' +
          '<span class="dh2f-slot__rare" aria-hidden="true">' + rarityChip(t.rarity) + '</span>' +
          '<span class="dh2f-cel__fig">' + trophyFigure(t, 0.95, st.base) + '</span>' +
          '<span class="dh2f-cel__sheen" aria-hidden="true"></span>' +
          '<span class="dh2f-cel__tag dh2f-slot__tag"><span class="dh2f-cel__name dh2f-slot__game">' + esc(gshort) + '</span>' +
          '<span class="dh2f-cel__meta dh2f-slot__serial">' + esc(t.serial) + '</span></span>' +
          '</button>';
      }).join('') + '</div>';
    }

    function arcadeListHtml() {
      var Z = ZONE_MAP.arcade;
      if (!st.data.trophies.length) {
        return '<p class="dh2f-lead">' + esc(Z.lead) + '</p>' +
          '<div class="dh2f-sect">게임별 최신 트로피 <small>한 게임에 한 자리 · 1/1 한정판</small></div>' +
          slotsHtml() +
          '<div class="dh2f-sect">모든 트로피 <small>아직 0점</small></div>' +
          emptyBlock(Z);
      }
      var rows = st.data.trophies.map(function (t) {
        return '<button type="button" class="dh2f-row" data-dh2f="trophy" data-id="' + esc(t.id) + '">' +
          '<span class="dh2f-row__thumb"><img class="dh2f-px" src="' + esc(st.base + 'assets/trophies/tro_' + t.game_id + '_' + t.material + '.png') + '" alt="" draggable="false" loading="lazy"></span>' +
          '<span class="dh2f-row__main"><span class="dh2f-row__name">' + esc(GAME_META[t.game_id].ko) + ' · ' + esc(t.display_name) + '</span>' +
          '<span class="dh2f-row__meta">' + esc(fmtDate(t.won_on)) + (t.room_title ? ' · ' + esc(t.room_title) : '') + (t.unit_label ? ' · ' + esc(t.unit_label) : '') + '</span></span>' +
          '<span class="dh2f-row__side">' + rarityChip(t.rarity) + '<span class="dh2f-row__serial">' + esc(t.serial) + '</span></span>' +
          '</button>';
      }).join('');
      return '<p class="dh2f-lead">' + esc(Z.lead) + '</p>' +
        '<div class="dh2f-sect">게임별 최신 트로피 <small>한 게임에 한 자리 · 1/1 한정판</small></div>' +
        slotsHtml() +
        '<div class="dh2f-sect">모든 트로피 <small>총 ' + st.data.trophies.length + '점 · 최신순</small></div>' +
        '<div class="dh2f-rows">' + rows + '</div>';
    }

    function zoneListHtml(zone) {
      var Z = ZONE_MAP[zone];
      if (zone === 'arcade') return arcadeListHtml();
      var arr = zone === 'learn' ? st.data.learn : zone === 'adventure' ? st.data.adventure : st.data.our;
      if (!arr.length) return '<p class="dh2f-lead">' + esc(Z.lead) + '</p>' + cabinetGridHtml(zone, arr) + emptyBlock(Z);
      return '<p class="dh2f-lead">' + esc(Z.lead) + '</p>' + cabinetGridHtml(zone, arr);
    }

    function trophyDetailHtml(t) {
      var np = t.nameplate;
      var meta = GAME_META[t.game_id];
      var cells = [
        ['게임', meta.ko], ['등급', RARITY_KO[t.rarity] || t.rarity],
        ['재질', MATERIAL_KO[t.material] || t.material], ['보석', GEM_KO[t.gem] || '없음'],
        ['리본', RIBBON_KO[t.ribbon] || '없음'], ['오라', AURA_KO[t.aura] || '없음'],
        ['점수', t.score != null ? String(t.score) : '—'], ['방', t.room_title || '—'],
        ['단원', t.unit_label || '—'], ['우승일', fmtDate(t.won_on) || '—'], ['시리얼', t.serial]
      ];
      return '<div class="dh2f-detail">' +
        '<button type="button" class="dh2f-backlink" data-dh2f="list">' + ICON.back.replace('<svg', '<svg width="14" height="14"') + '트로피 목록</button>' +
        '<div class="dh2f-detail__grid">' +
        '<div class="dh2f-stage">' +
        '<span class="dh2f-stage__badge">' + rarityChip(t.rarity) + '</span>' +
        trophyFigure(t, 4, st.base) +
        '<div class="dh2f-plate" aria-label="금 명판 각인 ' + esc(np.line1) + ' ' + esc(np.line2) + ' ' + esc(np.line3) + '">' +
        '<div class="dh2f-plate__1">' + esc(np.line1) + '</div>' +
        '<div class="dh2f-plate__2">' + esc(np.line2) + '</div>' +
        '<div class="dh2f-plate__3">' + esc(np.line3) + '</div>' +
        '</div></div>' +
        '<div class="dh2f-detail__side">' +
        '<div class="dh2f-info">' + cells.map(function (c) {
          return '<div class="dh2f-info__cell"><span class="dh2f-info__k">' + esc(c[0]) + '</span><span class="dh2f-info__v">' + esc(c[1]) + '</span></div>';
        }).join('') + '</div>' +
        '<p class="dh2f-detail__note">' + esc(meta.ko) + ' 실시간 방 1등에게만 주는 1/1 한정 트로피예요. 한 게임에 한 번, 다음 우승자가 나오기 전까지 이 진열대의 주인이에요.</p>' +
        '</div></div></div>';
    }

    function itemDetailHtml(zone, it) {
      var Z = ZONE_MAP[zone];
      var isStamp = it.kind === 'stamp';
      var imgCls = 'dh2f-stage__img' + (it.imgKind === 'souv' ? ' dh2f-stage__img--souv' : '') + (isStamp ? ' dh2f-stage__img--px dh2f-px' : '') + (it.imgKind === 'px' && !isStamp ? ' dh2f-stage__img--tall' : '');
      var style = isStamp ? ' style="height:121px;width:121px"' : '';
      var info = itemInfo(zone, it);
      return '<div class="dh2f-detail">' +
        '<button type="button" class="dh2f-backlink" data-dh2f="list">' + ICON.back.replace('<svg', '<svg width="14" height="14"') + esc(Z.name) + ' 목록</button>' +
        '<div class="dh2f-detail__grid">' +
        '<div class="dh2f-stage">' +
        '<img class="' + imgCls + '" src="' + esc(st.base + it.img) + '" alt="" draggable="false"' + style + '>' +
        '<span class="dh2f-stage__kicker">' + esc(itemKicker(zone, it)) + '</span>' +
        '<div class="dh2f-stage__name">' + esc(it.name) + '</div>' +
        (it.subtitle ? '<div class="dh2f-stage__sub">' + esc(it.subtitle) + '</div>' : '') +
        '</div>' +
        '<div class="dh2f-detail__side">' +
        '<div class="dh2f-info">' + info.map(function (c) {
          return '<div class="dh2f-info__cell"><span class="dh2f-info__k">' + esc(c[0]) + '</span><span class="dh2f-info__v">' + esc(c[1]) + '</span></div>';
        }).join('') + '</div>' +
        (it.caption ? '<p class="dh2f-detail__note">' + esc(it.caption) + '</p>' : '') +
        '</div></div></div>';
    }

    function swapModalHtml(html) {
      var mod = st.el.modal;
      var prevBody = mod.querySelector('.dh2f-sheet__body');
      var prevScroll = prevBody ? prevBody.scrollTop : 0;
      var wasOpen = !mod.hidden;
      var ae = document.activeElement;
      var hadIn = !!(wasOpen && ae && mod.contains(ae));
      var fk = (ae && ae.getAttribute) ? ae.getAttribute('data-cat-key') : null;
      mod.innerHTML = html;
      mod.hidden = false;
      st.el.root.classList.add('dh2f-root--modal');
      var b = mod.querySelector('.dh2f-sheet__body');
      if (b) b.scrollTop = hadIn ? prevScroll : 0;
      if (fk) {
        var cells = mod.querySelectorAll('[data-cat-key]');
        for (var i = 0; i < cells.length; i++) if (cells[i].getAttribute('data-cat-key') === fk) {
          try { cells[i].focus({ preventScroll: true }); } catch (e) { cells[i].focus(); }
          return;
        }
      }
      if (!hadIn) {
        var f = mod.querySelector('.dh2f-sheet__x');
        if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
      }
    }

    function renderBagModal() {
      var A = getLayoutAdapter();
      var deco = (A && A.SETS && A.SETS.room_deco) || {};
      var minG = deco.min_gateways || 5;
      var cat = st.catalog || [];
      var un = [], lk = [];
      for (var i = 0; i < cat.length; i++) (cat[i].unlocked ? un : lk).push(cat[i]);
      var n = st.floor.layout.length, maxN = maxItems();
      var sub = '총 ' + cat.length + '종 · 해금 ' + un.length + ' · 잠금 ' + lk.length + ' · 바닥 ' + n + '/' + maxN;
      var lead = '1층에서 쓰는 가구를 2층 바닥에도 놓을 수 있어요. 해금된 가구를 고르면 바닥 가운데 빈 자리에 놓여요. 같은 가구는 한 번만 놓을 수 있어요.';
      var body = '<p class="dh2f-lead">' + esc(lead) + '</p>';
      body += '<div class="dh2f-sect">기본 소품 <small>내 방 기본 소품 · ' + un.length + '종 · 바로 놓을 수 있어요</small></div>';
      body += '<div class="dh2f-bagrid" role="list">' + un.map(bagCellHtml).join('') + '</div>';
      body += '<div class="dh2f-sect">꾸미기 가구 <small>' + esc(deco.label || '내 방 꾸미기 — 가구·소품') + ' · ' + lk.length + '종 · 관문 ' + minG + '개를 통과하면 열려요</small></div>';
      body += '<div class="dh2f-bagrid" role="list">' + lk.map(bagCellHtml).join('') + '</div>';
      var sheet = '<div class="dh2f-modal__backdrop" data-dh2f="close"></div>' +
        '<section class="dh2f-sheet dh2f-sheet--bag" role="dialog" aria-modal="true" aria-labelledby="dh2f-sheet-title">' +
        '<span class="dh2f-sheet__grab" aria-hidden="true"></span>' +
        '<header class="dh2f-sheet__head">' +
        '<span class="dh2f-bagicon" aria-hidden="true">' + ICON.bag + '</span>' +
        '<div class="dh2f-sheet__titles"><h2 class="dh2f-sheet__title" id="dh2f-sheet-title">가구 가방</h2>' +
        '<div class="dh2f-sheet__sub">' + esc(sub) + '</div></div>' +
        '<button type="button" class="dh2f-sheet__x" data-dh2f="close" aria-label="닫기">' + ICON.close + '</button>' +
        '</header>' +
        '<div class="dh2f-sheet__body">' + body + '</div>' +
        '<footer class="dh2f-sheet__foot"><button type="button" class="dh2f-btn dh2f-btn--gold" data-dh2f="close">닫기</button></footer>' +
        '</section>';
      swapModalHtml(sheet);
    }

    function renderModal() {
      if (!st.el || !st.el.modal) return;
      var m = st.modal;
      if (!m) {
        st.el.modal.hidden = true;
        st.el.modal.innerHTML = '';
        st.el.root.classList.remove('dh2f-root--modal');
        return;
      }
      if (m.type === 'bag') { renderBagModal(); return; }
      var Z = ZONE_MAP[m.zone];
      var count = zoneCount(m.zone);
      var body, sub;
      if (m.view === 'detail') {
        if (m.zone === 'arcade') {
          var t = findTrophy(m.id);
          if (!t) { m.view = 'list'; m.id = null; renderModal(); return; }
          sub = '1/1 한정판 우승 트로피 · ' + t.serial;
          body = trophyDetailHtml(t);
        } else {
          var it = findItem(m.zone, m.id);
          if (!it) { m.view = 'list'; m.id = null; renderModal(); return; }
          sub = itemKicker(m.zone, it) + ' · ' + (fmtDate(it.date) || '');
          body = itemDetailHtml(m.zone, it);
        }
      } else {
        sub = m.zone === 'arcade'
          ? '1/1 한정 우승 트로피 · 총 ' + count + '점'
          : Z.desc + ' · ' + count + '점';
        body = zoneListHtml(m.zone);
      }
      swapModalHtml(zoneShell(Z, sub, body, m.view === 'detail' ? 'dh2f-sheet--detail' : ''));
    }

    function openZone(zoneId) {
      if (!ZONE_MAP[zoneId]) return;
      if (!st.modal) st.lastFocus = document.activeElement;
      st.modal = { zone: zoneId, view: 'list', id: null };
      renderModal();
      if (typeof st.opts.onZone === 'function') { try { st.opts.onZone(zoneId); } catch (e) {} }
    }

    function closeModal() {
      if (!st.modal) return;
      var zone = st.modal.zone || null;
      st.modal = null;
      renderModal();
      if (st.lastFocus && st.lastFocus.focus) { try { st.lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      st.lastFocus = null;
      if (zone && typeof st.opts.onClose === 'function') { try { st.opts.onClose(zone); } catch (e) {} }
    }

    /* ── 오르골 UI ── */
    function renderMusicUi() {
      if (!st.el) return;
      var btn = st.el.root.querySelector('.dh2f-music');
      if (btn) {
        btn.setAttribute('aria-pressed', music.on ? 'true' : 'false');
        btn.classList.toggle('dh2f-music--on', music.on);
      }
      var panel = st.el.root.querySelector('.dh2f-musicpanel');
      if (panel) {
        panel.hidden = !music.on;
        var nm = panel.querySelector('.dh2f-musicpanel__name');
        if (nm) nm.textContent = TRACKS[music.track].name;
      }
    }
    function toggleMusic() {
      if (music.on) musicStop(); else musicStart();
      renderMusicUi();
    }
    function nextTrack() {
      music.track = (music.track + 1) % TRACKS.length;
      music.idx = 0;
      if (music.on && music.ctx) music.next = music.ctx.currentTime + 0.08;
      renderMusicUi();
    }

    function show() {
      if (!st.el) return;
      st.el.root.hidden = false;
    }
    function hide() {
      if (!st.el) return;
      closeModal();
      if (st.toastTimer) { clearTimeout(st.toastTimer); st.toastTimer = null; }
      if (st.toast) { st.toast = null; renderToast(); }
      if (st.editing) {
        st.editing = false; st.selKey = null; st.floor.error = null; st.drag = null;
        renderHall();
      }
      if (music.on) musicStop();
      renderMusicUi();
      st.el.root.hidden = true;
    }

    /* ── 수명주기 ── */
    function mount(container, options) {
      if (st.mounted) destroy();
      var c = typeof container === 'string' ? document.querySelector(container) : container;
      if (!c) throw new Error('DISPLAY_HALL_2F.mount: container 를 찾을 수 없습니다.');
      options = options || {};
      st.opts = options;
      st.container = c;
      st.base = options.assetsBase || resolveBase();

      var root = document.createElement('div');
      root.className = 'dh2f-root';
      root.setAttribute('data-dh2f-root', '');
      root.setAttribute('data-viewer-role', (options.data && options.data.meta && options.data.meta.viewerRole) || 'student');
      var cs = global.getComputedStyle ? global.getComputedStyle(c) : null;
      st._fixedPos = false;
      if (cs && cs.position === 'static') { c.style.position = 'relative'; st._fixedPos = true; }
      c.appendChild(root);
      st.el = { root: root, main: null, modal: null, dock: null, toast: null };
      st.data = normalizePayload(options.data || {});
      st.modal = null;
      st.editing = false; st.selKey = null; st.dirty = false; st.drag = null;
      st.floor.layout = []; st.floor.saved = []; st.floor.error = null;
      adoptFloor(options.data || {});
      st.mounted = true;

      root.addEventListener('click', onClick);
      root.addEventListener('pointerdown', onPointerDown);
      root.addEventListener('pointermove', onPointerMove);
      root.addEventListener('pointerup', onPointerUp);
      root.addEventListener('pointercancel', onPointerUp);
      document.addEventListener('keydown', onKey);
      renderHall();
      if (options.hidden) root.hidden = true;
      return instance;
    }

    function destroy() {
      if (!st.mounted) return;
      if (music.on) musicStop();
      if (st.toastTimer) { clearTimeout(st.toastTimer); st.toastTimer = null; }
      st.toast = null;
      document.removeEventListener('keydown', onKey);
      if (st.el && st.el.root) {
        st.el.root.removeEventListener('click', onClick);
        st.el.root.removeEventListener('pointerdown', onPointerDown);
        st.el.root.removeEventListener('pointermove', onPointerMove);
        st.el.root.removeEventListener('pointerup', onPointerUp);
        st.el.root.removeEventListener('pointercancel', onPointerUp);
        if (st.el.root.parentNode) st.el.root.parentNode.removeChild(st.el.root);
      }
      if (st._fixedPos && st.container) { st.container.style.position = ''; st._fixedPos = false; }
      st.el = null; st.mounted = false; st.modal = null; st.container = null;
      st.editing = false; st.selKey = null; st.dirty = false; st.drag = null;
      st.data = normalizePayload({});
    }

    function setData(payload) {
      st.data = normalizePayload(payload || {});
      adoptFloor(payload || {});
      if (st.el) {
        if (st.modal) {
          // 열려 있던 구역이 데이터에서 사라지면 목록으로 강등
          if (st.modal.type !== 'bag' && st.modal.view === 'detail' && st.modal.zone === 'arcade' && !findTrophy(st.modal.id)) { st.modal.view = 'list'; st.modal.id = null; }
          if (st.modal.type !== 'bag' && st.modal.view === 'detail' && st.modal.zone !== 'arcade' && !findItem(st.modal.zone, st.modal.id)) { st.modal.view = 'list'; st.modal.id = null; }
        }
        renderHall();
      }
      return instance;
    }

    function open(zoneId) {
      show();
      if (zoneId) openZone(zoneId);
      return instance;
    }
    function close() { closeModal(); return instance; }

    var instance = {
      version: VERSION,
      mount: mount,
      open: open,
      close: close,
      setData: setData,
      destroy: destroy,
      openZone: openZone,
      show: show,
      hide: hide,
      isOpen: function () { return !!(st.el && !st.el.root.hidden); },
      getState: function () {
        return { mounted: st.mounted, modal: st.modal ? { zone: st.modal.zone, view: st.modal.view, id: st.modal.id, type: st.modal.type || 'zone' } : null, total: st.mounted ? totalCount() : 0,
          editing: !!st.editing, selected: st.selKey || null, floorCount: st.floor.layout.length, dirty: !!st.dirty, canSave: !!st.floor.canSave };
      },
      getData: function () { return st.data; },
    };
    return instance;
  }

  /* 모듈 폴더 기준 경로(assets/…) 추정 */
  var scriptBase = null;
  function resolveBase() {
    if (scriptBase !== null) return scriptBase;
    var s = document.currentScript;
    if (!s || !s.src) {
      var list = document.getElementsByTagName('script');
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i].src && /display_hall_2f\.js/.test(list[i].src)) { s = list[i]; break; }
      }
    }
    if (s && s.src) scriptBase = s.src.replace(/[^\/]+$/, '');
    else scriptBase = '';
    return scriptBase;
  }

  var singleton = createInstance();

  var api = {
    version: VERSION,
    schemaVersion: SCHEMA_VERSION,
    zones: ZONES.map(function (z) { return { id: z.id, name: z.name }; }),
    games: GAME_ORDER.slice(),
    mount: function (container, options) { return singleton.mount(container, options); },
    open: function (zoneId) { return singleton.open(zoneId); },
    close: function () { return singleton.close(); },
    setData: function (payload) { return singleton.setData(payload); },
    destroy: function () { return singleton.destroy(); },
    openZone: function (zoneId) { return singleton.openZone(zoneId); },
    hide: function () { return singleton.hide(); },
    isOpen: function () { return singleton.isOpen(); },
    getState: function () { return singleton.getState(); },
    getData: function () { return singleton.getData(); },
    create: createInstance   // 멀티 인스턴스가 필요할 때
  };

  global.DISPLAY_HALL_2F = api;
})(typeof window !== 'undefined' ? window : this);
