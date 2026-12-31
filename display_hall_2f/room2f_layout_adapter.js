/* ============================================================================
 * Y-SYSTEM · 2층 진열실 데이터 어댑터 — room2f_layout_adapter.js
 *
 *  · 트로피 구역 : 0073 `arcade_trophy_case` 응답 계약 그대로
 *      - slots[5] = 트로피 객체 자체(또는 null) — survivor → slime → fishing → crypto → siege
 *      - counts.by_game = 5게임 키 전부
 *  · 2층 자유 가구 : 0074 정본 `student_room_2f_layout` (정규화 x/y 0~1 · 최대 24개 · 8KB)
 *      - 카탈로그: 0069 `basecamp_deco_items` 활성 34종(기본 6 `room_basic` + 꾸미기 28 `room_deco`) — 원문 표 그대로
 *      - 검증 순서·규칙은 0074 `app.room_2f_validate` 와 같다:
 *          모양(bad_layout) → 아이템 존재(part_unknown) → 해금(part_locked)
 *          항목 키 화이트리스트(item_key·x·y·z·flip·rot) · x·y 0~1 · z 0~999 정수 ·
 *          rot 0/90/180/270 · flip boolean · 같은 item_key 1회 · 24개 · 8192B
 *      - RPC 이름: get_room_2f_layout / save_room_2f_layout (운영 Supabase 연동 시)
 *      - 미리보기(GitHub Pages)에서는 같은 이름의 localStorage 폴백 provider 만 쓴다(서버·실제 저장 오염 0)
 *      - provider 교체 지점 하나: YSYS_ROOM2F_LAYOUT.setProvider({ name, read(studentId, meta), write(studentId, layout, meta) })
 *          → 운영 이관 시 get_room_2f_layout / save_room_2f_layout RPC 응답을 그대로 돌려주는 provider 로 바꾸면
 *            loadLayout / saveLayout 호출부와 display_hall_2f.js 는 그대로다.
 *      - 베타 계약 §11.3 의 옛 이름(floor2_items · student_display_floor2_deco · 20×8 정수 칸)은
 *        읽을 때 정규화 좌표로 흡수한다.
 *
 *  · 저장 권한(결정 4 확정):
 *      canSaveLayout(meta) = meta.viewerRole==='student' && !meta.preview && !meta.npc
 *                            && meta.channel==='student-qr' && !meta.demo
 *      · 학생 QR(?pupil=1&student=… · CORE.sessionInfo().channel 'student-qr') 만 저장 가능.
 *      · demo(채널 demo) · 교사 검수(?as_teacher=1 / sessionStorage ysys_teacher_preview / 교사 역할 화면 → preview=true) ·
 *        교사 QR(teacher-qr) · NPC(#npc-) · ?demo=1 샘플은 보기만.
 *      · 차단 시 saveLayout 은 저장하지 않고
 *        { ok:false, reason:'readonly_mode', code:'readonly_mode', message:'선생님 검수 모드에서는 저장되지 않아요' }
 * ========================================================================== */
