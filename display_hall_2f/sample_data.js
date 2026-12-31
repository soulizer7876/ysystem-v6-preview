/* ============================================================================
 * 2층 진열실 — 샘플 / 빈 상태 페이로드
 *  · ⚠ index.html 은 주소에 ?demo=1 이 있을 때만 이 샘플(DISPLAY_HALL_2F_SAMPLE)을 쓴다.
 *    일반 실행은 room2f_data_adapter.js 가 학생 기기의 실제 기록(빈 상태 포함)으로 만든다.
 *  · window.DISPLAY_HALL_2F_SAMPLE  — 4구역 샘플 데이터 (?demo=1 전용)
 *  · window.DISPLAY_HALL_2F_EMPTY   — 아직 모은 증표가 없을 때
 *  · Y 아케이드 블록은 알파 `arcade_trophy_case(p_student_id, p_limit)` 응답 스키마
 *    (schema_version "0073") 그대로다. 단일 trophy 객체도 계약 필드를 모두 갖는다.
 * ========================================================================== */
(function (global) {
  'use strict';

  var STUDENT_ID = '9b1f3c2a-5d4e-4f60-8a71-000000000501';

  function T(o) {
    // 알파 계약: nameplate { line1, line2, line3, game_id, room_title, unit_label }
    o.nameplate = {
      line1: o.serial,
      line2: o.won_on.replace(/-/g, '.'),
      line3: o.display_name,
      game_id: o.game_id,
      room_title: o.room_title,
      unit_label: o.unit_label
    };
    return o;
  }

  var TROPHIES = [
    T({ id: 'tr-0047', serial: '#0047', serial_no: 47, game_id: 'siege', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-29', won_at: '2026-12-29T19:42:00+09:00', score: 980,
      room_title: '뚝딱 성 공성전', unit_label: '수학 4단원',
      material: 'mat_opal', gem: 'gem_ruby', ribbon: 'ribbon_crimson', aura: 'aura_rainbow',
      rarity: 'legendary', visual_seed: 4701 }),
    T({ id: 'tr-0046', serial: '#0046', serial_no: 46, game_id: 'survivor', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-27', won_at: '2026-12-27T20:10:00+09:00', score: 1430,
      room_title: '별빛 서바이벌', unit_label: '과학 3단원',
      material: 'mat_gold', gem: 'gem_topaz', ribbon: 'ribbon_crimson', aura: 'aura_sparkle',
      rarity: 'rare', visual_seed: 4602 }),
    T({ id: 'tr-0045', serial: '#0045', serial_no: 45, game_id: 'fishing', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-24', won_at: '2026-12-24T19:05:00+09:00', score: 860,
      room_title: '보물 낚시왕', unit_label: '국어 5단원',
      material: 'mat_sapphire', gem: 'gem_diamond', ribbon: 'ribbon_navy', aura: 'aura_glow',
      rarity: 'rare', visual_seed: 4503 }),
    T({ id: 'tr-0044', serial: '#0044', serial_no: 44, game_id: 'crypto', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-22', won_at: '2026-12-22T19:30:00+09:00', score: 720,
      room_title: '암호를 지켜라!', unit_label: '영어 6단원',
      material: 'mat_emerald', gem: 'gem_emerald', ribbon: 'ribbon_teal', aura: 'aura_ring',
      rarity: 'uncommon', visual_seed: 4404 }),
    T({ id: 'tr-0043', serial: '#0043', serial_no: 43, game_id: 'slime', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-19', won_at: '2026-12-19T18:55:00+09:00', score: 650,
      room_title: '슬라임 진화 머지', unit_label: '수학 2단원',
      material: 'mat_amethyst', gem: 'gem_amethyst', ribbon: 'ribbon_ivory', aura: 'aura_sparkle',
      rarity: 'uncommon', visual_seed: 4305 }),
    T({ id: 'tr-0039', serial: '#0039', serial_no: 39, game_id: 'survivor', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-11', won_at: '2026-12-11T20:02:00+09:00', score: 1100,
      room_title: '별빛 서바이벌', unit_label: '수학 2단원',
      material: 'mat_silver', gem: 'gem_sapphire', ribbon: 'ribbon_navy', aura: 'aura_none',
      rarity: 'common', visual_seed: 3906 }),
    T({ id: 'tr-0035', serial: '#0035', serial_no: 35, game_id: 'siege', student_id: STUDENT_ID,
      display_name: '김서윤', won_on: '2026-12-04', won_at: '2026-12-04T19:15:00+09:00', score: 540,
      room_title: '뚝딱 성 공성전', unit_label: '사회 1단원',
      material: 'mat_bronze', gem: 'gem_none', ribbon: 'ribbon_none', aura: 'aura_none',
      rarity: 'common', visual_seed: 3507 })
  ];

  var SLOTS = [
    TROPHIES[1], // survivor — 최신 #0046
    TROPHIES[4], // slime    — 최신 #0043
    TROPHIES[2], // fishing  — 최신 #0045
    TROPHIES[3], // crypto   — 최신 #0044
    TROPHIES[0]  // siege    — 최신 #0047
  ];

  var SAMPLE = {
    meta: {
      studentName: '서윤',
      className: '5학년 1반',
      viewerRole: 'student',
      generatedAt: '2026-12-30T21:30:00+09:00'
    },

    /* ── 1. 배움 — 〈무한의 탑〉 층 수호자·칭호·기념 마그넷 ── */
    learn: [
      { id: 'lrn-keeper-30', kind: 'keeper', floor: 30, name: '왕관 사자 레오', subtitle: '30층 문지기',
        date: '2026-12-08', img: 'assets/learn/keeper_14_10.webp',
        caption: '무한의 탑 30층 문을 지키던 사자 수호자와 친구가 되었어요. 높은 층일수록 더 많은 문제를 견뎌야 만날 수 있어요.' },
      { id: 'lrn-keeper-50', kind: 'keeper', floor: 50, name: '북장이 표범 치타', subtitle: '50층 문지기',
        date: '2026-12-12', img: 'assets/learn/keeper_16_10.webp',
        caption: '50층의 리듬을 지키는 표범 수호자예요. 문제를 리듬 타듯 맞히면 북을 울려 친구가 되었어요.' },
      { id: 'lrn-keeper-70', kind: 'keeper', floor: 70, name: '바다노래 고래 울음', subtitle: '70층 문지기',
        date: '2026-12-16', img: 'assets/learn/keeper_12_10.webp',
        caption: '70층 구름 바다 위로 솟아오르는 고래 수호자예요. 마지막 관문을 지나 함께 노래했어요.' },
      { id: 'lrn-title-collector', kind: 'title', name: '보물 수집가', subtitle: '무한의 탑 칭호',
        date: '2026-12-20', img: 'assets/learn/icon_star.webp',
        caption: '무한의 탑 보물을 10개 모으면 받는 칭호예요. 이름 옆에 반짝이며 붙어요.' },
      { id: 'lrn-magnet-tower', kind: 'magnet', name: '무한의 탑 기념 마그넷', subtitle: '기념 마그넷',
        date: '2026-12-01', img: 'assets/learn/icon_tower_emblem.webp',
        caption: '무한의 탑에 처음 오른 날 받은 기념 마그넷이에요. 진열실의 첫 증표였어요.' }
    ],

    /* ── 2. 모험 — 「별빛 항해록」 테마 유물·기념품 (실제 수채화 메달리온 webp) ── */
    adventure: [
      { id: 'adv_01_01_coral_stamp', kind: 'souvenir', name: '분홍 산호 우표', theme_no: '01', theme_name: '대항해시대',
        date: '2026-12-02', img: 'assets/souvenirs/item_01_coral_stamp.webp',
        caption: '대항해시대 · 산호초 만에서 얻은 첫 기념품이에요. 파도 소리가 잠깐 멈춘 바다에서 건져 올렸어요.' },
      { id: 'adv_01_09_petal_teacup', kind: 'souvenir', name: '꽃잎 찻잔', theme_no: '01', theme_name: '대항해시대',
        date: '2026-12-03', img: 'assets/souvenirs/item_09_petal_teacup.webp',
        caption: '대항해시대 · 꽃잎이 동동 뜬 찻잔이에요. 마시면 마음이 스르르 풀려요.' },
      { id: 'adv_38_01_stopped_pinwheel', kind: 'souvenir', name: '멈춤 바람개비', theme_no: '05', theme_name: '바람의 왕국',
        date: '2026-12-07', img: 'assets/souvenirs/souv_38_01.webp',
        caption: '바람의 왕국 · 바람이 멈춘 골목에서 멈춰 선 바람개비를 주웠어요.' },
      { id: 'adv_38_10_speaking_gate_key', kind: 'souvenir', name: '말하는 성문 열쇠', theme_no: '05', theme_name: '바람의 왕국',
        date: '2026-12-07', img: 'assets/souvenirs/souv_38_10.webp',
        caption: '바람의 왕국 · 성문에 대고 이름을 말하면 열려요.' },
      { id: 'adv_05_01_fern_crown', kind: 'souvenir', name: '고사리 왕관', theme_no: '06', theme_name: '공룡시대',
        date: '2026-12-11', img: 'assets/souvenirs/souv_05_01.webp',
        caption: '공룡시대 · 고사리 숲의 어린 공룡들이 씌워 준 왕관이에요.' },
      { id: 'adv_18_01_sky_knot_bracelet', kind: 'souvenir', name: '하늘 매듭 팔찌', theme_no: '04', theme_name: '하늘 왕국',
        date: '2026-12-14', img: 'assets/souvenirs/souv_18_01.webp',
        caption: '하늘 왕국 · 구름을 꿰어 묶은 팔찌예요. 손목에 차면 가벼워져요.' },
      { id: 'adv_31_01_pearl_gate_key', kind: 'souvenir', name: '진주 대문 열쇠', theme_no: '03', theme_name: '인어 왕국',
        date: '2026-12-17', img: 'assets/souvenirs/souv_31_01.webp',
        caption: '인어 왕국 · 진주로 깎은 열쇠예요. 바닷속 대문을 열 때 썼어요.' },
      { id: 'adv_14_10_sunstone_crown', kind: 'relic', name: '태양석 왕관', theme_no: '08', theme_name: '사막 탐험',
        date: '2026-12-20', img: 'assets/souvenirs/souv_14_10.webp',
        caption: '사막 탐험 · 한낮의 햇빛을 담은 유물이에요. 테마를 완주한 증표로 받았어요.' }
    ],

    /* ── 3. 우리 — 방문 도장·황금 나무 협동 증표 ── */
    our: [
      { id: 'our-tree-6', kind: 'tree', name: '우리 반 황금 나무 6단계', stage: 6, date: '2026-12-28',
        img: 'assets/our/tree_s6.png', imgKind: 'px', px: true,
        caption: '함께 모은 증표가 가득 차, 황금 나무가 왕관을 쓴 여섯 번째 모습이 되었어요.' },
      { id: 'our-tree-4', kind: 'tree', name: '우리 반 황금 나무 4단계', stage: 4, date: '2026-12-15',
        img: 'assets/our/tree_s4.png', imgKind: 'px', px: true,
        caption: '우리 반이 함께 모은 증표로 황금 나무가 네 번 자랐어요. 가지마다 반짝이는 열매가 열렸어요.' },
      { id: 'our-stamp-jiwoo', kind: 'stamp', name: '지우네 집 방문 도장', house: '지우네 집', date: '2026-12-13',
        img: 'assets/our/ic_stamp.png', imgKind: 'px', px: true,
        caption: '지우네 집 정원에서 함께 놀고 받은 방문 도장이에요.' },
      { id: 'our-stamp-haram', kind: 'stamp', name: '하람이네 집 방문 도장', house: '하람이네 집', date: '2026-12-06',
        img: 'assets/our/ic_stamp.png', imgKind: 'px', px: true,
        caption: '하람이네 집에 놀러 가서 받은 방문 도장이에요. 마을의 첫 번째 도장이었어요.' }
    ],

    /* ── 4. Y 아케이드 — arcade_trophy_case 응답 (schema_version "0073") ── */
    arcade: {
      ok: true,
      schema_version: '0073',
      viewer_role: 'student',
      student_id: STUDENT_ID,
      returned: 7,
      limit: 60,
      counts: {
        total: 7,
        by_game: { survivor: 2, slime: 1, fishing: 1, crypto: 1, siege: 2 }
      },
      slots: SLOTS,
      trophies: TROPHIES
    }
  };

  var EMPTY = {
    meta: { studentName: '서윤', className: '5학년 1반', viewerRole: 'student' },
    learn: [],
    adventure: [],
    our: [],
    arcade: {
      ok: true,
      schema_version: '0073',
      viewer_role: 'student',
      student_id: STUDENT_ID,
      returned: 0,
      limit: 60,
      counts: { total: 0, by_game: { survivor: 0, slime: 0, fishing: 0, crypto: 0, siege: 0 } },
      slots: [null, null, null, null, null],
      trophies: []
    }
  };

  global.DISPLAY_HALL_2F_SAMPLE = SAMPLE;
  global.DISPLAY_HALL_2F_EMPTY = EMPTY;
})(typeof window !== 'undefined' ? window : this);
