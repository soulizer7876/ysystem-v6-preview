/* ============================================================================
 * Y-SYSTEM · 2층 진열실 데이터 어댑터 — room2f_layout_adapter.js
 *
 *  · 트로피 구역 : 0073 `arcade_trophy_case` 응답 계약 그대로
 *      - slots[5] = 트로피 객체 자체(또는 null) — survivor → slime → fishing → crypto → siege
 *      - counts.by_game = 5게임 키 전부
 *  · 2층 자유 가구 : 0074 정본 `student_room_2f_layout` (정규화 x/y 0~1 · 최대 24개 · 8KB)
 *      - RPC get_room_2f_layout / save_room_2f_layout (운영 Supabase 연동 시)
 *      - 운영 Supabase 미연동 미리보기에서는 같은 이름의 localStorage 폴백만 쓴다(서버·실제 저장 오염 0)
 *      - 베타 계약 §11.3 의 옛 이름(floor2_items · student_display_floor2_deco · 20×8 정수 칸)은
 *        읽을 때 정규화 좌표로 흡수한다.
 * ========================================================================== */
(function (global) {
  'use strict';

  var GAMES = ['survivor', 'slime', 'fishing', 'crypto', 'siege'];
  var GRID = { cols: 20, rows: 8 };
  var LIMITS = { maxItems: 24, maxBytes: 8192, coord: 'normalized_0_1', zMin: 0, zMax: 999, rotChoices: [0, 90, 180, 270] };
  var STORAGE = {
    table: 'student_room_2f_layout',              /* 0074 정본 표 이름 */
    readRpc: 'get_room_2f_layout',
    saveRpc: 'save_room_2f_layout',
    schemaVersion: '0074',
    localPrefix: 'ysys.room2f.layout.v1:',        /* 미리보기(로컬) 폴백 접두 — 같은 이름을 쓴다 */
    legacyKeys: ['student_display_floor2_deco', 'floor2_items', 'floor2_furniture']
  };

  function isFiniteNum(v) { return typeof v === 'number' && isFinite(v); }
  function clamp01(v) { v = +v; if (!isFinite(v)) v = 0; return Math.min(1, Math.max(0, v)); }
  function round3(v) { return Math.round(v * 1000) / 1000; }

  /* 20×8 정수 칸 ↔ 0~1 정규화 좌표 (0074 §1.3) */
  function gridToNorm(col, row) {
    return {
      x: round3(clamp01(((+col) + 0.5) / GRID.cols)),
      y: round3(clamp01(((+row) + 0.5) / GRID.rows))
    };
  }
  function normToGrid(x, y) {
    return {
      col: Math.max(0, Math.min(GRID.cols - 1, Math.floor(clamp01(x) * GRID.cols))),
      row: Math.max(0, Math.min(GRID.rows - 1, Math.floor(clamp01(y) * GRID.rows)))
    };
  }

  /* 배치 배열 정규화 — 같은 item_key 1회 · 최대 24개 · 좌표 0~1 · 선택 키 기본값 채움 */
  function normalizeLayout(list) {
    if (!Array.isArray(list)) return [];
    var out = [], seen = {};
    for (var i = 0; i < list.length && out.length < LIMITS.maxItems; i++) {
      var it = list[i];
      if (!it || typeof it !== 'object') continue;
      var itemKey = String(it.item_key || it.itemKey || it.item_id || '').trim();
      if (!itemKey || seen[itemKey]) continue;
      var x = Number(it.x), y = Number(it.y);
      if (!isFinite(x) || !isFinite(y)) continue;
      if (x > 1 || y > 1) { var g = gridToNorm(Math.max(0, Math.round(x)), Math.max(0, Math.round(y))); x = g.x; y = g.y; }
      var z = Math.round(Number(it.z)); if (!isFinite(z)) z = 0;
      z = Math.max(LIMITS.zMin, Math.min(LIMITS.zMax, z));
      var rot = Number(it.rot); if (LIMITS.rotChoices.indexOf(rot) < 0) rot = 0;
      seen[itemKey] = 1;
      out.push({ item_key: itemKey, x: clamp01(x), y: clamp01(y), z: z, flip: !!it.flip, rot: rot });
    }
    return out;
  }

  function localKey(studentId) { return STORAGE.localPrefix + String(studentId || 'demo-01'); }

  /* 미리보기(로컬) 읽기 — 0074 배열 · 옛 {layout:[…]} · 옛 floor2_items 모두 흡수 */
  function loadLayout(studentId) {
    try {
      var raw = global.localStorage.getItem(localKey(studentId));
      if (!raw) return [];
      var doc = JSON.parse(raw);
      var list = Array.isArray(doc) ? doc : (doc && (doc.layout || doc.items || doc.floor2_items)) || [];
      return normalizeLayout(list);
    } catch (e) { return []; }
  }

  /* 미리보기(로컬) 저장 — 서버에는 쓰지 않는다. 0074 제약(24개·8KB)을 로컬에서도 먼저 따른다. */
  function saveLayout(studentId, list) {
    var layout = normalizeLayout(list);
    var payload = JSON.stringify(layout);
    if (layout.length > LIMITS.maxItems) return { ok: false, error: 'bad_layout', field: 'count' };
    if (payload.length > LIMITS.maxBytes) return { ok: false, error: 'bad_layout', field: 'size' };
    try {
      global.localStorage.setItem(localKey(studentId), JSON.stringify({
        schema_version: STORAGE.schemaVersion, table: STORAGE.table, preview: true,
        layout: layout, updated_at: new Date().toISOString()
      }));
      return { ok: true, preview: true, count: layout.length, layout: layout };
    } catch (e) { return { ok: false, error: 'storage_unavailable' }; }
  }

  /* 0073 arcade_trophy_case 응답 정규화 — slots 는 트로피 객체 자체 · counts.by_game 5게임 키 고정 */
  function normalizeArcade(arcade, fallbackTrophies) {
    var src = (arcade && typeof arcade === 'object') ? arcade : {};
    var trophies = Array.isArray(src.trophies) ? src.trophies.slice()
      : (Array.isArray(fallbackTrophies) ? fallbackTrophies.slice() : []);
    trophies = trophies.filter(function (t) { return t && typeof t === 'object'; });
    trophies.sort(function (a, b) { return (Number(b.serial_no) || 0) - (Number(a.serial_no) || 0); });
    var byGame = {};
    GAMES.forEach(function (g) { byGame[g] = 0; });
    trophies.forEach(function (t) { if (Object.prototype.hasOwnProperty.call(byGame, t.game_id)) byGame[t.game_id]++; });
    var slots = Array.isArray(src.slots) && src.slots.length === 5 ? src.slots.map(function (s) {
      return (s && typeof s === 'object') ? (s.trophy || s) : null;   /* 래퍼({trophy:…})가 와도 벗긴다 */
    }) : GAMES.map(function (g) {
      for (var i = 0; i < trophies.length; i++) if (trophies[i].game_id === g) return trophies[i];
      return null;
    });
    return {
      ok: src.ok !== false,
      schema_version: '0073',
      viewer_role: src.viewer_role || 'student',
      student_id: src.student_id || null,
      returned: isFiniteNum(+src.returned) ? +src.returned : trophies.length,
      limit: isFiniteNum(+src.limit) ? +src.limit : 60,
      counts: {
        total: (src.counts && isFiniteNum(+src.counts.total)) ? +src.counts.total : trophies.length,
        by_game: byGame
      },
      slots: slots,
      trophies: trophies
    };
  }

  /* 2층 진열실 payload — base(샘플/빈 상태) + 호스트 메타 + 0074 로컬 배치 */
  function buildPayload(base, opts) {
    opts = opts || {};
    var src = (base && typeof base === 'object') ? base : {};
    var meta = {};
    if (src.meta && typeof src.meta === 'object') for (var k in src.meta) if (Object.prototype.hasOwnProperty.call(src.meta, k)) meta[k] = src.meta[k];
    if (opts.studentName) meta.studentName = opts.studentName;
    if (opts.className) meta.className = opts.className;
    if (!meta.viewerRole) meta.viewerRole = 'student';
    return {
      meta: meta,
      learn: Array.isArray(src.learn) ? src.learn.slice() : [],
      adventure: Array.isArray(src.adventure) ? src.adventure.slice() : [],
      our: Array.isArray(src.our) ? src.our.slice() : [],
      arcade: normalizeArcade(src.arcade, src.arcadeTrophies),
      floor2_furniture: {
        layout_id: 'loft_default_v1',
        storage_key: STORAGE.table,
        grid: { cols: GRID.cols, rows: GRID.rows, origin: 'top-left', depth: 'bottom-to-top' }
      },
      floor2_items: loadLayout(opts.studentId)
    };
  }

  global.YSYS_ROOM2F_LAYOUT = {
    STORAGE: STORAGE, LIMITS: LIMITS, GRID: GRID, GAMES: GAMES,
    gridToNorm: gridToNorm, normToGrid: normToGrid,
    normalizeLayout: normalizeLayout, loadLayout: loadLayout, saveLayout: saveLayout,
    normalizeArcade: normalizeArcade, buildPayload: buildPayload, localKey: localKey
  };
})(typeof window !== 'undefined' ? window : this);