(function (global) {
  'use strict';

  var GAMES = ['survivor', 'slime', 'fishing', 'crypto', 'siege'];
  var GRID = { cols: 20, rows: 8 };
  var LIMITS = { maxItems: 24, maxBytes: 8192, coord: 'normalized_0_1', zMin: 0, zMax: 999, rotChoices: [0, 90, 180, 270] };
  var READONLY_MESSAGE = '선생님 검수 모드에서는 저장되지 않아요';
  var ITEM_KEYS = ['item_key', 'x', 'y', 'z', 'flip', 'rot'];
  var KEY_RE = /^room:[a-z][a-z0-9_]{1,40}$/;
  var STORAGE = {
    table: 'student_room_2f_layout',              /* 0074 정본 표 이름 */
    readRpc: 'get_room_2f_layout',
    saveRpc: 'save_room_2f_layout',
    schemaVersion: '0074',
    catalogSchema: '0069',
    localPrefix: 'ysys.room2f.layout.v1:',        /* 미리보기(로컬) 폴백 접두 — 같은 이름을 쓴다 */
    legacyKeys: ['student_display_floor2_deco', 'floor2_items', 'floor2_furniture']
  };

  /* ── 0069 룸 세트 2줄 ── */
  var SETS = {
    room_basic: { label: '내 방 기본 소품', unlock_kind: 'always', min_gateways: 0, count: 6 },
    room_deco: { label: '내 방 꾸미기 — 가구·소품', unlock_kind: 'gateway_pass', min_gateways: 5, count: 28 }
  };

  /* ── 0069 basecamp_deco_items 활성 34종 (원문 순서 그대로 · key: item_key · slot_key · set_key · label · rarity · px_w · px_h · is_default · order_index) ── */
  var CATALOG = [
    {"item_key":"room:shelf_class_class_bookshelf","slot_key":"shelf","set_key":"room_basic","label":"교실 책장","rarity":"common","px_w":16,"px_h":16,"is_default":true,"order_index":10},
    {"item_key":"room:shelf_bookshelf","slot_key":"shelf","set_key":"room_deco","label":"나무 책장","rarity":"common","px_w":16,"px_h":32,"is_default":false,"order_index":20},
    {"item_key":"room:shelf_class_vending_machine","slot_key":"shelf","set_key":"room_deco","label":"자판기","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":30},
    {"item_key":"room:shelf_notice_board","slot_key":"shelf","set_key":"room_deco","label":"게시판","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":40},
    {"item_key":"room:shelf_class_chalkboard","slot_key":"shelf","set_key":"room_deco","label":"칠판","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":50},
    {"item_key":"room:chest_chest","slot_key":"chest","set_key":"room_basic","label":"나무 상자","rarity":"common","px_w":16,"px_h":16,"is_default":true,"order_index":10},
    {"item_key":"room:chest_crate","slot_key":"chest","set_key":"room_deco","label":"나무 궤짝","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":20},
    {"item_key":"room:chest_barrel","slot_key":"chest","set_key":"room_deco","label":"나무 통","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":30},
    {"item_key":"room:chest_hay_bale","slot_key":"chest","set_key":"room_deco","label":"건초 더미","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":40},
    {"item_key":"room:chest_log","slot_key":"chest","set_key":"room_deco","label":"통나무","rarity":"common","px_w":32,"px_h":16,"is_default":false,"order_index":50},
    {"item_key":"room:chest_rock_big","slot_key":"chest","set_key":"room_deco","label":"큰 바위","rarity":"common","px_w":32,"px_h":16,"is_default":false,"order_index":60},
    {"item_key":"room:chest_rock","slot_key":"chest","set_key":"room_deco","label":"작은 바위","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":70},
    {"item_key":"room:desk_table_round","slot_key":"desk","set_key":"room_basic","label":"둥근 탁자","rarity":"common","px_w":16,"px_h":16,"is_default":true,"order_index":10},
    {"item_key":"room:desk_table_long","slot_key":"desk","set_key":"room_deco","label":"긴 탁자","rarity":"common","px_w":32,"px_h":16,"is_default":false,"order_index":20},
    {"item_key":"room:desk_class_teacher_desk","slot_key":"desk","set_key":"room_deco","label":"교탁","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":30},
    {"item_key":"room:desk_class_desks_row","slot_key":"desk","set_key":"room_deco","label":"책상 줄","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":40},
    {"item_key":"room:desk_bench","slot_key":"desk","set_key":"room_deco","label":"긴 걸상","rarity":"common","px_w":32,"px_h":16,"is_default":false,"order_index":50},
    {"item_key":"room:desk_cart","slot_key":"desk","set_key":"room_deco","label":"손수레","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":60},
    {"item_key":"room:pot_flower_pot_pink","slot_key":"pot","set_key":"room_basic","label":"분홍 화분","rarity":"common","px_w":16,"px_h":16,"is_default":true,"order_index":10},
    {"item_key":"room:pot_flower_pot_yellow","slot_key":"pot","set_key":"room_deco","label":"노란 화분","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":20},
    {"item_key":"room:pot_bush","slot_key":"pot","set_key":"room_deco","label":"덤불","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":30},
    {"item_key":"room:pot_bush_flowers","slot_key":"pot","set_key":"room_deco","label":"꽃 덤불","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":40},
    {"item_key":"room:plant_plant_pot","slot_key":"plant","set_key":"room_basic","label":"화분 속 새싹","rarity":"common","px_w":16,"px_h":32,"is_default":true,"order_index":10},
    {"item_key":"room:plant_fruit_tree","slot_key":"plant","set_key":"room_deco","label":"과일나무","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":20},
    {"item_key":"room:plant_oak_tree","slot_key":"plant","set_key":"room_deco","label":"참나무","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":30},
    {"item_key":"room:plant_pine_tree","slot_key":"plant","set_key":"room_deco","label":"소나무","rarity":"common","px_w":32,"px_h":48,"is_default":false,"order_index":40},
    {"item_key":"room:plant_signpost","slot_key":"plant","set_key":"room_deco","label":"이정표","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":50},
    {"item_key":"room:stool_stool","slot_key":"stool","set_key":"room_basic","label":"나무 의자","rarity":"common","px_w":16,"px_h":16,"is_default":true,"order_index":10},
    {"item_key":"room:stool_stump","slot_key":"stool","set_key":"room_deco","label":"그루터기","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":20},
    {"item_key":"room:stool_class_team_bench","slot_key":"stool","set_key":"room_deco","label":"모둠 걸상","rarity":"common","px_w":16,"px_h":16,"is_default":false,"order_index":30},
    {"item_key":"room:stool_stall_green","slot_key":"stool","set_key":"room_deco","label":"초록 좌판","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":40},
    {"item_key":"room:stool_stall_red","slot_key":"stool","set_key":"room_deco","label":"빨간 좌판","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":50},
    {"item_key":"room:stool_tent","slot_key":"stool","set_key":"room_deco","label":"천막","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":60},
    {"item_key":"room:stool_well","slot_key":"stool","set_key":"room_deco","label":"우물","rarity":"common","px_w":32,"px_h":32,"is_default":false,"order_index":70}
  ];
  var CATALOG_BY_KEY = {};
  CATALOG.forEach(function (c) { CATALOG_BY_KEY[c.item_key] = c; });

  function isPlainObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isFiniteNum(v) { return typeof v === 'number' && isFinite(v); }
  function clamp01(v) { v = +v; if (!isFinite(v)) v = 0; return Math.min(1, Math.max(0, v)); }
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function utf8Bytes(str) {
    try { if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length; } catch (e) {}
    try { return unescape(encodeURIComponent(str)).length; } catch (e2) { return String(str).length; }
  }

  /* 20×8 정수 칸 ↔ 0~1 정규화 좌표 (0074 §1.3) */
  function gridToNorm(col, row) {
    return { x: round3(clamp01(((+col) + 0.5) / GRID.cols)), y: round3(clamp01(((+row) + 0.5) / GRID.rows)) };
  }
  function normToGrid(x, y) {
    return { col: Math.max(0, Math.min(GRID.cols - 1, Math.floor(clamp01(x) * GRID.cols))), row: Math.max(0, Math.min(GRID.rows - 1, Math.floor(clamp01(y) * GRID.rows))) };
  }

  /* ── 0074 검증 (저장이 받는 배치는 카탈로그·규격으로만 통과) ─────────────────
   * opts.unlockedKeys: 배열이면 그 목록에 없는 꾸미기 가구를 part_locked 로 거부한다(0074 해금 규칙).
   *                    로컬 미리보기에는 관문 해금 장부가 없으므로 주지 않으면 해금 검사를 건너뛴다.
   * 반환: { ok:true, layout:[정규화], count } 또는 { ok:false, code, reason, error, message, … } */
  function fail(code, extra, note) {
    var out = { ok: false, code: code, reason: code, error: code, message: note };
    if (extra) for (var k in extra) if (hasOwn(extra, k)) out[k] = extra[k];
    return out;
  }
  function validateLayout(list, opts) {
    opts = opts || {};
    if (!Array.isArray(list)) return fail('bad_layout', {}, '2층 배치는 항목 배열(JSON array)이어야 합니다.');
    if (list.length > LIMITS.maxItems) return fail('bad_layout', { field: 'count', count: list.length, max: LIMITS.maxItems }, '2층에 놓을 수 있는 가구는 24개까지입니다.');
    var bytes = utf8Bytes(JSON.stringify(list));
    if (bytes > LIMITS.maxBytes) return fail('bad_layout', { field: 'size', bytes: bytes, max_bytes: LIMITS.maxBytes }, '2층 배치 데이터가 8KB를 넘습니다.');
    var out = [], seen = {};
    for (var i = 0; i < list.length; i++) {
      var idx = i + 1, el = list[i];
      if (!isPlainObj(el)) return fail('bad_layout', { index: idx }, '배치 항목은 JSON 객체여야 합니다.');
      for (var k in el) if (hasOwn(el, k) && ITEM_KEYS.indexOf(k) < 0) return fail('bad_layout', { index: idx, field: k }, '배치 항목에 허용되지 않은 키가 있습니다.');
      if (typeof el.item_key !== 'string') return fail('bad_layout', { index: idx, field: 'item_key' }, 'item_key 는 문자열이어야 합니다.');
      var key = el.item_key;
      if (!KEY_RE.test(key)) return fail('part_unknown', { index: idx, item_key: key.slice(0, 64) }, '`room:키` 꼴이 아닙니다.');
      if (!isFiniteNum(el.x) || !isFiniteNum(el.y)) return fail('bad_layout', { index: idx, field: 'xy' }, 'x·y 는 0~1 사이 숫자여야 합니다.');
      if (el.x < 0 || el.x > 1 || el.y < 0 || el.y > 1) return fail('bad_layout', { index: idx, field: 'xy', x: el.x, y: el.y }, 'x·y 는 0~1 사이여야 합니다.');
      var x = el.x, y = el.y;
      var z = 0;
      if (el.z !== undefined) {
        if (!isFiniteNum(el.z) || Math.floor(el.z) !== el.z || el.z < LIMITS.zMin || el.z > LIMITS.zMax) return fail('bad_layout', { index: idx, field: 'z' }, 'z 는 0~999 사이 정수여야 합니다.');
        z = el.z;
      }
      var rot = 0;
      if (el.rot !== undefined) {
        if (!isFiniteNum(el.rot) || LIMITS.rotChoices.indexOf(el.rot) < 0) return fail('bad_layout', { index: idx, field: 'rot' }, 'rot 은 0·90·180·270 중 하나여야 합니다.');
        rot = el.rot;
      }
      var flip = false;
      if (el.flip !== undefined) {
        if (typeof el.flip !== 'boolean') return fail('bad_layout', { index: idx, field: 'flip' }, 'flip 은 true·false 여야 합니다.');
        flip = el.flip;
      }
      if (seen[key]) return fail('bad_layout', { index: idx, field: 'item_key', item_key: key }, '같은 가구는 한 번만 놓을 수 있습니다.');
      seen[key] = 1;
      var cat0 = CATALOG_BY_KEY[key];
      if (!cat0) return fail('part_unknown', { index: idx, item_key: key }, '2층에 놓을 수 있는 가구 목록에 없는 키입니다.');
      if (Array.isArray(opts.unlockedKeys) && opts.unlockedKeys.indexOf(key) < 0) {
        var s0 = SETS[cat0.set_key] || { label: cat0.set_key };
        return fail('part_locked', { index: idx, item_key: key, set_key: cat0.set_key, lock_note: s0.label }, s0.label + ' 을(를) 먼저 열어야 합니다.');
      }
      out.push({ item_key: key, x: x, y: y, z: z, flip: flip, rot: rot });
    }
    return { ok: true, layout: out, count: out.length };
  }

  /* 배치 배열 정규화(읽기용 — 관대) — 같은 item_key 1회 · 최대 24개 · 좌표 0~1 · 선택 키 기본값 채움 */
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

  /* ── 저장 권한 (결정 4 확정) ── */
  function canSaveLayout(meta) {
    meta = meta || {};
    return meta.viewerRole === 'student' && !meta.preview && !meta.npc && meta.channel === 'student-qr' && !meta.demo;
  }

  function localKey(studentId) { return STORAGE.localPrefix + String(studentId || 'demo-01'); }

  /* ── provider — 미리보기(localStorage) 기본 구현. 운영 이관 시 이 객체 하나만 교체 ──
   *   read(studentId, meta)  → { ok:true, exists, layout:[…] }  (운영: rpc get_room_2f_layout 의 layout)
   *   write(studentId, layout, meta) → { ok:true, count, layout, … } (운영: rpc save_room_2f_layout 응답) */
  var localProvider = {
    name: 'localStorage',
    read: function (studentId, meta) {
      try {
        var raw = global.localStorage.getItem(localKey(studentId));
        if (!raw) return { ok: true, exists: false, layout: [] };
        var doc = JSON.parse(raw);
        var list = Array.isArray(doc) ? doc : (doc && (doc.layout || doc.items || doc.floor2_items)) || [];
        return { ok: true, exists: true, layout: normalizeLayout(list).filter(function (it) { return !!CATALOG_BY_KEY[it.item_key]; }) };
      } catch (e) { return { ok: false, code: 'storage_unavailable', layout: [] }; }
    },
    write: function (studentId, layout, meta) {
      try {
        global.localStorage.setItem(localKey(studentId), JSON.stringify({
          schema_version: STORAGE.schemaVersion, table: STORAGE.table, preview: true,
          layout: layout, updated_at: new Date().toISOString()
        }));
        return { ok: true, preview: true, provider: 'localStorage', count: layout.length, layout: layout };
      } catch (e) { return fail('storage_unavailable', {}, '이 기기에 저장하지 못했어요.'); }
    }
  };
  var provider = localProvider;
  function setProvider(p) {
    if (p && typeof p.read === 'function' && typeof p.write === 'function') { provider = p; return true; }
    return false;
  }
  function resetProvider() { provider = localProvider; return true; }
  function getProviderName() { return provider && provider.name ? provider.name : 'custom'; }

  /* 미리보기(로컬) 읽기 — 0074 배열 · 옛 {layout:[…]} · 옛 floor2_items 모두 흡수 · 카탈로그 밖 키는 버린다 */
  function loadLayout(studentId, meta) {
    var r = provider.read(studentId, meta || {});
    var list = (r && Array.isArray(r.layout)) ? r.layout : [];
    return normalizeLayout(list).filter(function (it) { return !!CATALOG_BY_KEY[it.item_key]; });
  }

  /* 저장 — 검수 모드 차단 → 0074 규격·카탈로그 검증 → provider.write */
  function saveLayout(studentId, list, meta) {
    meta = meta || {};
    if (!canSaveLayout(meta)) return { ok: false, reason: 'readonly_mode', code: 'readonly_mode', error: 'readonly_mode', message: READONLY_MESSAGE };
    var v = validateLayout(list, meta);
    if (!v.ok) return v;
    return provider.write(studentId, v.layout, meta);
  }

  /* 카탈로그 목록 — unlockedKeys 를 주면 해금 표시(기본 room_basic 은 항상 해금 · 꾸미기 28종은 목록에 있을 때만) */
  function catalogFor(unlockedKeys) {
    var has = Array.isArray(unlockedKeys);
    return CATALOG.map(function (c) {
      var unlocked = has ? (c.set_key === 'room_basic' || unlockedKeys.indexOf(c.item_key) >= 0) : true;
      var s0 = SETS[c.set_key] || {};
      return { item_key: c.item_key, slot_key: c.slot_key, set_key: c.set_key, label: c.label, rarity: c.rarity,
        px_w: c.px_w, px_h: c.px_h, is_default: c.is_default, order_index: c.order_index,
        unlocked: unlocked, lock_note: unlocked ? null : (s0.label || null) };
    });
  }
  function isCatalogItem(itemKey) { return hasOwn(CATALOG_BY_KEY, String(itemKey || '')); }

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
      counts: { total: (src.counts && isFiniteNum(+src.counts.total)) ? +src.counts.total : trophies.length, by_game: byGame },
      slots: slots,
      trophies: trophies
    };
  }

  var META_PASS = ['studentId', 'studentName', 'className', 'grade', 'classNo', 'viewerRole', 'preview', 'npc', 'channel', 'demo'];
  /* 2층 진열실 payload — base(실데이터/샘플) + 호스트 메타 + 0074 로컬 배치 */
  function buildPayload(base, opts) {
    opts = opts || {};
    var src = (base && typeof base === 'object') ? base : {};
    var meta = {};
    if (src.meta && typeof src.meta === 'object') for (var k in src.meta) if (Object.prototype.hasOwnProperty.call(src.meta, k)) meta[k] = src.meta[k];
    META_PASS.forEach(function (key) { if (opts[key] !== undefined) meta[key] = opts[key]; });
    if (opts.meta && typeof opts.meta === 'object') for (var k2 in opts.meta) if (Object.prototype.hasOwnProperty.call(opts.meta, k2)) meta[k2] = opts.meta[k2];
    if (opts.studentName && !meta.studentName) meta.studentName = opts.studentName;
    if (opts.className && !meta.className) meta.className = opts.className;
    if (!meta.viewerRole) meta.viewerRole = 'student';
    var sid = meta.studentId || opts.studentId || 'demo-01';
    return {
      meta: meta,
      learn: Array.isArray(src.learn) ? src.learn.slice() : [],
      adventure: Array.isArray(src.adventure) ? src.adventure.slice() : [],
      our: Array.isArray(src.our) ? src.our.slice() : [],
      arcade: normalizeArcade(src.arcade, src.arcadeTrophies),
      floor2_furniture: {
        layout_id: 'loft_default_v1',
        storage_key: STORAGE.table,
        grid: { cols: GRID.cols, rows: GRID.rows, origin: 'top-left', depth: 'bottom-to-top' },
        limits: { max_items: LIMITS.maxItems, max_bytes: LIMITS.maxBytes, coord: LIMITS.coord, z_min: LIMITS.zMin, z_max: LIMITS.zMax, rot_choices: LIMITS.rotChoices.slice() },
        catalog_total: CATALOG.length,
        can_save: canSaveLayout(meta)
      },
      floor2_items: loadLayout(sid, meta)
    };
  }

  global.YSYS_ROOM2F_LAYOUT = {
    STORAGE: STORAGE, LIMITS: LIMITS, GRID: GRID, GAMES: GAMES, SETS: SETS, CATALOG: CATALOG, READONLY_MESSAGE: READONLY_MESSAGE,
    gridToNorm: gridToNorm, normToGrid: normToGrid,
    normalizeLayout: normalizeLayout, validateLayout: validateLayout,
    loadLayout: loadLayout, saveLayout: saveLayout, canSaveLayout: canSaveLayout,
    catalogFor: catalogFor, isCatalogItem: isCatalogItem,
    setProvider: setProvider, resetProvider: resetProvider, getProviderName: getProviderName,
    normalizeArcade: normalizeArcade, buildPayload: buildPayload, localKey: localKey
  };
})(typeof window !== 'undefined' ? window : this);
