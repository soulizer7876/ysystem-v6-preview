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

  var ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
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
      viewerRole: arcade && arcade.viewer_role ? arcade.viewer_role : (payload.meta && payload.meta.viewerRole) || 'student'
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
  function createInstance() {
    var st = {
      el: null, container: null, base: 'assets/', opts: {},
      data: normalizePayload({}),
      modal: null,            // { zone, view:'list'|'detail', id }
      lastFocus: null,
      mounted: false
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
      }
    }

    function onKey(e) {
      if (!st.el) return;
      if (e.key === 'Escape' && st.modal) { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab' && st.modal) {
        var sheet = st.el.root.querySelector('.dh2f-sheet');
        if (!sheet) return;
        var f = sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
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

      var note = isEmpty
        ? '증표는 배움·모험·우리 활동을 마치면 하나씩 늘어나요. 벽면의 빈 진열장이 첫 증표를 기다리고 있어요.'
        : '벽면 유리 진열장을 누르면 안을 들여다볼 수 있어요. 바닥은 1층 가구를 올려 꾸밀 수 있는 자리예요.';

      st.el.root.innerHTML =
        '<header class="dh2f-bar">' +
        '<button type="button" class="dh2f-back" data-dh2f="back" aria-label="1층 아바타룸으로 돌아가기">' + ICON.back + '<span>1층</span></button>' +
        '<div class="dh2f-titles"><h1>' + esc(title) + '</h1><span class="dh2f-sub">1층 위, 우리가 모은 증표를 진열한 곳</span></div>' +
        '<span class="dh2f-tally" aria-label="모은 증표 ' + total + '점"><img class="dh2f-px" src="' + esc(st.base + 'assets/icons/ic_zone_arcade.png') + '" alt="">모은 증표 <b>' + total + '</b></span>' +
        '</header>' +
        '<main class="dh2f-main" tabindex="-1">' +
        '<div class="dh2f-roomwrap">' +
        '<div class="dh2f-room' + (isEmpty ? ' dh2f-room--empty' : '') + '" role="group" aria-label="2층 진열실 방">' +
        '<div class="dh2f-room__bg dh2f-room__bg--m" aria-hidden="true"></div>' +
        '<div class="dh2f-room__bg dh2f-room__bg--pc" aria-hidden="true"></div>' +
        ZONES.map(cabinetHtml).join('') +
        '<div class="dh2f-avwrap">' +
        '<span class="dh2f-avshadow" aria-hidden="true"></span>' +
        '<img class="dh2f-av dh2f-px" src="' + esc(st.base + 'assets/room/av_me_live.png') + '" alt="2층 방에 올라온 내 아바타" draggable="false">' +
        '</div>' +
        pickHtml() +
        '<button type="button" class="dh2f-stair" data-dh2f="back" aria-label="1층 아바타룸으로 내려가기">' + ICON.back + '<span class="dh2f-stair__label">1층 계단</span></button>' +
        '<button type="button" class="dh2f-music" data-dh2f="music" aria-pressed="' + (music.on ? 'true' : 'false') + '" aria-label="미니 오르골 켜기·끄기"><span class="dh2f-music__ic" aria-hidden="true">♪</span><span class="dh2f-music__on" aria-hidden="true">ON</span></button>' +
        musicPanelHtml() +
        '<div class="dh2f-hint" aria-hidden="true"><span class="dh2f-hint__plus">＋</span><span class="dh2f-hint__txt">여기에도 1층 가구를 놓을 수 있어요</span></div>' +
        '</div>' +
        '<p class="dh2f-note">' + esc(note) + '</p>' +
        '</div>' +
        '</main>' +
        '<div class="dh2f-modal" hidden></div>';

      st.el.main = st.el.root.querySelector('.dh2f-main');
      st.el.modal = st.el.root.querySelector('.dh2f-modal');
      renderMusicUi();
      if (st.modal) renderModal();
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

    function renderModal() {
      if (!st.el || !st.el.modal) return;
      var m = st.modal;
      if (!m) {
        st.el.modal.hidden = true;
        st.el.modal.innerHTML = '';
        st.el.root.classList.remove('dh2f-root--modal');
        return;
      }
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
      st.el.modal.innerHTML = zoneShell(Z, sub, body, m.view === 'detail' ? 'dh2f-sheet--detail' : '');
      st.el.modal.hidden = false;
      st.el.root.classList.add('dh2f-root--modal');
      // 스크롤 맨 위
      var b = st.el.modal.querySelector('.dh2f-sheet__body');
      if (b) b.scrollTop = 0;
      // 포커스
      var f = st.el.modal.querySelector('.dh2f-sheet__x');
      if (f && !(st.lastFocus && st.el.modal.contains(st.lastFocus))) {
        try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
      }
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
      var zone = st.modal.zone;
      st.modal = null;
      renderModal();
      if (st.lastFocus && st.lastFocus.focus) { try { st.lastFocus.focus({ preventScroll: true }); } catch (e) {} }
      st.lastFocus = null;
      if (typeof st.opts.onClose === 'function') { try { st.opts.onClose(zone); } catch (e) {} }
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
      st.el = { root: root, main: null, modal: null };
      st.data = normalizePayload(options.data || {});
      st.modal = null;
      st.mounted = true;

      root.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
      renderHall();
      if (options.hidden) root.hidden = true;
      return instance;
    }

    function destroy() {
      if (!st.mounted) return;
      if (music.on) musicStop();
      document.removeEventListener('keydown', onKey);
      if (st.el && st.el.root) {
        st.el.root.removeEventListener('click', onClick);
        if (st.el.root.parentNode) st.el.root.parentNode.removeChild(st.el.root);
      }
      if (st._fixedPos && st.container) { st.container.style.position = ''; st._fixedPos = false; }
      st.el = null; st.mounted = false; st.modal = null; st.container = null;
      st.data = normalizePayload({});
    }

    function setData(payload) {
      st.data = normalizePayload(payload || {});
      if (st.el) {
        if (st.modal) {
          // 열려 있던 구역이 데이터에서 사라지면 목록으로 강등
          if (st.modal.view === 'detail' && st.modal.zone === 'arcade' && !findTrophy(st.modal.id)) { st.modal.view = 'list'; st.modal.id = null; }
          if (st.modal.view === 'detail' && st.modal.zone !== 'arcade' && !findItem(st.modal.zone, st.modal.id)) { st.modal.view = 'list'; st.modal.id = null; }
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
        return { mounted: st.mounted, modal: st.modal ? { zone: st.modal.zone, view: st.modal.view, id: st.modal.id } : null, total: st.mounted ? totalCount() : 0 };
      },
      getData: function () { return st.data; }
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
