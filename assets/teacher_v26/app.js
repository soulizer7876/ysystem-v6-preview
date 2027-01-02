/* =====================================================================
   Y 시스템 교사실 v2.6 · 편의·관리 탭 · 5과목 일괄 마스터 · 마스터 권한/피클 직결 — app.js
   탭 8개: 오늘 / 우리 반 / Y 테스트 / 교수·학습 도구 / 학생·피드백 / 수업 설정 / 편의·관리 / 학년도
   · parent.html V5 토큰·탭 고유 포인트 컬러·우리 반 계약 1:1
   · 인원·점수·건수는 인라인 비율(18/22명) — 세로 분수(.frac)는 수학 분수 전용
   · v2.5: 생성형 교실(classroom_bg·desk_wood) · 밝은 뽑기 무대(picker_stage_bg) · 모둠 만들기(group_rug) · 잡설명 제거 · 가정통신문(letter_header)
   · v2.6: 학생 3탭 서랍(활동 개요·아바타룸·피드백·보상) · 접기/펼치기 아코디언 · 3·2·1 카운트다운 리듬 · 바로가기 중복 정리 · 가정통신문 4-up 다이어트 · 마스터/AI/Y테스트 확인 안전망
   · v2.7: 맞춤 설문·투표(학생 참여) · 자유 지급·회수 콘솔 · 0083 실서버 저장 배선
   · v2.8: 모바일 8탭 가로 스와이프 · QR 크게 보기(반 고정/활동 전용) · 보드 주제별 열·이전 보드 보관함 · 워드클라우드 빈 하늘 시작
   · v2.9: 마스터 권한 전면 재구성(지급·회수/권한 해제/약속 선물/최근 기록 4탭 · 접기 제거) · 내부 문구 정리 · 약속 선물 폼/드롭다운 배치 수정 · 프리셋을 수업 설정으로 이동
   · v3.1: PR #63(0085) 실연동 — Y 테스트 출제·게시/마감·목록·결과(teacher_create_assessment·teacher_publish_assessment·
           teacher_list_assessments·teacher_get_assessment_results) + 자유 지급·회수·1탭 되돌리기·최근 기록(teacher_grant_or_clawback·
           teacher_reverse_action·teacher_list_teacher_actions). 실계정(__YSYS_TEACHER_LIVE__)에서만 RPC · 실패 시 거짓 성공 토스트 금지 ·
           xp·coin 만 원장 연동, 나머지 6종은 '지갑 없음(기록됨)' 정직 표기. 데모/목 흐름은 그대로.
   · v3.2: 0076 class_control 실시간 배선 — 수업 설정 4곳(toggleModule·stepModule·setModSeg·applyBulk)을 apply_control_command
           (set_content·patch_module·set_adventure·patch_global)로 저장해 학생실 student_pull(30초)에 반영한다. 실계정에서만 RPC ·
           응답 성공 확인 뒤에만 저장 토스트 · 실패 시 로컬 롤백+안내 · 0076 modes.content 5키 밖(arcade 등)은 not_ready.
   · v3.3: Y 테스트 공통 안전 렌더러 — 국어 지문(passage: 문자열 또는 {title, text})을 연한 종이 톤 지문 카드로,
           수학 그래프(chartSvg 화이트리스트 sanitize / 없으면 chartData 경량 SVG 폴백)를 흰 카드 프레임에 표시한다.
           세 필드가 없으면 기존과 100% 동일(빈 문자열) · 지문·그래프 모두 esc()·요소/속성 화이트리스트로 XSS 차단 ·
           0085 RPC 전송 페이로드에는 미확정 필드(passage·chartSvg·chartData)를 넣지 않는다(전방 호환).
   · v3.0: 실전 클린 스타트 — 실계정(__YSYS_TEACHER_LIVE__)·?mode=clean 에서 예시 데이터 0건(학급·학생·공지·평가·설문·보드·질문·낱말·약속·로그·프리셋) ·
           첫 학급 만들기 온보딩(우리집) · 첫 학생 받기 + 3단계 시작 체크리스트(학생 등록 → QR·가정통신문 → 보호자 초대) ·
           실계정 학급/학생은 DB(teacher_my_classes · teacher_class_access)만 표시 · 학급 만들기/학생 등록 RPC 가 없으면 정직 안내(거짓 성공 금지)
   · 목 데이터 전용 (외부 요청 0 · localStorage 0) — 실계정 모드에서만 teacher_server.js 가 서버와 동기화한다
   ===================================================================== */
(function () {
  'use strict';

  var M = window.TOSS_MOCK;
  /* ?debug=1 — 개발자 블록(DB 저장 JSON)을 볼 때만. 인증 게이트가 주소를 정리하기 전에 미리 읽어 둔다. */
  var DEBUG_ON = (function () { try { return new URLSearchParams(location.search || '').get('debug') === '1'; } catch (e) { return false; } })();
  /* ---------- v3.0 실전 클린 스타트 ----------
     · ?mode=clean           — 비로그인 미리 보기. 예시 데이터 0건 · 아무것도 서버로 보내지 않는다(로컬 메모리만).
     · __YSYS_TEACHER_LIVE__ — 교사 인증을 통과한 실계정. 예시 데이터 0건 · DB(teacher_my_classes/teacher_class_access)에서
                               내려온 학급·학생만 보여 준다.
     · 데모/회귀(일반 teacher.html)는 예시 데이터를 그대로 쓴다 — 아래 예시 시드 게이트가 일반 모드에서만 켜진다. */
  var CLEAN_PARAM = (function () { try { return new URLSearchParams(location.search || '').get('mode') === 'clean'; } catch (e) { return false; } })();
  var CLEAN_APPLIED = false;
  function cleanStartMode() { return CLEAN_PARAM || window.__YSYS_TEACHER_LIVE__ === true || CLEAN_APPLIED; }
  /* 예시 데이터(설문·보드·질문·낱말 구름) 시드 — 일반 데모에서만 */
  function demoSeedsOn() { return !liveServer() && !cleanStartMode(); }
  /* 클린 스타트에서 운영 DB에 아직 없는 RPC — 정직하게 안내할 이름(거짓 성공 금지) */
  var CLEAN_RPC = {
    createClass: { fn: 'teacher_create_class', sig: 'public.teacher_create_class(p_label text, p_grade int, p_semester int, p_lecture_year int default null)' },
    addStudent: { fn: 'teacher_add_student', sig: 'public.teacher_add_student(p_class_id uuid, p_name text, p_student_no int)' }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- 접기 / 펼치기 아코디언 (v2.6) ---------- */
  var FOLD_DEFAULT = { weekly: true, cal: true, reward: true, letter: true, qr: true, parentsec: true };
  function foldOpen(id) { return state.fold[id] !== undefined ? !!state.fold[id] : !FOLD_DEFAULT[id]; }
  function foldBtn(id) {
    var open = foldOpen(id);
    return '<button type="button" class="fold-btn" data-action="fold-toggle" data-id="' + id + '" aria-expanded="' + open + '"><span>' + (open ? '접기' : '펼치기') + '</span>' + (open ? ICONS.chevUp : ICONS.chevDown) + '</button>';
  }

  var SUBJ_BY_ID = {}; M.subjects.forEach(function (s) { SUBJ_BY_ID[s.id] = s; });
  var PUB_BY_ID = {}; M.publishers.forEach(function (p) { PUB_BY_ID[p.id] = p; });
  var MOD_BY_KEY = {}; M.modules.forEach(function (m) { MOD_BY_KEY[m.key] = m; });
  var CLASS_BY_ID = {}; M.classes.forEach(function (c) { CLASS_BY_ID[c.id] = c; });
  var STUD_BY_ID = {}; M.students.forEach(function (s) { STUD_BY_ID[s.id] = s; });

  var JSON_KEY = { map: 'learning_map', lt: 'little_teacher', tower: 'tower', angae: 'angae', arcade: 'arcade' };
  var VIS_LABEL = { memo: '교사 메모', student: '학생 공개', parent: '학부모 공개' };
  var PAGE = 20;

  var TYPE_NAME = { unit: '단원 평가', lesson: '차시 평가', word: '단어 시험', sentence: '문장 쓰기' };
  var ST_META = {
    open:         { label: '응시 중',   s: 'open' },
    need_grading: { label: '채점 필요', s: 'need_grading' },
    graded:       { label: '공개 전',   s: 'need_grading' },
    published:    { label: '공개됨',    s: 'published' },
    scheduled:    { label: '배정됨',    s: 'scheduled' },
    draft:        { label: '초안',      s: 'draft' },
    closed:       { label: '마감',      s: 'closed' },
    archived:     { label: '보관',      s: 'archived' }
  };

  /* 목 전용: PIN 5회 실패 조용한 알림(푸시 없음) */
  var PIN_ALERTS = [{ studentId: 'c31-2', fails: 5, at: '1.1 21:10' }];
  /* 보호자 확인(엄마 확인 시각) 목 시드 */
  if (M.guardians['c31-2'] && M.guardians['c31-2'][0]) M.guardians['c31-2'][0].ackAt = '1.1 09:20';

  /* ---------- 아이콘 ---------- */
  var ICON_ATTR = 'class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    ourclass: '<svg ' + ICON_ATTR + '><path d="M4 20V9.5L12 4l8 5.5V20"/><path d="M9.5 20v-5h5v5"/><path d="M9 10.5h6"/></svg>',
    today: '<svg ' + ICON_ATTR + '><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3.2v3.6M16 3.2v3.6"/><path d="M8.6 14.6l2.2 2.2 4.6-4.6"/></svg>',
    test: '<svg ' + ICON_ATTR + '><rect x="5" y="4.2" width="14" height="16.3" rx="3.2"/><path d="M9 4.2V3.4h6v.8"/><path d="M8.8 10h6.4M8.8 13.6h6.4"/><path d="M8.8 17l1.6 1.6 3-3"/></svg>',
    tools: '<svg ' + ICON_ATTR + '><rect x="3.4" y="7.6" width="17.2" height="12.4" rx="3"/><path d="M8.6 7.6V6.2a2 2 0 0 1 2-2h2.8a2 2 0 0 1 2 2v1.4"/><path d="M3.4 12.4h17.2M10.2 12.4v2.2h3.6v-2.2"/></svg>',
    settings: '<svg ' + ICON_ATTR + '><path d="M4 7.5h9.5M18.5 7.5H20M4 16.5h1.5M10.5 16.5H20"/><circle cx="16" cy="7.5" r="2.3"/><circle cx="8" cy="16.5" r="2.3"/></svg>',
    students: '<svg ' + ICON_ATTR + '><circle cx="9" cy="8.6" r="3.2"/><path d="M3.4 19.2c.7-3.1 2.8-4.8 5.6-4.8s4.9 1.7 5.6 4.8"/><circle cx="16.9" cy="9.6" r="2.4"/><path d="M15.9 14.7c2.3.1 3.9 1.4 4.5 3.7"/></svg>',
    year: '<svg ' + ICON_ATTR + '><ellipse cx="12" cy="6.6" rx="7.6" ry="3"/><path d="M4.4 6.6v4c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3v-4"/><path d="M4.4 11v4.4c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3V11"/></svg>',
    more: '<svg ' + ICON_ATTR + '><rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/></svg>',
    sparkle: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M10.6 3.6l1.7 4.7 4.7 1.7-4.7 1.7-1.7 4.7-1.7-4.7-4.7-1.7 4.7-1.7z"/><path d="M18.4 13.6l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>',
    search: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/></svg>',
    chevDown: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>',
    chevLeft: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg>',
    chevRight: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg>',
    close: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.8"/></svg>',
    plus: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    clip: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.2-8.2a3.4 3.4 0 0 1 4.8 4.8l-8.2 8.2a1.8 1.8 0 0 1-2.6-2.6l7.4-7.4"/></svg>',
    tv: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12.4" rx="2.6"/><path d="M8.5 20.5h7M12 17.4v3.1"/></svg>',
    seat: '<svg ' + ICON_ATTR + '><rect x="4" y="4" width="6.4" height="6.4" rx="2"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="2"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="2"/><path d="M16.8 13.6v6.4M13.6 16.8h6.4"/></svg>',
    done: '<svg ' + ICON_ATTR + '><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12.4l2.6 2.6 5-5.2"/></svg>',
    pick: '<svg ' + ICON_ATTR + '><path d="M4 7h4l8 10h4M20 7h-4l-1.3 1.6M4 17h4l1.3-1.6"/><path d="M17.4 4.6L20 7l-2.6 2.4M17.4 14.6L20 17l-2.6 2.4"/></svg>',
    poll: '<svg ' + ICON_ATTR + '><path d="M5 19.5V11M10.3 19.5V5.5M15.7 19.5v-7M21 19.5v-11"/></svg>',
    board: '<svg ' + ICON_ATTR + '><rect x="3.6" y="4.4" width="16.8" height="13.2" rx="2.4"/><path d="M7.6 8.2h8.8M7.6 11.4h5.6M9 17.6l-1.6 2.4M15 17.6l1.6 2.4"/></svg>',
    cloud: '<svg ' + ICON_ATTR + '><path d="M7.4 17.6h9.2a3.6 3.6 0 0 0 .5-7.2A5 5 0 0 0 7.6 9 4.2 4.2 0 0 0 7.4 17.6z"/></svg>',
    gallery: '<svg ' + ICON_ATTR + '><rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.6"/><circle cx="8.6" cy="9.4" r="1.5"/><path d="M4.4 16.6l4.4-3.8 3.2 2.8 3.2-2.6 4.4 3.8"/></svg>',
    slido: '<svg ' + ICON_ATTR + '><path d="M4 6.4a2.6 2.6 0 0 1 2.6-2.6h10.8A2.6 2.6 0 0 1 20 6.4v7.2a2.6 2.6 0 0 1-2.6 2.6H11l-4.4 3.4v-3.4H6.6A2.6 2.6 0 0 1 4 13.6z"/><path d="M8.4 9.4h7.2M8.4 12h4.4"/></svg>',
    kwl: '<svg ' + ICON_ATTR + '><rect x="4" y="4.4" width="16" height="15.2" rx="3"/><path d="M8.2 9h7.6M8.2 12.4h7.6M8.2 15.8h4.2"/></svg>',
    noise: '<svg ' + ICON_ATTR + '><path d="M4 12h1.6M8 8v8M11.6 4.6v14.8M15.2 7.4v9.2M18.8 10v4"/></svg>'
  };

  ICONS.convenience = '<svg ' + ICON_ATTR + '><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>';
  ICONS.gift = '<svg ' + ICON_ATTR + '><rect x="4" y="9" width="16" height="11" rx="2.4"/><path d="M3.4 9h17.2M12 9v11M12 9c-1.6-3.8-4.4-4.2-5.2-2.4C6 8.8 8.8 9 12 9zm0 0c1.6-3.8 4.4-4.2 5.2-2.4C18 8.8 15.2 9 12 9z"/></svg>';
  ICONS.bolt = '<svg ' + ICON_ATTR + '><path d="M13 3.4L5.4 13.6h5.4l-.8 7 8.6-11h-5.6z"/></svg>';
  ICONS.clock = '<svg ' + ICON_ATTR + '><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.9"/></svg>';
  ICONS.checklist = '<svg ' + ICON_ATTR + '><rect x="4" y="4" width="16" height="16" rx="3.4"/><path d="M8 9.4l1.5 1.5 2.8-2.9M8 15.2l1.5 1.5 2.8-2.9M14.4 9.8h2.6M14.4 15.6h2.6"/></svg>';
  ICONS.sound = '<svg ' + ICON_ATTR + '><path d="M4 9.6h3.2l4-3.4v11.6l-4-3.4H4z"/><path d="M14.8 9.2a4 4 0 0 1 0 5.6"/><path d="M17.4 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
  ICONS.mute = '<svg ' + ICON_ATTR + '><path d="M4 9.6h3.2l4-3.4v11.6l-4-3.4H4z"/><path d="M15.4 9.4l4.6 5.2M20 9.4l-4.6 5.2"/></svg>';
  ICONS.lock = '<svg ' + ICON_ATTR + '><rect x="5" y="10.4" width="14" height="9.6" rx="2.6"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/><path d="M12 14.4v2"/></svg>';
  ICONS.trash = '<svg ' + ICON_ATTR + '><path d="M5 7h14M9.4 7V5.2h5.2V7M7 7l.8 12.2h8.4L17 7"/><path d="M10.4 10.6v5M13.6 10.6v5"/></svg>';
  ICONS.chevUp = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14.5L12 9l5.5 5.5"/></svg>';
  ICONS.save = '<svg ' + ICON_ATTR + '><path d="M5 5.6A1.6 1.6 0 0 1 6.6 4h8.2L19 8.2v10.2A1.6 1.6 0 0 1 17.4 20H6.6A1.6 1.6 0 0 1 5 18.4z"/><path d="M8.4 4v5h6.2V4M8.4 20v-5.6h7.2V20"/></svg>';
  ICONS.copy = '<svg ' + ICON_ATTR + '><rect x="8.4" y="8.4" width="11" height="11" rx="2.4"/><path d="M15.6 8.4V6.8a2.4 2.4 0 0 0-2.4-2.4H6.8a2.4 2.4 0 0 0-2.4 2.4v6.4a2.4 2.4 0 0 0 2.4 2.4h1.6"/></svg>';
  ICONS.spot = '<svg ' + ICON_ATTR + '><path d="M8.4 3.4h7.2l-1.4 4.4 3 2.6v6.4a3.2 3.2 0 0 1-3.2 3.2H10a3.2 3.2 0 0 1-3.2-3.2v-6.4l3-2.6z"/><path d="M9.4 14h5.2"/></svg>';
  ICONS.arrowUp = '<svg ' + ICON_ATTR + '><path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/></svg>';
  ICONS.qr = '<svg ' + ICON_ATTR + '><rect x="3.6" y="3.6" width="6.4" height="6.4" rx="1.3"/><rect x="14" y="3.6" width="6.4" height="6.4" rx="1.3"/><rect x="3.6" y="14" width="6.4" height="6.4" rx="1.3"/><path d="M14 14h2.8v2.8H14zM17.6 17.6h2.8V20h-2.8zM14 20h1.2M20 14v1.2"/></svg>';

  /* 8탭 확정 IA (v2.3) — 편의·관리 신설(학년도 바로 앞) · 모바일 라벨은 교수·학습 도구 → 도구
     v2.8: 모바일(≤900px) 하단 탭바는 더보기 없이 8탭을 한 줄 가로 스와이프로 모두 보여 준다 */
  var TABS = [
    { id: 'today', label: '오늘', icon: 'today' },
    { id: 'ourclass', label: '우리 반', icon: 'ourclass' },
    { id: 'test', label: 'Y 테스트', icon: 'test' },
    { id: 'tools', label: '교수·학습 도구', short: '도구', icon: 'tools' },
    { id: 'students', label: '학생·피드백', icon: 'students' },
    { id: 'settings', label: '수업 설정', short: '수업 설정', icon: 'settings' },
    { id: 'convenience', label: '편의·관리', short: '편의·관리', icon: 'convenience' },
    { id: 'archive', label: '학년도', icon: 'year' }
  ];
  /* 8탭 고유 포인트 컬러 (parent.html V5와 짝 맞춤 + 편의·관리 바이올렛) — html[data-tabcolor]로 전환 */
  var TAB_COLOR = {
    today: '#2563EB', ourclass: '#4F46E5', test: '#059669', tools: '#D97706',
    students: '#E11D48', settings: '#0891B2', convenience: '#7C3AED', archive: '#475569'
  };
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  /* ---------- 상태 ---------- */
  var configs = {};
  var state = {
    tab: 'today',
    subject: 'math',
    classId: 'c31',
    neisDemo: null,
    today: { filter: 'all' },
    test: {
      view: 'list', assessmentId: null, seg: 'student', statusFilter: 'all',
      wrongOnly: false, createOpen: false, createDraft: null,
      resultStudent: null, nowDismissed: false, explNo: null, itemMsg: {}
    },
    tools: {
      seg: 'class', sub: 'timer', part: 'board', tvOpen: false, tvChrome: true, tvNames: true, tvScene: 'timer', openCard: null,
      sfx: true, seatOptsOpen: false,
      timer: { total: 300, left: 300, running: false, done: false, sound: true, deadline: 0 }
    },
    ourClass: {
      noticeForm: false, editId: null,
      draft: { title: '', body: '', audience: 'parent', important: false },
      ttPick: null, ttSheet: false, weeklyMode: 'direct', driveStep: 0, driveFile: null, calAdded: 0
    },
    guardianOpen: false,
    letterOpen: false, letterClassId: 'c31', letterSid: '', letterCompact: false, letterBW: false,
    startDismissed: false,
    fold: {},
    accountOpen: false,
    settings: { classId: 'c31', draft: null, banners: {}, devOpen: false, flashAll: 0, masterSel: {}, masterUndo: null },
    students: { q: '', selected: 'c31-2', drawer: null, tab: 'overview' },
    convenience: { sid: null },
    grant: {},
    master: { tab: 'grant', preview: null, confirm: false, pwCond: '', pwReward: 'energy3', presets: {} },
    sheet: null,
    drafts: {},
    ui: { classSheet: false, classAddOpen: false, aiOpen: false, aiPreview: null, aiError: '', qrOpen: false, qrTab: 'student', qrSubject: 'math', resetOpen: false, confirm: null, ttSheet: false },
    archive: { year: M.year, step1: false, step2: false, step2At: null, typed: '' }
  };

  /* ---------- v2.3 마스터 권한 & 피클 직결 (class_id별 독립) ----------
     · PROMISES[clsId]: 예약·조건 보상 — 아이들 화면 표시명 '선생님의 약속 선물'
     · MASTER_STATE[clsId]: 방 넓히기·특별 테마/성좌 일괄 해제 플래그
     · REWARDS[clsId][sid]: 재화 8종 잔액 (자유 지급·회수 콘솔이 지급·회수)
     · AUDIT[clsId]: 공통 실행 로그 master_audit_log — 교사 직접 / 🤖 피클 실행 + 되돌리기 */
  var PROMISES = {
    c31: [
      { id: 'pw-1', cond: '수학 1단원 완료', reward: 'energy', amount: 3, auto: true, on: true },
      { id: 'pw-2', cond: '월요일 08:30 전원', reward: 'coin', amount: 50, auto: false, on: true }
    ],
    c42: [
      { id: 'pw-42-1', cond: '영어 Unit 2 완료', reward: 'energy', amount: 3, auto: true, on: true }
    ],
    cp1: []
  };
  var MASTER_STATE = {
    c31: { roomUnlock: false, themeUnlock: false, constellationUnlock: false },
    c42: { roomUnlock: false, themeUnlock: false, constellationUnlock: false },
    cp1: { roomUnlock: false, themeUnlock: false, constellationUnlock: false }
  };
  var REWARDS = {};
  var AUDIT = {
    c31: [
      { id: 'au-0', at: '1.1 09:05', actor: 'pickle', action: '방 넓히기 일괄 해제', detail: '3학년 2반 22명', undoable: false, undone: false }
    ],
    c42: [], cp1: []
  };
  /* v2.7 자유 지급·회수 콘솔 — 재화 8종 (v3.1: 0085 계약 asset_kind 8종과 1:1 — xp·coin 만 서버 원장 연동, 나머지 6종은 지갑 없음(기록됨)) */
  var GRANT_CURS = [
    { id: 'xp', kind: 'xp', label: 'XP', emoji: '✨' },
    { id: 'coin', kind: 'coin', label: '코인', emoji: '🪙' },
    { id: 'star', kind: 'star', label: '별', emoji: '⭐' },
    { id: 'energy', kind: 'energy', label: '행동력', emoji: '⚡' },
    { id: 'item', kind: 'item', label: '아이템', emoji: '🎁' },
    { id: 'pet', kind: 'pet', label: '펫', emoji: '🐶' },
    { id: 'fx', kind: 'fx', label: '효과', emoji: '🎆' },
    { id: 'room_unlock', kind: 'room_unlock', label: '방 확장권', emoji: '🏠' }
  ];
  var GRANT_CUR_BY_ID = {};
  GRANT_CURS.forEach(function (c) { GRANT_CUR_BY_ID[c.id] = c; });
  function grantCur(id) { return GRANT_CUR_BY_ID[id] || GRANT_CURS[0]; }
  function grantSeed(num) {
    return {
      xp: 40 + ((num * 5) % 60), coin: 20 + (num % 5) * 10, star: num % 4, energy: 3 + (num % 3),
      item: num % 2, pet: num % 3 === 0 ? 1 : 0, fx: num % 6, room_unlock: num % 7 === 0 ? 1 : 0
    };
  }
  var PROMISE_REWARDS = {
    energy3: { label: '행동력 +3 · 매일 자동 지급', reward: 'energy', amount: 3, auto: true },
    coin50: { label: '코인 +50', reward: 'coin', amount: 50, auto: false },
    item: { label: '칭찬 아이템', reward: 'item', amount: 1, auto: false }
  };
  var MASTER_ACTS = {
    room: { title: '방 넓히기 일괄 해제', icon: 'ourclass', desc: '잠긴 방 넓히기를 이 학급 전원에게 열어 줘요' },
    theme: { title: '특별 테마·성좌 일괄 해제', icon: 'sparkle', desc: '특별 테마와 성좌 잠금을 이 학급 전원에게 열어 줘요' }
  };
  function rewardsOf(clsId, sid) {
    if (!REWARDS[clsId]) REWARDS[clsId] = {};
    if (!REWARDS[clsId][sid]) {
      var s = STUD_BY_ID[sid];
      REWARDS[clsId][sid] = grantSeed(s ? s.num : 1);
    }
    return REWARDS[clsId][sid];
  }
  function masterStateOf(clsId) {
    if (!MASTER_STATE[clsId]) MASTER_STATE[clsId] = { roomUnlock: false, themeUnlock: false, constellationUnlock: false };
    return MASTER_STATE[clsId];
  }
  function auditOf(clsId) {
    if (!AUDIT[clsId]) AUDIT[clsId] = [];
    return AUDIT[clsId];
  }
  function promisesOf(clsId) {
    if (!PROMISES[clsId]) PROMISES[clsId] = [];
    return PROMISES[clsId];
  }
  function nowShort() {
    try {
      var p = new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date());
      var d = new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date());
      return d.replace(/\s/g, '') + ' ' + p;
    } catch (e) { return '1.1 13:00'; }
  }
  function promiseText(p) {
    var rw;
    if (p.reward === 'energy') rw = '행동력 +' + (p.amount || 3) + ' 매일 자동 지급';
    else if (p.reward === 'coin') rw = '코인 +' + (p.amount || 50);
    else rw = '칭찬 아이템';
    return p.cond + ' → ' + rw;
  }

  var PUB_DEFAULT = {
    c31: { kor: 'icream', math: 'icream', soc: 'chunjae', sci: 'chunjae', eng: 'common' },
    c42: { kor: 'chunjae', math: 'chunjae', soc: 'icream', sci: 'icream', eng: 'common' },
    c51: { kor: 'icream', math: 'icream', soc: 'common', sci: 'chunjae', eng: 'chunjae' },
    c63: { kor: 'common', math: 'chunjae', soc: 'icream', sci: 'icream', eng: 'chunjae' },
    cp1: { kor: 'common', math: 'common', soc: 'common', sci: 'common', eng: 'common' }
  };
  var ANGAE_OPEN = M.angaeOpen;
  var ANGAE_BANDS = M.angaeBands;
  var ANGAE_NUM = { constellationMax: { min: 1, max: 8 }, dailyEntries: { min: 1, max: 10 } };
  function angaeOpenName(id) { var o = ANGAE_OPEN.filter(function (x) { return x.id === id; })[0]; return o ? o.name : id; }
  function angaeBandName(id) { return id === '3-4' ? '3~4학년' : '5~6학년'; }

  function defaultModules(subject, grade) {
    var mods = {};
    M.modules.forEach(function (m) {
      if (m.key === 'angae') {
        var a = M.angaeDefault(grade);
        mods.angae = { enabled: true, gradeBand: a.gradeBand, openMode: a.openMode, constellationMax: a.constellationMax, startDate: a.startDate, dailyEntries: a.dailyEntries };
        return;
      }
      var def = M.moduleDefault(subject, m.key);
      var o = { enabled: true, unitIdx: null };
      Object.keys(def).forEach(function (k) { o[k] = def[k]; });
      mods[m.key] = o;
    });
    return mods;
  }
  function buildConfigs() {
    M.classes.forEach(function (c) {
      if (configs[c.id]) return;   /* v3.0 — 이미 만든 설정은 그대로 둔다(새 학급만 추가) */
      configs[c.id] = {};
      M.subjects.forEach(function (sb) {
        configs[c.id][sb.id] = {
          global: { grade: c.grade, semester: ((c.curriculum && c.curriculum.semesters) || [1])[0], unitIdx: 0, publisher: (PUB_DEFAULT[c.id] && PUB_DEFAULT[c.id][sb.id]) || 'icream' },
          modules: defaultModules(sb.id, c.grade)
        };
      });
    });
  }

  /* =====================================================================
     v3.0 — 실전 클린 스타트 (예시 데이터 격리 · 학급/학생 등록 · 0명/1명 상태)
     ===================================================================== */
  var CLEAN_STUDENT_MODULES = ['map', 'lt', 'tower', 'angae', 'arcade'];
  function emptySubjects() {
    var out = {};
    M.subjects.forEach(function (sb) {
      out[sb.id] = {};
      CLEAN_STUDENT_MODULES.forEach(function (k) { out[sb.id][k] = { state: 'todo', ratio: 0 }; });
    });
    return out;
  }
  function token4() {
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
    for (var i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }
  /* 예시 데이터를 모두 걷어 낸다 — 카탈로그(과목·단원·출판사·도구·급식)는 그대로, 학급과 사람·기록만 0건 */
  function purgeExamples() {
    if (CLEAN_APPLIED) return;
    CLEAN_APPLIED = true;
    try {
      M.classes.length = 0;
      M.students.length = 0;
      M.assessments.length = 0;
      M.notices.length = 0;
      M.guardians = {};
      M.boardSamples.length = 0;
      M.classCalendar.items.length = 0;
      M.teacherSchedule.length = 0;
      M.classLinks.length = 0;
      M.classSettings.schoolName = '';
      M.classSettings.phone = '';
      M.classSettings.phoneLabel = '';
      for (var d = 0; d < M.timetable.days.length; d++) M.timetable.cells[d] = ['', '', '', '', '', '', ''];
      M.weeklyLearning.current = { id: '', range: '', prep: '', publicSummaryPdfUrl: null, rows: [] };
      M.weeklyLearning.previous = null;
      M.weeklyLearning.driveFolder = '';
      M.weeklyLearning.driveFiles = [];
      M.weeklyLearning.converted = [];
      M.lastUnit = null;
      M.refLinks.items = [];
      PIN_ALERTS.length = 0;
      [PROMISES, MASTER_STATE, AUDIT, REWARDS, POLL, BOARD, QNA, CLOUD, SEAT, PICK, CHECK, NOISE, DONE].forEach(function (bag) {
        Object.keys(bag).forEach(function (k) { delete bag[k]; });
      });
      hubCache = {};
      state.classId = '';
      state.settings.classId = '';
      state.letterClassId = '';
      state.students.selected = null;
      state.students.drawer = null;
      state.convenience.sid = null;
      state.ui.classSheet = false;
      state.startDismissed = false;
      try { state.archive.year = new Date().getFullYear(); } catch (e) {}
    } catch (e) { /* 정리 실패는 치명적이지 않다 */ }
  }
  function rebuildRegistry() {
    CLASS_BY_ID = {}; STUD_BY_ID = {};
    M.classes.forEach(function (c) { CLASS_BY_ID[c.id] = c; });
    M.students.forEach(function (s) { STUD_BY_ID[s.id] = s; });
    M.classes.forEach(function (c) { c.count = classCount(c.id); });
    buildConfigs();
  }
  var LAST_CLASS_KEY = 'ysys.teacher.lastClassId.v1';
  var explicitDeepLink = false;
  function readLastClassId() {
    try { return window.localStorage.getItem(LAST_CLASS_KEY) || ''; } catch (e) { return ''; }
  }
  function saveLastClassId(id) {
    try { if (id) window.localStorage.setItem(LAST_CLASS_KEY, String(id)); } catch (e) { /* 저장 실패는 무시 */ }
  }
  function ensureClassSelected() {
    if (M.classes.length && !CLASS_BY_ID[state.classId]) {
      /* v3.2 — 마지막에 보던 학급(없거나 목록에 없으면 첫 학급)으로 바로 선택 */
      var saved = liveServer() ? readLastClassId() : '';
      state.classId = (saved && CLASS_BY_ID[saved]) ? saved : M.classes[0].id;
      state.settings.classId = state.classId;
      state.letterClassId = state.classId;
    }
    if (!M.classes.length) { state.classId = ''; state.settings.classId = ''; state.letterClassId = ''; }
  }
  /* 로컬(미리 보기·데모) 학급 추가 — ?mode=clean 에서 우리집 만들기 */
  function addLocalClass(name, grade, semester) {
    var id = 'cls' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10);
    var c = { id: id, name: name, fullName: name, grade: Number(grade) || 3, type: 'homeroom', count: 0, local: true,
      curriculum: { semesters: [Number(semester) === 2 ? 2 : 1], unitLimit: 'all' } };
    M.classes.push(c);
    buildConfigs();
    rebuildRegistry();
    state.classId = id; state.settings.classId = id; state.letterClassId = id;
    state.settings.draft = null;
    return c;
  }
  /* DB 학급 행 → 교사실 학급 (실계정 모드) */
  function upsertLiveClass(rc) {
    if (!rc || !rc.class_id) return null;
    var id = rc.class_id;
    var c = CLASS_BY_ID[id];
    var sem = Number(rc.semester) === 2 ? 2 : 1;
    if (!c) {
      c = { id: id, name: rc.label || '학급', fullName: rc.label || '학급', grade: Number(rc.grade) || 3, type: 'homeroom', count: 0,
        curriculum: { semesters: [sem], unitLimit: 'all' }, live: true, semester: sem, lecture_year: rc.lecture_year || M.year };
      M.classes.push(c);
      CLASS_BY_ID[id] = c;
      buildConfigs();
    }
    c.name = rc.label || c.name; c.fullName = rc.label || c.fullName;
    c.grade = Number(rc.grade) || c.grade;
    c.semester = Number(rc.semester) || c.semester || sem;
    c.lecture_year = rc.lecture_year || c.lecture_year;
    c.archived = !!rc.archived;
    c.live = true;
    return c;
  }
  /* DB 학생 행 → 교사실 학생 (실계정 모드) */
  function upsertLiveStudent(cls, st) {
    if (!cls || !st || !st.student_id) return null;
    var id = st.student_id;
    var s = STUD_BY_ID[id];
    if (!s) {
      s = { id: id, classId: cls.id, className: cls.name, grade: cls.grade, num: Number(st.student_no) || 0, name: st.name || '',
        pin: null, qrToken: null, qrIssued: false, pinResetAt: st.pin_reset_at || null, extraLinks: 0, inviteRevoked: false,
        subjects: emptySubjects(), feedback: [], live: true, devices: st.devices || [], tickets: st.tickets || null };
      M.students.push(s);
      STUD_BY_ID[id] = s;
    }
    s.classId = cls.id; s.className = cls.name; s.grade = cls.grade;
    s.num = Number(st.student_no) || s.num; s.name = st.name || s.name;
    s.pinResetAt = st.pin_reset_at || null;
    s.devices = st.devices || []; s.tickets = st.tickets || null;
    return s;
  }
  /* 실계정 모드 — teacher_server 스냅샷에서 내 학급·학생만 반영. 예시 데이터는 절대 섞지 않는다 */
  function pullLiveState() {
    if (window.__YSYS_TEACHER_LIVE__ !== true) return;
    var S = srv();
    if (!S || typeof S.snapshot !== 'function') return;
    var snap = S.snapshot();
    if (!snap || !snap.signedIn) return;
    if (!CLEAN_APPLIED) purgeExamples();
    var beforeCount = M.classes.length;
    var list = Array.isArray(snap.classes) ? snap.classes : [];
    list.forEach(function (rc) {
      var c = upsertLiveClass(rc);
      if (!c) return;
      var acc = snap.access && snap.access[rc.class_id];
      var sts = (acc && Array.isArray(acc.students)) ? acc.students : [];
      sts.forEach(function (st) { upsertLiveStudent(c, st); });
    });
    /* 서버에서 사라진 학급/학생은 걷어 낸다(내 목록이 진실) */
    var liveIds = {};
    list.forEach(function (rc) { liveIds[rc.class_id] = 1; });
    M.classes = M.classes.filter(function (c) { return !c.live || liveIds[c.id]; });
    var stuKeep = {};
    M.students.forEach(function (s) { if (!s.live || liveIds[s.classId]) stuKeep[s.id] = 1; });
    M.students = M.students.filter(function (s) { return !!stuKeep[s.id]; });
    rebuildRegistry();
    ensureClassSelected();
    if (M.classes.length && liveServer() && !readLastClassId()) saveLastClassId(state.classId);
    /* v3.2 — 학급이 처음 도착하면 온보딩이 아니라 오늘 화면에서 시작한다(딥링크 ?tab= 은 예외) */
    if (!beforeCount && M.classes.length && !explicitDeepLink) state.tab = 'today';
  }

  /* ---------- class_id 최상위 레이어: 학급별 진도 범위(학기·단원) ---------- */
  var SCOPE_FALLBACK = { semesters: [1, 2], unitLimit: 'all' };
  function scopeOf(clsId) {
    var c = CLASS_BY_ID[clsId];
    return (c && c.curriculum) ? c.curriculum : SCOPE_FALLBACK;
  }
  function semestersOf(clsId) { return scopeOf(clsId).semesters; }
  function semesterAllowed(clsId, sem) { return scopeOf(clsId).semesters.indexOf(Number(sem)) >= 0; }
  function unitsOfSemester(subj, grade, semester) {
    var s1 = (M.units[subj] && M.units[subj][String(grade)]) || [];
    if (Number(semester) === 2 && M.unitsS2 && M.unitsS2[subj] && M.unitsS2[subj][String(grade)]) return M.unitsS2[subj][String(grade)];
    return s1;
  }
  function unitsForClass(clsId, subj, semester) {
    var cls = CLASS_BY_ID[clsId] || M.classes[0];
    var sc = scopeOf(cls.id);
    var sem = semester || sc.semesters[0];
    var list = unitsOfSemester(subj, cls.grade, sem);
    if (sc.unitLimit !== 'all') list = list.slice(0, Number(sc.unitLimit));
    return list;
  }
  function scopeLabel(clsId) {
    var cls = CLASS_BY_ID[clsId] || M.classes[0];
    var sc = scopeOf(cls.id);
    if (sc.semesters.length > 1) return cls.grade + '학년 1·2학기 전체';
    return cls.grade + '학년 ' + sc.semesters[0] + '학기 ' + (sc.unitLimit === 'all' ? '전 단원' : (Number(sc.unitLimit) + '단원까지'));
  }

  /* ---------- 파생 계산 (v3 유지) ---------- */
  function classCount(id) { return M.students.filter(function (s) { return s.classId === id; }).length; }
  function scopeStudents() { return M.students.filter(function (s) { return s.classId === state.classId; }); }
  function pubName(id) { return PUB_BY_ID[id] ? PUB_BY_ID[id].name : id; }
  function unitsOf(subj, grade) { return M.units[subj][String(grade)]; }
  function enabledKeys(cfg) { return M.modules.filter(function (m) { return cfg.modules[m.key].enabled; }).map(function (m) { return m.key; }); }
  function settingsClassId() { return CLASS_BY_ID[state.classId] ? state.classId : (CLASS_BY_ID[state.settings.classId] ? state.settings.classId : (M.classes[0] ? M.classes[0].id : '')); }
  function isPilotClass(id) { var c = CLASS_BY_ID[id || state.classId]; return !!(c && c.type === 'pilot' && c.count === 1); }
  function curClass() { return CLASS_BY_ID[state.classId] || M.classes[0] || null; }
  function curClassName() {
    var c = CLASS_BY_ID[state.classId] || M.classes[0];
    return c ? (c.fullName || c.name) : '';
  }

  function moduleEff(clsId, cfg, subj, key) {
    var g = cfg.global, m = cfg.modules[key];
    if (key === 'angae') {
      return { enabled: m.enabled, unitIdx: 0, unitName: '', publisher: '', grade: g.grade, semester: g.semester, self: true };
    }
    var units = unitsForClass(clsId, subj, g.semester);
    var gIdx = Math.max(0, Math.min(g.unitIdx, units.length - 1));
    var uIdx = m.unitIdx == null ? gIdx : Math.max(0, Math.min(m.unitIdx, units.length - 1));
    return { enabled: m.enabled, unitIdx: uIdx, unitName: units[uIdx], publisher: g.publisher, grade: g.grade, semester: g.semester, self: false };
  }
  function moduleIsCustom(clsId, cfg, subj, key) {
    if (key === 'angae') return false;
    var g = cfg.global, m = cfg.modules[key];
    var units = unitsForClass(clsId, subj, g.semester);
    var gIdx = Math.max(0, Math.min(g.unitIdx, units.length - 1));
    if (m.unitIdx != null) {
      var u = Math.max(0, Math.min(m.unitIdx, units.length - 1));
      if (u !== gIdx) return true;
    }
    var def = M.moduleDefault(subj, key);
    return Object.keys(def).some(function (k) { return m[k] !== def[k]; });
  }
  function moduleTotal(cfg, key) {
    var m = cfg.modules[key];
    if (key === 'map') return m.daily;
    if (key === 'lt') return 4;
    if (key === 'tower') return m.floors;
    if (key === 'angae') return m.dailyEntries;
    return 1;
  }
  function cellInfo(s, subj, key, cfg) {
    var c = s.subjects[subj][key];
    var total = moduleTotal(cfg, key);
    var done;
    if (c.state === 'done') done = total;
    else if (c.state === 'todo') done = 0;
    else {
      done = Math.max(1, Math.min(total, Math.round(c.ratio * total)));
      if (done >= total) done = total - 1;
      if (done < 0) done = 0;
    }
    return { state: c.state, done: done, total: total };
  }
  function studentStat(s, subj, cfg) {
    var keys = enabledKeys(cfg);
    var cells = s.subjects[subj];
    var doneCount = 0, started = false, anyTodo = false, anyProg = false;
    keys.forEach(function (k) {
      var st = cells[k].state;
      if (st === 'done') { doneCount++; started = true; }
      else if (st === 'progress') { started = true; anyProg = true; }
      else anyTodo = true;
    });
    var allDone = keys.length > 0 && doneCount === keys.length;
    var cat = allDone ? 'done' : (started ? 'progress' : 'need');
    return { cat: cat, doneCount: doneCount, totalEnabled: keys.length, anyTodo: anyTodo, anyProg: anyProg };
  }
  function loadText(cfg) {
    var mods = cfg.modules, q = 0, parts = [];
    if (mods.map.enabled) q += mods.map.daily;
    if (mods.lt.enabled) q += 4;
    if (q > 0) parts.push('문항 ' + q);
    if (mods.tower.enabled) parts.push(mods.tower.floors + '층');
    if (mods.angae.enabled) parts.push(mods.angae.dailyEntries + '관문');
    if (mods.arcade.enabled) parts.push('1판');
    return parts.length ? parts.join(' · ') : '—';
  }
  function statsFor(list, subj) {
    var out = { total: list.length, done: 0, progress: 0, need: 0, todoAny: 0 };
    list.forEach(function (s) {
      var cfg = configs[s.classId][subj];
      var st = studentStat(s, subj, cfg);
      out[st.cat]++;
      if (st.anyTodo) out.todoAny++;
    });
    return out;
  }
  function dateLabel() {
    try {
      return new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }).format(new Date());
    } catch (e) { return ''; }
  }
  function nowClock() {
    try {
      var p = new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date());
      var d = new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date());
      return d.replace(/\s/g, '') + ' ' + p;
    } catch (e) { return '1.1 09:00'; }
  }
  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }

  /* ---------- 세로 분수 컴포넌트 (§2.2) ---------- */
  function fracHTML(n, d, label) {
    var lab = label || (String(d) + '분의 ' + String(n));
    return '<span class="frac" role="math" aria-label="' + esc(lab) + '"><span class="num">' + esc(n) + '</span><span class="bar" aria-hidden="true"></span><span class="den">' + esc(d) + '</span></span>';
  }
  function fracVal(v) {
    if (!v) return '';
    if (v.kind === 'mixed') {
      return '<span class="mixed" role="math" aria-label="' + esc(v.w + '와 ' + v.d + '분의 ' + v.n) + '">' + esc(v.w) +
        '<span class="frac" role="math" aria-label="' + esc(v.d + '분의 ' + v.n) + '"><span class="num">' + esc(v.n) + '</span><span class="bar" aria-hidden="true"></span><span class="den">' + esc(v.d) + '</span></span></span>';
    }
    if (v.kind === 'frac') return fracHTML(v.n, v.d);
    return esc(v.raw || '');
  }

  /* ---------- 인원·점수·건수 인라인 비율 (v2.2) ----------
     `18/22명` · `17.6/20점` · `6/12개` + aria-label="22명 중 18명".
     .frac/.mixed 세로 분수는 실제 수학 분수 문항·해설에만 쓴다. */
  function countRatio(n, d, unit, aria) {
    var u = unit || '명';
    var lab = aria || (u === '명' ? (d + '명 중 ' + n + '명') : u === '점' ? (d + '점 중 ' + n + '점') : (d + u + ' 중 ' + n + u));
    return '<span class="ratio tnum" role="text" aria-label="' + esc(lab) + '">' + esc(n) + '/' + esc(d) + '<small>' + esc(u) + '</small></span>';
  }
  function scoreRatio(n, d) { return countRatio(n, d, '점'); }
  function avgRatio(n, d) { return countRatio(n, d, '점', d + '점 만점 평균 ' + n + '점'); }

  /* ---------- 외부 링크 · 전화 안전 스킴 (https: / tel: 만) ---------- */
  function safeHref(url) {
    if (typeof url !== 'string') return '';
    var u = url.trim();
    if (/^tel:[0-9+\-(). ]+$/.test(u)) return u;
    try { var parsed = new URL(u); if (parsed.protocol === 'https:') return u; } catch (e) {}
    return '';
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isoLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    var dow = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
    return Number(m[2]) + '.' + Number(m[3]) + '(' + WD[dow] + ') ' + m[4] + ':' + m[5];
  }
  function nowIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':00+09:00';
  }
  /* ---------- 급식 (NEIS 목) — parent.html V5와 같은 단일 소스 ---------- */
  function mealDateLabel(key) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
    if (!m) return key || '';
    var dow = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
    return Number(m[2]) + '.' + Number(m[3]) + '(' + WD[dow] + ')';
  }
  function mealOf(key) {
    var ML = M.meals;
    if (ML.holidays[key]) return { state: 'holiday', text: ML.holidays[key] + ' · 급식 없음', rec: null };
    var v = ML.vacations.filter(function (x) { return key >= x.from && key <= x.to; })[0];
    if (v) return { state: 'vacation', text: v.label + ' · 급식 없음', rec: null };
    if (ML.byDate[key]) return { state: 'ok', text: ML.byDate[key].dishes.map(function (d) { return d.n; }).join(' · '), rec: ML.byDate[key] };
    return { state: 'none', text: '급식 없음', rec: null };
  }
  var LINK_IC = {
    band: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg>',
    school: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9.5L12 4l8 5.5V20"/><path d="M9.5 20v-5h5v5"/><path d="M9 10.5h6"/></svg>',
    compass: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m15 9-1.8 4.2L9 15l1.8-4.2Z"/></svg>',
    doc: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4"/><path d="M10 12h4M10 15.5h4"/></svg>',
    clock: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    people: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 19a4.6 4.6 0 0 1 5-3.6"/></svg>',
    phone: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C9.8 19.4 4.6 14.2 4.5 6.1A1.5 1.5 0 0 1 5 4.5Z"/></svg>',
    prep: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m13.5 5.5 3 3"/></svg>'
  };

  /* ---------- 보호자 N:M 헬퍼 ---------- */
  function guardiansOf(sid) { return M.guardians[sid] || []; }
  function approvedG(sid) { return guardiansOf(sid).filter(function (g) { return g.state === 'approved'; }); }
  function pendingG(sid) { return guardiansOf(sid).filter(function (g) { return g.state === 'pending'; }); }
  function guardianLine(sid) {
    var gp = approvedG(sid);
    if (!gp.length) return '보호자 미연결';
    return gp.map(function (g) { return g.relation + (g.ackAt ? ' 확인' : ' 미확인'); }).join(' · ');
  }
  function familyDone(sid) { return approvedG(sid).some(function (g) { return !!g.ackAt; }); }
  function ackChipText(r, sid) {
    if (!r) return '';
    var gp = approvedG(sid);
    if (!gp.length) return '보호자 미연결';
    return gp.map(function (g) { return g.relation + ((r.acks && r.acks[g.relation]) ? ' ✓' : ' —'); }).join(' · ');
  }
  function pendingCountInScope() {
    var ids = {}; scopeStudents().forEach(function (s) { ids[s.id] = 1; });
    var n = 0;
    Object.keys(M.guardians).forEach(function (sid) { if (ids[sid]) n += pendingG(sid).length; });
    return n;
  }
  function pinAlertInScope() {
    var ids = {}; scopeStudents().forEach(function (s) { ids[s.id] = 1; });
    return PIN_ALERTS.filter(function (a) { return ids[a.studentId]; });
  }

  /* ---------- 학급별 독립 '우리 반' 허브 (급식·공지·시간표·주간학습·학사일정·링크) ----------
     parent.html V5 계약 1:1 — weekly.current{range,prep,rows[{day,date,subj,cont}]},
     classLinks[{id,name,href,icon}] + classSettings.phone, classCalendar = class_calendar_items */
  var hubCache = {};
  function noticesOf(clsId) { return M.notices.filter(function (n) { return n.classId === clsId; }); }
  function visibleNotices(clsId) {
    return noticesOf(clsId).filter(function (n) { return !n.hidden; })
      .slice().sort(function (x, y) { return String(y.updatedAt).localeCompare(String(x.updatedAt)); });
  }
  function hubOf(clsId) {
    if (!hubCache[clsId]) {
      var h = {
        timetable: clone(M.timetable), weekly: clone(M.weeklyLearning),
        calendar: clone(M.classCalendar.items), teacherSchedule: clone(M.teacherSchedule),
        links: clone(M.classLinks), settings: clone(M.classSettings)
      };
      if (clsId === 'cp1') {
        h.weekly.current.range = '12월 28일 ~ 1월 3일 · 파일럿';
        h.weekly.current.prep = '연필, 공책';
        h.weekly.current.rows = [
          { day: '월', date: '12.28', subj: '과학', cont: '1단원 동물의 생활 관찰하기' },
          { day: '수', date: '12.30', subj: '수학', cont: '2학기 1단원 곱셈 미리 보기' },
          { day: '금', date: '1.1', subj: '국어', cont: '낱말 카드 만들기' }
        ];
        h.calendar = [{ id: 'cal-p1', date: '2027-01-03', dateLabel: '1월 3일(일)', title: '파일럿 1회전 점검', dday: 'D-2' }];
        h.timetable.cells[0][0] = '과학';
        h.timetable.cells[4] = ['수학', '국어', '과학', '미술', '체육', '', ''];
      }
      hubCache[clsId] = h;
    }
    return hubCache[clsId];
  }

  /* ---------- 평가 헬퍼 ---------- */
  function scopeAssessments() {
    return M.assessments.filter(function (a) { return a.classId === state.classId; });
  }
  function curAssessment() {
    var id = state.test.assessmentId;
    if (!id) return null;
    return M.assessments.filter(function (a) { return a.id === id; })[0] || null;
  }
  function avgTxt(n) { var v = Math.round(n * 10) / 10; return String(v); }
  function statA(a) {
    var subs = (a.results || []).filter(function (r) { return r.submitted; });
    var gradedN = subs.filter(function (r) { return r.graded && r.manualPending === 0; }).length;
    var manual = subs.reduce(function (n, r) { return n + (r.manualPending || 0); }, 0);
    var sum = subs.reduce(function (n, r) { return n + (r.score || 0); }, 0);
    var ack = subs.filter(function (r) { return r.acks && (r.acks['엄마'] || r.acks['아빠']); }).length;
    return {
      size: a.size, submitted: subs.length, graded: gradedN, manual: manual,
      avg: subs.length ? sum / subs.length : 0, ack: ack, unsub: Math.max(0, a.size - subs.length)
    };
  }
  function itemWrongCount(a, no) {
    return (a.results || []).filter(function (r) { return r.submitted && r.wrongNos.indexOf(no) >= 0; }).length;
  }
  function worstOf(a) {
    return a.items.map(function (it) { return { no: it.no, wrong: itemWrongCount(a, it.no) }; })
      .sort(function (x, y) { return y.wrong - x.wrong; });
  }
  function mostWrongNos(a) {
    return worstOf(a).filter(function (x) { return x.wrong > 0; }).slice(0, 3).map(function (x) { return x.no; });
  }
  function canTogglePublish(r) { return !!(r && r.submitted && r.graded && r.manualPending === 0); }
  function canPublish(a) {
    var subs = (a.results || []).filter(function (r) { return r.submitted; });
    return subs.length > 0 && subs.every(function (r) { return r.graded && r.manualPending === 0; }) && subs.some(function (r) { return !r.published; });
  }
  function curResult() {
    var a = curAssessment();
    if (!a || !state.test.resultStudent) return null;
    return a.results.filter(function (r) { return r.studentId === state.test.resultStudent; })[0] || null;
  }
  function stChip(status) {
    var m = ST_META[status] || { label: status, s: 'draft' };
    return '<span class="st-chip" data-s="' + m.s + '">' + esc(m.label) + '</span>';
  }
  function subjectName(id) { return SUBJ_BY_ID[id] ? SUBJ_BY_ID[id].name : id; }

  /* =====================================================================
     v3.1 — PR #63(0085) 실계정 실연동 상태 · 변환 · 로더
     · Y 테스트 4종: teacher_create_assessment · teacher_publish_assessment ·
       teacher_list_assessments · teacher_get_assessment_results
     · 지급·회수 3종: teacher_grant_or_clawback · teacher_reverse_action · teacher_list_teacher_actions
     · 실계정(__YSYS_TEACHER_LIVE__)에서만 서버를 부른다. 데모/목 흐름은 건드리지 않는다.
     ===================================================================== */
  var LIVE_KIND_LABEL = { xp: 'XP', coin: '코인', star: '별', energy: '행동력', item: '아이템', pet: '펫', fx: '효과', room_unlock: '방 확장권' };
  var LIVE_SUPPORTED_KINDS = { xp: 1, coin: 1 };
  var LIVE_TEST = { classId: '', listLoaded: false, listLoading: false, listError: null, promise: null, resultsCache: {}, detailLoading: {}, publishing: {}, saving: false };
  var LIVE_GRANT = { classId: '', actions: [], loaded: false, loading: false, error: null, promise: null, balances: {}, busy: {}, reverseBusy: {} };
  function grantKindOf(c) { return (c && (c.kind || c.id)) || 'xp'; }
  function liveKindSupported(c) { return !!LIVE_SUPPORTED_KINDS[grantKindOf(c)]; }
  function liveKindLabel(kind) { return LIVE_KIND_LABEL[kind] || kind; }
  function liveQTypeLabel(q) { return q === 'mc' ? '객관식' : q === 'ox' ? 'OX' : q === 'short' ? '단답형' : q === 'number' ? '숫자' : String(q || ''); }
  function liveTimeShort(iso) {
    try {
      var d = new Date(iso); if (isNaN(d.getTime())) return String(iso || '');
      return new Intl.DateTimeFormat('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(d);
    } catch (e) { return String(iso || ''); }
  }
  function dbStatusToUi(s) { return s === 'open' ? 'open' : s === 'closed' ? 'closed' : s === 'archived' ? 'archived' : 'draft'; }
  function resetLiveTestStore(clsId) {
    LIVE_TEST = { classId: clsId, listLoaded: false, listLoading: false, listError: null, promise: null, resultsCache: {}, detailLoading: {}, publishing: {}, saving: false };
  }
  function resetLiveGrantStore(clsId) {
    LIVE_GRANT = { classId: clsId, actions: [], loaded: false, loading: false, error: null, promise: null, balances: {}, busy: {}, reverseBusy: {} };
  }
  function liveRenderHooks() {
    if (!liveServer()) return;
    if (state.tab === 'test') {
      ensureLiveAssessments(false);
      var a = curAssessment();
      if (state.test.view === 'detail' && a && a.live) ensureLiveResults(a.id);
    }
    if (state.tab === 'convenience' || state.tab === 'students') ensureLiveActions(false);
  }
  function liveAnswerKeyText(q) {
    var k = q.answer_key || {};
    var t = k.type || q.qtype;
    if (q.qtype === 'mc' || t === 'choice') {
      var v = Number(k.value);
      var mark = '①②③④⑤⑥'.charAt(Math.max(0, Math.min(5, v - 1))) || String(v);
      var ch = (q.choices && q.choices[v - 1] != null) ? (' ' + q.choices[v - 1]) : '';
      return mark + ch;
    }
    if (q.qtype === 'ox' || t === 'ox') return k.value ? 'O' : 'X';
    if (q.qtype === 'short' || t === 'short') return Array.isArray(k.accepted) ? k.accepted.join(' / ') : '';
    if (q.qtype === 'number' || t === 'number') return String(k.value) + (Number(k.tolerance) ? ' (±' + k.tolerance + ')' : '');
    return '';
  }
  function liveAssessmentToUi(ra, prev) {
    var cls = CLASS_BY_ID[ra.class_id] || null;
    var mins = Math.max(1, Math.round((Number(ra.time_limit_sec) || 1200) / 60));
    var a = {
      id: ra.assessment_id, live: true, db: ra,
      classId: ra.class_id, className: cls ? cls.name : '',
      type: TYPE_NAME[ra.kind] ? ra.kind : 'unit',
      subject: ra.subject, publisher: ra.publisher_key || 'common',
      unitIdx: 0, unit: '',
      title: ra.title || '', status: dbStatusToUi(ra.status),
      questions: Number(ra.question_count) || 0, minutes: mins,
      submitted: Number(ra.submitted_count) || 0,
      size: ra.student_count != null ? Number(ra.student_count) : classCount(ra.class_id),
      gradedCount: Number(ra.submitted_count) || 0, manualPending: 0, ackCount: 0, avg: 0,
      publishedAt: ra.published_at ? liveTimeShort(ra.published_at) : null,
      revisionNo: 1, remainingMin: 0,
      openAt: ra.open_at ? liveTimeShort(ra.open_at) : '',
      items: [], results: [], mostWrong: [],
      rewardXp: Number(ra.reward_xp) || 0, rewardCoin: Number(ra.reward_coin) || 0,
      detailLoaded: false
    };
    if (prev && prev.live) {
      a.items = prev.items || []; a.results = prev.results || [];
      a.avg = prev.avg || 0; a.detailLoaded = !!prev.detailLoaded;
      if (prev._accepted) a._accepted = prev._accepted;
    }
    return a;
  }
  function mergeLiveResults(a, res) {
    var ra = res.assessment || {};
    var sum = res.summary || {};
    if (res.assessment) { a.title = ra.title || a.title; a.status = dbStatusToUi(ra.status); a.db = ra; }
    if (sum.student_count != null) a.size = Number(sum.student_count);
    if (sum.submitted_count != null) a.submitted = Number(sum.submitted_count);
    a.questions = Array.isArray(res.questions) ? res.questions.length : a.questions;
    a.avg = sum.avg_score == null ? 0 : Number(sum.avg_score);
    a.maxScore = Number(sum.max_score) || 0;
    a.items = (res.questions || []).map(function (q) {
      var ans = liveAnswerKeyText(q);
      return {
        no: Number(q.seq) || 0, kind: q.qtype === 'number' ? 'math_num' : q.qtype, typeLabel: liveQTypeLabel(q.qtype),
        prompt: esc(q.prompt || ''), choices: q.choices || null, points: Number(q.points) || 0,
        answerText: ans, answerHTML: esc(ans), concept: subjectName(a.subject), expl: q.explanation || '',
        manual: false, dbQuestionId: q.question_id, answerKey: q.answer_key || null,
        /* v3.3 전방 호환: 서버가 지문·그래프를 실어 보내면 그대로 안전 렌더한다(없으면 null → 기존과 동일) */
        passage: q.passage != null ? q.passage : (q.passage_text != null ? q.passage_text : null),
        chartSvg: q.chartSvg != null ? q.chartSvg : (q.chart_svg != null ? q.chart_svg : null),
        chartData: q.chartData != null ? q.chartData : (q.chart_data != null ? q.chart_data : null)
      };
    });
    a.results = (res.results || []).map(function (r) {
      var wrongNos = (r.items || []).filter(function (it) { return it.verdict !== 'correct'; }).map(function (it) { return Number(it.seq) || 0; });
      return {
        live: true, resultId: r.result_id, studentId: r.student_id, num: r.student_no, name: r.student_name,
        submitted: true, score: r.score, total: r.max_score, wrongNos: wrongNos, wrongCount: r.wrong_count,
        graded: true, manualPending: 0, published: false, revisionNo: r.attempt_no || 1, recalled: false,
        retried: 0, retryCorrect: 0, comment: '', acks: {}, items: r.items || [], review: r.review || [],
        submittedAt: r.submitted_at || null, rewardLedgerId: r.reward_ledger_id == null ? null : r.reward_ledger_id
      };
    });
    a.detailLoaded = true;
    a.mostWrong = mostWrongNos(a);
  }
  function applyLiveAssessmentList(res) {
    var clsId = state.classId;
    var prevById = {};
    M.assessments.forEach(function (a) { if (a.live) prevById[a.id] = a; });
    var next = (Array.isArray(res.assessments) ? res.assessments : []).map(function (ra) {
      return liveAssessmentToUi(ra, prevById[ra.assessment_id] || null);
    });
    M.assessments = M.assessments.filter(function (a) { return !(a.live && a.classId === clsId); }).concat(next);
    var keep = {};
    next.forEach(function (a) { keep[a.id] = 1; });
    Object.keys(LIVE_TEST.resultsCache).forEach(function (id) { if (!keep[id]) delete LIVE_TEST.resultsCache[id]; });
    next.forEach(function (a) {
      var c = LIVE_TEST.resultsCache[a.id];
      if (c && c.loaded && c.data) mergeLiveResults(a, c.data);
    });
  }
  function ensureLiveAssessments(force) {
    if (!liveServer()) return Promise.resolve();
    if (LIVE_TEST.classId !== state.classId) resetLiveTestStore(state.classId);
    if (!state.classId) return Promise.resolve();
    if (LIVE_TEST.listLoading) return LIVE_TEST.promise || Promise.resolve();
    if (LIVE_TEST.listLoaded && !force) return Promise.resolve();
    var S = srv();
    if (!S || !S.api || typeof S.api.listAssessments !== 'function') return Promise.resolve();
    LIVE_TEST.listLoading = true;
    if (force) { LIVE_TEST.listLoaded = false; LIVE_TEST.listError = null; }
    LIVE_TEST.promise = S.api.listAssessments(state.classId, null).then(function (res) {
      LIVE_TEST.listLoading = false; LIVE_TEST.promise = null; LIVE_TEST.listLoaded = true;
      if (res && res.ok !== false) { LIVE_TEST.listError = null; applyLiveAssessmentList(res); }
      else LIVE_TEST.listError = res || { ok: false, code: 'error' };
      if (state.tab === 'test') render();
    }, function () {
      LIVE_TEST.listLoading = false; LIVE_TEST.promise = null; LIVE_TEST.listLoaded = true;
      LIVE_TEST.listError = { ok: false, code: 'network_error' };
      if (state.tab === 'test') render();
    });
    return LIVE_TEST.promise;
  }
  function ensureLiveResults(aid, force) {
    if (!liveServer() || !aid) return;
    if (LIVE_TEST.classId !== state.classId) resetLiveTestStore(state.classId);
    var c = LIVE_TEST.resultsCache[aid];
    if (c && c.loaded && !force) return;
    if (LIVE_TEST.detailLoading[aid]) return;
    var S = srv(); if (!S || !S.api || typeof S.api.getAssessmentResults !== 'function') return;
    if (force) delete LIVE_TEST.resultsCache[aid];
    LIVE_TEST.detailLoading[aid] = true;
    S.api.getAssessmentResults(aid).then(function (res) {
      LIVE_TEST.detailLoading[aid] = false;
      if (res && res.ok !== false) {
        LIVE_TEST.resultsCache[aid] = { loaded: true, data: res };
        var a = M.assessments.filter(function (x) { return x.id === aid; })[0];
        if (a) mergeLiveResults(a, res);
      } else {
        LIVE_TEST.resultsCache[aid] = { loaded: true, error: res || { ok: false, code: 'error' } };
      }
      if (state.tab === 'test') render();
    }, function () {
      LIVE_TEST.detailLoading[aid] = false;
      LIVE_TEST.resultsCache[aid] = { loaded: true, error: { ok: false, code: 'network_error' } };
      if (state.tab === 'test') render();
    });
  }
  function livePublishNow(aid, mode) {
    if (!aid || LIVE_TEST.publishing[aid]) return;
    var S = srv(); if (!S || !S.api || typeof S.api.publishAssessment !== 'function') { toast('서버 연결을 준비하지 못했어요'); return; }
    LIVE_TEST.publishing[aid] = true;
    render();
    S.api.publishAssessment(aid, mode).then(function (res) {
      delete LIVE_TEST.publishing[aid];
      if (res && res.ok !== false) {
        var changed = res.changed !== false;
        if (res.assessment) {
          var a = M.assessments.filter(function (x) { return x.id === aid; })[0];
          if (a) { a.status = dbStatusToUi(res.assessment.status); a.db = res.assessment; }
          var c = LIVE_TEST.resultsCache[aid];
          if (c && c.loaded && c.data) c.data.assessment = res.assessment;
        }
        toast(mode === 'close' ? (changed ? '평가를 마감했어요' : '이미 마감된 평가예요') : (changed ? '평가를 게시했어요' : '이미 게시 중이에요'));
        var p = ensureLiveAssessments(true);
        if (p && p.then) p.then(function () { render(); });
        render();
      } else {
        render();
        toast((mode === 'close' ? '마감하지 못했어요' : '게시하지 못했어요') + ' · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
      }
    }, function () {
      delete LIVE_TEST.publishing[aid];
      render();
      toast('서버에 연결하지 못했어요 · ' + SRV_MSG.network_error);
    });
  }
  function setLiveBalances(results) {
    (results || []).forEach(function (r) {
      if (!r || !r.student_id) return;
      var after = r.after || r.wallet || r.before;
      if (after && typeof after === 'object') LIVE_GRANT.balances[r.student_id] = { xp: Number(after.xp) || 0, coins: Number(after.coins) || 0 };
    });
  }
  function ensureLiveActions(force) {
    if (!liveServer()) return Promise.resolve();
    if (LIVE_GRANT.classId !== state.classId) resetLiveGrantStore(state.classId);
    if (!state.classId) return Promise.resolve();
    if (LIVE_GRANT.loading) return LIVE_GRANT.promise || Promise.resolve();
    if (LIVE_GRANT.loaded && !force) return Promise.resolve();
    var S = srv(); if (!S || !S.api || typeof S.api.listTeacherActions !== 'function') return Promise.resolve();
    LIVE_GRANT.loading = true;
    if (force) { LIVE_GRANT.loaded = false; LIVE_GRANT.error = null; }
    LIVE_GRANT.promise = S.api.listTeacherActions(state.classId, 50).then(function (res) {
      LIVE_GRANT.loading = false; LIVE_GRANT.promise = null; LIVE_GRANT.loaded = true;
      if (res && res.ok !== false) {
        LIVE_GRANT.error = null;
        LIVE_GRANT.actions = Array.isArray(res.actions) ? res.actions : [];
        /* 오래된 기록부터 after 스냅샷을 덮어써 학생별 마지막 잔액(서버 기록 기준)을 안다 */
        LIVE_GRANT.actions.slice().reverse().forEach(function (x) {
          if (x && x.student_id && x.supported && x.after) LIVE_GRANT.balances[x.student_id] = { xp: Number(x.after.xp) || 0, coins: Number(x.after.coins) || 0 };
        });
      } else {
        LIVE_GRANT.error = res || { ok: false, code: 'error' };
      }
      if (state.tab === 'convenience' || state.tab === 'students') render();
    }, function () {
      LIVE_GRANT.loading = false; LIVE_GRANT.promise = null; LIVE_GRANT.loaded = true;
      LIVE_GRANT.error = { ok: false, code: 'network_error' };
      if (state.tab === 'convenience' || state.tab === 'students') render();
    });
    return LIVE_GRANT.promise;
  }
  function actionVerbLabel(a) { return a.action === 'clawback' ? '자유 회수' : a.action === 'reverse' ? '되돌리기' : '자유 지급'; }
  function liveActionRowHTML(a) {
    var kind = a.asset_kind || '';
    var mag = Math.abs(Number(a.delta) || 0) || Math.abs(Number(a.requested_delta) || 0);
    var sign = a.action === 'clawback' ? '−' : a.action === 'reverse' ? (Number(a.delta) < 0 ? '−' : '+') : '+';
    var deltaTxt = a.supported ? ((Number(a.delta) > 0 ? '+' : '') + Number(a.delta)) : ('±0 (요청 ' + sign + mag + ')');
    var name = a.student_name || (a.student_no != null ? ('학생 ' + a.student_no) : '학생');
    var chips = '';
    if (!a.supported) chips += '<span class="live-chip warn">지갑 없음(기록됨)</span>';
    else if (a.reversed_at) chips += '<span class="live-chip">되돌림</span>';
    if (a.action === 'reverse') chips += '<span class="live-chip">되돌리기</span>';
    var bal = '';
    if (a.supported && a.before && a.after) {
      var kk = kind === 'xp' ? 'xp' : 'coins';
      bal = ' <span class="live-bal">' + esc(liveKindLabel(kind)) + ' ' + esc(String(a.before[kk])) + ' → ' + esc(String(a.after[kk])) + '</span>';
    }
    var undo = (a.supported && a.applied && !a.reversed_at && a.action !== 'reverse' && !a.reverse_of)
      ? '<button type="button" class="mini-btn audit-undo" data-action="live-action-undo" data-id="' + esc(a.action_id) + '"' + (LIVE_GRANT.reverseBusy[a.action_id] ? ' disabled' : '') + '>' + (LIVE_GRANT.reverseBusy[a.action_id] ? '되돌리는 중…' : '되돌리기') + '</button>' : '';
    return '<div class="audit-row live-action-row' + ((a.reversed_at || !a.supported) ? ' undone' : '') + '" data-action-id="' + esc(a.action_id) + '" data-kind="' + esc(kind) + '" data-supported="' + (a.supported ? 'true' : 'false') + '">' +
      '<div class="audit-top"><span class="actor-badge teacher">교사</span><b class="audit-act">' + esc(actionVerbLabel(a)) + ' · ' + esc(liveKindLabel(kind)) + ' ' + esc(deltaTxt) + '</b><time class="audit-at tnum">' + esc(liveTimeShort(a.created_at)) + '</time>' + undo + '</div>' +
      '<div class="audit-detail">' + esc(name) + (a.reason ? ' · ' + esc(a.reason) : '') + bal + (chips ? ' ' + chips : '') + '</div></div>';
  }
  function liveActionUndo(actionId) {
    if (!actionId || LIVE_GRANT.reverseBusy[actionId]) return;
    var row = LIVE_GRANT.actions.filter(function (x) { return x.action_id === actionId; })[0] || null;
    var S = srv(); if (!S || !S.api || typeof S.api.reverseAction !== 'function') { toast('서버 연결을 준비하지 못했어요'); return; }
    LIVE_GRANT.reverseBusy[actionId] = true;
    render();
    S.api.reverseAction(actionId, null).then(function (res) {
      delete LIVE_GRANT.reverseBusy[actionId];
      if (res && res.ok !== false) {
        if (row && row.student_id && res.after) LIVE_GRANT.balances[row.student_id] = { xp: Number(res.after.xp) || 0, coins: Number(res.after.coins) || 0 };
        var d = Number(res.delta) || 0;
        var msg = res.applied === false ? '되돌릴 잔액이 없어 기록만 남겼어요(잔액 변화 0)' : ('되돌렸어요 · ' + liveKindLabel(row ? row.asset_kind : '') + ' ' + (d > 0 ? '+' : '') + d + (res.clamped ? ' (0 하한)' : ''));
        toast(msg);
        var p = ensureLiveActions(true);
        if (p && p.then) p.then(function () { render(); });
        render();
      } else {
        if (res && String(res.code || '') === 'already_reversed') ensureLiveActions(true);
        render();
        toast('되돌리지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
      }
    }, function () {
      delete LIVE_GRANT.reverseBusy[actionId];
      render();
      toast('되돌리지 못했어요 · ' + SRV_MSG.network_error);
    });
  }

  /* =====================================================================
     CHROME (사이드바 · 상단바 · 하단 탭)
     ===================================================================== */
  function launcherLinksHTML(cls) {
    return M.launchers.map(function (l) {
      return '<a class="' + cls + '" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(l.name) + ' (새 탭)">' + esc(l.short) + '</a>';
    }).join('');
  }
  function renderChrome() {
    document.documentElement.setAttribute('data-tabcolor', state.tab);
    var appEl = document.querySelector('.app');
    var noClass = !M.classes.length;
    if (appEl) appEl.classList.toggle('onboard', noClass);
    if (noClass) {
      /* v3.0 — 학급이 아직 없을 땐 8탭 관리판 대신 첫 학급 만들기 카드 1장 */
      $('#sidebar').innerHTML = '';
      $('#tabbar').innerHTML = '';
      var tt0 = M.teacher || { name: '선생님', role: '교사' };
      $('#topbar').innerHTML = '<div class="ob-topbrand"><span class="brand-mark">Y</span><span>교사실</span></div>' +
        '<div class="top-actions"><span class="account ob-account"><span class="avatar" aria-hidden="true">' + esc((tt0.name || '선').charAt(0)) + '</span><span class="account-name">' + esc(tt0.name || '') + '</span><span class="role">' + esc(tt0.role || '') + '</span></span></div>';
      return;
    }
    var sb = '<div class="brand"><div class="brand-mark">Y</div><div class="brand-name">교사실</div></div><nav class="nav" aria-label="교사실 메뉴">';
    sb += TABS.map(function (t) {
      return '<button type="button" class="nav-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '"' + (state.tab === t.id ? ' aria-current="page"' : '') + '>' + ICONS[t.icon] + '<span>' + t.label + '</span></button>';
    }).join('');
    sb += '</nav>';
    $('#sidebar').innerHTML = '<div class="sidebar-in">' + sb + '</div>';

    var tb = $('#tabbar');
    /* v2.8: 모바일 하단 탭바 = 더보기 없이 8탭 한 줄 가로 스와이프(오늘·우리 반·Y 테스트·도구·학생·피드백·수업 설정·편의·관리·학년도) */
    tb.innerHTML = TABS.map(function (t) {
      return '<button type="button" class="tab-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '"' + (state.tab === t.id ? ' aria-current="page"' : '') + '>' + ICONS[t.icon] + '<span class="tab-label">' + esc(t.short || t.label) + '</span></button>';
    }).join('');
    /* 현재 활성 탭이 네비 가운데 오도록 가로 스크롤 위치를 맞춘다(문서 스크롤은 건드리지 않음) */
    var onT = tb.querySelector('.tab-item.on');
    if (onT && tb.scrollWidth > tb.clientWidth + 1) {
      var tr = tb.getBoundingClientRect(), ar = onT.getBoundingClientRect();
      var delta = (ar.left + ar.width / 2) - (tr.left + tr.width / 2);
      tb.scrollLeft = Math.max(0, Math.min(tb.scrollWidth - tb.clientWidth, tb.scrollLeft + delta));
    }

    var pills = '<div class="class-pills" aria-label="학급">';
    M.classes.forEach(function (c) {
      pills += '<button type="button" class="class-pill' + (state.classId === c.id ? ' on' : '') + '" data-class="' + c.id + '" title="' + esc(scopeLabel(c.id)) + '">' + esc(c.name) + '<span class="cnt">' + classCount(c.id) + '명</span></button>';
    });
    /* v3.2 — PC 알약 스위처에도 학급 메뉴(드롭다운 시트)를 여는 작은 펼침 버튼을 둔다. 새 학급 만들기는 시트 맨 아래 1줄 */
    pills += '<button type="button" class="class-more" data-action="class-open" aria-label="학급 메뉴" title="학급 메뉴">' + ICONS.chevDown + '</button>';
    pills += '</div>';

    var curC = CLASS_BY_ID[state.classId] || M.classes[0];
    var curName = curC.fullName || curC.name;
    var curCnt = classCount(curC.id) + '명';
    var classBtn = '<button type="button" class="class-btn" data-action="class-open"><b>' + esc(curName) + '</b><span>' + curCnt + '</span>' + ICONS.chevDown + '</button>';

    var t = M.teacher;
    $('#topbar').innerHTML = classBtn + pills +
      '<div class="top-actions">' +
      '<button type="button" class="account" data-action="account-open" aria-label="계정 메뉴"><span class="avatar" aria-hidden="true">' + esc(t.name.charAt(0)) + '</span><span class="account-name">' + esc(t.name) + '</span><span class="role">' + esc(t.role) + '</span></button>' +
      '<button type="button" class="ai-btn" data-action="ai-open">' + ICONS.sparkle + '<span>AI 한마디</span></button>' +
      '</div>';
  }

  /* =====================================================================
     ① 오늘 — '오늘의 개요'만 (다이어트)
     · 핵심 요약 3카드 · 지금 확인할 것 2~3줄 · 바로가기 칩 · 오늘 한눈에 보기(상위 5명)
     · 급식·런처·우리 반 안내·학생 22명 명단은 각자의 탭으로 이사
     ===================================================================== */
  function subjectSegHTML() {
    return '<div class="subject-seg" role="tablist" aria-label="과목">' + M.subjects.map(function (sb) {
      var on = sb.id === state.subject;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-subject="' + sb.id + '">' + sb.name + '</button>';
    }).join('') + '</div>';
  }
  function openNowAssessment() {
    return scopeAssessments().filter(function (a) { return a.status === 'open'; })[0] || null;
  }
  function pilotTodayHTML() {
    var list = scopeStudents();
    var s = list[0];
    var a = M.assessments.filter(function (x) { return x.classId === state.classId; })[0];
    var wrong = a && a.results[0] ? a.results[0].wrongCount : 0;
    return '<div class="card pilot-card">' +
      '<div class="pilot-kicker">1인 파일럿 · 간편 모드</div>' +
      '<h2 class="pilot-title">' + esc(s ? s.name : '학생') + '</h2>' +
      '<div class="pilot-chips"><span class="chip-static">오늘 1회전</span><span class="chip-static">틀린 문제 ' + wrong + '개</span><span class="chip-static">틀린 문제만 다시 풀기</span></div>' +
      '<div class="pilot-acts"><button type="button" class="btn primary" data-action="pilot-start">시작</button>' +
      '<button type="button" class="btn soft" data-action="pilot-retry">틀린 문제만 다시 풀기</button></div>' +
      '</div>';
  }
  function confirmItems() {
    var items = [];
    var a = openNowAssessment();
    if (a) {
      var st = statA(a);
      items.push({ tone: 'blue', html: '지금 응시 중 · ' + esc(a.className + ' ' + subjectName(a.subject) + ' ' + a.unit) + ' · 제출 ' + countRatio(st.submitted, st.size, '명'), btn: '보기', act: 'test-open-now' });
    }
    var pend = pendingCountInScope();
    var pins = pinAlertInScope();
    if (pend > 0 || pins.length) {
      var bits = [];
      if (pend > 0) bits.push('새 보호자 연결 요청 ' + pend + '건');
      if (pins.length) bits.push('PIN 5회 실패 ' + pins.length + '명 (' + pins.map(function (x) { var s = STUD_BY_ID[x.studentId]; return s ? s.name : x.studentId; }).join(', ') + ')');
      items.push({ tone: 'red', html: esc(bits.join(' · ')) + ' <em class="cf-quiet">푸시 없음 · 조용한 알림</em>', btn: '보호자·QR 관리', act: 'guardian-open' });
    }
    var latest = visibleNotices(state.classId)[0];
    if (latest) {
      items.push({ tone: 'indigo', html: '새 공지 · ' + esc(latest.title) + (latest.revisionNo > 1 ? ' <span class="tag rev">r' + latest.revisionNo + ' 수정됨</span>' : '') + ' · <span class="cf-time">' + esc(isoLabel(latest.updatedAt)) + '</span>', btn: '우리 반', act: 'go-ourclass' });
    }
    return items;
  }
  function glanceTop(list) {
    var order = { need: 0, progress: 1, done: 2 };
    return list.map(function (s) {
      var st = studentStat(s, state.subject, configs[s.classId][state.subject]);
      return { s: s, st: st };
    }).sort(function (x, y) {
      var d = order[x.st.cat] - order[y.st.cat];
      return d !== 0 ? d : x.s.num - y.s.num;
    }).slice(0, 5);
  }
  /* ---------- 오늘 하단: 오늘 급식 1줄 · 이번 주 학습 안내 요약 · 다가오는 학사 일정 (v2.3) ---------- */
  function todayMealHTML() {
    var key = M.meals.todayKey;
    var m = mealOf(key);
    var main = m.state === 'ok' ? (m.rec.kcal + ' kcal · ' + m.text) : m.text;
    return '<section class="card flow-card today-meal" data-flow="meal">' +
      ocHead('오늘 급식', 'NEIS', '<button type="button" class="btn soft sm oc-head-btn" data-tab="ourclass">급식표 →</button>') +
      '<div class="tm-line ' + m.state + '"><b class="tm-date tnum">' + mealDateLabel(key) + '</b><span class="tm-text">' + esc(main) + '</span></div></section>';
  }

  function todayWeeklyHTML() {
    var cur = hubOf(state.classId).weekly.current;
    var open = foldOpen('weekly');
    var hasRows = !!(cur.rows && cur.rows.length);
    var body;
    if (!hasRows) {
      body = '<div class="oc-empty">아직 이번 주 학습 안내가 없어요</div>';
    } else if (open) {
      body = '<div class="tw-prep">' + LINK_IC.prep + '준비물 · ' + esc(cur.prep) + '</div>' + weeklyTableHTML(cur.rows);
    } else {
      var first = cur.rows && cur.rows[0];
      body = '<div class="fold-sum">' + LINK_IC.prep + '준비물 · ' + esc(cur.prep) +
        (first ? ' <i>·</i> ' + esc(first.day) + ' ' + esc(first.subj) + ' ' + esc(first.cont) + (cur.rows.length > 1 ? ' 외 ' + (cur.rows.length - 1) + '일' : '') : '') + '</div>';
    }
    return '<section class="card flow-card today-weekly' + (open ? '' : ' folded') + '" data-flow="weekly">' +
      '<div class="oc-head"><h2>이번 주 학습 안내</h2><span class="oc-meta">' + esc(cur.range || '이번 주') + '</span>' +
      '<span class="oc-head-r">' + (hasRows ? foldBtn('weekly') : '') + '<button type="button" class="btn soft sm oc-head-btn" data-tab="ourclass">우리 반 →</button></span></div>' +
      body + '</section>';
  }

  function todayCalHTML() {
    var todayKey = M.meals.todayKey;
    var items = hubOf(state.classId).calendar.filter(function (c) { return String(c.date || '') >= todayKey; })
      .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }).slice(0, 3);
    var open = foldOpen('cal');
    var rows = items.length ? items.map(function (c) {
      return '<li class="cal-item"><span class="cal-date">' + esc(c.dateLabel) + '</span><span class="cal-name">' + esc(c.title) + '</span><span class="cal-dday tnum">' + esc(c.dday) + '</span></li>';
    }).join('') : '<li class="oc-empty">다가오는 학사 일정이 없어요</li>';
    var sum = items.length
      ? '<div class="fold-sum"><span class="cal-date">' + esc(items[0].dateLabel) + '</span> ' + esc(items[0].title) + ' <b class="tnum">' + esc(items[0].dday) + '</b>' + (items.length > 1 ? ' <i>·</i> 외 ' + (items.length - 1) + '개' : '') + '</div>'
      : '<div class="fold-sum muted">다가오는 학사 일정이 없어요</div>';
    return '<section class="card flow-card today-cal' + (open ? '' : ' folded') + '" data-flow="cal">' +
      ocHead('다가오는 학사 일정', '학교 학사일정', '<span class="oc-head-r">' + foldBtn('cal') + '<button type="button" class="btn soft sm oc-head-btn" data-tab="ourclass">학사 일정 →</button></span>') +
      (open ? '<ul class="cal-list">' + rows + '</ul>' : sum) + '</section>';
  }
  function viewToday() {
    var list0 = scopeStudents();
    if (!list0.length && !isPilotClass()) return todayFirstStudentHTML();
    var pilot = isPilotClass();
    var head = '<div class="page-head"><div class="ph-left"><h1>오늘</h1><span class="page-date">' + esc(dateLabel()) + '</span></div>' + subjectSegHTML() + '</div>';
    var list = scopeStudents();
    var st = statsFor(list, state.subject);
    var rate = st.total ? Math.round(st.done / st.total * 100) : 0;

    var statsHTML = '<div class="stats">' +
      '<div class="stat"><div class="stat-label">오늘 완료율</div><div class="stat-value tnum">' + rate + '<small>%</small></div><div class="stat-sub tnum">' + st.total + '명 중 ' + st.done + '명</div><div class="stat-bar"><i style="width:' + rate + '%"></i></div></div>' +
      '<div class="stat"><div class="stat-label">진행 중</div><div class="stat-value tnum">' + st.progress + '<small>명</small></div><div class="stat-sub">시작은 했어요</div></div>' +
      '<div class="stat danger"><div class="stat-label">확인 필요</div><div class="stat-value tnum">' + st.need + '<small>명</small></div><div class="stat-sub">아직 시작 전</div></div>' +
      '</div>';

    var items = confirmItems();
    var confirmHTML = '<section class="card confirm-card"><div class="oc-head"><h2>지금 확인할 것</h2><span class="oc-meta tnum">' + items.length + '건</span></div>' +
      (items.length ? '<div class="confirm-list">' + items.map(function (it) {
        return '<div class="confirm-row"><span class="cf-dot ' + it.tone + '" aria-hidden="true"></span><span class="cf-text">' + it.html + '</span><button type="button" class="btn soft sm cf-btn" data-action="' + it.act + '">' + it.btn + '</button></div>';
      }).join('') + '</div>' : '<div class="oc-empty">지금 바로 처리할 일이 없어요</div>') +
      '<div class="quick-links" aria-label="바로가기">' +
      [['ourclass', '우리 반'], ['test', 'Y 테스트'], ['students', '학생·피드백'], ['tools', '교수·학습 도구']].map(function (q) {
        return '<button type="button" class="ql-chip" data-tab="' + q[0] + '">' + q[1] + '</button>';
      }).join('') +
      '<a class="ql-chip ql-chip--student" href="' + esc(studentRoomUrl()) + '" target="_blank" rel="noopener" title="학생실을 새 탭에서 열기 · 교사 미리보기(기록 저장 안 됨)">학생실 열기 ↗</a>' +
      '</div></section>';

    var top = glanceTop(list);
    var gchips = '';
    if (!pilot) {
      gchips = '<div class="glance-chips" aria-label="오늘 현황 요약">' +
        '<span class="gchip">전체 <b class="tnum">' + st.total + '</b></span>' +
        '<span class="gchip">안 했음 있음 <b class="tnum">' + st.todoAny + '</b></span>' +
        '<span class="gchip">진행 중 <b class="tnum">' + st.progress + '</b></span>' +
        '<span class="gchip">다 했음 <b class="tnum">' + st.done + '</b></span></div>';
    }
    var CAT_LABEL = { need: '안 했음', progress: '진행 중', done: '다 했음' };
    var CAT_KEY = { need: 'todo', progress: 'prog', done: 'done' };
    var rowsHTML = top.map(function (x) {
      return '<button type="button" class="glance-row" data-student="' + x.s.id + '">' +
        '<span class="snum">' + x.s.num + '</span><span class="glance-name">' + esc(x.s.name) + '</span>' +
        '<span class="st ' + CAT_KEY[x.st.cat] + '"><i></i>' + CAT_LABEL[x.st.cat] + '</span>' +
        '<span class="glance-prog">오늘 ' + countRatio(x.st.doneCount, x.st.totalEnabled, '개') + '</span></button>';
    }).join('');
    var glanceHTML = '<section class="card glance-card"><div class="oc-head"><h2>오늘 한눈에 보기</h2><span class="oc-meta">' + esc(subjectName(state.subject)) + ' · ' + esc(curClassName()) + '</span></div>' +
      gchips +
      '<div class="glance-list">' + rowsHTML + '</div>' +
      '<button type="button" class="btn soft glance-all" data-tab="students">전체 명단 보기 →</button></section>';

    var flowHTML = '<div class="today-flow">' + todayMealHTML() + todayWeeklyHTML() + todayCalHTML() + '</div>';
    var startHTML = cleanStartMode() ? startChecklistHTML() : '';
    return '<section class="page page-today' + (pilot ? ' is-pilot' : '') + '">' + head + startHTML + statsHTML + (pilot ? pilotTodayHTML() : '') + confirmHTML + glanceHTML + flowHTML + '</section>';
  }

  /* =====================================================================
     v3.0 — 첫 학급 만들기 온보딩 · 첫 학생 받기 · 3단계 시작 체크리스트
     ===================================================================== */
  function cleanLiveErrText(which, res) {
    var info = CLEAN_RPC[which];
    var where = which === 'createClass' ? '학급 만들기는' : '학생 등록은';
    if (res && res.__missing) {
      return where + ' 아직 서버에 연결되지 않았어요. 운영 DB에 ' + info.sig + ' RPC가 아직 없어요. 준비되면 이 버튼으로 바로 할 수 있어요.';
    }
    return where + ' 하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요');
  }
  function isMissingRpc(res) {
    if (!res) return false;
    var code = String(res.code || '');
    var msg = String(res.message || '');
    return code === 'PGRST202' || code === '404' || code === 'not_found' || /Could not find the function|does not exist|schema cache/i.test(msg);
  }
  function viewOnboard() {
    var grades = [3, 4, 5, 6].map(function (g) { return '<option value="' + g + '"' + (g === 3 ? ' selected' : '') + '>' + g + '학년</option>'; }).join('');
    return '<section class="page page-onboard">' +
      '<div class="ob-card">' +
      '<div class="ob-badge" aria-hidden="true">🌱</div>' +
      '<p class="ob-kicker">Y 시스템 교사실</p>' +
      '<h1 class="ob-title">첫 학급을 만들어 볼까요?</h1>' +
      '<p class="ob-sub">학급 이름과 학년만 정하면 바로 우리 반이 열려요.<br>학생 명단·공지·도구는 하나씩 천천히 채우면 돼요.</p>' +
      '<div class="ob-form" role="form" aria-label="첫 학급 만들기">' +
      '<label class="ob-field"><span>학급 이름</span><input id="obName" class="ob-in" type="text" maxlength="20" autocomplete="off" placeholder="예: 우리집" aria-label="학급 이름"></label>' +
      '<div class="ob-row">' +
      '<label class="ob-field"><span>학년</span><span class="sel-wrap"><select id="obGrade" class="sel" aria-label="학년">' + grades + '</select></span></label>' +
      '<label class="ob-field"><span>학기</span><span class="sel-wrap"><select id="obSemester" class="sel" aria-label="학기"><option value="1" selected>1학기</option><option value="2">2학기</option></select></span></label>' +
      '</div>' +
      '<button type="button" class="btn primary ob-submit" data-action="onboard-create">학급 만들기</button>' +
      '<p class="ob-msg" id="obMsg" role="alert" hidden></p>' +
      '</div>' +
      '<p class="ob-foot">' + (CLEAN_PARAM ? '미리 보기 모드 · 입력한 내용은 이 화면에서만 쓰여요' : '우리 반은 선생님 계정에만 보여요') + '</p>' +
      '</div></section>';
  }
  /* v3.2 — 첫 학급 만들기 재노출 방지: 학급 목록 로딩·오류 화면(온보딩 아님) */
  function viewClassLoading() {
    return '<section class="page page-onboard"><div class="ob-card ob-state-card" aria-busy="true">' +
      '<div class="ob-badge" aria-hidden="true">⏳</div>' +
      '<p class="ob-kicker">Y 시스템 교사실</p>' +
      '<h1 class="ob-title">학급을 불러오는 중…</h1>' +
      '<p class="ob-sub">선생님 계정에 연결된 학급을 확인하고 있어요.<br>잠시만 기다려 주세요.</p>' +
      '<div class="ob-spin" aria-hidden="true"></div>' +
      '</div></section>';
  }
  function viewClassLoadError(load) {
    var msg = srvErrMsg({ code: load && load.code }, '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.');
    return '<section class="page page-onboard"><div class="ob-card ob-state-card" role="alert">' +
      '<div class="ob-badge" aria-hidden="true">⚠️</div>' +
      '<p class="ob-kicker">Y 시스템 교사실</p>' +
      '<h1 class="ob-title">학급을 불러오지 못했어요</h1>' +
      '<p class="ob-sub">' + esc(msg) + '<br>학급을 새로 만들 필요 없어요. 잠시 뒤 다시 시도해 주세요.</p>' +
      '<button type="button" class="btn primary ob-submit ob-retry" data-action="class-load-retry">다시 시도</button>' +
      '</div></section>';
  }
  function retryClassLoad() {
    var S = srv();
    if (!S) { render(); return; }
    var p = (typeof S.retrySync === 'function') ? S.retrySync() : (typeof S.syncAll === 'function' ? S.syncAll() : null);
    render();   /* 곧바로 불러오는 중 화면 */
    if (p && typeof p.then === 'function') {
      p.then(function () { pullLiveState(); render(); }, function () { pullLiveState(); render(); });
    }
  }
  function todayFirstStudentHTML() {
    var head = '<div class="page-head"><div class="ph-left"><h1>오늘</h1><span class="page-date">' + esc(dateLabel()) + '</span></div></div>';
    return '<section class="page page-today page-first-stu">' + head + firstStudentCardHTML() +
      '<div class="fs-next"><h2>학생을 등록하면 바로 열려요</h2><div class="fs-next-grid">' +
      [['👋', '오늘', '완료율·확인할 것·한눈에 보기'], ['🙋', '학생·피드백', '명단·피드백·자유 지급·회수'], ['🧰', '교수·학습 도구', '자리 바꾸기·랜덤 뽑기·모둠·설문'], ['🗓', '우리 반', '공지·시간표·주간 학습 안내']].map(function (x) {
        return '<div class="fs-next-item"><span class="fs-next-ico" aria-hidden="true">' + x[0] + '</span><b>' + x[1] + '</b><span>' + x[2] + '</span></div>';
      }).join('') + '</div></div></section>';
  }
  function firstStudentCardHTML() {
    var cls = curClass();
    var cname = cls ? (cls.fullName || cls.name) : '';
    return '<div class="card fs-card" data-card="first-student">' +
      '<div class="fs-kicker">' + esc(cname) + ' · 0명</div>' +
      '<h2 class="fs-title">첫 학생을 받아 볼까요?</h2>' +
      '<p class="fs-sub">번호와 이름만 넣으면 우리 반이 바로 열려요. 예: 1번 · 우리 딸</p>' +
      '<div class="fs-form" role="form" aria-label="첫 학생 등록">' +
      '<label class="ob-field fs-no"><span>번호</span><input id="fsNo" class="ob-in tnum" type="number" inputmode="numeric" min="1" max="99" value="1" aria-label="학생 번호"></label>' +
      '<label class="ob-field fs-nm"><span>이름</span><input id="fsName" class="ob-in" type="text" maxlength="20" autocomplete="off" placeholder="예: 하늘" aria-label="학생 이름"></label>' +
      '<button type="button" class="btn primary fs-submit" data-action="student-add">학생 등록</button>' +
      '</div>' +
      '<p class="ob-msg" id="fsMsg" role="alert" hidden></p>' +
      '<div class="fs-steps-h">시작은 3단계</div>' +
      '<div class="sc sc-first">' + checklistStepsHTML(null, true) + '</div>' +
      '</div>';
  }
  function checklistStepsHTML(list, locked) {
    var st = list && list.length ? list[0] : null;
    var qrOn = !!(list && list.some(function (s) { return studentIssued(s); }));
    var invOn = !!(list && list.some(function (s) { return !!parentInviteToken(s); }));
    var step1 = '<div class="sc-step' + (st ? ' done' : ' on') + '" data-sc-step="1"><span class="sc-dot">' + (st ? ICONS.check : '1') + '</span>' +
      '<div class="sc-body"><b>학생 등록</b><p>' + (st ? esc(st.num + '번 ' + st.name) + ' 등록 완료' : '번호와 이름만 넣으면 돼요') + '</p></div></div>';
    var step2 = '<div class="sc-step' + (locked ? ' locked' : (qrOn ? ' done' : ' on')) + '" data-sc-step="2"><span class="sc-dot">' + (qrOn ? ICONS.check : '2') + '</span>' +
      '<div class="sc-body"><b>학생 QR · 4자리 PIN 안내장</b><p>' + (locked ? '학생을 등록하면 열려요' : (qrOn ? 'QR 발급 완료 · 가정통신문으로 인쇄할 수 있어요' : 'QR을 발급해 A4 가정통신문 1장으로 내요')) + '</p>' +
      (locked ? '' : '<div class="sc-acts">' +
        (qrOn ? '' : '<button type="button" class="btn soft sm" data-action="v30-issue-qr">QR 발급</button>') +
        '<button type="button" class="btn soft sm" data-action="v30-open-letter">가정통신문 보기</button></div>') + '</div></div>';
    var invUrl = '';
    if (!locked && invOn) { var su = list.filter(function (s) { return !!parentInviteToken(s); })[0]; invUrl = su ? parentInviteUrl(su) : ''; }
    var step3 = '<div class="sc-step' + (locked ? ' locked' : (invOn ? ' done' : ' on')) + '" data-sc-step="3"><span class="sc-dot">' + (invOn ? ICONS.check : '3') + '</span>' +
      '<div class="sc-body"><b>보호자 초대 링크</b><p>' + (locked ? '학생을 등록하면 열려요' : (invOn ? '초대 링크를 보호자에게 보내면 연결돼요' : '보호자에게 보낼 초대 링크를 만들어요')) + '</p>' +
      (locked ? '' : (invOn
        ? '<div class="sc-link"><span class="sc-url" data-invite-url>' + esc(invUrl.replace(/^https?:\/\//, '')) + '</span><button type="button" class="btn soft sm" data-action="v30-copy-invite">링크 복사</button></div>'
        : '<div class="sc-acts"><button type="button" class="btn soft sm" data-action="v30-invite">초대 링크 발급</button></div>')) + '</div></div>';
    return step1 + step2 + step3;
  }
  function checklistAllDone(list) {
    return !!(list && list.length && list.some(function (s) { return studentIssued(s); }) && list.some(function (s) { return !!parentInviteToken(s); }));
  }
  function startChecklistHTML() {
    var list = scopeStudents();
    if (!list.length) return '';
    if (state.startDismissed) return '';
    var done = 1 + (list.some(function (s) { return studentIssued(s); }) ? 1 : 0) + (list.some(function (s) { return !!parentInviteToken(s); }) ? 1 : 0);
    var allDone = checklistAllDone(list);
    return '<section class="card sc-card' + (allDone ? ' sc-complete' : '') + '" data-card="start-checklist">' +
      '<div class="sc-head"><h2>' + (allDone ? '우리 반 시작 준비 완료' : '우리 반 시작하기') + '</h2>' +
      (allDone ? '<button type="button" class="sc-dismiss" data-action="v30-dismiss-start">숨기기</button>' : '<span class="sc-meta tnum">' + done + '/3</span>') + '</div>' +
      '<div class="sc">' + checklistStepsHTML(list, false) + '</div></section>';
  }
  function showObMsg(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false; el.textContent = text;
  }
  function onboardCreate() {
    var nameEl = document.getElementById('obName');
    var name = (nameEl && nameEl.value || '').trim().slice(0, 20);
    if (!name) { showObMsg('obMsg', '학급 이름을 적어 주세요 · 예: 우리집'); if (nameEl) nameEl.focus(); return; }
    var grade = Number((document.getElementById('obGrade') || {}).value || 3);
    var sem = Number((document.getElementById('obSemester') || {}).value || 1);
    if (!liveServer()) {
      addLocalClass(name, grade, sem);
      render();
      toast('「' + name + '」 학급을 만들었어요');
      return;
    }
    var S = srv();
    if (!S || !S.api || !S.api.createClass) { showObMsg('obMsg', cleanLiveErrText('createClass', { __missing: true })); return; }
    showObMsg('obMsg', '');
    var btn = document.querySelector('[data-action="onboard-create"]');
    if (btn) { btn.disabled = true; btn.textContent = '만드는 중…'; }
    S.api.createClass(name, grade, sem).then(function (res) {
      if (res && res.ok !== false) {
        var rc = res['class'] || res.classRow || null;
        if (!rc) rc = { class_id: res.class_id, label: name, grade: grade, semester: sem, lecture_year: (M.year || 2027) };
        upsertLiveClass(rc);
        rebuildRegistry();
        state.classId = rc.class_id; state.settings.classId = rc.class_id; state.letterClassId = rc.class_id;
        state.settings.draft = null;
        saveLastClassId(rc.class_id);
        render();
        toast('「' + name + '」 학급을 만들었어요');
        var P = (S.syncAll && S.syncAll()) || null;
        if (P && P.then) P.then(function () { pullLiveState(); render(); }, function () {});
      } else if (isMissingRpc(res)) {
        if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; }
        showObMsg('obMsg', cleanLiveErrText('createClass', { __missing: true }));
      } else {
        if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; }
        showObMsg('obMsg', cleanLiveErrText('createClass', res));
      }
    }, function () { if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; } showObMsg('obMsg', '학급 만들기를 하지 못했어요 · 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'); });
  }
  /* v3.2 — 새 학급 만들기 모달 제출(1학급 이상일 때 드롭다운·학년도에서 연다) */
  function classAddSubmit() {
    var nameEl = document.getElementById('caName');
    var name = (nameEl && nameEl.value || '').trim().slice(0, 20);
    if (!name) { showObMsg('caMsg', '학급 이름을 적어 주세요 · 예: 우리집'); if (nameEl) nameEl.focus(); return; }
    var grade = Number((document.getElementById('caGrade') || {}).value || 3);
    var sem = Number((document.getElementById('caSemester') || {}).value || 1);
    if (!liveServer()) {
      addLocalClass(name, grade, sem);
      state.ui.classAddOpen = false;
      render();
      toast('「' + name + '」 학급을 만들었어요');
      return;
    }
    var S = srv();
    if (!S || !S.api || !S.api.createClass) { showObMsg('caMsg', cleanLiveErrText('createClass', { __missing: true })); return; }
    showObMsg('caMsg', '');
    var btn = document.querySelector('[data-action="class-add-submit"]');
    if (btn) { btn.disabled = true; btn.textContent = '만드는 중…'; }
    S.api.createClass(name, grade, sem).then(function (res) {
      if (res && res.ok !== false) {
        var rc = res['class'] || res.classRow || null;
        if (!rc) rc = { class_id: res.class_id, label: name, grade: grade, semester: sem, lecture_year: (M.year || 2027) };
        upsertLiveClass(rc);
        rebuildRegistry();
        state.classId = rc.class_id; state.settings.classId = rc.class_id; state.letterClassId = rc.class_id;
        state.settings.draft = null;
        state.ui.classAddOpen = false;
        saveLastClassId(rc.class_id);
        render();
        toast('「' + name + '」 학급을 만들었어요');
        var P = (S.syncAll && S.syncAll()) || null;
        if (P && P.then) P.then(function () { pullLiveState(); render(); }, function () {});
      } else if (isMissingRpc(res)) {
        if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; }
        showObMsg('caMsg', cleanLiveErrText('createClass', { __missing: true }));
      } else {
        if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; }
        showObMsg('caMsg', cleanLiveErrText('createClass', res));
      }
    }, function () { if (btn) { btn.disabled = false; btn.textContent = '학급 만들기'; } showObMsg('caMsg', '학급 만들기를 하지 못했어요 · 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'); });
  }
  function nextStudentNo(clsId) {
    var list = studentsOfClass(clsId), max = 0;
    list.forEach(function (s) { if (s.num > max) max = s.num; });
    return max + 1;
  }
  function studentAddSubmit() {
    var cls = curClass();
    if (!cls) return;
    var noEl = document.getElementById('fsNo');
    var nameEl = document.getElementById('fsName');
    var name = (nameEl && nameEl.value || '').trim().slice(0, 20);
    var no = Math.floor(Number(noEl && noEl.value));
    if (!no || no < 1 || no > 99) { showObMsg('fsMsg', '번호는 1~99 사이 숫자로 적어 주세요'); return; }
    if (!name) { showObMsg('fsMsg', '학생 이름을 적어 주세요'); if (nameEl) nameEl.focus(); return; }
    var dup = studentsOfClass(cls.id).filter(function (s) { return s.num === no; })[0];
    if (dup) { showObMsg('fsMsg', no + '번 자리에 이미 ' + dup.name + ' 학생이 있어요 · 다른 번호를 골라 주세요'); return; }
    if (!liveServer()) {
      var s = addLocalStudent(cls.id, no, name);
      render();
      toast(no + '번 ' + s.name + ' 학생을 등록했어요');
      return;
    }
    var S = srv();
    if (!S || !S.api || !S.api.addStudent) { showObMsg('fsMsg', cleanLiveErrText('addStudent', { __missing: true })); return; }
    showObMsg('fsMsg', '');
    var btn = document.querySelector('[data-action="student-add"]');
    if (btn) { btn.disabled = true; btn.textContent = '등록 중…'; }
    S.api.addStudent(cls.id, name, no).then(function (res) {
      if (res && res.ok !== false) {
        var st = res.student || res.studentRow || (res.student_id ? res : null);
        if (st && st.student_id) {
          upsertLiveStudent(cls, st);
          rebuildRegistry(); ensureSelection();
        }
        render();
        toast(no + '번 ' + name + ' 학생을 등록했어요');
        var P = (S.refreshClass && S.refreshClass(cls.id)) || (S.syncAll && S.syncAll()) || null;
        if (P && P.then) P.then(function () { pullLiveState(); render(); }, function () {});
      } else if (isMissingRpc(res)) {
        if (btn) { btn.disabled = false; btn.textContent = '학생 등록'; }
        showObMsg('fsMsg', cleanLiveErrText('addStudent', { __missing: true }));
      } else {
        if (btn) { btn.disabled = false; btn.textContent = '학생 등록'; }
        showObMsg('fsMsg', cleanLiveErrText('addStudent', res));
      }
    }, function () { if (btn) { btn.disabled = false; btn.textContent = '학생 등록'; } showObMsg('fsMsg', '학생 등록을 하지 못했어요 · 서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'); });
  }
  function addLocalStudent(clsId, num, name) {
    var c = CLASS_BY_ID[clsId];
    var s = {
      id: clsId + '-s' + num + '-' + Date.now().toString(36), classId: clsId, className: c ? c.name : '', grade: c ? c.grade : 3,
      num: num, name: name, pin: String(1000 + Math.floor(Math.random() * 9000)), qrToken: token4(), qrIssued: false,
      pinResetAt: null, extraLinks: 0, inviteRevoked: false, inviteIssued: false, subjects: emptySubjects(), feedback: [], local: true
    };
    M.students.push(s);
    rebuildRegistry();
    ensureSelection();
    state.students.selected = s.id;
    return s;
  }
  function checklistIssueQr() {
    var list = scopeStudents();
    var s = list.filter(function (x) { return !studentIssued(x); })[0] || list[0];
    if (!s) return;
    if (liveServer()) { reissueQR(s.id); return; }
    s.qrIssued = true;
    render();
    toast(s.name + ' 학생 QR을 발급했어요 · 이 QR은 한 번만 보여요');
  }
  function checklistInvite() {
    var list = scopeStudents();
    var s = list.filter(function (x) { return !parentInviteToken(x); })[0] || list[0];
    if (!s) return;
    if (liveServer()) {
      var S = srv();
      if (!S || !S.issueParentInvite) { toast('서버 연결을 준비하지 못했어요'); return; }
      S.issueParentInvite(s.classId, s, '보호자', { revoke_previous: false }).then(function (res) {
        if (res && res.ok !== false && S.inviteTokenOf && S.inviteTokenOf(s)) {
          s.extraLinks = (s.extraLinks || 0) + 1;
          render();
          toast('보호자 초대 링크를 만들었어요 · 링크를 복사해 보내세요');
        } else {
          render();
          toast('보호자 초대 링크를 만들지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
        }
      }, function () { render(); toast('보호자 초대 링크를 만들지 못했어요 · ' + SRV_MSG.network_error); });
      return;
    }
    s.inviteIssued = true;
    render();
    toast('보호자 초대 링크를 만들었어요 · 링크를 복사해 보내세요');
  }
  function checklistCopyInvite() {
    var list = scopeStudents();
    var s = list.filter(function (x) { return !!parentInviteToken(x); })[0];
    var url = s ? parentInviteUrl(s) : '';
    if (!url) { toast('먼저 초대 링크를 만들어 주세요'); return; }
    var ok = function () { toast('보호자 초대 링크를 복사했어요'); };
    var fail = function () { toast(url); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(ok, fail); return; }
      var ta = document.createElement('textarea'); ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var done = false; try { done = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      if (done) ok(); else fail();
    } catch (e) { fail(); }
  }

  /* =====================================================================
     ② 우리 반 — parent.html V5 '우리 반'과 1:1 대칭 (독립 탭)
     급식표 · 우리 반 시간표 · 선생님 공지 · 주간 학습 안내 · 학사 일정 · 학교 바로가기 + 대표전화
     ===================================================================== */
  function ocHead(title, meta, extra) {
    return '<div class="oc-head"><h2>' + esc(title) + '</h2>' + (meta ? '<span class="oc-meta">' + meta + '</span>' : '') + (extra || '') + '</div>';
  }
  function mealCardHTML() {
    var ML = M.meals, today = ML.todayKey;
    var t = mealOf(today);
    var week = ML.weekKeys.map(function (k) {
      var m = mealOf(k);
      return '<div class="meal-day' + (k === today ? ' today' : '') + '" data-meal-key="' + k + '">' +
        '<div class="md-top"><b>' + mealDateLabel(k) + '</b>' + (m.state === 'ok' ? '<span class="md-kcal tnum">' + m.rec.kcal + ' kcal</span>' : '') + '</div>' +
        (m.state === 'ok' ? '<div class="md-menu">' + esc(m.text) + '</div>' : '<div class="md-empty">' + esc(m.text) + '</div>') + '</div>';
    }).join('');
    var todayHTML = '<div class="meal-now' + (t.state === 'ok' ? '' : ' empty') + '">' +
      '<div class="mn-top"><span class="mn-date">' + mealDateLabel(today) + '</span><span class="mn-tag">' + esc(ML.tag) + '</span></div>' +
      '<div class="mn-main">' + (t.state === 'ok'
        ? '<b class="mn-kcal tnum">' + t.rec.kcal + ' kcal</b><span class="mn-menu">' + esc(t.text) + '</span>'
        : '<span class="mn-none">' + esc(t.text) + '</span>') + '</div></div>';
    return '<section class="card oc-card meal-card" data-table="neis_meals">' + ocHead('급식표', 'NEIS · ' + mealDateLabel(today)) + todayHTML +
      '<div class="meal-week" aria-label="이번 주 급식표">' + week + '</div>' +
      '<p class="oc-note-line">1.11(월)부터 겨울방학 · 급식 없음</p></section>';
  }
  function noticesCardHTML() {
    var oc = state.ourClass;
    var all = noticesOf(state.classId);
    var visible = visibleNotices(state.classId);
    var hiddenN = all.filter(function (n) { return n.hidden; }).length;
    var form = '';
    if (oc.noticeForm) {
      var d = oc.draft;
      form = '<div class="oc-form">' +
        '<input class="oc-in" type="text" data-oc-field="title" maxlength="40" placeholder="제목 (40자 이내)" value="' + esc(d.title) + '" aria-label="공지 제목">' +
        '<textarea class="oc-in oc-ta" data-oc-field="body" rows="3" placeholder="본문" aria-label="공지 본문">' + esc(d.body) + '</textarea>' +
        '<div class="oc-row"><div class="seg oc-aud" role="radiogroup" aria-label="공개 대상"><button type="button" role="radio" aria-checked="' + (d.audience === 'parent') + '" class="' + (d.audience === 'parent' ? 'on' : '') + '" data-oc-aud="parent">학부모</button><button type="button" role="radio" aria-checked="' + (d.audience === 'both') + '" class="' + (d.audience === 'both' ? 'on' : '') + '" data-oc-aud="both">공동(학생+학부모)</button></div>' +
        '<button type="button" class="oc-imp' + (d.important ? ' on' : '') + '" data-action="oc-important" role="switch" aria-checked="' + d.important + '"><i></i>중요 팝업</button></div>' +
        '<div class="oc-row oc-form-acts"><button type="button" class="mini-btn" data-action="oc-notice-cancel">취소</button><button type="button" class="btn primary sm oc-save" data-action="oc-notice-save">' + (oc.editId ? '수정 올리기' : '올리기') + '</button></div></div>';
    }
    var listHTML = visible.length ? visible.map(function (n) {
      return '<article class="oc-note" data-nid="' + n.id + '" data-iso="' + esc(n.updatedAt) + '">' +
        '<div class="ocn-top"><b>' + esc(n.title) + '</b>' +
        (n.important ? '<span class="tag imp">중요 팝업</span>' : '') +
        '<span class="tag">' + (n.audience === 'both' ? '공동' : '학부모') + '</span>' +
        (n.revisionNo > 1 ? '<span class="tag rev">r' + n.revisionNo + ' 수정됨</span>' : '') + '</div>' +
        '<p class="ocn-body">' + esc(n.body).replace(/\n/g, '<br>') + '</p>' +
        '<div class="ocn-foot"><time class="ocn-time" datetime="' + esc(n.updatedAt) + '">' + esc(isoLabel(n.updatedAt)) + '</time>' +
        '<span class="ocn-acts"><button type="button" data-action="oc-notice-edit" data-id="' + n.id + '">수정</button><button type="button" data-action="oc-notice-hide" data-id="' + n.id + '">숨김</button></span></div></article>';
    }).join('') : '<div class="oc-empty">아직 올라온 공지가 없어요</div>';
    return '<section class="card oc-card notice-card" data-table="class_notices">' + ocHead('선생님 공지', visible.length + '건', '<button type="button" class="btn soft sm oc-head-btn" data-action="oc-notice-new">' + ICONS.plus + '새 공지</button>') +

      form + '<div class="oc-list">' + listHTML + '</div>' +
      (hiddenN ? '<div class="oc-hidden-line">숨긴 공지 ' + hiddenN + '건 — 학부모 화면에 보이지 않아요</div>' : '') + '</section>';
  }
  function timetableCardHTML() {
    var hub = hubOf(state.classId);
    var tt = hub.timetable, oc = state.ourClass;
    var grid = '<div class="tt-grid" role="grid" aria-label="우리 반 시간표"><div class="tt-h" role="columnheader"></div>' + tt.days.map(function (d) { return '<div class="tt-h" role="columnheader">' + d + '</div>'; }).join('');
    for (var p = 0; p < tt.periods; p++) {
      grid += '<div class="tt-p">' + (p + 1) + '</div>';
      for (var dI = 0; dI < tt.days.length; dI++) {
        var val = tt.cells[dI][p] || '';
        var on = oc.ttPick && oc.ttPick.d === dI && oc.ttPick.p === p;
        grid += '<button type="button" class="tt-cell' + (on ? ' on' : '') + (val ? '' : ' empty') + '" data-tt-cell="' + dI + '-' + p + '" aria-label="' + tt.days[dI] + '요일 ' + (p + 1) + '교시 ' + (val || '비어 있음') + '">' + esc(val || '+') + '</button>';
      }
    }
    grid += '</div>';
    var pal = '<div class="tt-palette">' + M.ttSubjects.map(function (s) {
      return '<button type="button" class="pal-btn" data-tt-subj="' + esc(s.label) + '">' + esc(s.label) + '</button>';
    }).join('') + '<button type="button" class="pal-btn" data-tt-subj="">지우기</button></div>';
    return '<section class="card oc-card tt-card" data-table="class_timetable">' + ocHead('우리 반 시간표', '월~금 · 7교시') + grid +
      (oc.ttPick ? '<div class="tt-pal-label">' + tt.days[oc.ttPick.d] + '요일 ' + (oc.ttPick.p + 1) + '교시 → 과목 선택</div>' + pal : '<div class="tt-pal-label muted">칸을 누르면 과목을 고칠 수 있어요</div>') +
      '<div class="oc-foot-row"><button type="button" class="btn soft" data-action="oc-tt-copy">지난 시간표 복사</button><button type="button" class="btn primary" data-action="oc-tt-save">저장</button></div>' + localOnlyNote() + '</section>';
  }
  function ttSheetHTML() {
    if (!state.ourClass.ttSheet || !state.ourClass.ttPick) return '';
    var tt = hubOf(state.classId).timetable, pick = state.ourClass.ttPick;
    var cur = tt.cells[pick.d][pick.p] || '';
    var btns = M.ttSubjects.map(function (s) {
      var on = cur === s.label;
      return '<button type="button" class="tt-sh-btn' + (on ? ' on' : '') + '" data-tt-subj="' + esc(s.label) + '">' + esc(s.label) + '</button>';
    }).join('') + '<button type="button" class="tt-sh-btn clear' + (cur ? '' : ' on') + '" data-tt-subj="">지우기</button>';
    return '<div class="sheet tt-sheet" data-overlay="tt"><div class="backdrop" data-action="tt-sheet-close"></div>' +
      '<aside class="sheet-panel tt-sh-panel" role="dialog" aria-modal="true" aria-label="과목 선택">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + tt.days[pick.d] + '요일 ' + (pick.p + 1) + '교시' + (cur ? ' · 지금 ' + esc(cur) : ' · 비어 있음') + '</div><h2 class="sheet-name">무슨 과목을 넣을까요?</h2></div>' +
      '<button type="button" class="icon-btn" data-action="tt-sheet-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="tt-sh-grid">' + btns + '</div>' +
      '</aside></div>';
  }
  function weeklyTableHTML(rows) {
    return '<table class="wl-table" aria-label="주간 학습 안내 표"><thead><tr><th scope="col">요일</th><th scope="col">과목</th><th scope="col">학습 내용</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row"><b>' + esc(r.day) + '</b><small>' + esc(r.date) + '</small></th><td><span class="subj">' + esc(r.subj) + '</span></td><td class="wl-cont">' + esc(r.cont) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  function weeklyCardHTML() {
    var oc = state.ourClass, wl = hubOf(state.classId).weekly;
    var cur = wl.current;
    var hasRows = !!(cur.rows && cur.rows.length);
    var pub = hasRows
      ? '<div class="wl-pub" aria-label="학부모 공개 표"><div class="wl-range"><b>' + esc(cur.range) + '</b><span class="wl-prep">' + LINK_IC.prep + '준비물 · ' + esc(cur.prep) + '</span></div>' + weeklyTableHTML(cur.rows) + '</div>'
      : '<div class="oc-empty wl-empty">아직 이번 주 학습 안내가 없어요 · 아래 교사 편집에 월~금 내용을 적고 저장하면 학부모실에 보여요</div>';
    var modeSeg = '<div class="seg wl-mode" role="tablist" aria-label="주간 학습 입력 방식"><button type="button" role="tab" aria-selected="' + (oc.weeklyMode === 'direct') + '" class="' + (oc.weeklyMode === 'direct' ? 'on' : '') + '" data-weekly-mode="direct">직접 입력</button><button type="button" role="tab" aria-selected="' + (oc.weeklyMode === 'drive') + '" class="' + (oc.weeklyMode === 'drive' ? 'on' : '') + '" data-weekly-mode="drive">Drive에서 가져오기</button></div>';
    var body;
    if (oc.weeklyMode === 'drive') {
      var files = wl.driveFiles.map(function (f) {
        return '<button type="button" class="drive-file' + (oc.driveFile === f.id ? ' on' : '') + '" data-drive-file="' + f.id + '"><span>' + esc(f.name) + '</span><span class="df-meta">' + esc(f.meta) + '</span></button>';
      }).join('');
      if (!files) files = '<div class="oc-empty sm">불러올 Drive 파일이 없어요</div>';
      var conv = '';
      if (oc.driveFile) {
        conv = '<div class="conv-preview"><div class="conv-title">변환 미리보기 · HWPX/PDF → 표 데이터 (행 5)</div>' +
          '<table class="conv-table"><thead><tr><th>요일</th><th>과목</th><th>학습 내용</th></tr></thead><tbody>' +
          wl.converted.map(function (c) { return '<tr><td>' + esc(c.day) + '</td><td>' + esc(c.subj) + '</td><td>' + esc(c.cont) + '</td></tr>'; }).join('') +
          '</tbody></table><button type="button" class="btn primary sm" data-action="oc-drive-apply">이 표로 반영</button></div>';
      }
      body = '<div class="drive-box"><div class="drive-folder">📁 지정 폴더 · ' + esc(wl.driveFolder) + ' <em class="drive-only">교사 전용</em></div>' + files + conv + '</div>';
    } else {
      var eRows = hasRows ? cur.rows : blankWeekRows();
      var editRows = eRows.map(function (r, i) {
        return '<div class="wl-row"><span class="wl-day">' + esc(r.day) + '</span><span class="wl-date">' + esc(r.date) + '</span>' +
          '<input class="wl-subj-in" type="text" data-wl-cell="' + i + ':subj" value="' + esc(r.subj) + '" aria-label="' + esc(r.day) + '요일 과목" placeholder="과목">' +
          '<input class="wl-line" type="text" data-wl-cell="' + i + ':cont" value="' + esc(r.cont) + '" aria-label="' + esc(r.day) + '요일 학습 내용" placeholder="학습 내용"></div>';
      }).join('');
      body = '<div class="wl-edit">' + editRows + '<div class="oc-foot-row"><button type="button" class="btn soft" data-action="oc-wl-copy">지난주 복사</button><button type="button" class="btn primary" data-action="oc-wl-save">저장</button></div></div>';
    }
    return '<section class="card oc-card weekly-card" data-table="weekly_learning_guides">' + ocHead('주간 학습 안내', cur.range ? ('이번 주 · ' + esc(cur.range)) : '이번 주') +
      pub +
      '<div class="wl-edit-head">교사 편집</div>' + modeSeg + body +
      '</section>';
  }
  function blankWeekRows() {
    return ['월', '화', '수', '목', '금'].map(function (d) { return { day: d, date: '', subj: '', cont: '' }; });
  }
  function calendarCardHTML() {
    var hub = hubOf(state.classId);
    var items = hub.calendar.map(function (c) {
      return '<li class="cal-item"><span class="cal-date">' + esc(c.dateLabel) + '</span><span class="cal-name">' + esc(c.title) + '</span><span class="cal-dday">' + esc(c.dday) + '</span></li>';
    }).join('');
    if (!items) items = '<li class="oc-empty">다가오는 학사 일정이 없어요</li>';
    var ts = hub.teacherSchedule.map(function (s) { return '<div class="oc-sched"><b>' + esc(s.date) + '</b><span>' + esc(s.title) + '</span></div>'; }).join('');
    if (!ts) ts = '<div class="oc-empty sm">등록된 교사 개인 일정이 없어요</div>';
    return '<section class="card oc-card cal-card" data-table="class_calendar_items">' + ocHead('학사 일정', '학교 학사일정', '<button type="button" class="btn soft sm oc-head-btn" data-action="oc-cal-add">+ 일정 추가</button>') +
      '<ul class="cal-list">' + items + '</ul>' +
      '<div class="oc-sec-h"><span>교사 개인 일정 — 학사 일정과 분리</span></div><div class="oc-scheds">' + ts + '</div>' + localOnlyNote() + '</section>';
  }

  function linksCardHTML() {
    /* v2.6: 학교·학급 바로가기와 외부 업무 바로가기의 중복(밴드·나이스 학부모)을 한 곳으로 합침 · 없는 에듀파인만 편입 */
    var hub = hubOf(state.classId);
    var seen = {}, items = [];
    function push(key, name, href, icon, tag) {
      if (seen[key]) return;
      var h = safeHref(href);
      if (!h) return;
      seen[key] = 1;
      items.push({ key: key, name: name, href: h, icon: icon, tag: tag });
    }
    hub.links.forEach(function (l) {
      var key = l.id === 'band' ? 'band' : (l.id === 'neis' ? 'neis-parent' : ('link-' + l.id));
      push(key, l.name, l.href, l.icon, '학급·학교');
    });
    var licon = { neis: 'school', edupine: 'doc' };
    M.launchers.forEach(function (l) {
      var key = l.id;
      push(key, l.name, l.url, licon[l.id] || 'doc', '업무');
    });
    var tiles = items.map(function (it) {
      return '<a class="sg-tile" href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(it.name) + ' (새 창)" data-link-key="' + esc(it.key) + '">' +
        '<span class="sg-ico" aria-hidden="true">' + (LINK_IC[it.icon] || LINK_IC.doc) + '</span><span class="sg-name">' + esc(it.name) + '</span></a>';
    }).join('');
    var telHref = safeHref('tel:' + hub.settings.phone);
    var tel = telHref ? '<a class="sg-tel" href="' + esc(telHref) + '" aria-label="' + esc(hub.settings.phoneLabel) + ' ' + esc(hub.settings.phone) + '">' + LINK_IC.phone + esc(hub.settings.phoneLabel) + ' · <b>' + esc(hub.settings.phone) + '</b></a>' : '';
    return '<section class="card oc-card links-card" data-table="class_links">' + ocHead('학교·업무 바로가기', items.length + '개') +
      '<div class="sg-grid">' + tiles + '</div>' + tel + localOnlyNote() + '</section>';
  }
  function viewOurClass() {
    /* v2.3: 공지 최상단 → 주간 학습 안내 → 급식표 → 시간표 → 학사 일정 (학교 바로가기·외부 업무는 편의·관리로 이동) */
    return '<section class="page page-ourclass">' +
      '<div class="page-head"><div class="ph-left"><h1>우리 반</h1><span class="page-date">' + esc(curClassName()) + '</span></div></div>' +
      noticesCardHTML() + weeklyCardHTML() + mealCardHTML() + timetableCardHTML() + calendarCardHTML() +
      '</section>';
  }

  /* =====================================================================
     ② Y 테스트 — 목록 · 출제 시트 · 상세 · 학생 결과 시트
     ===================================================================== */
  function typeTilesHTML(active) {
    var tiles = [
      { id: 'unit', label: '단원·차시 평가', sub: '5과목 · 단원' },
      { id: 'word', label: '영어 단어 시험', sub: '영타 · 10~20문항' },
      { id: 'sentence', label: '영어 문장 쓰기 시험', sub: '문장 5~10문항' }
    ];
    return '<div class="type-tiles" role="radiogroup" aria-label="평가 유형">' + tiles.map(function (t) {
      return '<button type="button" role="radio" aria-checked="' + (active === t.id) + '" class="type-tile' + (active === t.id ? ' on' : '') + '" data-type-tile="' + t.id + '"><b>' + t.label + '</b><span>' + t.sub + '</span></button>';
    }).join('') + '</div>';
  }

  function testListCardHTML(a) {
    var cls = CLASS_BY_ID[a.classId];
    var pilot = !!(cls && cls.type === 'pilot' && cls.count === 1);
    var st = statA(a);
    var meta;
    if (a.live) {
      var subN = Number(a.submitted) || 0, szN = Number(a.size) || 0;
      if (subN > 0) meta = '응시 ' + countRatio(subN, szN, '명') + ((a.results && a.results.length) ? ' · 평균 ' + avgRatio(avgTxt(a.avg), a.maxScore || a.questions) : '') + ' · ' + a.questions + '문항';
      else meta = a.questions + '문항 · ' + a.minutes + '분 · ' + esc(pubName(a.publisher)) + (a.openAt ? ' · ' + esc(a.openAt) + ' 시작' : '');
    } else if (pilot && st.submitted > 0) {
      var r0 = a.results[0];
      meta = '오늘 1회전 · 틀린 문제 ' + (r0 ? r0.wrongCount : 0) + '개';
    } else if (st.submitted > 0) {
      meta = '응시 ' + countRatio(st.submitted, a.size, '명') + ' · 평균 ' + avgRatio(avgTxt(st.avg), a.questions) + ' · 확인 ' + countRatio(st.ack, a.size, '명') + ' <span class="tc-basis">(가정 기준)</span>';
    } else {
      meta = a.questions + '문항 · ' + a.minutes + '분 · ' + esc(pubName(a.publisher)) + (a.status === 'scheduled' && a.openAt ? ' · ' + esc(a.openAt) + ' 배정' : '');
    }
    return '<article class="test-card" data-action="test-open" data-aid="' + a.id + '" role="button" tabindex="0">' +
      '<div class="tc-top"><span class="tc-ctx">' + esc(subjectName(a.subject) + ' · ' + TYPE_NAME[a.type]) + '</span>' + stChip(a.status) + '</div>' +
      '<h3 class="tc-title">' + esc(a.title) + '</h3>' +
      '<div class="tc-meta">' + meta + '</div>' +
      '</article>';
  }

  function viewTestList() {
    var all = scopeAssessments();
    var live = liveServer();
    var filters = [
      { id: 'all', label: '전체' },
      { id: 'open', label: '응시 중' },
      { id: 'need_grading', label: '채점 필요' },
      { id: 'published', label: '공개됨' },
      { id: 'draft', label: '초안' }
    ];
    if (live) filters.push({ id: 'closed', label: '마감' });
    var counts = {};
    filters.forEach(function (f) { counts[f.id] = f.id === 'all' ? all.length : all.filter(function (a) { return a.status === f.id; }).length; });
    var fchips = filters.map(function (f) {
      return '<button type="button" class="chip' + (state.test.statusFilter === f.id ? ' on' : '') + '" data-test-filter="' + f.id + '">' + f.label + '<span class="cnt">' + counts[f.id] + '</span></button>';
    }).join('');
    var list = all.filter(function (a) { return state.test.statusFilter === 'all' || a.status === state.test.statusFilter; });
    var order = { open: 0, need_grading: 1, published: 2, scheduled: 3, draft: 4, closed: 5, archived: 6 };
    list = list.slice().sort(function (x, y) { var ox = order[x.status] == null ? 9 : order[x.status], oy = order[y.status] == null ? 9 : order[y.status]; return ox - oy; });
    var manualTotal = all.reduce(function (n, a) { return n + statA(a).manual; }, 0);

    var nowA = openNowAssessment();
    var nowHTML = '';
    if (nowA && !state.test.nowDismissed) {
      var nst = statA(nowA);
      nowHTML = '<div class="test-now"><span class="tnb-dot" aria-hidden="true"></span>' +
        '<span class="test-now-text"><b>응시 중</b> · ' + esc(nowA.className + ' ' + subjectName(nowA.subject) + ' ' + nowA.unit) + ' · 남은 ' + nowA.remainingMin + '분 · 제출 ' + countRatio(nst.submitted, nst.size, '명') + '</span>' +
        '<button type="button" class="btn soft sm" data-action="test-open" data-aid="' + nowA.id + '">결과 보기</button>' +
        '<button type="button" class="btn soft sm" data-action="test-now-dismiss">닫기</button></div>';
    }
    var lu = M.lastUnit;
    var quickChip = lu ? '<button type="button" class="quick-chip" data-action="test-quick-create">' +
      '<span class="qc-ico" aria-hidden="true">↻</span><span>방금 끝낸 단원: ' + esc(subjectName(lu.subject) + ' ' + lu.unit) + ' → 바로 출제</span></button>' : '';
    var tiles = '<div class="quick-create">' + typeTilesHTML(null) + '</div>';
    var cards = list.length ? list.map(testListCardHTML).join('') : '<div class="card empty">아직 평가가 없어요</div>';
    var liveBanner = '';
    if (live) {
      if (LIVE_TEST.listError) liveBanner = '<div class="card live-err"><b>평가 목록을 불러오지 못했어요</b> · ' + esc(srvErrMsg(LIVE_TEST.listError, '잠시 뒤 다시 시도해 주세요')) + ' <button type="button" class="btn soft sm" data-action="test-live-reload">다시 불러오기</button></div>';
      else if (!LIVE_TEST.listLoaded) liveBanner = '<div class="card empty">서버에서 평가 목록을 불러오는 중…</div>';
    }
    var ref = '<div class="ref-card"><button type="button" class="ref-slot" disabled title="교사 로그인 후 열려요">📎 참고 문제지 열기</button>' +
      '<span class="ref-note">교사 로그인 후에 열 수 있어요</span></div>';

    return '<section class="page page-test">' +
      '<div class="page-head"><div class="ph-left"><h1>Y 테스트</h1></div>' +
      '<div class="ph-acts"><button type="button" class="btn primary sm test-new-btn" data-action="test-create-open">' + ICONS.plus + '새 평가</button></div></div>' +
      liveBanner +
      nowHTML +
      '<div class="chips test-filters">' + fchips + '</div>' +
      quickChip + tiles +
      '<div class="sec-row"><h2>최근 평가</h2><span class="sec-count tnum">채점 필요 ' + manualTotal + ' · ' + list.length + '개</span></div>' +
      '<div class="test-list">' + cards + '</div>' +
      ref +
      '</section>';
  }

  /* ---------- 출제 시트 (1시트 3스텝) ---------- */
  function autoTitle(d) {
    var cls = CLASS_BY_ID[d.classId] || M.classes[0];
    var units = unitsForClass(d.classId, d.subject, d.semester);
    var uIdx = Math.min(d.unitIdx || 0, Math.max(0, units.length - 1));
    var u = units[uIdx] || '';
    var cname = cls.name;
    if (d.type === 'word') return cname + ' ' + subjectName(d.subject) + ' ' + u + ' 단어 시험';
    if (d.type === 'sentence') return cname + ' ' + subjectName(d.subject) + ' ' + u + ' 문장 쓰기';
    return cname + ' ' + subjectName(d.subject) + ' ' + (uIdx + 1) + '단원 ' + u + ' 평가';
  }
  function makeDraft(type, prefill) {
    prefill = prefill || {};
    var cls = CLASS_BY_ID[prefill.classId] || CLASS_BY_ID[state.classId] || M.classes[0];
    var subject = prefill.subject || (type === 'word' || type === 'sentence' ? 'eng' : state.subject);
    var sem = scopeOf(cls.id).semesters[0];
    var d = {
      type: type, classId: cls.id, subject: subject, semester: sem,
      publisher: (PUB_DEFAULT[cls.id] && PUB_DEFAULT[cls.id][subject]) || 'icream',
      unitIdx: prefill.unitIdx == null ? 0 : prefill.unitIdx,
      minutes: type === 'word' ? 10 : type === 'sentence' ? 15 : 20,
      qcount: type === 'word' ? 15 : type === 'sentence' ? 5 : 20,
      period: 'today', showNow: true, pickMode: 'auto', title: '', titleTouched: false
    };
    var ul = unitsForClass(cls.id, subject, sem);
    if (d.unitIdx >= ul.length) d.unitIdx = 0;
    d.title = autoTitle(d);
    return d;
  }
  function createModalHTML() {
    var d = state.test.createDraft;
    if (!d) return '';
    var cls = CLASS_BY_ID[d.classId] || M.classes[0];
    var units = unitsForClass(d.classId, d.subject, d.semester);
    var semOpts = semestersOf(d.classId).map(function (s) { return '<option value="' + s + '"' + (Number(d.semester) === s ? ' selected' : '') + '>' + s + '학기</option>'; }).join('');
    var classesOpts = M.classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === d.classId ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
    var subjOpts = M.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === d.subject ? ' selected' : '') + '>' + s.name + '</option>'; }).join('');
    var pubOpts = M.publishers.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.publisher ? ' selected' : '') + '>' + p.name + '</option>'; }).join('');
    var unitOpts = units.map(function (u, i) { return '<option value="' + i + '"' + (i === d.unitIdx ? ' selected' : '') + '>' + (i + 1) + '단원 · ' + esc(u) + '</option>'; }).join('');
    var pickSeg = [
      { id: 'auto', label: '자동 ' + d.qcount + '문항' },
      { id: 'pick', label: '직접 고르기' },
      { id: 'copy', label: '지난 평가 복제' }
    ].map(function (o) { return '<button type="button" class="' + (d.pickMode === o.id ? 'on' : '') + '" data-cr-seg="pickMode" data-val="' + o.id + '">' + o.label + '</button>'; }).join('');
    return '<div class="overlay" data-overlay="create"><div class="backdrop" data-action="create-close"></div>' +
      '<div class="modal create-modal" role="dialog" aria-modal="true" aria-label="새 평가">' +
      '<div class="modal-head"><h2 class="modal-title">' + ICONS.plus + '<span>새 평가</span></h2><button type="button" class="icon-btn" data-action="create-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="cr-step"><div class="cr-step-title"><span class="cr-num">1</span>유형</div>' + typeTilesHTML(d.type) + '</div>' +
      '<div class="cr-step"><div class="cr-step-title"><span class="cr-num">2</span>기본</div>' +
      '<div class="cr-grid">' +
      '<label class="cr-field"><span>반</span><span class="sel-wrap"><select class="sel" data-cr="classId" aria-label="반">' + classesOpts + '</select></span></label>' +
      '<label class="cr-field"><span>과목</span><span class="sel-wrap"><select class="sel" data-cr="subject" aria-label="과목">' + subjOpts + '</select></span></label>' +
      '<label class="cr-field"><span>출판사</span><span class="sel-wrap"><select class="sel" data-cr="publisher" aria-label="출판사">' + pubOpts + '</select></span></label>' +
      '<label class="cr-field"><span>학기</span><span class="sel-wrap"><select class="sel" data-cr="semester" aria-label="학기">' + semOpts + '</select></span></label>' +
      '<label class="cr-field"><span>단원</span><span class="sel-wrap"><select class="sel" data-cr="unitIdx" aria-label="단원">' + unitOpts + '</select></span></label>' +
      '</div>' +
      '<div class="cr-unit-row"><button type="button" class="ref-inline" disabled title="교사 로그인 후 열려요">📎 참고 문제지 열기</button>' +
      '<span class="ref-inline-note">교사 로그인 후에 열 수 있어요</span></div>' +
      '<label class="cr-field cr-title-field"><span>제목</span><input class="cr-title-in" type="text" data-cr="title" maxlength="60" value="' + esc(d.title) + '" aria-label="제목"></label>' +
      '<div class="cr-seg-label">출제</div><div class="seg cr-pick-seg">' + pickSeg + '</div>' +
      '<div class="cr-hint">풀에서 자동 ' + d.qcount + '문항</div>' +
      '</div>' +
      '<div class="cr-step"><div class="cr-step-title"><span class="cr-num">3</span>응시</div>' +
      '<div class="cr-row"><span class="cr-lab">시간</span><div class="stepper cr-time"><button type="button" data-action="create-min-dn" aria-label="시간 줄이기">−</button><b class="tnum">' + d.minutes + '분</b><button type="button" data-action="create-min-up" aria-label="시간 늘리기">+</button></div></div>' +
      '<div class="cr-row"><span class="cr-lab">응시 기간</span><span class="sel-wrap cr-period"><select class="sel" data-cr="period" aria-label="응시 기간"><option value="today"' + (d.period === 'today' ? ' selected' : '') + '>오늘 수업 시간</option><option value="custom"' + (d.period === 'custom' ? ' selected' : '') + '>직접 지정</option></select></span></div>' +
      '<div class="cr-switch-row"><div><div class="cr-switch-label">결과 즉시 보여주기</div><span class="cr-switch-sub">끄면 채점 확정 후 학생에게 보여요</span></div><button type="button" class="switch" role="switch" aria-checked="' + d.showNow + '" data-action="create-toggle" data-k="showNow" aria-label="결과 즉시 보여주기"></button></div>' +
      '<div class="cr-switch-row"><div><div class="cr-switch-label">학부모 공개</div><span class="cr-switch-sub">채점 확정 후</span></div><button type="button" class="switch" role="switch" aria-checked="false" disabled title="채점을 확정하면 공개할 수 있어요" aria-label="학부모 공개"></button></div>' +
      '<div class="quick30"><b>30초 출제</b><span>지난번 기본값: ' + d.minutes + '분 · ' + d.qcount + '문항 · ' + esc(pubName(d.publisher)) + '</span></div>' +
      '</div>' +
      '<div class="cr-foot"><button type="button" class="btn soft" data-action="create-save-draft"' + (state.test.saving ? ' disabled' : '') + '>' + (state.test.saving ? '저장 중…' : '초안 저장') + '</button><button type="button" class="btn primary" data-action="create-assign"' + (state.test.saving ? ' disabled' : '') + '>' + (state.test.saving ? '게시 중…' : '배정하기') + '</button></div>' +
      '</div></div>';
  }

  /* =====================================================================
     v3.3 — Y 테스트 공통 안전 렌더러: 국어 지문(passage) · 수학 그래프(chartSvg / chartData)
     · 문항 객체에 passage / chartSvg / chartData 가 있으면 발문(.qr-prompt·.rw-prompt) 위에 표시한다.
     · 세 필드가 없으면 passageHTML·chartHTML 모두 '' → 기존 화면과 100% 동일(회귀 0).
     · passage: 문자열 또는 { title, text } · 모든 텍스트 esc() · 줄바꿈은 CSS white-space:pre-wrap · 긴 지문은 스크롤 박스.
     · chartSvg: DOMParser(XML) 로 파싱해 허용 요소·속성만 새로 구성(화이트리스트) — <script>·on*·<foreignObject>·
       javascript:/data: URL·위험 style·애니메이션 요소는 제거. 그릴 내용이 없으면 ''.
     · chartData: chartSvg 가 없거나 sanitize 결과가 비면 막대/꺾은선/그림그래프를 경량 SVG 로 생성(모든 텍스트 esc()).
     · 0085 스키마 확정 전이므로 teacher_create_assessment 페이로드에는 이 필드들을 보내지 않는다.
     ===================================================================== */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_TAG_MAP = {
    svg: 'svg', g: 'g', defs: 'defs', title: 'title', desc: 'desc', rect: 'rect', circle: 'circle', ellipse: 'ellipse',
    line: 'line', polyline: 'polyline', polygon: 'polygon', path: 'path', text: 'text', tspan: 'tspan',
    clippath: 'clipPath', mask: 'mask', lineargradient: 'linearGradient', radialgradient: 'radialGradient', stop: 'stop',
    pattern: 'pattern', marker: 'marker', symbol: 'symbol', use: 'use'
  };
  var SVG_DRAW_TAGS = { rect: 1, circle: 1, ellipse: 1, line: 1, polyline: 1, polygon: 1, path: 1, text: 1, use: 1 };
  var SVG_ATTR_CANON = {
    viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio', textlength: 'textLength', lengthadjust: 'lengthAdjust',
    gradientunits: 'gradientUnits', gradienttransform: 'gradientTransform', spreadmethod: 'spreadMethod',
    patternunits: 'patternUnits', patterncontentunits: 'patternContentUnits', patterntransform: 'patternTransform',
    clippathunits: 'clipPathUnits', maskunits: 'maskUnits', maskcontentunits: 'maskContentUnits',
    markerwidth: 'markerWidth', markerheight: 'markerHeight', refx: 'refX', refy: 'refY', markerunits: 'markerUnits'
  };
  var SVG_ATTR_KEYS = (function () {
    var list = ('width height viewbox x y x1 y1 x2 y2 cx cy r rx ry d points transform fill fill-opacity fill-rule stroke stroke-width ' +
      'stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit opacity font-size ' +
      'font-family font-weight font-style text-anchor dominant-baseline alignment-baseline letter-spacing text-decoration dx dy ' +
      'rotate textlength lengthadjust clip-path clip-rule mask offset stop-color stop-opacity gradientunits gradienttransform ' +
      'spreadmethod patternunits patterncontentunits patterntransform clippathunits maskunits maskcontentunits markerwidth ' +
      'markerheight refx refy markerunits orient id class role aria-label aria-hidden focusable preserveaspectratio ' +
      'vector-effect paint-order shape-rendering visibility display overflow lang').split(' ');
    var m = {};
    list.forEach(function (k) { m[k] = 1; });
    return m;
  })();
  var SVG_STYLE_OK = (function () {
    var m = {};
    ('fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-dasharray stroke-dashoffset stroke-linecap ' +
      'stroke-linejoin stroke-miterlimit opacity font-size font-family font-weight font-style text-anchor dominant-baseline ' +
      'alignment-baseline letter-spacing text-decoration visibility display stop-color stop-opacity paint-order ' +
      'vector-effect shape-rendering').split(' ').forEach(function (k) { m[k] = 1; });
    return m;
  })();

  function passageInfo(p) {
    if (p == null) return null;
    if (typeof p === 'string') {
      var t0 = p.replace(/\r\n?/g, '\n');
      if (!/\S/.test(t0)) return null;
      return { title: '', type: '', text: t0.replace(/^\n+/, '').slice(0, 12000) };
    }
    if (typeof p !== 'object' || Array.isArray(p)) return null;
    var raw = p.text != null ? p.text : (p.content != null ? p.content : (p.body != null ? p.body : ''));
    var text = String(raw == null ? '' : raw).replace(/\r\n?/g, '\n');
    if (!/\S/.test(text)) return null;
    return {
      title: p.title != null ? String(p.title).trim().slice(0, 120) : '',
      type: p.type != null ? String(p.type).trim().slice(0, 30) : '',
      text: text.replace(/^\n+/, '').slice(0, 12000)
    };
  }
  function passageHTML(q) {
    if (!q || typeof q !== 'object') return '';
    var p = passageInfo(q.passage != null ? q.passage : q.passage_text);
    if (!p) return '';
    return '<figure class="q-passage" role="note" aria-label="지문">' +
      '<figcaption class="q-passage-head"><span class="q-passage-badge">📖 지문</span>' +
      (p.title ? '<span class="q-passage-title">' + esc(p.title) + '</span>' : '') +
      (p.type ? '<span class="q-passage-type">' + esc(p.type) + '</span>' : '') +
      '</figcaption><div class="q-passage-body" tabindex="0">' + esc(p.text) + '</div></figure>';
  }

  function svgStyleSafe(v) {
    var out = [];
    String(v || '').split(';').forEach(function (decl) {
      var k = decl.indexOf(':');
      if (k < 1) return;
      var prop = decl.slice(0, k).trim().toLowerCase();
      var val = decl.slice(k + 1).trim();
      if (!SVG_STYLE_OK[prop] || !val || val.length > 160) return;
      if (/[<>"'\\]|javascript\s*:|vbscript\s*:|data\s*:|expression\s*\(|@import|behavior|-moz-binding/i.test(val)) return;
      if (/url\s*\(/i.test(val) && !/^url\s*\(\s*['"]?#[\w\-:.]+['"]?\s*\)$/i.test(val)) return;
      out.push(prop + ':' + val);
    });
    return out.join(';');
  }
  function svgAttrSafe(name, v) {
    var s = String(v == null ? '' : v);
    if (s.length > 4000) return false;
    if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(s)) return false;
    if (/javascript\s*:|vbscript\s*:|data\s*:/i.test(s)) return false;
    if (/url\s*\(/i.test(s) && !/^url\s*\(\s*['"]?#[\w\-:.]+['"]?\s*\)$/i.test(s)) return false;
    return true;
  }
  function rebuildSvgNode(src, doc, depth, stats) {
    if (!src || depth > 40) return null;
    if (src.nodeType === 3) {
      var tv = String(src.nodeValue || '');
      if (!tv.trim()) return null;
      stats.text += tv.length;
      return doc.createTextNode(tv.slice(0, 2000));
    }
    if (src.nodeType !== 1) return null;
    var ln = String(src.localName || src.nodeName || '').toLowerCase();
    var tag = SVG_TAG_MAP[ln];
    if (!tag) return null;   /* script · foreignObject · style · image · a · animate · set 등 전부 제거 */
    var el = doc.createElementNS(SVG_NS, tag);
    stats.count++;
    if (SVG_DRAW_TAGS[ln]) stats.draw++;
    var attrs = src.attributes || [];
    for (var i = 0; i < attrs.length; i++) {
      var a = attrs[i];
      var an = String(a.name || '').toLowerCase();
      var av = a.value;
      if (an === 'style') { var st = svgStyleSafe(av); if (st) { try { el.setAttribute('style', st); } catch (e1) {} } continue; }
      if (an === 'href' || an === 'xlink:href') {
        var hv = String(av || '').trim();
        if (/^#[\w\-:.]{1,80}$/.test(hv)) { try { el.setAttribute('href', hv); } catch (e2) {} }
        continue;
      }
      if (!SVG_ATTR_KEYS[an]) continue;
      if (!svgAttrSafe(an, av)) continue;
      var canon = SVG_ATTR_CANON[an] || an;
      try { el.setAttribute(canon, String(av)); } catch (e3) {}
    }
    var kids = src.childNodes || [];
    for (var j = 0; j < kids.length; j++) {
      var ch = rebuildSvgNode(kids[j], doc, depth + 1, stats);
      if (ch) el.appendChild(ch);
    }
    return el;
  }
  function sanitizeChartSvg(raw) {
    if (typeof raw !== 'string') return '';
    var s = raw.trim();
    if (!s || s.length > 300000) return '';
    if (/<!DOCTYPE|<!ENTITY/i.test(s)) return '';
    if (typeof DOMParser === 'undefined' || typeof XMLSerializer === 'undefined' || typeof document === 'undefined') return '';
    var parsed;
    try { parsed = new DOMParser().parseFromString(s, 'image/svg+xml'); } catch (e) { return ''; }
    if (!parsed) return '';
    var root = parsed.documentElement;
    if (!root || String(root.localName || root.nodeName || '').toLowerCase() !== 'svg') return '';
    if (parsed.getElementsByTagName('parsererror').length) return '';
    var stats = { count: 0, draw: 0, text: 0 };
    var outRoot = rebuildSvgNode(root, document, 0, stats);
    if (!outRoot || !stats.draw) return '';
    try {
      if (!outRoot.getAttribute('viewBox')) {
        var w = parseFloat(outRoot.getAttribute('width')), h = parseFloat(outRoot.getAttribute('height'));
        if (w > 0 && h > 0 && w <= 4000 && h <= 4000) outRoot.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      } else {
        /* viewBox만 있고 width/height 가 없으면 그대로 둘 때 화면 폭만큼 거대하게 늘어난다 — viewBox 비율로 고유 크기를 준다 */
        var vb = String(outRoot.getAttribute('viewBox')).trim().split(/[\s,]+/);
        var vw = parseFloat(vb[2]), vh = parseFloat(vb[3]);
        if (vb.length === 4 && vw > 0 && vh > 0 && vw <= 4000 && vh <= 4000) {
          var hasW = outRoot.getAttribute('width'), hasH = outRoot.getAttribute('height');
          var nw = parseFloat(hasW), nh = parseFloat(hasH);
          if (!hasW && !hasH) { outRoot.setAttribute('width', String(vw)); outRoot.setAttribute('height', String(vh)); }
          else if (!hasW && nh > 0) outRoot.setAttribute('width', chartFmt(nh * vw / vh));
          else if (!hasH && nw > 0) outRoot.setAttribute('height', chartFmt(nw * vh / vw));
        }
      }
      if (!outRoot.getAttribute('preserveAspectRatio')) outRoot.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      outRoot.setAttribute('role', 'img');
      if (!outRoot.getAttribute('aria-label')) outRoot.setAttribute('aria-label', '그래프');
      return new XMLSerializer().serializeToString(outRoot);
    } catch (e) { return ''; }
  }

  function chartFmt(n) {
    var v = Math.round(Number(n) * 100) / 100;
    return isFinite(v) ? String(v) : '0';
  }
  function chartNiceMax(v) {
    if (!(v > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return m * p;
  }
  function chartShort(s) {
    var t = String(s == null ? '' : s);
    return t.length > 7 ? t.slice(0, 6) + '…' : t;
  }
  function parseChartData(raw) {
    var d = raw;
    if (typeof d === 'string') {
      var s = d.trim();
      if (!s || (s.charAt(0) !== '{' && s.charAt(0) !== '[') || s.length > 60000) return null;
      try { d = JSON.parse(s); } catch (e) { return null; }
    }
    if (Array.isArray(d)) d = { items: d };
    if (!d || typeof d !== 'object') return null;
    var tRaw = d.type != null ? d.type : (d.chartType != null ? d.chartType : (d.kind != null ? d.kind : (d.chart != null ? d.chart : 'bar')));
    var t = String(tRaw || 'bar').toLowerCase();
    var kind = (t.indexOf('pict') >= 0 || t.indexOf('pic') === 0 || t.indexOf('그림') >= 0) ? 'pictograph' : ((t.indexOf('line') >= 0 || t.indexOf('꺾') >= 0) ? 'line' : 'bar');
    var title = d.title != null ? String(d.title).slice(0, 80) : '';
    var unit = d.unit != null ? String(d.unit).slice(0, 10) : '';
    var rows = [];
    var src = null;
    var arrKeys = ['items', 'data', 'rows', 'series', 'values'];
    for (var ki = 0; ki < arrKeys.length && !src; ki++) { if (Array.isArray(d[arrKeys[ki]])) src = d[arrKeys[ki]]; }
    if (src) {
      if (src.length && typeof src[0] === 'number' && Array.isArray(d.labels)) {
        for (var a = 0; a < src.length && a < 12; a++) rows.push({ label: String(d.labels[a] == null ? '' : d.labels[a]), value: Number(src[a]) });
      } else {
        for (var i = 0; i < src.length && i < 12; i++) {
          var x = src[i];
          if (x == null) continue;
          if (typeof x === 'number') { rows.push({ label: '', value: x }); continue; }
          if (Array.isArray(x)) { rows.push({ label: String(x[0] == null ? '' : x[0]), value: Number(x[1]) }); continue; }
          if (typeof x === 'object') {
            var lb = x.label != null ? x.label : (x.name != null ? x.name : (x.key != null ? x.key : ''));
            var vv = x.value != null ? x.value : (x.count != null ? x.count : (x.n != null ? x.n : NaN));
            rows.push({ label: String(lb == null ? '' : lb), value: Number(vv) });
          }
        }
      }
    } else if (Array.isArray(d.labels) && Array.isArray(d.values)) {
      for (var j = 0; j < d.labels.length && j < 12; j++) rows.push({ label: String(d.labels[j] == null ? '' : d.labels[j]), value: Number(d.values[j]) });
    }
    var clean = [];
    rows.forEach(function (r) {
      if (!isFinite(r.value) || r.value < 0 || r.value > 1e6) return;
      clean.push({ label: String(r.label || '').slice(0, 24), value: r.value });
    });
    if (!clean.length) return null;
    return { kind: kind, title: title, unit: unit, rows: clean, max: Number(d.max) > 0 ? Number(d.max) : 0, icon: d.icon ? String(d.icon).slice(0, 2) : '' };
  }
  function chartDataSvg(raw) {
    var c = parseChartData(raw);
    if (!c) return '';
    var rows = c.rows, W = 420;
    var titleTxt = c.title + (c.unit && c.title ? ' (' + c.unit + ')' : '');
    var ariaTxt = '그래프' + (titleTxt ? ' · ' + titleTxt : '');
    var parts = [];
    if (c.kind === 'pictograph') {
      var rowH = 32, top = c.title ? 34 : 12;
      var Hp = top + rows.length * rowH + 12;
      if (titleTxt) parts.push('<text x="' + (W / 2) + '" y="19" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1F2937">' + esc(titleTxt) + '</text>');
      var icon = c.icon || '●';
      rows.forEach(function (r, i) {
        var y = top + i * rowH + 21;
        parts.push('<text x="12" y="' + y + '" font-size="11.5" font-weight="700" fill="#334155">' + esc(chartShort(r.label)) + '</text>');
        var shown = Math.min(12, Math.max(0, Math.round(r.value)));
        for (var k = 0; k < shown; k++) {
          parts.push('<text x="' + (118 + k * 19) + '" y="' + y + '" font-size="16" fill="#2FA88E">' + esc(icon) + '</text>');
        }
        parts.push('<text x="' + (118 + shown * 19 + 6) + '" y="' + y + '" font-size="11.5" font-weight="800" fill="#1F2937">' + esc(chartFmt(r.value) + (c.unit || '') + (r.value > 12 ? ' (아이콘 12개 표시)' : '')) + '</text>');
      });
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + Hp + '" width="' + W + '" height="' + Hp + '" role="img" aria-label="' + esc(ariaTxt) + '">' + parts.join('') + '</svg>';
    }
    var padL = 40, padR = 12, plotH = 136, padT = c.title ? 34 : 14, padB = 30;
    var maxV = c.max;
    if (!(maxV > 0)) { var mv = 0; rows.forEach(function (r) { if (r.value > mv) mv = r.value; }); maxV = chartNiceMax(mv); }
    var H = padT + plotH + padB;
    if (titleTxt) parts.push('<text x="' + (W / 2) + '" y="19" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1F2937">' + esc(titleTxt) + '</text>');
    var gridN = 4;
    if (((maxV / 4) % 1) !== 0 && ((maxV / 5) % 1) === 0) gridN = 5;
    for (var g = 0; g <= gridN; g++) {
      var gv = maxV * g / gridN;
      var gy = padT + plotH - (plotH * g / gridN);
      parts.push('<line x1="' + padL + '" y1="' + chartFmt(gy) + '" x2="' + (W - padR) + '" y2="' + chartFmt(gy) + '" stroke="#E5EAF1" stroke-width="1"/>');
      parts.push('<text x="' + (padL - 6) + '" y="' + chartFmt(gy + 3.5) + '" text-anchor="end" font-size="10" fill="#7A8699">' + esc(chartFmt(gv)) + '</text>');
    }
    var n = rows.length;
    var slot = (W - padL - padR) / n;
    var cxOf = function (i) { return padL + slot * i + slot / 2; };
    if (c.kind === 'line') {
      var pts = rows.map(function (r, i) { return chartFmt(cxOf(i)) + ',' + chartFmt(padT + plotH - (r.value / maxV) * plotH); });
      parts.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>');
      rows.forEach(function (r, i) {
        var x = cxOf(i), y = padT + plotH - (r.value / maxV) * plotH;
        parts.push('<circle cx="' + chartFmt(x) + '" cy="' + chartFmt(y) + '" r="4" fill="#FFFFFF" stroke="#059669" stroke-width="2.5"/>');
        parts.push('<text x="' + chartFmt(x) + '" y="' + chartFmt(y - 9) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">' + esc(chartFmt(r.value)) + '</text>');
        parts.push('<text x="' + chartFmt(x) + '" y="' + chartFmt(padT + plotH + 17) + '" text-anchor="middle" font-size="10.5" fill="#475569">' + esc(chartShort(r.label)) + '</text>');
      });
    } else {
      var bw = Math.max(8, Math.min(42, slot * 0.56));
      rows.forEach(function (r, i) {
        var x = cxOf(i) - bw / 2;
        var h = maxV > 0 ? (r.value / maxV) * plotH : 0;
        var y = padT + plotH - h;
        if (h > 0) parts.push('<rect x="' + chartFmt(x) + '" y="' + chartFmt(y) + '" width="' + chartFmt(bw) + '" height="' + chartFmt(h) + '" rx="5" fill="#2FA88E"/>');
        parts.push('<text x="' + chartFmt(cxOf(i)) + '" y="' + chartFmt(y - 5) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">' + esc(chartFmt(r.value)) + '</text>');
        parts.push('<text x="' + chartFmt(cxOf(i)) + '" y="' + chartFmt(padT + plotH + 17) + '" text-anchor="middle" font-size="10.5" fill="#475569">' + esc(chartShort(r.label)) + '</text>');
      });
    }
    parts.push('<line x1="' + padL + '" y1="' + chartFmt(padT + plotH) + '" x2="' + (W - padR) + '" y2="' + chartFmt(padT + plotH) + '" stroke="#C9D2DE" stroke-width="1.2"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(ariaTxt) + '">' + parts.join('') + '</svg>';
  }
  function chartHTML(q) {
    if (!q || typeof q !== 'object') return '';
    var rawSvg = q.chartSvg != null ? q.chartSvg : (q.chart_svg != null ? q.chart_svg : (q.chart && typeof q.chart === 'object' ? (q.chart.svg != null ? q.chart.svg : q.chart.chartSvg) : null));
    var svg = sanitizeChartSvg(rawSvg);
    if (!svg) {
      var data = q.chartData != null ? q.chartData : (q.chart_data != null ? q.chart_data : (q.chart && typeof q.chart === 'object' ? q.chart.data : null));
      svg = chartDataSvg(data);
    }
    if (!svg) return '';
    return '<div class="q-chart" role="group" aria-label="그래프"><div class="q-chart-frame">' + svg + '</div></div>';
  }
  function questionStimulusHTML(q) {
    if (!q || typeof q !== 'object') return '';
    return passageHTML(q) + chartHTML(q);
  }

  /* ---------- 평가 상세 ---------- */
  function wrongOnlyFiltered(a, list) {
    if (!state.test.wrongOnly) return list;
    return list.filter(function (r) { return r.submitted && (r.wrongCount > 0 || r.manualPending > 0); });
  }
  function studentRowHTML(a, r) {
    var s = STUD_BY_ID[r.studentId] || { name: r.name, num: r.num };
    var scoreHTML = r.submitted ? scoreRatio(r.score, r.total) : '<span class="muted">—</span>';
    var gradedHTML = !r.submitted ? '<span class="muted">—</span>'
      : (r.graded && r.manualPending === 0) ? '<span class="ok-dot" title="채점 확정">✓</span>'
      : '<span class="warn-chip">확인 필요 ' + r.manualPending + '</span>';
    var pubHTML = !r.submitted ? '<span class="muted">—</span>' : (r.published ? '<span class="pub-dot on" title="학부모 공개"></span>' : '<span class="pub-dot" title="비공개"></span>');
    var ack = r.submitted ? ackChipText(r, r.studentId) : '미응시';
    var ackCls = r.submitted && r.acks && (r.acks['엄마'] || r.acks['아빠']) ? 'ack-chip done' : 'ack-chip';
    return '<tr class="td-row" data-tsheet="' + r.studentId + '">' +
      '<td class="td-num tnum">' + r.num + '</td>' +
      '<td class="td-name">' + esc(s.name) + (r.submitted ? '' : ' <span class="warn-chip">미응시</span>') + '</td>' +
      '<td class="td-score tnum">' + scoreHTML + '</td>' +
      '<td class="tnum">' + (r.submitted ? ('맞음 ' + r.score + ' · 틀림 ' + r.wrongCount) : '—') + '</td>' +
      '<td>' + gradedHTML + '</td>' +
      '<td>' + pubHTML + '</td>' +
      '<td><span class="' + ackCls + '">' + esc(ack) + '</span></td>' +
      '<td class="c-chev">' + ICONS.chevRight + '</td></tr>';
  }
  function studentCardHTML(a, r) {
    var s = STUD_BY_ID[r.studentId] || { name: r.name, num: r.num };
    var ack = r.submitted ? ackChipText(r, r.studentId) : '미응시';
    var ackCls = r.submitted && r.acks && (r.acks['엄마'] || r.acks['아빠']) ? 'ack-chip done' : 'ack-chip';
    var gradedHTML = !r.submitted ? '<span class="muted">미응시</span>'
      : (r.graded && r.manualPending === 0) ? '<span class="ok-dot">✓</span>'
      : '<span class="warn-chip">확인 필요 ' + r.manualPending + '</span>';
    return '<button type="button" class="td-card" data-tsheet="' + r.studentId + '">' +
      '<div class="tdc-top"><span class="tdc-name"><span class="snum">' + r.num + '</span>' + esc(s.name) + '</span>' +
      '<span class="tdc-score tnum">' + (r.submitted ? scoreRatio(r.score, r.total) : '—') + '</span></div>' +
      '<div class="tdc-chips">' + gradedHTML + '<span class="' + ackCls + '">' + esc(ack) + '</span>' + (r.published ? '<span class="ack-chip done">공개</span>' : '') + '</div>' +
      '</button>';
  }
  function qrowHTML(a, it) {
    var wrong = itemWrongCount(a, it.no);
    var subs = statA(a).submitted || 1;
    var rate = Math.max(0, Math.round((subs - wrong) / subs * 100));
    var promptHTML = it.prompt || '';
    var ansHTML = it.answerHTML || esc(it.answerText || '');
    var acc = a._accepted && a._accepted[it.no];
    var openExpl = state.test.explNo === it.no;
    return '<article class="qrow' + (acc ? ' accepted' : '') + '" data-qno="' + it.no + '">' +
      '<div class="qr-top"><span class="qr-no tnum">' + it.no + '</span><span class="qr-type">' + esc(it.typeLabel) + '</span>' +
      '<span class="qr-rate" title="정답률"><span class="qr-bar"><i style="width:' + rate + '%"></i></span><b class="tnum">' + rate + '%</b></span></div>' +
      questionStimulusHTML(it) +
      '<div class="qr-prompt">' + promptHTML + '</div>' +
      '<div class="qr-meta"><span class="qr-tag">개념: ' + esc(it.concept) + '</span><span class="qr-ans">정답 ' + ansHTML + '</span>' +
      '<span class="qr-acts"><button type="button" class="mini-btn" data-action="test-item-expl" data-no="' + it.no + '">해설</button>' +
      '<button type="button" class="mini-btn' + (acc ? ' on' : '') + '" data-action="test-item-accept" data-no="' + it.no + '">' + (acc ? '정답 처리됨' : '정답 처리') + '</button>' +
      '<button type="button" class="mini-btn" data-action="test-item-edit" data-no="' + it.no + '">수정</button></span></div>' +
      (openExpl ? '<div class="qr-expl">해설: ' + esc(it.expl || '') + '</div>' : '') +
      '</article>';
  }
  function viewTestDetail() {
    var a = curAssessment();
    if (!a) return viewTestList();
    if (a.live) return viewTestDetailLive(a);
    var cls = CLASS_BY_ID[a.classId];
    var pilot = !!(cls && cls.type === 'pilot' && cls.count === 1);
    var st = statA(a);
    var mw = mostWrongNos(a);
    var strip;
    if (pilot) {
      var r0 = a.results[0];
      strip = '<div class="result-strip pilot">' +
        '<div class="rs-cell"><div class="rs-label">응시</div><div class="rs-value"><b>1/1명</b></div></div>' +
        '<div class="rs-cell"><div class="rs-label">점수</div><div class="rs-value"><b>' + (r0 && r0.submitted ? (r0.score + '/' + r0.total) : '—') + '</b></div></div>' +
        '<div class="rs-cell"><div class="rs-label">채점 확정</div><div class="rs-value"><b>' + (r0 && r0.graded ? '1/1' : '0/1') + '</b></div></div>' +
        '</div>';
    } else {
      strip = '<div class="result-strip">' +
        '<div class="rs-cell"><div class="rs-label">응시</div><div class="rs-value">' + countRatio(st.submitted, st.size, '명') + '</div><div class="rs-sub">' + st.size + '명 중 ' + st.submitted + '명</div></div>' +
        '<div class="rs-cell"><div class="rs-label">평균</div><div class="rs-value">' + avgRatio(avgTxt(st.avg), a.questions) + '</div><div class="rs-sub">' + a.questions + '문항 만점</div></div>' +
        '<div class="rs-cell"><div class="rs-label">채점 확정</div><div class="rs-value">' + countRatio(st.graded, st.size, '명') + '</div><div class="rs-sub">확인 필요 ' + st.manual + '</div></div>' +
        '</div>';
    }
    var rows = wrongOnlyFiltered(a, a.results || []);
    var tcnt = testCounts(a);
    var bodyHTML;
    if (!a.results || !a.results.length) {
      bodyHTML = '<div class="card empty">아직 응시 결과가 없어요</div>';
    } else if (state.test.seg === 'student') {
      var table = '<div class="card td-table-card"><table class="td-table"><thead><tr>' +
        '<th class="td-num">번호</th><th class="td-name">이름</th><th>점수</th><th>맞음 · 틀림</th><th>채점확정</th><th>학부모 공개</th><th>확인</th><th class="c-chev"></th>' +
        '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return studentRowHTML(a, r); }).join('') : '<tr><td colspan="8"><div class="empty">해당하는 학생이 없어요</div></td></tr>') + '</tbody></table></div>';
      var cards = '<div class="td-cards">' + (rows.length ? rows.map(function (r) { return studentCardHTML(a, r); }).join('') : '<div class="card empty">해당하는 학생이 없어요</div>') + '</div>';
      bodyHTML = table + cards;
    } else {
      var items = state.test.wrongOnly ? a.items.filter(function (it) { return itemWrongCount(a, it.no) > 0; }) : a.items;
      var mwHTML = mw.length ? '<div class="most-wrong"><span class="mw-label">가장 많이 틀린 3문제</span><span class="mw-list">' + mw.map(function (n) { return n + '번'; }).join(' · ') + '</span>' +
        '<button type="button" class="btn soft sm" data-action="tv-explain">수업 1분 해설 모드</button></div>' : '';
      bodyHTML = mwHTML + '<div class="qlist">' + items.map(function (it) { return qrowHTML(a, it); }).join('') + '</div>';
    }
    var bottom;
    if (pilot) {
      bottom = '<div class="td-bottom pilot-bar"><button type="button" class="btn primary" data-action="test-publish-all"' + (canPublish(a) ? '' : ' disabled') + '>학부모 공개</button></div>';
    } else {
      bottom = '<div class="td-bottom">' +
        '<button type="button" class="btn soft" data-action="test-remind"' + (st.unsub > 0 ? '' : ' disabled') + '>미응시자 다시 알리기' + (st.unsub ? ' ' + st.unsub + '명' : '') + '</button>' +
        '<button type="button" class="btn primary" data-action="test-publish-all"' + (canPublish(a) ? '' : ' disabled') + '>일괄 학부모 공개</button>' +
        '</div>';
    }
    return '<section class="page page-test-detail">' +
      '<button type="button" class="td-back" data-action="test-back">' + ICONS.chevLeft + '<span>뒤로</span></button>' +
      '<div class="td-head"><div class="td-head-main">' +
      '<div class="td-sub">' + esc(a.className) + ' · ' + esc(subjectName(a.subject)) + ' · ' + esc(TYPE_NAME[a.type]) + ' ' + stChip(a.status) + '</div>' +
      '<h1 class="td-title">' + esc(a.title) + '</h1>' +
      '<div class="td-meta">' + a.questions + '문항 · ' + a.minutes + '분 · ' + esc(pubName(a.publisher)) + '</div>' +
      '</div><button type="button" class="ref-slot td-ref" disabled title="교사 로그인 후 열려요">📎 참고 문제지 열기</button></div>' +
      strip +
      '<div class="seg td-seg" role="tablist" aria-label="결과 보기"><button type="button" role="tab" aria-selected="' + (state.test.seg === 'student') + '" class="' + (state.test.seg === 'student' ? 'on' : '') + '" data-test-seg="student">학생별</button><button type="button" role="tab" aria-selected="' + (state.test.seg === 'item') + '" class="' + (state.test.seg === 'item' ? 'on' : '') + '" data-test-seg="item">문항별</button></div>' +
      '<div class="td-tools">' +
      '<button type="button" class="chip' + (state.test.wrongOnly ? ' on' : '') + '" data-action="test-wrong-only" aria-pressed="' + state.test.wrongOnly + '">오답만 보기</button>' +
      (pilot ? '' : '<button type="button" class="chip" data-action="test-confirm-all"' + (tcnt.pendingRows ? '' : ' disabled') + '>확인 필요 ' + tcnt.pendingRows + '건 확정</button>') +
      (tcnt.pub ? '<button type="button" class="chip chip-danger" data-action="test-recall-all">일괄 회수 ' + tcnt.pub + '명</button>' : '') +
      '<span class="td-count tnum">' + (state.test.seg === 'student' ? ('학생 ' + rows.length + '명') : ('문항 ' + (state.test.wrongOnly ? a.items.filter(function (it) { return itemWrongCount(a, it.no) > 0; }).length : a.items.length) + '개')) + '</span>' +
      '</div>' +
      bodyHTML + bottom +
      '</section>';
  }

  /* ---------- v3.1 실계정 Y 테스트 — 출제(0085) · 상세 결과 · 결과 시트 ---------- */
  function liveQuestionsFor(d, subjName) {
    var n = Math.max(1, Math.min(60, Number(d.qcount) || 10));
    var out = [];
    var words = [['apple', '사과'], ['family', '가족'], ['color', '색'], ['number', '숫자'], ['happy', '행복한'], ['school', '학교'], ['water', '물'], ['friend', '친구']];
    var sents = ['I like apples.', 'She is my sister.', 'It is red.', 'I have three pencils.', 'We are happy.'];
    for (var i = 1; i <= n; i++) {
      if (d.type === 'word') {
        var w = words[(i - 1) % words.length];
        out.push({ qtype: 'short', prompt: i + '번. ' + w[1] + ' — 알맞은 영어 단어를 쓰세요.', choices: null, points: 1, answer_key: { type: 'short', accepted: [w[0]] }, explanation: w[1] + '은(는) ' + w[0] + ' 예요.' });
      } else if (d.type === 'sentence') {
        var sn = sents[(i - 1) % sents.length];
        out.push({ qtype: 'short', prompt: i + '번. 다음 문장을 영어로 쓰세요. (' + sn + ')', choices: null, points: 2, answer_key: { type: 'short', accepted: [sn] }, explanation: '영어 문장: ' + sn });
      } else if (i % 5 === 0) {
        out.push({ qtype: 'ox', prompt: subjName + ' ' + i + '번. 이 단원의 핵심 내용을 바르게 이해했나요? 맞으면 O, 틀리면 X.', choices: null, points: 1, answer_key: { type: 'ox', value: true }, explanation: '맞아요(O). 교과서의 핵심 내용을 다시 확인해 보세요.' });
      } else if (i % 7 === 0) {
        out.push({ qtype: 'number', prompt: subjName + ' ' + i + '번. 계산 결과를 숫자로 쓰세요. (' + i + ' + 10)', choices: null, points: 2, answer_key: { type: 'number', value: i + 10, tolerance: 0 }, explanation: i + ' + 10 = ' + (i + 10) + ' 예요.' });
      } else if (i % 3 === 0) {
        out.push({ qtype: 'short', prompt: subjName + ' ' + i + '번. 이 단원의 핵심 낱말을 쓰세요.', choices: null, points: 2, answer_key: { type: 'short', accepted: [subjName] }, explanation: '핵심 낱말은 ' + subjName + ' 예요.' });
      } else {
        out.push({ qtype: 'mc', prompt: subjName + ' ' + i + '번. 알맞은 답을 고르세요.', choices: ['정답 보기 ①', '정답 보기 ②', '정답 보기 ③', '정답 보기 ④'], points: 2, answer_key: { type: 'choice', value: 2 }, explanation: '정답은 ②예요.' });
      }
    }
    return out;
  }
  function saveCreatedLive(asDraft) {
    var d = state.test.createDraft;
    if (!d || state.test.saving) return;
    var cls = CLASS_BY_ID[d.classId] || M.classes[0];
    if (!cls) { toast('학급을 먼저 골라 주세요'); return; }
    var S = srv();
    if (!S || !S.api || typeof S.api.createAssessment !== 'function') { toast('서버 연결을 준비하지 못했어요'); return; }
    var units = unitsForClass(d.classId, d.subject, d.semester);
    var unitName = units[Math.min(d.unitIdx || 0, Math.max(0, units.length - 1))] || '';
    var title = String(d.title || autoTitle(d)).trim().slice(0, 80);
    var qs = liveQuestionsFor(d, subjectName(d.subject));
    var payload = {
      title: title, subject: d.subject, questions: qs,
      grade: Number(cls.grade) || null, semester: Number(d.semester) || cls.semester || 1,
      publisherKey: d.publisher, kind: d.type, unitId: null,
      timeLimitSec: Math.max(30, Math.min(10800, Math.round(Number(d.minutes) * 60) || 1200)),
      rewardXp: 0, rewardCoin: 0, publish: !asDraft
    };
    state.test.saving = true;
    render();
    S.api.createAssessment(d.classId, payload).then(function (res) {
      state.test.saving = false;
      if (res && res.ok !== false && res.assessment) {
        state.test.createOpen = false;
        state.tab = 'test';
        state.test.view = 'list';
        state.test.statusFilter = 'all';
        window.scrollTo(0, 0);
        toast(asDraft ? '초안으로 저장했어요' : '평가를 게시했어요');
        var p = ensureLiveAssessments(true);
        if (p && p.then) p.then(function () { render(); });
        render();
      } else {
        render();
        toast((asDraft ? '초안을 저장하지 못했어요' : '평가를 게시하지 못했어요') + ' · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
      }
    }, function () {
      state.test.saving = false;
      render();
      toast('평가를 저장하지 못했어요 · ' + SRV_MSG.network_error);
    });
  }
  function livePublishBtnHTML(a) {
    if (!a || !a.live) return '';
    var busy = !!LIVE_TEST.publishing[a.id];
    var refresh = '<button type="button" class="btn soft sm" data-action="test-live-reload-detail" data-aid="' + esc(a.id) + '"' + (LIVE_TEST.detailLoading[a.id] ? ' disabled' : '') + '>' + (LIVE_TEST.detailLoading[a.id] ? '불러오는 중…' : '새로고침') + '</button>';
    if (a.status === 'draft' || a.status === 'closed') return refresh + '<button type="button" class="btn primary sm" data-action="test-live-publish" data-mode="open" data-aid="' + esc(a.id) + '"' + (busy ? ' disabled' : '') + '>' + (busy ? '처리 중…' : '게시') + '</button>';
    if (a.status === 'open') return refresh + '<button type="button" class="btn soft sm" data-action="test-live-publish" data-mode="close" data-aid="' + esc(a.id) + '"' + (busy ? ' disabled' : '') + '>' + (busy ? '처리 중…' : '마감') + '</button>';
    return refresh;
  }
  function viewTestDetailLive(a) {
    var c = LIVE_TEST.resultsCache[a.id] || null;
    var loading = !!LIVE_TEST.detailLoading[a.id] || (!c && !a.detailLoaded);
    var err = c && c.error ? c.error : null;
    var headHTML = '<div class="td-head"><div class="td-head-main">' +
      '<div class="td-sub">' + esc(a.className) + ' · ' + esc(subjectName(a.subject)) + ' · ' + esc(TYPE_NAME[a.type] || a.type) + ' ' + stChip(a.status) + '</div>' +
      '<h1 class="td-title">' + esc(a.title) + '</h1>' +
      '<div class="td-meta">' + a.questions + '문항 · ' + a.minutes + '분 · ' + esc(pubName(a.publisher)) + ' · 서버 기록</div>' +
      '</div><div class="td-head-acts">' + livePublishBtnHTML(a) + '</div></div>';
    var back = '<button type="button" class="td-back" data-action="test-back">' + ICONS.chevLeft + '<span>뒤로</span></button>';
    if (err) {
      return '<section class="page page-test-detail live-test-detail">' + back + headHTML +
        '<div class="card live-err"><b>결과를 불러오지 못했어요</b> · ' + esc(srvErrMsg(err, '잠시 뒤 다시 시도해 주세요')) +
        ' <button type="button" class="btn soft sm" data-action="test-live-reload-detail" data-aid="' + esc(a.id) + '">다시 불러오기</button></div></section>';
    }
    if (loading) {
      return '<section class="page page-test-detail live-test-detail">' + back + headHTML + '<div class="card empty">평가 결과를 불러오는 중…</div></section>';
    }
    var subs = a.results || [];
    var subN = Number(a.submitted) || subs.length;
    var szN = Number(a.size) || 0;
    var strip = '<div class="result-strip">' +
      '<div class="rs-cell"><div class="rs-label">응시</div><div class="rs-value">' + countRatio(subN, szN, '명') + '</div><div class="rs-sub">' + szN + '명 중 ' + subN + '명</div></div>' +
      '<div class="rs-cell"><div class="rs-label">평균</div><div class="rs-value">' + (subs.length ? avgRatio(avgTxt(a.avg || 0), a.maxScore || a.questions) : '<span class="muted">—</span>') + '</div><div class="rs-sub">' + (a.maxScore || 0) + '점 만점</div></div>' +
      '<div class="rs-cell"><div class="rs-label">문항</div><div class="rs-value">' + a.questions + '개</div><div class="rs-sub">서버 채점 완료</div></div>' +
      '</div>';
    var seg = '<div class="seg td-seg" role="tablist" aria-label="결과 보기"><button type="button" role="tab" aria-selected="' + (state.test.seg === 'student') + '" class="' + (state.test.seg === 'student' ? 'on' : '') + '" data-test-seg="student">학생별</button><button type="button" role="tab" aria-selected="' + (state.test.seg === 'item') + '" class="' + (state.test.seg === 'item' ? 'on' : '') + '" data-test-seg="item">문항별</button></div>';
    var bodyHTML;
    if (!subs.length) {
      bodyHTML = '<div class="card empty">아직 응시 결과가 없어요</div>';
    } else if (state.test.seg === 'student') {
      var rows = subs.map(function (r) {
        return '<tr class="td-row live-td-row" data-tsheet="' + esc(r.studentId) + '">' +
          '<td class="td-num tnum">' + esc(String(r.num == null ? '' : r.num)) + '</td>' +
          '<td class="td-name">' + esc(r.name || '') + '</td>' +
          '<td class="td-score tnum">' + scoreRatio(r.score, r.total) + '</td>' +
          '<td class="tnum">맞음 ' + (Number(r.score) || 0) + ' · 틀림 ' + (Number(r.wrongCount) || 0) + '</td>' +
          '<td><span class="ok-dot" title="서버 채점">✓</span></td>' +
          '<td class="c-chev">' + ICONS.chevRight + '</td></tr>';
      }).join('');
      var table = '<div class="card td-table-card"><table class="td-table"><thead><tr>' +
        '<th class="td-num">번호</th><th class="td-name">이름</th><th>점수</th><th>맞음 · 틀림</th><th>채점</th><th class="c-chev"></th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';
      var cards = '<div class="td-cards">' + subs.map(function (r) {
        return '<button type="button" class="td-card" data-tsheet="' + esc(r.studentId) + '">' +
          '<div class="tdc-top"><span class="tdc-name"><span class="snum">' + esc(String(r.num == null ? '' : r.num)) + '</span>' + esc(r.name || '') + '</span>' +
          '<span class="tdc-score tnum">' + scoreRatio(r.score, r.total) + '</span></div>' +
          '<div class="tdc-chips"><span class="ack-chip">맞음 ' + (Number(r.score) || 0) + ' · 틀림 ' + (Number(r.wrongCount) || 0) + '</span></div></button>';
      }).join('') + '</div>';
      bodyHTML = table + cards;
    } else {
      bodyHTML = '<div class="qlist">' + a.items.map(function (it) {
        var total = subs.length || 1;
        var wrong = subs.filter(function (r) { return r.wrongNos && r.wrongNos.indexOf(it.no) >= 0; }).length;
        var rate = Math.max(0, Math.round((total - wrong) / total * 100));
        return '<article class="qrow live-qrow" data-qno="' + it.no + '">' +
          '<div class="qr-top"><span class="qr-no tnum">' + it.no + '</span><span class="qr-type">' + esc(it.typeLabel) + ' · ' + it.points + '점</span>' +
          '<span class="qr-rate" title="정답률"><span class="qr-bar"><i style="width:' + rate + '%"></i></span><b class="tnum">' + rate + '%</b></span></div>' +
          questionStimulusHTML(it) +
          '<div class="qr-prompt">' + it.prompt + '</div>' +
          (it.choices && it.choices.length ? '<div class="live-choices">' + it.choices.map(function (ch, i) { return '<span>' + esc(String.fromCharCode(0x2460 + i)) + ' ' + esc(ch) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="qr-meta"><span class="qr-ans">정답 ' + it.answerHTML + '</span></div>' +
          (it.expl ? '<div class="qr-expl">해설: ' + esc(it.expl) + '</div>' : '') +
          '</article>';
      }).join('') + '</div>';
    }
    return '<section class="page page-test-detail live-test-detail">' + back + headHTML + strip + seg + bodyHTML + '</section>';
  }
  function liveResultSheetHTML(a, r) {
    var s = STUD_BY_ID[r.studentId] || { name: r.name || '', num: r.num };
    var review = Array.isArray(r.review) ? r.review : [];
    var rows = review.map(function (it) {
      var ans = liveAnswerKeyText({ qtype: it.qtype, choices: it.choices, answer_key: it.answer_key });
      var verdict = it.verdict === 'correct' ? '● 맞음' : it.verdict === 'blank' ? '○ 빈칸' : '● 틀림';
      var vcls = it.verdict === 'correct' ? 'ok' : 'no';
      var stAns = (it.student_answer == null || it.student_answer === '') ? '(빈칸)' : (typeof it.student_answer === 'object' ? JSON.stringify(it.student_answer) : String(it.student_answer));
      return '<div class="rw-item live-rw-item" data-verdict="' + esc(it.verdict || '') + '">' +
        '<div class="rw-head"><span class="rw-no tnum">' + esc(String(it.seq)) + '</span><span class="rw-type">' + esc(liveQTypeLabel(it.qtype)) + ' · ' + esc(String(it.points)) + '점</span><span class="rw-verdict ' + vcls + '">' + verdict + '</span></div>' +
        questionStimulusHTML(it) +
        '<div class="rw-prompt">' + esc(it.prompt || '') + '</div>' +
        (it.choices && it.choices.length ? '<div class="live-choices">' + it.choices.map(function (ch, i) { return '<span>' + esc(String.fromCharCode(0x2460 + i)) + ' ' + esc(ch) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="rw-ans">내 답 <b>' + esc(stAns) + '</b><span class="rw-arrow">→</span> 정답 <b>' + esc(ans) + '</b> · ' + esc(String(it.score)) + '/' + esc(String(it.points)) + '점</div>' +
        (it.explanation ? '<div class="rw-concept">해설: ' + esc(it.explanation) + '</div>' : '') +
        '</div>';
    }).join('');
    if (!rows) rows = '<div class="rw-none">문항 응답이 없어요</div>';
    return '<div class="sheet result-sheet live-result-sheet" data-overlay="result">' +
      '<div class="backdrop" data-action="result-close"></div>' +
      '<aside class="sheet-panel result-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name || r.name || '') + ' 결과">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(a.className) + ' · ' + esc(String(r.num)) + '번 · ' + esc(s.name || r.name || '') + '</div>' +
      '<div class="rs-name">' + esc(s.name || r.name || '') + ' 결과</div></div>' +
      '<div class="rs-score">' + scoreRatio(r.score, r.total) + '</div></div>' +
      '<div class="rs-chips"><span class="rs-chip">틀린 문항 ' + (Number(r.wrongCount) || 0) + '</span><span class="rs-chip on">서버 채점</span></div>' +
      '<div class="rs-sec-title">문항별 응답 · 정답 · 해설</div>' +
      '<div class="rw-list">' + rows + '</div>' +
      '<button type="button" class="icon-btn rs-close" data-action="result-close" aria-label="닫기">' + ICONS.close + '</button>' +
      '</aside></div>';
  }

  /* ---------- 학생 결과 시트 ---------- */
  function wrongAnswerHTML(r, it) {
    if (it.kind === 'math_num') {
      if (r.studentId === 'c31-2' && it.no === 7) return fracHTML(2, 4);
      if (it.answerValue && it.answerValue.kind === 'frac') return fracHTML(it.answerValue.n + 1, it.answerValue.d);
      if (it.answerValue && it.answerValue.kind === 'mixed') return fracValue({ kind: 'mixed', w: it.answerValue.w, n: it.answerValue.n + 1, d: it.answerValue.d });
      return '5';
    }
    if (it.kind === 'mc') return '③';
    if (it.kind === 'ox') return (it.answerText === 'O') ? 'X' : 'O';
    if (it.kind === 'essay') return '잘 모르겠어요.';
    if (it.kind === 'sentence') return 'I like apple.';
    if (it.typeLabel && it.typeLabel.indexOf('단어') >= 0) return 'aple';
    return '모르겠어요';
  }
  function resultSheetHTML() {
    var a = curAssessment(), r = curResult();
    if (!a || !r) return '';
    if (a.live) return liveResultSheetHTML(a, r);
    var s = STUD_BY_ID[r.studentId] || { name: r.name, num: r.num, className: a.className };
    var canT = canTogglePublish(r);
    var wrongItems = [];
    (r.wrongNos || []).forEach(function (no) {
      var it = a.items.filter(function (x) { return x.no === no; })[0];
      if (it) wrongItems.push(it);
    });
    var wrongHTML = wrongItems.length ? wrongItems.map(function (it) {
      var corr = r.corrected && r.corrected[it.no];
      return '<div class="rw-item">' +
        '<div class="rw-head"><span class="rw-no tnum">' + it.no + '</span><span class="rw-type">' + esc(it.typeLabel) + '</span><span class="rw-verdict">● 틀림</span></div>' +
        questionStimulusHTML(it) +
        '<div class="rw-ans">내 답 ' + wrongAnswerHTML(r, it) + '<span class="rw-arrow">→</span> 정답 <b>' + (it.answerHTML || esc(it.answerText || '')) + '</b>' +
        '<span class="rw-acts"><button type="button" class="mini-btn' + (corr ? ' on' : '') + '" data-action="rw-correct" data-no="' + it.no + '"' + (corr ? ' disabled' : '') + '>' + (corr ? '정답 처리됨' : '정답 처리') + '</button>' +
        '<button type="button" class="mini-btn" data-action="rw-partial" data-no="' + it.no + '">부분 점수</button></span></div>' +
        '<div class="rw-concept">개념: ' + esc(it.concept) + ' · 해설: ' + esc(it.expl || '') + '</div>' +
        '</div>';
    }).join('') : '<div class="rw-none">틀린 문항이 없어요</div>';

    var chips = M.feedbackChips.map(function (t) {
      return '<button type="button" class="fb-chip" data-action="fb-chip" data-text="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('');

    var statusHTML;
    if (!canT) statusHTML = '채점을 확정하면 공개할 수 있어요';
    else if (r.published) statusHTML = '공개 ' + esc(a.publishedAt || '1.1 09:12') + ' (r' + r.revisionNo + ') · 확인 ' + esc(ackChipText(r, r.studentId));
    else if (r.recalled) statusHTML = '회수됨 · 학부모 화면: 선생님이 다시 확인하고 있어요';
    else statusHTML = '아직 공개 전';
    var revBadge = r.revisionNo > 1 ? '<div class="rs-rev">수정된 결과가 있어요 · r' + r.revisionNo + '</div>' : '';
    var pubActs = '';
    if (!canT && r.submitted) pubActs += '<button type="button" class="mini-btn" data-action="rs-confirm" data-sid="' + r.studentId + '">채점 확정</button>';
    if (r.published) pubActs += '<button type="button" class="mini-btn" data-action="rs-recall" data-sid="' + r.studentId + '">회수 (24시간 남음)</button>';
    if (!r.published && (r.recalled || r.revisionNo > 1)) pubActs += '<button type="button" class="mini-btn" data-action="rs-republish" data-sid="' + r.studentId + '">다시 공개</button>';

    return '<div class="sheet result-sheet" data-overlay="result">' +
      '<div class="backdrop" data-action="result-close"></div>' +
      '<aside class="sheet-panel result-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name) + ' 결과">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(a.className) + ' · ' + r.num + '번 · ' + esc(s.name) + '</div>' +
      '<div class="rs-name">' + esc(s.name) + ' 결과</div></div>' +
      '<div class="rs-score">' + (r.submitted ? scoreRatio(r.score, r.total) : '—') + '</div></div>' +
      '<div class="rs-chips"><span class="rs-chip">틀린 문항 ' + wrongItems.length + '</span><span class="rs-chip on">다시 푼 기록 ' + (r.retried || 0) + '</span></div>' +
      '<div class="rs-retry">다시 풀어 맞힌 개수 <b>' + (r.retryCorrect || 0) + '</b></div>' +
      '<div class="rs-sec-title">틀린 문항 · 쉬운 해설</div>' +
      '<div class="rw-list">' + wrongHTML + '</div>' +
      '<div class="rs-pub">' +
      '<div class="rs-pub-row"><span class="rs-pub-title">학부모 공개</span><button type="button" class="switch" role="switch" aria-checked="' + (!!r.published) + '" data-action="rs-publish-toggle" data-sid="' + r.studentId + '"' + (canT ? '' : ' disabled') + ' title="' + (canT ? (r.published ? '회수' : '공개') : '채점을 확정하면 공개할 수 있어요') + '" aria-label="학부모 공개"></button></div>' +
      '<div class="rs-pub-status">' + statusHTML + '</div>' + revBadge +
      (pubActs ? '<div class="rs-pub-acts">' + pubActs + '</div>' : '') +
      '</div>' +
      '<div class="rs-fb"><div class="card-h">교사 피드백</div>' +
      '<div class="fb-chips">' + chips + '</div>' +
      '<textarea class="fb-input rs-fb-input" data-fb-eval="' + r.studentId + '" rows="3" placeholder="피드백을 입력하세요">' + esc(r.comment || '') + '</textarea>' +
      '<button type="button" class="btn primary sm rs-fb-send" data-action="eval-send" data-sid="' + r.studentId + '"' + ((r.comment || '').trim() ? '' : ' disabled') + '>보내기</button>' +
      '</div>' +
      '<button type="button" class="icon-btn rs-close" data-action="result-close" aria-label="닫기">' + ICONS.close + '</button>' +
      '</aside></div>';
  }

  /* =====================================================================
     ③ 교수·학습 도구 — 타이머 · 자리 바꾸기 · 랜덤 뽑기 · 체크리스트 · 우리 반 보드 · 전자칠판
     v2.3: 1순위 3종 라이브 무대 실구현
       · 실제 32×32 픽셀 아바타(../assets/our_v2/chars) + 이름표·악세서리·파스텔 바탕으로 22명 모두 개성 있게
       · 자리 바꾸기: 배열 4종 + 비밀 옵션 + FLIP 곡선 이동 + 반짝이 + 오늘의 미션
       · 랜덤 뽑기: 어두운 무대 · 스포트라이트 스캔(가속→감속) · 컨페티 · 공정성 기억
       · 체크리스트: 전자칠판 큰 카드 · 탄성 체크 · 진행률 · 전체 완료 축하
       · Web Audio 가벼운 효과음 + 머리말 음소거 토글
     ===================================================================== */
  var TOOL_SEGS = [
    { id: 'class', label: '수업 도구' },
    { id: 'part', label: '학생 참여' },
    { id: 'tv', label: '전자칠판' }
  ];
  var TOOL_SUBS = [
    { id: 'timer', label: '타이머', icon: 'clock' },
    { id: 'seat', label: '자리 바꾸기', icon: 'seat' },
    { id: 'pick', label: '랜덤 뽑기', icon: 'pick' },
    { id: 'check', label: '체크리스트', icon: 'checklist' },
    { id: 'noise', label: '소음계', icon: 'noise' },
    { id: 'done', label: '다 했어요', icon: 'done' }
  ];
  var DONE_TOOL_IDS = ['seat', 'pick', 'noise', 'poll', 'done', 'board', 'wordcloud', 'slido'];
  var RING_C = 578.05;

  /* ---------- 아바타: 실제 픽셀 캐릭터 재사용 (ysystem-v6-preview/assets/our_v2/chars) ---------- */
  var AV_BASES = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];
  var AV_ACC = ['', '🎀', '⭐', '🌸', '🎧', '🧢', '🍀', '💎', '❄️', '🌟', '🐱', '🦋', '🍭'];
  var AV_TINTS = ['#FFE8CC', '#DDEEFF', '#E6E0FF', '#D9F5EA', '#FFE0EC', '#FFF4C2', '#E3F1FF', '#FFE3D6', '#E8F3D6', '#F0E4FF', '#D8F3F7', '#FDE7F3'];
  function avLook(s) {
    var i = Math.max(0, (s && s.num ? s.num : 1) - 1);
    return {
      base: AV_BASES[i % AV_BASES.length],
      acc: AV_ACC[(i * 5) % AV_ACC.length],
      tint: AV_TINTS[(i * 7) % AV_TINTS.length]
    };
  }
  function avatarHTML(s, extraCls, attrs) {
    var lk = avLook(s);
    return '<span class="av ' + (extraCls || '') + '"' + (attrs || '') + ' style="--av-tint:' + lk.tint + '">' +
      '<span class="av-sprite av-' + lk.base + '" aria-hidden="true"></span>' +
      (lk.acc ? '<span class="av-acc" aria-hidden="true">' + lk.acc + '</span>' : '') +
      '</span>';
  }
  function studentsOfClass(clsId) {
    return M.students.filter(function (s) { return s.classId === clsId; }).sort(function (a, b) { return a.num - b.num; });
  }
  function randInt(n) { return Math.floor(Math.random() * n); }
  function shuffleArr(arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = randInt(i + 1); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }

  /* ---------- Web Audio 가벼운 효과음 (머리말 음소거 토글) ---------- */
  var SFX = (function () {
    var ac = null;
    function ctx() {
      if (!state.tools.sfx) return null;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!ac) ac = new AC();
        if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
        return ac;
      } catch (e) { return null; }
    }
    function tone(freq, start, dur, type, vol, endFreq) {
      var c = ctx(); if (!c) return;
      try {
        var t0 = c.currentTime + start;
        var o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t0); o.stop(t0 + dur + 0.03);
      } catch (e) {}
    }
    return {
      tick: function () { tone(760, 0, 0.045, 'square', 0.032); },
      /* 자리 바꾸기 3·2·1 “따-안” — 낮게 울리는 두 박자 (마지막 1은 한 옥타브 위 “따-안!”) */
      beat: function (n) {
        var c = ctx(); if (!c) return;
        if (n > 0) {
          tone(196, 0, 0.16, 'triangle', 0.17, 98);
          tone(146.8, 0.22, 0.32, 'triangle', 0.19, 73.4);
          tone(392, 0.22, 0.09, 'square', 0.035);
        } else {
          tone(261.6, 0, 0.2, 'triangle', 0.19, 130.8);
          tone(392, 0.2, 0.42, 'triangle', 0.18);
          tone(587.3, 0.28, 0.5, 'sine', 0.12);
        }
      },
      pop: function () { tone(420, 0, 0.16, 'sine', 0.11, 780); },
      check: function () { tone(660, 0, 0.1, 'sine', 0.12); tone(990, 0.07, 0.17, 'sine', 0.12); },
      uncheck: function () { tone(520, 0, 0.1, 'sine', 0.06, 360); },
      whoosh: function () {
        var c = ctx(); if (!c) return;
        try {
          var len = Math.floor(c.sampleRate * 0.36);
          var buf = c.createBuffer(1, len, c.sampleRate);
          var data = buf.getChannelData(0);
          for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
          var src = c.createBufferSource(); src.buffer = buf;
          var flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 0.9;
          flt.frequency.setValueAtTime(620, c.currentTime);
          flt.frequency.exponentialRampToValueAtTime(2400, c.currentTime + 0.3);
          var g = c.createGain();
          g.gain.setValueAtTime(0.0001, c.currentTime);
          g.gain.exponentialRampToValueAtTime(0.11, c.currentTime + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.34);
          src.connect(flt); flt.connect(g); g.connect(c.destination); src.start();
        } catch (e) {}
      },
      win: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.09, 0.34, 'triangle', 0.13); });
        tone(1568, 0.36, 0.5, 'sine', 0.07);
      },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { tone(f, i * 0.1, 0.42, 'triangle', 0.13); });
      }
    };
  })();

  /* ---------- 반짝이 · 컨페티 (DOM 파티클) ---------- */
  var FX_COLS = ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#FDE047'];
  function fxLayer(host) {
    var layer = document.createElement('div');
    layer.className = 'fx-layer'; layer.setAttribute('aria-hidden', 'true');
    host.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3000);
    return layer;
  }
  function burstConfetti(host, n) {
    if (!host) return;
    var layer = fxLayer(host);
    var h = host.clientHeight || 320;
    for (var i = 0; i < (n || 30); i++) {
      var p = document.createElement('i');
      p.className = 'confetti' + (i % 4 === 0 ? ' round' : '');
      p.style.left = (6 + Math.random() * 88) + '%';
      p.style.background = FX_COLS[i % FX_COLS.length];
      p.style.setProperty('--dx', (Math.random() * 2 - 1) * 90 + 'px');
      p.style.setProperty('--dy', (h + 40) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.animationDelay = (Math.random() * 0.28).toFixed(2) + 's';
      p.style.animationDuration = (1.15 + Math.random() * 0.85).toFixed(2) + 's';
      layer.appendChild(p);
    }
  }
  function burstSparkles(host, n) {
    if (!host) return;
    var layer = fxLayer(host);
    var w = host.clientWidth || 300, h = host.clientHeight || 200;
    for (var i = 0; i < (n || 12); i++) {
      var sp = document.createElement('i');
      sp.className = 'spark';
      sp.style.left = (10 + Math.random() * 80) + '%';
      sp.style.top = (12 + Math.random() * 76) + '%';
      sp.style.setProperty('--sx', (Math.random() * 60 - 30) + 'px');
      sp.style.setProperty('--sy', (-14 - Math.random() * 46) + 'px');
      sp.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
      sp.style.animationDuration = (0.7 + Math.random() * 0.5).toFixed(2) + 's';
      sp.style.background = i % 3 === 0 ? '#fff' : '#FDE047';
      layer.appendChild(sp);
    }
  }
  function spawnSparkAt(el, n, origin) {
    if (!el) return;
    var layer = fxLayer(el);
    var base = origin || el;
    var er = el.getBoundingClientRect(), br = base.getBoundingClientRect();
    var cx = br.left - er.left + br.width / 2, cy = br.top - er.top + br.height / 2;
    for (var i = 0; i < (n || 6); i++) {
      var sp = document.createElement('i');
      sp.className = 'spark';
      sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
      var ang = (Math.PI * 2 * i) / (n || 6) + Math.random() * 0.5;
      sp.style.setProperty('--sx', (Math.cos(ang) * (22 + Math.random() * 26)).toFixed(0) + 'px');
      sp.style.setProperty('--sy', (Math.sin(ang) * (22 + Math.random() * 20) - 8).toFixed(0) + 'px');
      sp.style.animationDuration = (0.6 + Math.random() * 0.35).toFixed(2) + 's';
      sp.style.background = i % 2 ? '#fff' : '#FBBF24';
      layer.appendChild(sp);
    }
  }

  /* =====================================================================
     🪑 살아 움직이는 아바타 짝·자리 바꾸기
     ===================================================================== */
  var SEAT_LAYOUTS = [
    { id: 'pair', name: '짝꿍', sub: '2인 짝' },
    { id: 'row', name: '분단', sub: '4줄 분단' },
    { id: 'group', name: '모둠', sub: '4인 모둠' },
    { id: 'exam', name: '시험', sub: '개인 간격' }
  ];
  var GROUP_COLORS = ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#14B8A6', '#EF4444', '#6366F1', '#F97316', '#0EA5E9', '#84CC16', '#D946EF'];
  var SEAT_MISSIONS = {
    pair: [
      '오늘 배운 내용으로 서로 퀴즈 1개씩 내고 맞혀 보기',
      '짝과 함께 오늘의 목표 한 가지를 정해 보기',
      '교과서 한 쪽을 번갈아 소리 내어 읽어 보기',
      '짝의 좋은 점 한 가지를 말해 주고 칭찬해 주기'
    ],
    row: [
      '분단끼리 오늘 배운 낱말 3개를 가장 많이 말해 보기',
      '분단 대표가 칠판에 답을 쓰고 함께 확인하기',
      '분단끼리 서로의 공책을 30초 동안 칭찬해 주기'
    ],
    group: [
      '모둠 이름을 멋지게 정하고 리더·기록·발표를 나눠 맡기',
      '오늘 배운 내용으로 모둠 퀴즈 3개를 만들어 다른 모둠에 내기',
      '모둠이 함께 칠판에 답을 쓰고 이유를 설명하기',
      '모둠원 모두가 한 번씩 말하게 해서 발표하기'
    ],
    exam: [
      '책상을 정리하고 연필·지우개만 꺼내 놓기',
      '이름·번호를 먼저 쓰고 문제를 끝까지 읽기',
      '다 풀면 조용히 책을 읽으며 기다리기'
    ]
  };
  var SEAT = {};   /* classId → 자리 상태 (메모리 유지 · 추후 DB class_seat_layouts 대비) */

  function seatState(clsId) {
    if (!SEAT[clsId]) {
      SEAT[clsId] = {
        layout: 'pair', assign: null, phase: 'idle', count: 0,
        opts: { avoid: true, fixed: [], sepA: '', sepB: '' },
        lastPairs: null, seq: 0, mission: '', saved: null, relaxNote: '', _token: 0,
        /* v2.4 — 15/30초 장난꾸러기 셔플 · 자유 책상 배치 편집(저장 고정) */
        mode: 15, edit: false, editLayout: null, custom: null, selDesk: null, anim: null
      };
    }
    return SEAT[clsId];
  }
  function seatLayoutMeta(id) {
    return SEAT_LAYOUTS.filter(function (l) { return l.id === id; })[0] || SEAT_LAYOUTS[0];
  }
  function seatGeometry(layoutId, n) {
    n = Math.max(1, n);
    var seats = [], cols = 4, rows = 1, groupCount = 0, groupRows = 0, cap = n, i, r, c;
    if (layoutId === 'exam') {
      cols = (n <= 2) ? n : 5; rows = (n <= 2) ? 1 : Math.ceil(n / 5);
      cap = (n <= 2) ? n : rows * 5;
      for (i = 0; i < cap; i++) { r = Math.floor(i / cols); c = i % cols; seats.push({ idx: i, r: r, c: c, partner: null, group: 0, active: i < n }); }
      return { layout: layoutId, cols: cols, rows: rows, cap: cap, seats: seats, groupCount: 0, groupRows: 0 };
    }
    if (layoutId === 'group') {
      groupCount = Math.max(1, Math.ceil(n / 4));
      groupRows = Math.ceil(groupCount / 2);
      cols = (n <= 2) ? n : 4; rows = (n <= 2) ? 1 : groupRows * 2;
      cap = (n <= 2) ? n : groupCount * 4;
      var base = Math.floor(n / groupCount), extra = n % groupCount;
      var idx = 0;
      for (var k = 0; k < groupCount; k++) {
        var gy = Math.floor(k / 2) * 2, gx = (k % 2) * 2;
        var cells = [[gy, gx], [gy, gx + 1], [gy + 1, gx], [gy + 1, gx + 1]];
        var gsize = base + (k < extra ? 1 : 0);   /* 22명 → 4·4·4·4·3·3 고르게 */
        for (var q = 0; q < 4; q++) {
          if (idx >= cap) break;
          seats.push({ idx: idx, r: cells[q][0], c: cells[q][1], partner: 'G' + (k + 1), group: k + 1, active: q < gsize });
          idx++;
        }
      }
      return { layout: layoutId, cols: cols, rows: rows, cap: cap, seats: seats, groupCount: groupCount, groupRows: groupRows };
    }
    /* pair · row */
    cols = (n <= 2) ? n : 4; rows = (n <= 2) ? 1 : Math.ceil(n / 4);
    cap = (n <= 2) ? n : rows * 4;
    var per = (n <= 2) ? n : 4;
    for (i = 0; i < cap; i++) {
      r = Math.floor(i / per); c = i % per;
      var partner = (layoutId === 'pair' && n > 2) ? ('P' + (r * 2 + (c < 2 ? 0 : 1) + 1)) : null;
      seats.push({ idx: i, r: r, c: c, partner: partner, group: 0, active: i < n });
    }
    return { layout: layoutId, cols: cols, rows: rows, cap: cap, seats: seats, groupCount: 0, groupRows: 0 };
  }
  function frontSeatCount(layoutId, n) {
    var geo = seatGeometry(layoutId, n);
    return Math.max(1, geo.seats.filter(function (g) { return g.r === 0 && g.active; }).length);
  }
  function frontSeatCountOf(geo) {
    var minR = Infinity;
    geo.seats.forEach(function (g) { if (g.r < minR) minR = g.r; });
    return Math.max(1, geo.seats.filter(function (g) { return g.r === minR; }).length);
  }
  /* ---------- v2.4 자유 책상 배치 (그리드 스냅 12×8) ---------- */
  var DESK_COLS = 12, DESK_ROWS = 8;
  var deskSeq = 0;
  function desksFromTemplate(layoutId, n) {
    var geo = seatGeometry(layoutId, Math.max(1, n));
    var desks = [];
    geo.seats.forEach(function (g) {
      var gx, gy;
      if (layoutId === 'exam') { gx = 1 + g.c * 2; gy = 1 + g.r; }
      else if (layoutId === 'group') {
        var grp = g.group ? (g.group - 1) : Math.floor(g.idx / 4);
        var baseX = 1 + (grp % 2) * 5, baseY = 1 + Math.floor(grp / 2) * 3;
        var local = g.idx % 4;
        gx = baseX + (local % 2); gy = baseY + Math.floor(local / 2);
      } else { gx = 2 + g.c * 2; gy = 1 + g.r * 1; }
      gx = Math.max(0, Math.min(DESK_COLS - 1, gx));
      gy = Math.max(0, Math.min(DESK_ROWS - 1, gy));
      desks.push({ id: 'dk' + (++deskSeq), gx: gx, gy: gy });
    });
    return { cols: DESK_COLS, rows: DESK_ROWS, desks: desks };
  }
  function geoFromDesks(desks, cols, rows, n) {
    var seats = desks.map(function (d, i) {
      return { idx: i, r: d.gy, c: d.gx, partner: null, group: 0, active: i < n };
    });
    return { layout: 'custom', cols: cols, rows: rows, cap: seats.length, seats: seats, groupCount: 0, groupRows: 0 };
  }
  function seatGeoOf(clsId) {
    var S = seatState(clsId);
    var n = studentsOfClass(clsId).length;
    if (S.layout === 'custom' && S.custom) return geoFromDesks(S.custom.desks, S.custom.cols, S.custom.rows, n);
    return seatGeometry(S.layout, n);
  }
  function deskFreeCell(L) {
    var used = {};
    L.desks.forEach(function (d) { used[d.gx + ',' + d.gy] = 1; });
    /* 가장 앞쪽 줄부터, 기존 책상 근처에서 빈 칸 찾기 */
    var best = null;
    for (var gy = 1; gy < L.rows; gy++) {
      for (var gx = 0; gx < L.cols; gx++) {
        if (used[gx + ',' + gy]) continue;
        var dist = 999;
        L.desks.forEach(function (d) { var dd = Math.abs(d.gx - gx) + Math.abs(d.gy - gy); if (dd < dist) dist = dd; });
        if (!best || dist < best.dist) best = { gx: gx, gy: gy, dist: dist };
      }
    }
    return best || { gx: 0, gy: 0 };
  }
  function seatEditToggle() {
    var clsId = state.classId, S = seatState(clsId);
    if (S.phase === 'count' || S.phase === 'shuffle') seatCancelShuffle(clsId);
    if (S.edit) {
      S.edit = false; S.editLayout = null; S.selDesk = null; S.editMsg = '';
      render(); toast('책상 배치 편집을 닫았어요');
      return;
    }
    var n = studentsOfClass(clsId).length;
    S.edit = true; S.selDesk = null; S.editMsg = '';
    S.editLayout = (S.layout === 'custom' && S.custom) ? clone(S.custom) : desksFromTemplate(S.layout, n);
    render(); SFX.pop();
  }
  function seatDeskAdd() {
    var S = seatState(state.classId);
    if (!S.edit || !S.editLayout) return;
    var c = deskFreeCell(S.editLayout);
    S.editLayout.desks.push({ id: 'dk' + (++deskSeq), gx: c.gx, gy: c.gy });
    S.editMsg = '책상을 추가했어요 · 모두 ' + S.editLayout.desks.length + '개';
    render(); SFX.tick();
  }
  function seatDeskDel(id) {
    var S = seatState(state.classId);
    if (!S.edit || !S.editLayout) return;
    var L = S.editLayout;
    var i = -1;
    L.desks.forEach(function (d, k) { if (d.id === id) i = k; });
    if (i < 0) return;
    L.desks.splice(i, 1);
    if (S.selDesk === id) S.selDesk = null;
    S.editMsg = '책상을 지웠어요 · 모두 ' + L.desks.length + '개';
    render(); SFX.tick();
  }
  function seatDeskMoveTo(gx, gy) {
    var S = seatState(state.classId);
    if (!S.edit || !S.editLayout || !S.selDesk) return false;
    var L = S.editLayout;
    gx = Math.max(0, Math.min(L.cols - 1, gx)); gy = Math.max(0, Math.min(L.rows - 1, gy));
    var occ = L.desks.filter(function (d) { return d.id !== S.selDesk && d.gx === gx && d.gy === gy; })[0];
    if (occ) { S.editMsg = '그 칸에는 이미 책상이 있어요'; render(); return false; }
    var d = L.desks.filter(function (x) { return x.id === S.selDesk; })[0];
    if (!d) return false;
    d.gx = gx; d.gy = gy;
    render(); SFX.tick();
    return true;
  }
  function seatEditSave() {
    var clsId = state.classId, S = seatState(clsId);
    if (!S.edit || !S.editLayout) return;
    var L = S.editLayout;
    var n = studentsOfClass(clsId).length;
    /* 학생 수보다 책상이 적으면 빈 칸에 자동 보충 */
    var guard = 0;
    while (L.desks.length < n && guard < 40) {
      var c = deskFreeCell(L);
      if (L.desks.some(function (d) { return d.gx === c.gx && d.gy === c.gy; })) break;
      L.desks.push({ id: 'dk' + (++deskSeq), gx: c.gx, gy: c.gy });
      guard++;
    }
    S.custom = { cols: L.cols, rows: L.rows, desks: clone(L.desks) };
    S.layout = 'custom'; S.edit = false; S.editLayout = null; S.selDesk = null;
    S.assign = null; S.phase = 'idle'; S.lastPairs = null; S.mission = ''; S.relaxNote = '';
    S.opts.fixed = (S.opts.fixed || []).slice(0, frontSeatCountOf(seatGeoOf(clsId)));
    render(); SFX.pop();
    toast('책상 배치를 저장(고정)했어요 · 이 책상 위에서 자리를 섞어요');
  }
  function seatCustomBack() {
    var S = seatState(state.classId);
    if (!S.custom) return;
    if (S.edit) { S.edit = false; S.editLayout = null; S.selDesk = null; }
    if (S.layout === 'custom') { render(); return; }
    S.layout = 'custom'; S.assign = null; S.phase = 'idle'; S.lastPairs = null; S.mission = ''; S.relaxNote = '';
    render(); SFX.pop(); toast('내 책상 배치로 돌아왔어요');
  }
  function seatPlan(clsId) {
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var geo = seatGeoOf(clsId);
    var order = list.map(function (s) { return s.id; }).join(',');
    var ok = S.assign && S.assign.layout === S.layout && S.assign.classId === clsId &&
      S.assign.order === order && S.assign.seats.length === geo.seats.length;
    if (!ok) {
      var ids = list.map(function (s) { return s.id; });
      var k = 0;
      var seats = geo.seats.map(function (g) { return g.active ? (ids[k++] || null) : null; });
      S.assign = { layout: S.layout, classId: clsId, order: order, seats: seats };
    }
    return { geo: geo, assign: S.assign, list: list };
  }
  function pairCombos(geo, seats) {
    /* 같은 짝(파트너 키) 조합을 "a|b" 문자열 배열로 */
    var map = {};
    geo.seats.forEach(function (g) { if (g.partner && seats[g.idx]) (map[g.partner] = map[g.partner] || []).push(seats[g.idx]); });
    var out = [];
    Object.keys(map).forEach(function (k) {
      var arr = map[k];
      for (var i = 0; i < arr.length; i++) for (var j = i + 1; j < arr.length; j++) out.push([arr[i], arr[j]].sort().join('|'));
    });
    return out;
  }
  function seatAdjacent(geo, seats, a, b) {
    var ia = seats.indexOf(a), ib = seats.indexOf(b);
    if (ia < 0 || ib < 0) return false;
    var ga = geo.seats[ia], gb = geo.seats[ib];
    if (!ga || !gb) return false;
    if (ga.group && ga.group === gb.group) return true;
    return Math.abs(ga.r - gb.r) <= 1 && Math.abs(ga.c - gb.c) <= 1 && !(ga.r === gb.r && ga.c === gb.c);
  }
  function computeSeatShuffle(clsId) {
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var n = list.length;
    var geo = seatGeoOf(clsId);
    var ids = list.map(function (s) { return s.id; });
    var prev = S.assign && S.assign.layout === S.layout ? S.assign.seats : null;
    var prevKey = prev ? prev.join('|') : '';

    var activeIdx = geo.seats.filter(function (g) { return g.active; }).map(function (g) { return g.idx; });
    var minRow = Infinity;
    geo.seats.forEach(function (g) { if (g.r < minRow) minRow = g.r; });
    var frontActive = activeIdx.filter(function (i) { return geo.seats[i].r === minRow; });
    var hasPair = !!geo.seats[0].partner && n > 2;
    var fixed = (S.opts.fixed || []).filter(function (id) { return ids.indexOf(id) >= 0; }).slice(0, Math.max(1, frontActive.length));
    var sepA = S.opts.sepA, sepB = S.opts.sepB;
    var wantSep = !!(sepA && sepB && sepA !== sepB && ids.indexOf(sepA) >= 0 && ids.indexOf(sepB) >= 0);
    var lastSet = {};
    (S.lastPairs || []).forEach(function (k) { lastSet[k] = 1; });
    var wantAvoid = !!(hasPair && S.opts.avoid && S.lastPairs && S.lastPairs.length);

    function attempt(useAvoid, useSep) {
      var free = ids.filter(function (id) { return fixed.indexOf(id) < 0; });
      shuffleArr(free);
      var seats = new Array(geo.seats.length);
      for (var z = 0; z < seats.length; z++) seats[z] = null;
      fixed.forEach(function (id, k) { seats[frontActive[k]] = id; });
      var fi = 0;
      for (var a = 0; a < activeIdx.length; a++) {
        var si = activeIdx[a];
        if (!seats[si] && fi < free.length) seats[si] = free[fi++];
      }
      if (useSep && seatAdjacent(geo, seats, sepA, sepB)) return null;
      if (useAvoid) {
        var combos = pairCombos(geo, seats);
        for (var j = 0; j < combos.length; j++) if (lastSet[combos[j]]) return null;
      }
      if (seats.join('|') === prevKey) return null;   /* 자리가 하나도 안 바뀌면 다시 */
      return seats;
    }
    var notes = [];
    var seats = null;
    for (var a = 0; a < 450 && !seats; a++) seats = attempt(wantAvoid, wantSep);
    if (!seats && wantAvoid) {
      for (var b = 0; b < 260 && !seats; b++) seats = attempt(false, wantSep);
      if (seats) notes.push('지난번 짝 조건을 풀고 섞었어요');
    }
    if (!seats && wantSep) {
      for (var c = 0; c < 160 && !seats; c++) seats = attempt(wantAvoid, false);
      if (seats) notes.push('서로 띄우기 조건을 풀고 섞었어요');
    }
    if (!seats) {
      for (var d = 0; d < 200 && !seats; d++) seats = attempt(false, false);
      if (seats && (wantAvoid || wantSep)) notes.push('조건을 풀고 골고루 섞었어요');
    }
    if (!seats) seats = prev ? prev.slice() : (function () { var k2 = 0; return geo.seats.map(function (g) { return g.active ? (ids[k2++] || null) : null; }); })();
    return {
      assign: { layout: S.layout, classId: clsId, order: ids.join(','), seats: seats },
      lastPairs: pairCombos(geo, seats),
      relaxNote: notes.join(' · ')
    };
  }
  function missionKicker(layout, n) {
    if (n <= 1) return '오늘의 혼자 미션';
    return layout === 'group' ? '오늘의 모둠 미션' : layout === 'pair' ? '오늘의 짝 미션' : layout === 'row' ? '오늘의 분단 미션' : '시험 준비 안내';
  }
  function missionText(clsId) {
    var S = seatState(clsId);
    if (S.mission) return S.mission;
    return '';
  }
  function nextMission(layout, seq, n) {
    if (n <= 1) return '선생님 도우미로 칠판에 오늘 날짜와 날씨를 써 보자';
    var arr = SEAT_MISSIONS[layout] || SEAT_MISSIONS.pair;
    return arr[seq % arr.length];
  }

  function seatFloorHTML(clsId, mode) {
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var isTv = mode === 'tv';
    var showName = !isTv || state.tools.tvNames;
    var editing = !!(S.edit && S.editLayout);
    var geo, seats;
    if (editing) {
      var EL = S.editLayout;
      geo = geoFromDesks(EL.desks, EL.cols, EL.rows, list.length);
      seats = list.map(function (s) { return s.id; });
      while (seats.length < EL.desks.length) seats.push(null);
    } else {
      var plan = seatPlan(clsId);
      geo = plan.geo; seats = plan.assign.seats;
    }
    var cells = {};
    geo.seats.forEach(function (g) { cells[g.r + ':' + g.c] = g; });
    var shuffling = S.phase === 'shuffle';

    function seatInner(g) {
      var sid = seats[g.idx];
      var s = sid ? STUD_BY_ID[sid] : null;
      var nm = s ? (showName ? s.name : (s.num + '번')) : '';
      if (!s) {
        return '<span class="seat-av vacant-dot" aria-hidden="true"></span><span class="seat-name">빈 자리</span><span class="desk" aria-hidden="true"></span>';
      }
      return '<span class="seat-av" data-sid="' + s.id + '">' + avatarHTML(s) + '<span class="seat-name">' + esc(nm) + '</span>' +
        '<span class="seat-bubble" data-bubble hidden aria-hidden="true"></span></span>' +
        '<span class="desk" aria-hidden="true"></span>';
    }
    function seatHTML(g) {
      var sid = seats[g.idx];
      var attrs = ' data-r="' + g.r + '" data-c="' + g.c + '"' + (g.group ? ' data-g="' + g.group + '"' : '');
      if (!sid) {
        return '<div class="seat vacant"' + attrs + '>' + seatInner(g) + '</div>';
      }
      return '<div class="seat"' + attrs + ' data-seat="' + g.idx + '">' + seatInner(g) + '</div>';
    }

    var rowsHTML = '';
    var customStage = '';
    if (editing || geo.layout === 'custom') {
      var C = editing ? S.editLayout : S.custom;
      var cols = C.cols, rows = C.rows;
      var cw = (100 / cols), ch = (100 / rows);
      var posStyle = function (d) {
        return 'left:' + (d.gx * cw).toFixed(3) + '%;top:' + (d.gy * ch).toFixed(3) + '%;width:' + cw.toFixed(3) + '%;height:' + ch.toFixed(3) + '%';
      };
      if (editing) {
        for (var gy = 0; gy < rows; gy++) {
          for (var gx = 0; gx < cols; gx++) {
            customStage += '<button type="button" class="desk-cell" data-desk-cell="' + gx + ',' + gy + '" style="' + posStyle({ gx: gx, gy: gy }) + '" aria-label="' + (gx + 1) + '열 ' + (gy + 1) + '행 칸"></button>';
          }
        }
      }
      C.desks.forEach(function (d, i) {
        var g = geo.seats[i];
        var sid = seats[i];
        var sel = editing && S.selDesk === d.id;
        customStage += '<div class="seat desk-pos' + (sid ? '' : ' vacant') + (sel ? ' sel' : '') + '" data-seat="' + i + '" data-desk-id="' + d.id + '" data-gx="' + d.gx + '" data-gy="' + d.gy + '" data-r="' + g.r + '" data-c="' + g.c + '" style="' + posStyle(d) + '">' +
          seatInner(g) +
          (editing ? '<button type="button" class="desk-del" data-action="desk-del" data-desk-id="' + d.id + '" aria-label="책상 삭제">−</button>' : '') +
          '</div>';
      });
      rowsHTML = '<div class="desk-canvas' + (editing ? ' editing' : '') + '" data-canvas style="--cols:' + cols + ';--rows:' + rows + '">' + customStage + '</div>';
    } else if (geo.layout === 'group' && list.length > 2) {
      for (var gr = 0; gr < geo.groupRows; gr++) {
        var blocks = '';
        for (var gi = 0; gi < 2; gi++) {
          var k = gr * 2 + gi;
          if (k >= geo.groupCount) { blocks += '<div class="group-block ghost" aria-hidden="true"></div>'; continue; }
          var gseats = geo.seats.filter(function (x) { return x.group === k + 1; });
          blocks += '<div class="group-block" style="--gc:' + GROUP_COLORS[k % GROUP_COLORS.length] + '" data-group="' + (k + 1) + '">' +
            '<div class="group-head"><b>G' + (k + 1) + '</b><span>' + (k + 1) + '모둠</span></div>' +
            '<div class="g-seats">' + gseats.map(seatHTML).join('') + '</div></div>';
        }
        rowsHTML += '<div class="grow">' + blocks + '</div>';
      }
    } else if (geo.layout === 'pair' && list.length > 2) {
      for (var pr = 0; pr < geo.rows; pr++) {
        var pb = '';
        [0, 1].forEach(function (p) {
          var a = cells[pr + ':' + (p * 2)], b = cells[pr + ':' + (p * 2 + 1)];
          pb += '<div class="pair-block">' + (a ? seatHTML(a) : '') + (b ? seatHTML(b) : '') + '</div>';
        });
        rowsHTML += '<div class="srow">' + pb + '</div>';
      }
    } else {
      for (var rr = 0; rr < geo.rows; rr++) {
        var rs = '';
        for (var cc = 0; cc < geo.cols; cc++) { var g2 = cells[rr + ':' + cc]; if (g2) rs += seatHTML(g2); }
        rowsHTML += '<div class="srow ' + geo.layout + '">' + rs + '</div>';
      }
    }

    var solo = list.length <= 1 ? '<div class="seat-solo-note">👋 ' + esc(list[0] ? list[0].name : '친구') + ' 혼자서도 씩씩하게! 오늘도 최고의 자리야 ✨</div>' : '';
    var countDown = S.phase === 'count' ? '<div class="seat-count' + (S.count <= 1 ? ' final' : '') + '" data-count="' + S.count + '"><span class="sc-ring" aria-hidden="true"></span><b>' + S.count + '</b><i class="sc-lyric">' + (S.count <= 1 ? '따-안!' : '따-안…') + '</i></div>' : '';
    var moveTag = ''; /* v2.4: 셔플 HUD(.seat-shuffle-hud)가 단계·남은 시간을 대신 보여줘요 */
    var hud = '';
    if (shuffling) {
      var A = S.anim;
      var leftSec = A ? Math.max(0, Math.ceil((A.totalMs - (Date.now() - A.t0)) / 100) / 10) : 0;
      hud = '<div class="seat-shuffle-hud" data-shuffle-hud>' +
        '<div class="ssh-row"><span class="ssh-stage" data-seat-stage>와글와글!</span><span class="ssh-left"><b class="tnum" data-seat-left>' + leftSec.toFixed(1) + '</b>초</span></div>' +
        '<div class="ssh-gauge" role="progressbar" aria-label="남은 시간"><i data-seat-gauge style="width:0%"></i></div>' +
        '<button type="button" class="seat-skip" data-action="seat-skip">⏭ 바로 결과 보기</button>' +
        '</div>' +
        '<div class="seat-banner" data-seat-banner hidden></div>';
    }
    var subCount = list.length <= 1 ? '1명' : (geo.layout === 'group' ? geo.groupCount + '모둠' : (geo.layout === 'custom' ? geo.seats.length + '책상' : geo.rows + '줄'));
    var cls = 'seat-floor layout-' + geo.layout + (isTv ? ' tv-floor' : '') +
      (S.phase === 'count' ? ' counting' : '') + (shuffling ? ' moving shuffling' : '') +
      (editing ? ' editing' : '') + (list.length <= 1 ? ' solo' : '');

    return '<div class="' + cls + '" data-floor data-layout="' + geo.layout + '" data-count="' + subCount + '"' + (editing ? ' data-editing="1"' : '') + '>' +
      solo +
      '<div class="floor-grid">' + rowsHTML + '</div>' +
      countDown + moveTag + hud +
      '</div>';
  }

  function seatOptSummary(S) {
    var bits = [];
    if (S.opts.avoid) bits.push('지난번 짝 피하기');
    if (S.opts.fixed.length) bits.push('앞자리 고정 ' + S.opts.fixed.length + '명');
    if (S.opts.sepA && S.opts.sepB && S.opts.sepA !== S.opts.sepB) bits.push('서로 띄우기 1쌍');
    return bits;
  }

  function seatToolHTML() {
    var clsId = state.classId;
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var busy = S.phase === 'count' || S.phase === 'shuffle';
    var editing = !!S.edit;
    var nOpts = seatOptSummary(S).length;
    var layouts = SEAT_LAYOUTS.map(function (l) {
      var on = !editing && S.layout === l.id;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="seat-layout" data-layout="' + l.id + '"><b>' + l.name + '</b><small>' + l.sub + '</small></button>';
    }).join('');
    if (S.custom) {
      var onC = !editing && S.layout === 'custom';
      layouts += '<button type="button" role="tab" aria-selected="' + onC + '" class="' + (onC ? 'on' : '') + '" data-action="seat-custom-back"><b>내 배치</b><small>' + S.custom.desks.length + '책상</small></button>';
    }
    var mission = missionText(clsId);
    var kicker = missionKicker(S.layout, list.length);
    var missionHTML = mission ?
      '<div class="seat-mission"><span class="sm-kicker">' + esc(kicker) + '</span><p>' + esc(mission) + '</p>' +
      '<button type="button" class="sm-copy" data-action="seat-mission-copy" aria-label="오늘의 미션 복사">📋 복사</button></div>' : '';
    var note = S.relaxNote ? '<div class="seat-note">💡 ' + esc(S.relaxNote) + '</div>' : '';
    var saved = S.saved && S.saved.layout === S.layout ?
      '<span class="seat-saved">💾 저장됨 · ' + esc(S.saved.at) + '</span>' :
      '<span class="seat-saved off">아직 저장 전</span>';
    var btnLabel = S.phase === 'count' ? '자리를 섞는 중… ' + S.count :
      S.phase === 'shuffle' ? '🎲 와글와글 섞는 중…' :
      editing ? '✏️ 배치 저장(고정) 후 자리 바꾸기' : '🎲 자리 바꾸기!';
    var editBar = editing ?
      '<div class="desk-edit-bar" data-desk-edit>' +
      '<span class="deb-title">✏️ 책상 배치 편집 <b class="tnum">' + S.editLayout.desks.length + '</b>개</span>' +
      '<div class="deb-acts">' +
      '<button type="button" class="btn soft sm deb-btn" data-action="desk-add">＋ 책상 추가</button>' +
      '<button type="button" class="btn primary sm deb-btn" data-action="seat-edit-save">💾 배치 저장(고정)</button>' +
      '<button type="button" class="btn soft sm deb-btn" data-action="seat-edit-toggle">닫기</button>' +
      '</div>' +
      '<div class="deb-note" role="status" aria-live="polite">' + esc(S.editMsg || '책상을 끌어 옮기고, 빨간 − 로 지워요 · ＋ 책상 추가로 더 놓을 수 있어요') + '</div>' +
      '</div>' : '';
    var modeRow = '<div class="seat-mode-row">' +
      '<div class="seg seat-mode-seg" role="radiogroup" aria-label="셔플 연출 시간">' +
      [15, 30].map(function (m) {
        var on = Number(S.mode) === m;
        return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-action="seat-mode" data-mode="' + m + '"' + (busy ? ' disabled' : '') + '>' + (m === 15 ? '⚡ 15초' : '🎉 30초') + '</button>';
      }).join('') + '</div>' +
      (S.phase === 'shuffle' ? '<button type="button" class="seat-skip-mini" data-action="seat-skip">⏭ 바로 결과 보기</button>' : '') +
      '</div>';
    return '<section class="card seat-card" data-seat-card>' +
      '<div class="tool-card-head"><div><h2 class="tool-title">🪑 살아 움직이는 짝·자리 바꾸기</h2>' +
      '<span class="tool-sub">' + list.length + '명</span></div>' +
      '<div class="seat-head-chips">' +
      '<button type="button" class="tool-chip' + (editing ? ' on' : '') + '" data-action="seat-edit-toggle" aria-pressed="' + editing + '">✏️ 책상 배치</button>' +
      '<button type="button" class="tool-chip" data-action="seat-opt-open" aria-label="자리 바꾸기 비밀 옵션">' + ICONS.lock + '<span>비밀 옵션</span>' + (nOpts ? '<i>' + nOpts + '</i>' : '') + '</button>' +
      '</div></div>' +
      '<div class="seat-layouts" role="tablist" aria-label="자리 배열">' + layouts + '</div>' +
      editBar +
      '<div class="seat-stage-wrap">' + seatFloorHTML(clsId, 'teacher') + '</div>' +
      note + missionHTML +
      '<div class="seat-actions">' +
      '<button type="button" class="big-go seat-go" data-action="seat-shuffle"' + ((busy || editing) ? ' disabled' : '') + (busy ? ' aria-busy="true"' : '') + '>' + btnLabel + '</button>' +
      modeRow +
      '<button type="button" class="mini2" data-action="seat-save">' + ICONS.save + '<span>자리 저장</span></button>' +
      '<button type="button" class="mini2" data-action="seat-tv-open">' + ICONS.tv + '<span>TV로 보기</span></button>' +
      '</div>' +
      '<div class="seat-saved-row">' + saved + '<span class="seat-count-note">' + esc(S.layout === 'custom' ? '내 책상 배치' : seatLayoutMeta(S.layout).name + ' 배열') + ' · ' + esc(list.length <= 1 ? '혼자' : (S.layout === 'custom' ? S.custom.desks.length + '책상' : seatLayoutMeta(S.layout).id === 'group' ? Math.ceil(list.length / 4) + '모둠' : Math.ceil(list.length / (S.layout === 'exam' ? 5 : 4)) + '줄')) + '</span></div>' +
      '</section>';
  }

  function seatOptsSheetHTML() {
    var clsId = state.classId;
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var geo = seatGeoOf(clsId);
    var hasPair = !!geo.seats[0].partner && list.length > 2;
    var frontMax = frontSeatCountOf(geo);
    var fixed = S.opts.fixed || [];
    var fixedGrid = list.map(function (s) {
      var on = fixed.indexOf(s.id) >= 0;
      var dis = !on && fixed.length >= frontMax;
      return '<button type="button" class="so-fix' + (on ? ' on' : '') + '" data-action="seat-opt-fixed" data-sid="' + s.id + '" aria-pressed="' + on + '"' + (dis ? ' disabled' : '') + '>' +
        avatarHTML(s, 'so-mini') + '<span>' + esc(s.name) + '</span></button>';
    }).join('');
    var optA = '<option value="">친구 A</option>' + list.map(function (s) {
      return '<option value="' + s.id + '"' + (S.opts.sepA === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
    var optB = '<option value="">친구 B</option>' + list.map(function (s) {
      return '<option value="' + s.id + '"' + (S.opts.sepB === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
    var sepOn = S.opts.sepA && S.opts.sepB && S.opts.sepA !== S.opts.sepB;
    var avoidNote = hasPair ? (S.layout === 'group' ? '직전 모둠원과 다시 같은 모둠이 되지 않아요' : '직전에 짝이었던 친구와 다시 짝이 되지 않아요')
      : (list.length <= 1 ? '1명이라 짝 옵션은 쓰지 않아요' : '이 배열은 짝이 없어 적용되지 않아요');
    return '<div class="sheet seat-sheet" data-overlay="seatopt">' +
      '<div class="backdrop" data-action="seat-opt-close"></div>' +
      '<aside class="sheet-panel seat-opt-panel" role="dialog" aria-modal="true" aria-label="자리 바꾸기 비밀 옵션">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">선생님만 보는 비밀 옵션</div><div class="sheet-name">자리 바꾸기 비밀 옵션</div></div>' +
      '<button type="button" class="icon-btn" data-action="seat-opt-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<p class="so-secret">🔒 학생 화면(TV·무대)에는 보이지 않아요.</p>' +
      '<div class="so-row"><div class="so-txt"><b>지난번 짝 피하기</b><span>' + esc(avoidNote) + '</span></div>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + (!!S.opts.avoid) + '" data-action="seat-opt-avoid" aria-label="지난번 짝 피하기"' + (hasPair ? '' : ' disabled') + '></button></div>' +
      '<div class="so-sec"><div class="so-sec-head"><b>앞자리 고정</b><span class="tnum">' + fixed.length + '/' + frontMax + '명</span></div>' +
      '<div class="so-fixed-grid">' + fixedGrid + '</div></div>' +
      '<div class="so-sec"><div class="so-sec-head"><b>서로 띄우기 (분리)</b>' + (sepOn ? '<button type="button" class="so-clear" data-action="seat-opt-sep-clear">해제</button>' : '') + '</div>' +
      '<div class="so-sep"><select class="sel" data-seat-sep="a" aria-label="분리할 첫 번째 친구">' + optA + '</select><span class="so-sep-x">↔</span><select class="sel" data-seat-sep="b" aria-label="분리할 두 번째 친구">' + optB + '</select></div></div>' +
      '<button type="button" class="btn primary so-done" data-action="seat-opt-close">확인</button>' +
      '</aside></div>';
  }

  function captureAvRects() {
    var out = {};
    var root = (state.tools.tvOpen && state.tools.tvScene === 'seat') ? '.tv .seat-floor' : '#view .seat-floor';
    $$(root + ' .seat-av[data-sid]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      out[el.getAttribute('data-sid')] = { l: r.left, t: r.top };
    });
    return out;
  }
  function seatSetLayout(id) {
    var clsId = state.classId;
    var S = seatState(clsId);
    if (S.phase === 'count' || S.phase === 'shuffle') return;
    if (S.edit && S.editLayout) {
      /* 편집 모드: 빠른 시작 템플릿으로 책상 다시 놓기 */
      if (SEAT_LAYOUTS.some(function (l) { return l.id === id; })) {
        S.editLayout = desksFromTemplate(id, studentsOfClass(clsId).length);
        S.selDesk = null;
        render(); SFX.pop();
        toast(seatLayoutMeta(id).name + ' 템플릿으로 책상을 놓았어요 · 저장(고정)하면 그 위에서 섞어요');
      }
      return;
    }
    if (id === 'custom') { seatCustomBack(); return; }
    if (S.layout === id) return;
    S.layout = id; S.assign = null; S.phase = 'idle'; S.lastPairs = null; S.mission = ''; S.relaxNote = '';
    S.opts.fixed = (S.opts.fixed || []).slice(0, frontSeatCountOf(seatGeoOf(clsId)));
    render();
    SFX.pop();
    toast(seatLayoutMeta(id).name + ' 배열로 바꿨어요');
  }
  function seatCancelShuffle(clsId) {
    var S = seatState(clsId);
    if (!S) return;
    if (S.anim) {
      (S.anim.timers || []).forEach(function (t) { clearTimeout(t); });
      if (S.anim.raf) { try { cancelAnimationFrame(S.anim.raf); } catch (e) {} }
      S.anim = null;
    }
    S._token = (S._token || 0) + 1;
    state.tools._seatAnimStart = false;
    state.tools._seatLand = null;
  }

  function seatShuffleStart() {
    var clsId = state.classId;
    var S = seatState(clsId);
    if (S.phase === 'count' || S.phase === 'shuffle') return;
    if (S.edit) { toast('책상 배치를 저장(고정)하면 그 위에서 자리를 섞어요'); return; }
    var list = studentsOfClass(clsId);
    if (list.length <= 1) {
      S.phase = 'done'; S.seq++; S.relaxNote = '';
      S.mission = nextMission(S.layout, S.seq, list.length);
      render();
      SFX.pop();
      toast('1명이라 자리는 그대로예요 · 오늘도 최고 자리!');
      return;
    }
    /* 3 · 2 · 1 — 한 박자 900ms의 묵직한 “따-안…” 리듬 (숫자 스케일 탄성 + 소리 싱크) */
    S.phase = 'count'; S.count = 3; S.relaxNote = ''; S.countAt = Date.now(); S.countTotal = 3;
    S._token = (S._token || 0) + 1;
    var token = S._token;
    render();
    SFX.beat(3);
    var BEAT = 900;
    var stepTimer = setInterval(function () {
      if (state.classId !== clsId || S._token !== token || S.phase !== 'count') { clearInterval(stepTimer); return; }
      S.count--;
      if (S.count > 0) { S.countAt = Date.now(); render(); SFX.beat(S.count); return; }
      clearInterval(stepTimer);
      SFX.beat(0);
      seatShuffleBegin(clsId, token);
    }, BEAT);
  }
  function seatShuffleBegin(clsId, token) {
    var S = seatState(clsId);
    if (state.classId !== clsId || S._token !== token) return;
    var res = computeSeatShuffle(clsId);
    var mode = Number(S.mode) === 30 ? 30 : 15;
    var total = mode * 1000;
    S.phase = 'shuffle';
    S.anim = { token: token, mode: mode, totalMs: total, t0: Date.now(), stage: 'warm', stageLabel: '와글와글!',
      final: res, timers: [], raf: 0, pairs: 0, meetPlan: [], started: false, plan: null };
    state.tools._seatAnimStart = true;
    render();
    SFX.tick();
  }
  /* ---------- 장난꾸러기 셔플 연출 엔진 (v2.4) ----------
     15초: 와글와글 2.5s → 가짜 자리 훼이크 2회 10.5s → 뾱! 최종 착지 2s
     30초: 초반 장난·인사 4.5s → 훼이크 4~5회 22.5s(중간 "어? 끝났나?" 1.2s 가짜 정지 → "에이~ 한 번 더!") → 순차 착지+팡파르 3s */
  function seatAnimRoot() {
    return (state.tools.tvOpen && state.tools.tvScene === 'seat') ? '.tv .seat-floor' : '#view .seat-floor';
  }
  function seatAnimEnv() {
    var floor = document.querySelector(seatAnimRoot());
    if (!floor) return null;
    var fr = floor.getBoundingClientRect();
    var slots = [];
    $$('.seat', floor).forEach(function (seatEl) {
      if (seatEl.classList.contains('desk-cell')) return;
      var idx = Number(seatEl.getAttribute('data-seat'));
      if (isNaN(idx)) return;
      var av = seatEl.querySelector('.seat-av');
      var ar = (av || seatEl).getBoundingClientRect();
      slots[idx] = { cx: ar.left - fr.left + ar.width / 2, cy: ar.top - fr.top + ar.height / 2, seatEl: seatEl };
    });
    var avs = {}, order = [];
    $$('.seat-av[data-sid]', floor).forEach(function (el) {
      var sid = el.getAttribute('data-sid');
      var seatEl = el.closest ? el.closest('.seat') : null;
      if (!seatEl || !sid) return;
      var home = Number(seatEl.getAttribute('data-seat'));
      if (isNaN(home) || !slots[home]) return;
      var o = { sid: sid, el: el, homeSlot: home, curSlot: home, x: 0, y: 0, idx: order.length };
      avs[sid] = o; order.push(o);
    });
    return { floor: floor, fr: fr, slots: slots, avs: avs, order: order };
  }
  function seatAnimLater(env, fn, ms) {
    var clsId = state.classId;
    var S = seatState(clsId);
    var A = S && S.anim;
    if (!A) return;
    var id = setTimeout(function () {
      var S2 = seatState(clsId);
      if (state.classId !== clsId || !S2.anim || S2.anim !== A || S2.phase !== 'shuffle') return;
      try { fn(); } catch (e) {}
    }, Math.max(0, ms));
    A.timers.push(id);
  }
  function avMoveTo(env, av, slotIdx, ms, opt) {
    var slot = env.slots[slotIdx], home = env.slots[av.homeSlot];
    if (!slot || !home) return;
    opt = opt || {};
    var tx = slot.cx - home.cx + (opt.dx || 0), ty = slot.cy - home.cy + (opt.dy || 0);
    var rot = opt.rot != null ? opt.rot : (Math.random() * 16 - 8);
    var scale = opt.scale != null ? opt.scale : 1;
    var dur = ms || 620;
    av.el.style.transition = 'transform ' + dur + 'ms cubic-bezier(.3,.9,.4,1)';
    av.x = tx; av.y = ty; av.curSlot = slotIdx;
    av.el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + (ty - 6).toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg) scale(' + (scale * .97).toFixed(2) + ')';
    av.el.classList.add('moving');
    seatAnimLater(env, function () {
      av.el.classList.remove('moving');
      av.el.style.transition = 'transform 170ms cubic-bezier(.34,1.56,.64,1)';
      av.el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(0deg) scale(' + scale + ')';
    }, dur - 20);
    if (opt.puff !== false) { seatPuff(env, slotIdx, 'land'); }
  }
  function avBackHome(env, av, ms) { avMoveTo(env, av, av.homeSlot, ms || 420, { rot: 0, puff: false }); }
  function avWiggle(env, av, kind) {
    var x = av.x, y = av.y;
    var el = av.el;
    el.style.transition = 'transform 250ms cubic-bezier(.34,1.56,.64,1)';
    if (kind === 'jump') el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 13).toFixed(1) + 'px) rotate(' + (Math.random() * 18 - 9).toFixed(1) + 'deg) scale(1.07)';
    else if (kind === 'sway') el.style.transform = 'translate(' + (x + (Math.random() * 16 - 8)).toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + ((Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 8)).toFixed(1) + 'deg)';
    else el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 4).toFixed(1) + 'px) rotate(' + (Math.random() < .5 ? -360 : 360) + 'deg) scale(1.02)';
    seatAnimLater(env, function () {
      el.style.transition = 'transform 230ms ease';
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(0deg) scale(1)';
    }, 240);
  }
  function avBubble(env, sid, text, ms, cls) {
    var av = env.avs[sid]; if (!av) return;
    var b = av.el.querySelector('.seat-bubble'); if (!b) return;
    b.textContent = text;
    b.className = 'seat-bubble show' + (cls ? ' ' + cls : '');
    b.hidden = false;
    var mark = text;
    seatAnimLater(env, function () {
      if (b.textContent === mark) { b.classList.remove('show'); b.hidden = true; }
    }, ms || 620);
  }
  function seatPuff(env, slotIdx, kind) {
    var sl = env.slots[slotIdx]; if (!sl) return;
    var i = document.createElement('i');
    i.className = 'seat-puff ' + (kind || '');
    i.style.left = sl.cx.toFixed(0) + 'px'; i.style.top = (sl.cy + 18).toFixed(0) + 'px';
    env.floor.appendChild(i);
    setTimeout(function () { if (i.parentNode) i.parentNode.removeChild(i); }, 850);
  }
  function seatSparkSlot(env, slotIdx) {
    var sl = env.slots[slotIdx]; if (!sl) return;
    for (var k = 0; k < 5; k++) {
      var sp = document.createElement('i');
      sp.className = 'seat-pop';
      sp.style.left = sl.cx.toFixed(0) + 'px'; sp.style.top = (sl.cy - 8).toFixed(0) + 'px';
      sp.style.setProperty('--sx', (Math.random() * 44 - 22).toFixed(0) + 'px');
      sp.style.setProperty('--sy', (-14 - Math.random() * 26).toFixed(0) + 'px');
      env.floor.appendChild(sp);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700); })(sp);
    }
  }
  function avFakeSit(env, av, slotIdx) {
    var slot = env.slots[slotIdx], home = env.slots[av.homeSlot];
    if (!slot || !home) return;
    var tx = slot.cx - home.cx, ty = slot.cy - home.cy;
    av.x = tx; av.y = ty;
    var el = av.el;
    /* 살짝 앉으려는 척 */
    el.style.transition = 'transform 230ms ease-in';
    el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + (ty + 9).toFixed(1) + 'px) scale(1.03,.83)';
    seatAnimLater(env, function () {
      /* 앗! 펄쩍 */
      avBubble(env, av.sid, '앗!', 560, 'alert');
      el.style.transition = 'transform 270ms cubic-bezier(.34,1.7,.64,1)';
      el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + (ty - 24).toFixed(1) + 'px) scale(1.1,.96) rotate(' + (Math.random() * 20 - 10).toFixed(1) + 'deg)';
      seatPuff(env, slotIdx, 'up');
      SFX.pop();
    }, 250);
    seatAnimLater(env, function () {
      el.style.transition = 'transform 200ms ease';
      el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(0deg) scale(1)';
    }, 540);
  }
  function seatRandomSlot(env, avoid) {
    var keys = [];
    for (var i = 0; i < env.slots.length; i++) if (env.slots[i]) keys.push(i);
    if (!keys.length) return 0;
    var k = keys[randInt(keys.length)], tries = 0;
    while (avoid && avoid.indexOf(k) >= 0 && tries < 14) { k = keys[randInt(keys.length)]; tries++; }
    return k;
  }
  function scheduleFakeCycle(env, av, tStart, cycleMs, hops) {
    var t = tStart;
    var hopMs = Math.min(680, Math.max(420, Math.round(cycleMs / (hops.length + 1.8))));
    var stand = Math.round(hopMs * .55), lean = 250, hit = 300;
    var wig = Math.max(240, Math.round(cycleMs - hops.length * (hopMs + stand + lean + hit + 420)));
    hops.forEach(function (slot, k) {
      var tt = t;
      seatAnimLater(env, function () { avMoveTo(env, av, slot, hopMs); }, tt);
      tt += hopMs + 40;
      var look = k % 2 ? '🤔' : '?';
      seatAnimLater(env, function () { avBubble(env, av.sid, look, 420); }, tt);
      tt += stand;
      seatAnimLater(env, function () { avFakeSit(env, av, slot); }, tt);
      tt += lean + hit + 120;
      seatAnimLater(env, function () { avWiggle(env, av, ['jump', 'sway', 'spin'][randInt(3)]); }, tt);
      tt += Math.round(wig / hops.length);
      t = tt;
    });
    seatAnimLater(env, function () { avWiggle(env, av, 'sway'); }, tStart + Math.max(0, cycleMs - 340));
  }
  function seatAnimRun(clsId, token) {
    var S = seatState(clsId);
    if (!S.anim || S.anim.token !== token || S.phase !== 'shuffle') return;
    var A = S.anim;
    var env = seatAnimEnv();
    if (!env || !env.order.length) { seatShuffleReveal(clsId, token, true); return; }
    var mode = A.mode, total = A.totalMs;
    var warm = mode === 30 ? 4500 : 2500;
    var finalMs = mode === 30 ? 3000 : 2000;
    var fakeStart = warm, fakeEnd = total - finalMs, fakeMs = fakeEnd - fakeStart;
    A.plan = { warm: warm, fake: fakeMs, final: finalMs };

    /* --- 1단계: 초반 장난·인사 (점프·좌우 흔들·빙글 + 말풍선) --- */
    var warmBeats = mode === 30 ? 5 : 3;
    var beatMs = Math.round(warm / (warmBeats + .6));
    env.order.forEach(function (av, i) {
      var off = (i % 7) * (beatMs * 0.09);
      for (var b = 0; b < warmBeats; b++) {
        (function (bb) {
          seatAnimLater(env, function () { avWiggle(env, av, ['jump', 'sway', 'spin', 'jump', 'sway'][(bb + av.idx) % 5]); }, off + bb * beatMs);
        })(b);
      }
    });
    var warmEmoji = ['?!', '😆', '✨', '💨', '🎵', '😲', '🤭', '!'];
    var bubN = mode === 30 ? 11 : 6;
    for (var bi = 0; bi < bubN; bi++) {
      (function (k) {
        var t = 180 + Math.round((warm - 560) * (k / bubN));
        var av = env.order[(k * 5 + 3) % env.order.length];
        var txt = warmEmoji[k % warmEmoji.length];
        seatAnimLater(env, function () { avBubble(env, av.sid, txt, 560); }, t);
      })(bi);
    }
    seatAnimLater(env, function () { setSeatStage('와글와글! 친구들이 들썩들썩'); }, 0);

    /* --- 2단계: '갈 듯 말 듯' 훼이크 이동 --- */
    seatAnimLater(env, function () { setSeatStage('갈 듯 말 듯… 훼이크 작전!'); SFX.whoosh(); }, fakeStart);
    var stopAt = null, resumeAt = null;
    if (mode === 30) {
      stopAt = fakeStart + Math.round(fakeMs * 0.45);
      resumeAt = stopAt + 460 + 1200 + 880;
    }
    env.order.forEach(function (av, i) {
      var stagger = (i % 6) * 90 + (i % 2 ? 60 : 0);
      if (mode === 15) {
        for (var c = 0; c < 2; c++) {
          var t0 = fakeStart + stagger + Math.round(c * (fakeMs / 2));
          var hopT = Math.round(fakeMs / 2) - 100;
          scheduleFakeCycle(env, av, t0, hopT, [seatRandomSlot(env, [av.homeSlot]), seatRandomSlot(env, [av.homeSlot])]);
        }
      } else {
        var aLen = stopAt - fakeStart;
        for (var ca = 0; ca < 2; ca++) {
          var tA = fakeStart + stagger + Math.round(ca * (aLen / 2));
          scheduleFakeCycle(env, av, tA, Math.round(aLen / 2) - 120, [seatRandomSlot(env, [av.homeSlot]), seatRandomSlot(env, [av.homeSlot])]);
        }
        var bLen = fakeEnd - resumeAt;
        var bCycles = (i % 2 === 0) ? 2 : 3;
        for (var cb = 0; cb < bCycles; cb++) {
          var tB = resumeAt + stagger + Math.round(cb * (bLen / bCycles)) + (cb === 0 ? 760 : 0);
          scheduleFakeCycle(env, av, tB, Math.round(bLen / bCycles) - 120, [seatRandomSlot(env, [av.homeSlot])]);
        }
      }
    });
    if (mode === 30) {
      seatAnimLater(env, function () {
        env.order.forEach(function (av) { avBackHome(env, av, 460); });
      }, stopAt);
      seatAnimLater(env, function () {
        setSeatStage('어? 끝났나?');
        showSeatBanner('어? 끝났나? …');
        env.order.forEach(function (av, i) { if (i % 2 === 0) avBubble(env, av.sid, '?', 1000); });
        SFX.tick();
      }, stopAt + 480);
      seatAnimLater(env, function () {
        setSeatStage('에이~ 한 번 더!');
        showSeatBanner('에이~ 한 번 더! 🎉');
        env.order.forEach(function (av, i) { if (i % 3 === 0) avBubble(env, av.sid, '😆', 820); });
        SFX.pop();
      }, stopAt + 480 + 1200);
      seatAnimLater(env, function () { hideSeatBanner(); }, resumeAt + 120);
    }

    /* --- 하이파이브 · 인사 교감 (15초 3회 / 30초 5회) --- */
    var meetN = mode === 30 ? 5 : 3;
    var pool = env.order.slice();
    shuffleArr(pool);
    var meetPlan = [];
    for (var mi = 0; mi < meetN; mi++) {
      var avA = pool[(mi * 2) % pool.length], avB = pool[(mi * 2 + 1) % pool.length];
      if (!avA || !avB || avA === avB) continue;
      var tm;
      if (mode === 30) {
        tm = (mi < 2) ? fakeStart + 1500 + mi * 3100 : resumeAt + 1500 + (mi - 2) * 2900;
        if (tm + 1800 > fakeEnd) tm = fakeEnd - 1900;
      } else {
        tm = fakeStart + 1300 + mi * 3000;
        if (tm + 1700 > fakeEnd) tm = fakeEnd - 1800;
      }
      scheduleMeet(env, avA, avB, tm, mi);
      meetPlan.push({ a: avA.sid, b: avB.sid, t: tm });
    }
    A.pairs = meetPlan.length;
    A.meetPlan = meetPlan;

    /* --- 3단계: 뾱! 최종 착지 --- */
    seatAnimLater(env, function () { setSeatStage('뾱! 최종 자리로 착지!'); SFX.whoosh(); }, fakeEnd);
    seatAnimLater(env, function () { seatShuffleReveal(clsId, token, false); }, total);

    function tick() {
      var S2 = seatState(clsId);
      if (!S2.anim || S2.anim !== A || S2.phase !== 'shuffle') return;
      var el = Date.now() - A.t0;
      var left = Math.max(0, total - el);
      var pct = Math.max(0, Math.min(100, el / total * 100));
      var root = document.querySelector(seatAnimRoot());
      if (root) {
        var lEl = root.querySelector('[data-seat-left]'); if (lEl) lEl.textContent = (Math.ceil(left / 100) / 10).toFixed(1);
        var gEl = root.querySelector('[data-seat-gauge]'); if (gEl) gEl.style.width = pct.toFixed(1) + '%';
      }
      A.raf = requestAnimationFrame(tick);
    }
    A.raf = requestAnimationFrame(tick);
    A.started = true;
  }
  function setSeatStage(txt) {
    var root = document.querySelector(seatAnimRoot());
    if (!root) return;
    var el = root.querySelector('[data-seat-stage]'); if (el) el.textContent = txt;
    var S = seatState(state.classId); if (S.anim) S.anim.stageLabel = txt;
  }
  function showSeatBanner(txt) {
    var root = document.querySelector(seatAnimRoot());
    if (!root) return;
    var b = root.querySelector('[data-seat-banner]');
    if (b) { b.textContent = txt; b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  }
  function hideSeatBanner() {
    var root = document.querySelector(seatAnimRoot());
    if (!root) return;
    var b = root.querySelector('[data-seat-banner]');
    if (b) { b.classList.remove('show'); b.hidden = true; }
  }
  function scheduleMeet(env, avA, avB, t, idx) {
    var slot = seatRandomSlot(env, [avA.homeSlot, avB.homeSlot]);
    seatAnimLater(env, function () {
      avMoveTo(env, avA, slot, 480, { rot: -6 });
      avMoveTo(env, avB, slot, 480, { rot: 6, dx: 11 });
    }, t);
    seatAnimLater(env, function () {
      avBubble(env, avA.sid, '🙌', 760, 'hi');
      avBubble(env, avB.sid, '👋', 760, 'hi');
      seatSparkSlot(env, slot);
      SFX.pop();
    }, t + 500);
    seatAnimLater(env, function () {
      var sA = seatRandomSlot(env, [slot, avA.homeSlot]);
      var sB = seatRandomSlot(env, [slot, avB.homeSlot, sA]);
      avMoveTo(env, avA, sA, 520);
      avMoveTo(env, avB, sB, 520);
    }, t + 1320);
  }
  function seatShuffleSkip() {
    var clsId = state.classId;
    var S = seatState(clsId);
    if (S.phase !== 'shuffle') return;
    seatShuffleReveal(clsId, S._token, true);
  }
  function seatShuffleReveal(clsId, token, skipped) {
    var S = seatState(clsId);
    if (!S.anim || S.anim.token !== token) return;
    var res = S.anim.final, mode = S.anim.mode;
    (S.anim.timers || []).forEach(function (t) { clearTimeout(t); });
    if (S.anim.raf) { try { cancelAnimationFrame(S.anim.raf); } catch (e) {} }
    S.anim = null;
    S.assign = res.assign;
    S.lastPairs = res.lastPairs;
    S.relaxNote = res.relaxNote || '';
    S.seq++;
    S.mission = nextMission(S.layout, S.seq - 1, studentsOfClass(clsId).length);
    S.phase = 'done';
    state.tools._seatLand = { clsId: clsId, mode: mode, skip: !!skipped };
    render();
    if (skipped) toast('바로 결과 자리로 착지!');
  }
  function seatSave() {
    var clsId = state.classId;
    var S = seatState(clsId);
    var plan = seatPlan(clsId);
    S.saved = { layout: S.layout, seats: plan.assign.seats.slice(), at: nowClock(), groups: groupMapOf(plan.geo, plan.assign.seats) };
    render();
    SFX.pop();
    toast('자리를 저장했어요 · 오늘 자리로 기억할게요');
  }
  function groupMapOf(geo, seats) {
    var out = {};
    geo.seats.forEach(function (g) { if (g.group && seats[g.idx]) (out['G' + g.group] = out['G' + g.group] || []).push(seats[g.idx]); });
    return out;
  }
  function seatCopyMission() {
    var clsId = state.classId, S = seatState(clsId);
    var text = S.mission ? (missionKicker(S.layout, studentsOfClass(clsId).length) + ': ' + S.mission) : '';
    if (!text) { toast('먼저 자리 바꾸기를 눌러 주세요'); return; }
    var ok = function () { toast('오늘의 미션을 복사했어요'); };
    var fail = function () { toast(text); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, fail); return; }
    } catch (e) {}
    fail();
  }
  function seatOptAvoid() {
    var S = seatState(state.classId);
    S.opts.avoid = !S.opts.avoid;
    render(); SFX.tick();
  }
  function seatOptFixed(sid) {
    var S = seatState(state.classId);
    var list = studentsOfClass(state.classId);
    var frontMax = frontSeatCountOf(seatGeoOf(state.classId));
    var cur = S.opts.fixed || [];
    var i = cur.indexOf(sid);
    if (i >= 0) cur.splice(i, 1);
    else if (cur.length < frontMax) cur.push(sid);
    S.opts.fixed = cur;
    render(); SFX.tick();
  }

  /* =====================================================================
     🔦 아바타 스포트라이트 랜덤 뽑기
     ===================================================================== */
  var PICK = {};
  function pickState(clsId) {
    if (!PICK[clsId]) PICK[clsId] = { exclude: true, weight: true, count: 1, picked: [], hist: {}, stage: 'idle', winners: [], seq: 0, at: '', scanIdx: -1, _token: 0, mode: 'pick', groupSize: 4, groups: [] };
    return PICK[clsId];
  }
  function pickInfo(clsId) {
    var P = pickState(clsId);
    var list = studentsOfClass(clsId);
    var pool = P.exclude ? list.filter(function (s) { return P.picked.indexOf(s.id) < 0; }) : list.slice();
    return { P: P, list: list, pool: pool, total: list.length };
  }
  function pickWeight(P, sid) {
    if (!P.weight) return 1;
    return Math.pow(0.45, P.hist[sid] || 0);
  }
  function pickSample(clsId, k) {
    var info = pickInfo(clsId);
    var pool = info.pool.slice();
    var winners = [];
    k = Math.min(k, pool.length);
    for (var n = 0; n < k; n++) {
      var total = 0; pool.forEach(function (s) { total += pickWeight(info.P, s.id); });
      var r = Math.random() * total, acc = 0, chosen = 0;
      for (var i = 0; i < pool.length; i++) { acc += pickWeight(info.P, pool[i].id); chosen = i; if (r <= acc) break; }
      winners.push(pool[chosen].id);
      pool.splice(chosen, 1);
    }
    return winners;
  }
  function pickRootFor() {
    var inTv = state.tools.tvOpen && state.tools.tvScene === 'pick';
    return document.querySelector(inTv ? '.tv .pick-stage' : '#view .pick-stage');
  }
  function pickMoveSpot(root, cell) {
    if (!root || !cell) return;
    var rr = root.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    var x = cr.left - rr.left + cr.width / 2, y = cr.top - rr.top + cr.height / 2;
    root.style.setProperty('--bx', x.toFixed(1) + 'px');
    root.style.setProperty('--by', y.toFixed(1) + 'px');
    var prev = root.querySelector('.pick-cell.scan');
    if (prev && prev !== cell) prev.classList.remove('scan');
    cell.classList.add('scan');
  }
  function pickStart() {
    var clsId = state.classId;
    var P = pickState(clsId);
    if (P.stage === 'scan') return;
    if (P.mode === 'group') { pickGroupMake(); return; }
    var info = pickInfo(clsId);
    if (!info.pool.length) { toast('오늘은 모두 뽑혔어요 · 기록 초기화를 눌러 주세요'); return; }
    P.winners = pickSample(clsId, Math.min(P.count, info.pool.length));
    P.stage = 'scan';
    P.scanIdx = -1;
    P._token = (P._token || 0) + 1;
    var token = P._token;
    render();
    SFX.tick();
    setTimeout(function () { pickScanTick(clsId, token, (window.performance && performance.now) ? performance.now() : Date.now()); }, 70);
  }
  function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function pickScanTick(clsId, token, t0) {
    var P = pickState(clsId);
    if (P._token !== token || P.stage !== 'scan' || state.classId !== clsId) return;
    if (!(state.tools.tvOpen && state.tools.tvScene === 'pick') && !(state.tab === 'tools' && state.tools.seg === 'class' && state.tools.sub === 'pick')) {
      P.stage = 'idle'; return;
    }
    var root = pickRootFor();
    if (!root) { P.stage = 'idle'; return; }
    var cells = Array.prototype.slice.call(root.querySelectorAll('[data-pcell]'));
    if (!cells.length) { P.stage = 'idle'; return; }
    var el = nowMs() - t0;
    var TOTAL = 1500;
    if (el >= TOTAL) { pickReveal(clsId, token); return; }
    var p = el / TOTAL;
    P.scanIdx = (P.scanIdx + 1) % cells.length;
    pickMoveSpot(root, cells[P.scanIdx]);
    SFX.tick();
    var delay = 52 + Math.round(184 * Math.pow(p, 2.3));
    P._timer = setTimeout(function () { pickScanTick(clsId, token, t0); }, delay);
  }
  function pickReveal(clsId, token) {
    var P = pickState(clsId);
    if (P._token !== token || state.classId !== clsId) return;
    P.stage = 'done';
    P.seq++;
    P.at = nowClock();
    P.winners.forEach(function (sid) {
      if (P.picked.indexOf(sid) < 0) P.picked.push(sid);
      P.hist[sid] = (P.hist[sid] || 0) + 1;
    });
    render();
    var root = pickRootFor();
    if (root) {
      burstConfetti(root, 44);
      burstSparkles(root, 16);
      var w = root.querySelector('.pick-cell.win');
      if (w) pickMoveSpot(root, w);
    }
    SFX.win();
  }
  function pickReset() {
    var P = pickState(state.classId);
    P._token = (P._token || 0) + 1;
    try { clearTimeout(P._timer); } catch (e) {}
    P.picked = []; P.hist = {}; P.winners = []; P.groups = []; P.stage = 'idle'; P.seq = 0; P.at = '';
    render();
    SFX.pop();
    toast('뽑기 기록을 초기화했어요');
  }

  /* ---------- 🧩 모둠 만들기 (3·4·5·6명) — 남은 인원 자동 균등 분배 ---------- */
  var GROUP_SIZES = [3, 4, 5, 6];
  var G_POS = {
    1: [[50, 52]],
    2: [[33, 54], [67, 54]],
    3: [[50, 36], [31, 67], [69, 67]],
    4: [[33, 40], [67, 40], [33, 69], [67, 69]],
    5: [[32, 24], [68, 24], [32, 52], [68, 52], [50, 79]],
    6: [[32, 26], [68, 26], [32, 53], [68, 53], [32, 80], [68, 80]]
  };
  var RUG_HUES = [0, 148, 205, 276, 34, 318, 88, 236, 176, 52, 348, 120];
  function pickGroupSizes(n, size) {
    var g = Math.max(1, Math.ceil(n / size));
    var base = Math.floor(n / g), extra = n % g;
    var out = [];
    for (var i = 0; i < g; i++) out.push(base + (i < extra ? 1 : 0));
    return out;
  }
  function pickGroupPlan(clsId) {
    var P = pickState(clsId);
    var info = pickInfo(clsId);
    var n = info.pool.length;
    var sizes = pickGroupSizes(n, P.groupSize);
    var order = pickSample(clsId, n);
    var groups = [], k = 0;
    sizes.forEach(function (cnt) { groups.push(order.slice(k, k + cnt)); k += cnt; });
    return groups;
  }
  function pickGroupMake() {
    var clsId = state.classId, P = pickState(clsId);
    if (P.stage === 'scan') return;
    var info = pickInfo(clsId);
    if (!info.pool.length) { toast('오늘은 모두 뽑혔어요 · 기록 초기화를 눌러 주세요'); return; }
    if (info.pool.length < 2) { toast('모둠을 만들려면 친구가 2명 이상 필요해요'); return; }
    P.mode = 'group';
    P.groups = pickGroupPlan(clsId);
    P.winners = [];
    P.groups.forEach(function (g) { g.forEach(function (id) { P.winners.push(id); }); });
    P.stage = 'scan'; P.scanIdx = -1;
    P._token = (P._token || 0) + 1;
    var token = P._token;
    render(); SFX.tick();
    setTimeout(function () {
      var P2 = pickState(clsId);
      if (state.classId !== clsId || P2._token !== token || P2.stage !== 'scan') return;
      pickGroupReveal(clsId, token);
    }, 1500);
  }
  function pickGroupReveal(clsId, token) {
    var P = pickState(clsId);
    if (P._token !== token || state.classId !== clsId) return;
    P.stage = 'done'; P.seq++; P.at = nowClock();
    P.winners.forEach(function (sid) {
      if (P.picked.indexOf(sid) < 0) P.picked.push(sid);
      P.hist[sid] = (P.hist[sid] || 0) + 1;
    });
    render();
    var root = pickRootFor();
    if (root) { burstConfetti(root, 54); burstSparkles(root, 20); }
    SFX.fanfare();
  }
  function groupBoardHTML(clsId, mode) {
    var info = pickInfo(clsId), P = info.P;
    var isTv = mode === 'tv';
    var showName = !isTv || state.tools.tvNames;
    var gn = P.groups.length;
    var mobile = window.matchMedia('(max-width: 900px)').matches;
    var cols = isTv ? (gn <= 4 ? gn : (gn <= 6 ? 3 : 4)) : (mobile ? (gn <= 6 ? 2 : 3) : (gn <= 3 ? gn : (gn <= 4 ? 2 : (gn <= 6 ? 3 : 4))));
    var rugs = P.groups.map(function (ids, gi) {
      var members = ids.map(function (sid) { return STUD_BY_ID[sid]; }).filter(Boolean);
      var pos = G_POS[members.length] || G_POS[6];
      var avs = members.map(function (s, i) {
        var p = pos[i % pos.length];
        return '<span class="g-av" style="--x:' + p[0] + '%;--y:' + p[1] + '%;--i:' + i + '">' +
          avatarHTML(s, 'g-avatar') +
          '<span class="g-nm">' + esc(showName ? s.name : (s.num + '번')) + '</span></span>';
      }).join('');
      return '<div class="g-rug" data-group="' + (gi + 1) + '" style="--d:' + (gi * 0.12).toFixed(2) + 's;--hue:' + RUG_HUES[gi % RUG_HUES.length] + 'deg">' +
        '<span class="g-rug-img" aria-hidden="true"></span>' +
        '<span class="g-rug-badge"><b>' + (gi + 1) + '모둠</b> <small>' + members.length + '명</small></span>' +
        '<span class="g-rug-avs">' + avs + '</span>' +
        '</div>';
    }).join('');
    return '<div class="pick-stage group-stage revealed mode-group' + (isTv ? ' tv-pick tv-group' : '') + '" data-pick-stage data-group-stage>' +
      '<div class="pick-label on">🎉 짜잔! 우리 모둠 완성</div>' +
      '<div class="group-board" style="--gcols:' + cols + '">' + rugs + '</div>' +
      '</div>';
  }
  function tvNameOf(s) {
    if (!s) return '';
    return state.tools.tvNames ? s.name : (s.num + '번');
  }
  function pickStageHTML(clsId, mode) {
    var info = pickInfo(clsId), P = info.P;
    var isTv = mode === 'tv';
    var showName = !isTv || state.tools.tvNames;
    var group = P.mode === 'group';
    if (group && P.stage === 'done' && P.groups.length) return groupBoardHTML(clsId, mode);
    var cells = info.list.map(function (s) {
      var winIdx = !group && P.stage === 'done' ? P.winners.indexOf(s.id) : -1;
      var isWin = winIdx >= 0;
      var isUsed = P.exclude && P.picked.indexOf(s.id) >= 0 && !isWin;
      var cls = 'pick-cell' + (isWin ? ' win' : '') + (isUsed ? ' used' : '') + (!group && P.stage === 'done' && !isWin && P.winners.length ? ' lose' : '');
      return '<div class="' + cls + '" data-pcell="' + s.id + '"' + (isWin ? ' style="--d:' + (winIdx * 0.24).toFixed(2) + 's"' : '') + '>' +
        avatarHTML(s, 'pick-av') +
        '<span class="pick-nm">' + esc(showName ? s.name : (s.num + '번')) + '</span>' +
        (isWin ? '<span class="pick-crown" aria-hidden="true">👑</span>' : '') +
        '</div>';
    }).join('');
    var scanning = P.stage === 'scan';
    var label = scanning ? (group ? '✨ 두구두구… 모둠 짜는 중' : '✨ 두구두구… 뽑는 중')
      : (P.stage === 'done' && P.winners.length ? '🎉 짜잔! 오늘의 주인공' : (group ? '✨ 모둠 만들 준비 완료' : '✨ 무대에 오를 친구를 골라요'));
    return '<div class="pick-stage' + (scanning ? ' scanning' : '') + (P.stage === 'done' && P.winners.length ? ' revealed' : '') + (isTv ? ' tv-pick' : '') + (group ? ' mode-group' : '') + '" data-pick-stage' + (group ? ' data-group-stage' : '') + '>' +
      '<div class="pick-beam" aria-hidden="true"></div>' +
      '<div class="pick-curtain" aria-hidden="true"></div>' +
      '<div class="pick-label' + (scanning ? ' on' : '') + '">' + label + '</div>' +
      '<div class="pick-grid">' + cells + '</div>' +
      '</div>';
  }
  function pickResultHTML(clsId) {
    var info = pickInfo(clsId), P = info.P;
    var group = P.mode === 'group';
    if (P.stage === 'scan') return '<div class="pick-result scanning"><span class="pr-kicker">✨ ' + (group ? '모둠 짜는 중' : '뽑는 중') + '</span><b>두구두구 두구두구…</b></div>';
    if (group && P.stage === 'done' && P.groups.length) {
      var sizes = P.groups.map(function (g) { return g.length + '명'; });
      return '<div class="pick-result win group"><span class="pr-kicker">🎉 ' + P.groups.length + '모둠 완성</span><b>' + esc(sizes.join(' · ')) + '</b><span class="pr-meta">' + esc(P.at || nowClock()) + ' · ' + P.winners.length + '명</span></div>';
    }
    if (!group && P.stage === 'done' && P.winners.length) {
      var names = P.winners.map(function (sid) { var s = STUD_BY_ID[sid]; return s ? s.name : sid; });
      return '<div class="pick-result win"><span class="pr-kicker">🎉 오늘의 주인공</span><b>' + esc(names.join(' · ')) + '</b><span class="pr-meta">' + esc(P.at || nowClock()) + ' · ' + names.length + '명</span></div>';
    }
    return '<div class="pick-result empty"><span class="pr-kicker">' + (group ? '🧩 아직 모둠 전' : '✨ 아직 뽑지 않았어요') + '</span><b>' + (group ? '모둠 나누기! 를 눌러 주세요' : '아래 뽑기 버튼을 눌러 주세요') + '</b></div>';
  }
  function pickToolHTML() {
    var clsId = state.classId;
    var info = pickInfo(clsId), P = info.P;
    var scanning = P.stage === 'scan';
    var group = P.mode === 'group';
    var modes = [
      { id: 'pick', n: 1, label: '1명 뽑기' }, { id: 'pick', n: 2, label: '2명 뽑기' },
      { id: 'pick', n: 3, label: '3명 뽑기' }, { id: 'group', n: 0, label: '모둠 만들기' }
    ].map(function (m) {
      var on = m.id === 'group' ? group : (!group && P.count === m.n);
      var tooFew = m.id === 'group' && info.total < 2;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="pick-mode" data-mode="' + m.id + '" data-n="' + m.n + '"' + (scanning || tooFew ? ' disabled title="' + (tooFew ? '모둠은 2명 이상부터 만들 수 있어요' : '') + '"' : '') + '>' + m.label + '</button>';
    }).join('');
    var sizes = GROUP_SIZES.map(function (n) {
      return '<button type="button" role="radio" aria-checked="' + (P.groupSize === n) + '" class="' + (P.groupSize === n ? 'on' : '') + '" data-action="pick-size" data-n="' + n + '"' + (scanning ? ' disabled' : '') + '>' + n + '명</button>';
    }).join('');
    var planSizes = pickGroupSizes(info.pool.length, P.groupSize);
    var planTxt = info.pool.length ? (info.pool.length + '명 → ' + planSizes.length + '모둠') : '0모둠';
    var groupRow = group ? '<div class="pick-group-row"><div class="pick-size-seg" role="radiogroup" aria-label="모둠 인원">' + sizes + '</div>' +
      '<span class="pick-plan">' + esc(planTxt) + '</span></div>' : '';
    var empty = !info.pool.length;
    var btnLabel = scanning ? (group ? '✨ 모둠 짜는 중…' : '✨ 뽑는 중…') : (group ? '🧩 모둠 나누기!' : '✨ 뽑기!');
    return '<section class="card pick-card" data-pick-card>' +
      '<div class="tool-card-head"><div><h2 class="tool-title">✨ 아바타 랜덤 뽑기</h2>' +
      '<span class="tool-sub">' + info.total + '명</span></div>' +
      '<span class="pick-remain" aria-label="뽑을 수 있는 친구 ' + info.pool.length + '명 / ' + info.total + '명">남은 <b class="tnum">' + info.pool.length + '/' + info.total + '</b>명</span></div>' +
      '<div class="pick-mode-seg" role="tablist" aria-label="뽑기 방식">' + modes + '</div>' +
      groupRow +
      '<div class="pick-opts">' +
      '<div class="pick-opt-row"><div class="po-txt"><b>이미 뽑힌 친구 제외</b></div>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + (!!P.exclude) + '" data-action="pick-exclude" aria-label="오늘 이미 뽑힌 친구 제외"' + (scanning ? ' disabled' : '') + '></button></div>' +
      '<div class="pick-opt-row"><div class="po-txt"><b>덜 뽑힌 친구 가중치</b></div>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + (!!P.weight) + '" data-action="pick-weight" aria-label="최근 덜 뽑힌 친구 가중치"' + (scanning ? ' disabled' : '') + '></button></div>' +
      '</div>' +
      '<div class="pick-count-row">' +
      '<button type="button" class="pick-reset" data-action="pick-reset"' + (scanning ? ' disabled' : '') + '>↺ 기록 초기화</button></div>' +
      (empty ? '<div class="pick-empty-note">모두 뽑았어요 · <b>기록 초기화</b>로 처음부터</div>' : '') +
      pickStageHTML(clsId, 'teacher') +
      '<div class="pick-actions">' +
      '<button type="button" class="big-go pick-go" data-action="pick-go"' + (scanning || empty ? ' disabled aria-busy="' + scanning + '"' : '') + '>' + btnLabel + '</button>' +
      '<button type="button" class="mini2" data-action="pick-tv-open">' + ICONS.tv + '<span>TV로 보기</span></button>' +
      '</div>' +
      pickResultHTML(clsId) +
      '</section>';
  }

  /* =====================================================================
     ✅ 교실 체크리스트 (전자칠판용 큰 카드)
     ===================================================================== */
  var CHECK_PRESETS = {
    morning: { name: '아침 준비', icon: '🌤', items: ['가방 정리하고 필통 꺼내기', '물통·공책 자리에 놓기', '칠판에 오늘 날짜와 날씨 쓰기', '아침 독서 10분', '오늘의 목표 한 줄 쓰기'] },
    wrap: { name: '수업 마무리', icon: '📚', items: ['오늘 배운 것 한 문장으로 말하기', '배움 노트에 핵심 정리 쓰기', '내 자리 주변 정리하기', '내일 준비물 가방에 넣기'] },
    gohome: { name: '청소·하교', icon: '🧹', items: ['내 책상·서랍 정리하기', '맡은 청소 구역 청소하기', '의자 위에 올려놓기', '불·창문 끄고 나가기', '선생님께 인사하고 하교하기'] }
  };
  var CHECK_ORDER = ['morning', 'wrap', 'gohome'];
  var CHECK = {};
  function checkApplyPreset(clsId, key) {
    var C = CHECK[clsId];
    var P = CHECK_PRESETS[key] || CHECK_PRESETS.morning;
    C.preset = key;
    C.seq = 0;
    C.items = P.items.map(function (t) { C.seq++; return { id: 'chk-' + clsId + '-' + C.seq, text: t, done: false }; });
    C.celebrated = false;
  }
  function checkState(clsId) {
    if (!CHECK[clsId]) {
      CHECK[clsId] = { preset: null, items: [], editing: false, celebrated: false, seq: 0 };
      checkApplyPreset(clsId, 'morning');
    }
    return CHECK[clsId];
  }
  function checkDoneCount(clsId) {
    var C = checkState(clsId);
    var d = C.items.filter(function (i) { return i.done; }).length;
    return d + '/' + C.items.length;
  }
  function cheerAvatars(clsId) {
    var list = studentsOfClass(clsId);
    if (!list.length) return '';
    var picks = [];
    var seed = list.length > 3 ? [0, Math.min(1, list.length - 1), Math.min(2, list.length - 1), list.length - 1] : list.map(function (_, i) { return i; });
    seed.forEach(function (i) { if (list[i] && picks.indexOf(list[i]) < 0) picks.push(list[i]); });
    return picks.slice(0, 4).map(function (s) { return avatarHTML(s, 'cheer'); }).join('');
  }
  function checkListHTML(clsId, mode) {
    var C = checkState(clsId);
    var total = C.items.length;
    var doneN = C.items.filter(function (i) { return i.done; }).length;
    var pct = total ? Math.round(doneN / total * 100) : 0;
    var isTv = mode === 'tv';
    var allDone = total > 0 && doneN === total;
    var items = C.items.map(function (it, i) {
      return '<button type="button" class="chk-item' + (it.done ? ' done' : '') + (isTv ? ' tv-chk' : '') + '" data-action="check-toggle" data-id="' + it.id + '" data-chk-id="' + it.id + '" aria-pressed="' + it.done + '">' +
        '<span class="chk-box" aria-hidden="true">' + ICONS.check + '</span>' +
        '<span class="chk-text">' + esc(it.text) + '</span>' +
        '<span class="chk-num tnum" aria-hidden="true">' + (i + 1) + '</span>' +
        '</button>';
    }).join('');
    var banner = allDone ? '<div class="chk-win"><div class="chk-win-avs" aria-hidden="true">' + cheerAvatars(clsId) + '</div>' +
      '<div class="chk-win-txt"><b>모두 완료! 최고야!</b><span>' + total + '개 할 일을 다 해냈어요 🎉</span></div></div>' : '';
    return '<div class="check-stage' + (allDone ? ' all-done' : '') + (isTv ? ' tv-check' : '') + '" data-check-stage="' + clsId + '">' +
      '<div class="chk-top"><div class="chk-title"><span class="chk-emoji" aria-hidden="true">✅</span><b>' + (isTv ? '오늘의 할 일' : '오늘의 할 일') + '</b></div>' +
      '<div class="chk-prog-txt tnum">' + doneN + '/' + total + ' 완료</div></div>' +
      '<div class="chk-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="체크리스트 진행률"><i style="width:' + pct + '%"></i></div>' +
      '<div class="chk-list">' + (items || '<div class="chk-empty">아직 할 일이 없어요 · 준비 프리셋을 고르거나 할 일을 추가해 보세요</div>') + '</div>' +
      banner +
      '</div>';
  }
  function checkToolHTML() {
    var clsId = state.classId;
    var C = checkState(clsId);
    var presets = CHECK_ORDER.map(function (k) {
      var p = CHECK_PRESETS[k];
      return '<button type="button" class="chk-preset' + (C.preset === k ? ' on' : '') + '" data-action="check-preset" data-preset="' + k + '" aria-pressed="' + (C.preset === k) + '">' + p.icon + ' ' + p.name + '</button>';
    }).join('');
    var editor = C.editing ? '<div class="chk-edit">' +
      (C.items.length ? C.items.map(function (it, i) {
        return '<div class="chk-erow"><span class="chk-etxt">' + esc(it.text) + '</span>' +
          '<button type="button" class="chk-ebtn" data-action="check-move" data-id="' + it.id + '" data-dir="-1" aria-label="위로"' + (i === 0 ? ' disabled' : '') + '>' + ICONS.chevUp + '</button>' +
          '<button type="button" class="chk-ebtn" data-action="check-move" data-id="' + it.id + '" data-dir="1" aria-label="아래로"' + (i === C.items.length - 1 ? ' disabled' : '') + '>' + ICONS.chevDown + '</button>' +
          '<button type="button" class="chk-ebtn danger" data-action="check-del" data-id="' + it.id + '" aria-label="삭제">' + ICONS.trash + '</button></div>';
      }).join('') : '<div class="chk-empty small">할 일이 없어요 · 아래에서 추가해 보세요</div>') +
      '<div class="chk-add"><input id="checkInput" class="chk-input" type="text" maxlength="48" placeholder="할 일을 입력하고 추가 (예: 물통 채우기)" aria-label="새 할 일" autocomplete="off"><button type="button" class="btn primary chk-add-btn" data-action="check-add">추가</button></div>' +
      '</div>' : '';
    return '<section class="card check-card" data-check-card>' +
      '<div class="tool-card-head"><div><h2 class="tool-title">✅ 교실 체크리스트</h2>' +
      '<span class="tool-sub">' + studentsOfClass(clsId).length + '명</span></div>' +
      '<button type="button" class="tool-chip" data-action="check-edit" aria-pressed="' + C.editing + '">✏️ ' + (C.editing ? '편집 닫기' : '할 일 편집') + '</button></div>' +
      '<div class="chk-presets">' + presets + '<button type="button" class="chk-reset" data-action="check-reset">↺ 체크 지우기</button></div>' +
      checkListHTML(clsId, 'teacher') +
      editor +
      '<div class="seat-actions check-actions">' +
      '<button type="button" class="big-go check-go" data-action="check-tv-open">📺 TV로 크게 보기</button>' +
      '</div>' +
      '</section>';
  }
  function checkAdd() {
    var input = document.querySelector('#checkInput');
    var text = ((input && input.value) || '').trim();
    if (!text) { if (input) input.focus(); return; }
    var C = checkState(state.classId);
    C.seq++;
    C.items.push({ id: 'chk-' + state.classId + '-' + C.seq, text: text.slice(0, 48), done: false });
    C.celebrated = false;
    state.tools._focusCheck = true;
    render();
    SFX.pop();
    toast('할 일을 추가했어요');
  }
  function checkToggle(id) {
    var clsId = state.classId, C = checkState(clsId);
    var it = C.items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    it.done = !it.done;
    if (it.done) SFX.check(); else SFX.uncheck();
    var allDone = C.items.length > 0 && C.items.every(function (x) { return x.done; });
    if (allDone && !C.celebrated) {
      C.celebrated = true;
      state.tools._celebrate = clsId;
      render();
      SFX.fanfare();
      return;
    }
    if (!it.done) C.celebrated = false;
    if (it.done) state.tools._spark = { id: id, cls: clsId };
    render();
  }
  function checkDel(id) {
    var C = checkState(state.classId);
    C.items = C.items.filter(function (x) { return x.id !== id; });
    C.celebrated = false;
    render(); SFX.uncheck();
  }
  function checkMove(id, dir) {
    var C = checkState(state.classId);
    var i = C.items.map(function (x) { return x.id; }).indexOf(id);
    var j = i + (dir < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= C.items.length) return;
    var tmp = C.items[i]; C.items[i] = C.items[j]; C.items[j] = tmp;
    render(); SFX.tick();
  }
  function checkReset() {
    var C = checkState(state.classId);
    C.items.forEach(function (i) { i.done = false; });
    C.celebrated = false;
    render(); SFX.pop();
    toast('체크를 모두 지웠어요');
  }

  /* =====================================================================
     2순위 알짜 — 🎈 바운시 볼 소음계 · 🙌 다 했어요! 현황판 (설문·투표는 학생 참여의 📊 맞춤 설문·투표로 이동)
     ===================================================================== */

  /* ---------- ① 🎈 바운시 볼 아바타 소음계 ---------- */
  var NOISE = {};
  var NOISE_MIC = { active: false, starting: false, stream: null, ctx: null, analyser: null, buf: null, err: '' };
  var NOISE_LIVE = { raw: 0.12, level: 0.12, band: 'quiet', lastTick: 0 };
  var NOISE_VIEW = { raf: 0, cv: null, ctx: null, W: 0, H: 0, dpr: 1, pw: 0, ph: 0, cls: '', count: -1, balls: [], lastT: 0, floaters: [], nextFloat: 0, t: 0 };
  var NOISE_IMGS = {};
  var NOISE_BANDS = [
    { id: 'quiet', emoji: '🌿', label: '조용해요', hint: '차분히 집중하는 소리예요' },
    { id: 'ok', emoji: '😊', label: '알맞아요', hint: '발표하고 이야기하기 좋아요' },
    { id: 'loud', emoji: '🤫', label: '조금 커요', hint: '살짝만 낮춰 볼까요?' }
  ];
  var NOISE_TARGETS = [60, 180, 300, 600];
  function noiseState(clsId) {
    if (!NOISE[clsId]) NOISE[clsId] = { sensitivity: 1, sim: 0.12, simMode: 'quiet', targetSec: 300, left: 300, running: false, done: false, loudMs: 0 };
    return NOISE[clsId];
  }
  function noiseBandMeta(id) {
    for (var i = 0; i < NOISE_BANDS.length; i++) if (NOISE_BANDS[i].id === id) return NOISE_BANDS[i];
    return NOISE_BANDS[0];
  }
  function noiseBandOf(lv) { return lv <= 0.30 ? 'quiet' : lv <= 0.58 ? 'ok' : 'loud'; }
  function noisePresetVal(id) { return id === 'quiet' ? 0.10 : id === 'ok' ? 0.42 : 0.86; }
  function noiseSensLabel(v) { return v < 0.8 ? '낮게' : v > 1.25 ? '예민하게' : '보통'; }
  function noiseFocusLabel(N) {
    if (N.done) return '조용히 집중 완료! 🎉';
    if (N.running) return NOISE_LIVE.band === 'loud' ? '조용해지면 다시 이어져요 🤫' : '조용히 집중하는 중';
    return '조용히 집중 ' + Math.round(N.targetSec / 60) + '분';
  }
  function noiseActiveCanvas() {
    if (state.tools.tvOpen) return state.tools.tvScene === 'noise' ? document.querySelector('.tv .noise-canvas') : null;
    if (state.tab === 'tools' && state.tools.seg === 'class' && state.tools.sub === 'noise') return document.querySelector('#view .noise-canvas');
    return null;
  }

  function noiseStageHTML(mode) {
    var clsId = state.classId, N = noiseState(clsId);
    var meta = noiseBandMeta(NOISE_LIVE.band);
    var isTv = mode === 'tv';
    var pct = (N.targetSec ? Math.max(0, Math.min(1, N.left / N.targetSec)) : 0) * 100;
    var tvCtl = '';
    if (isTv) {
      var simsTv = '';
      if (!NOISE_MIC.active) {
        simsTv = [['quiet', '🌿 조용'], ['ok', '😊 발표'], ['loud', '🤫 소란']].map(function (p) {
          var on = N.simMode === p[0];
          return '<button type="button" class="noise-tv-btn' + (on ? ' on' : '') + '" data-action="noise-sim" data-val="' + p[0] + '" aria-pressed="' + on + '">' + p[1] + '</button>';
        }).join('');
      }
      tvCtl = '<div class="noise-tv-ctl">' + simsTv +
        '<button type="button" class="noise-tv-btn" data-action="noise-mic">' + (NOISE_MIC.active ? '🎤 마이크 끄기' : '🎤 마이크로 듣기') + '</button>' +
        '<button type="button" class="noise-tv-btn primary" data-action="noise-focus">' + (N.running ? '⏸ 집중 멈추기' : N.done ? '🔁 다시 하기' : '▶ 조용히 집중') + '</button></div>';
    }
    return '<div class="noise-stage' + (isTv ? ' tv-noise-stage' : '') + (N.done ? ' focus-done' : '') + (N.running ? ' focus-run' : '') + '" data-noise-stage data-band="' + meta.id + '">' +
      '<canvas class="noise-canvas" data-noise-canvas role="img" aria-label="소리 크기에 따라 통통 튀어 오르는 우리 반 아바타"></canvas>' +
      '<div class="noise-ribbon">' +
        '<span class="noise-band-chip" data-noise-band-chip data-band="' + meta.id + '"><b data-noise-face aria-hidden="true">' + meta.emoji + '</b><span data-noise-text>' + meta.label + '</span></span>' +
        '<span class="noise-priv">🔒 녹음·전송 안 함</span>' +
        '<span class="noise-mic-state" data-noise-mic-state>' + (NOISE_MIC.active ? '🎤 마이크 켜짐' : '🎤 마이크 꺼짐') + '</span>' +
      '</div>' +
      '<div class="noise-hud">' +
        '<div class="noise-focus-hud"><span class="nfh-label" data-noise-focus-label>' + noiseFocusLabel(N) + '</span>' +
          '<b class="nfh-clock tnum" data-noise-clock>' + fmtTime(Math.ceil(N.left)) + '</b>' +
          '<div class="nfh-bar"><i data-noise-focus-bar style="width:' + pct.toFixed(1) + '%"></i></div></div>' +
        tvCtl +
      '</div>' +
    '</div>';
  }
  function noiseToolHTML() {
    var clsId = state.classId, N = noiseState(clsId), list = studentsOfClass(clsId);
    var meta = noiseBandMeta(NOISE_LIVE.band);
    var targets = NOISE_TARGETS.map(function (sec) {
      return '<button type="button" class="noise-target' + (N.targetSec === sec ? ' on' : '') + '" data-action="noise-target" data-sec="' + sec + '" aria-pressed="' + (N.targetSec === sec) + '">' + (sec / 60) + '분</button>';
    }).join('');
    var legends = NOISE_BANDS.map(function (b) {
      return '<div class="noise-legend' + (NOISE_LIVE.band === b.id ? ' on' : '') + '" data-noise-legend="' + b.id + '">' +
        '<span class="nl-emoji" aria-hidden="true">' + b.emoji + '</span>' +
        '<span class="nl-body"><b>' + b.label + '</b><small>' + b.hint + '</small></span></div>';
    }).join('');
    var sims = [['quiet', '🌿 조용'], ['ok', '😊 발표'], ['loud', '🤫 소란']].map(function (p) {
      var on = !NOISE_MIC.active && N.simMode === p[0];
      return '<button type="button" class="noise-sim-btn' + (on ? ' on' : '') + '" data-action="noise-sim" data-val="' + p[0] + '" aria-pressed="' + on + '">' + p[1] + '</button>';
    }).join('');
    var micBtn = '<button type="button" class="noise-mic-btn' + (NOISE_MIC.active ? ' on' : '') + '" data-action="noise-mic" aria-pressed="' + NOISE_MIC.active + '"' + (NOISE_MIC.starting ? ' disabled' : '') + '>' +
      (NOISE_MIC.starting ? '🎤 마이크 켜는 중…' : NOISE_MIC.active ? '🎤 마이크 끄기' : '🎤 마이크로 듣기') + '</button>';
    var lvPct = Math.max(0, Math.min(100, NOISE_LIVE.level * 100));
    return '<section class="card noise-card">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">🎈 바운시 볼 소음계</h2>' +
      '<span class="tool-sub">우리 반 ' + list.length + '명 · 소리가 커지면 아바타가 통통 튀어 올라요</span></div></div>' +
      noiseStageHTML('page') +
      '<div class="noise-meter" data-noise-meter data-band="' + meta.id + '"><div class="nm-track">' +
        '<i class="nm-split" style="left:30%"></i><i class="nm-split" style="left:58%"></i>' +
        '<span class="nm-needle" data-noise-needle style="left:' + lvPct.toFixed(1) + '%"></span></div>' +
        '<div class="nm-foot"><span>🌿 조용</span><span>😊 알맞아요</span><span>🤫 큰 소리</span></div></div>' +
      '<div class="noise-legends">' + legends + '</div>' +
      '<div class="noise-panels">' +
        '<div class="noise-ctl"><div class="nc-head"><b>🎚 민감도</b><span data-noise-sens-label>' + noiseSensLabel(N.sensitivity) + '</span></div>' +
          '<input class="noise-range" type="range" min="50" max="200" step="5" value="' + Math.round(N.sensitivity * 100) + '" data-noise-sens aria-label="마이크 민감도">' +
          '<div class="nc-ends"><span>둔하게</span><span>예민하게</span></div></div>' +
        '<div class="noise-ctl"><div class="nc-head"><b>🎯 조용히 집중 목표</b></div>' +
          '<div class="noise-targets">' + targets + '</div>' +
          '<div class="noise-focus-btns"><button type="button" class="btn primary noise-focus-btn" data-action="noise-focus">' + (N.running ? '⏸ 멈추기' : N.done ? '🔁 다시 하기' : '▶ 집중 시작') + '</button>' +
          '<button type="button" class="btn soft noise-focus-reset" data-action="noise-focus-reset" aria-label="집중 시간 되돌리기">↺</button></div></div>' +
      '</div>' +
      '<div class="noise-sim-card"><div class="nc-head"><b>🎛 소리 시뮬레이션</b><span class="nc-hint">마이크가 없어도 버튼으로 소리 크기를 바꿔 볼 수 있어요</span></div>' +
        '<div class="noise-sim-row">' + sims + micBtn + '</div>' +
        '<div class="noise-sim-slider"><span aria-hidden="true">🌿</span><input class="noise-range" type="range" min="0" max="100" step="1" value="' + Math.round(N.sim * 100) + '" data-noise-sim aria-label="소리 크기 시뮬레이션"' + (NOISE_MIC.active ? ' disabled' : '') + '><span aria-hidden="true">📢</span></div>' +
        (NOISE_MIC.err ? '<p class="noise-mic-err">' + esc(NOISE_MIC.err) + '</p>' : '') +
        '<p class="noise-sim-note">' + (NOISE_MIC.active ? '마이크로 듣는 중이에요 · 소리는 이 기기 안에서만 재고 어디로도 보내지 않아요' : '버튼을 누르면 아바타가 그 소리만큼 통통 뛰어요') + '</p></div>' +
      '<button type="button" class="big-go noise-go" data-action="noise-tv-open">📺 전자칠판으로 크게 보기</button>' +
    '</section>';
  }

  function noiseSimSet(val) {
    var N = noiseState(state.classId);
    if (NOISE_MIC.active) noiseMicStop(true);
    N.simMode = val === 'custom' ? 'custom' : val;
    if (val !== 'custom') N.sim = noisePresetVal(val);
    NOISE_MIC.err = '';
    render();
    SFX.tick();
  }
  function noiseSimInput(v) {
    var N = noiseState(state.classId);
    if (NOISE_MIC.active) return;
    N.simMode = 'custom';
    N.sim = Math.max(0, Math.min(1, Number(v) / 100));
    $$('[data-action="noise-sim"]').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
  }
  function noiseSensInput(v) {
    var N = noiseState(state.classId);
    N.sensitivity = Math.max(0.5, Math.min(2, Number(v) / 100));
    $$('[data-noise-sens-label]').forEach(function (el) { el.textContent = noiseSensLabel(N.sensitivity); });
  }
  function noiseSetTarget(sec) {
    var N = noiseState(state.classId);
    N.targetSec = sec; N.left = sec; N.running = false; N.done = false;
    render(); SFX.tick();
  }
  function noiseFocusToggle() {
    var N = noiseState(state.classId);
    if (N.done) { N.done = false; N.left = N.targetSec; N.running = true; }
    else if (N.running) { N.running = false; }
    else { if (N.left <= 0) N.left = N.targetSec; N.running = true; N.done = false; }
    render(); SFX.pop();
  }
  function noiseFocusReset() {
    var N = noiseState(state.classId);
    N.running = false; N.done = false; N.left = N.targetSec;
    render(); SFX.uncheck();
  }
  function noiseMicStart() {
    if (NOISE_MIC.active || NOISE_MIC.starting) return;
    var md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) {
      NOISE_MIC.err = '이 기기에서는 마이크를 쓸 수 없어요 · 아래 버튼으로 소리를 흉내 내 볼 수 있어요';
      render(); return;
    }
    NOISE_MIC.starting = true; NOISE_MIC.err = '';
    render();
    md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      NOISE_MIC.starting = false;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        NOISE_MIC.err = '이 브라우저에서는 마이크 소리를 읽을 수 없어요 · 아래 버튼으로 소리를 흉내 내 볼 수 있어요';
        render(); return;
      }
      var ac = new AC();
      var src = ac.createMediaStreamSource(stream);
      var an = ac.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.4;
      src.connect(an);
      NOISE_MIC.stream = stream; NOISE_MIC.ctx = ac; NOISE_MIC.analyser = an; NOISE_MIC.buf = new Float32Array(an.fftSize); NOISE_MIC.active = true;
      render();
      toast('마이크로 듣기 시작했어요 · 소리는 기기 밖으로 나가지 않아요');
    }, function () {
      NOISE_MIC.starting = false;
      NOISE_MIC.err = '마이크 권한이 없어요 · 아래 버튼으로 소리를 흉내 내 볼 수 있어요';
      render();
    });
  }
  function noiseMicStop(silent) {
    if (NOISE_MIC.stream) { try { NOISE_MIC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} }
    if (NOISE_MIC.ctx) { try { NOISE_MIC.ctx.close(); } catch (e) {} }
    NOISE_MIC.stream = null; NOISE_MIC.ctx = null; NOISE_MIC.analyser = null; NOISE_MIC.buf = null;
    var was = NOISE_MIC.active || NOISE_MIC.starting;
    NOISE_MIC.active = false; NOISE_MIC.starting = false;
    if (was && !silent) { render(); toast('마이크를 껐어요'); }
  }
  function noiseMicToggle() {
    if (NOISE_MIC.active || NOISE_MIC.starting) noiseMicStop(false);
    else noiseMicStart();
  }

  function noiseTick() {
    var active = (state.tools.tvOpen && state.tools.tvScene === 'noise') || (state.tab === 'tools' && state.tools.seg === 'class' && state.tools.sub === 'noise');
    if (!active) { NOISE_LIVE.lastTick = 0; return; }
    var N = noiseState(state.classId);
    var now = Date.now();
    var dt = NOISE_LIVE.lastTick ? Math.min(1, (now - NOISE_LIVE.lastTick) / 1000) : 0.25;
    NOISE_LIVE.lastTick = now;
    if (N.running && !N.done) {
      if (NOISE_LIVE.band === 'loud') {
        N.loudMs += dt * 1000;
      } else {
        N.loudMs = Math.max(0, N.loudMs - dt * 500);
        N.left = Math.max(0, N.left - dt);
        if (N.left <= 0) {
          N.left = 0; N.running = false; N.done = true;
          state.tools._noiseDone = state.classId;
          render();
          SFX.fanfare();
          toast('조용히 집중 ' + Math.round(N.targetSec / 60) + '분 완료! 최고예요 🎉');
          return;
        }
      }
    }
    paintNoiseLive();
  }
  function paintNoiseLive() {
    var N = noiseState(state.classId);
    var meta = noiseBandMeta(NOISE_LIVE.band);
    $$('[data-noise-stage]').forEach(function (el) {
      el.setAttribute('data-band', meta.id);
      el.classList.toggle('focus-done', !!N.done);
      el.classList.toggle('focus-run', !!N.running);
    });
    $$('[data-noise-face]').forEach(function (el) { el.textContent = meta.emoji; });
    $$('[data-noise-text]').forEach(function (el) { el.textContent = meta.label; });
    $$('[data-noise-band-chip]').forEach(function (el) { el.setAttribute('data-band', meta.id); });
    $$('[data-noise-meter]').forEach(function (el) { el.setAttribute('data-band', meta.id); });
    $$('[data-noise-legend]').forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-noise-legend') === meta.id); });
    var lv = Math.max(0, Math.min(1, NOISE_LIVE.level));
    $$('[data-noise-needle]').forEach(function (el) { el.style.left = (lv * 100).toFixed(1) + '%'; });
    var left = Math.max(0, N.left);
    $$('[data-noise-clock]').forEach(function (el) { el.textContent = fmtTime(Math.ceil(left)); });
    var pct = N.targetSec ? Math.max(0, Math.min(1, left / N.targetSec)) : 0;
    $$('[data-noise-focus-bar]').forEach(function (el) { el.style.width = (pct * 100).toFixed(1) + '%'; });
    var lbl = noiseFocusLabel(N);
    $$('[data-noise-focus-label]').forEach(function (el) { el.textContent = lbl; });
    var micTxt = NOISE_MIC.active ? '🎤 마이크 켜짐' : '🎤 마이크 꺼짐';
    $$('[data-noise-mic-state]').forEach(function (el) { el.textContent = micTxt; });
  }
  function noiseBandChanged() {
    var meta = noiseBandMeta(NOISE_LIVE.band);
    $$('[data-noise-stage]').forEach(function (el) { el.setAttribute('data-band', meta.id); });
    $$('[data-noise-meter]').forEach(function (el) { el.setAttribute('data-band', meta.id); });
    $$('[data-noise-band-chip]').forEach(function (el) { el.setAttribute('data-band', meta.id); });
    $$('[data-noise-face]').forEach(function (el) { el.textContent = meta.emoji; });
    $$('[data-noise-text]').forEach(function (el) { el.textContent = meta.label; });
    $$('[data-noise-legend]').forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-noise-legend') === meta.id); });
    if (meta.id !== 'quiet') {
      var balls = NOISE_VIEW.balls;
      for (var i = 0; i < balls.length; i++) if (balls[i].hgt <= 0.5) balls[i].cool = Math.min(balls[i].cool, 0.02 + Math.random() * 0.12);
    }
  }

  /* ---------- 소음계 캔버스 물리 (중력 · 반동 · 찌그러짐) ---------- */
  function noiseEnsureImgs() {
    if (NOISE_IMGS._init) return;
    NOISE_IMGS._init = true;
    AV_BASES.forEach(function (b) {
      var im = new Image();
      im.src = 'assets/our_v2/chars/av_' + b + '_idle.png';
      NOISE_IMGS[b] = im;
    });
  }
  function noiseBuildBalls(clsId, w, h) {
    var list = studentsOfClass(clsId);
    var n = Math.max(1, list.length);
    var narrow = w < 560;
    var perRow = n <= 8 ? n : (narrow ? 6 : 8);
    var rows = Math.max(1, Math.ceil(n / perRow));
    var cols = Math.ceil(n / rows);
    var balls = [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      var r = Math.floor(i / cols);
      var c = i % cols;
      var rowCount = Math.min(cols, n - r * cols);
      var frac = rows > 1 ? r / (rows - 1) : 0;
      var scale = 0.80 + 0.20 * frac;
      var ground = rows === 1 ? h * 0.93 : h * (0.655 + 0.285 * frac);
      var maxR = rows === 1 ? h * 0.24 : h * 0.092;
      var rad = Math.min(w / (cols * 2.55), maxR) * (0.86 + 0.14 * scale);
      rad = Math.max(11, Math.min(74, rad));
      var lane = w / cols;
      var offset = (w - lane * rowCount) / 2;
      var look = avLook(s);
      balls.push({
        sid: s.id, base: look.base, acc: look.acc, tint: look.tint,
        x: offset + lane * (c + 0.5), ground: ground, r: rad,
        hgt: 0, vy: 0, sq: 0, cool: Math.random() * 0.4, seed: Math.random() * 6.28
      });
    }
    NOISE_VIEW.balls = balls;
  }
  function noiseBindCanvas(cv) {
    var rect = cv.getBoundingClientRect();
    var w = Math.round(rect.width), h = Math.round(rect.height);
    if (w < 8 || h < 8) return false;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (NOISE_VIEW.cv !== cv || NOISE_VIEW.pw !== w || NOISE_VIEW.ph !== h) {
      NOISE_VIEW.cv = cv; NOISE_VIEW.pw = w; NOISE_VIEW.ph = h;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      NOISE_VIEW.W = w; NOISE_VIEW.H = h; NOISE_VIEW.dpr = dpr;
      NOISE_VIEW.ctx = cv.getContext('2d');
      if (NOISE_VIEW.ctx) NOISE_VIEW.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      NOISE_VIEW.cls = '';
    }
    var clsId = state.classId;
    var n = studentsOfClass(clsId).length;
    if (NOISE_VIEW.cls !== clsId || NOISE_VIEW.count !== n) {
      NOISE_VIEW.cls = clsId; NOISE_VIEW.count = n;
      noiseEnsureImgs();
      noiseBuildBalls(clsId, w, h);
      NOISE_VIEW.floaters = [];
    }
    return true;
  }
  function noiseUpdateLevel(dt) {
    var N = noiseState(state.classId);
    var raw;
    if (NOISE_MIC.active && NOISE_MIC.analyser && NOISE_MIC.buf) {
      try {
        NOISE_MIC.analyser.getFloatTimeDomainData(NOISE_MIC.buf);
        var b = NOISE_MIC.buf, sum = 0;
        for (var i = 0; i < b.length; i++) sum += b[i] * b[i];
        var rms = Math.sqrt(sum / b.length);
        raw = Math.max(0, Math.min(1, rms * 4.4 * N.sensitivity));
      } catch (e) { raw = 0; }
    } else {
      raw = N.sim;
    }
    NOISE_LIVE.raw = raw;
    var prev = NOISE_LIVE.level;
    var k = raw > prev ? 0.22 : 0.06;
    NOISE_LIVE.level = prev + (raw - prev) * Math.min(1, k * dt * 60);
    var band = noiseBandOf(NOISE_LIVE.level);
    if (band !== NOISE_LIVE.band) { NOISE_LIVE.band = band; noiseBandChanged(); }
  }
  function noiseStep(dt) {
    var V = NOISE_VIEW, H = V.H || 1;
    V.t += dt;
    var lv = NOISE_LIVE.level, band = NOISE_LIVE.band, quiet = band === 'quiet';
    var g = H * 2.35;
    for (var i = 0; i < V.balls.length; i++) {
      var b = V.balls[i];
      b.sq += (0 - b.sq) * Math.min(1, dt * 10);
      if (!quiet && b.hgt <= 0.5) {
        b.cool -= dt;
        if (b.cool <= 0) {
          var inten = Math.max(0.08, Math.min(1, (lv - 0.20) / 0.62));
          var hop = H * (0.05 + 0.40 * inten) * (0.68 + Math.random() * 0.55);
          b.vy = Math.sqrt(2 * g * Math.max(4, hop));
          b.hgt = 0.01;
          b.cool = band === 'loud' ? 0.05 + Math.random() * 0.22 : 0.12 + Math.random() * 0.55;
        }
      }
      if (b.hgt > 0 || b.vy > 0) {
        b.vy -= g * dt;
        b.hgt += b.vy * dt;
        if (b.hgt <= 0) {
          b.hgt = 0;
          if (b.vy < -g * 0.04) b.sq = Math.min(0.30, 0.06 + Math.abs(b.vy) / (g * 2.6));
          b.vy = 0;
          if (b.cool < 0) b.cool = 0.04 + Math.random() * 0.16;
        }
      }
    }
    if (V.t >= V.nextFloat) {
      var emo = band === 'loud' ? '🤫' : band === 'ok' ? '♪' : '🌿';
      var gap = band === 'loud' ? 0.55 : band === 'ok' ? 1.7 : 4.2;
      V.nextFloat = V.t + gap * (0.7 + Math.random() * 0.6);
      var cands = V.balls.filter(function (bb) { return bb.hgt > 2 || quiet; });
      if (cands.length) {
        var pickB = cands[Math.floor(Math.random() * cands.length)];
        V.floaters.push({ x: pickB.x + (Math.random() * 2 - 1) * pickB.r * 0.5, y: pickB.ground - pickB.hgt - pickB.r * 2 - 2, emoji: emo, life: 0, dur: 1.25, drift: (Math.random() * 2 - 1) * 22, size: Math.max(14, pickB.r * 0.68) });
        if (V.floaters.length > 14) V.floaters.splice(0, V.floaters.length - 14);
      }
    }
    for (var f = V.floaters.length - 1; f >= 0; f--) {
      var fl = V.floaters[f];
      fl.life += dt; fl.y -= dt * 26; fl.x += fl.drift * dt;
      if (fl.life >= fl.dur) V.floaters.splice(f, 1);
    }
  }
  function noiseShade(hex, amt) {
    var h = String(hex || '#EEF2F6').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) n = 0xEEF2F6;
    var r = Math.max(0, Math.min(255, (n >> 16) + Math.round(255 * amt)));
    var g2 = Math.max(0, Math.min(255, ((n >> 8) & 255) + Math.round(255 * amt)));
    var b2 = Math.max(0, Math.min(255, (n & 255) + Math.round(255 * amt)));
    return 'rgb(' + r + ',' + g2 + ',' + b2 + ')';
  }
  function noiseDrawBall(ctx, b, t, H) {
    var r = b.r;
    var cy = b.ground - b.hgt - r;
    var cx = b.x + Math.sin(t * 2.4 + b.seed) * (b.hgt > 1 ? 1.2 : 0);
    var sq = b.sq;
    var stretch = b.hgt > 1 ? Math.min(0.10, Math.abs(b.vy) / (H * 15)) : 0;
    var sx = 1 + sq - stretch * 0.45;
    var sy = 1 - sq + stretch;
    ctx.save();
    ctx.translate(cx, b.ground - b.hgt);
    ctx.scale(sx, sy);
    var grd = ctx.createRadialGradient(-r * 0.35, -r * 1.35, r * 0.1, 0, -r, r * 1.12);
    grd.addColorStop(0, '#FFFFFF');
    grd.addColorStop(0.24, noiseShade(b.tint, 0.04));
    grd.addColorStop(0.78, b.tint);
    grd.addColorStop(1, noiseShade(b.tint, -0.10));
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.lineWidth = Math.max(1.6, r * 0.085);
    ctx.strokeStyle = 'rgba(255,255,255,.94)';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 1.36, r * 0.30, r * 0.17, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fill();
    var img = NOISE_IMGS[b.base];
    if (img && img.complete && img.naturalWidth) {
      var frame = Math.floor(t * 2.2 + b.seed) % 2;
      var sz = r * 1.28;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, frame * 32, 0, 32, 32, -sz / 2, -r - sz / 2 + r * 0.06, sz, sz);
      ctx.imageSmoothingEnabled = true;
    }
    if (b.acc) {
      ctx.font = Math.round(r * 0.68) + 'px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.acc, r * 0.62, -r * 1.54);
    }
    ctx.restore();
  }
  function noiseDraw() {
    var V = NOISE_VIEW, ctx = V.ctx;
    if (!ctx) return;
    var H = V.H, t = V.t;
    ctx.clearRect(0, 0, V.W, H);
    var balls = V.balls, i, b;
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      var lift = Math.min(1, b.hgt / (H * 0.55));
      ctx.beginPath();
      ctx.ellipse(b.x, b.ground + b.r * 0.06, b.r * (1.05 - 0.35 * lift), Math.max(2, b.r * 0.28 * (1 - 0.3 * lift)), 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(60, 84, 36, ' + (0.17 - 0.08 * lift).toFixed(3) + ')';
      ctx.fill();
    }
    for (i = 0; i < balls.length; i++) noiseDrawBall(ctx, balls[i], t, H);
    for (i = 0; i < V.floaters.length; i++) {
      var f = V.floaters[i];
      var a = Math.sin(Math.min(1, f.life / f.dur) * Math.PI);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a * 0.95);
      ctx.font = Math.round(f.size * (0.9 + 0.25 * Math.min(1, f.life * 3))) + 'px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(f.emoji, f.x, f.y);
      ctx.restore();
    }
  }
  function noiseEnsureLoop() {
    if (NOISE_VIEW.raf) return;
    function frame(ts) {
      NOISE_VIEW.raf = 0;
      var cv = noiseActiveCanvas();
      if (!cv) return;
      var ok = noiseBindCanvas(cv);
      if (!ok) return;
      var dt = NOISE_VIEW.lastT ? Math.min(0.04, Math.max(0.004, (ts - NOISE_VIEW.lastT) / 1000)) : 0.016;
      NOISE_VIEW.lastT = ts;
      noiseUpdateLevel(dt);
      noiseStep(dt);
      noiseDraw();
      NOISE_VIEW.raf = requestAnimationFrame(frame);
    }
    NOISE_VIEW.raf = requestAnimationFrame(frame);
  }
  function noiseAfterRender() {
    var done = state.tools._noiseDone; state.tools._noiseDone = null;
    var onPage = state.tab === 'tools' && state.tools.seg === 'class' && state.tools.sub === 'noise';
    var inTv = state.tools.tvOpen && state.tools.tvScene === 'noise';
    var cv = (onPage || inTv) ? noiseActiveCanvas() : null;
    if (!cv) return;
    if (!noiseBindCanvas(cv)) return;
    noiseEnsureLoop();
    if (done && done === state.classId) {
      var stage = cv.closest ? cv.closest('.noise-stage') : null;
      if (stage) { burstConfetti(stage, 46); burstSparkles(stage, 16); }
    }
  }

  /* ---------- ② 📊 맞춤 설문·투표 (kind 'poll') — 질문·보기를 직접 만들고 이름 없이 결과만 모아요 ---------- */
  var POLL = {};
  var POLL_DRAFT = { question: '', type: 'ox', choices: ['', ''] };
  var POLL_MIN_CHOICES = 2;
  var POLL_MAX_CHOICES = 4;
  var POLL_COLORS = [
    { color: '#2563EB', soft: '#EAF2FF', edge: '#93C5FD' },
    { color: '#E11D48', soft: '#FFEAF0', edge: '#FDA4AF' },
    { color: '#0D9488', soft: '#E6FAF6', edge: '#5EEAD4' },
    { color: '#D97706', soft: '#FFF6E0', edge: '#FCD34D' },
    { color: '#7C3AED', soft: '#F3EBFF', edge: '#C4B5FD' },
    { color: '#0284C7', soft: '#E6F6FF', edge: '#7DD3FC' }
  ];
  var POLL_DEMO = {
    c31: [
      { question: '지구는 둥글까요?', type: 'ox', counts: [19, 2] },
      { question: '오늘 점심 메뉴로 좋은 건?', type: 'choice', choices: ['김치찌개', '비빔밥', '돈가스', '카레'], counts: [6, 8, 5, 3] }
    ],
    c42: [
      { question: '분수를 소수로 바꿀 수 있을까요?', type: 'ox', counts: [17, 4] },
      { question: '체육 시간에 가장 하고 싶은 운동은?', type: 'choice', choices: ['피구', '줄넘기', '축구'], counts: [9, 5, 7] }
    ],
    c51: [
      { question: '태양은 지구보다 클까요?', type: 'ox', counts: [20, 1] },
      { question: '겨울 방학에 가장 해 보고 싶은 것은?', type: 'choice', choices: ['독서', '운동', '여행', '요리'], counts: [5, 6, 7, 3] }
    ],
    c63: [
      { question: '민주주의는 모두의 의견을 존중하는 것일까요?', type: 'ox', counts: [18, 2] },
      { question: '우리 반이 함께 지킬 약속을 하나 고른다면?', type: 'choice', choices: ['수업 시간 약속', '청소·정리', '친구 배려'], counts: [7, 5, 9] }
    ],
    cp1: [
      { question: '지구는 둥글까요?', type: 'ox', counts: [1, 0] }
    ]
  };
  function pollItem(id, def) {
    var isChoice = def.type === 'choice';
    var item = {
      id: id, question: def.question, type: isChoice ? 'choice' : 'ox',
      choices: isChoice ? (def.choices || []).slice(0, POLL_MAX_CHOICES) : ['O', 'X'],
      counts: (def.counts || []).slice()
    };
    while (item.counts.length < item.choices.length) item.counts.push(0);
    item.counts = item.counts.slice(0, item.choices.length);
    return item;
  }
  function pollState(clsId) {
    if (!POLL[clsId]) {
      var demo = demoSeedsOn() ? (POLL_DEMO[clsId] || []) : [];
      var items = demo.map(function (d, i) { return pollItem(clsId + '-s' + (i + 1), d); });
      POLL[clsId] = { activeId: items.length ? items[0].id : null, seq: items.length, items: items };
    }
    return POLL[clsId];
  }
  function pollActive(clsId) {
    var P = pollState(clsId), hit = null;
    P.items.forEach(function (x) { if (x.id === P.activeId) hit = x; });
    return hit || P.items[0] || null;
  }
  function pollOpts(item) {
    if (!item) return [];
    if (item.type === 'ox') {
      return [
        { label: 'O', sub: '맞아요', color: '#2563EB', soft: '#EAF2FF', edge: '#93C5FD' },
        { label: 'X', sub: '아니에요', color: '#E11D48', soft: '#FFEAF0', edge: '#FDA4AF' }
      ];
    }
    return item.choices.map(function (c, i) {
      var col = POLL_COLORS[i % POLL_COLORS.length];
      return { label: c, sub: '', color: col.color, soft: col.soft, edge: col.edge };
    });
  }
  function pollTotal(item) {
    var t = 0;
    (item ? item.counts : []).forEach(function (n) { t += n || 0; });
    return t;
  }
  function pollInc(idx) {
    var item = pollActive(state.classId);
    if (!item || idx < 0 || idx >= item.choices.length) return;
    item.counts[idx] = (item.counts[idx] || 0) + 1;
    state.tools._pollBurst = { cls: state.classId, idx: idx };
    SFX.pop();
    render();
  }
  function pollDec(idx) {
    var item = pollActive(state.classId);
    if (!item || idx < 0 || idx >= item.choices.length || !item.counts[idx]) return;
    item.counts[idx]--;
    SFX.uncheck();
    render();
  }
  function pollResetAsk() {
    var item = pollActive(state.classId);
    if (!item) return;
    if (pollTotal(item) <= 0) { toast('이미 모두 0표예요'); return; }
    askConfirm({
      key: 'poll-reset', okLabel: '결과 초기화',
      title: '이 설문의 결과를 초기화할까요?',
      lines: ['“' + esc(item.question) + '”의 지금 표를 모두 0으로 되돌려요.', '질문과 보기는 그대로 남아요.']
    });
  }
  function doPollReset() {
    var item = pollActive(state.classId);
    if (!item) return;
    for (var i = 0; i < item.counts.length; i++) item.counts[i] = 0;
    render(); SFX.pop();
    toast('이 설문 결과를 초기화했어요');
  }
  function pollSwitch(id) {
    var P = pollState(state.classId);
    if (!P.items.some(function (x) { return x.id === id; })) return;
    if (P.activeId === id) return;
    P.activeId = id;
    render(); SFX.tick();
    toast('설문을 바꿨어요');
  }
  function pollStep(dir) {
    var P = pollState(state.classId);
    if (P.items.length < 2) return;
    var i = 0;
    P.items.forEach(function (x, k) { if (x.id === P.activeId) i = k; });
    P.activeId = P.items[(i + (dir < 0 ? -1 : 1) + P.items.length) % P.items.length].id;
    render(); SFX.tick();
  }
  function pollSetType(t) {
    var next = t === 'choice' ? 'choice' : 'ox';
    if (POLL_DRAFT.type === next) return;
    POLL_DRAFT.type = next;
    render(); SFX.tick();
  }
  function pollChoiceAdd() {
    if (POLL_DRAFT.choices.length >= POLL_MAX_CHOICES) { toast('선택지는 4개까지 넣을 수 있어요'); return; }
    POLL_DRAFT.choices.push('');
    state.tools._pollFocus = 'choice:' + (POLL_DRAFT.choices.length - 1);
    render(); SFX.tick();
  }
  function pollChoiceDel(i) {
    if (POLL_DRAFT.choices.length <= POLL_MIN_CHOICES) return;
    POLL_DRAFT.choices.splice(i, 1);
    render(); SFX.uncheck();
  }
  function pollOpenNew() {
    var qEl = document.getElementById('pollQInput');
    var q = String(((qEl && qEl.value) || POLL_DRAFT.question || '')).trim().slice(0, 60);
    if (!q) { toast('질문을 먼저 한 줄로 적어 주세요'); if (qEl) { try { qEl.focus(); } catch (e) {} } return; }
    var type = POLL_DRAFT.type === 'choice' ? 'choice' : 'ox';
    var choices = ['O', 'X'];
    if (type === 'choice') {
      var picked = [];
      POLL_DRAFT.choices.slice(0, POLL_MAX_CHOICES).forEach(function (c) {
        var t = String(c || '').trim().slice(0, 20);
        if (t && picked.indexOf(t) < 0) picked.push(t);
      });
      if (picked.length < POLL_MIN_CHOICES) { toast('선택지를 2개 이상 적어 주세요'); return; }
      choices = picked;
    }
    var clsId = state.classId, P = pollState(clsId);
    P.seq++;
    var item = { id: clsId + '-s' + P.seq, question: q, type: type, choices: choices, counts: choices.map(function () { return 0; }) };
    P.items.push(item);
    P.activeId = item.id;
    POLL_DRAFT.question = ''; POLL_DRAFT.type = type; POLL_DRAFT.choices = ['', ''];
    state.tools._pollNewId = item.id;
    render(); SFX.check();
    toast('새 설문을 열었어요 · 보기 카드를 누르면 한 표씩 쌓여요');
    liveTryPublish('poll', { action: 'open', surveyId: item.id, question: q, choices: choices });
  }
  function burstPollAvatars(host, originEl) {
    if (!host || !originEl) return;
    var list = studentsOfClass(state.classId);
    if (!list.length) return;
    var layer = fxLayer(host);
    var hr = host.getBoundingClientRect(), or = originEl.getBoundingClientRect();
    var cx = or.left - hr.left + or.width / 2, cy = or.top - hr.top + or.height / 2;
    var n = Math.min(6, list.length);
    for (var i = 0; i < n; i++) {
      var s = list[(Math.floor(Math.random() * list.length) + i) % list.length];
      var w = document.createElement('i');
      w.className = 'vote-pop';
      w.innerHTML = avatarHTML(s, 'vp-av');
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      var dist = 50 + Math.random() * 90;
      w.style.left = cx + 'px'; w.style.top = cy + 'px';
      w.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      w.style.setProperty('--dy', (Math.sin(ang) * dist - 20).toFixed(0) + 'px');
      w.style.setProperty('--rot', (Math.random() * 40 - 20).toFixed(0) + 'deg');
      w.style.animationDelay = (i * 0.035).toFixed(2) + 's';
      layer.appendChild(w);
    }
  }
  function pollBarHTML() {
    var P = pollState(state.classId);
    var many = P.items.length > 1;
    return '<div class="poll-tv-bar">' +
      '<button type="button" class="noise-tv-btn" data-action="poll-prev"' + (many ? '' : ' disabled') + '>← 이전 설문</button>' +
      '<button type="button" class="noise-tv-btn" data-action="poll-next"' + (many ? '' : ' disabled') + '>다음 설문 →</button>' +
      '<button type="button" class="noise-tv-btn" data-action="poll-reset-ask">↺ 결과 초기화</button>' +
    '</div>';
  }
  function pollStageHTML(mode) {
    var clsId = state.classId, item = pollActive(clsId);
    if (!item) return '';
    var isTv = mode === 'tv';
    var opts = pollOpts(item), counts = item.counts, total = pollTotal(item);
    var n = opts.length;
    var body = opts.map(function (o, idx) {
      var cnt = counts[idx] || 0, pct = total ? Math.round(cnt / total * 100) : 0;
      var labelCls = item.type === 'ox' ? 'pv-label poll-oxlabel' : ('pv-label poll-chlabel' + (String(o.label).length > 8 ? ' long' : ''));
      return '<div class="poll-opt' + (item.type === 'ox' ? ' poll-opt-ox' : ' poll-opt-choice') + '" data-pidx="' + idx + '" style="--pc:' + o.color + ';--ps:' + o.soft + ';--pe:' + o.edge + '">' +
        '<button type="button" class="poll-tap" data-action="poll-inc" data-idx="' + idx + '" aria-label="' + esc(o.label + ' 한 표 더하기') + '">' +
          '<span class="' + labelCls + '">' + esc(o.label) + '</span>' +
          (o.sub ? '<span class="pv-sub">' + esc(o.sub) + '</span>' : '') +
          '<span class="pv-count tnum">' + cnt + '<small>표</small></span>' +
          '<span class="po-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' +
          '<span class="pv-pct tnum">' + pct + '%</span>' +
        '</button>' +
        '<button type="button" class="poll-undo" data-action="poll-dec" data-idx="' + idx + '" aria-label="' + esc(o.label + ' 한 표 되돌리기') + '"' + (cnt ? '' : ' disabled') + '>−1</button>' +
      '</div>';
    }).join('');
    return '<div class="poll-stage poll-' + item.type + ' cols-' + n + (isTv ? ' tv-poll-stage' : '') + '" data-poll-stage data-poll-type="' + item.type + '">' +
      '<div class="ps-top"><div class="ps-question">' + esc(item.question) + '</div><div class="ps-total-chip"><b class="tnum">' + total + '</b>명 참여</div></div>' +
      '<div class="poll-body cols-' + n + '">' + body + '</div>' +
      (isTv ? pollBarHTML() : '') +
    '</div>';
  }
  function pollToolHTML() {
    var clsId = state.classId, P = pollState(clsId), list = studentsOfClass(clsId);
    if (POLL_DRAFT.choices.length < POLL_MIN_CHOICES) POLL_DRAFT.choices = ['', ''];
    var chips = P.items.map(function (x) {
      var on = x.id === P.activeId;
      var t = x.question.length > 16 ? x.question.slice(0, 16) + '…' : x.question;
      return '<button type="button" class="poll-chip' + (on ? ' on' : '') + '" data-action="poll-switch" data-id="' + esc(x.id) + '" aria-pressed="' + on + '">' + (x.type === 'ox' ? '⭕' : '📋') + ' ' + esc(t) + '</button>';
    }).join('');
    var types = [['ox', 'O / X'], ['choice', '2~4개 선택지']].map(function (t) {
      var on = POLL_DRAFT.type === t[0];
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-action="poll-type" data-type="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var choiceBox = '';
    if (POLL_DRAFT.type === 'choice') {
      var rows = POLL_DRAFT.choices.map(function (c, i) {
        return '<div class="poll-choice-row">' +
          '<span class="pcr-num tnum" aria-hidden="true">' + (i + 1) + '</span>' +
          '<input class="poll-choice-in" type="text" maxlength="20" data-poll-choice="' + i + '" placeholder="선택지 ' + (i + 1) + ' (예: 김치찌개)" aria-label="선택지 ' + (i + 1) + '" value="' + esc(c) + '" autocomplete="off">' +
          '<button type="button" class="poll-choice-del" data-action="poll-choice-del" data-i="' + i + '" aria-label="선택지 ' + (i + 1) + ' 지우기"' + (POLL_DRAFT.choices.length <= POLL_MIN_CHOICES ? ' disabled' : '') + '>✕</button>' +
        '</div>';
      }).join('');
      choiceBox = '<div class="poll-choice-list">' + rows +
        '<button type="button" class="poll-choice-add" data-action="poll-choice-add"' + (POLL_DRAFT.choices.length >= POLL_MAX_CHOICES ? ' disabled' : '') + '>＋ 선택지 추가</button></div>';
    }
    return '<section class="card poll-card">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">📊 맞춤 설문·투표</h2>' +
        '<span class="tool-sub">' + list.length + '명 · 질문과 보기를 직접 만들어 열고, 이름 없이 결과만 모아요</span></div><div class="tch-right">' + liveNoteHTML() + qrLiveBtnHTML('poll') + '</div></div>' +
      '<div class="poll-saved"><span class="poll-saved-label">저장된 설문</span><div class="poll-chips">' + chips + '</div></div>' +
      '<div class="poll-compose">' +
        '<div class="poll-compose-h"><b>새 설문 만들기</b><span>질문과 보기를 정해 바로 열어요</span></div>' +
        '<div class="poll-q-row"><input id="pollQInput" class="poll-q-in" type="text" maxlength="60" placeholder="질문을 한 줄로 적어요 (예: 지구는 둥글까요?)" aria-label="설문 질문" value="' + esc(POLL_DRAFT.question) + '" autocomplete="off"></div>' +
        '<div class="poll-type-row"><span class="psr-label">보기 유형</span><div class="poll-vtype" role="radiogroup" aria-label="보기 유형">' + types + '</div></div>' +
        choiceBox +
        '<button type="button" class="btn primary poll-open-btn" data-action="poll-open-new">바로 설문 열기</button>' +
      '</div>' +
      pollStageHTML('page') +
      '<div class="poll-foot">' +
        '<button type="button" class="big-go poll-go" data-action="poll-tv-open">📺 전자칠판으로 크게 보기</button>' +
        '<button type="button" class="mini2 poll-reset-btn" data-action="poll-reset-ask">↺ 결과 초기화</button>' +
      '</div>' +
    '</section>';
  }
  /* ---------- ③ 🙌 다 했어요! 라이브 현황판 ---------- */
  var DONE = {};
  var DONE_SUGGEST = [
    { id: 'read', icon: '📖', label: '조용히 책 읽기' },
    { id: 'map', icon: '🗺', label: '배움지도 복습' },
    { id: 'math', icon: '🎮', label: '수학 게임 1판' }
  ];
  function doneState(clsId) {
    if (!DONE[clsId]) DONE[clsId] = { task: '', done: {}, order: [], showNames: false, celebrated: false, after: '' };
    return DONE[clsId];
  }
  function doneCountOf(clsId) {
    var D = doneState(clsId), list = studentsOfClass(clsId), n = 0;
    for (var i = 0; i < list.length; i++) if (D.done[list[i].id]) n++;
    return n;
  }
  function doneStageHTML(mode) {
    var clsId = state.classId, D = doneState(clsId), list = studentsOfClass(clsId);
    var isTv = mode === 'tv';
    var total = list.length, doneN = 0, i;
    for (i = 0; i < list.length; i++) if (D.done[list[i].id]) doneN++;
    var pct = total ? Math.round(doneN / total * 100) : 0;
    var allDone = total > 0 && doneN === total;
    var tiles = list.map(function (s, idx) {
      var isDone = !!D.done[s.id];
      return '<button type="button" class="done-tile' + (isDone ? ' done' : '') + '" data-action="done-toggle" data-sid="' + s.id + '" aria-pressed="' + isDone + '" aria-label="' + esc(s.num + '번 ' + s.name + (isDone ? ' 다 했어요 취소' : ' 다 했어요')) + '" style="--i:' + idx + '">' +
        '<span class="dt-num tnum">' + pad2(s.num) + '</span>' +
        avatarHTML(s, 'dt-av') +
        (D.showNames ? '<span class="dt-name">' + esc(s.name) + '</span>' : '') +
        '<span class="dt-badge" aria-hidden="true">🙌</span>' +
        '<span class="dt-done-tag" aria-hidden="true">다 했어요!</span>' +
      '</button>';
    }).join('');
    var firstAvs = D.order.slice(0, 4).map(function (sid) { var s = STUD_BY_ID[sid]; return s ? avatarHTML(s, 'dc-av') : ''; }).join('');
    var cheer = doneN ? '<div class="done-cheer">' +
      (firstAvs ? '<span class="dc-avs" aria-hidden="true">' + firstAvs + '</span>' : '') +
      '<span class="dc-txt">먼저 끝낸 친구 <b class="tnum">' + D.order.length + '</b>명 · 멋져요!</span></div>' : '';
    var win = '';
    if (allDone) {
      var cheerAvs = [0, 1, 2, 3].map(function (k) { return list[k] ? avatarHTML(list[k], 'dw-av') : ''; }).join('');
      var chips = DONE_SUGGEST.map(function (c) {
        var on = D.after === c.id;
        return '<button type="button" class="done-after-chip' + (on ? ' on' : '') + '" data-action="done-after" data-val="' + c.id + '" aria-pressed="' + on + '">' + c.icon + ' ' + c.label + '</button>';
      }).join('');
      var picked = '';
      for (i = 0; i < DONE_SUGGEST.length; i++) if (DONE_SUGGEST[i].id === D.after) picked = DONE_SUGGEST[i];
      win = '<div class="done-win">' +
        '<div class="dw-avs" aria-hidden="true">' + cheerAvs + '</div>' +
        '<div class="dw-txt"><b>모두 완료! 다들 최고야! 🎉</b><span>' + total + '명 모두 해냈어요 · 스스로 해낸 힘이 멋져요</span></div>' +
        '<div class="dw-after"><span class="dw-after-label">끝난 뒤에는</span>' + chips +
          (picked ? '<span class="dw-after-pick">지금은 ' + picked.icon + ' ' + esc(picked.label) + '!</span>' : '') + '</div>' +
      '</div>';
    }
    var colsStyle = '';
    if (isTv) {
      var tcols = Math.min(11, Math.max(4, Math.ceil(total / 2)));
      colsStyle = ' style="grid-template-columns:repeat(' + tcols + ',minmax(0,1fr))"';
    }
    return '<div class="done-stage' + (isTv ? ' tv-done-stage' : '') + (allDone ? ' all-done' : '') + '" data-done-stage>' +
      '<div class="done-head">' +
        '<div class="done-task"><span class="dt-kicker">오늘의 과제</span><b class="dt-title">📋 ' + esc(D.task || '오늘의 할 일') + '</b></div>' +
        '<div class="done-count"><b class="tnum">' + doneN + '</b><span>/ ' + total + '명</span></div>' +
      '</div>' +
      '<div class="done-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="다 했어요 진행률"><i style="width:' + pct + '%"></i></div>' +
      cheer +
      '<div class="done-grid"' + colsStyle + '>' + tiles + '</div>' +
      win +
    '</div>';
  }
  function doneToolHTML() {
    var clsId = state.classId, D = doneState(clsId), list = studentsOfClass(clsId);
    return '<section class="card done-card">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">🙌 다 했어요! 라이브 현황판</h2>' +
        '<span class="tool-sub">' + list.length + '명 · 다 끝낸 친구가 누르면 함께 세어 줘요</span></div>' +
        '<button type="button" class="tool-chip done-name-toggle' + (D.showNames ? ' on' : '') + '" data-action="done-names" aria-pressed="' + D.showNames + '">👀 아바타 이름 보기</button></div>' +
      '<div class="done-task-row">' +
        '<input id="doneTaskInput" class="done-task-in" type="text" maxlength="40" placeholder="예: 수학 익힘책 12쪽" aria-label="오늘의 과제" value="' + esc(D.task) + '" autocomplete="off">' +
        '<button type="button" class="btn primary done-task-btn" data-action="done-task-apply">과제 바꾸기</button>' +
      '</div>' +
      '<p class="done-mode-note">👆 지금은 선생님 화면·터치 TV에서 직접 탭해요 · 패드에서 누르면 저절로 체크되는 건 실시간 연동 준비 중이에요</p>' +
      doneStageHTML('page') +
      '<div class="done-actions">' +
        '<button type="button" class="big-go done-go" data-action="done-tv-open">📺 전자칠판으로 크게 보기</button>' +
        '<button type="button" class="mini2 done-reset-btn" data-action="done-reset-ask">↺ 다음 활동으로 초기화</button>' +
      '</div>' +
    '</section>';
  }
  function doneToggle(sid) {
    var clsId = state.classId, D = doneState(clsId);
    var s = STUD_BY_ID[sid];
    if (!s || s.classId !== clsId) return;
    var list = studentsOfClass(clsId);
    if (D.done[sid]) {
      delete D.done[sid];
      D.order = D.order.filter(function (x) { return x !== sid; });
      D.celebrated = false;
      SFX.uncheck();
      state.tools._doneTile = { sid: sid, cls: clsId, on: false };
      render();
      return;
    }
    D.done[sid] = true;
    if (D.order.indexOf(sid) < 0) D.order.push(sid);
    SFX.check();
    var allDone = list.length > 0 && list.every(function (x) { return !!D.done[x.id]; });
    state.tools._doneTile = { sid: sid, cls: clsId, on: true };
    if (allDone && !D.celebrated) {
      D.celebrated = true;
      state.tools._doneAll = clsId;
      render();
      setTimeout(function () { SFX.fanfare(); }, 180);
      return;
    }
    render();
  }
  function doneToggleNames() {
    var D = doneState(state.classId);
    D.showNames = !D.showNames;
    render(); SFX.tick();
    toast(D.showNames ? '아바타 이름을 보여 줘요' : '아바타 이름을 숨겼어요 · 번호만 보여요');
  }
  function doneApplyTask() {
    var inp = document.getElementById('doneTaskInput');
    var txt = ((inp && inp.value) || '').slice(0, 40).trim();
    if (!txt) { toast('과제를 한 줄 적어 주세요'); if (inp) { try { inp.focus(); } catch (e) {} } return; }
    var D = doneState(state.classId);
    D.task = txt;
    render(); SFX.tick();
    toast('오늘의 과제를 바꿨어요');
  }
  function doneResetAsk() {
    askConfirm({
      key: 'done-reset', okLabel: '다음 활동 시작',
      title: '다음 활동으로 넘어갈까요?',
      lines: ['완료 표시를 모두 지우고 새로 시작해요.', '과제는 그대로 두고 바꿔서 쓸 수 있어요.']
    });
  }
  function doDoneReset() {
    var D = doneState(state.classId);
    D.done = {}; D.order = []; D.celebrated = false; D.after = '';
    render(); SFX.pop();
    toast('다음 활동을 시작할 준비를 했어요');
  }
  function donePickAfter(val) {
    var D = doneState(state.classId), pick = null, i;
    for (i = 0; i < DONE_SUGGEST.length; i++) if (DONE_SUGGEST[i].id === val) pick = DONE_SUGGEST[i];
    if (!pick) return;
    D.after = (D.after === val) ? '' : val;
    render(); SFX.tick();
    toast(D.after ? ('이제 ' + pick.icon + ' ' + pick.label + ' 할 시간이에요') : '추천 활동을 풀었어요');
  }

  /* =====================================================================
     ③-B 교수·학습 도구 › 학생 참여 3종 (2027-01-02)
       ① 📌 우리 반 보드 (패들렛형 · live kind 'board')
       ② 💬 질문·의견함 (슬라이도형 · live kind 'qna')
       ③ ☁️ 워드클라우드 (멘티미터형 · live kind 'wordcloud')
     · 기존 분류(수업 도구 / 학생 참여 / 전자칠판) 중 '학생 참여' 세그먼트 안 3탭
     · 알파 PR #61(live_activities·live_responses) 전이라 '이 기기 체험·즉시 모드'로 완결
       (teacher_server.js YsysTeacherServer.live 어댑터 — 머지되면 그 한 곳만 연결)
     ===================================================================== */
  var TOOL_LIVE_NOTE = '이 기기 체험·즉시 모드 · 실시간 연동 준비 중';
  var PART_SUBS = [
    { id: 'board', label: '우리 반 보드', icon: 'board' },
    { id: 'qna', label: '질문·의견함', icon: 'slido' },
    { id: 'cloud', label: '워드클라우드', icon: 'cloud' },
    { id: 'poll', label: '설문·투표', icon: 'poll' }
  ];
  function liveKind(tool) {
    var S = srv();
    if (S && S.live && typeof S.live.kindOf === 'function') return S.live.kindOf(tool);
    return ({ board: 'board', qna: 'qna', cloud: 'wordcloud', poll: 'poll' })[tool] || null;
  }
  function liveNoteHTML() { return '<span class="tool-live-note">' + TOOL_LIVE_NOTE + '</span>'; }
  function liveTryPublish(tool, payload) {
    var S = srv();
    if (!S || !S.live || typeof S.live.publish !== 'function') return;
    try { var p = S.live.publish(tool, state.classId, payload); if (p && p.then) p.then(function () {}, function () {}); } catch (e) {}
  }
  function anonAvatarHTML(seed) {
    var i = Math.abs(Number(seed) || 0) % AV_BASES.length;
    return '<span class="av anon" aria-hidden="true"><span class="av-sprite av-' + AV_BASES[i] + '"></span><span class="anon-q">?</span></span>';
  }
  function partSubTabsHTML() {
    var cur = state.tools.part || 'board';
    return '<div class="subtabs part-subtabs" role="tablist" aria-label="학생 참여 도구">' + PART_SUBS.map(function (s) {
      var on = cur === s.id;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="part-sub" data-sub="' + s.id + '">' + ICONS[s.icon] + '<span>' + s.label + '</span></button>';
    }).join('') + '</div>';
  }
  function partViewHTML() {
    var cur = state.tools.part || 'board';
    return partSubTabsHTML() + (cur === 'qna' ? qnaToolHTML() : cur === 'cloud' ? cloudToolHTML() : cur === 'poll' ? pollToolHTML() : boardToolHTML());
  }

  /* =====================================================================
     ① 📌 우리 반 보드 (패들렛형)
     ===================================================================== */
  var BOARD = {};
  var BOARD_DRAFT = { title: '', body: '', color: 'sun', author: '', col: '' };
  /* v2.8 — 보드 화면 전용 상태(열 이름 편집·보관함 펼침) */
  var BOARD_UI = { colEdit: null, archiveOpen: false, archiveTitle: '' };
  var BOARD_DEFAULT_COLS = ['궁금한 점', '알게 된 점', '느낀 점'];
  var BOARD_COLORS = [
    { id: 'sun', name: '노랑' }, { id: 'pink', name: '분홍' }, { id: 'mint', name: '민트' },
    { id: 'sky', name: '하늘' }, { id: 'lav', name: '라벤더' }, { id: 'peach', name: '살구' }
  ];
  var BOARD_DEMO_TEXT = [
    { color: 'sun', title: '우리 동네 한 바퀴 그리기', body: '학교 앞부터 시장까지 그려 봤어요. 버스 정류장도 넣었어요!' },
    { color: 'pink', title: '겨울 방학 계획 카드', body: '도서관에서 책 10권 읽기! 매일 줄넘기 100개씩 하기.' },
    { color: 'mint', title: '분수 모형 사진', body: '똑같이 나눈 조각을 색칠했더니 3/4이 됐어요.' },
    { color: 'sky', title: '좋아하는 책 소개', body: '「마당을 나온 암탉」을 추천해요. 용기 이야기가 멋져요.' },
    { color: 'lav', title: '우리 모둠 이름', body: '모둠 이름은 「별빛 탐험대」로 정했어요. 잘 부탁해요!' }
  ];
  var BOARD_SLOTS = (function () {
    var out = [], xs = [0, 34.8, 69.6], ys = [1.5, 41, 76.5];
    for (var r = 0; r < ys.length; r++) for (var c = 0; c < xs.length; c++) out.push({ x: xs[c], y: ys[r] });
    return out;
  })();
  function boardState(clsId) {
    if (!BOARD[clsId]) {
      var list = studentsOfClass(clsId);
      var pickNums = [5, 12, 18, 2, 8];
      var n = demoSeedsOn() ? Math.min(BOARD_DEMO_TEXT.length, Math.max(2, Math.min(5, list.length + 1))) : 0;
      var cols = BOARD_DEFAULT_COLS.map(function (name, ci) { return { id: 'col' + (ci + 1), name: name }; });
      var cards = [];
      for (var i = 0; i < n; i++) {
        var t = BOARD_DEMO_TEXT[i];
        var st = list.length ? list[pickNums[i] < list.length ? pickNums[i] : (i % list.length)] : null;
        var slot = BOARD_SLOTS[i % BOARD_SLOTS.length];
        cards.push({
          id: clsId + '-b' + (i + 1), title: t.title, body: t.body, color: t.color,
          authorId: st ? st.id : '', likes: [3, 2, 4, 1, 2][i] || 0, liked: false, hidden: false, demo: true,
          col: cols[i % cols.length].id,
          x: Math.round((slot.x + ((i % 3) - 1) * 0.9) * 10) / 10, y: Math.round((slot.y + ((i % 2) ? 0.9 : -0.6)) * 10) / 10,
          z: i + 1, rot: (((i * 37) % 9) - 4) * 0.45
        });
      }
      BOARD[clsId] = {
        topic: '오늘 우리 반 이야기', mode: 'free', seq: n + 1, z: n + 1, cards: cards,
        cols: cols, colSeq: cols.length, activitySeq: 1, activityId: clsId + '-board-1',
        archives: [], archiveSeq: 0
      };
    }
    return BOARD[clsId];
  }
  function boardCardOf(clsId, cid) {
    var cards = boardState(clsId).cards;
    for (var i = 0; i < cards.length; i++) if (cards[i].id === cid) return cards[i];
    return null;
  }
  function boardVisible(clsId) {
    return boardState(clsId).cards.filter(function (c) { return !c.hidden; });
  }
  function boardNextSlot(B) {
    if (!B.cards.length) return { x: BOARD_SLOTS[0].x, y: BOARD_SLOTS[0].y };
    var best = BOARD_SLOTS[0], bestD = -1;
    for (var i = 0; i < BOARD_SLOTS.length; i++) {
      var s = BOARD_SLOTS[i], cx = s.x + 15, cy = s.y + 15, d = 1e9;
      for (var j = 0; j < B.cards.length; j++) {
        var c = B.cards[j];
        var dd = Math.abs((c.x + 15) - cx) + Math.abs((c.y + 15) - cy);
        if (dd < d) d = dd;
      }
      if (d > bestD + 0.5) { bestD = d; best = s; }
    }
    return best;
  }
  function boardAuthorLabel(c) {
    if (c.authorId === 'teacher') return '선생님';
    if (c.authorId) { var s = STUD_BY_ID[c.authorId]; if (s) return s.num + '번 ' + s.name; }
    return '익명';
  }
  function boardAuthorAvatar(c) {
    if (c.authorId === 'teacher') return '<span class="bc-av bc-av-teacher" aria-hidden="true">🍎</span>';
    if (c.authorId && STUD_BY_ID[c.authorId]) return avatarHTML(STUD_BY_ID[c.authorId], 'bc-av');
    return anonAvatarHTML(wcHash(c.id || 'x'));
  }
  function boardCardInner(c, tv, topics) {
    var hidden = !!c.hidden;
    return '<span class="bc-tape" aria-hidden="true"></span>' +
      '<b class="bc-title">' + esc(c.title) + '</b>' +
      '<p class="bc-body">' + esc(c.body) + '</p>' +
      '<span class="bc-foot">' +
        '<span class="bc-who">' + boardAuthorAvatar(c) + '<span class="bc-who-t">' + esc(boardAuthorLabel(c)) + '</span></span>' +
        '<span class="bc-acts">' +
          '<button type="button" class="bc-like' + (c.liked ? ' on' : '') + '" data-action="board-like" data-cid="' + esc(c.id) + '" aria-label="좋아요 ' + c.likes + '개">❤️ <b class="tnum">' + c.likes + '</b></button>' +
          (topics ? '<button type="button" class="bc-mini bc-move" data-action="board-move" data-cid="' + esc(c.id) + '" aria-label="다음 주제 열로 옮기기" title="다음 주제 열로 옮기기">⇄</button>' : '') +
          '<button type="button" class="bc-mini' + (hidden ? ' on' : '') + '" data-action="board-hide" data-cid="' + esc(c.id) + '" aria-label="' + (hidden ? '다시 보이기' : '숨기기') + '" title="' + (hidden ? '다시 보이기' : '숨기기') + '">' + (hidden ? '👁' : '🙈') + '</button>' +
          '<button type="button" class="bc-mini bc-del" data-action="board-del-ask" data-cid="' + esc(c.id) + '" aria-label="지우기" title="지우기">🗑</button>' +
        '</span>' +
      '</span>' +
      (hidden ? '<span class="bc-hidden-tag">숨김 · 전자칠판에는 안 보여요</span>' : '');
  }
  function boardCardHTML(c) {
    var style = ' data-color="' + esc(c.color) + '" style="--rot:' + (c.rot || 0) + 'deg;left:' + c.x + '%;top:' + c.y + '%;z-index:' + (c.z || 1) + '"';
    return '<div class="board-card' + (c.hidden ? ' hidden' : '') + '" data-cid="' + esc(c.id) + '"' + style + ' role="button" tabindex="0" data-action="board-open" aria-label="' + esc(c.title + ' · ' + boardAuthorLabel(c) + ' · 크게 보기') + '">' +
      boardCardInner(c, false) + '</div>';
  }
  function boardTopicsStageHTML(B) {
    var cols = B.cols.length ? B.cols : BOARD_DEFAULT_COLS.map(function (n, i) { return { id: 'col' + (i + 1), name: n }; });
    var cards = B.cards.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    var ed = BOARD_UI.colEdit;
    var colsHTML = cols.map(function (col) {
      var inCol = cards.filter(function (c) { return (c.col || cols[0].id) === col.id; });
      var head = ed === col.id
        ? '<div class="bt-col-edit-row"><input id="boardColEditIn" class="bt-col-edit" type="text" maxlength="14" value="' + esc(col.name) + '" aria-label="주제 열 이름" autocomplete="off"><button type="button" class="bt-col-save" data-action="board-col-save" data-col="' + esc(col.id) + '">저장</button><button type="button" class="bt-col-cancel" data-action="board-col-cancel" aria-label="이름 바꾸기 취소">취소</button></div>'
        : '<div class="bt-col-head"><b class="bt-col-name">' + esc(col.name) + '</b><span class="bt-col-n tnum">' + inCol.length + '장</span>' +
          '<button type="button" class="bt-col-btn" data-action="board-col-rename" data-col="' + esc(col.id) + '" aria-label="' + esc(col.name) + ' 이름 바꾸기" title="이름 바꾸기">✎</button>' +
          '<button type="button" class="bt-col-btn bt-col-del" data-action="board-col-del-ask" data-col="' + esc(col.id) + '" aria-label="' + esc(col.name) + ' 열 지우기" title="열 지우기"' + (cols.length <= 1 ? ' disabled' : '') + '>✕</button></div>';
      var cardsHTML = inCol.length
        ? inCol.map(function (c) {
            return '<div class="board-card bt-card' + (c.hidden ? ' hidden' : '') + '" data-cid="' + esc(c.id) + '" data-color="' + esc(c.color) + '" draggable="true" role="button" tabindex="0" data-action="board-open" aria-label="' + esc(c.title + ' · ' + boardAuthorLabel(c) + ' · 크게 보기') + '">' + boardCardInner(c, false, true) + '</div>';
          }).join('')
        : '<div class="bt-col-empty">아직 카드가 없어요<br>‘' + esc(col.name) + '’ 열을 골라 붙여 보세요</div>';
      return '<section class="bt-col" data-col="' + esc(col.id) + '">' + head + '<div class="bt-col-cards" data-col-drop="' + esc(col.id) + '">' + cardsHTML + '</div></section>';
    }).join('');
    var addCol = '<div class="bt-col bt-col-add"><div class="bt-add-head">＋ 새 주제 열</div>' +
      '<input id="boardNewColIn" class="bt-col-new" type="text" maxlength="14" placeholder="예: 오늘의 질문" aria-label="새 주제 열 이름" autocomplete="off">' +
      '<button type="button" class="btn soft bt-col-addbtn" data-action="board-col-add">열 추가</button></div>';
    return '<div class="board-stage mode-topics" data-board-stage><div class="bt-cols" data-bt-cols>' + colsHTML + addCol + '</div></div>';
  }
  function boardStageHTML() {
    var clsId = state.classId, B = boardState(clsId);
    if (B.mode === 'topics') return boardTopicsStageHTML(B);
    var cards = B.cards.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    return '<div class="board-stage mode-' + B.mode + '" data-board-stage>' +
      '<div class="board-canvas">' +
        (cards.length ? cards.map(boardCardHTML).join('') : '<div class="board-empty">아직 색지가 없어요 · 위에서 첫 카드를 붙여 보세요!</div>') +
      '</div></div>';
  }
  function boardArchiveItemHTML(a) {
    return '<div class="ba-item" data-aid="' + esc(a.id) + '">' +
      '<div class="ba-main"><b class="ba-title">' + esc(a.title) + '</b>' +
        '<span class="ba-meta">카드 <b class="tnum">' + a.count + '</b>장 · 주제 “' + esc(a.topic) + '” · ' + esc(a.savedAt) + '</span></div>' +
      '<div class="ba-acts">' +
        '<button type="button" class="ba-btn primary" data-action="board-archive-load" data-aid="' + esc(a.id) + '">불러오기</button>' +
        '<button type="button" class="ba-btn" data-action="board-archive-copy" data-aid="' + esc(a.id) + '">복제</button>' +
        '<button type="button" class="ba-btn danger" data-action="board-archive-del-ask" data-aid="' + esc(a.id) + '">삭제</button>' +
      '</div></div>';
  }
  function boardArchiveHTML(B) {
    if (!BOARD_UI.archiveOpen) return '';
    var list = B.archives.length
      ? B.archives.map(boardArchiveItemHTML).join('')
      : '<div class="ba-empty">아직 보관한 보드가 없어요 · 지금 보드를 저장해 두면 다음에 그대로 다시 불러올 수 있어요</div>';
    return '<div class="board-archive" data-board-archive>' +
      '<div class="ba-head"><b>🗂 이전 보드 보관함</b><span class="ba-sub">' + esc(curClassName()) + ' · ' + B.archives.length + '개 보관</span></div>' +
      '<div class="ba-save-row"><input id="boardArchiveTitle" class="ba-in" type="text" maxlength="30" placeholder="보관 이름 (비우면 주제 그대로)" aria-label="보관 이름" value="' + esc(BOARD_UI.archiveTitle) + '" autocomplete="off">' +
      '<button type="button" class="btn primary ba-save" data-action="board-archive-save">현재 보드 저장</button></div>' +
      '<div class="ba-list">' + list + '</div></div>';
  }
  function boardToolHTML() {
    var clsId = state.classId, B = boardState(clsId), list = studentsOfClass(clsId);
    var vis = boardVisible(clsId).length, hid = B.cards.length - vis;
    if (BOARD_DRAFT.author && BOARD_DRAFT.author !== 'teacher' && (!STUD_BY_ID[BOARD_DRAFT.author] || STUD_BY_ID[BOARD_DRAFT.author].classId !== clsId)) BOARD_DRAFT.author = '';
    if (!B.cols.some(function (c) { return c.id === BOARD_DRAFT.col; })) BOARD_DRAFT.col = B.cols.length ? B.cols[0].id : '';
    var sw = BOARD_COLORS.map(function (col) {
      var on = BOARD_DRAFT.color === col.id;
      return '<button type="button" class="bc-swatch' + (on ? ' on' : '') + '" data-action="board-color" data-color="' + col.id + '" data-swatch="' + col.id + '" aria-pressed="' + on + '" aria-label="' + col.name + ' 색지"></button>';
    }).join('');
    var aopts = '<option value=""' + (BOARD_DRAFT.author === '' ? ' selected' : '') + '>🙈 익명</option>' +
      list.map(function (s) { return '<option value="' + s.id + '"' + (BOARD_DRAFT.author === s.id ? ' selected' : '') + '>' + s.num + '번 ' + esc(s.name) + '</option>'; }).join('') +
      '<option value="teacher"' + (BOARD_DRAFT.author === 'teacher' ? ' selected' : '') + '>🍎 선생님</option>';
    var colSel = '';
    if (B.mode === 'topics') {
      colSel = '<select class="sel bcmp-col" id="boardColSel" data-board-col aria-label="주제 열">' + B.cols.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (BOARD_DRAFT.col === c.id ? ' selected' : '') + '>🗂 ' + esc(c.name) + '</option>';
      }).join('') + '</select>';
    }
    return '<section class="card board-tool">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">📌 우리 반 보드</h2>' +
        '<span class="tool-sub">' + list.length + '명 · 색지에 한마디씩 붙이며 생각을 나눠요</span></div><div class="tch-right">' + liveNoteHTML() + qrLiveBtnHTML('board') + '</div></div>' +
      '<div class="board-compose">' +
        '<div class="bcmp-row">' +
          '<input id="boardTitle" class="bcmp-in bcmp-title" type="text" maxlength="24" placeholder="제목 (예: 우리 모둠 이름)" aria-label="색지 제목" value="' + esc(BOARD_DRAFT.title) + '" autocomplete="off">' +
          '<input id="boardBody" class="bcmp-in bcmp-body" type="text" maxlength="90" placeholder="내용을 한두 줄로 적어요" aria-label="색지 내용" value="' + esc(BOARD_DRAFT.body) + '" autocomplete="off">' +
        '</div>' +
        '<div class="bcmp-row2">' +
          '<span class="bc-colors" role="group" aria-label="색지 고르기">' + sw + '</span>' +
          colSel +
          '<select class="sel bcmp-author" data-board-author aria-label="작성자 이름">' + aopts + '</select>' +
          '<button type="button" class="btn primary bcmp-add" data-action="board-add">' + ICONS.plus + '<span>붙이기</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="board-bar">' +
        '<div class="seg board-mode" role="tablist" aria-label="보드 정렬">' +
          '<button type="button" role="tab" aria-selected="' + (B.mode === 'free') + '" class="' + (B.mode === 'free' ? 'on' : '') + '" data-action="board-mode" data-mode="free">자유 배치</button>' +
          '<button type="button" role="tab" aria-selected="' + (B.mode === 'grid') + '" class="' + (B.mode === 'grid' ? 'on' : '') + '" data-action="board-mode" data-mode="grid">모아 보기</button>' +
          '<button type="button" role="tab" aria-selected="' + (B.mode === 'topics') + '" class="' + (B.mode === 'topics' ? 'on' : '') + '" data-action="board-mode" data-mode="topics">주제별 열</button>' +
        '</div>' +
        '<div class="board-topic-row">' +
          '<span class="btr-label">주제 한 줄</span>' +
          '<input id="boardTopicIn" class="btr-in" type="text" maxlength="40" aria-label="보드 주제" value="' + esc(B.topic) + '" autocomplete="off">' +
          '<button type="button" class="btn soft btr-btn" data-action="board-topic-apply">바꾸기</button>' +
        '</div>' +
        '<button type="button" class="btn soft board-archive-btn' + (BOARD_UI.archiveOpen ? ' on' : '') + '" data-action="board-archive-toggle" aria-expanded="' + BOARD_UI.archiveOpen + '">🗂 이전 보드 보관함 <b class="tnum">' + B.archives.length + '</b></button>' +
      '</div>' +
      boardArchiveHTML(B) +
      '<div class="board-countline"><span class="bcl-item">카드 <b class="tnum">' + vis + '</b>장</span>' + (hid ? '<span class="bcl-item bcl-hid">🙈 숨긴 카드 <b class="tnum">' + hid + '</b>장 · 나만 보여요</span>' : '') + '<span class="bcl-hint">' + (isMobile() ? '카드를 누르면 크게 보여요' : (B.mode === 'topics' ? '카드를 다른 열로 끌어 옮기고, 누르면 크게 보여요' : '카드를 끌어 옮기고, 누르면 크게 보여요')) + '</span></div>' +
      boardStageHTML() +
      '<div class="board-foot">' +
        '<button type="button" class="big-go board-go" data-action="board-tv-open">📺 전자칠판으로 크게 보기</button>' +
        '<button type="button" class="mini2 board-reset-btn" data-action="board-reset-ask">↺ 새 보드 초기화</button>' +
      '</div>' +
    '</section>';
  }
  function boardAdd() {
    var clsId = state.classId, B = boardState(clsId);
    var title = String(BOARD_DRAFT.title || '').trim().slice(0, 24);
    var body = String(BOARD_DRAFT.body || '').trim().slice(0, 90);
    var tEl = document.getElementById('boardTitle');
    if (!title && tEl) title = String(tEl.value || '').trim().slice(0, 24);
    var bEl = document.getElementById('boardBody');
    if (!body && bEl) body = String(bEl.value || '').trim().slice(0, 90);
    if (!title && !body) { toast('제목이나 내용을 먼저 적어 주세요'); var f = document.getElementById('boardTitle'); if (f) { try { f.focus(); } catch (e) {} } return; }
    if (!title) title = body.slice(0, 16);
    var slot = B.mode === 'free' || B.mode === 'grid' ? boardNextSlot(B) : { x: 0, y: 0 };
    var colId = BOARD_DRAFT.col;
    var csel = document.getElementById('boardColSel');
    if (csel && csel.value) colId = csel.value;
    if (!B.cols.some(function (c) { return c.id === colId; })) colId = B.cols.length ? B.cols[0].id : '';
    var id = clsId + '-b' + (++B.seq);
    B.z = (B.z || 0) + 1;
    B.cards.push({
      id: id, title: title, body: body, color: BOARD_DRAFT.color || 'sun', authorId: BOARD_DRAFT.author || '',
      likes: 0, liked: false, hidden: false, col: colId,
      x: Math.round((slot.x + (Math.random() * 1.6 - 0.8)) * 10) / 10,
      y: Math.round(Math.max(0, Math.min(69, slot.y + (Math.random() * 1.6 - 0.8))) * 10) / 10,
      z: B.z, rot: Math.round((Math.random() * 5 - 2.5) * 10) / 10
    });
    BOARD_DRAFT.title = ''; BOARD_DRAFT.body = '';
    state.tools._boardFocus = 'title';
    state.tools._boardNew = { cls: clsId, id: id };
    render(); SFX.check();
    toast('색지를 붙였어요 · 카드를 누르면 크게 보여요');
    liveTryPublish('board', { action: 'add_card', cardId: id });
  }
  function boardLike(cid) {
    var clsId = state.classId, c = boardCardOf(clsId, cid);
    if (!c) return;
    c.likes = (c.likes || 0) + 1; c.liked = true;
    state.tools._boardLike = { cls: clsId, cid: cid };
    render(); SFX.pop();
  }
  function boardToggleHide(cid) {
    var clsId = state.classId, c = boardCardOf(clsId, cid);
    if (!c) return;
    c.hidden = !c.hidden;
    render(); SFX.tick();
    toast(c.hidden ? '카드를 숨겼어요 · 전자칠판에서는 바로 사라져요' : '카드를 다시 보여 줘요');
  }
  function boardDelAsk(cid) {
    var c = boardCardOf(state.classId, cid);
    if (!c) return;
    askConfirm({
      key: 'board-del', danger: true, okLabel: '지우기', data: { cid: cid },
      title: '이 카드를 지울까요?',
      lines: ['“' + esc(c.title) + '” 카드를 보드에서 지워요.', '지우면 되돌릴 수 없어요.']
    });
  }
  function doBoardDel(cid) {
    var clsId = state.classId, B = boardState(clsId);
    B.cards = B.cards.filter(function (c) { return c.id !== cid; });
    closeBoardZoom();
    render(); SFX.uncheck();
    toast('카드를 지웠어요');
  }
  function boardResetAsk() {
    askConfirm({
      key: 'board-reset', okLabel: '새 보드 시작', data: {},
      title: '새 보드로 초기화할까요?',
      lines: ['보드의 모든 카드를 지우고 빈 보드로 시작해요.', '주제 한 줄은 그대로 두어요.']
    });
  }
  function doBoardReset() {
    var clsId = state.classId, B = boardState(clsId);
    B.cards = [];
    /* v2.8: 새 보드 = 새 활동 — 활동 전용 QR 도 새 보드로 바뀐다 */
    B.activitySeq = (B.activitySeq || 1) + 1;
    B.activityId = clsId + '-board-' + B.activitySeq;
    BOARD_UI.colEdit = null;
    closeBoardZoom();
    render(); SFX.pop();
    toast('새 보드를 준비했어요 · 첫 카드를 붙여 보세요');
  }
  function boardModeSet(mode) {
    var B = boardState(state.classId);
    B.mode = (mode === 'grid' || mode === 'topics') ? mode : 'free';
    BOARD_UI.colEdit = null;
    render(); SFX.tick();
  }
  function boardTopicApply() {
    var inp = document.getElementById('boardTopicIn');
    var txt = ((inp && inp.value) || '').slice(0, 40).trim();
    if (!txt) { toast('주제를 한 줄 적어 주세요'); if (inp) { try { inp.focus(); } catch (e) {} } return; }
    boardState(state.classId).topic = txt;
    render(); SFX.tick();
    toast('보드 주제를 바꿨어요');
  }

  /* ---------- v2.8 주제별 열(토픽) — 열 추가·이름 바꾸기·지우기·카드 옮기기 ---------- */
  function boardColAdd() {
    var B = boardState(state.classId);
    var el = document.getElementById('boardNewColIn');
    var name = String((el && el.value) || '').trim().slice(0, 14);
    if (!name) { toast('새 주제 열 이름을 적어 주세요'); if (el) { try { el.focus(); } catch (e) {} } return; }
    if (B.cols.some(function (c) { return c.name === name; })) { toast('같은 이름의 열이 이미 있어요'); return; }
    B.cols.push({ id: 'col' + (++B.colSeq), name: name });
    render(); SFX.check();
    toast('‘' + name + '’ 열을 추가했어요');
  }
  function boardColRename(colId) {
    var B = boardState(state.classId);
    if (!B.cols.some(function (c) { return c.id === colId; })) return;
    BOARD_UI.colEdit = colId;
    state.tools._colEditFocus = true;
    render();
  }
  function boardColSave() {
    var B = boardState(state.classId), colId = BOARD_UI.colEdit;
    if (!colId) return;
    var el = document.getElementById('boardColEditIn');
    var name = String((el && el.value) || '').trim().slice(0, 14);
    if (!name) { toast('열 이름을 한 줄 적어 주세요'); if (el) { try { el.focus(); } catch (e) {} } return; }
    if (B.cols.some(function (c) { return c.id !== colId && c.name === name; })) { toast('같은 이름의 열이 이미 있어요'); return; }
    var col = B.cols.filter(function (c) { return c.id === colId; })[0];
    if (col) col.name = name;
    BOARD_UI.colEdit = null;
    render(); SFX.tick();
    toast('열 이름을 바꿨어요');
  }
  function boardColCancel() { BOARD_UI.colEdit = null; render(); }
  function boardColDelAsk(colId) {
    var B = boardState(state.classId);
    var col = B.cols.filter(function (c) { return c.id === colId; })[0];
    if (!col) return;
    if (B.cols.length <= 1) { toast('주제 열은 하나 이상 있어야 해요'); return; }
    var n = B.cards.filter(function (c) { return (c.col || B.cols[0].id) === colId; }).length;
    askConfirm({
      key: 'board-col-del', okLabel: '열 지우기', data: { colId: colId },
      title: '「' + esc(col.name) + '」 열을 지울까요?',
      lines: [n ? ('이 열의 카드 ' + n + '장은 첫 번째 열로 옮겨져요.') : '이 열에는 카드가 없어요.', '카드 내용은 지워지지 않아요.']
    });
  }
  function doBoardColDel(colId) {
    var B = boardState(state.classId);
    if (B.cols.length <= 1) return;
    var rest = B.cols.filter(function (c) { return c.id !== colId; });
    var target = rest[0].id;
    B.cards.forEach(function (c) { if ((c.col || B.cols[0].id) === colId) c.col = target; });
    B.cols = rest;
    BOARD_UI.colEdit = null;
    render(); SFX.uncheck();
    toast('주제 열을 지웠어요');
  }
  function boardMoveTo(cid, colId) {
    var B = boardState(state.classId);
    if (!B.cols.some(function (c) { return c.id === colId; })) return;
    var c = boardCardOf(state.classId, cid);
    if (!c) return;
    if ((c.col || B.cols[0].id) === colId) { render(); return; }
    c.col = colId;
    var col = B.cols.filter(function (x) { return x.id === colId; })[0];
    render(); SFX.tick();
    toast('「' + col.name + '」 열로 옮겼어요');
  }
  function boardMoveNext(cid) {
    var B = boardState(state.classId);
    var c = boardCardOf(state.classId, cid);
    if (!c || !B.cols.length) return;
    var cur = c.col || B.cols[0].id, idx = 0;
    B.cols.forEach(function (x, i) { if (x.id === cur) idx = i; });
    var next = B.cols[(idx + 1) % B.cols.length];
    boardMoveTo(cid, next.id);
  }

  /* ---------- v2.8 이전 보드 보관함(학급별 격리) ---------- */
  function boardNowLabel() {
    var d = new Date();
    var hh = d.getHours(), mm = d.getMinutes();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function boardArchiveSave() {
    var clsId = state.classId, B = boardState(clsId);
    var inp = document.getElementById('boardArchiveTitle');
    var typed = String((inp && inp.value) || BOARD_UI.archiveTitle || '').trim().slice(0, 30);
    var title = typed || (B.topic || '우리 반 보드');
    B.archiveSeq = (B.archiveSeq || 0) + 1;
    B.archives.unshift({
      id: clsId + '-ar' + B.archiveSeq, title: title, savedAt: boardNowLabel(), topic: B.topic, mode: B.mode,
      count: B.cards.length, cols: clone(B.cols), cards: clone(B.cards)
    });
    BOARD_UI.archiveTitle = '';
    render(); SFX.check();
    toast('‘' + title + '’ 보드를 보관함에 저장했어요');
  }
  function boardArchiveFind(aid) {
    var B = boardState(state.classId);
    for (var i = 0; i < B.archives.length; i++) if (B.archives[i].id === aid) return B.archives[i];
    return null;
  }
  function boardArchiveLoadAsk(aid) {
    var B = boardState(state.classId), a = boardArchiveFind(aid);
    if (!a) return;
    if (!B.cards.length) { doBoardArchiveLoad(aid); return; }
    askConfirm({
      key: 'board-archive-load', okLabel: '불러오기', data: { aid: aid },
      title: '보관한 보드를 불러올까요?',
      lines: ['지금 보드의 카드 ' + B.cards.length + '장은 저장되지 않은 채 바뀌어요.', '‘' + esc(a.title) + '’ 보드를 지금 보드로 불러와요.']
    });
  }
  function doBoardArchiveLoad(aid) {
    var clsId = state.classId, B = boardState(clsId), a = boardArchiveFind(aid);
    if (!a) return;
    B.cards = clone(a.cards || []);
    B.cols = (a.cols && a.cols.length) ? clone(a.cols) : BOARD_DEFAULT_COLS.map(function (n, i) { return { id: 'col' + (i + 1), name: n }; });
    B.topic = a.topic || B.topic;
    B.mode = (a.mode === 'grid' || a.mode === 'topics' || a.mode === 'free') ? a.mode : B.mode;
    var maxSeq = 0, maxZ = 0, maxCol = 0;
    B.cards.forEach(function (c) {
      var m = String(c.id || '').match(/-b(\d+)$/);
      if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
      maxZ = Math.max(maxZ, c.z || 0);
      if (!B.cols.some(function (x) { return x.id === c.col; })) c.col = B.cols[0].id;
    });
    B.cols.forEach(function (c) { var m = String(c.id).match(/^col(\d+)$/); if (m) maxCol = Math.max(maxCol, Number(m[1])); });
    B.seq = Math.max(B.seq, maxSeq);
    B.z = Math.max(B.z, maxZ) + 1;
    B.colSeq = Math.max(B.colSeq, maxCol);
    B.activitySeq = (B.activitySeq || 1) + 1;
    B.activityId = clsId + '-board-' + B.activitySeq;
    BOARD_UI.colEdit = null;
    closeBoardZoom();
    render(); SFX.check();
    toast('‘' + a.title + '’ 보드를 불러왔어요');
  }
  function boardArchiveCopy(aid) {
    var clsId = state.classId, B = boardState(clsId), a = boardArchiveFind(aid);
    if (!a) return;
    B.archiveSeq = (B.archiveSeq || 0) + 1;
    var cp = clone(a);
    cp.id = clsId + '-ar' + B.archiveSeq;
    cp.title = (a.title + ' (사본)').slice(0, 34);
    cp.savedAt = boardNowLabel();
    B.archives.unshift(cp);
    render(); SFX.pop();
    toast('보관함에 사본을 하나 더 넣었어요');
  }
  function boardArchiveDelAsk(aid) {
    var a = boardArchiveFind(aid);
    if (!a) return;
    askConfirm({
      key: 'board-archive-del', danger: true, okLabel: '삭제', data: { aid: aid },
      title: '보관한 보드를 삭제할까요?',
      lines: ['‘' + esc(a.title) + '’ 보드를 보관함에서 지워요.', '지우면 되돌릴 수 없어요.']
    });
  }
  function doBoardArchiveDel(aid) {
    var B = boardState(state.classId);
    B.archives = B.archives.filter(function (a) { return a.id !== aid; });
    render(); SFX.uncheck();
    toast('보관한 보드를 삭제했어요');
  }
  function boardAttachDrag() {
    if (!(state.tab === 'tools' && state.tools.seg === 'part' && (state.tools.part || 'board') === 'board')) return;
    var B = boardState(state.classId);
    if (B.mode === 'topics') { boardAttachTopicsDnd(); return; }
    if (B.mode !== 'free') return;
    var cv = document.querySelector('#view .board-canvas');
    if (!cv) return;
    $$('.board-card', cv).forEach(function (el) {
      el.addEventListener('pointerdown', function (ev) {
        if (ev.target.closest && ev.target.closest('button')) return;
        if (window.matchMedia('(max-width: 1180px)').matches) return;
        var cid = el.getAttribute('data-cid');
        var card = boardCardOf(state.classId, cid);
        if (!card) return;
        var cr = cv.getBoundingClientRect(), sr = el.getBoundingClientRect();
        var offX = ev.clientX - sr.left, offY = ev.clientY - sr.top;
        var moved = false, sx = ev.clientX, sy = ev.clientY, nx = card.x, ny = card.y;
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
        function mv(e2) {
          var dx = e2.clientX - sx, dy = e2.clientY - sy;
          if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
          if (!moved) {
            moved = true; el.classList.add('dragging');
            B.z = (B.z || 0) + 1; card.z = B.z; el.style.zIndex = card.z;
          }
          var wPct = sr.width / cr.width * 100, hPct = sr.height / cr.height * 100;
          nx = Math.max(0, Math.min(100 - wPct, (e2.clientX - cr.left - offX) / cr.width * 100));
          ny = Math.max(0, Math.min(100 - hPct, (e2.clientY - cr.top - offY) / cr.height * 100));
          el.style.left = nx.toFixed(1) + '%'; el.style.top = ny.toFixed(1) + '%';
        }
        function up() {
          try { el.releasePointerCapture(ev.pointerId); } catch (e) {}
          el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          if (!moved) return;
          el.classList.remove('dragging');
          card.x = Math.round(nx * 10) / 10; card.y = Math.round(ny * 10) / 10;
          state.tools._boardDragJust = true;
          setTimeout(function () { state.tools._boardDragJust = false; }, 450);
          SFX.tick();
        }
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    });
  }
  /* v2.8 주제별 열 — 카드를 다른 열로 끌어 옮기기(데스크톱 DnD) */
  function boardAttachTopicsDnd() {
    var host = document.querySelector('#view .bt-cols');
    if (!host) return;
    var dragCid = null;
    $$('.bt-card', host).forEach(function (el) {
      el.addEventListener('dragstart', function (ev) {
        dragCid = el.getAttribute('data-cid');
        try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', dragCid); } catch (e) {}
        el.classList.add('dragging');
      });
      el.addEventListener('dragend', function () { el.classList.remove('dragging'); dragCid = null; });
    });
    $$('.bt-col[data-col]', host).forEach(function (colEl) {
      var colId = colEl.getAttribute('data-col');
      if (!colId) return;
      var zone = colEl.querySelector('.bt-col-cards') || colEl;
      zone.addEventListener('dragover', function (ev) { ev.preventDefault(); try { ev.dataTransfer.dropEffect = 'move'; } catch (e) {} colEl.classList.add('drop-on'); });
      zone.addEventListener('dragleave', function (ev) { if (!colEl.contains(ev.relatedTarget)) colEl.classList.remove('drop-on'); });
      zone.addEventListener('drop', function (ev) {
        ev.preventDefault(); colEl.classList.remove('drop-on');
        var cid = dragCid;
        if (!cid) { try { cid = ev.dataTransfer.getData('text/plain'); } catch (e) { cid = ''; } }
        if (cid && colId) boardMoveTo(cid, colId);
      });
    });
  }
  /* 카드 크게 보기 — 네이티브 <dialog> (전자칠판·교사 화면 공용) */
  var BOARD_ZOOM = null;
  function boardZoomEl() {
    if (BOARD_ZOOM && BOARD_ZOOM.parentNode) return BOARD_ZOOM;
    var dlg = document.createElement('dialog');
    dlg.className = 'board-zoom-dlg';
    dlg.setAttribute('aria-label', '카드 크게 보기');
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) closeBoardZoom(); });
    document.body.appendChild(dlg);
    BOARD_ZOOM = dlg;
    return dlg;
  }
  function closeBoardZoom() {
    if (BOARD_ZOOM && BOARD_ZOOM.open) { try { BOARD_ZOOM.close(); } catch (e) {} }
  }
  function openBoardZoom(cid) {
    var c = boardCardOf(state.classId, cid);
    if (!c) return;
    var dlg = boardZoomEl();
    dlg.classList.toggle('on-tv', !!state.tools.tvOpen);
    dlg.setAttribute('data-color', c.color || 'sun');
    dlg.setAttribute('data-hidden', c.hidden ? '1' : '0');
    dlg.innerHTML = '<div class="bz-card" data-color="' + esc(c.color || 'sun') + '">' +
      '<span class="bc-tape" aria-hidden="true"></span>' +
      '<b class="bz-title">' + esc(c.title) + '</b>' +
      '<p class="bz-body">' + esc(c.body || '') + '</p>' +
      '<div class="bz-foot">' + boardAuthorAvatar(c) + '<span class="bz-who">' + esc(boardAuthorLabel(c)) + '</span>' +
      '<span class="bz-like">❤️ ' + (c.likes || 0) + '</span></div>' +
      '</div>' +
      '<button type="button" class="bz-close" aria-label="닫기">✕</button>';
    dlg.querySelector('.bz-close').addEventListener('click', function () { closeBoardZoom(); });
    try { if (!dlg.open) dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
  }
  function tvBoardSceneHTML() {
    var clsId = state.classId, B = boardState(clsId);
    if (B.mode === 'topics') return tvBoardTopicsHTML(clsId, B);
    var cards = boardVisible(clsId).slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
    var n = cards.length;
    var cols = n <= 2 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : 4;
    var list = cards.slice(0, 9).map(function (c) {
      return '<div class="tv-bcard" role="button" tabindex="0" data-action="board-open" data-cid="' + esc(c.id) + '" data-color="' + esc(c.color) + '" style="--rot:' + (c.rot || 0) + 'deg">' +
        '<span class="tvb-tape" aria-hidden="true"></span>' +
        '<b class="tvb-title">' + esc(c.title) + '</b>' +
        '<span class="tvb-body">' + esc(c.body || '') + '</span>' +
        '<span class="tvb-foot">' + boardAuthorAvatar(c) + '<span class="tvb-who">' + esc(boardAuthorLabel(c)) + '</span><span class="tvb-like">❤️ ' + (c.likes || 0) + '</span></span>' +
        '</div>';
    }).join('');
    var more = n > 9 ? '<span class="tvb-more">카드가 더 있어요 · 선생님 화면에서 모아 보기로 모두 볼 수 있어요</span>' : '';
    return '<div class="tv-center tv-board-center"><div class="tv-board-stage" data-board-stage>' +
      '<div class="tbs-head"><span class="tbs-kicker">우리 반 보드</span><b class="tbs-topic">📌 ' + esc(B.topic || '오늘 우리 반 이야기') + '</b>' +
      '<span class="tbs-count">카드 <b class="tnum">' + n + '</b>장 · 누르면 크게 보여요</span></div>' +
      (n ? '<div class="tbs-grid" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr))">' + list + '</div>' : '<div class="tbs-empty">아직 색지가 없어요 · 선생님 화면에서 첫 카드를 붙여 보세요</div>') + more +
      '</div></div>';
  }
  function tvBoardTopicsHTML(clsId, B) {
    var cols = B.cols.length ? B.cols : BOARD_DEFAULT_COLS.map(function (n, i) { return { id: 'col' + (i + 1), name: n }; });
    var vis = boardVisible(clsId);
    var colsHTML = cols.map(function (col) {
      var inCol = vis.filter(function (c) { return (c.col || cols[0].id) === col.id; }).slice(0, 4);
      return '<div class="tvbt-col" data-col="' + esc(col.id) + '">' +
        '<div class="tvbt-col-head"><b>' + esc(col.name) + '</b><span>' + inCol.length + '장</span></div>' +
        (inCol.length ? inCol.map(function (c) {
          return '<div class="tv-bcard tvbt-card" role="button" tabindex="0" data-action="board-open" data-cid="' + esc(c.id) + '" data-color="' + esc(c.color) + '">' +
            '<b class="tvb-title">' + esc(c.title) + '</b><span class="tvb-body">' + esc(c.body || '') + '</span>' +
            '<span class="tvb-foot">' + boardAuthorAvatar(c) + '<span class="tvb-who">' + esc(boardAuthorLabel(c)) + '</span><span class="tvb-like">❤️ ' + (c.likes || 0) + '</span></span></div>';
        }).join('') : '<div class="tvbt-empty">아직 카드가 없어요</div>') + '</div>';
    }).join('');
    return '<div class="tv-center tv-board-center"><div class="tv-board-stage" data-board-stage>' +
      '<div class="tbs-head"><span class="tbs-kicker">우리 반 보드</span><b class="tbs-topic">📌 ' + esc(B.topic || '오늘 우리 반 이야기') + '</b>' +
      '<span class="tbs-count">카드 <b class="tnum">' + vis.length + '</b>장 · 주제별 열</span></div>' +
      '<div class="tvbt-cols">' + colsHTML + '</div>' +
      '</div></div>';
  }

  /* =====================================================================
     ② 💬 질문·의견함 (슬라이도형)
     ===================================================================== */
  var QNA = {};
  var QNA_DRAFT = { text: '', author: '' };
  var QNA_DEMO = [
    '지구 온난화는 왜 빨리 심해질까요?',
    '분수를 소수로 바꾸는 방법이 더 쉬운 게 있을까요?',
    '모둠 발표에서 긴장을 덜 하는 비법이 있나요?',
    '우리 반 규칙에 하나 더 넣는다면 어떤 게 좋을까요?'
  ];
  function qnaState(clsId) {
    if (!QNA[clsId]) {
      var list = studentsOfClass(clsId);
      var items = [], likes = [4, 2, 3, 1], ans = [true, false, false, false];
      for (var i = 0; i < (demoSeedsOn() ? QNA_DEMO.length : 0); i++) {
        var st = list.length ? list[(i * 5 + 2) % list.length] : null;
        items.push({ id: clsId + '-q' + (i + 1), text: QNA_DEMO[i], authorId: st ? st.id : '', likes: likes[i], liked: false, answered: ans[i], hidden: false, at: 100 + i, demo: true });
      }
      QNA[clsId] = { sort: 'pop', showAuthors: false, seq: items.length + 1, items: items, focus: null, activityId: clsId + '-qna-1' };
    }
    return QNA[clsId];
  }
  function qnaSorted(clsId) {
    var Q = qnaState(clsId), arr = Q.items.slice();
    if (Q.sort === 'new') arr.sort(function (a, b) { return b.at - a.at; });
    else arr.sort(function (a, b) { return (b.likes - a.likes) || (a.at - b.at); });
    return arr;
  }
  function qnaOf(clsId, qid) {
    var items = qnaState(clsId).items;
    for (var i = 0; i < items.length; i++) if (items[i].id === qid) return items[i];
    return null;
  }
  function qnaAuthorText(clsId, q, show) {
    if (!show) return '익명';
    if (q.authorId === 'teacher') return '선생님';
    if (q.authorId) { var s = STUD_BY_ID[q.authorId]; if (s && s.classId === clsId) return s.num + '번 ' + s.name; }
    return '익명';
  }
  function qnaAvatarHTML(clsId, q, show) {
    if (show) {
      if (q.authorId === 'teacher') return '<span class="av anon qi-teacher" aria-hidden="true">🍎</span>';
      if (q.authorId) { var s = STUD_BY_ID[q.authorId]; if (s && s.classId === clsId) return avatarHTML(s, ''); }
    }
    return anonAvatarHTML(wcHash(q.id));
  }
  function qnaItemHTML(clsId, q, idx) {
    var Q = qnaState(clsId), show = Q.showAuthors;
    var who = qnaAuthorText(clsId, q, show);
    return '<article class="qna-item' + (q.answered ? ' answered' : '') + (q.hidden ? ' hidden' : '') + '" data-qid="' + esc(q.id) + '">' +
      '<span class="qi-rank tnum" aria-hidden="true">' + (idx + 1) + '</span>' +
      '<span class="qi-av">' + qnaAvatarHTML(clsId, q, show) + '</span>' +
      '<div class="qi-body"><p class="qi-text">' + esc(q.text) + '</p>' +
        '<div class="qi-meta"><span class="qi-who">' + esc(who) + '</span>' +
          (q.answered ? '<span class="qi-ans">✅ 답변 완료</span>' : '') +
          (q.hidden ? '<span class="qi-hid">🙈 숨김 · 전자칠판엔 안 보여요</span>' : '') +
        '</div></div>' +
      '<div class="qi-acts">' +
        '<button type="button" class="qi-like' + (q.liked ? ' on' : '') + '" data-action="qna-like" data-qid="' + esc(q.id) + '" aria-label="공감 ' + q.likes + '개 · 공감하기">👍 <b class="tnum">' + q.likes + '</b></button>' +
        '<button type="button" class="qi-btn qi-done-btn' + (q.answered ? ' on' : '') + '" data-action="qna-answered" data-qid="' + esc(q.id) + '" aria-pressed="' + (!!q.answered) + '">✅ 답변 완료</button>' +
        '<button type="button" class="qi-btn qi-tv-btn" data-action="qna-focus-tv" data-qid="' + esc(q.id) + '">📺 크게 보기</button>' +
        '<button type="button" class="qi-btn qi-hide-btn' + (q.hidden ? ' on' : '') + '" data-action="qna-hide" data-qid="' + esc(q.id) + '">' + (q.hidden ? '👁 다시 보이기' : '🙈 숨기기') + '</button>' +
      '</div>' +
    '</article>';
  }
  function qnaToolHTML() {
    var clsId = state.classId, Q = qnaState(clsId), list = studentsOfClass(clsId);
    if (QNA_DRAFT.author && QNA_DRAFT.author !== 'teacher' && (!STUD_BY_ID[QNA_DRAFT.author] || STUD_BY_ID[QNA_DRAFT.author].classId !== clsId)) QNA_DRAFT.author = '';
    var vis = qnaSorted(clsId).filter(function (q) { return !q.hidden; });
    var sumLikes = 0; vis.forEach(function (q) { sumLikes += q.likes; });
    var aopts = '<option value=""' + (QNA_DRAFT.author === '' ? ' selected' : '') + '>🙈 익명</option>' +
      list.map(function (s) { return '<option value="' + s.id + '"' + (QNA_DRAFT.author === s.id ? ' selected' : '') + '>' + s.num + '번 ' + esc(s.name) + '</option>'; }).join('') +
      '<option value="teacher"' + (QNA_DRAFT.author === 'teacher' ? ' selected' : '') + '>🍎 선생님</option>';
    return '<section class="card qna-card">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">💬 질문·의견함</h2>' +
        '<span class="tool-sub">' + list.length + '명 · 이름 없이 묻고, 함께 공감해요</span></div><div class="tch-right">' + liveNoteHTML() + qrLiveBtnHTML('qna') + '</div></div>' +
      '<div class="qna-compose">' +
        '<input id="qnaInput" class="qna-in" type="text" maxlength="70" placeholder="궁금한 것이나 하고 싶은 말을 한 줄로 적어요" aria-label="질문" value="' + esc(QNA_DRAFT.text) + '" autocomplete="off">' +
        '<select class="sel qna-author" data-qna-author aria-label="작성자 이름">' + aopts + '</select>' +
        '<button type="button" class="btn primary qna-add" data-action="qna-add">질문 올리기</button>' +
      '</div>' +
      '<div class="qna-bar">' +
        '<div class="seg qna-sort" role="tablist" aria-label="질문 정렬">' +
          '<button type="button" role="tab" aria-selected="' + (Q.sort === 'pop') + '" class="' + (Q.sort === 'pop' ? 'on' : '') + '" data-action="qna-sort" data-sort="pop">🔥 인기 질문</button>' +
          '<button type="button" role="tab" aria-selected="' + (Q.sort === 'new') + '" class="' + (Q.sort === 'new' ? 'on' : '') + '" data-action="qna-sort" data-sort="new">🕐 최신 질문</button>' +
        '</div>' +
        '<button type="button" class="tool-chip qna-authors-btn' + (Q.showAuthors ? ' on' : '') + '" data-action="qna-authors" aria-pressed="' + Q.showAuthors + '">👀 작성자 보기 ' + (Q.showAuthors ? 'ON' : 'OFF') + '</button>' +
      '</div>' +
      '<div class="qna-stage">' +
        '<div class="qna-stage-head"><span class="qsh-title">💬 우리 반이 궁금해요</span><span class="qsh-meta">질문 <b class="tnum">' + vis.length + '</b>개 · 공감 <b class="tnum">' + sumLikes + '</b></span></div>' +
        '<div class="qna-list" data-qna-list>' + (vis.length ? vis.map(function (q, i) { return qnaItemHTML(clsId, q, i); }).join('') : '<div class="qna-empty">아직 질문이 없어요 · 첫 질문을 올려 보세요!</div>') + '</div>' +
        (Q.showAuthors ? '<span class="qna-who-note">👀 작성자 보기 ON — 이름은 선생님만 볼 수 있어요</span>' : '') +
      '</div>' +
      '<div class="qna-foot"><button type="button" class="big-go qna-go" data-action="qna-tv-open">📺 전자칠판으로 크게 보기</button></div>' +
    '</section>';
  }
  function qnaAdd() {
    var clsId = state.classId, Q = qnaState(clsId);
    var txt = String(QNA_DRAFT.text || '').trim().slice(0, 70);
    var el = document.getElementById('qnaInput');
    if (el && el.value.trim()) txt = el.value.trim().slice(0, 70);
    if (!txt) { toast('질문을 한 줄 적어 주세요'); if (el) { try { el.focus(); } catch (e) {} } return; }
    Q.seq++;
    var id = clsId + '-q' + Q.seq;
    Q.items.push({ id: id, text: txt, authorId: QNA_DRAFT.author || '', likes: 0, liked: false, answered: false, hidden: false, at: Date.now() });
    QNA_DRAFT.text = '';
    state.tools._qnaFocus = 'input';
    state.tools._qnaNewId = id;
    render(); SFX.check();
    toast('질문을 올렸어요');
    liveTryPublish('qna', { action: 'add_question', questionId: id });
  }
  function qnaLike(qid) {
    var clsId = state.classId, q = qnaOf(clsId, qid);
    if (!q) return;
    var rects = {};
    $$('#view .qna-item').forEach(function (el) {
      var r = el.getBoundingClientRect();
      rects[el.getAttribute('data-qid')] = { top: r.top, left: r.left };
    });
    q.likes += 1; q.liked = true;
    state.tools._qnaFlip = { cls: clsId, rects: rects, qid: qid };
    render(); SFX.pop();
  }
  function qnaAnswered(qid) {
    var clsId = state.classId, q = qnaOf(clsId, qid);
    if (!q) return;
    q.answered = !q.answered;
    render(); SFX.check();
    toast(q.answered ? '✅ 답변 완료로 표시했어요' : '답변 완료 표시를 풀었어요');
  }
  function qnaHide(qid) {
    var clsId = state.classId, q = qnaOf(clsId, qid);
    if (!q) return;
    q.hidden = !q.hidden;
    if (q.hidden && qnaState(clsId).focus === qid) qnaState(clsId).focus = null;
    render(); SFX.tick();
    toast(q.hidden ? '질문을 숨겼어요 · 전자칠판에서는 바로 사라져요' : '질문을 다시 보여 줘요');
  }
  function qnaSetSort(s) {
    qnaState(state.classId).sort = s === 'new' ? 'new' : 'pop';
    render(); SFX.tick();
  }
  function qnaToggleAuthors() {
    var Q = qnaState(state.classId);
    Q.showAuthors = !Q.showAuthors;
    render(); SFX.tick();
    toast(Q.showAuthors ? '작성자 보기 ON — 선생님만 이름을 볼 수 있어요' : '작성자 보기 OFF — 익명으로 보여요');
  }
  function qnaFocusTv(qid) {
    var clsId = state.classId, Q = qnaState(clsId);
    if (qid) Q.focus = qid;
    state.tools.tvScene = 'qna'; state.tools.tvOpen = true; state.tools.tvChrome = true;
    render();
  }
  function qnaTvBack() { qnaState(state.classId).focus = null; render(); }
  function qnaFlipAnim(fl) {
    var list = document.querySelector('#view .qna-list');
    if (!list) return;
    var movedEls = [];
    $$('.qna-item', list).forEach(function (el) {
      var old = fl.rects[el.getAttribute('data-qid')];
      if (!old) { el.classList.add('qna-new'); return; }
      var r = el.getBoundingClientRect();
      var dx = old.left - r.left, dy = old.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > 1.5) {
        el.style.transition = 'none';
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        el.style.zIndex = '3';
        movedEls.push(el);
      }
    });
    var pop = fl.qid ? list.querySelector('.qna-item[data-qid="' + fl.qid + '"]') : null;
    if (pop) { pop.classList.add('qna-bumped'); setTimeout(function () { pop.classList.remove('qna-bumped'); }, 700); }
    if (!movedEls.length) return;
    void list.offsetWidth;
    movedEls.forEach(function (el) {
      el.style.transition = 'transform .58s cubic-bezier(.22,1.3,.36,1), box-shadow .5s';
      el.style.transform = 'translate(0,0)';
    });
    setTimeout(function () {
      movedEls.forEach(function (el) { el.style.transition = ''; el.style.transform = ''; el.style.zIndex = ''; });
    }, 640);
  }
  function tvQnaSceneHTML() {
    var clsId = state.classId, Q = qnaState(clsId);
    var all = qnaSorted(clsId).filter(function (q) { return !q.hidden; });
    var focus = null;
    if (Q.focus) focus = all.filter(function (q) { return q.id === Q.focus; })[0] || null;
    var show = Q.showAuthors;
    if (focus) {
      var tlen = focus.text.length;
      var tcls = tlen > 46 ? ' sm' : tlen > 28 ? ' md' : '';
      return '<div class="tv-center tv-qna-center"><div class="tv-qna-stage">' +
        '<div class="tvq-focus">' +
          '<div class="tvq-bubble-wrap">' +
            '<div class="tvq-bubble' + (focus.answered ? ' answered' : '') + '" data-qna-bubble>' +
              '<p class="tvq-bigtext' + tcls + '">' + esc(focus.text) + '</p>' +
              '<div class="tvq-bigmeta">' +
                '<span class="tvq-who">' + qnaAvatarHTML(clsId, focus, show) + '<b>' + esc(qnaAuthorText(clsId, focus, show)) + '</b></span>' +
                '<span class="tvq-like">👍 공감 <b class="tnum">' + focus.likes + '</b></span>' +
                (focus.answered ? '<span class="tvq-done">✅ 답변 완료</span>' : '') +
              '</div>' +
            '</div>' +
            '<span class="tvq-tail" aria-hidden="true"></span>' +
          '</div>' +
          '<div class="tvq-actions">' +
            '<button type="button" class="tvq-btn primary" data-action="qna-like" data-qid="' + esc(focus.id) + '">👍 공감 +1</button>' +
            '<button type="button" class="tvq-btn' + (focus.answered ? ' on' : '') + '" data-action="qna-answered" data-qid="' + esc(focus.id) + '">✅ ' + (focus.answered ? '답변 완료됨' : '답변 완료') + '</button>' +
            '<button type="button" class="tvq-btn" data-action="qna-tv-back">↩ 다른 질문 보기</button>' +
          '</div>' +
        '</div>' +
      '</div></div>';
    }
    var cards = all.slice(0, 6).map(function (q) {
      return '<div class="tvq-card' + (q.answered ? ' answered' : '') + '" role="button" tabindex="0" data-action="qna-tv-focus" data-qid="' + esc(q.id) + '">' +
        '<span class="tvq-card-av">' + qnaAvatarHTML(clsId, q, show) + '</span>' +
        '<span class="tvq-card-text">' + esc(q.text) + '</span>' +
        '<span class="tvq-card-meta"><span class="tvq-card-who">' + esc(qnaAuthorText(clsId, q, show)) + '</span><span class="tvq-like">👍 <b class="tnum">' + q.likes + '</b></span>' + (q.answered ? '<span class="tvq-done">✅ 답변 완료</span>' : '') + '</span>' +
      '</div>';
    }).join('');
    return '<div class="tv-center tv-qna-center"><div class="tv-qna-stage">' +
      '<div class="tvq-head"><b>💬 질문·의견함</b><span>' + (show ? '👀 작성자 보기 ON' : '🙈 익명으로 보여요') + '</span><span class="tvq-head-n">질문 <b class="tnum">' + all.length + '</b>개 · 누르면 크게 보여요</span></div>' +
      (all.length ? '<div class="tvq-grid">' + cards + '</div>' : '<div class="tvq-empty">아직 질문이 없어요 · 선생님 화면에서 질문을 받아 보세요</div>') +
      '</div></div>';
  }

  /* =====================================================================
     ③ ☁️ 워드클라우드 (멘티미터형) — 겹침 없는 SVG 워드클라우드 엔진
     ===================================================================== */
  var CLOUD = {};
  var CLOUD_DRAFT = { text: '' };
  var CLOUD_DEMO_TOPIC = '지구 온난화 하면 떠오르는 낱말은?';
  var CLOUD_DEMO = [['지구', 6], ['환경', 5], ['이산화탄소', 4], ['북극곰', 3], ['더위', 3], ['분리수거', 2], ['나무심기', 2], ['바다', 1], ['태양', 1]];
  var WC_W = 1000, WC_H = 520, WC_CAP = 30;
  var WC_HUES = [212, 342, 28, 158, 268, 12, 190, 318, 96, 240];
  var WC_FONT = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  var WC_CTX = null, WC_CACHE = null;
  function cloudState(clsId) {
    if (!CLOUD[clsId]) {
      /* v2.8 — 실계정 모드의 실제 새 활동은 빈 하늘로 시작 · 데모/미리 보기만 예시 낱말로 시작 (v3.0 클린 스타트에선 언제나 빈 하늘) */
      var demo = demoSeedsOn();
      var words = demo ? CLOUD_DEMO.map(function (p, i) { return { w: p[0], n: p[1], hidden: false, at: i + 1 }; }) : [];
      CLOUD[clsId] = {
        topic: demo ? CLOUD_DEMO_TOPIC : '오늘의 낱말', words: words, banned: [], seq: words.length, seed: 1,
        isDemo: demo, activitySeq: 1, activityId: clsId + '-cloud-1'
      };
    }
    return CLOUD[clsId];
  }
  function wcHash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function cloudNorm(w) {
    w = String(w == null ? '' : w).replace(/[\s\u00a0]+/g, ' ').trim();
    w = w.replace(/^[\s,.;:!?'"()\[\]{}<>|/\\·•…~_-]+/, '').replace(/[\s,.;:!?'"()\[\]{}<>|/\\·•…~_-]+$/, '');
    if (w.length > 12) w = w.slice(0, 12);
    return w;
  }
  function cloudSplit(text) {
    return String(text || '').split(/[,，、;；\n]+/).map(cloudNorm).filter(function (w) { return !!w; });
  }
  function cloudIsBanned(C, w) {
    for (var i = 0; i < C.banned.length; i++) if (C.banned[i] && w.indexOf(C.banned[i]) >= 0) return true;
    return false;
  }
  function cloudFind(C, w) { for (var i = 0; i < C.words.length; i++) if (C.words[i].w === w) return C.words[i]; return null; }
  function cloudDisplay(clsId) {
    var C = cloudState(clsId);
    var arr = C.words.filter(function (x) { return !x.hidden && x.n > 0 && !cloudIsBanned(C, x.w); });
    arr.sort(function (a, b) { return (b.n - a.n) || (a.at - b.at); });
    return arr;
  }
  function cloudAdd() {
    var clsId = state.classId, C = cloudState(clsId);
    var el = document.getElementById('cloudInput');
    var raw = (el && el.value) || CLOUD_DRAFT.text || '';
    var words = cloudSplit(raw);
    if (!words.length) { toast('낱말을 하나 이상 적어 주세요 · 쉼표(,)로 여러 개 한 번에!'); if (el) { try { el.focus(); } catch (e) {} } return; }
    /* v2.8 — 데모의 예시 낱말이 있으면 내가 넣는 첫 낱말부터 빈 하늘에 새로 시작한다 */
    var wasDemo = !!C.isDemo;
    if (wasDemo) { C.words = []; C.seq = 0; C.isDemo = false; }
    if (C.words.length + words.length > 80) { toast('낱말은 80개까지 모을 수 있어요'); return; }
    var added = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i], hit = cloudFind(C, w);
      if (hit) { hit.n += 1; hit.at = ++C.seq; }
      else { C.words.push({ w: w, n: 1, hidden: false, at: ++C.seq }); }
      added.push(w);
    }
    CLOUD_DRAFT.text = '';
    state.tools._cloudFocus = 'input';
    state.tools._cloudBump = added;
    render(); SFX.pop();
    toast(wasDemo ? ('예시 낱말을 지우고 새로 시작했어요 · “' + added[0] + '” 넣었어요') : (added.length === 1 ? ('“' + added[0] + '” 넣었어요') : (added.length + '개 낱말을 넣었어요')));
    liveTryPublish('cloud', { action: 'add_words', words: added });
  }
  function cloudChip(w) {
    var C = cloudState(state.classId), hit = cloudFind(C, w);
    if (!hit) return;
    hit.n += 1; hit.at = ++C.seq;
    state.tools._cloudBump = [w];
    render(); SFX.pop();
  }
  function cloudHide(w) {
    var C = cloudState(state.classId), hit = cloudFind(C, w);
    if (!hit) return;
    hit.hidden = !hit.hidden;
    render(); SFX.tick();
    toast(hit.hidden ? ('“' + w + '” 낱말을 숨겼어요 · 다시 누르면 보여요') : ('“' + w + '” 낱말을 다시 보여 줘요'));
  }
  function cloudBanAdd() {
    var C = cloudState(state.classId);
    var el = document.getElementById('cloudBanIn');
    var w = cloudNorm(((el && el.value) || '').slice(0, 12));
    if (!w) { toast('가릴 낱말을 적어 주세요'); if (el) { try { el.focus(); } catch (e) {} } return; }
    if (C.banned.indexOf(w) >= 0) { toast('이미 가리고 있는 낱말이에요'); return; }
    C.banned.push(w);
    render(); SFX.tick();
    toast('“' + w + '” 낱말을 가렸어요 · 화면에서 바로 사라져요');
  }
  function cloudBanDel(w) {
    var C = cloudState(state.classId);
    C.banned = C.banned.filter(function (x) { return x !== w; });
    render(); SFX.tick();
    toast('“' + w + '” 가림을 풀었어요');
  }
  function cloudShuffle() {
    var C = cloudState(state.classId);
    C.seed = (C.seed || 1) + 1;
    render(); SFX.pop();
    toast('낱말 배치를 다시 섞었어요');
  }
  function cloudResetAsk() {
    askConfirm({
      key: 'cloud-reset', danger: true, okLabel: '초기화', data: {},
      title: '워드클라우드를 초기화할까요?',
      lines: ['모은 낱말을 모두 지우고 빈 구름으로 시작해요.', '주제와 가림 낱말 목록은 그대로 두어요.']
    });
  }
  function doCloudReset() {
    var clsId = state.classId, C = cloudState(clsId);
    C.words = []; C.seq = 0; C.isDemo = false;
    /* v2.8: 초기화 = 새 활동 — 빈 하늘로 시작하고 활동 전용 QR 도 새 활동으로 바뀐다 */
    C.activitySeq = (C.activitySeq || 1) + 1;
    C.activityId = clsId + '-cloud-' + C.activitySeq;
    render(); SFX.pop();
    toast('워드클라우드를 비웠어요 · 빈 하늘에서 새로 시작해요');
  }
  /* v2.8 — 데모 미리 보기와 실제 활동을 나눈다: 빈 화면으로 시작 / 예시 낱말 채우기(데모 전용) */
  function cloudDemoClear() {
    var clsId = state.classId, C = cloudState(clsId);
    C.words = []; C.seq = 0; C.isDemo = false;
    C.activitySeq = (C.activitySeq || 1) + 1;
    C.activityId = clsId + '-cloud-' + C.activitySeq;
    render(); SFX.pop();
    toast('빈 하늘로 시작할 준비를 했어요 · 낱말을 넣어 보세요');
  }
  function cloudDemoFill() {
    if (liveServer()) return;
    var clsId = state.classId, C = cloudState(clsId);
    C.words = CLOUD_DEMO.map(function (p, i) { return { w: p[0], n: p[1], hidden: false, at: i + 1 }; });
    C.seq = C.words.length; C.isDemo = true;
    render(); SFX.check();
    toast('예시 낱말을 채웠어요 · 미리 보기용이에요');
  }
  function cloudTopicApply() {
    var inp = document.getElementById('cloudTopicIn');
    var txt = ((inp && inp.value) || '').slice(0, 44).trim();
    if (!txt) { toast('주제를 한 줄 적어 주세요'); if (inp) { try { inp.focus(); } catch (e) {} } return; }
    cloudState(state.classId).topic = txt;
    render(); SFX.tick();
    toast('워드클라우드 주제를 바꿨어요');
  }
  function wcMeasure(text, fs) {
    if (!WC_CTX) { var c = document.createElement('canvas'); WC_CTX = c.getContext('2d'); }
    WC_CTX.font = '900 ' + fs + 'px ' + WC_FONT;
    return WC_CTX.measureText(text).width;
  }
  /* 나선형 탐색으로 겹침 0 배치 — 앞 낱말(많이 나온 말)부터 가운데에서 밀려난다 */
  function wcLayout(words, seed) {
    var out = [];
    if (!words.length) return out;
    var maxN = words[0].n, n = Math.min(words.length, WC_CAP);
    var lnMax = Math.log(maxN > 1 ? maxN : 2);
    var gap = 6, pad = 4;
    for (var i = 0; i < n; i++) {
      var it = words[i];
      var t = maxN > 1 ? Math.log(it.n) / lnMax : 1;
      var fs = maxN > 1 ? Math.round(32 + 72 * Math.pow(Math.max(0, Math.min(1, t)), 0.75)) : 60;
      while (wcMeasure(it.w, fs) > WC_W * 0.86 && fs > 16) fs = Math.round(fs * 0.86);
      var placed = null, tryFs = fs;
      for (var shr = 0; shr < 5 && !placed; shr++) {
        var wwid = wcMeasure(it.w, tryFs) + 10, hht = tryFs * 1.22 + 8;
        /* v2.8 — 🥇🥈🥉 메달은 글자 왼쪽 위 바깥에 띄워 글자와 절대 겹치지 않는다(자리도 미리 비워 둠)
           · 실제 렌더 글자(≈1.2em 높이)와 이모지(≈1.26em) 보다 넉넉한 예약 상자를 쓴다 */
        var cfs = i < 3 ? Math.max(24, Math.round(tryFs * 0.44)) : 0;
        var cw = cfs ? Math.ceil(cfs * 1.3) + 4 : 0;
        var a = 0.9 + (seed % 5) * 0.05;
        var th0 = ((wcHash(it.w) + seed * 7) % 628) / 100;
        for (var k = 0; k < 3200; k++) {
          var th = 0.16 * k;
          var r = a * th;
          if (r > 640) break;
          var cx = WC_W / 2 + r * Math.cos(th + th0), cy = WC_H / 2 + r * Math.sin(th + th0) * 0.56;
          var x0 = cx - wwid / 2, x1 = cx + wwid / 2, y0 = cy - hht / 2, y1 = cy + hht / 2;
          if (x0 < pad || y0 < pad || x1 > WC_W - pad || y1 > WC_H - pad) continue;
          var crx0 = x0 - 2, crx1 = crx0 + cw, cry1 = y0 - 6, cry0 = cry1 - cw;
          if (cfs && (crx0 < pad || cry0 < pad || crx1 > WC_W - pad)) continue;
          var hit = false;
          for (var j = 0; j < out.length; j++) {
            var o = out[j];
            if (x0 < o.x1 + gap && x1 > o.x0 - gap && y0 < o.y1 + gap && y1 > o.y0 - gap) { hit = true; break; }
            if (o.crown && x0 < o.crown.x1 + gap && x1 > o.crown.x0 - gap && y0 < o.crown.y1 + gap && y1 > o.crown.y0 - gap) { hit = true; break; }
          }
          if (hit) continue;
          if (cfs) {
            for (var j2 = 0; j2 < out.length; j2++) {
              var oo = out[j2];
              if (crx0 < oo.x1 + gap && crx1 > oo.x0 - gap && cry0 < oo.y1 + gap && cry1 > oo.y0 - gap) { hit = true; break; }
              if (oo.crown && crx0 < oo.crown.x1 + 2 && crx1 > oo.crown.x0 - 2 && cry0 < oo.crown.y1 + 2 && cry1 > oo.crown.y0 - 2) { hit = true; break; }
            }
          }
          if (!hit) {
            placed = {
              w: it.w, n: it.n, fs: tryFs, x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10,
              x0: x0, x1: x1, y0: y0, y1: y1, rank: i,
              cfs: cfs, crown: cfs ? { x0: crx0, x1: crx1, y0: cry0, y1: cry1 } : null
            };
            break;
          }
        }
        if (!placed && shr === 4) break;
        if (!placed) tryFs = Math.round(tryFs * 0.84);
      }
      if (placed) out.push(placed);
    }
    out.forEach(function (p) {
      var depth = maxN > 1 ? (p.n - 1) / (maxN - 1) : 0.5;
      var hue = WC_HUES[wcHash(p.w) % WC_HUES.length];
      p.fill = 'hsl(' + hue + ' ' + Math.round(60 + 24 * depth) + '% ' + Math.round(56 - 16 * depth) + '%)';
    });
    return out;
  }
  function wcPlacement(clsId) {
    var C = cloudState(clsId);
    var words = cloudDisplay(clsId);
    var key = clsId + '|' + C.seed + '|' + words.map(function (x) { return x.w + ':' + x.n; }).join(',');
    if (!WC_CACHE || WC_CACHE.key !== key) WC_CACHE = { key: key, list: wcLayout(words, C.seed), words: words };
    return WC_CACHE;
  }
  var WC_MEDALS = ['🥇', '🥈', '🥉'];
  var WC_SVGS = { page: null, tv: null };
  function wcMakeSvg(cls) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'wc-svg ' + cls);
    svg.setAttribute('viewBox', '0 0 1000 520');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', '워드클라우드');
    svg.setAttribute('data-wc-svg', '');
    return svg;
  }
  function wcPaintSvg(svg, list) {
    var NS = 'http://www.w3.org/2000/svg';
    var old = {}, crowns = {}, keep = {}, i;
    $$('[data-wc-w]', svg).forEach(function (el) { old[el.getAttribute('data-wc-w')] = el; });
    $$('[data-wc-crown]', svg).forEach(function (el) { crowns[el.getAttribute('data-wc-crown')] = el; });
    list.forEach(function (p, idx) {
      keep[p.w] = 1;
      var el = old[p.w], isNew = !el;
      if (!el) {
        el = document.createElementNS(NS, 'text');
        el.setAttribute('data-wc-w', p.w);
        el.setAttribute('text-anchor', 'middle');
        el.setAttribute('dominant-baseline', 'central');
        el.setAttribute('class', 'wc-word wc-in');
        el.textContent = p.w;
        el.style.animationDelay = Math.min(560, idx * 42) + 'ms';
      }
      var sig = p.fs + ':' + p.n;
      if (el.getAttribute('data-sig') !== sig) {
        if (!isNew) { el.classList.remove('wc-in'); el.classList.remove('wc-bump'); void el.getBoundingClientRect(); el.classList.add('wc-bump'); }
        el.setAttribute('data-sig', sig);
        el.setAttribute('font-size', p.fs);
        el.style.fontSize = p.fs + 'px';
        el.setAttribute('fill', p.fill);
      }
      el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
      if (!el.parentNode) svg.appendChild(el);
    });
    Object.keys(old).forEach(function (w) { if (!keep[w] && old[w].parentNode) old[w].parentNode.removeChild(old[w]); });
    for (i = 0; i < 3; i++) {
      var p = list[i], c = crowns[i];
      if (!p) { if (c && c.parentNode) c.parentNode.removeChild(c); continue; }
      if (!c) {
        c = document.createElementNS(NS, 'text');
        c.setAttribute('data-wc-crown', String(i));
        c.setAttribute('text-anchor', 'middle');
        c.setAttribute('dominant-baseline', 'central');
        c.setAttribute('class', 'wc-crown');
        c.textContent = WC_MEDALS[i];
        svg.appendChild(c);
      }
      var cfs = p.cfs || Math.max(24, Math.round(p.fs * 0.44));
      var ccx = p.crown ? (p.crown.x0 + p.crown.x1) / 2 : (p.x0 + cfs / 2);
      var ccy = p.crown ? (p.crown.y0 + p.crown.y1) / 2 : (p.y0 - cfs / 2 - 2);
      c.setAttribute('font-size', cfs);
      c.style.fontSize = cfs + 'px';
      c.style.transform = 'translate(' + Math.round(ccx * 10) / 10 + 'px,' + Math.round(ccy * 10) / 10 + 'px)';
    }
  }
  function paintCloud() {
    ['page', 'tv'].forEach(function (kind) {
      var host = document.querySelector((kind === 'tv' ? '.tv ' : '#view ') + '[data-wc-host]');
      if (!host) return;
      if (!WC_SVGS[kind]) WC_SVGS[kind] = wcMakeSvg(kind === 'tv' ? 'tv-wc-svg' : 'page-wc-svg');
      if (WC_SVGS[kind].parentNode !== host) { while (host.firstChild) host.removeChild(host.firstChild); host.appendChild(WC_SVGS[kind]); }
      wcPaintSvg(WC_SVGS[kind], wcPlacement(state.classId).list);
    });
  }
  function cloudWireCount(clsId) {
    var C = cloudState(clsId), n = 0;
    C.words.forEach(function (x) { n += x.n; });
    return n;
  }
  function cloudToolHTML() {
    var clsId = state.classId, C = cloudState(clsId), list = studentsOfClass(clsId);
    var vis = cloudDisplay(clsId);
    var total = cloudWireCount(clsId);
    var top3 = vis.slice(0, 3);
    var top3HTML = top3.map(function (x, i) {
      return '<div class="ct3 ct3-' + i + '"><span class="ct3-medal" aria-hidden="true">' + WC_MEDALS[i] + '</span><b class="ct3-word">' + esc(x.w) + '</b><span class="ct3-n tnum">' + x.n + '번</span></div>';
    }).join('');
    var chips = C.words.filter(function (x) { return !cloudIsBanned(C, x.w); })
      .sort(function (a, b) { return (b.n - a.n) || (a.at - b.at); })
      .map(function (x) {
        return '<span class="cloud-chip' + (x.hidden ? ' hidden' : '') + '">' +
          '<button type="button" class="cc-word" data-action="cloud-chip" data-word="' + esc(x.w) + '" aria-label="' + esc(x.w) + ' 한 번 더">' + esc(x.w) + ' <b class="tnum">' + x.n + '</b></button>' +
          '<button type="button" class="cc-hide' + (x.hidden ? ' on' : '') + '" data-action="cloud-hide" data-word="' + esc(x.w) + '" aria-label="' + (x.hidden ? '다시 보이기' : '숨기기') + '" title="' + (x.hidden ? '다시 보이기' : '숨기기') + '">' + (x.hidden ? '👁' : '🙈') + '</button>' +
        '</span>';
      }).join('');
    var banned = C.banned.map(function (w) {
      return '<span class="cloud-ban-chip">' + esc(w) + '<button type="button" data-action="cloud-ban-del" data-word="' + esc(w) + '" aria-label="' + esc(w) + ' 가림 풀기">✕</button></span>';
    }).join('');
    var demoBadge = C.isDemo ? '<span class="cloud-demo-tag">예시 낱말</span>' : '';
    var demoClear = (!liveServer() && C.isDemo) ? '<button type="button" class="cloud-demo-clear" data-action="cloud-demo-clear">빈 화면으로 시작하기</button>' : '';
    var emptyHTML = '<div class="cloud-empty"><span class="ce-cloud" aria-hidden="true">☁️</span>' +
      '<p class="ce-line">아직 낱말이 없어요 · 위에 입력하거나 QR로 참여해 보세요</p>' +
      (demoSeedsOn() ? '<button type="button" class="btn soft sm ce-fill" data-action="cloud-demo-fill">예시 낱말 채우기</button>' : '') + '</div>';
    return '<section class="card cloud-card">' +
      '<div class="tool-card-head"><div><h2 class="tool-title">☁️ 워드클라우드</h2>' +
        '<span class="tool-sub">' + list.length + '명 · 많이 나온 낱말일수록 크고 진해져요</span></div><div class="tch-right">' + liveNoteHTML() + qrLiveBtnHTML('cloud') + '</div></div>' +
      '<div class="cloud-compose">' +
        '<input id="cloudInput" class="cloud-in" type="text" maxlength="120" placeholder="낱말을 넣고 Enter · 쉼표(,)로 여러 개 한 번에!  예) 환경, 지구, 북극곰" aria-label="낱말 넣기" value="' + esc(CLOUD_DRAFT.text) + '" autocomplete="off">' +
        '<button type="button" class="btn primary cloud-add" data-action="cloud-add">넣기</button>' +
      '</div>' +
      '<div class="cloud-topic-row">' +
        '<span class="ctr-label">주제</span>' +
        '<input id="cloudTopicIn" class="ctr-in" type="text" maxlength="44" aria-label="워드클라우드 주제" value="' + esc(C.topic) + '" autocomplete="off">' +
        '<button type="button" class="btn soft ctr-btn" data-action="cloud-topic-apply">바꾸기</button>' +
      '</div>' +
      '<div class="cloud-stage">' +
        '<div class="cloud-stage-head"><span class="csh-topic">☁️ ' + esc(C.topic) + '</span><span class="csh-right">' + demoBadge + '<span class="csh-meta">낱말 <b class="tnum">' + vis.length + '</b>개 · 모두 <b class="tnum">' + total + '</b>번</span>' + demoClear + '</span></div>' +
        '<div class="cloud-canvas-wrap"><div class="cloud-svg-host" data-wc-host></div>' +
          (vis.length ? '' : emptyHTML) + '</div>' +
        (top3.length ? '<div class="cloud-top3" aria-label="많이 나온 낱말 TOP 3">' + top3HTML + '</div>' : '') +
      '</div>' +
      '<div class="cloud-panels">' +
        '<div class="cloud-panel"><div class="cp-head"><b>낱말 누르면 +1</b><span>한 번 누를 때마다 횟수가 늘어나요</span></div><div class="cloud-chips">' + (chips || '<span class="cp-empty">아직 낱말이 없어요</span>') + '</div></div>' +
        '<div class="cloud-panel cloud-ban-panel"><div class="cp-head"><b>가림 낱말</b><span>등록하면 화면에서 바로 가려요</span></div>' +
          '<div class="cloud-ban-row"><input id="cloudBanIn" class="cloud-ban-in" type="text" maxlength="12" placeholder="예: 욕설, 가린낱말" aria-label="가릴 낱말" autocomplete="off"><button type="button" class="btn soft cloud-ban-btn" data-action="cloud-ban-add">가리기</button></div>' +
          '<div class="cloud-banlist">' + (banned || '<span class="cp-empty">가린 낱말이 없어요</span>') + '</div></div>' +
      '</div>' +
      '<div class="cloud-foot">' +
        '<button type="button" class="big-go cloud-go" data-action="cloud-tv-open">📺 전자칠판으로 크게 보기</button>' +
        '<button type="button" class="mini2 cloud-shuffle-btn" data-action="cloud-shuffle">🔀 배치 다시 섞기</button>' +
        '<button type="button" class="mini2 cloud-reset-btn" data-action="cloud-reset-ask">↺ 초기화</button>' +
      '</div>' +
    '</section>';
  }
  function tvCloudSceneHTML() {
    var clsId = state.classId, C = cloudState(clsId);
    var vis = cloudDisplay(clsId);
    var total = cloudWireCount(clsId);
    return '<div class="tv-center tv-cloud-center"><div class="tv-cloud-stage">' +
      '<div class="tvc-head"><span class="tvc-kicker">☁️ 워드클라우드</span><b class="tvc-topic">' + esc(C.topic) + '</b><span class="tvc-count">낱말 <b class="tnum">' + vis.length + '</b>개 · 모두 <b class="tnum">' + total + '</b>번</span></div>' +
      '<div class="tvc-body"><div class="cloud-svg-host tv-wc-host" data-wc-host></div>' +
        (vis.length ? '' : '<div class="tvc-empty">아직 낱말이 없어요 · 선생님 화면에서 낱말을 넣어 보세요</div>') + '</div>' +
      '</div></div>';
  }

  /* ---------- 학생 참여 3종 — 렌더 뒤 처리 ---------- */
  function tools3AfterRender() {
    if (state.tab === 'tools' && state.tools.seg === 'part' && (state.tools.part || 'board') === 'board') boardAttachDrag();
    var bf = state.tools._boardFocus;
    if (bf) {
      state.tools._boardFocus = null;
      var bi = document.getElementById('boardTitle');
      if (bi) { try { bi.focus({ preventScroll: true }); } catch (e) {} }
    }
    var bnew = state.tools._boardNew;
    if (bnew) {
      state.tools._boardNew = null;
      if (bnew.cls === state.classId && state.tab === 'tools') {
        var nel = document.querySelector('#view .board-card[data-cid="' + bnew.id + '"]');
        if (nel) spawnSparkAt(nel, 8);
      }
    }
    var cef = state.tools._colEditFocus;
    if (cef) {
      state.tools._colEditFocus = null;
      var cei = document.getElementById('boardColEditIn');
      if (cei) { try { cei.focus(); cei.select(); } catch (e) {} }
    }
    var blike = state.tools._boardLike;
    if (blike) {
      state.tools._boardLike = null;
      if (blike.cls === state.classId && state.tab === 'tools') {
        var lel = document.querySelector('#view .board-card[data-cid="' + blike.cid + '"] .bc-like');
        if (lel) spawnSparkAt(lel, 5);
      }
    }
    var fl = state.tools._qnaFlip;
    if (fl) {
      state.tools._qnaFlip = null;
      if (fl.cls === state.classId) qnaFlipAnim(fl);
    }
    var qf = state.tools._qnaFocus;
    if (qf) {
      state.tools._qnaFocus = null;
      var qi = document.getElementById('qnaInput');
      if (qi) { try { qi.focus({ preventScroll: true }); } catch (e) {} }
    }
    var qn = state.tools._qnaNewId;
    if (qn) {
      state.tools._qnaNewId = null;
      var qel = document.querySelector('#view .qna-item[data-qid="' + qn + '"]');
      if (qel) qel.classList.add('qna-new');
    }
    var cf = state.tools._cloudFocus;
    if (cf) {
      state.tools._cloudFocus = null;
      var ci = document.getElementById('cloudInput');
      if (ci) { try { ci.focus({ preventScroll: true }); } catch (e) {} }
    }
    paintCloud();
  }

  /* ---------- 전자칠판 TV 무대: 2순위 도구 ---------- */
  function tvNoiseSceneHTML() {
    return '<div class="tv-center tv-noise-center">' + noiseStageHTML('tv') + '</div>';
  }
  function tvPollSceneHTML() {
    return '<div class="tv-center tv-poll-center">' + pollStageHTML('tv') + '</div>';
  }
  function tvDoneSceneHTML() {
    return '<div class="tv-center tv-done-center tv-fit-center"><div class="tv-fit">' + doneStageHTML('tv') + '</div></div>';
  }
  function toggleTvFullscreen() {
    try {
      if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    } catch (e) {}
  }

  /* ---------- 도구 공통: 학급 전환 · 렌더 후 처리 ---------- */
  function toolsCancelTransient() {
    Object.keys(PICK).forEach(function (k) {
      var P = PICK[k];
      if (P.stage === 'scan') { P._token = (P._token || 0) + 1; try { clearTimeout(P._timer); } catch (e) {} P.stage = 'idle'; }
    });
    Object.keys(SEAT).forEach(function (k) {
      var S = SEAT[k];
      if (S.phase === 'count' || S.phase === 'shuffle') { seatCancelShuffle(k); S.phase = 'idle'; }
    });
    state.tools._flip = null;
    state.tools._spark = null;
    state.tools._celebrate = null;
    state.tools._focusCheck = false;
    state.tools._seatAnimStart = false;
    state.tools._seatLand = null;
    state.tools._pollBurst = null;
    state.tools._pollNewId = null;
    state.tools._pollFocus = null;
    state.tools._doneTile = null;
    state.tools._doneAll = null;
    state.tools._noiseDone = null;
    state.tools._boardNew = null;
    state.tools._boardLike = null;
    state.tools._boardFocus = null;
    state.tools._boardDragJust = false;
    state.tools._qnaFlip = null;
    state.tools._qnaFocus = null;
    state.tools._qnaNewId = null;
    state.tools._cloudFocus = null;
    state.tools._cloudBump = null;
    closeBoardZoom();
    closeQrLive();
    noiseMicStop(true);
  }
  function tvFitScene() {
    /* TV 16:9 무대 안에 무대(자리표·체크리스트)가 넘치지 않게 비율 맞춤 (zoom = 레이아웃 반영) */
    if (!state.tools.tvOpen) return;
    var center = document.querySelector('.tv .tv-fit-center');
    var fit = center && center.querySelector('.tv-fit');
    if (!center || !fit) return;
    fit.style.zoom = '1';
    var avail = (center.clientHeight || 0) - 28;
    var need = fit.scrollHeight || 0;
    if (avail > 4 && need > avail) {
      var z = Math.max(0.45, avail / need);
      fit.style.zoom = z.toFixed(3);
    }
  }
  function toolsAfterRender() {
    tvFitScene();
    /* 1) 자리 바꾸기 — v2.4 15/30초 장난꾸러기 셔플 시작 · 최종 착지(순차 랜딩 + 컨페티 + 팡파르) */
    if (state.tools._seatAnimStart) {
      state.tools._seatAnimStart = false;
      var Ssh = seatState(state.classId);
      if (Ssh.phase === 'shuffle' && Ssh.anim) seatAnimRun(state.classId, Ssh.anim.token);
    }
    var land = state.tools._seatLand;
    if (land) {
      state.tools._seatLand = null;
      if (land.clsId === state.classId) {
        var rootSel = seatAnimRoot();
        var host = document.querySelector(rootSel);
        var hostWrap = host && host.parentNode ? host.parentNode : host;
        var avEls = $$(rootSel + ' .seat-av[data-sid]');
        var total = land.mode === 30 ? 3000 : 2000;
        if (land.skip) total = 700;
        var per = Math.max(40, Math.round((total * 0.72) / Math.max(1, avEls.length)));
        avEls.forEach(function (el, i) {
          el.style.animationDelay = (i * per) + 'ms';
          el.classList.add('landed');
          setTimeout(function () { el.classList.remove('landed'); }, i * per + 700);
          if (i % 2 === 0) setTimeout(function () { if (el.parentNode) spawnSparkAt(el, 4); }, i * per + 300);
        });
        if (host) burstSparkles(host, 18);
        burstConfetti(hostWrap || host, land.mode === 30 ? 54 : 30);
        SFX.whoosh();
        setTimeout(function () { if (land.mode === 30) SFX.fanfare(); else SFX.win(); }, Math.max(120, total - 1100));
        setTimeout(function () { SFX.pop(); }, Math.max(60, Math.round(per * Math.min(6, avEls.length / 3))));
      }
    }
    /* 2) 체크리스트 체크 반짝이 */
    var sp = state.tools._spark;
    if (sp) {
      state.tools._spark = null;
      if (sp.cls === state.classId) {
        var pre = (state.tools.tvOpen && state.tools.tvScene === 'check') ? '.tv ' : '#view ';
        var el2 = document.querySelector(pre + '[data-chk-id="' + sp.id + '"]');
        if (el2) spawnSparkAt(el2, 7, el2.querySelector('.chk-box'));
      }
    }
    /* 3) 체크리스트 전체 완료 축하 */
    var cel = state.tools._celebrate;
    if (cel) {
      state.tools._celebrate = null;
      if (cel === state.classId) {
        var host = document.querySelector((state.tools.tvOpen && state.tools.tvScene === 'check') ? '.tv .check-stage' : '#view .check-stage');
        if (host) { burstConfetti(host, 54); burstSparkles(host, 18); }
      }
    }
    /* 4) 새 할 일 입력 포커스 유지 */
    if (state.tools._focusCheck) {
      state.tools._focusCheck = false;
      var inp = document.getElementById('checkInput');
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
    }
    /* 5) 책상 배치 편집 — 드래그(그리드 스냅) */
    var Sd = seatState(state.classId);
    if (Sd.edit && Sd.editLayout && state.tools.sub === 'seat') {
      var canv = document.querySelector((state.tools.tvOpen && state.tools.tvScene === 'seat' ? '.tv ' : '#view ') + '.desk-canvas[data-canvas]');
      if (canv) {
        var Ld = Sd.editLayout;
        $$('.desk-pos', canv).forEach(function (el) {
          el.addEventListener('pointerdown', function (ev) {
            if (ev.target.closest && ev.target.closest('.desk-del')) return;
            var did = el.getAttribute('data-desk-id');
            var cr = canv.getBoundingClientRect();
            var sx = ev.clientX, sy = ev.clientY, moved = false;
            try { el.setPointerCapture(ev.pointerId); } catch (e) {}
            function mv(e2) {
              var dx = e2.clientX - sx, dy = e2.clientY - sy;
              if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
              moved = true; el.classList.add('dragging');
              el.style.left = (e2.clientX - cr.left) + 'px';
              el.style.top = (e2.clientY - cr.top) + 'px';
            }
            function up(e2) {
              try { el.releasePointerCapture(ev.pointerId); } catch (e) {}
              el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
              el.classList.remove('dragging');
              if (!moved) return;
              state.tools._deskDragJust = true;
              var cw = cr.width / Ld.cols, ch = cr.height / Ld.rows;
              var gx = Math.round((e2.clientX - cr.left) / cw - 0.5);
              var gy = Math.round((e2.clientY - cr.top) / ch - 0.5);
              gx = Math.max(0, Math.min(Ld.cols - 1, gx)); gy = Math.max(0, Math.min(Ld.rows - 1, gy));
              var occ = Ld.desks.filter(function (x) { return x.id !== did && x.gx === gx && x.gy === gy; })[0];
              if (occ) { toast('그 칸에는 이미 책상이 있어요'); render(); }
              else {
                var dd = Ld.desks.filter(function (x) { return x.id === did; })[0];
                if (dd) { dd.gx = gx; dd.gy = gy; }
                Sd.selDesk = did;
                render();
              }
              setTimeout(function () { state.tools._deskDragJust = false; }, 80);
            }
            el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
          });
        });
      }
    }
    /* 6) 2순위 도구 — 소음계 캔버스 · 맞춤 설문·투표 반응 파티클 · 다 했어요 축하 */
    noiseAfterRender();
    var pburst = state.tools._pollBurst;
    if (pburst) {
      state.tools._pollBurst = null;
      if (pburst.cls === state.classId) {
        var pinTv = state.tools.tvOpen && state.tools.tvScene === 'poll';
        var pStage = document.querySelector((pinTv ? '.tv ' : '#view ') + '.poll-stage');
        var pOpt = pStage ? pStage.querySelector('.poll-opt[data-pidx="' + pburst.idx + '"]') : null;
        if (pStage && pOpt) {
          burstPollAvatars(pStage, pOpt);
          pOpt.classList.add('pop');
          (function (el) { setTimeout(function () { if (el && el.classList) el.classList.remove('pop'); }, 520); })(pOpt);
        }
      }
    }
    var dtile = state.tools._doneTile;
    if (dtile) {
      state.tools._doneTile = null;
      if (dtile.cls === state.classId && dtile.on) {
        var dinTv = state.tools.tvOpen && state.tools.tvScene === 'done';
        var tEl = document.querySelector((dinTv ? '.tv ' : '#view ') + '.done-tile[data-sid="' + dtile.sid + '"]');
        if (tEl) spawnSparkAt(tEl, 8, tEl.querySelector('.dt-badge'));
      }
    }
    var dall = state.tools._doneAll;
    if (dall) {
      state.tools._doneAll = null;
      if (dall === state.classId) {
        var ainTv = state.tools.tvOpen && state.tools.tvScene === 'done';
        var dStage = document.querySelector((ainTv ? '.tv ' : '#view ') + '.done-stage');
        if (dStage) { burstConfetti(dStage, 60); burstSparkles(dStage, 20); }
      }
    }
    /* 2027-01-02 — 학생 참여 3종(우리 반 보드 · 질문·의견함 · 워드클라우드) */
    tools3AfterRender();
    /* v2.7 — 맞춤 설문·투표: 선택지 추가 직후 새 칸에 포커스 */
    if (state.tools._pollFocus) {
      var pf = String(state.tools._pollFocus); state.tools._pollFocus = null;
      if (pf.indexOf('choice:') === 0) {
        var pin = document.querySelector('#view [data-poll-choice="' + pf.slice(7) + '"]');
        if (pin) { try { pin.focus({ preventScroll: true }); } catch (e) {} }
      }
    }
  }

  /* =====================================================================
     타이머 (기존 유지)
     ===================================================================== */
  function timerRemain() {
    var t = state.tools.timer;
    if (!t.running) return t.left;
    return Math.max(0, Math.ceil((t.deadline - Date.now()) / 1000));
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function timerPct() {
    var t = state.tools.timer;
    var left = timerRemain();
    if (!t.total) return 0;
    return Math.max(0, Math.min(1, left / t.total));
  }
  function paintTimer() {
    var t = state.tools.timer;
    var left = timerRemain();
    var txt = fmtTime(left);
    $$('[data-timer-text]').forEach(function (el) { el.textContent = txt; });
    $$('[data-tv-timer]').forEach(function (el) { el.textContent = txt; });
    var pct = timerPct();
    $$('[data-timer-ring]').forEach(function (el) { el.style.strokeDashoffset = String(RING_C * (1 - pct)); });
    $$('[data-timer-bar]').forEach(function (el) { el.style.width = Math.round(pct * 100) + '%'; });
    $$('[data-timer-pct]').forEach(function (el) { el.textContent = Math.round(pct * 100) + '%'; });
  }
  function timerCardHTML() {
    var t = state.tools.timer;
    var left = timerRemain();
    var pct = timerPct();
    var presets = [60, 180, 300, 600];
    var presetHTML = presets.map(function (sec) {
      return '<button type="button" class="preset' + (t.total === sec && !t.running ? ' on' : '') + '" data-action="timer-preset" data-sec="' + sec + '">' + (sec / 60) + '분</button>';
    }).join('');
    var presetsExtra = '<button type="button" class="preset' + (t.total === 30 ? ' on' : '') + '" data-action="timer-preset" data-sec="30">30초</button>';
    return '<section class="card timer-card' + (t.done ? ' done' : '') + (t.running ? ' running' : '') + '" data-timer-card>' +
      '<div class="timer-head"><div><h2 class="timer-title">⏱ 타이머</h2><span class="timer-tag">기본 타이머</span></div>' +
      '<button type="button" class="timer-mute" data-action="timer-mute" aria-pressed="' + (!t.sound) + '">' + (t.sound ? '🔔 소리 켜짐' : '🔕 음소거') + '</button></div>' +
      '<div class="timer-face"><svg viewBox="0 0 220 220" aria-hidden="true">' +
      '<circle class="timer-track" cx="110" cy="110" r="92" fill="none" stroke-width="14"/>' +
      '<circle class="timer-ring" data-timer-ring cx="110" cy="110" r="92" fill="none" stroke-width="14" stroke-linecap="round" style="stroke-dasharray:' + RING_C + ';stroke-dashoffset:' + (RING_C * (1 - pct)) + '"/>' +
      '</svg><div class="timer-center"><div class="timer-time tnum" data-timer-text>' + fmtTime(left) + '</div>' +
      '<div class="timer-sub">' + (t.done ? '시간이 끝났어요!' : '남은 시간') + '</div></div></div>' +
      '<div class="timer-bar"><i data-timer-bar style="width:' + Math.round(pct * 100) + '%"></i></div>' +
      '<div class="timer-presets">' + presetHTML + presetsExtra + '</div>' +
      '<div class="timer-controls">' +
      '<button type="button" class="tbtn ghost" data-action="timer-step" data-dir="-1">− 1분</button>' +
      '<button type="button" class="tbtn primary" data-action="timer-toggle">' + (t.running ? '⏸ 일시정지' : '▶ 시작') + '</button>' +
      '<button type="button" class="tbtn ghost" data-action="timer-plus">+1분</button>' +
      '<button type="button" class="tbtn ghost" data-action="timer-reset">↺ 리셋</button>' +
      '</div>' +
      '<button type="button" class="btn soft timer-tv-btn" data-action="tv-open">' + ICONS.tv + '<span>TV로 보기</span></button>' +
      '</section>';
  }
  function toolTileHTML(tl) {
    var open = state.tools.openCard === tl.id;
    var ico = ICONS[tl.icon] || ICONS.tools;
    return '<button type="button" class="tool-tile' + (open ? ' open' : '') + (tl.sig ? ' sig' : '') + '" data-action="tool-preview" data-tool="' + tl.id + '" aria-expanded="' + open + '">' +
      '<span class="tt-ico">' + ico + '</span>' +
      '<span class="tt-body"><b>' + esc(tl.name) + '</b><span class="tt-meta"><span class="tt-soon">준비 중</span>' + (tl.sig ? '<span class="tt-sig">시그니처</span>' : '') + '</span></span>' +
      (open ? '<span class="tt-sum">' + esc(tl.summary) + '</span>' : '') +
      '</button>';
  }
  function viewTools() {
    var seg = state.tools.seg;
    var sub = state.tools.sub;
    if (!scopeStudents().length) {
      return '<section class="page page-tools">' +
        '<div class="page-head"><div class="ph-left"><h1>교수·학습 도구</h1><span class="page-date">' + esc(curClassName()) + ' · 0명</span></div></div>' +
        '<div class="card fs-card tools-empty" data-card="tools-empty"><div class="ob-badge" aria-hidden="true">🧰</div>' +
        '<h2 class="fs-title">첫 학생을 등록하면 도구가 열려요</h2>' +
        '<p class="fs-sub">자리 바꾸기 · 랜덤 뽑기 · 모둠 만들기 · 체크리스트 · 소음계 · 설문·보드·워드클라우드가 학생 명단으로 움직여요.</p>' +
        '<button type="button" class="btn primary fs-submit" data-tab="students">첫 학생 등록하러 가기</button></div></section>';
    }
    var segHTML = '<div class="seg tool-seg" role="tablist" aria-label="교수·학습 도구">' + TOOL_SEGS.map(function (s) {
      return '<button type="button" role="tab" aria-selected="' + (seg === s.id) + '" class="' + (seg === s.id ? 'on' : '') + '" data-action="tool-seg" data-seg="' + s.id + '">' + s.label + '</button>';
    }).join('') + '</div>';
    var body = '';
    if (seg === 'class') {
      var subTabs = '<div class="subtabs" role="tablist" aria-label="수업 도구">' + TOOL_SUBS.map(function (s) {
        var on = sub === s.id;
        return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="tool-sub" data-sub="' + s.id + '">' + ICONS[s.icon] + '<span>' + s.label + '</span></button>';
      }).join('') + '</div>';
      var live = sub === 'seat' ? seatToolHTML() : sub === 'pick' ? pickToolHTML() : sub === 'check' ? checkToolHTML() : sub === 'noise' ? noiseToolHTML() : sub === 'done' ? doneToolHTML() : timerCardHTML();
      var rest = M.toolCatalog.filter(function (tl) { return DONE_TOOL_IDS.indexOf(tl.id) < 0; });
      body = subTabs + live +
        '<div class="sec-row tool-sec-row"><h2>다른 수업 도구</h2><span class="sec-count">준비 중 ' + rest.length + '개</span></div>' +
        '<div class="tool-grid">' + rest.map(toolTileHTML).join('') + '</div>';
    } else if (seg === 'part') {
      body = partViewHTML();
    } else {
      var clsId = state.classId;
      var sList = studentsOfClass(clsId);
      body = '<div class="card tv-launch"><div class="tvl-badge">' + ICONS.tv + '</div>' +
        '<h2 class="tvl-title">전자칠판 · 터치 TV 모드</h2>' +
        '<div class="tv-chips"><span class="tv-chip-static">전체화면</span><span class="tv-chip-static">큰 글씨</span><span class="tv-chip-static">이름은 켜고 끌 수 있어요</span></div>' +
        '<button type="button" class="btn primary tvl-open" data-action="tv-open">' + ICONS.tv + '<span>전자칠판 TV 열기</span></button></div>' +
        '<div class="card cc-preview"><div class="card-h">TV에 지금 띄우는 것</div><div class="cc-rows">' +
        '<div class="cc-row"><b>타이머</b><span>' + fmtTime(timerRemain()) + ' · 남은 시간</span></div>' +
        '<div class="cc-row"><b>자리 바꾸기</b><span>' + esc(seatLayoutMeta(seatState(clsId).layout).name) + ' 배열 · ' + sList.length + '명</span></div>' +
        '<div class="cc-row"><b>랜덤 뽑기</b><span>남은 ' + pickInfo(clsId).pool.length + '/' + sList.length + '명</span></div>' +
        '<div class="cc-row"><b>체크리스트</b><span>' + checkDoneCount(clsId) + ' 완료</span></div>' +
        '<div class="cc-row"><b>바운시 볼 소음계</b><span>' + noiseBandMeta(NOISE_LIVE.band).emoji + ' ' + noiseBandMeta(NOISE_LIVE.band).label + ' · 집중 ' + fmtTime(Math.ceil(noiseState(clsId).left)) + '</span></div>' +
        '<div class="cc-row"><b>맞춤 설문·투표</b><span>' + (function () { var pi = pollActive(clsId); return pi ? ('“' + esc(pi.question) + '” · ' + pollTotal(pi) + '명 참여') : '설문 없음'; })() + '</span></div>' +
        '<div class="cc-row"><b>다 했어요! 현황판</b><span>' + doneCountOf(clsId) + '/' + sList.length + '명 완료</span></div>' +
        '<div class="cc-row"><b>우리 반 보드</b><span>' + esc(boardState(clsId).topic) + ' · 카드 ' + boardVisible(clsId).length + '장</span></div>' +
        '<div class="cc-row"><b>질문·의견함</b><span>질문 ' + qnaSorted(clsId).filter(function (q) { return !q.hidden; }).length + '개 · 공감 ' + qnaSorted(clsId).reduce(function (n, q) { return n + (q.hidden ? 0 : q.likes); }, 0) + '</span></div>' +
        '<div class="cc-row"><b>워드클라우드</b><span>' + (function () { var ww = cloudDisplay(clsId); return ww.length ? ('낱말 ' + ww.length + '개 · 1등 ' + esc(ww[0].w)) : '낱말 0개'; })() + '</span></div>' +
        '<div class="cc-row"><b>이름</b><span>토글 OFF (아바타만)</span></div></div></div>';
    }
    return '<section class="page page-tools">' +
      '<div class="page-head"><div class="ph-left"><h1>교수·학습 도구</h1><span class="page-date">' + esc(curClassName()) + '</span></div>' +
      '<button type="button" class="sfx-chip' + (state.tools.sfx ? ' on' : '') + '" data-action="tools-sfx" aria-pressed="' + state.tools.sfx + '">' + ICONS[state.tools.sfx ? 'sound' : 'mute'] + '<span>' + (state.tools.sfx ? '효과음 켜짐' : '효과음 음소거') + '</span></button></div>' +
      segHTML + body +
      '</section>';
  }

  /* =====================================================================
     전자칠판 TV 모드 (16:9 전체화면 · 타이머 · 해설 · 자리 · 뽑기 · 체크리스트)
     ===================================================================== */
  var TV_SCENE_TITLE = { timer: '타이머', explain: '1분 해설', seat: '자리 바꾸기', pick: '랜덤 뽑기', check: '교실 체크리스트', noise: '바운시 볼 소음계', poll: '맞춤 설문·투표', done: '다 했어요! 현황판', board: '우리 반 보드', qna: '질문·의견함', cloud: '워드클라우드' };
  function tvSeatSceneHTML() {
    var clsId = state.classId;
    var S = seatState(clsId);
    var list = studentsOfClass(clsId);
    var mission = missionText(clsId);
    return '<div class="tv-center tv-seat-center tv-fit-center"><div class="tv-fit tv-seat-fit">' +
      seatFloorHTML(clsId, 'tv') +
      (mission ? '<div class="tv-mission"><span class="tv-m-kicker">' + esc(missionKicker(S.layout, list.length)) + '</span><span class="tv-m-text">' + esc(mission) + '</span></div>' : '') +
      '</div></div>';
  }
  function tvPickSceneHTML() {
    var clsId = state.classId;
    var info = pickInfo(clsId), P = info.P;
    var scanning = P.stage === 'scan';
    var group = P.mode === 'group';
    var winLine = '';
    if (group && P.stage === 'done' && P.groups.length) {
      winLine = P.groups.length + '모둠 · ' + P.groups.map(function (g) { return g.length + '명'; }).join(' / ');
    } else if (!group && P.stage === 'done' && P.winners.length) {
      winLine = P.winners.map(function (sid) { return tvNameOf(STUD_BY_ID[sid]); }).join(' · ');
    }
    return '<div class="tv-center tv-pick-center">' +
      pickStageHTML(clsId, 'tv') +
      '<div class="tv-pick-foot">' +
      (winLine ? '<span class="tv-pick-win">🎉 ' + esc(winLine) + '</span>' :
        '<span class="tv-pick-hint">남은 친구 <b class="tnum">' + info.pool.length + '</b>/' + info.total + '명' + (info.pool.length ? '' : ' · 오늘 다 뽑았어요!') + '</span>') +
      '<button type="button" class="tv-pick-go" data-action="pick-go"' + (scanning || !info.pool.length ? ' disabled aria-busy="' + scanning + '"' : '') + '>' + (scanning ? '✨ ' + (group ? '모둠 짜는 중…' : '뽑는 중…') : (group ? '🧩 모둠 나누기!' : '✨ 뽑기!')) + '</button>' +
      '</div></div>';
  }
  function tvCheckSceneHTML() {
    return '<div class="tv-center tv-check-center tv-fit-center"><div class="tv-fit">' + checkListHTML(state.classId, 'tv') + '</div></div>';
  }
  function tvModeHTML() {
    if (!state.tools.tvOpen) return '';
    var t = state.tools.timer;
    var left = timerRemain();
    var scene = state.tools.tvScene;
    var center = '';
    var extraActs = '';
    if (scene === 'explain') {
      var a = curAssessment();
      var nos = a ? mostWrongNos(a) : [];
      var lis = nos.map(function (no) {
        var it = a.items.filter(function (x) { return x.no === no; })[0];
        return '<li class="te-item"><span class="te-no tnum">' + no + '번</span><span class="te-prompt">' + (it ? it.prompt : '') + '</span></li>';
      }).join('');
      center = '<div class="tv-center tv-explain"><div class="tv-label">가장 많이 틀린 3문제 · 1분 해설</div><ol class="te-list">' + (lis || '<li class="te-item">해당 문항이 없어요</li>') + '</ol></div>';
    } else if (scene === 'seat') {
      var S = seatState(state.classId);
      var busy = S.phase === 'count' || S.phase === 'shuffle';
      center = tvSeatSceneHTML();
      extraActs = (S.phase === 'shuffle' ? '<button type="button" class="tv-chip amber" data-action="seat-skip">⏭ 바로 결과 보기</button>' : '') +
        '<button type="button" class="tv-chip amber" data-action="seat-shuffle"' + ((busy || S.edit) ? ' disabled' : '') + '>' + (busy ? '섞는 중…' : '🎲 자리 섞기') + '</button>';
    } else if (scene === 'pick') {
      center = tvPickSceneHTML();
    } else if (scene === 'check') {
      center = tvCheckSceneHTML();
    } else if (scene === 'noise') {
      center = tvNoiseSceneHTML();
    } else if (scene === 'poll') {
      center = tvPollSceneHTML();
      extraActs = '<button type="button" class="tv-chip tv-qr-chip" data-action="qr-live-open" data-tool="poll">' + ICONS.qr + '<span>QR 크게 보기</span></button>';
    } else if (scene === 'done') {
      var Dn = doneState(state.classId);
      center = tvDoneSceneHTML();
      extraActs = '<button type="button" class="tv-chip' + (Dn.showNames ? ' amber' : '') + '" data-action="done-names" aria-pressed="' + Dn.showNames + '">👀 이름 ' + (Dn.showNames ? 'ON' : 'OFF') + '</button>';
    } else if (scene === 'board') {
      center = tvBoardSceneHTML();
      extraActs = '<button type="button" class="tv-chip tv-qr-chip" data-action="qr-live-open" data-tool="board">' + ICONS.qr + '<span>QR 크게 보기</span></button>';
    } else if (scene === 'qna') {
      var Qtv = qnaState(state.classId);
      center = tvQnaSceneHTML();
      extraActs = '<button type="button" class="tv-chip' + (Qtv.showAuthors ? ' amber' : '') + '" data-action="qna-authors" aria-pressed="' + Qtv.showAuthors + '">👀 작성자 보기 ' + (Qtv.showAuthors ? 'ON' : 'OFF') + '</button>' +
        '<button type="button" class="tv-chip tv-qr-chip" data-action="qr-live-open" data-tool="qna">' + ICONS.qr + '<span>QR 크게 보기</span></button>';
    } else if (scene === 'cloud') {
      center = tvCloudSceneHTML();
      extraActs = '<button type="button" class="tv-chip" data-action="cloud-shuffle">🔀 다시 섞기</button>' +
        '<button type="button" class="tv-chip tv-qr-chip" data-action="qr-live-open" data-tool="cloud">' + ICONS.qr + '<span>QR 크게 보기</span></button>';
    } else {
      center = '<div class="tv-center">' +
        '<div class="tv-label">' + (t.done ? '시간이 끝났어요!' : '남은 시간') + '</div>' +
        '<div class="tv-timer tnum" data-tv-timer>' + fmtTime(left) + '</div>' +
        '<div class="tv-controls">' +
        '<button type="button" class="tv-btn" data-action="timer-toggle">' + (t.running ? '일시정지' : '시작') + '</button>' +
        '<button type="button" class="tv-btn ghost" data-action="timer-plus">+1분</button>' +
        '<button type="button" class="tv-btn ghost" data-action="timer-reset">리셋</button>' +
        '</div></div>';
    }
    var oldTvScene = scene === 'timer' || scene === 'explain' || scene === 'seat' || scene === 'pick' || scene === 'check';
    return '<div class="tv' + (state.tools.tvChrome ? '' : ' chrome-hidden') + '" data-tv data-scene="' + scene + '">' +
      '<div class="tv-stage" data-tv-stage>' +
      '<div class="tv-chrome tv-top"><span class="tv-brand">전자칠판 · ' + (TV_SCENE_TITLE[scene] || '타이머') + '</span>' +
      '<div class="tv-acts">' + (oldTvScene ? '' : '<button type="button" class="tv-chip" data-action="tv-fullscreen">⛶ 전체화면</button>') + extraActs +
      (oldTvScene ? '<button type="button" class="tv-chip" data-action="tv-names" aria-pressed="' + state.tools.tvNames + '">이름 토글 ' + (state.tools.tvNames ? 'ON' : 'OFF') + '</button>' : '') +
      '<button type="button" class="tv-chip" data-action="tv-close">닫기</button></div></div>' +
      center +
      (oldTvScene ? '<div class="tv-chrome tv-foot">' + (state.tools.tvNames ? '이름 표시' : '번호만 표시') + '</div>' : '') +
      '</div></div>';
  }

  /* =====================================================================
     ④ 수업 설정 (v3 그대로)
     ===================================================================== */
  function ensureSettingsDraft() {
    state.settings.classId = state.classId;
    if (!CLASS_BY_ID[state.settings.classId]) state.settings.classId = M.classes[0].id;
    if (!state.settings.draft) state.settings.draft = clone(configs[state.settings.classId][state.subject].global);
    var d = state.settings.draft;
    var cls = CLASS_BY_ID[state.settings.classId];
    var sc = scopeOf(cls.id);
    d.grade = cls.grade;
    if (sc.semesters.indexOf(Number(d.semester)) < 0) d.semester = sc.semesters[0];
    var units = unitsForClass(cls.id, state.subject, d.semester);
    if (d.unitIdx == null || d.unitIdx < 0 || d.unitIdx >= units.length) d.unitIdx = 0;
    if (!PUB_BY_ID[d.publisher]) d.publisher = M.publishers[0].id;
    if (!(d.semester === 1 || d.semester === 2)) d.semester = sc.semesters[0];
    return d;
  }
  function field(label, cls, inner) { return '<div class="field ' + cls + '"><span>' + label + '</span>' + inner + '</div>'; }
  function selWrap(selHTML) { return '<div class="sel-wrap">' + selHTML + '</div>'; }

  /* ---------- 전과목(5과목) 한 번에 설정 — 마스터 바 (v2.3) ---------- */
  var MASTER_RANGES = [
    { id: 'u1', label: '1단원까지' },
    { id: 'u2', label: '2단원까지' },
    { id: 'open', label: '전부 열기' },
    { id: 'lock', label: '잠그기' }
  ];
  function masterCurrent(clsId) {
    var gset = {}, sset = {}, pset = {};
    M.subjects.forEach(function (sb) {
      var g = configs[clsId][sb.id].global;
      gset[g.grade] = 1; sset[g.semester] = 1; pset[g.publisher] = 1;
    });
    function pick(set) { var ks = Object.keys(set); return ks.length > 1 ? 'mix' : ks[0]; }
    return { grade: pick(gset), semester: pick(sset), publisher: pick(pset) };
  }

  function masterBarHTML(clsId) {
    var cur = masterCurrent(clsId);
    var sel = state.settings.masterSel || {};
    var cls = CLASS_BY_ID[clsId] || M.classes[0];
    var curGrade = sel.grade != null ? sel.grade : cur.grade;
    var curSem = sel.semester != null ? sel.semester : cur.semester;
    var curPub = sel.publisher != null ? sel.publisher : cur.publisher;
    var sc = scopeOf(clsId);
    var lim = sc.unitLimit === 'all' ? 99 : Number(sc.unitLimit) || 99;
    var gradeOpts = '';
    if (curGrade === 'mix') gradeOpts += '<option value="mix" selected>혼합</option>';
    gradeOpts += '<option value="' + cls.grade + '"' + (String(curGrade) === String(cls.grade) ? ' selected' : '') + '>' + cls.grade + '학년</option>';
    var semOpts = '';
    if (curSem === 'mix') semOpts += '<option value="mix" selected>혼합</option>';
    [1, 2].forEach(function (v) {
      var allowed = semesterAllowed(clsId, v);
      semOpts += '<option value="' + v + '"' + (String(curSem) === String(v) ? ' selected' : '') + (allowed ? '' : ' disabled') + '>' + v + '학기' + (allowed ? '' : ' (이 학급 범위 밖)') + '</option>';
    });
    var pubOpts = '';
    if (curPub === 'mix') pubOpts += '<option value="mix" selected>혼합</option>';
    pubOpts += M.publishers.map(function (p) {
      return '<option value="' + p.id + '"' + (curPub === p.id ? ' selected' : '') + '>' + p.name + '</option>';
    }).join('');
    var rangeBtns = MASTER_RANGES.map(function (r) {
      var blocked = (r.id === 'u2' && lim < 2) || (r.id === 'open' && lim < 99);
      var on = sel.range === r.id && !blocked;
      return '<button type="button" class="mrange-btn' + (on ? ' on' : '') + '" data-master-range="' + r.id + '" aria-pressed="' + on + '"' + (blocked ? ' disabled title="이 학급은 ' + esc(scopeLabel(clsId)) + ' 까지만 열려 있어요"' : '') + '>' + r.label + '</button>';
    }).join('');
    var limNote = lim < 99 ? '<div class="mb-limit-note">이 학급 진도 범위는 <b>' + esc(scopeLabel(clsId)) + '</b>예요 · 그 밖의 범위 버튼은 잠겨 있어요</div>' : '';
    return '<section class="card master-bulk-card" data-table="teacher_class_config_bulk">' +
      '<div class="oc-head"><h2>전과목(5과목) 한 번에 설정</h2><span class="oc-meta">국·수·사·과·영 · 별빛 항해록은 자체 설정 유지</span></div>' +
      '<div class="mb-grid">' +
      field('학년', 'c4 mb-f', selWrap('<select class="sel" data-master-sel="grade" aria-label="전과목 학년">' + gradeOpts + '</select>')) +
      field('학기', 'c4 mb-f', selWrap('<select class="sel" data-master-sel="semester" aria-label="전과목 학기">' + semOpts + '</select>')) +
      field('출판사', 'c4 mb-f', selWrap('<select class="sel" data-master-sel="publisher" aria-label="전과목 출판사">' + pubOpts + '</select>')) +
      '</div>' +
      '<div class="mb-range-row"><span class="mb-label">범위</span><div class="mb-range" role="group" aria-label="전과목 범위">' + rangeBtns + '</div></div>' +
      limNote +
      '<button type="button" class="btn primary mb-apply" data-action="master-apply">5과목에 한 번에 적용</button>' +
      '</section>';
  }

  function masterApply() {
    var clsId = settingsClassId();
    var cls = CLASS_BY_ID[clsId];
    if (!cls) return;
    var sel = state.settings.masterSel || {};
    if (!sel.range && !sel.semester && !sel.publisher) { toast('바꿀 항목(학기·출판사·범위)을 먼저 골라 주세요'); return; }
    var sc = scopeOf(clsId);
    var lim = sc.unitLimit === 'all' ? 99 : Number(sc.unitLimit) || 99;
    var locked = 0, opened = 0;
    if (sel.range === 'lock' || sel.range === 'open') {
      M.subjects.forEach(function (sb) {
        M.modules.forEach(function (m) {
          if (m.key === 'angae') return;
          var en = configs[clsId][sb.id].modules[m.key].enabled;
          if (sel.range === 'lock' && en) locked++;
          if (sel.range === 'open' && !en) opened++;
        });
      });
      if (sel.range === 'lock') {
        askConfirm({
          key: 'master-range', danger: true, okLabel: '잠그기',
          title: '5과목 콘텐츠를 잠글까요?',
          lines: ['대상 · ' + esc(cls.name) + ' · 국·수·사·과·영 5과목', '꺼지는 모듈 · <b>' + locked + '개</b> (켜져 있던 학습 지도·꼬마 선생님·무한의 탑·아케이드)', '별빛 항해록은 자체 설정이라 그대로예요', '적용 뒤 화면 위 <b>되돌리기 배너</b>로 언제든 되돌릴 수 있어요'],
          note: '잠그면 아이들 화면에서 그 모듈이 보이지 않아요.'
        });
        return;
      }
      askConfirm({
        key: 'master-range', okLabel: '전부 열기',
        title: '5과목 콘텐츠를 전부 열까요?',
        lines: ['대상 · ' + esc(cls.name) + ' · 5과목', '새로 켜지는 모듈 · <b>' + opened + '개</b>', '단원 범위도 마지막 단원까지 열려요', '적용 뒤 <b>되돌리기 배너</b>로 되돌릴 수 있어요']
      });
      return;
    }
    doMasterApply();
  }
  function doMasterApply() {
    var clsId = settingsClassId();
    var cls = CLASS_BY_ID[clsId];
    if (!cls) return;
    var sel = state.settings.masterSel || {};
    var prev = { clsId: clsId, subs: {} };
    M.subjects.forEach(function (sb) { prev.subs[sb.id] = clone(configs[clsId][sb.id]); });
    var any = false;
    M.subjects.forEach(function (sb) {
      var cfg = configs[clsId][sb.id];
      var g = cfg.global;
      if (sel.semester && sel.semester !== 'mix' && semesterAllowed(clsId, sel.semester)) { g.semester = Number(sel.semester); any = true; }
      if (sel.publisher && sel.publisher !== 'mix' && PUB_BY_ID[sel.publisher]) { g.publisher = sel.publisher; any = true; }
      g.grade = cls.grade;
      var units = unitsForClass(clsId, sb.id, g.semester);
      g.unitIdx = Math.max(0, Math.min(Number(g.unitIdx) || 0, Math.max(0, units.length - 1)));
      if (sel.range === 'u1') { g.unitIdx = 0; any = true; }
      else if (sel.range === 'u2') { g.unitIdx = Math.min(1, Math.max(0, units.length - 1)); any = true; }
      else if (sel.range === 'open') { g.unitIdx = Math.max(0, units.length - 1); any = true; }
      if (sel.range) {
        any = true;
        M.modules.forEach(function (m) {
          if (m.key === 'angae') return; /* 별빛 항해록 8성좌/40테마는 독립 제어 유지 */
          var c = cfg.modules[m.key];
          if (sel.range === 'open' || sel.range === 'lock') c.enabled = sel.range === 'open';
          else c.unitIdx = null;
        });
      }
    });
    if (!any) { toast('바꿀 항목을 먼저 골라 주세요'); return; }
    var changedSubj = 0, changedMods = 0, bits = [];
    M.subjects.forEach(function (sb) {
      var now = configs[clsId][sb.id], was = prev.subs[sb.id];
      if (JSON.stringify(now) === JSON.stringify(was)) { bits.push({ subj: sb.name, off: true, text: sb.name + ' · 그대로' }); return; }
      changedSubj++;
      var m = 0;
      M.modules.forEach(function (mm) { if (JSON.stringify(now.modules[mm.key]) !== JSON.stringify(was.modules[mm.key])) m++; });
      changedMods += m;
      var u = unitsForClass(clsId, sb.id, now.global.semester);
      var un = u[Math.max(0, Math.min(u.length - 1, now.global.unitIdx))] || '';
      bits.push({ subj: sb.name, off: false, text: sb.name + ' · ' + now.global.semester + '학기 ' + (Number(now.global.unitIdx) + 1) + '단원 ' + un + ' · ' + pubName(now.global.publisher) + ' · 모듈 ' + m + '개' });
    });
    if (!changedSubj) { toast('바뀐 설정이 없어요 · 범위나 학기·출판사를 확인해 주세요'); render(); return; }
    state.settings.masterUndo = prev;
    state.settings.masterBanner = { clsId: clsId, at: nowShort(), changedSubj: changedSubj, changedMods: changedMods, bits: bits };
    state.settings.masterSel = {};
    state.settings.draft = null;
    render();
    toastUndo('5과목에 적용 · ' + changedSubj + '과목 · 바뀐 모듈 ' + changedMods + '개', '되돌리기', undoMasterApply, 10000);
    /* 실서버 0076 연결 지점 — 매핑된 반이면 patch_global 로 학년·학기·주과목·출판사 5종을 서버에 반영 */
    try {
      var SS = srv();
      var cu = SS && SS.classUuid ? SS.classUuid(clsId) : null;
      if (SS && cu) {
        var pubs = {};
        M.subjects.forEach(function (sb2) { pubs[sb2.id] = configs[clsId][sb2.id].global.publisher; });
        var sem = Number(configs[clsId][state.subject].global.semester) || 1;
        SS.api.applyControlCommand([cu], { type: 'patch_global', set: { grade: cls.grade, semester: sem, mainSubject: state.subject, publishers: pubs } }, 'master-' + clsId + '-' + Date.now(), '교사실 5과목 일괄 정렬', 'console', null);
      }
    } catch (e) {}
  }

  function undoMasterApply() {
    var u = state.settings.masterUndo;
    if (!u) return;
    Object.keys(u.subs).forEach(function (sid) { configs[u.clsId][sid] = u.subs[sid]; });
    state.settings.masterUndo = null;
    state.settings.masterBanner = null;
    state.settings.draft = null;
    render();
    toast('5과목 설정을 방금 전으로 되돌렸어요');
  }

  function presetCardHTML(clsId) {
    var preset = state.master.presets[clsId];
    var info = preset
      ? '<span class="preset-info"><b>간편 프리셋</b><small>저장됨 · ' + esc(preset.at) + ' · 5과목</small></span>' +
        '<span class="preset-acts"><button type="button" class="btn soft sm" data-action="master-preset-load">불러오기</button>' +
        '<button type="button" class="btn soft sm preset-del" data-action="master-preset-del">삭제</button></span>'
      : '<span class="preset-info"><b>간편 프리셋</b><small>지금 이 반 5과목 설정을 저장해 두고 나중에 그대로 불러와요</small></span>' +
        '<button type="button" class="btn soft sm" data-action="master-preset-save">지금 이 반 설정 저장</button>';
    return '<section class="card preset-card" data-table="teacher_class_config_bulk">' +
      '<div class="preset-row">' + info + '</div></section>';
  }

  function viewSettings() {
    var d = ensureSettingsDraft();
    var clsId = settingsClassId();
    var subj = state.subject;
    var units = unitsForClass(clsId, subj, d.semester);
    var cfg = configs[clsId][subj];
    var showKlass = false;

    var subjectField = field('과목', 'c4', selWrap('<select class="sel" data-bulk="subject" aria-label="과목">' + M.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === subj ? ' selected' : '') + '>' + s.name + '</option>';
    }).join('') + '</select>'));
    var gradeField = field('학년', 'c4', selWrap('<select class="sel" data-bulk="grade" aria-label="학년" title="학급 학년으로 고정"><option value="' + d.grade + '">' + d.grade + '학년</option></select>'));
    var semField = field('학기', 'c4 sem-field', '<div class="seg">' + [1, 2].map(function (v) {
      var allowed = semesterAllowed(clsId, v);
      return '<button type="button" class="' + (Number(d.semester) === v ? 'on' : '') + '" data-bulk-seg="semester" data-val="' + v + '"' + (allowed ? '' : ' disabled title="이 학급은 ' + esc(scopeLabel(clsId)) + ' 까지만 열려 있어요"') + '>' + v + '학기</button>';
    }).join('') + '</div>');
    var unitField = field('단원', 'c6', selWrap('<select class="sel" data-bulk="unitIdx" aria-label="단원">' + units.map(function (u, i) {
      return '<option value="' + i + '"' + (Number(d.unitIdx) === i ? ' selected' : '') + '>' + (i + 1) + '단원 · ' + esc(u) + '</option>';
    }).join('') + '</select>'));
    var pubField = field('출판사', 'c6 half-right', '<div class="seg">' + M.publishers.map(function (p) {
      return '<button type="button" class="' + (d.publisher === p.id ? 'on' : '') + '" data-bulk-seg="publisher" data-val="' + p.id + '">' + p.name + '</button>';
    }).join('') + '</div>');

    var banner = state.settings.banners[clsId + ':' + subj];
    var bannerHTML = banner ? '<div class="applied"><span class="ap-ico">' + ICONS.check + '</span><span class="grow">' + esc(banner.text) + '</span><button type="button" data-action="bulk-undo">되돌리기</button></div>' : '';

    var inh = 0, cust = 0, selfN = 0, off = 0;
    M.modules.forEach(function (m) {
      var c = cfg.modules[m.key];
      if (!c.enabled) off++;
      else if (m.key === 'angae') selfN++;
      else if (moduleIsCustom(clsId, cfg, subj, m.key)) cust++;
      else inh++;
    });
    var countText = '일괄 ' + inh + ' · 개별 ' + cust + (selfN ? ' · 자체 ' + selfN : '') + (off ? ' · 꺼짐 ' + off : '');

    var flashAll = state.settings.flashAll && (Date.now() - state.settings.flashAll < 950);
    var cards = M.modules.map(function (m) { return modCardHTML(clsId, subj, m.key, flashAll); }).join('');

    var summaryNote = '<div class="opt-line"><b>요약 알림</b><span class="opt-state">기본 OFF</span><span class="opt-desc">학부모가 직접 켠 경우에만 밤 9시 이후 1건 · 푸시 알림 없음 · 앱에 들어와서 확인해요</span></div>';
    var mb = state.settings.masterBanner;
    var masterBannerHTML = (mb && mb.clsId === clsId)
      ? '<div class="applied master-applied" data-master-banner><span class="ap-ico">' + ICONS.check + '</span><span class="grow"><b>5과목에 적용됨 · ' + esc(curClassName()) + '</b> · 바뀐 모듈 ' + mb.changedMods + '개<small>' + mb.bits.filter(function (b) { return !b.off; }).map(function (b) { return esc(b.text); }).join(' / ') + '</small></span><button type="button" data-action="master-undo">되돌리기</button></div>'
      : '';
    /* 보너스: '개발자 · DB 저장 JSON' 은 일반 교사 화면에서 숨기고 ?debug=1 일 때만 보여 준다 */
    var devHTML = summaryNote + (DEBUG_ON ? '<div class="dev"><button type="button" class="dev-toggle" data-action="toggle-dev">개발자 · DB 저장 JSON</button>' +
      (state.settings.devOpen ? '<pre class="dev-pre">' + esc(JSON.stringify(contractJSON(clsId, subj), null, 2)) + '</pre>' : '') + '</div>' : '');

    return '<section class="page page-settings">' +
      '<div class="page-head"><div class="ph-left"><h1>수업 설정</h1><span class="page-date">' + esc(curClassName()) + ' · 지금 과목 <b>' + esc(subjectName(subj)) + '</b></span></div>' +
      subjectSegHTML() + '</div>' +
      '<div class="scope-row"><span class="scope-chip">진도 범위 · ' + esc(scopeLabel(clsId)) + '</span><span class="scope-now">지금 <b>' + esc(subjectName(subj)) + '</b> 설정을 보고 있어요 — 위 과목 버튼으로 과목을 바꿔요</span></div>' +
      masterBannerHTML +
      masterBarHTML(clsId) +
      presetCardHTML(clsId) +
      '<div class="card bulk-card">' +
      '<h2 class="sec-title">일괄 정렬 <span class="sl-subj">' + esc(subjectName(subj)) + '</span></h2>' +
      '<div class="bulk-grid' + (showKlass ? ' has-klass' : '') + '">' + subjectField + gradeField + semField + unitField + pubField + '</div>' +
      '<button type="button" class="btn primary bulk-btn" data-action="bulk-apply">지금 과목(' + esc(subjectName(subj)) + ')에 적용</button>' +
      '</div>' +
      bannerHTML +
      '<div class="sec-row"><h2>개별 정렬</h2><span class="sec-count tnum">' + countText + '</span></div>' +
      '<div class="mods">' + cards + '</div>' +
      devHTML +
      '</section>';
  }

  function modCardHTML(clsId, subj, key, flash) {
    var m = MOD_BY_KEY[key];
    var cfg = configs[clsId][subj];
    var c = cfg.modules[key];
    var eff = moduleEff(clsId, cfg, subj, key);
    var custom = moduleIsCustom(clsId, cfg, subj, key);
    var units = unitsForClass(clsId, subj, cfg.global.semester);
    var isAngae = key === 'angae';

    var badge;
    if (!c.enabled) badge = '<span class="badge off">꺼짐</span>';
    else if (isAngae) badge = '<span class="badge self">자체 설정</span>';
    else if (custom) badge = '<span class="badge custom">개별 수정됨</span>';
    else badge = '<span class="badge inherit">일괄 정렬</span>';

    var sum, reset = '', ctrl;
    if (isAngae) {
      sum = angaeBandName(c.gradeBand) + ' 밴드 · ' + angaeOpenName(c.openMode) + ' · ' + c.constellationMax + '성좌 · ' + c.startDate + ' 시작';
      var bandSeg = '<div class="mini ctl-band"><span>학년 밴드</span><div class="seg seg-sm">' + ANGAE_BANDS.map(function (b) {
        return '<button type="button" class="' + (c.gradeBand === b.id ? 'on' : '') + '" data-mod-seg="angae" data-field="gradeBand" data-val="' + b.id + '">' + b.name + '</button>';
      }).join('') + '</div></div>';
      var openSeg = '<div class="mini ctl-open"><span>개방</span><div class="seg seg-sm">' + ANGAE_OPEN.map(function (o) {
        return '<button type="button" class="' + (c.openMode === o.id ? 'on' : '') + '" data-mod-seg="angae" data-field="openMode" data-val="' + o.id + '">' + o.name + '</button>';
      }).join('') + '</div></div>';
      var maxStep = '<div class="mini ctl-max"><span>열린 성좌</span><div class="stepper">' +
        '<button type="button" data-mod-step="angae" data-field="constellationMax" data-dir="-1" aria-label="열린 성좌 줄이기">−</button>' +
        '<b class="tnum">' + c.constellationMax + '</b>' +
        '<button type="button" data-mod-step="angae" data-field="constellationMax" data-dir="1" aria-label="열린 성좌 늘리기">+</button></div></div>';
      var dateField = '<div class="mini ctl-date"><span>시작일</span><input class="sel tnum date-in" type="text" inputmode="numeric" maxlength="10" data-mod-date="angae" data-field="startDate" value="' + esc(c.startDate) + '" aria-label="시작일"></div>';
      var dailyStep = '<div class="mini ctl-daily"><span>하루 관문</span><div class="stepper">' +
        '<button type="button" data-mod-step="angae" data-field="dailyEntries" data-dir="-1" aria-label="하루 관문 줄이기">−</button>' +
        '<b class="tnum">' + c.dailyEntries + '</b>' +
        '<button type="button" data-mod-step="angae" data-field="dailyEntries" data-dir="1" aria-label="하루 관문 늘리기">+</button></div></div>';
      ctrl = '<div class="mod-ctrl angae-ctrl">' + bandSeg + openSeg + maxStep + dateField + dailyStep + '</div>';
    } else {
      sum = eff.grade + '학년 ' + eff.semester + '학기 · ' + (eff.unitIdx + 1) + '단원 ' + eff.unitName + ' · ' + pubName(eff.publisher);
      reset = (c.enabled && custom) ? '<button type="button" class="mod-reset" data-mod-reset="' + key + '">되돌리기</button>' : '';
      var curUnitIdx = c.unitIdx == null ? cfg.global.unitIdx : c.unitIdx;
      var unitSel = '<div class="mini ctl-unit"><span>단원</span>' + selWrap('<select class="sel" data-mod-unit="' + key + '" aria-label="' + esc(m.name) + ' 단원">' +
        units.map(function (u, i) {
          return '<option value="' + i + '"' + (Number(curUnitIdx) === i ? ' selected' : '') + '>' + (i + 1) + '단원 · ' + esc(u) + '</option>';
        }).join('') + '</select>') + '</div>';
      var knob = '';
      if (m.ctl === 'stepper') {
        knob = '<div class="mini ctl-knob"><span>' + m.ctlLabel + '</span><div class="stepper">' +
          '<button type="button" data-mod-step="' + key + '" data-dir="-1" aria-label="' + esc(m.ctlLabel) + ' 줄이기">−</button>' +
          '<b class="tnum">' + c[m.ctlKey] + '</b>' +
          '<button type="button" data-mod-step="' + key + '" data-dir="1" aria-label="' + esc(m.ctlLabel) + ' 늘리기">+</button></div></div>';
      } else if (m.ctl === 'seg') {
        knob = '<div class="mini ctl-knob"><span>' + m.ctlLabel + '</span><div class="seg seg-sm">' + m.options.map(function (o) {
          return '<button type="button" class="' + (c[m.ctlKey] === o.id ? 'on' : '') + '" data-mod-seg="' + key + '" data-field="' + m.ctlKey + '" data-val="' + o.id + '">' + o.name + '</button>';
        }).join('') + '</div></div>';
      }
      if (key === 'arcade') {
        var games = '<div class="arc-games">' + M.arcadeGames.map(function (g) {
          return '<div class="arc-game"><div class="arc-no">' + g.no + '</div><div class="arc-name" title="' + esc(g.name) + '">' + esc(g.name) + '</div><span class="arc-unit" title="' + esc(eff.unitName) + '">' + esc(eff.unitName) + '</span></div>';
        }).join('') + '</div>';
        ctrl = '<div class="arc-row">' + unitSel + games + '</div>';
      } else {
        ctrl = '<div class="mod-ctrl">' + unitSel + knob + '</div>';
      }
    }

    return '<article class="mod-card' + (isAngae ? ' self-card' : '') + (c.enabled ? '' : ' is-off') + (flash ? ' flash' : '') + '" data-mod="' + key + '">' +
      '<div class="mod-head"><div class="mod-title"><h3>' + esc(m.name) + '</h3>' + badge + '</div>' +
      '<button type="button" class="switch" role="switch" aria-checked="' + c.enabled + '" aria-label="' + esc(m.name) + ' 켜기" data-mod-toggle="' + key + '"></button></div>' +
      '<div class="mod-body"><div class="mod-sum-row"><p class="mod-sum">' + esc(sum) + '</p>' + reset + '</div>' + ctrl + '</div>' +
      '</article>';
  }

  function contractJSON(clsId, subj) {
    var cls = CLASS_BY_ID[clsId];
    var cfg = configs[clsId][subj];
    var g = cfg.global;
    var units = unitsForClass(clsId, subj, g.semester);
    var mods = {};
    M.modules.forEach(function (m) {
      var c = cfg.modules[m.key];
      if (m.key === 'angae') {
        mods.angae = { enabled: c.enabled, gradeBand: c.gradeBand, openMode: c.openMode, constellationMax: c.constellationMax, startDate: c.startDate, dailyEntries: c.dailyEntries };
        return;
      }
      var eff = moduleEff(clsId, cfg, subj, m.key);
      var custom = moduleIsCustom(clsId, cfg, subj, m.key);
      var o = { enabled: c.enabled, mode: custom ? 'custom' : 'inherit', unit_index: c.unitIdx == null ? null : c.unitIdx, unit: eff.unitName };
      if (m.ctl === 'stepper' || m.ctl === 'seg') o[m.ctlKey] = c[m.ctlKey];
      if (m.key === 'arcade') o.games = M.arcadeGames.map(function (g2) { return g2.id; });
      mods[JSON_KEY[m.key]] = o;
    });
    return {
      contract: 'ysystem.teacher.classConfig/v1',
      table: 'teacher_class_config',
      schema: '0075+',
      class_id: cls.id, class_name: cls.name, subject: subj,
      subject_enum: ['kor', 'math', 'soc', 'sci', 'eng'],
      publisher_enum: ['icream', 'chunjae', 'common'],
      updated_at: new Date().toISOString(),
      curriculum_scope: scopeLabel(clsId),
      global: { grade: g.grade, semester: g.semester, unit_index: g.unitIdx, unit: units[g.unitIdx], publisher: g.publisher },
      modules: mods
    };
  }

  /* =====================================================================
     0076 class_control 실시간 배선 — 교사실 수업 설정 → 학생실 student_pull(30초) 반영
     ---------------------------------------------------------------------
     · 4곳(toggleModule · stepModule · setModSeg · applyBulk)의 로컬 변경을
       apply_control_command RPC(set_content · patch_module · set_adventure · patch_global)로 저장한다.
     · 실계정 모드(liveServer())에서만 RPC 를 보낸다 — 데모/목 흐름은 기존 로컬 동작 그대로.
     · 실계정: 응답 성공(results[이 반].ok === true) 뒤에만 저장 성공 토스트 · 실패하면 로컬을 되돌리고 안내.
     · 0076 modes.content 허용 키는 map·lt·tower·adventure·our 5개뿐 —
       Y 아케이드(arcade)처럼 서버 키가 없는 모듈은 실계정에서 not_ready 로 막고 거짓 성공을 띄우지 않는다.
     ===================================================================== */
  var CT_MODULE = {
    map:    { srv: 'learningMap',   content: 'map',       label: '배움 지도' },
    lt:     { srv: 'littleTeacher', content: 'lt',        label: '꼬마 선생님' },
    tower:  { srv: 'tower',         content: 'tower',     label: '무한의 탑' },
    angae:  { srv: 'adventure',     content: 'adventure', label: '별빛 항해록' },
    arcade: { srv: null,            content: null,        label: 'Y 아케이드' }
  };
  /* 교사실 난이도(easy/normal/hard) → 0076 littleTeacher.difficulty(basic/standard/advanced) */
  var CT_LT_DIFF = { easy: 'basic', normal: 'standard', hard: 'advanced' };
  var CT_OPS = {};
  function ctOpBegin(key) { CT_OPS[key] = (CT_OPS[key] || 0) + 1; return CT_OPS[key]; }
  function ctOpCurrent(key, seq) { return CT_OPS[key] === seq; }
  function ctModuleMeta(key) { return CT_MODULE[key] || null; }
  function ctNotReady(key) {
    var meta = ctModuleMeta(key);
    return (meta ? meta.label : String(key)) + '는 아직 서버로 저장할 수 없어요 · 준비 중이에요';
  }
  /* 교사실 단원 index(0부터) → 0075 unit_id(curr_g{3-6}_s{1-2}_{kor|math|soc|sci|eng}_NN) */
  function ctUnitId(grade, semester, subj, unitIdx) {
    var g = Number(grade), s = Number(semester), n = Number(unitIdx) + 1;
    if (!(g >= 3 && g <= 6) || (s !== 1 && s !== 2) || !(n >= 1 && n <= 99)) return null;
    return 'curr_g' + g + '_s' + s + '_' + subj + '_' + (n < 10 ? '0' + n : String(n));
  }
  function ctIdemKey(clsId, tag) {
    var r = Math.floor(Math.random() * 0x7fffffff).toString(36);
    return ('ctl-' + String(tag || 'x') + '-' + String(clsId || '').slice(0, 8) + '-' + Date.now().toString(36) + '-' + r).slice(0, 120);
  }
  /* apply_control_command 호출 — 응답의 이 반 결과까지 확인해 { ok:true, res, result } | { ok:false, code, message } 로 돌려준다 */
  function ctApply(clsId, command, instruction, done) {
    var S = srv();
    var cu = S && typeof S.classUuid === 'function' ? S.classUuid(clsId) : null;
    if (!S || !S.api || typeof S.api.applyControlCommand !== 'function') {
      done({ ok: false, code: 'not_ready', message: '' });
      return;
    }
    if (!cu) { done({ ok: false, code: 'unmapped', message: '이 학급은 아직 서버 학급과 연결되지 않았어요.' }); return; }
    var p;
    try {
      p = S.api.applyControlCommand([cu], command, ctIdemKey(clsId, command && command.type), instruction || null, 'console', null);
    } catch (e) {
      p = { ok: false, code: 'network_error', message: '' };
    }
    Promise.resolve(p).then(function (res) {
      if (res && res.ok === true && Array.isArray(res.results)) {
        var mine = null;
        res.results.forEach(function (r) {
          if (r && r.class_id && String(r.class_id).toLowerCase() === String(cu).toLowerCase()) mine = r;
        });
        if (mine && mine.ok === true) { done({ ok: true, res: res, result: mine }); return; }
        if (mine) { done({ ok: false, code: mine.code || 'error', message: mine.message || '' }); return; }
      }
      var bad = (res && typeof res === 'object') ? res : { ok: false, code: 'invalid_response', message: '' };
      if (bad.ok === true) bad = { ok: false, code: 'invalid_response', message: '' };
      done(bad);
    }, function () { done({ ok: false, code: 'network_error', message: '' }); });
  }
  function ctFailToast(res) {
    return '저장하지 못해 되돌렸어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요');
  }
  function ctOkToast(text) {
    return text + ' · 저장했어요 · 학생 화면에 곧 반영돼요';
  }

  function applyBulk() {
    var clsId = settingsClassId(), subj = state.subject;
    var d = ensureSettingsDraft();
    if (!CLASS_BY_ID[clsId]) return;
    var cfg = configs[clsId][subj];
    var units = unitsForClass(clsId, subj, d.semester);
    var unitIdx = Math.max(0, Math.min(units.length - 1, Number(d.unitIdx)));
    var prev = clone(cfg);
    var prevBanner = state.settings.banners[clsId + ':' + subj] || null;
    var mods = defaultModules(subj, Number(d.grade));
    mods.angae = prev.modules.angae;
    M.modules.forEach(function (m) { mods[m.key].enabled = prev.modules[m.key].enabled; });
    cfg.global = { grade: Number(d.grade), semester: Number(d.semester), unitIdx: unitIdx, publisher: d.publisher };
    cfg.modules = mods;
    state.settings.draft = clone(cfg.global);
    state.settings.banners[clsId + ':' + subj] = {
      text: CLASS_BY_ID[clsId].name + ' · ' + cfg.global.grade + '학년 ' + cfg.global.semester + '학기 · ' + (unitIdx + 1) + '단원 ' + units[unitIdx] + ' · ' + pubName(d.publisher) + ' — 단원 정렬 완료 (별빛 항해록은 자체 설정)',
      prev: prev
    };
    state.settings.flashAll = Date.now();
    render();
    var flashOff = function () { setTimeout(function () { $$('.mod-card').forEach(function (c) { c.classList.remove('flash'); }); }, 950); };
    if (!liveServer()) {
      toast('4개 콘텐츠 정렬 완료');
      flashOff();
      return;
    }
    /* 실계정 — patch_global 로 학년·학기·주과목·출판사·단원을 서버(class_control)에 저장 */
    var grade = Number(cfg.global.grade), sem = Number(cfg.global.semester);
    var set = { grade: grade, semester: sem, mainSubject: subj, publishers: {}, units: {} };
    set.publishers[subj] = d.publisher;
    var unitId = ctUnitId(grade, sem, subj, unitIdx);
    if (unitId) set.units[subj] = unitId;
    var cmd = { type: 'patch_global', set: set };
    var fieldKey = clsId + '|bulk';
    var op = ctOpBegin(fieldKey);
    ctApply(clsId, cmd, '교사실 수업 설정 · ' + subjectName(subj) + ' 일괄 정렬', function (res) {
      if (!ctOpCurrent(fieldKey, op)) return;
      if (res.ok) { toast(ctOkToast('4개 콘텐츠 정렬 완료')); flashOff(); return; }
      if (configs[clsId]) configs[clsId][subj] = prev;
      if (prevBanner) state.settings.banners[clsId + ':' + subj] = prevBanner;
      else delete state.settings.banners[clsId + ':' + subj];
      state.settings.draft = clone(prev.global);
      state.settings.flashAll = 0;
      render();
      toast(ctFailToast(res));
    });
  }
  function undoBulk() {
    var clsId = settingsClassId(), subj = state.subject;
    var b = state.settings.banners[clsId + ':' + subj];
    if (!b) return;
    configs[clsId][subj] = b.prev;
    delete state.settings.banners[clsId + ':' + subj];
    state.settings.draft = clone(configs[clsId][subj].global);
    render();
    toast('되돌렸어요');
  }
  function toggleModule(key) {
    var clsId = settingsClassId(), subj = state.subject;
    var cfg = configs[clsId][subj];
    var live = liveServer();
    var meta = ctModuleMeta(key);
    if (live && (!meta || !meta.content)) { toast(ctNotReady(key)); return; }
    var prev = !!cfg.modules[key].enabled;
    var next = !prev;
    cfg.modules[key].enabled = next;
    render();
    if (!live) return;
    /* 실계정 — set_content 로 이 모듈 켜짐/꺼짐을 서버(class_control.modes.content)에 저장 */
    var cmd = { type: 'set_content', content: {} };
    cmd.content[meta.content] = next;
    var fieldKey = clsId + '|content:' + meta.content;
    var op = ctOpBegin(fieldKey);
    ctApply(clsId, cmd, '교사실 수업 설정 · ' + meta.label + ' ' + (next ? '켜기' : '끄기'), function (res) {
      if (!ctOpCurrent(fieldKey, op)) return;
      if (res.ok) { toast(ctOkToast(meta.label + (next ? ' 켬' : ' 끔'))); return; }
      var cur = configs[clsId] && configs[clsId][subj] && configs[clsId][subj].modules[key];
      if (cur) cur.enabled = prev;
      render();
      toast(ctFailToast(res));
    });
  }
  function resetModule(key) {
    var cfg = configs[settingsClassId()][state.subject];
    var def = defaultModules(state.subject, cfg.global.grade)[key];
    def.enabled = cfg.modules[key].enabled;
    cfg.modules[key] = def;
    render();
  }
  function stepModule(key, dir, field) {
    var clsId = settingsClassId(), subj = state.subject;
    var cfg = configs[clsId][subj];
    var c = cfg.modules[key];
    var live = liveServer();
    var modMeta = ctModuleMeta(key);
    if (live && (!modMeta || !modMeta.srv)) { toast(ctNotReady(key)); return; }
    var f, min, max, step;
    if (key === 'angae') {
      f = field; step = 1;
      var meta = ANGAE_NUM[f];
      if (!meta) return;
      min = meta.min; max = meta.max;
    } else {
      var m = MOD_BY_KEY[key];
      if (!m || m.ctl !== 'stepper') return;
      f = m.ctlKey; min = m.min; max = m.max; step = m.step;
    }
    var prev = c[f];
    var next = Math.max(min, Math.min(max, (Number(c[f]) || 0) + Number(dir) * step));
    c[f] = next;
    render();
    if (!live || next === prev) return;
    /* 실계정 — 별빛 항해록은 set_adventure, 배움 지도·무한의 탑은 patch_module */
    var cmd, fieldKey, what;
    if (key === 'angae') {
      cmd = { type: 'set_adventure', cfg: {} };
      cmd.cfg[f] = next;
      fieldKey = clsId + '|adv:' + f;
      what = '별빛 항해록 ' + ({ constellationMax: '열린 성좌', dailyEntries: '하루 관문' }[f] || f);
    } else if (key === 'map') {
      cmd = { type: 'patch_module', module: 'learningMap', cfg: { dailyCap: next } };
      fieldKey = clsId + '|mod:learningMap:dailyCap';
      what = '배움 지도 하루 문항';
    } else if (key === 'tower') {
      cmd = { type: 'patch_module', module: 'tower', cfg: { floorCap: next } };
      fieldKey = clsId + '|mod:tower:floorCap';
      what = '무한의 탑 하루 층수';
    } else { return; }
    var op = ctOpBegin(fieldKey);
    ctApply(clsId, cmd, '교사실 수업 설정 · ' + what + ' ' + next, function (res) {
      if (!ctOpCurrent(fieldKey, op)) return;
      if (res.ok) { toast(ctOkToast(what + ' ' + next)); return; }
      var cur = configs[clsId] && configs[clsId][subj] && configs[clsId][subj].modules[key];
      if (cur) cur[f] = prev;
      render();
      toast(ctFailToast(res));
    });
  }
  function setModSeg(key, field, val) {
    var clsId = settingsClassId(), subj = state.subject;
    var cfg = configs[clsId][subj];
    var m = MOD_BY_KEY[key];
    var f = field || (m && m.ctlKey);
    var live = liveServer();
    var modMeta = ctModuleMeta(key);
    if (live && (!modMeta || !modMeta.srv)) { toast(ctNotReady(key)); return; }
    if (key === 'angae') {
      if (f === 'gradeBand' && val !== '3-4' && val !== '5-6') return;
      if (f === 'openMode' && !ANGAE_OPEN.some(function (o) { return o.id === val; })) return;
    }
    if (key === 'lt' && !CT_LT_DIFF[val]) return;
    var prev = cfg.modules[key][f];
    cfg.modules[key][f] = val;
    render();
    if (!live || prev === val) return;
    /* 실계정 — 별빛 항해록(학년 밴드·개방)은 set_adventure, 꼬마 선생님 난이도는 patch_module */
    var cmd, fieldKey, what;
    if (key === 'angae') {
      cmd = { type: 'set_adventure', cfg: {} };
      cmd.cfg[f] = val;
      fieldKey = clsId + '|adv:' + f;
      what = '별빛 항해록 ' + (f === 'gradeBand' ? ('학년 밴드 ' + angaeBandName(val)) : f === 'openMode' ? ('개방 ' + angaeOpenName(val)) : f);
    } else if (key === 'lt') {
      cmd = { type: 'patch_module', module: 'littleTeacher', cfg: { difficulty: CT_LT_DIFF[val] } };
      fieldKey = clsId + '|mod:littleTeacher:difficulty';
      what = '꼬마 선생님 난이도 ' + ((MOD_BY_KEY.lt.options.filter(function (o) { return o.id === val; })[0] || {}).name || val);
    } else { return; }
    var op = ctOpBegin(fieldKey);
    ctApply(clsId, cmd, '교사실 수업 설정 · ' + what, function (res) {
      if (!ctOpCurrent(fieldKey, op)) return;
      if (res.ok) { toast(ctOkToast(what)); return; }
      var cur = configs[clsId] && configs[clsId][subj] && configs[clsId][subj].modules[key];
      if (cur) cur[f] = prev;
      render();
      toast(ctFailToast(res));
    });
  }

  /* =====================================================================
     ⑤ 학생·피드백 (+ 보호자 연결 · PIN · 가정통신문)
     ===================================================================== */
  function draftFor(sid) {
    if (!state.drafts[sid]) state.drafts[sid] = { vis: 'student', text: '' };
    return state.drafts[sid];
  }
  /* 링크 규약 — 학생 QR 은 0077 student_qr_redeem 진입(index.html?p=<토큰>&pupil=1), 학부모 초대는 parent.html?invite=<토큰>, 아케이드·교사실은 같은 저장소 상대 경로 */
  function srv() { return window.YsysTeacherServer || null; }
  /* 실계정(서버) 모드 — 교사 인증 게이트를 통과해 teacher_server.js 가 로그인 세션으로 연동된 상태.
     목/오프라인 데모(게이트 우회)에서는 false 라 데모 QR(4자 예시 토큰·demo-…)을 그대로 보여 준다. */
  function liveServer() {
    if (window.__YSYS_TEACHER_LIVE__ === true) return true;
    var S = srv();
    return !!(S && typeof S.isSignedIn === 'function' && S.isSignedIn());
  }
  /* v3.2 — 실계정 학급 로딩 상태: idle/loading 은 '불러오는 중', error 는 '다시 시도'.
     ready 는 서버가 teacher_my_classes 를 ok:true 로 돌려줬을 때만 된다(0학급이면 온보딩 허용). */
  function liveLoadState() {
    var live = (window.__YSYS_TEACHER_LIVE__ === true) || liveServer();
    if (!live) return { live: false, status: 'ready', code: null };
    var S = srv();
    if (!S || typeof S.snapshot !== 'function') return { live: true, status: 'error', code: 'not_ready' };
    var snap = S.snapshot() || {};
    var st = snap.syncState || 'idle';
    if (st === 'idle') st = 'loading';
    return { live: true, status: st, code: snap.syncError || snap.lastError || null };
  }
  /* 0083(PR #61) 실서버 저장 배선 이후 — 실계정 모드에서는 서버에 저장되고,
     데모/오프라인에서는 기기에만 임시 저장된다. 저장 결과는 각 저장 동작이 응답을 보고 정직하게 알린다. */
  function localOnlyNote() { return ''; }
  function saveContractToast(p, okMsg) {
    if (!liveServer()) { toast(okMsg); return; }
    if (!p || typeof p.then !== 'function') { toast(okMsg); return; }
    p.then(function (res) {
      if (res && res.ok !== false) { toast(res.localOnly ? (okMsg + ' · 이 기기에만 임시 저장됨') : okMsg); return; }
      if (res && res.localOnly) { toast(okMsg + ' · 이 기기에만 임시 저장됨'); return; }
      toast('저장하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
    }, function () { toast('저장하지 못했어요 · ' + SRV_MSG.network_error); });
  }
  /* 학부모실 노출 섹션 — parent.html PARENT_ROOM_CONFIG.sections 와 1:1 (10개) */
  var PARENT_SECTION_KEYS = [
    { id: 'meal', label: '오늘의 급식', desc: '홈 급식 칩 · 우리 반 급식표' },
    { id: 'evals', label: 'Y 테스트', desc: '배움 탭의 공개 결과' },
    { id: 'tasteQuiz', label: '문제 맛보기', desc: '요즘 푸는 문제 맛보기 카드' },
    { id: 'album', label: '성장 앨범', desc: '학기 결산의 성장 앨범' },
    { id: 'noticePopup', label: '공지 팝업', desc: '새 공지 팝업' },
    { id: 'schoolLinks', label: '학교 바로가기', desc: '바로가기 탭의 학교 타일' },
    { id: 'weeklyGuide', label: '주간 학습 안내', desc: '우리 반 주간 학습 표' },
    { id: 'timetable', label: '우리 반 시간표', desc: '시간표 카드' },
    { id: 'calendar', label: '학사 일정', desc: '다가오는 학사 일정 카드' },
    { id: 'shortcutsTab', label: '바로가기 탭', desc: '학부모실 6번째 탭' }
  ];
  function parentSectionsOf(clsId) {
    var out = {};
    PARENT_SECTION_KEYS.forEach(function (k) { out[k.id] = true; });
    var S = srv();
    if (liveServer() && S && typeof S.classOpsOf === 'function') {
      var ops = S.classOpsOf(clsId);
      if (ops && ops.parent_sections && typeof ops.parent_sections === 'object') {
        PARENT_SECTION_KEYS.forEach(function (k) { if (typeof ops.parent_sections[k.id] === 'boolean') out[k.id] = ops.parent_sections[k.id]; });
      }
    }
    if (S && typeof S.localContractOf === 'function') {
      var r = S.localContractOf(clsId, 'parentSections');
      if (r && r.ok && r.value && typeof r.value === 'object') {
        PARENT_SECTION_KEYS.forEach(function (k) { if (typeof r.value[k.id] === 'boolean') out[k.id] = r.value[k.id]; });
      }
    }
    return out;
  }
  function parentSectionsCardHTML() {
    var sec = parentSectionsOf(state.classId);
    var on = PARENT_SECTION_KEYS.filter(function (k) { return sec[k.id]; }).length;
    var open = foldOpen('parentsec');
    var head = '<div class="oc-head"><h2>학부모실 노출 섹션</h2><span class="oc-meta">' + on + ' / ' + PARENT_SECTION_KEYS.length + '개 보임</span><span class="oc-head-r">' + foldBtn('parentsec') + '</span></div>';
    if (!open) {
      return '<section class="card oc-card conv-card parsec-card folded" data-table="class_control.sections">' + head +
        '<div class="fold-sum">학부모실에 보일 항목을 켜고 꺼요</div></section>';
    }
    var rows = PARENT_SECTION_KEYS.map(function (k) {
      var c = sec[k.id] !== false;
      return '<div class="pw-row parsec-row' + (c ? '' : ' off') + '" data-parsec="' + k.id + '">' +
        '<button type="button" class="switch" role="switch" aria-checked="' + c + '" aria-label="' + esc(k.label) + ' 학부모실에 보이기" data-action="parent-sec-toggle" data-sec="' + k.id + '"></button>' +
        '<span class="pw-text"><b>' + esc(k.label) + '</b><em>' + esc(k.desc) + '</em></span></div>';
    }).join('');
    return '<section class="card oc-card conv-card parsec-card" data-table="teacher_ops.parent_sections">' + head +
      '<div class="pw-list parsec-list">' + rows + '</div></section>';
  }
  function parentSecToggle(sec) {
    var metaPs = PARENT_SECTION_KEYS.filter(function (x) { return x.id === sec; })[0];
    if (!metaPs) return;
    var secNow = parentSectionsOf(state.classId);
    secNow[sec] = !(secNow[sec] !== false);
    var Sps = srv();
    var p = (Sps && Sps.saveParentSections) ? Sps.saveParentSections(state.classId, secNow) : null;
    render(); SFX.tick();
    if (!liveServer()) {
      toast('학부모실 「' + metaPs.label + '」 ' + (secNow[sec] ? '보임' : '숨김'));
      return;
    }
    saveContractToast(p, '학부모실 「' + metaPs.label + '」 ' + (secNow[sec] ? '보임' : '숨김') + ' · 저장했어요');
  }
  var SRV_MSG = {
    unmapped: '아직 서버와 반·학생 연결을 준비 중이에요. 잠시 뒤 다시 시도해 주세요.',
    not_signed_in: '교사 로그인이 필요해요.',
    not_ready: '서버 연결을 준비하지 못했어요.',
    module_error: '서버 연결을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
    timeout: '서버 응답이 늦어지고 있어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.',
    network_error: '서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.',
    forbidden: '담당 반에서만 할 수 있어요.',
    class_archived: '보관된 반이에요.',
    student_not_found: '이 반에서 학생을 찾지 못했어요.',
    invalid_response: '서버 응답을 읽지 못했어요. 잠시 뒤 다시 시도해 주세요.',
    /* 0085 (PR #63) Y 테스트 · 지급/회수 · 감사로그 */
    not_authenticated: '교사 로그인이 필요해요.',
    class_required: '학급을 먼저 정해 주세요.',
    class_not_found: '학급을 찾지 못했어요.',
    invalid_title: '제목을 1~80자로 적어 주세요.',
    invalid_subject: '과목을 다시 골라 주세요.',
    invalid_grade: '학년은 3~6학년만 쓸 수 있어요.',
    invalid_semester: '학기는 1·2학기만 쓸 수 있어요.',
    invalid_publisher: '출판사를 다시 골라 주세요.',
    invalid_kind: '평가 유형을 다시 골라 주세요.',
    invalid_unit: '이 학년·학기·과목의 단원이 아니에요.',
    invalid_time_limit: '시간은 30초~180분 사이로 정해 주세요.',
    invalid_reward: '보상은 0~500 사이로 정해 주세요.',
    questions_required: '문항이 1개 이상 있어야 해요.',
    too_many_questions: '문항은 60개까지예요.',
    invalid_question: '문항 모양이 올바르지 않아요.',
    invalid_question_type: '문항 유형이 올바르지 않아요.',
    invalid_prompt: '문항 지문을 1~1000자로 적어 주세요.',
    invalid_points: '배점이 올바르지 않아요.',
    invalid_explanation: '해설은 500자까지예요.',
    invalid_choices: '객관식 보기가 올바르지 않아요.',
    invalid_answer_key: '정답 키가 올바르지 않아요.',
    invalid_action: '할 수 없는 동작이에요.',
    assessment_required: '평가를 먼저 골라 주세요.',
    assessment_not_found: '평가를 찾지 못했어요.',
    no_questions: '문항이 없는 평가는 게시할 수 없어요.',
    invalid_transition: '지금 상태에서는 바꿀 수 없어요.',
    invalid_status: '상태 값이 올바르지 않아요.',
    invalid_asset_kind: '재화 종류가 올바르지 않아요.',
    invalid_delta: '수량이 올바르지 않아요.',
    delta_too_large: '한 번에 100000까지예요.',
    students_required: '대상 학생을 골라 주세요.',
    too_many_students: '한 번에 200명까지예요.',
    student_not_in_class: '이 반 학생이 아니에요.',
    reason_too_long: '사유는 200자까지예요.',
    invalid_asset_id: '아이템 id 가 올바르지 않아요.',
    invalid_idempotency_key: '요청 키가 올바르지 않아요.',
    idempotency_conflict: '같은 요청 키를 다른 내용으로 이미 썼어요.',
    insufficient_balance: '잔액이 모자라 아무것도 바꾸지 않았어요.',
    not_supported: '아직 이 재화의 지갑이 없어요(잔액 변화 없음).',
    action_required: '기록을 먼저 골라 주세요.',
    action_not_found: '기록을 찾지 못했어요.',
    cannot_reverse_reverse: '되돌리기 기록은 다시 되돌릴 수 없어요.',
    already_reversed: '이미 되돌린 기록이에요.',
    not_applied: '실제로 반영되지 않은 기록은 되돌릴 수 없어요.',
    PGRST202: '서버에 이 기능이 아직 준비되지 않았어요.'
  };
  function srvErrMsg(res, fallback) {
    var code = res && res.code ? String(res.code) : '';
    if (SRV_MSG[code]) return SRV_MSG[code];
    if (res && res.message && /[가-힣]/.test(String(res.message))) return String(res.message);
    return fallback || '서버가 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
  }
  /* 학생 QR 토큰 — 실계정 모드에서는 teacher_qr_issue 로 실제 발급된 64자 hex 토큰만 쓴다(없으면 null → 데모 토큰 폴백 금지) */
  function studentToken(s) {
    var S = srv();
    var live = (S && S.qrTokenOf) ? S.qrTokenOf(s) : null;
    if (live) return live;
    if (liveServer()) return null;
    /* v3.0 클린 스타트(미리 보기) — 발급하기 전에는 QR을 만들지 않는다 */
    if (cleanStartMode() && !s.qrIssued) return null;
    return s.qrToken || null;
  }
  function studentUrl(s) {
    var tok = studentToken(s);
    if (!tok) return '';
    var S = srv();
    if (S && S.urls && S.urls.student) return S.urls.student(tok);
    return 'index.html?p=' + encodeURIComponent(tok) + '&pupil=1';
  }
  /* 교사실 → 학생실 열기 — 교사가 교사실에서 새 탭으로 직접 여는 링크에만 from=teacher 를 붙인다.
     학생 QR(studentUrl·?p=<토큰>&pupil=1)과 학생 참여 QR(qrLiveClassUrl)에는 절대 붙이지 않는다
     (아이 화면에 교사실 복귀 버튼이 뜨면 안 됨). as_teacher=1 미리보기(기록 미저장)를 유지하고,
     searchParams.set 으로 기존 쿼리를 보존하면서 중복 없이 한 번만 넣는다. */
  function studentRoomUrl() {
    try {
      var u = new URL('index.html', location.href);
      u.searchParams.set('as_teacher', '1');
      u.searchParams.set('from', 'teacher');
      return u.href;
    } catch (e) { return 'index.html?as_teacher=1&from=teacher'; }
  }
  /* 학생실 링크를 교사가 새 탭으로 여는 용도인지 판별 — QR·참여 링크의 from=teacher 오염을 막는 가드 */
  function isTeacherOpenedStudentLink(url) {
    try {
      var u = new URL(url, location.href);
      return u.searchParams.get('p') == null && u.searchParams.get('pupil') !== '1' && u.searchParams.get('from') === 'teacher';
    } catch (e) { return false; }
  }
  function studentIssued(s) {
    if (liveServer()) return !!studentToken(s);
    return !!s.qrIssued;
  }
  /* 보호자 초대 토큰 — 실계정 모드에서는 teacher_parent_invite_issue 로 발급된 실토큰만(demo-… 폴백 금지) */
  function parentInviteToken(s) {
    var S = srv();
    var live = (S && S.inviteTokenOf) ? S.inviteTokenOf(s) : null;
    if (live) return live;
    if (liveServer()) return null;
    /* v3.0 클린 스타트(미리 보기) — 초대 링크를 발급하기 전에는 링크를 만들지 않는다 */
    if (cleanStartMode() && !s.inviteIssued && !(s.extraLinks > 0)) return null;
    return 'demo-' + s.id;
  }
  function parentInviteUrl(s) {
    var token = parentInviteToken(s);
    if (!token) return '';
    var S = srv();
    if (S && S.urls && S.urls.parent) return S.urls.parent(token);
    return 'parent.html?invite=' + encodeURIComponent(token);
  }
  function arcadeUrl(gameId, grade, subj) {
    var S = srv();
    if (S && S.urls && S.urls.arcade) return S.urls.arcade(gameId, grade, subj);
    return 'games/' + gameId + '/?grade=' + grade + '&subject=' + subj;
  }

  function ensureSelection() {
    var list = scopeStudents();
    var ok = state.students.selected && STUD_BY_ID[state.students.selected] && list.some(function (s) { return s.id === state.students.selected; });
    if (!ok) state.students.selected = list.length ? list[0].id : null;
  }
  function guardianSectionHTML(s) {
    var gs = guardiansOf(s.id).filter(function (g) { return g.state !== 'revoked'; });
    var approved = approvedG(s.id).length;
    var rows = gs.map(function (g) {
      if (g.state === 'pending') {
        return '<div class="gc-row pending"><i class="gc-dot"></i><b class="gc-rel">' + esc(g.relation) + '</b><span class="gc-state">대기 · ' + esc(g.requestedAt || '') + ' 요청</span>' +
          '<span class="gc-acts"><button type="button" class="mini-btn" data-action="g-approve" data-sid="' + s.id + '" data-gid="' + g.id + '">승인</button>' +
          '<button type="button" class="mini-btn" data-action="g-reject" data-sid="' + s.id + '" data-gid="' + g.id + '">거절</button></span></div>';
      }
      return '<div class="gc-row"><i class="gc-dot ok"></i><b class="gc-rel">' + esc(g.relation) + '</b><span class="gc-state">연결됨 · 승인 · ' + (g.ackAt ? esc(g.ackAt) + ' 확인' : '미확인') + '</span>' +
        '<span class="gc-acts"><button type="button" class="mini-btn" data-action="g-revoke" data-sid="' + s.id + '" data-gid="' + g.id + '">기기 해제</button></span></div>';
    }).join('');
    var revoked = guardiansOf(s.id).filter(function (g) { return g.state === 'revoked'; });
    if (revoked.length) rows += revoked.map(function (g) {
      return '<div class="gc-row muted"><i class="gc-dot"></i><b class="gc-rel">' + esc(g.relation) + '</b><span class="gc-state">해제됨 · 새 링크로 다시 연결</span></div>';
    }).join('');
    if (!rows) rows = '<div class="gc-row muted"><span class="gc-state">아직 연결된 보호자가 없어요</span></div>';
    return '<div class="gc-head"><h3 class="card-h">보호자</h3><span class="gc-count">최대 4명 중 ' + approved + '명 연결</span></div>' +
      '<div class="gc-list">' + rows + '</div>' +
      '<div class="gc-foot">' +
      '<button type="button" class="btn soft sm" data-action="g-add-link" data-sid="' + s.id + '">보호자 링크 발급</button>' +
      '<button type="button" class="btn soft sm" data-action="g-reissue" data-sid="' + s.id + '">재발급</button>' +
      '</div>';
  }


  function viewStudents() {
    ensureSelection();
    if (!scopeStudents().length) {
      return '<section class="page page-students">' +
        '<div class="page-head stu-head"><div class="ph-left"><h1>학생·피드백</h1><span class="page-date">' + esc(curClassName()) + ' · 0명</span></div></div>' +
        firstStudentCardHTML() + '</section>';
    }
    /* v2.6: 명단이 첫 화면 전체 — 학생을 누르면 우측 서랍(폰은 바텀시트) 3탭 [활동 개요 | 아바타룸 | 피드백·보상] */
    return '<section class="page page-students">' +
      '<div class="page-head stu-head"><div class="ph-left"><h1>학생·피드백</h1><span class="page-date">' + esc(curClassName()) + ' · ' + esc(subjectName(state.subject)) + ' · ' + scopeStudents().length + '명</span></div>' +
      '<div class="roster-top"><div class="search">' + ICONS.search + '<input id="rosterSearch" type="search" autocomplete="off" placeholder="학생 이름 검색" value="' + esc(state.students.q) + '"></div>' +
      '<span class="roster-hint">학생을 누르면 <b>활동 개요 · 아바타룸 · 피드백·보상</b>이 열려요</span></div></div>' +
      rosterHTML() +
      grantCardHTML() + '</section>';
  }


  function rosterHTML() {
    return '<div class="card roster-card">' +
      '<div class="roster-list" id="rosterList">' + rosterRowsHTML() + '</div></div>';
  }
  var CAT_LABEL = { need: '안 했음', progress: '진행 중', done: '다 했음' };
  var CAT_KEY = { need: 'todo', progress: 'prog', done: 'done' };
  function studentPillHTML(st) {
    var label = CAT_LABEL[st.cat] || '안 했음';
    return '<span class="rstat ' + st.cat + '"><i class="rdot" aria-hidden="true"></i><b>' + label + '</b></span>';
  }

  function rosterRowsHTML() {
    var q = state.students.q.trim().toLowerCase();
    var list = scopeStudents().filter(function (s) { return !q || s.name.toLowerCase().indexOf(q) >= 0 || String(s.num) === q; });
    if (!list.length) return '<div class="roster-empty">검색 결과가 없어요</div>';
    return list.map(function (s) {
      var cfg = configs[s.classId][state.subject];
      var st = studentStat(s, state.subject, cfg);
      var ctag = state.classId === 'all' ? '<span class="ctag">' + esc(s.className.replace('반', '')) + '</span>' : '';
      var on = state.students.drawer === s.id;
      return '<button type="button" class="rrow' + (on ? ' on' : '') + '" data-rstudent="' + s.id + '">' +
        '<span class="rnum tnum">' + s.num + '</span>' + avatarHTML(s, 'r-av') + '<span class="rname">' + esc(s.name) + '</span>' + ctag + studentPillHTML(st) + '</button>';
    }).join('');
  }
  function fbListHTML(s) {
    if (!s.feedback || !s.feedback.length) return '';
    return '<div class="fb-list">' + s.feedback.map(function (f) {
      return '<div class="fb-item"><div class="fb-top"><span class="fb-vis ' + f.vis + '">' + VIS_LABEL[f.vis] + '</span><span class="fb-at">' + esc(f.at) + '</span></div><p class="fb-text">' + esc(f.text) + '</p></div>';
    }).join('') + '</div>';
  }
  function composerHTML(s) {
    var dr = draftFor(s.id);
    return '<div class="composer">' +
      '<div class="seg" role="radiogroup" aria-label="공개 범위">' + ['memo', 'student', 'parent'].map(function (v) {
        return '<button type="button" role="radio" aria-checked="' + (dr.vis === v) + '" class="' + (dr.vis === v ? 'on' : '') + '" data-vis="' + v + '" data-sid="' + s.id + '">' + VIS_LABEL[v] + '</button>';
      }).join('') + '</div>' +
      '<textarea class="fb-input" data-fb-input="' + s.id + '" rows="3" placeholder="피드백을 입력하세요">' + esc(dr.text) + '</textarea>' +
      '<button type="button" class="btn primary" data-action="send-feedback" data-sid="' + s.id + '"' + (dr.text.trim() ? '' : ' disabled') + '>보내기</button>' +
      '</div>';
  }
  function pinRowHTML(s) {
    return '<div class="pin-row"><button type="button" class="btn soft sm" data-action="pin-reset" data-sid="' + s.id + '">PIN 초기화</button>' +
      (s.pinResetAt ? '<span class="pin-note">초기화됨 · ' + esc(s.pinResetAt) + '</span>' : '') + '</div>';
  }
  function learningRowsHTML(s) {
    var cfg = configs[s.classId][state.subject];
    return '<div class="sh-list">' + M.modules.map(function (m) {
      var en = cfg.modules[m.key].enabled;
      var ac = cfg.modules.angae;
      var subText = m.key === 'angae'
        ? (angaeBandName(ac.gradeBand) + ' 밴드 · ' + angaeOpenName(ac.openMode) + ' · 하루 ' + ac.dailyEntries + '관문')
        : moduleEff(s.classId, cfg, state.subject, m.key).unitName;
      if (!en) {
        return '<div class="sh-row off"><div class="sh-left"><i class="dot off"></i><div class="sh-names"><b>' + esc(m.name) + '</b><span>' + esc(subText) + '</span></div></div><div class="sh-right"><span class="stlab off">꺼짐</span></div></div>';
      }
      var info = cellInfo(s, state.subject, m.key, cfg);
      var stCls = info.state === 'done' ? 'done' : info.state === 'progress' ? 'prog' : 'todo';
      var stLab = info.state === 'done' ? '했음' : info.state === 'progress' ? '진행 중' : '안 했음';
      return '<div class="sh-row"><div class="sh-left"><i class="dot ' + stCls + '"></i><div class="sh-names"><b>' + esc(m.name) + '</b><span>' + esc(subText) + '</span></div></div>' +
        '<div class="sh-right"><span class="sh-frac">' + countRatio(info.done, info.total, '개') + '</span><span class="stlab ' + stCls + '">' + stLab + '</span></div></div>';
    }).join('') + '</div>';
  }
  /* ---------- 🚪 학생 서랍 — [활동 개요 | 아바타룸 | 피드백·보상] 3탭 (PC 우측 서랍 / 폰 바텀시트) ---------- */
  var ROOM_THEMES = [
    { name: '별빛 다락방', skin: 'sky', acc: ['🪟', '🪴', '⭐', '📚'] },
    { name: '초록 온실', skin: 'green', acc: ['🪴', '🌿', '🪟', '🪑'] },
    { name: '노을 서재', skin: 'sunset', acc: ['📚', '💡', '🪟', '🧸'] },
    { name: '우주 관측소', skin: 'space', acc: ['🔭', '🪐', '⭐', '🛰️'] }
  ];
  function roomOf(s) {
    var i = Math.max(0, (s.num || 1) - 1);
    var th = ROOM_THEMES[i % ROOM_THEMES.length];
    var pool = ['모자', '펫', '액자', '러그', '화분', '스탠드'];
    var items = [];
    var n = 2 + (i % 3);
    for (var k = 0; k < n; k++) items.push(pool[(i * 3 + k * 2) % pool.length]);
    return { theme: th, items: items, step: 1 + (i % 4) };
  }
  function roomPreviewHTML(s) {
    var rm = roomOf(s);
    var acc = rm.theme.acc.map(function (a, k) { return '<span class="rp-deco rp-d' + (k + 1) + '" aria-hidden="true">' + a + '</span>'; }).join('');
    var chips = rm.items.map(function (it) { return '<span class="rp-chip">' + esc(it) + '</span>'; }).join('');
    return '<div class="stu-pane stu-room-pane">' +
      '<div class="room-prev skin-' + rm.theme.skin + '">' +
      '<span class="rp-tag">🔒 읽기 전용 미리보기</span>' +
      '<div class="rp-scene">' +
      '<span class="rp-wall" aria-hidden="true"></span><span class="rp-floor" aria-hidden="true"></span>' +
      acc +
      '<span class="rp-rug" aria-hidden="true"></span>' +
      '<span class="rp-av">' + avatarHTML(s, 'rp-avatar') + '</span>' +
      '</div>' +
      '<div class="rp-cap"><b>' + esc(s.name) + '의 방</b><span>' + esc(rm.theme.name) + ' · 연속 ' + rm.step + '일째 탐험 중</span></div>' +
      '<div class="rp-items"><span class="rp-items-lab">꾸민 아이템</span>' + chips + '</div>' +
      '</div>' +
      '<p class="rp-note">아이가 보는 내 방 화면 그대로예요. 선생님은 구경만 할 수 있고, 아이 방은 바뀌지 않아요.</p>' +
      '</div>';
  }
  function stuRewardHTML(s) {
    return '<div class="stu-reward"><h3 class="card-h">' + ICONS.gift + '자유 지급 · 회수</h3>' + grantConsoleHTML('drawer') + '</div>';
  }
  function stuDrawerHTML() {
    if (!state.students.drawer) return '';
    var s = STUD_BY_ID[state.students.drawer];
    if (!s) return '';
    var tab = state.students.tab || 'overview';
    var cfg = configs[s.classId][state.subject];
    var st = studentStat(s, state.subject, cfg);
    var tabs = [['overview', '활동 개요'], ['room', '아바타룸'], ['feedback', '피드백·보상']].map(function (t) {
      var on = tab === t[0];
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-stu-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var body;
    if (tab === 'room') {
      body = roomPreviewHTML(s);
    } else if (tab === 'feedback') {
      body = '<div class="stu-pane"><div class="stu-fb-mini"><h3 class="card-h">피드백</h3>' + (s.feedback && s.feedback.length ? fbListHTML(s) : '<div class="oc-empty sm">아직 보낸 피드백이 없어요</div>') + '</div>' + composerHTML(s) + stuRewardHTML(s) + '</div>';
    } else {
      var top = s.feedback && s.feedback.length ? fbListHTML({ feedback: s.feedback.slice(0, 1) }) : '<div class="oc-empty sm">아직 보낸 피드백이 없어요</div>';
      body = '<div class="stu-pane"><div class="det-sum-row"><span class="det-sum">오늘 ' + countRatio(st.doneCount, st.totalEnabled, '개') + ' 완료</span><span class="det-hint">' + esc(subjectName(state.subject)) + '</span></div>' +
        learningRowsHTML(s) +
        '<div class="stu-fb-mini"><h3 class="card-h">최근 피드백</h3>' + top + '</div>' +
        '<div class="stu-pane-links"><button type="button" class="btn soft sm" data-stu-tab="room">아바타룸 구경</button><button type="button" class="btn soft sm" data-stu-tab="feedback">피드백·보상 주기</button></div></div>';
    }
    return '<div class="sheet stu-sheet" data-overlay="stu"><div class="backdrop" data-action="close-sheet"></div>' +
      '<aside class="sheet-panel stu-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name) + ' 학생 서랍">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div class="stu-head-id">' + avatarHTML(s, 'stu-head-av') + '<div><div class="sheet-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="sheet-name">' + esc(s.name) + '</h2></div></div>' +
      studentPillHTML(st) +
      '<button type="button" class="icon-btn" data-action="close-sheet" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="stu-tabs" role="tablist" aria-label="학생 상세">' + tabs + '</div>' +
      body +
      '</aside></div>';
  }
  function detailHTML(s) {
    /* v2.5: 학습 현황 + 피드백만 — QR·PIN·보호자는 편의·관리 탭 */
    var cfg = configs[s.classId][state.subject];
    var st = studentStat(s, state.subject, cfg);
    return '<div class="card learn-card">' +
      '<div class="det-head"><div><div class="det-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="det-name">' + esc(s.name) + '</h2></div>' +
      '<span class="qstate ' + st.cat + '">' + studentPillHTML(st) + '</span></div>' +
      '<div class="det-sum-row"><span class="det-sum">오늘 ' + countRatio(st.doneCount, st.totalEnabled, '개') + ' 완료</span></div>' +
      learningRowsHTML(s) +
      '</div>' +
      '<div class="card fb-card"><div class="card-head"><h3 class="card-h">피드백</h3></div>' + fbListHTML(s) + composerHTML(s) + '</div>';
  }
  /* ---------- 🎁 v2.7 자유 지급 · 회수 콘솔 ----------
     재화 8종 · 대상(반 전체/여러 명/1명) · 자유 수량 · 사유 · 0 하한 · 미리 보기 · 최근 내역 1탭 되돌리기.
     페이지(학생·피드백) · 편의·관리 마스터 영역 · 학생 서랍(그 학생 자동 선택) 세 곳에서 같은 콘솔을 쓴다. */
  function grantCtx(ctx) {
    if (!state.grant[ctx]) state.grant[ctx] = { mode: 'grant', tgt: 'all', sel: {}, one: '', cur: 'xp', qty: '10', reason: '', floor: true };
    return state.grant[ctx];
  }
  function grantStudentList(ctx) {
    if (ctx === 'drawer') {
      var ds = STUD_BY_ID[state.students.drawer];
      return ds ? studentsOfClass(ds.classId) : [];
    }
    return scopeStudents();
  }
  function grantTargets(ctx, g) {
    var all = grantStudentList(ctx);
    if (g.tgt === 'all') return all.slice();
    if (g.tgt === 'one') {
      var hit = all.filter(function (s) { return s.id === g.one; })[0];
      return hit ? [hit] : [];
    }
    return all.filter(function (s) { return !!g.sel[s.id]; });
  }
  function grantQtyMax() { return liveServer() ? 100000 : 9999; }
  /* 자유 지급·회수 미리 보기 잔액 — 실계정은 서버 기록(teacher_list_teacher_actions 의 after 스냅샷) 기준, 없으면 null(모름) */
  function grantBalanceOf(c, sid) {
    var kind = grantKindOf(c);
    if (liveServer()) {
      if (!LIVE_SUPPORTED_KINDS[kind]) return null;
      var b = LIVE_GRANT.balances[sid];
      if (!b) return null;
      return kind === 'xp' ? (Number(b.xp) || 0) : (Number(b.coins) || 0);
    }
    return rewardsOf(state.classId, sid)[c.id] || 0;
  }
  function grantPreview(g, targets, clsId) {
    var c = grantCur(g.cur);
    var qty = Math.max(1, Math.floor(Number(g.qty) || 0));
    var claw = g.mode === 'claw';
    var live = liveServer();
    var sup = !live || liveKindSupported(c);
    var sum = 0, clamped = 0, unknown = 0;
    targets.forEach(function (s) {
      if (!sup) return;
      var bal = grantBalanceOf(c, s.id);
      if (claw) {
        if (bal == null) { unknown++; sum += qty; return; }
        var take = g.floor ? Math.min(bal, qty) : qty;
        if (g.floor && bal < qty) clamped++;
        sum += take;
      } else sum += qty;
    });
    return { cur: c, qty: qty, claw: claw, sum: sum, clamped: clamped, unknown: unknown, live: live, supported: sup, kind: grantKindOf(c) };
  }
  function grantPreviewParts(ctx) {
    var clsId = state.classId, g = grantCtx(ctx);
    var targets = grantTargets(ctx, g);
    var claw = g.mode === 'claw';
    var c = grantCur(g.cur);
    var maxQ = grantQtyMax();
    var qtyN = Math.floor(Number(g.qty) || 0);
    var qtyOk = qtyN >= 1 && qtyN <= maxQ;
    var pv = grantPreview(g, targets, clsId);
    var pvLine, applyDisabled = false, applyLabelOverride = '';
    if (!targets.length) { pvLine = g.tgt === 'multi' ? '아래에서 대상 학생을 체크해 주세요' : '대상을 골라 주세요'; applyDisabled = true; }
    else if (!qtyOk) { pvLine = '수량을 1~' + maxQ + ' 사이 정수로 적어 주세요'; applyDisabled = true; }
    else if (!pv.supported) {
      /* 실계정 — xp·coin 외 6종은 아직 지갑이 없다(서버는 not_supported 로 시도만 기록). 성공인 척하지 않는다. */
      pvLine = '대상 <b>' + targets.length + '명</b> · ' + c.emoji + ' ' + esc(c.label) + ' <b>' + (claw ? '−' : '+') + qtyN + '</b> · 아직 지갑이 없어 <b>잔액 변화 없음</b>(시도만 기록)';
      applyLabelOverride = '기록만 남기기 · ' + targets.length + '명 · ' + c.label;
    }
    else if (claw && g.floor && pv.unknown === 0 && targets.every(function (s) { return grantBalanceOf(c, s.id) === 0; })) {
      pvLine = '대상 ' + targets.length + '명의 ' + esc(c.label) + ' 잔액이 0이라 회수할 게 없어요';
      applyDisabled = true;
    } else {
      pvLine = '대상 <b>' + targets.length + '명</b> · ' + c.emoji + ' ' + esc(c.label) + ' <b>' + (claw ? '−' : '+') + qtyN + '</b>';
      if (targets.length === 1) {
        var b0 = grantBalanceOf(c, targets[0].id);
        if (b0 != null) {
          var a0 = claw ? (g.floor ? Math.max(0, b0 - qtyN) : b0 - qtyN) : b0 + qtyN;
          pvLine += ' <span class="gpv-bal">(' + (pv.live ? '기록상 ' : '지금 ') + b0 + ' → ' + a0 + ')</span>';
        }
      }
      if (claw && g.floor) pvLine += ' · 잔액 0 하한' + (pv.clamped ? ' (모자란 ' + pv.clamped + '명은 0까지만)' : '');
      if (claw && !g.floor) pvLine += ' · 잔액이 모자라면 서버가 거절해요(전원 무변경)';
      if (claw) { if (pv.sum && !pv.unknown) pvLine += ' · 실제 회수 ' + pv.sum; }
      else pvLine += ' · 합계 +' + pv.sum;
    }
    var label = applyLabelOverride || ((claw ? '회수' : '지급') + ' · ' + (targets.length || 0) + '명 · ' + c.label + ' ' + (claw ? '−' : '+') + (qtyOk ? qtyN : '?'));
    return { pvLine: pvLine, disabled: applyDisabled, label: label, live: pv.live, supported: pv.supported, kind: pv.kind };
  }
  function grantRefreshDom(ctx) {
    var parts = grantPreviewParts(ctx);
    var root = document.querySelector('[data-grant-console="' + ctx + '"]');
    if (!root) return;
    var pv = root.querySelector('[data-grant-preview]');
    if (pv) { pv.classList.toggle('off', parts.disabled); var v = pv.querySelector('.gpv-v'); if (v) v.innerHTML = parts.pvLine; }
    var btn = root.querySelector('[data-action="grant-apply"]');
    if (btn) { btn.disabled = parts.disabled; btn.textContent = parts.label; }
  }
  function grantConsoleHTML(ctx) {
    var clsId = state.classId;
    var live = liveServer();
    var g = grantCtx(ctx);
    var list = grantStudentList(ctx);
    if (ctx === 'drawer') {
      var ds = STUD_BY_ID[state.students.drawer];
      if (!ds) return '';
      if (!list.some(function (s) { return s.id === g.one; })) g.one = ds.id;
    }
    if (!list.some(function (s) { return s.id === g.one; })) g.one = list[0] ? list[0].id : '';
    var targets = grantTargets(ctx, g);
    var claw = g.mode === 'claw';
    var c = grantCur(g.cur);
    var maxQ = grantQtyMax();
    var qtyN = Math.floor(Number(g.qty) || 0);
    var qtyOk = qtyN >= 1 && qtyN <= maxQ;
    var modeBtns = [['grant', '지급 (+)'], ['claw', '회수 (−)']].map(function (m) {
      var on = g.mode === m[0];
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="grant-mode" data-gctx="' + ctx + '" data-mode="' + m[0] + '">' + m[1] + '</button>';
    }).join('');
    var tgtBtns = [['all', '반 전체 (' + list.length + '명)'], ['multi', '여러 명 체크'], ['one', '1명']].map(function (t) {
      var on = g.tgt === t[0];
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-action="grant-target" data-gctx="' + ctx + '" data-tgt="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var curOpts = GRANT_CURS.map(function (x) {
      var noWallet = live && !liveKindSupported(x);
      return '<option value="' + x.id + '"' + (g.cur === x.id ? ' selected' : '') + '>' + x.emoji + ' ' + x.label + (noWallet ? ' · 지갑 없음' : '') + '</option>';
    }).join('');
    var liveNote = (live && !liveKindSupported(c))
      ? '<div class="grant-live-note"><b>' + c.emoji + ' ' + esc(c.label) + '</b> 은(는) 아직 지갑이 없어요 · 누르면 시도만 기록되고 잔액은 바뀌지 않아요(xp·코인만 실제 지급·회수)</div>'
      : '';
    var qtyChips = [5, 10, 50].map(function (n) {
      return '<button type="button" class="grant-chip' + (qtyN === n ? ' on' : '') + '" data-action="grant-qty" data-gctx="' + ctx + '" data-n="' + n + '">' + n + '</button>';
    }).join('');
    var tgtBody = '';
    if (g.tgt === 'multi') {
      tgtBody = '<div class="grant-picks">' + list.map(function (s) {
        var on = !!g.sel[s.id];
        return '<label class="grant-pick' + (on ? ' on' : '') + '"><input type="checkbox" data-grant-pick="' + s.id + '" data-gctx="' + ctx + '"' + (on ? ' checked' : '') + '><span class="gp-num tnum">' + s.num + '</span><span class="gp-name">' + esc(s.name) + '</span></label>';
      }).join('') + '</div>';
    } else if (g.tgt === 'one') {
      tgtBody = '<div class="grant-one-row"><span class="sel-wrap grant-one-wrap"><select class="sel grant-one" data-grant-one data-gctx="' + ctx + '" aria-label="대상 학생">' + list.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === g.one ? ' selected' : '') + '>' + s.num + '번 ' + esc(s.name) + '</option>';
      }).join('') + '</select></span></div>';
    }
    var parts = grantPreviewParts(ctx);
    var pvLine = parts.pvLine, applyDisabled = parts.disabled, applyLabel = parts.label;
    var audit = auditOf(clsId);
    var recent = audit.filter(function (e) {
      if (ctx === 'drawer') { var sid = state.students.drawer; return !!(e.snap && Object.prototype.hasOwnProperty.call(e.snap, sid)); }
      return true;
    }).slice(0, ctx === 'drawer' ? 3 : 4);
    var histHTML = '';
    if (ctx !== 'master') {
      if (live) {
        var lrows;
        if (LIVE_GRANT.error) lrows = '<div class="oc-empty sm">기록을 불러오지 못했어요 · ' + esc(srvErrMsg(LIVE_GRANT.error, '잠시 뒤 다시 시도해 주세요')) + '</div>';
        else if (!LIVE_GRANT.loaded) lrows = '<div class="oc-empty sm">서버 기록을 불러오는 중…</div>';
        else {
          var llist = LIVE_GRANT.actions.filter(function (a) {
            if (ctx === 'drawer') { var dsd = state.students.drawer; return a.student_id === dsd; }
            return true;
          }).slice(0, ctx === 'drawer' ? 3 : 4);
          lrows = llist.length ? llist.map(liveActionRowHTML).join('') : '<div class="oc-empty sm">아직 내역이 없어요</div>';
        }
        histHTML = '<div class="grant-hist"><div class="grant-hist-h"><b>최근 기록</b><span>서버 기록 · 되돌리기는 1탭</span></div><div class="audit-list grant-audit live-audit-list">' + lrows + '</div></div>';
      } else {
        var rows = recent.length ? recent.map(auditRowHTML).join('') : '<div class="oc-empty sm">아직 내역이 없어요</div>';
        histHTML = '<div class="grant-hist"><div class="grant-hist-h"><b>최근 내역</b><span>되돌리기는 1탭</span></div><div class="audit-list grant-audit">' + rows + '</div></div>';
      }
    }
    return '<div class="grant-console' + (claw ? ' claw' : '') + ' grant-ctx-' + ctx + '" data-grant-console="' + ctx + '">' +
      '<div class="grant-modes" role="tablist" aria-label="지급 또는 회수">' + modeBtns + '</div>' +
      '<div class="grant-row"><span class="grant-lab">대상</span><div class="grant-tgts" role="tablist" aria-label="대상 고르기">' + tgtBtns + '</div></div>' +
      (tgtBody ? '<div class="grant-tgt-body">' + tgtBody + '</div>' : '') +
      '<div class="grant-row grant-row-cur"><span class="grant-lab">재화</span><span class="sel-wrap grant-cur-wrap"><select class="sel grant-cur" data-grant-cur data-gctx="' + ctx + '" aria-label="재화 고르기">' + curOpts + '</select></span>' +
        '<span class="grant-lab grant-lab-q">수량</span><input class="grant-qty-in" type="number" inputmode="numeric" min="1" max="' + maxQ + '" step="1" value="' + esc(String(g.qty == null ? '' : g.qty)) + '" data-grant-qty data-gctx="' + ctx + '" aria-label="수량 자유 입력"><span class="grant-chips">' + qtyChips + '</span></div>' +
      liveNote +
      '<div class="grant-row grant-row-reason"><input class="grant-reason" type="text" maxlength="40" data-grant-reason data-gctx="' + ctx + '" placeholder="사유 한 줄 (선택) · 예: 모둠 발표 칭찬" aria-label="사유 (선택)" value="' + esc(g.reason) + '">' +
        '<label class="grant-floor' + (g.floor ? ' on' : '') + '"><input type="checkbox" data-grant-floor data-gctx="' + ctx + '"' + (g.floor ? ' checked' : '') + '><span>0 미만 방지</span></label></div>' +
      '<div class="grant-preview' + (applyDisabled ? ' off' : '') + '" data-grant-preview><span class="gpv-k">미리 보기</span><span class="gpv-v">' + pvLine + '</span></div>' +
      '<button type="button" class="btn primary grant-apply" data-action="grant-apply" data-gctx="' + ctx + '"' + ((applyDisabled || g.busy) ? ' disabled' : '') + '>' + (g.busy ? '처리 중…' : applyLabel) + '</button>' +
      histHTML +
      '</div>';
  }
  function grantApplyLive(ctx) {
    var g = grantCtx(ctx);
    if (g.busy) return;
    var clsId = state.classId, list = grantTargets(ctx, g), c = grantCur(g.cur);
    var qty = Math.floor(Number(g.qty) || 0);
    if (!list.length) { toast('대상을 먼저 골라 주세요'); return; }
    if (!(qty >= 1) || qty > 100000) { toast('수량을 1~100000 사이 정수로 적어 주세요'); return; }
    var S = srv();
    if (!S || !S.api || typeof S.api.grantOrClawback !== 'function') { toast('서버 연결을 준비하지 못했어요'); return; }
    var claw = g.mode === 'claw';
    var kind = grantKindOf(c);
    var reason = String(g.reason || '').trim().slice(0, 200);
    var idem = 'ga:' + (ctx || 'p') + ':' + Date.now().toString(36) + ':' + Math.floor(Math.random() * 1e6).toString(36);
    g.busy = true;
    render();
    S.api.grantOrClawback(clsId, {
      studentIds: list.map(function (s) { return s.id; }), action: claw ? 'clawback' : 'grant',
      assetKind: kind, delta: qty, reason: reason || null, clampZero: !!g.floor, idempotencyKey: idem
    }).then(function (res) {
      g.busy = false;
      if (res && res.ok === true) {
        setLiveBalances(res.results);
        g.sel = {}; g.reason = '';
        var clamped = (res.results || []).filter(function (r) { return r.clamped; }).length;
        var applied = Number(res.applied_count) || 0;
        var msg;
        if (res.idempotent) msg = '이미 처리된 요청이에요 · 기존 기록을 그대로 보여 드려요';
        else if (applied === 0) msg = claw ? ('회수할 잔액이 없어요 · ' + (Number(res.count) || list.length) + '명 모두 0 하한(잔액 변화 0)') : '바뀐 학생이 없어요';
        else msg = (claw ? '회수했어요' : '지급했어요') + ' · ' + applied + '명에게 ' + liveKindLabel(kind) + ' ' + (claw ? '−' : '+') + qty + (clamped ? ' · ' + clamped + '명은 0 하한' : '');
        toast(msg);
        var p = ensureLiveActions(true);
        if (p && p.then) p.then(function () { render(); });
        render();
      } else if (res && res.code === 'not_supported') {
        if (res.results) setLiveBalances(res.results);
        g.sel = {}; g.reason = '';
        toast("'" + c.label + "'은(는) 아직 지갑이 없어요 · 시도만 기록했어요(잔액 변화 0)");
        var p2 = ensureLiveActions(true);
        if (p2 && p2.then) p2.then(function () { render(); });
        render();
      } else if (res && res.code === 'insufficient_balance') {
        var failed = Array.isArray(res.failed) ? res.failed.length : 0;
        toast('잔액이 모자라 아무것도 바꾸지 않았어요 · 모자란 학생 ' + failed + '명');
        render();
      } else {
        render();
        toast((claw ? '회수하지 못했어요' : '지급하지 못했어요') + ' · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
      }
    }, function () {
      g.busy = false;
      render();
      toast('서버에 연결하지 못했어요 · ' + SRV_MSG.network_error);
    });
  }
  function grantApply(ctx) {
    if (liveServer()) { grantApplyLive(ctx); return; }
    var clsId = state.classId, g = grantCtx(ctx);
    var list = grantTargets(ctx, g);
    var c = grantCur(g.cur);
    var qty = Math.floor(Number(g.qty) || 0);
    if (!list.length) { toast('대상을 먼저 골라 주세요'); return; }
    if (!(qty >= 1) || qty > 9999) { toast('수량을 1~9999 사이 정수로 적어 주세요'); return; }
    var claw = g.mode === 'claw';
    var snap = {}, changed = 0;
    list.forEach(function (s) {
      var r = rewardsOf(clsId, s.id);
      snap[s.id] = clone(r);
      var before = r[c.id] || 0;
      var after = claw ? (g.floor ? Math.max(0, before - qty) : before - qty) : before + qty;
      if (after !== before) changed++;
      r[c.id] = after;
    });
    if (!changed) { toast(claw ? ('회수할 ' + c.label + ' 잔액이 없어요') : '바뀐 학생이 없어요'); return; }
    var names = list.map(function (s) { return s.name; });
    var who = names.length > 4 ? (names.slice(0, 4).join(', ') + ' 외 ' + (names.length - 4) + '명') : names.join(', ');
    var reason = String(g.reason || '').trim().slice(0, 40);
    auditOf(clsId).unshift({
      id: 'au-' + Date.now() + '-' + Math.floor(Math.random() * 1000), at: nowShort(), actor: 'teacher',
      action: claw ? '자유 회수' : '자유 지급', undoable: true, undone: false, snap: snap, gctx: ctx,
      detail: who + ' · ' + c.label + ' ' + (claw ? '−' : '+') + qty + (reason ? ' · ' + reason : '') + (claw && g.floor ? ' · 0 하한' : '')
    });
    g.sel = {}; g.reason = '';
    render();
    toast((claw ? '회수했어요' : '지급했어요') + ' · ' + list.length + '명에게 ' + c.label + ' ' + (claw ? '−' : '+') + qty + ' · 최근 내역에서 되돌릴 수 있어요');
  }
  function grantCardHTML() {
    var g = grantCtx('page');
    var c = grantCur(g.cur);
    var targets = grantTargets('page', g);
    var open = foldOpen('reward');
    var head = '<div class="oc-head"><h2>' + ICONS.gift + '자유 지급 · 회수</h2><span class="oc-meta">' + (g.mode === 'claw' ? '회수' : '지급') + ' · ' + c.label + ' · 대상 ' + targets.length + '명</span>' +
      '<span class="oc-head-r">' + foldBtn('reward') + '</span></div>';
    if (!open) {
      return '<section class="card reward-card grant-card folded" data-table="teacher_actions">' + head +
        '<div class="fold-sum">펼치면 재화·대상을 고르고 자유 수량으로 지급하거나, 잘못 얻은 재화도 회수할 수 있어요</div></section>';
    }
    return '<section class="card reward-card grant-card" data-table="teacher_actions">' + head + grantConsoleHTML('page') + '</section>';
  }
  function sendFeedback(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var dr = draftFor(sid);
    var text = dr.text.trim();
    if (!text || dr.sending) return;
    var S = srv();
    var vis = dr.vis;
    if (liveServer() && S && S.sendFeedback) {
      /* 실계정 모드 — teacher_feedback_upsert 가 성공했을 때만 '보냈어요'를 알리고 초안을 비운다(실패 시 거짓 성공 토스트 금지) */
      dr.sending = true;
      S.sendFeedback(s.classId, s, { body: text, vis: vis }).then(function (res) {
        dr.sending = false;
        if (res && res.ok !== false) {
          s.feedback.unshift({ id: 'fb-' + Date.now(), vis: vis, text: text, at: '방금' });
          if (state.drafts[sid] === dr) dr.text = '';
          render();
          toast('피드백을 보냈어요');
        } else {
          render();
          toast('피드백을 보내지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
        }
      }, function () {
        dr.sending = false; render();
        toast('피드백을 보내지 못했어요 · ' + SRV_MSG.network_error);
      });
      return;
    }
    s.feedback.unshift({ id: 'fb-' + Date.now(), vis: vis, text: text, at: '방금' });
    dr.text = '';
    render();
    toast('피드백을 보냈어요');
    if (S && S.sendFeedback) S.sendFeedback(s.classId, s, { body: text, vis: vis });
  }
  /* 실계정 모드 — teacher_qr_issue(64자 hex 실토큰) 발급 결과를 보고 나서만 성공/실패를 알린다 */
  function issueStudentQrNow(s, reissue) {
    var S = srv();
    if (!S || !S.issueStudentQr) { toast('서버 연결을 준비하지 못했어요'); return; }
    S.issueStudentQr(s.classId, s, 'print', 'bind').then(function (res) {
      var ok = !!(res && res.ok !== false && S.qrTokenOf && S.qrTokenOf(s));
      render();
      if (ok) toast(reissue ? 'QR을 다시 발급했어요 · 새 QR만 쓸 수 있어요' : 'QR을 발급했어요 · 이 QR은 한 번만 보여요');
      else toast('QR을 발급하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
    }, function () {
      render();
      toast('QR을 발급하지 못했어요 · ' + SRV_MSG.network_error);
    });
  }
  function reissueQR(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    if (liveServer()) {
      if (!studentIssued(s)) { issueStudentQrNow(s, false); return; }
      askConfirm({ key: 'qr-reissue', data: { sid: sid }, danger: true, okLabel: '재발급', title: s.name + ' 학생 QR을 재발급할까요?',
        lines: ['지금 QR은 바로 쓸 수 없게 돼요', '새 QR을 인쇄해 다시 나눠 줘야 해요', '4자리 PIN은 그대로예요'] });
      return;
    }
    if (!s.qrIssued) {
      s.qrIssued = true; render(); toast('QR을 발급했어요');
      var S0 = srv();
      if (S0 && S0.issueStudentQr) S0.issueStudentQr(s.classId, s, 'print', 'bind').then(function () { render(); });
      return;
    }
    askConfirm({ key: 'qr-reissue', data: { sid: sid }, danger: true, okLabel: '재발급', title: s.name + ' 학생 QR을 재발급할까요?',
      lines: ['지금 QR은 바로 쓸 수 없게 돼요', '새 QR을 인쇄해 다시 나눠 줘야 해요', '4자리 PIN은 그대로예요'] });
  }
  function doReissueQR(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    if (liveServer()) { issueStudentQrNow(s, true); return; }
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
    for (var i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    s.qrToken = out; s.qrIssued = true;
    toast('QR을 재발급했어요');
    render();
    var S = srv();
    if (S && S.issueStudentQr) S.issueStudentQr(s.classId, s, 'print', 'bind').then(function () { render(); });
  }

  /* ---------- 보호자·QR 관리 시트 ---------- */
  function guardianSheetHTML() {
    if (!state.guardianOpen) return '';
    var gcls = CLASS_BY_ID[state.classId] || M.classes[0];
    var list = M.students.filter(function (s) { return s.classId === gcls.id; });
    var pend = list.reduce(function (n, s) { return n + pendingG(s.id).length; }, 0);
    var doneN = list.filter(function (s) { return familyDone(s.id); }).length;
    var pins = PIN_ALERTS.filter(function (a) { return list.some(function (s) { return s.id === a.studentId; }); });
    var rows = list.map(function (s) {
      var gp = approvedG(s.id);
      var pendG = pendingG(s.id);
      var chips = gp.map(function (g) { return '<span class="gc-chip' + (g.ackAt ? ' ok' : '') + '">' + esc(g.relation) + ' ' + (g.ackAt ? '확인' : '미확인') + '</span>'; }).join('') +
        pendG.map(function (g) { return '<span class="gc-chip pend">' + esc(g.relation) + ' 대기</span>'; }).join('');
      var firstG = gp[0] || pendG[0];
      var acts = '';
      if (pendG.length) acts += pendG.map(function (g) {
        return '<button type="button" class="mini-btn" data-action="g-approve" data-sid="' + s.id + '" data-gid="' + g.id + '">승인</button><button type="button" class="mini-btn" data-action="g-reject" data-sid="' + s.id + '" data-gid="' + g.id + '">거절</button>';
      }).join('');
      acts += '<button type="button" class="mini-btn" data-action="g-add-link" data-sid="' + s.id + '">보호자 링크 발급</button>' +
        '<button type="button" class="mini-btn" data-action="g-reissue" data-sid="' + s.id + '">재발급</button>';
      if (firstG && firstG.state === 'approved') acts += '<button type="button" class="mini-btn" data-action="g-revoke" data-sid="' + s.id + '" data-gid="' + firstG.id + '">기기 해제</button>';
      acts += '<button type="button" class="mini-btn" data-action="pin-reset" data-sid="' + s.id + '">PIN 초기화</button>';
      return '<div class="gs-row" data-gsid="' + s.id + '">' +
        '<div class="gs-top"><b class="gs-name">' + s.num + '번 ' + esc(s.name) + '</b><span class="gs-state' + (familyDone(s.id) ? ' on' : '') + '">' + (familyDone(s.id) ? '확인 완료' : (gp.length ? '미확인' : '보호자 미연결')) + '</span></div>' +
        '<div class="gs-line">' + esc(guardianLine(s.id)) + '</div>' +
        '<div class="gs-chips">' + (chips || '<span class="gc-chip">보호자 미연결</span>') + '</div>' +
        '<div class="gs-acts">' + acts + '</div>' +
        '</div>';
    }).join('');
    return '<div class="sheet gsheet" data-overlay="guardian"><div class="backdrop" data-action="guardian-close"></div>' +
      '<aside class="sheet-panel gsheet-panel" role="dialog" aria-modal="true" aria-label="보호자 · QR 관리">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(gcls.fullName || gcls.name) + ' · ' + list.length + '명</div><h2 class="sheet-name">보호자 · QR 관리</h2></div>' +
      '<button type="button" class="icon-btn" data-action="guardian-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="gs-sum"><span class="gs-pill">가정 기준 확인 완료 ' + doneN + '</span><span class="gs-pill">승인 대기 ' + pend + '</span><span class="gs-pill">PIN 실패 ' + pins.length + '</span><span class="gs-pill">보호자 최대 4명</span></div>' +
      '<div class="gs-list">' + rows + '</div>' +
      '</aside></div>';
  }

  /* ---------- 가정통신문 (A4 취절형 · 학생 1번~끝번) ---------- */
  function letterPalsHTML(clsId) {
    var list = studentsOfClass(clsId || state.classId);
    var out = [];
    for (var i = 0; i < 6 && list.length; i++) out.push(list[Math.floor(i * list.length / 6)]);
    return out.map(function (x) { return avatarHTML(x, 'lc-pal'); }).join('');
  }
  function letterCardHTML(s) {
    var cls = CLASS_BY_ID[s.classId] || { name: s.className };
    var su = studentUrl(s), pu = parentInviteUrl(s);
    return '<article class="letter-card" data-lnum="' + s.num + '">' +
      '<div class="lc-cut"><span>✂</span><span class="lc-cutline"></span></div>' +
      '<div class="lc-hero"><img src="assets/teacher_v26/letter_header.webp" alt="" width="1200" height="437" loading="lazy"></div>' +
      '<div class="lc-head">' +
        '<div class="lc-head-txt"><span class="lc-brand">Y 시스템 · 우리 반 가정통신문</span>' +
        '<div class="lc-title">' + esc(cls.name) + ' ' + s.num + '번 <b>' + esc(s.name) + '</b><small> 학생 · 보호자님께</small></div></div>' +
        avatarHTML(s, 'lc-me') +
      '</div>' +
      '<div class="lc-soul">' +
        '<p>점수와 등수, 친구와의 비교 대신 <b>성실함과 꾸준함</b>을 응원하는 우리 반 성장 공간이에요.</p>' +
        '<p>아이가 매일 작은 성공을 하나씩 쌓고, 가정은 <b>가볍고 따뜻하게</b> 지켜보며 함께 소통해요.</p>' +
        '<p>우리 반만 들어오는 <b>비공개 공간</b> — 다른 반과 비교하거나 석차를 매기지 않고, 아이 보호를 먼저 생각해요.</p>' +
      '</div>' +
      '<div class="lc-grid">' +
        '<div class="lc-block lc-student">' +
          '<div class="lc-bh"><span class="lc-badge stu">학생</span><b>' + s.num + '번 ' + esc(s.name) + '</b></div>' +
          '<div class="lc-qr-row"><div class="lc-qr' + (su ? '' : ' lc-qr-missing') + '"' + (su ? ' data-qr data-qr-url="' + esc(su) + '"' : ' role="note"') + '>' + (su ? '' : '<b>토큰<br>발급 필요</b>') + '</div>' +
          '<div class="lc-txt"><b>학생용 QR · 4자리 PIN</b><p>' + (su ? '처음 한 번만 QR을 찍고 내 4자리 PIN을 정해요.<br>같은 기기에서는 다음부터 바로 열려요.' : '실제 토큰을 발급하기 전에는 QR을 인쇄하지 않아요.<br>편의·관리 › 학생 QR·PIN 에서 발급해 주세요.') + '</p></div></div>' +
        '</div>' +
        '<div class="lc-block lc-parent">' +
          '<div class="lc-bh"><span class="lc-badge par">보호자</span><b>초대 QR</b></div>' +
          '<div class="lc-qr-row"><div class="lc-qr' + (pu ? '' : ' lc-qr-missing') + '"' + (pu ? ' data-qr data-qr-url="' + esc(pu) + '"' : ' role="note"') + '>' + (pu ? '' : '<b>토큰<br>발급 필요</b>') + '</div>' +
          '<div class="lc-txt"><b>엄마 · 아빠 · 보호자 선택</b><p>' + (pu ? '한 번 연결하면 기기 해제 전까지 자동 로그인돼요.<br>홈 화면에 추가하면 원탭으로 열려요.' : '보호자 초대 토큰을 발급하기 전에는 QR을 인쇄하지 않아요.<br>교사실 › 보호자 링크 발급에서 발급해 주세요.') + '</p></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="lc-pals"><span class="lc-pals-avs" aria-hidden="true">' + letterPalsHTML(s.classId) + '</span>' +
      '<span class="lc-foot">재스캔은 필요 없어요 · 분실·재발급 때만 선생님께 새 QR을 받아요.</span></div>' +
      '</article>';
  }

  function letterModalHTML() {
    if (!state.letterOpen) return '';
    var clsId = state.letterClassId || state.classId;
    if (!CLASS_BY_ID[clsId]) clsId = state.classId;
    var cls = CLASS_BY_ID[clsId];
    if (!cls) return '';
    var list = M.students.filter(function (s) { return s.classId === clsId; });
    var clsOpts = M.classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === clsId ? ' selected' : '') + '>' + esc(c.name) + ' · ' + classCount(c.id) + '명</option>'; }).join('');
    var sid = state.letterSid && list.some(function (s) { return s.id === state.letterSid; }) ? state.letterSid : '';
    var stuOpts = '<option value="">전체 ' + list.length + '장</option>' + list.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + s.num + '번 ' + esc(s.name) + ' · 1장</option>';
    }).join('');
    var shown = sid ? list.filter(function (s) { return s.id === sid; }) : list;
    var compact = !!state.letterCompact, bw = !!state.letterBW;
    var pages = Math.ceil(shown.length / 4);
    return '<div class="overlay letter-overlay" data-overlay="letter"><div class="backdrop" data-action="letter-close"></div>' +
      '<div class="modal letter-modal" role="dialog" aria-modal="true" aria-label="가정통신문 미리보기">' +
      '<div class="modal-head letter-no-print"><div><h2 class="modal-title">가정통신문 만들기</h2><span class="letter-sub">' + esc(cls.fullName || cls.name) + ' · ' + (sid ? esc(STUD_BY_ID[sid].name) + ' 1장' : list.length + '명 · A4 4-up ' + pages + '쪽') + '</span></div>' +
      '<button type="button" class="icon-btn" data-action="letter-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="letter-tools letter-no-print">' +
      '<span class="sel-wrap letter-cls-wrap"><select class="sel letter-class-sel" data-letter-class aria-label="학급">' + clsOpts + '</select></span>' +
      '<span class="sel-wrap letter-stu-wrap"><select class="sel letter-class-sel" data-letter-student aria-label="학생 선택">' + stuOpts + '</select></span>' +
      '<button type="button" class="letter-opt' + (compact ? ' on' : '') + '" data-action="letter-opt" data-opt="letterCompact" aria-pressed="' + compact + '"><i></i>컴팩트</button>' +
      '<button type="button" class="letter-opt' + (bw ? ' on' : '') + '" data-action="letter-opt" data-opt="letterBW" aria-pressed="' + bw + '"><i></i>흑백</button>' +
      '<button type="button" class="btn primary letter-print-btn" data-action="letter-print">🖨 ' + (sid ? '1장 인쇄 / PDF' : 'A4 일괄 인쇄 / PDF') + '</button>' +
      '</div>' +
      '<div class="letter-tip letter-no-print">A4 한 장에 <b>4장(2×2)</b>이 들어가요 · ' + (sid ? '한 명만 골라 1장만 인쇄해요' : pages + '쪽') + ' · 인쇄 창에서 “1~' + pages + '쪽”만 고르면 원하는 장만 뽑아요' + (compact ? ' · 컴팩트: QR·이름만' : '') + (bw ? ' · 흑백: 토너 절약' : '') + '</div>' +
      '<div class="letter-print' + (compact ? ' compact' : '') + (bw ? ' bw' : '') + '" id="letterPrint">' + shown.map(letterCardHTML).join('') + '</div>' +
      '<div class="modal-foot letter-no-print"><button type="button" class="btn soft" data-action="letter-close">닫기</button><button type="button" class="btn primary" data-action="letter-print">' + (sid ? '1장 인쇄 / PDF' : 'A4 일괄 인쇄 / PDF') + '</button></div>' +
      '</div></div>';
  }

  /* ---------- 계정 시트 (교사 영구 로그인 안내) ---------- */
  function accountModalHTML() {
    if (!state.accountOpen) return '';
    var t = M.teacher;
    return '<div class="overlay" data-overlay="account"><div class="backdrop" data-action="account-close"></div>' +
      '<div class="modal sm account-modal" role="dialog" aria-modal="true" aria-label="내 계정">' +
      '<div class="modal-head"><h2 class="modal-title">내 계정</h2><button type="button" class="icon-btn" data-action="account-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="acc-card"><span class="avatar" aria-hidden="true">' + esc(t.name.charAt(0)) + '</span><div><div class="acc-name">' + esc(t.name) + '</div><div class="acc-role">' + esc(t.role) + ' · Y 시스템</div></div></div>' +
      '<div class="auto-login-note">한 기기에서 로그인하면 로그아웃 전까지 로그인 상태가 유지돼요. <b>공용 PC에서는 직접 로그아웃</b>해 주세요.</div>' +
      '<button type="button" class="btn soft logout-btn" data-action="logout">로그아웃</button>' +
      '</div></div>';
  }

  /* =====================================================================
     ⑥ 편의·관리 (v2.3 신설, 학년도 바로 앞)
     ① 개별 가정통신문  ② 학생 QR·PIN / 보호자 초대·기기 관리  ③ 학교·외부 업무 바로가기
     ④ ⚡ 마스터 권한 & 피클 직결 연동 — 약속 선물 · 큰 권한(2단계 확인) · 드라이런 · 실행 로그(master_audit_log) · 되돌리기 · 프리셋
     ===================================================================== */
  function convStudent() {
    var list = scopeStudents();
    var ok = function (id) { return id && list.some(function (s) { return s.id === id; }); };
    if (!ok(state.convenience.sid)) state.convenience.sid = ok(state.students.selected) ? state.students.selected : (list[0] ? list[0].id : null);
    return state.convenience.sid ? STUD_BY_ID[state.convenience.sid] : null;
  }

  function letterConvCardHTML(list) {
    var open = foldOpen('letter');
    return '<section class="card oc-card conv-card letter-conv-card' + (open ? '' : ' folded') + '" data-table="letter_templates">' +
      '<div class="oc-head"><h2>개별 가정통신문</h2><span class="oc-meta">A4 · ' + list.length + '장</span><span class="oc-head-r">' + foldBtn('letter') + '</span></div>' +
      (open
        ? '<div class="conv-acts"><button type="button" class="btn primary conv-letter-btn" data-action="letter-open">가정통신문 만들기 · 미리보기</button></div>'
        : '<div class="fold-sum">학생마다 QR이 든 A4 가정통신문 · 펼쳐서 만들고 인쇄해요</div>') +
      '</section>';
  }

  function qrConvCardHTML(s, list, quiet) {
    if (!s) return '<section class="card oc-card conv-card" data-table="student_qr"><div class="oc-empty">학생이 없어요</div></section>';
    var open = foldOpen('qr');
    var issued = studentIssued(s);
    var head = '<div class="oc-head"><h2>학생 QR·PIN · 보호자 초대</h2><span class="oc-meta">' + s.num + '번 ' + esc(s.name) + ' · ' + (issued ? '발급됨' : '미발급') + '</span><span class="oc-head-r">' + foldBtn('qr') + '</span></div>';
    if (!open) {
      return '<section class="card oc-card conv-card conv-qr-card folded" data-table="student_qr">' + head +
        '<div class="fold-sum">' + esc(s.name) + ' · QR ' + (issued ? '발급됨' : '미발급') + ' · 보호자 ' + approvedG(s.id).length + '명 연결' + (pendingG(s.id).length ? ' · 대기 ' + pendingG(s.id).length : '') + '</div></section>';
    }
    var url = studentUrl(s);
    var opts = list.map(function (x) { return '<option value="' + x.id + '"' + (x.id === s.id ? ' selected' : '') + '>' + x.num + '번 ' + esc(x.name) + '</option>'; }).join('');
    return '<section class="card oc-card conv-card conv-qr-card" data-table="student_qr">' + head +
      quiet +
      '<div class="cq-top">' +
      '<span class="sel-wrap cq-pick"><select class="sel" data-conv-student aria-label="학생 선택">' + opts + '</select></span>' +
      '<button type="button" class="btn soft sm" data-action="guardian-open">보호자·QR 관리 전체</button>' +
      '<button type="button" class="btn soft sm" data-action="qr-open" data-mode="student">학생 QR 인쇄</button>' +
      '<button type="button" class="btn soft sm" data-action="qr-open" data-mode="arcade">아케이드 QR</button>' +
      '</div>' +
      '<div class="conv-pane">' +
      '<div class="det-head"><div><div class="det-sub">' + esc(s.className) + ' · ' + s.num + '번</div><h3 class="det-name det-name-sm">' + esc(s.name) + '</h3></div>' +
      '<span class="qstate ' + (issued ? 'ok' : 'no') + '">' + (issued ? '발급됨' : '미발급') + '</span></div>' +
      '<div class="qr-row">' + (url
        ? '<div class="qr-box" data-qr data-qr-url="' + esc(url) + '"></div>'
        : '<div class="qr-box qr-box-missing" role="note"><b>토큰 발급 필요</b><span>실서버에서는 발급한 QR만 인쇄해요</span></div>') +
      '<div class="qr-info"><div class="qr-link">' + (url ? esc(url.replace(/^https?:\/\//, '')) : '발급 버튼을 누르면 실제 토큰으로 QR을 만들어요') + '</div>' +
      '<div class="qr-acts"><button type="button" class="btn soft" data-action="qr-issue" data-sid="' + s.id + '">' + (issued ? '재발급' : '발급') + '</button>' +
      '<button type="button" class="btn soft" data-action="qr-open" data-mode="student">인쇄 미리보기</button></div></div></div>' +
      pinRowHTML(s) +
      '</div>' +
      '<div class="conv-pane conv-guard-pane">' + guardianSectionHTML(s) + '</div>' +
      '</section>';
  }
  function auditRowHTML(e) {
    var badge = e.actor === 'pickle'
      ? '<span class="actor-badge pickle">피클</span>'
      : '<span class="actor-badge teacher">교사</span>';
    var right = (e.undoable && !e.undone)
      ? '<button type="button" class="mini-btn audit-undo" data-action="audit-undo" data-id="' + e.id + '">되돌리기</button>'
      : (e.undone ? '<span class="audit-done">되돌림</span>' : '');
    return '<div class="audit-row' + (e.undone ? ' undone' : '') + '" data-audit-id="' + e.id + '" data-actor="' + e.actor + '">' +
      '<div class="audit-top">' + badge + '<b class="audit-act">' + esc(e.action) + '</b><time class="audit-at tnum">' + esc(e.at) + '</time>' + right + '</div>' +
      '<div class="audit-detail">' + esc(e.detail) + '</div></div>';
  }

  function masterCardHTML() {
    var clsId = state.classId;
    var ms = masterStateOf(clsId);
    var list = promisesOf(clsId);
    var audit = auditOf(clsId);
    var tab = state.master.tab || 'grant';
    if (['grant', 'unlock', 'promise', 'log'].indexOf(tab) < 0) tab = 'grant';
    var head = '<div class="oc-head master-head"><h2>⚡ 마스터 권한</h2></div>';
    var tabs = [['grant', '지급·회수'], ['unlock', '권한 해제'], ['promise', '약속 선물'], ['log', '최근 기록']].map(function (t) {
      var on = tab === t[0];
      return '<button type="button" role="tab" id="master-tab-' + t[0] + '" aria-selected="' + on + '" aria-controls="master-pane-' + t[0] + '" class="' + (on ? 'on' : '') + '" data-action="master-tab" data-mtab="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var pane;
    if (tab === 'grant') {
      pane = '<div class="master-pane" id="master-pane-grant" role="tabpanel" aria-labelledby="master-tab-grant">' + grantConsoleHTML('master') + '</div>';
    } else if (tab === 'unlock') {
      var acts = ['room', 'theme'].map(function (id) {
        var meta = MASTER_ACTS[id];
        var stateChip = id === 'room' ? (ms.roomUnlock ? '<span class="ms-chip on">해제됨</span>' : '<span class="ms-chip">잠김</span>') :
          (ms.themeUnlock ? '<span class="ms-chip on">해제됨</span>' : '<span class="ms-chip">잠김</span>');
        return '<div class="ma-row" data-master-act="' + id + '">' +
          '<span class="ma-ico" aria-hidden="true">' + ICONS[meta.icon] + '</span>' +
          '<span class="ma-text"><b>' + esc(meta.title) + '</b></span>' + stateChip +
          '<button type="button" class="btn soft sm ma-go" data-action="master-preview" data-act="' + id + '">미리보기</button></div>';
      }).join('');
      pane = '<div class="master-pane" id="master-pane-unlock" role="tabpanel" aria-labelledby="master-tab-unlock">' +
        '<div class="ma-list">' + acts + '</div></div>';
    } else if (tab === 'promise') {
      var promiseRows = list.length ? list.map(function (p) {
        return '<div class="pw-row' + (p.on ? '' : ' off') + '" data-pw-id="' + p.id + '">' +
          '<button type="button" class="switch" role="switch" aria-checked="' + p.on + '" aria-label="' + esc(p.cond) + ' 약속 선물 켜기" data-action="promise-toggle" data-id="' + p.id + '"></button>' +
          '<span class="pw-text"><b>' + esc(promiseText(p)) + '</b></span>' +
          '<button type="button" class="mini-btn pw-del" data-action="promise-del" data-id="' + p.id + '" aria-label="약속 선물 삭제">삭제</button></div>';
      }).join('') : '<div class="oc-empty sm pw-empty">등록한 약속 선물이 없어요</div>';
      var pwSel = '<span class="sel-wrap pw-reward-wrap"><select class="sel pw-reward-sel" data-pw-reward aria-label="약속 선물 지급 내용">' + Object.keys(PROMISE_REWARDS).map(function (k) {
        return '<option value="' + k + '"' + (state.master.pwReward === k ? ' selected' : '') + '>' + PROMISE_REWARDS[k].label + '</option>';
      }).join('') + '</select></span>';
      pane = '<div class="master-pane" id="master-pane-promise" role="tabpanel" aria-labelledby="master-tab-promise">' +
        '<div class="pw-list">' + promiseRows + '</div>' +
        '<div class="pw-add">' +
        '<input class="pw-cond-in" type="text" maxlength="40" data-pw-cond placeholder="조건 · 예: 수학 1단원 완료" value="' + esc(state.master.pwCond) + '" aria-label="약속 선물 조건">' +
        '<div class="pw-add-row">' + pwSel +
        '<button type="button" class="btn primary sm pw-add-btn" data-action="promise-add">등록</button></div></div></div>';
    } else if (liveServer()) {
      /* v3.1 — 실계정 [최근 기록] 탭: teacher_list_teacher_actions 실조회 */
      var lrows;
      if (LIVE_GRANT.error) {
        lrows = '<div class="oc-empty sm">기록을 불러오지 못했어요 · ' + esc(srvErrMsg(LIVE_GRANT.error, '잠시 뒤 다시 시도해 주세요')) + ' <button type="button" class="mini-btn" data-action="live-actions-reload">다시 불러오기</button></div>';
      } else if (!LIVE_GRANT.loaded) {
        lrows = '<div class="oc-empty sm">서버 기록을 불러오는 중…</div>';
      } else if (!LIVE_GRANT.actions.length) {
        lrows = '<div class="oc-empty sm">아직 기록이 없어요</div>';
      } else {
        lrows = LIVE_GRANT.actions.map(liveActionRowHTML).join('');
      }
      pane = '<div class="master-pane" id="master-pane-log" role="tabpanel" aria-labelledby="master-tab-log">' +
        '<div class="live-log-note">최근 50건 · 되돌리기는 1탭</div>' +
        '<div class="audit-list live-audit-list">' + lrows + '</div></div>';
    } else {
      var auditHTML = audit.length ? audit.map(auditRowHTML).join('') : '<div class="oc-empty sm">아직 기록이 없어요</div>';
      pane = '<div class="master-pane" id="master-pane-log" role="tabpanel" aria-labelledby="master-tab-log">' +
        '<div class="audit-list">' + auditHTML + '</div></div>';
    }
    return '<section class="card oc-card master-card" data-table="master_audit_log" data-master-tab="' + tab + '">' +
      head + '<div class="master-tabs" role="tablist" aria-label="마스터 권한">' + tabs + '</div>' + pane + '</section>';
  }
  function masterPreviewHTML() {
    var act = state.master.preview;
    if (!act) return '';
    var meta = MASTER_ACTS[act];
    if (!meta) return '';
    var clsId = state.classId;
    var cls = curClass();
    var n = scopeStudents().length;
    var ms = masterStateOf(clsId);
    var cname = esc(cls.fullName || cls.name);
    var lines = [];
    if (act === 'room') {
      lines = ['대상 · ' + cname + ' ' + n + '명', '바뀌는 것 · 방 넓히기 잠금 → 일괄 해제', '지금 상태 · ' + (ms.roomUnlock ? '이미 해제됨' : '잠김')];
    } else {
      lines = ['대상 · ' + cname + ' ' + n + '명', '바뀌는 것 · 특별 테마·성좌 잠금 → 일괄 해제', '지금 상태 · ' + (ms.themeUnlock ? '이미 해제됨' : '잠김')];
    }
    return '<div class="overlay" data-overlay="master"><div class="backdrop" data-action="master-close"></div>' +
      '<div class="modal sm master-modal" role="dialog" aria-modal="true" aria-label="실행 미리보기 · 드라이런">' +
      '<div class="modal-head"><h2 class="modal-title">실행 미리보기</h2><button type="button" class="icon-btn" data-action="master-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="dry-title">' + esc(meta.title) + '</div>' +
      '<ul class="dry-list">' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
      '<label class="dry-confirm"><input type="checkbox" data-master-confirm' + (state.master.confirm ? ' checked' : '') + '><span>위 내용을 확인했어요</span></label>' +
      '<div class="modal-acts"><button type="button" class="btn soft" data-action="master-close">취소</button>' +
      '<button type="button" class="btn primary" data-action="master-execute" data-act="' + act + '"' + (state.master.confirm ? '' : ' disabled') + '>실행하기</button></div>' +
      '</div></div>';
  }
  function viewConvenience() {
    var list = scopeStudents();
    var s = convStudent();
    var pend = pendingCountInScope();
    var pins = pinAlertInScope();
    var quiet = '';
    if (pend > 0 || pins.length) {
      quiet = '<div class="quiet-row">' +
        (pend > 0 ? '<button type="button" class="quiet-badge req" data-action="guardian-open">🔔 새 보호자 연결 요청 ' + pend + '</button>' : '') +
        pins.map(function (a) { var st = STUD_BY_ID[a.studentId]; return '<button type="button" class="quiet-badge pin" data-action="guardian-open">PIN 5회 실패 · ' + esc(st ? st.name : a.studentId) + '</button>'; }).join('') +
        '</div>';
    }
    return '<section class="page page-convenience">' +
      '<div class="page-head"><div class="ph-left"><h1>편의·관리</h1><span class="page-date">' + esc(curClassName()) + ' · ' + list.length + '명</span></div></div>' +
      letterConvCardHTML(list) +
      qrConvCardHTML(s, list, quiet) +
      linksCardHTML() +
      parentSectionsCardHTML() +
      masterCardHTML() +
      '</section>';
  }
  function promiseToggle(id) {
    var p = promisesOf(state.classId).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    p.on = !p.on;
    render();
    toast('약속 선물 ' + (p.on ? '켜짐' : '꺼짐') + ' · ' + promiseText(p));
  }
  function promiseDel(id) {
    var p = promisesOf(state.classId).filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    askConfirm({ key: 'promise-del', data: { id: id }, danger: true, okLabel: '삭제', title: '약속 선물을 삭제할까요?', lines: [esc(promiseText(p))], note: '아이들 화면의 “선생님의 약속 선물”에서도 빠져요.' });
  }
  function doPromiseDel(id) {
    var list = promisesOf(state.classId);
    var i = -1;
    list.forEach(function (x, k) { if (x.id === id) i = k; });
    if (i < 0) return;
    list.splice(i, 1);
    render();
    toast('약속 선물을 삭제했어요');
  }
  function promiseAdd() {
    var cond = (state.master.pwCond || '').trim();
    if (!cond) { toast('조건을 먼저 적어 주세요 (예: 수학 1단원 완료)'); return; }
    var meta = PROMISE_REWARDS[state.master.pwReward] || PROMISE_REWARDS.energy3;
    promisesOf(state.classId).push({ id: 'pw-' + Date.now(), cond: cond.slice(0, 40), reward: meta.reward, amount: meta.amount, auto: meta.auto, on: true });
    state.master.pwCond = '';
    render();
    toast('약속 선물을 등록했어요 · 아이들 화면엔 "선생님의 약속 선물"로 보여요');
  }
  function masterExecute() {
    var act = state.master.preview;
    if (!act || !state.master.confirm) return;
    var clsId = state.classId;
    var cls = curClass();
    var list = scopeStudents();
    var ms = masterStateOf(clsId);
    var cname = cls.fullName || cls.name;
    var entry = { id: 'au-' + Date.now(), at: nowShort(), actor: 'teacher', action: MASTER_ACTS[act].title, undoable: true, undone: false };
    if (act === 'room') {
      entry.flags = { roomUnlock: ms.roomUnlock };
      ms.roomUnlock = true;
      entry.detail = cname + ' ' + list.length + '명';
    } else if (act === 'theme') {
      entry.flags = { themeUnlock: ms.themeUnlock, constellationUnlock: ms.constellationUnlock };
      ms.themeUnlock = true; ms.constellationUnlock = true;
      entry.detail = cname + ' ' + list.length + '명';
    } else {
      return;
    }
    auditOf(clsId).unshift(entry);
    state.master.preview = null; state.master.confirm = false;
    render();
    toast(MASTER_ACTS[act].title + ' 실행 완료 · 로그에 남겼어요');
  }
  function undoAudit(id) {
    var clsId = state.classId;
    var e = auditOf(clsId).filter(function (x) { return x.id === id; })[0];
    if (!e || !e.undoable || e.undone) return;
    if (e.snap) {
      Object.keys(e.snap).forEach(function (sid) {
        var r = rewardsOf(clsId, sid), b = e.snap[sid];
        Object.keys(b).forEach(function (k) { r[k] = b[k]; });
      });
    }
    if (e.flags) {
      var ms = masterStateOf(clsId);
      Object.keys(e.flags).forEach(function (k) { ms[k] = e.flags[k]; });
    }
    e.undone = true;
    render();
    toast('실행 로그를 되돌렸어요 · ' + e.action);
  }
  function saveMasterPreset() {
    var clsId = state.classId;
    state.master.presets[clsId] = { at: nowShort(), configs: clone(configs[clsId]) };
    render();
    toast('지금 이 반 설정 그대로 저장했어요 · 5과목 간편 프리셋');
  }
  function masterPresetLoadAsk() {
    var clsId = state.classId;
    var p = state.master.presets[clsId];
    if (!p) { toast('저장해 둔 프리셋이 없어요'); return; }
    askConfirm({
      key: 'preset-load', okLabel: '불러오기',
      title: '저장해 둔 프리셋을 불러올까요?',
      lines: ['저장 시각 · ' + esc(p.at) + ' · ' + esc(curClassName()) + ' 5과목', '그때의 학기·단원·출판사·모듈 설정으로 돌려놔요', '지금 설정은 덮어써요 (불러온 뒤 되돌리기 배너로 되돌릴 수 있어요)']
    });
  }
  function doPresetLoad() {
    var clsId = state.classId;
    var p = state.master.presets[clsId];
    if (!p) return;
    var prev = { clsId: clsId, subs: {} };
    M.subjects.forEach(function (sb) { prev.subs[sb.id] = clone(configs[clsId][sb.id]); });
    M.subjects.forEach(function (sb) { if (p.configs[sb.id]) configs[clsId][sb.id] = clone(p.configs[sb.id]); });
    state.settings.masterUndo = prev;
    state.settings.masterBanner = { clsId: clsId, at: nowShort(), changedSubj: 5, changedMods: 0, bits: [{ subj: '프리셋', off: false, text: '프리셋 ' + p.at + ' 설정 그대로 · 5과목' }] };
    state.settings.draft = null;
    render();
    toast('프리셋을 불러왔어요 · ' + p.at + ' 설정 그대로');
  }
  function masterPresetDelAsk() {
    var clsId = state.classId;
    var p = state.master.presets[clsId];
    if (!p) return;
    askConfirm({ key: 'preset-del', danger: true, okLabel: '삭제', title: '저장해 둔 프리셋을 삭제할까요?', lines: ['저장 시각 · ' + esc(p.at) + ' · ' + esc(curClassName()) + ' 5과목'], note: '지금 수업 설정은 그대로 남아요.' });
  }
  function doPresetDel() {
    var clsId = state.classId;
    delete state.master.presets[clsId];
    render();
    toast('저장해 둔 프리셋을 삭제했어요');
  }

  /* =====================================================================
     ⑦ 학년도 (v3 그대로)
     ===================================================================== */
  function stepItem(num, cls, full, short) {
    var inner = cls === 'done' ? ICONS.check : num;
    return '<div class="step ' + cls + '"><span class="step-dot">' + inner + '</span><span class="step-label"><span class="lf">' + full + '</span><span class="ls">' + short + '</span></span></div>';
  }
  /* v3.2 — 학년도 탭의 학급 관리(새 학급 만들기 입구 1줄) — 메인 화면에는 상주시키지 않는다 */
  function classMgmtHTML() {
    return '<section class="card class-mgmt-card" data-card="class-mgmt">' +
      '<div class="oc-head"><h2>학급 관리</h2><span class="oc-meta">' + M.classes.length + '개 학급</span>' +
      '<span class="oc-head-r"><button type="button" class="btn soft sm" data-action="class-add-open">+ 새 학급 만들기</button></span></div>' +
      '<div class="cm-note">학급이 더 필요할 때만 만들어요. 보통은 학년도마다 한 번이면 충분해요.</div></section>';
  }
  function viewArchive() {
    var a = state.archive;
    var phrase = (a.year + 1) + '학년도 시작';
    var s1 = a.step1 ? 'done' : 'on';
    var s2 = a.step2 ? 'done' : (a.step1 ? 'on' : '');
    var s3 = a.step2 ? 'on' : '';
    var fbCount = 0;
    M.students.forEach(function (s) { fbCount += s.feedback.length; });

    var stepper = '<div class="stepper3">' +
      stepItem('1', s1, '백업 내려받기', '백업') + '<i class="step-line"></i>' +
      stepItem('2', s2, '스냅샷 보관', '스냅샷') + '<i class="step-line"></i>' +
      stepItem('3', s3, '새 학년도 리셋', '새 학년도') +
      '</div>';

    var step1 = '<div class="astep' + (a.step1 ? ' done' : '') + '">' +
      '<div class="astep-main"><div class="astep-title">백업 내려받기</div><div class="astep-meta">' + (a.step1 ? 'ysystem-backup-' + a.year + '.json' : '학생 ' + M.students.length + '명 · ' + M.classes.length + '개 학급 · 피드백 ' + fbCount + '개') + '</div></div>' +
      '<button type="button" class="btn soft' + (a.step1 ? ' done' : '') + '" data-action="arch-backup">' + (a.step1 ? ICONS.check + '내려받음' : '백업 파일 내려받기') + '</button></div>';

    var step2 = '<div class="astep' + (a.step2 ? ' done' : '') + (a.step1 ? '' : ' future') + '">' +
      '<div class="astep-main"><div class="astep-title">스냅샷 보관</div><div class="astep-meta">' + (a.step2 ? '보관됨 · 읽기 전용 · ' + esc(a.step2At || '') : a.year + '학년도 읽기 전용 스냅샷') + '</div></div>' +
      '<button type="button" class="btn soft' + (a.step2 ? ' done' : '') + '" data-action="arch-snapshot"' + (a.step1 ? '' : ' disabled') + '>' + (a.step2 ? ICONS.check + '보관됨' : '스냅샷 보관') + '</button></div>';

    var step3 = '<div class="astep astep-reset' + (a.step2 ? '' : ' future') + '">' +
      '<div class="astep-main"><div class="astep-title">새 학년도 리셋</div><div class="astep-meta">확인 문구 <b class="phrase">' + esc(phrase) + '</b></div></div>' +
      '<div class="reset-row"><input id="archInput" type="text" autocomplete="off" placeholder="확인 문구 입력" value="' + esc(a.typed) + '"' + (a.step2 ? '' : ' disabled') + '>' +
      '<button type="button" class="btn danger" data-action="arch-reset-open"' + (a.step2 && a.typed.trim() === phrase ? '' : ' disabled') + '>리셋</button></div></div>';

    return '<section class="page page-archive">' +
      '<div class="page-head"><div class="ph-left"><h1>학년도</h1></div></div>' +
      classMgmtHTML() +
      '<div class="card arch-card">' +
      '<div class="arch-head"><div class="arch-year tnum">' + a.year + '<small>학년도</small></div><div class="arch-meta">' + M.classes.length + '개 학급 · ' + M.students.length + '명</div></div>' +
      stepper + '<div class="asteps">' + step1 + step2 + step3 + '</div></div></section>';
  }
  function archBackup() {
    var a = state.archive;
    var payload = {
      app: 'ysystem', kind: 'teacher-backup', year: a.year, exportedAt: new Date().toISOString(),
      classes: M.classes.map(function (c) { return { id: c.id, name: c.name, grade: c.grade, count: classCount(c.id) }; }),
      students: M.students.map(function (s) {
        return { id: s.id, classId: s.classId, num: s.num, name: s.name, pin: s.pin, qrToken: s.qrToken, subjects: s.subjects, feedback: s.feedback };
      })
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var el = document.createElement('a');
      el.href = url; el.download = 'ysystem-backup-' + a.year + '.json';
      document.body.appendChild(el); el.click(); el.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    } catch (e) { /* 데모 계속 */ }
    a.step1 = true;
    render();
    toast('백업 파일을 내려받았어요');
  }
  function archSnapshot() {
    var a = state.archive;
    if (!a.step1) return;
    a.step2 = true;
    try {
      a.step2At = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date());
    } catch (e) { a.step2At = ''; }
    render();
    toast('스냅샷을 보관했어요');
  }
  function doReset() {
    var a = state.archive;
    var phrase = (a.year + 1) + '학년도 시작';
    if (!a.step2 || a.typed.trim() !== phrase) return;
    state.ui.resetOpen = false;
    a.year += 1; a.step1 = false; a.step2 = false; a.step2At = null; a.typed = '';
    render();
    toast(a.year + '학년도가 시작됐어요');
  }

  /* =====================================================================
     오버레이 — 학생 상세 · 학급 메뉴 · AI · QR · 리셋
     ===================================================================== */
  function sheetHTML() {
    if (!state.sheet) return '';
    var s = STUD_BY_ID[state.sheet.studentId];
    if (!s) return '';
    return '<div class="sheet" data-overlay="sheet">' +
      '<div class="backdrop" data-action="close-sheet"></div>' +
      '<aside class="sheet-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name) + ' 상세">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="sheet-name">' + esc(s.name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-action="close-sheet" aria-label="닫기">' + ICONS.close + '</button></div>' +
      learningRowsHTML(s) +
      pinRowHTML(s) +
      '<div class="sheet-fb"><h3 class="card-h">보호자</h3>' + guardianSectionHTML(s) + '</div>' +
      '<div class="sheet-fb"><h3 class="card-h">피드백</h3>' + fbListHTML(s) + composerHTML(s) + '</div>' +
      '</aside></div>';
  }

  function classSheetHTML() {
    function item(c) {
      var on = state.classId === c.id;
      return '<button type="button" class="menu-item' + (on ? ' on' : '') + '" data-class="' + c.id + '">' +
        '<span class="menu-name"><b>' + esc(c.fullName || c.name) + '</b><i>' + esc(scopeLabel(c.id)) + '</i></span>' +
        '<span class="menu-cnt tnum">' + classCount(c.id) + '명</span><span class="menu-chk">' + (on ? ICONS.check : '') + '</span></button>';
    }
    return '<div class="overlay align-end" data-overlay="class">' +
      '<div class="backdrop" data-action="class-close"></div>' +
      '<div class="menu-sheet" role="dialog" aria-modal="true" aria-label="학급 선택"><div class="sheet-handle"></div><div class="menu-title">학급 — 바꾸면 8개 탭이 모두 이 학급 내용으로 바뀌어요</div>' +
      M.classes.map(item).join('') +
      '<button type="button" class="menu-item menu-item--add" data-action="class-add-open"><span class="menu-add-label">+ 새 학급 만들기</span></button>' +
      '</div></div>';
  }
  /* v3.2 — 새 학급 만들기 모달(1학급 이상일 때만 드롭다운 맨 아래·학년도 학급 관리에서 연다) */
  function classAddModalHTML() {
    if (!state.ui.classAddOpen) return '';
    var grades = [3, 4, 5, 6].map(function (g) { return '<option value="' + g + '"' + (g === 3 ? ' selected' : '') + '>' + g + '학년</option>'; }).join('');
    return '<div class="overlay" data-overlay="classadd"><div class="backdrop" data-action="class-add-close"></div>' +
      '<div class="modal sm class-add-modal" role="dialog" aria-modal="true" aria-label="새 학급 만들기">' +
      '<div class="modal-head"><h2 class="modal-title">새 학급 만들기</h2><button type="button" class="icon-btn" data-action="class-add-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<p class="ca-sub">학급 이름과 학년만 정하면 바로 열려요.</p>' +
      '<div class="ob-form" role="form" aria-label="새 학급 만들기">' +
      '<label class="ob-field"><span>학급 이름</span><input id="caName" class="ob-in" type="text" maxlength="20" autocomplete="off" placeholder="예: 우리집" aria-label="학급 이름"></label>' +
      '<div class="ob-row">' +
      '<label class="ob-field"><span>학년</span><span class="sel-wrap"><select id="caGrade" class="sel" aria-label="학년">' + grades + '</select></span></label>' +
      '<label class="ob-field"><span>학기</span><span class="sel-wrap"><select id="caSemester" class="sel" aria-label="학기"><option value="1" selected>1학기</option><option value="2">2학기</option></select></span></label>' +
      '</div>' +
      '<p class="ob-msg" id="caMsg" role="alert" hidden></p>' +
      '<div class="modal-acts"><button type="button" class="btn soft" data-action="class-add-close">취소</button><button type="button" class="btn primary" data-action="class-add-submit">학급 만들기</button></div>' +
      '</div></div></div>';
  }

  function aiModalHTML() {
    var ex = cleanStartMode() ? ['3학년 1단원으로 맞춰줘', '국어 1단원으로', '수학 2단원으로'] : ['3학년 2반 1단원으로 맞춰줘', '4학년 2반 국어 1단원으로', '5학년 1반 천재 2단원'];
    var pv = state.ui.aiPreview;
    var body;
    if (pv) {
      body = '<div class="ai-preview">' +
        '<div class="aip-head">이렇게 바꿀게요 <small>아직 바뀌지 않았어요</small></div>' +
        '<ul class="aip-list">' + pv.lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
        '<div class="modal-acts"><button type="button" class="btn soft" data-action="ai-back">다시 입력</button><button type="button" class="btn primary" data-action="ai-preview-apply">적용</button></div>' +
        '</div>';
    } else {
      body = '<input id="aiInput" type="text" autocomplete="off" placeholder="3학년 2반 1단원으로 맞춰줘">' +
        '<div class="examples">' + ex.map(function (t) { return '<button type="button" class="ex" data-ai-example="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
        (state.ui.aiError ? '<div class="ai-error" role="alert">' + esc(state.ui.aiError) + '</div>' : '') +
        '<button type="button" class="btn primary" data-action="ai-apply">미리보기</button>' +
        '<div class="ai-help">반·과목·단원·출판사 중 알아들은 것만 바꾸고, 적용 전에 꼭 미리 보여 줘요. 못 알아들으면 아무것도 바꾸지 않아요.</div>';
    }
    return '<div class="overlay" data-overlay="ai"><div class="modal ai-modal" role="dialog" aria-modal="true" aria-label="AI 한마디">' +
      '<div class="modal-head"><h2 class="modal-title">' + ICONS.sparkle + '<span>AI 한마디</span></h2><button type="button" class="icon-btn" data-action="ai-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      body +
      '</div></div>';
  }
  function qrModalHTML() {
    var ui = state.ui, tab = ui.qrTab;
    var cls = CLASS_BY_ID[state.classId] || M.classes[0];
    var body;
    if (tab === 'student') {
      var list = M.students.filter(function (s) { return s.classId === cls.id; });
      var missing = list.filter(function (s) { return !studentUrl(s); }).length;
      body = '<div class="qr-context">' + esc(cls.name) + ' · ' + list.length + '명' + (missing ? ' · 토큰 발급 필요 ' + missing + '명 — 발급 전에는 QR을 인쇄하지 않아요' : '') + '</div>' +
        '<div class="qr-grid">' + list.map(function (s) {
          var u = studentUrl(s);
          return '<div class="qr-card">' + (u
            ? '<div class="qr-mini" data-qr data-qr-url="' + esc(u) + '"></div>'
            : '<div class="qr-mini qr-missing" role="note"><b>토큰<br>발급 필요</b></div><button type="button" class="btn soft sm qr-issue-btn" data-action="qr-issue" data-sid="' + s.id + '">토큰 발급</button>') +
            '<div class="qrc-name">' + s.num + '번 ' + esc(s.name) + '</div><div class="qrc-sub">' + esc(s.className) + '</div></div>';
        }).join('') + '</div>';
    } else {
      var subj = ui.qrSubject || state.subject;
      var grade = cls.grade;
      body = '<div class="qr-ctx-row"><div class="seg qr-subjseg">' + M.subjects.map(function (sb) {
        return '<button type="button" class="' + (subj === sb.id ? 'on' : '') + '" data-qr-subject="' + sb.id + '">' + sb.name + '</button>';
      }).join('') + '</div><span class="qr-context">' + grade + '학년 · ' + SUBJ_BY_ID[subj].name + '</span></div>' +
        '<div class="qr-grid arc">' + M.arcadeGames.map(function (g) {
          return '<div class="qr-card"><div class="arc-no">GAME ' + g.no + '</div><div class="qr-mini" data-qr data-qr-url="' + esc(arcadeUrl(g.id, grade, subj)) + '"></div><div class="qrc-name">' + esc(g.name) + '</div><div class="qrc-sub">' + grade + '학년 · ' + SUBJ_BY_ID[subj].name + '</div></div>';
        }).join('') + '</div>';
    }
    return '<div class="overlay" data-overlay="qr"><div class="modal qr-modal" role="dialog" aria-modal="true" aria-label="QR 인쇄 미리보기">' +
      '<div class="modal-head"><h2 class="modal-title">QR 인쇄 미리보기</h2><button type="button" class="icon-btn" data-action="qr-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="seg qr-tabs"><button type="button" class="' + (tab === 'student' ? 'on' : '') + '" data-qr-tab="student">학생 QR</button><button type="button" class="' + (tab === 'arcade' ? 'on' : '') + '" data-qr-tab="arcade">아케이드 QR</button></div>' +
      '<div class="qr-body">' + body + '</div>' +
      '<div class="modal-foot"><button type="button" class="btn soft" data-action="qr-close">닫기</button><button type="button" class="btn primary" data-action="do-print">인쇄</button></div>' +
      '</div></div>';
  }
  function resetModalHTML() {
    return '<div class="overlay" data-overlay="reset"><div class="modal sm" role="alertdialog" aria-modal="true">' +
      '<h2 class="modal-title">' + state.archive.year + '학년도 기록을 리셋할까요?</h2>' +
      '<div class="modal-acts"><button type="button" class="btn soft" data-action="reset-close">취소</button><button type="button" class="btn danger" data-action="reset-confirm">리셋</button></div>' +
      '</div></div>';
  }

  /* ---------- 공용 확인 모달 (v2.6) — 되돌릴 수 없는 조작 앞에 항상 한 번 묻는다 ---------- */
  function askConfirm(cfg) {
    state.ui.confirm = cfg;
    render();
  }
  function confirmModalHTML() {
    var c = state.ui.confirm;
    if (!c) return '';
    var lines = (c.lines || []).map(function (l) { return '<li>' + l + '</li>'; }).join('');
    return '<div class="overlay" data-overlay="confirm"><div class="backdrop" data-action="confirm-cancel"></div>' +
      '<div class="modal sm confirm-modal" role="alertdialog" aria-modal="true" aria-label="' + esc(c.title) + '">' +
      '<h2 class="modal-title">' + esc(c.title) + '</h2>' +
      (lines ? '<ul class="cf-list">' + lines + '</ul>' : '') +
      (c.note ? '<p class="cf-note">' + esc(c.note) + '</p>' : '') +
      '<div class="modal-acts"><button type="button" class="btn soft" data-action="confirm-cancel">취소</button>' +
      '<button type="button" class="btn ' + (c.danger ? 'danger' : 'primary') + '" data-action="confirm-ok">' + esc(c.okLabel || '확인') + '</button></div>' +
      '</div></div>';
  }
  function confirmOk() {
    var c = state.ui.confirm;
    state.ui.confirm = null;
    if (!c) return;
    var d = c.data || {};
    switch (c.key) {
      case 'master-range': doMasterApply(); break;
      case 'preset-load': doPresetLoad(); break;
      case 'preset-del': doPresetDel(); break;
      case 'ai-apply': applyAiPreview(); break;
      case 'test-confirm-all': doConfirmAll(); break;
      case 'test-publish-all': doPublishAll(); break;
      case 'test-recall-all': doRecallAll(); break;
      case 'g-revoke': guardianAct('g-revoke', d.sid, d.gid); break;
      case 'g-reject': guardianAct('g-reject', d.sid, d.gid); break;
      case 'g-reissue': guardianAct('g-reissue', d.sid, d.gid); break;
      case 'pin-reset': doPinReset(d.sid); break;
      case 'qr-reissue': doReissueQR(d.sid); break;
      case 'promise-del': doPromiseDel(d.id); break;
      case 'done-reset': doDoneReset(); break;
      case 'board-del': doBoardDel(d.cid); break;
      case 'board-reset': doBoardReset(); break;
      case 'board-col-del': doBoardColDel(d.colId); break;
      case 'board-archive-load': doBoardArchiveLoad(d.aid); break;
      case 'board-archive-del': doBoardArchiveDel(d.aid); break;
      case 'cloud-reset': doCloudReset(); break;
      case 'poll-reset': doPollReset(); break;
    }
    if (state.ui.confirm) { render(); }
  }

  /* ---------- 오버레이 렌더 ---------- */
  var prevOverlays = {};
  function instantize(html, key, prev) {
    if (!html || !prev[key]) return html;
    return html.replace(/class="([^"]*)"/, function (m, c) { return 'class="' + c + ' instant"'; });
  }
  function anyOverlayOpen() {
    return !!(state.students.drawer || state.ui.classSheet || state.ui.classAddOpen || state.ui.aiOpen || state.ui.qrOpen || state.ui.resetOpen ||
      state.test.resultStudent || state.guardianOpen || state.letterOpen || state.accountOpen ||
      state.test.createOpen || state.tools.tvOpen || state.tools.seatOptsOpen || state.master.preview ||
      state.ui.confirm || state.ourClass.ttSheet);
  }
  function renderOverlays() {
    var cur = {
      stu: !!state.students.drawer, 'class': state.ui.classSheet, classadd: !!state.ui.classAddOpen, ai: state.ui.aiOpen, qr: state.ui.qrOpen, reset: state.ui.resetOpen,
      result: !!state.test.resultStudent, guardian: state.guardianOpen,
      letter: state.letterOpen, account: state.accountOpen, create: state.test.createOpen,
      seatopt: state.tools.seatOptsOpen, master: !!state.master.preview, confirm: !!state.ui.confirm
    };
    var html = '';
    if (cur.stu) html += instantize(stuDrawerHTML(), 'stu', prevOverlays);
    if (cur['class']) html += instantize(classSheetHTML(), 'class', prevOverlays);
    if (cur.classadd) html += instantize(classAddModalHTML(), 'classadd', prevOverlays);
    if (cur.ai) html += instantize(aiModalHTML(), 'ai', prevOverlays);
    if (cur.qr) html += instantize(qrModalHTML(), 'qr', prevOverlays);
    if (cur.reset) html += instantize(resetModalHTML(), 'reset', prevOverlays);
    if (cur.result) html += instantize(resultSheetHTML(), 'result', prevOverlays);
    if (cur.guardian) html += instantize(guardianSheetHTML(), 'guardian', prevOverlays);
    if (cur.letter) html += instantize(letterModalHTML(), 'letter', prevOverlays);
    if (cur.account) html += instantize(accountModalHTML(), 'account', prevOverlays);
    if (cur.create) html += instantize(createModalHTML(), 'create', prevOverlays);
    if (cur.seatopt) html += instantize(seatOptsSheetHTML(), 'seatopt', prevOverlays);
    if (cur.master) html += instantize(masterPreviewHTML(), 'master', prevOverlays);
    if (cur.confirm) html += confirmModalHTML();
    html += ttSheetHTML();
    html += tvModeHTML();
    prevOverlays = cur;
    $('#overlays').innerHTML = html;
    document.body.classList.toggle('no-scroll', anyOverlayOpen());
  }

  /* ---------- QR 그리기 ---------- */
  /* 경량화 — qrcode.min.js(20.9KB)는 첫 화면에는 쓰지 않으므로 QR을 처음 그릴 때 한 번만 불러온다.
     로드가 끝나면 대기 중이던 [data-qr]와 크게 보기 QR을 다시 그린다. (실패 시 다음 요구에 다시 시도) */
  var qrLibState = 0; /* 0 없음 · 1 로딩 중 · 2 준비됨 */
  var qrLibPromise = null;
  function ensureQrLib() {
    if (window.qrcode) { qrLibState = 2; return Promise.resolve(true); }
    if (qrLibState === 1 && qrLibPromise) return qrLibPromise;
    qrLibState = 1;
    qrLibPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'assets/teacher_v26/qrcode.min.js';
      s.async = true;
      s.onload = function () {
        qrLibState = 2;
        try { paintQRs(); } catch (e) { }
        if (QR_LIVE.open) { try { paintQrLive(); } catch (e2) { } }
        resolve(true);
      };
      s.onerror = function () { qrLibState = 0; qrLibPromise = null; resolve(false); };
      document.head.appendChild(s);
    });
    return qrLibPromise;
  }
  var qrCache = {};
  function qrSvg(text) {
    if (!window.qrcode) { ensureQrLib(); return '<div class="qr-fail" aria-hidden="true"></div>'; }
    if (qrCache[text]) return qrCache[text];
    var svg;
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      var n = qr.getModuleCount(), pad = 2, d = '';
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z';
      }
      var size = n + pad * 2;
      svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="' + size + '" height="' + size + '" fill="#fff"/><path d="' + d + '" fill="#191F28"/></svg>';
    } catch (e) { svg = '<div class="qr-fail"></div>'; }
    qrCache[text] = svg;
    return svg;
  }
  function paintQRs() {
    var nodes = $$('[data-qr]');
    if (!nodes.length) return;
    if (!window.qrcode) { ensureQrLib(); return; } /* 라이브러리 도착 후 ensureQrLib onload 가 다시 호출 */
    nodes.forEach(function (el) {
      var url = el.getAttribute('data-qr-url');
      if (!url) return;
      if (el.getAttribute('data-qr-painted') === url) return;
      el.innerHTML = qrSvg(url);
      el.setAttribute('data-qr-painted', url);
    });
  }

  /* =====================================================================
     v2.8 — QR 크게 보기 (학생 참여 4종: 보드·질문·의견함·워드클라우드·설문·투표)
     · 네이티브 <dialog> 전체 화면 · 반 고정 QR / 이 활동 전용 QR 두 탭
     · 로컬 qrcode.min.js(qrSvg) 재사용 — 외부 CDN 없음 · 실제 스캔 가능한 QR SVG
     ===================================================================== */
  var QR_LIVE_BASE = 'https://soulizer7876.github.io/ysystem-v6-preview/';
  var QR_LIVE = { open: false, tab: 'class', tool: 'board', clsId: null };
  var QR_LIVE_DLG = null;
  var QR_LIVE_TOOL_NAME = { board: '우리 반 보드', qna: '질문·의견함', cloud: '워드클라우드', poll: '맞춤 설문·투표' };
  var QR_LIVE_TOOL_EMOJI = { board: '📌', qna: '💬', cloud: '☁️', poll: '📊' };
  function qrLiveBtnHTML(tool) {
    return '<button type="button" class="btn soft qr-live-btn" data-action="qr-live-open" data-tool="' + esc(tool) + '">' + ICONS.qr + '<span>QR 크게 보기</span></button>';
  }
  function qrLiveClassCode(clsId) {
    var S = srv();
    if (S && typeof S.classUuid === 'function') { var u = S.classUuid(clsId); if (u) return u; }
    return clsId;
  }
  function qrLiveClassUrl(clsId) {
    return QR_LIVE_BASE + '?live=' + encodeURIComponent(qrLiveClassCode(clsId));
  }
  function qrLiveActivityId(tool, clsId) {
    if (tool === 'board') return boardState(clsId).activityId;
    if (tool === 'qna') return qnaState(clsId).activityId;
    if (tool === 'cloud') return cloudState(clsId).activityId;
    if (tool === 'poll') { var p = pollActive(clsId); return p ? p.id : ''; }
    return '';
  }
  function qrLiveToolUrl(tool, clsId) {
    var kind = liveKind(tool) || tool;
    return qrLiveClassUrl(clsId) + '&kind=' + encodeURIComponent(kind) + '&id=' + encodeURIComponent(qrLiveActivityId(tool, clsId));
  }
  function qrLiveStateOf(tool, clsId) {
    if (tool === 'cloud') {
      var vis = cloudDisplay(clsId);
      return '낱말 ' + vis.length + '개 · ' + (vis.length ? '받는 중' : '아직 비어 있음');
    }
    if (tool === 'poll') {
      var p = pollActive(clsId);
      return p ? ('설문 ' + pollState(clsId).items.length + '개 · ' + pollTotal(p) + '표') : '';
    }
    if (tool === 'qna') return '질문 ' + qnaState(clsId).items.filter(function (q) { return !q.hidden; }).length + '개';
    return '카드 ' + boardVisible(clsId).length + '장';
  }
  function qrLiveHTML() {
    var clsId = QR_LIVE.clsId || state.classId;
    var cls = CLASS_BY_ID[clsId] || M.classes[0];
    var tool = QR_LIVE.tool || 'board';
    var tab = QR_LIVE.tab === 'activity' ? 'activity' : 'class';
    var url = tab === 'activity' ? qrLiveToolUrl(tool, clsId) : qrLiveClassUrl(clsId);
    var name = QR_LIVE_TOOL_NAME[tool] || '학생 참여';
    var emoji = QR_LIVE_TOOL_EMOJI[tool] || '📱';
    var which = tab === 'activity' ? '🎯 이 활동 전용 QR' : '📌 반 고정 QR';
    var desc = tab === 'activity'
      ? ('지금 이 ' + esc(name) + ' 활동으로 바로 들어와요. 새 활동을 열면 이 QR 도 새로 바뀌어요.')
      : ('한 번만 찍어 두면 지금 열어 둔 활동으로 이어져요. ' + esc(cls.fullName || cls.name) + '에서 두고두고 쓰는 QR 이에요.');
    var active = tab === 'activity' ? 'activity' : 'class';
    return '<div class="qrl-in" data-qrl-tool="' + esc(tool) + '" data-qrl-tab-cur="' + active + '">' +
      '<header class="qrl-head"><div class="qrl-head-l"><span class="qrl-kicker">' + emoji + ' QR 크게 보기</span>' +
        '<b class="qrl-tool">' + esc(name) + '</b><span class="qrl-cls">' + esc(cls.fullName || cls.name) + ' · ' + esc(qrLiveStateOf(tool, clsId)) + '</span></div>' +
        '<button type="button" class="qrl-close" data-qrl-close aria-label="닫기">✕</button></header>' +
      '<div class="qrl-tabs" role="tablist" aria-label="QR 종류">' +
        '<button type="button" role="tab" aria-selected="' + (tab === 'class') + '" class="qrl-tab' + (tab === 'class' ? ' on' : '') + '" data-qrl-tab="class">📌 반 고정 QR</button>' +
        '<button type="button" role="tab" aria-selected="' + (tab === 'activity') + '" class="qrl-tab' + (tab === 'activity' ? ' on' : '') + '" data-qrl-tab="activity">🎯 이 활동 전용 QR</button>' +
      '</div>' +
      '<div class="qrl-body">' +
        '<div class="qrl-qr-card"><div class="qrl-qr" data-qrl-qr>' + qrSvg(url) + '</div></div>' +
        '<div class="qrl-info"><b class="qrl-which">' + which + '</b><p class="qrl-desc">' + desc + '</p>' +
          '<code class="qrl-url">' + esc(url.replace(/^https?:\/\//, '')) + '</code></div>' +
      '</div>' +
      '<p class="qrl-honest">실시간 학생 연동 준비 중 · 지금은 이 화면에서 직접 받아요</p>' +
      '</div>';
  }
  function qrLiveDlgEl() {
    if (QR_LIVE_DLG && QR_LIVE_DLG.parentNode) return QR_LIVE_DLG;
    var dlg = document.createElement('dialog');
    dlg.className = 'qr-live-dlg';
    dlg.setAttribute('aria-label', 'QR 크게 보기');
    dlg.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('button[data-qrl-tab]') : null;
      if (t) { QR_LIVE.tab = t.getAttribute('data-qrl-tab') === 'activity' ? 'activity' : 'class'; paintQrLive(); return; }
      if (ev.target.closest && ev.target.closest('[data-qrl-close]')) { closeQrLive(); return; }
      if (ev.target === dlg) closeQrLive();
    });
    dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); closeQrLive(); });
    document.body.appendChild(dlg);
    QR_LIVE_DLG = dlg;
    return dlg;
  }
  function paintQrLive() {
    var dlg = qrLiveDlgEl();
    dlg.classList.toggle('on-tv', !!state.tools.tvOpen);
    dlg.setAttribute('data-tool', QR_LIVE.tool || '');
    dlg.innerHTML = qrLiveHTML();
    if (!dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
  }
  function openQrLive(tool) {
    var t = QR_LIVE_TOOL_NAME[tool] ? tool : 'board';
    QR_LIVE = { open: true, tab: 'class', tool: t, clsId: state.classId };
    paintQrLive();
  }
  function closeQrLive() {
    QR_LIVE.open = false;
    if (QR_LIVE_DLG && QR_LIVE_DLG.open) { try { QR_LIVE_DLG.close(); } catch (e) {} }
  }

  /* ---------- 토스트 (v2.3: 1초 되돌리기 액션 버튼 지원) ---------- */
  var toastTimer = null;
  var toastActionFn = null;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    toastActionFn = null;
    t.classList.remove('has-act');
    t.textContent = msg;
    t.hidden = false;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2400);
  }
  function toastUndo(msg, label, fn, ms) {
    var t = $('#toast');
    if (!t) return;
    var dur = ms || 1000;
    toastActionFn = fn;
    t.innerHTML = '<span class="toast-msg">' + esc(msg) + '</span><button type="button" class="toast-act" data-toast-act="1">' + esc(label) + '</button>';
    t.hidden = false;
    t.classList.add('has-act');
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show'); t.hidden = true; t.classList.remove('has-act'); toastActionFn = null;
    }, dur);
  }
  function hideToast() {
    var t = $('#toast');
    if (!t) return;
    clearTimeout(toastTimer);
    t.classList.remove('show'); t.hidden = true;
    t.classList.remove('has-act');
    toastActionFn = null;
  }

  /* ---------- 타이머 소리 (종료 1회) ---------- */
  function beep() {
    try {
      if (!state.tools.timer.sound) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 1.0);
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 1400);
    } catch (e) { /* 소리 실패는 무시 */ }
  }

  /* ---------- 전체 렌더 ---------- */
  function render() {
    renderChrome();
    if (liveServer()) liveRenderHooks();
    var v = $('#view');
    /* v3.2 — 실계정: 학급 목록을 확인하기 전에는 절대 온보딩(첫 학급 만들기)으로 떨어지지 않는다.
       불러오는 중이면 로딩, 서버 오류·시간 초과면 다시 시도 화면을 보여 준다. */
    var load = liveLoadState();
    if (load.live && !M.classes.length && load.status !== 'ready') {
      v.innerHTML = load.status === 'error' ? viewClassLoadError(load) : viewClassLoading();
      renderOverlays();
      return;
    }
    if (!M.classes.length) { v.innerHTML = viewOnboard(); renderOverlays(); return; }
    if (state.tab === 'today') v.innerHTML = viewToday();
    else if (state.tab === 'ourclass') v.innerHTML = viewOurClass();
    else if (state.tab === 'test') v.innerHTML = (state.test.view === 'detail' && curAssessment()) ? viewTestDetail() : viewTestList();
    else if (state.tab === 'tools') v.innerHTML = viewTools();
    else if (state.tab === 'settings') v.innerHTML = viewSettings();
    else if (state.tab === 'students') v.innerHTML = viewStudents();
    else if (state.tab === 'convenience') v.innerHTML = viewConvenience();
    else v.innerHTML = viewArchive();
    renderOverlays();
    paintQRs();
    paintTimer();
    toolsAfterRender();
    if (state.ui.aiOpen) {
      var ai = $('#aiInput');
      if (ai) { try { ai.focus({ preventScroll: true }); } catch (e) { ai.focus(); } }
    }
  }

  /* =====================================================================
     상태 변경 · 액션
     ===================================================================== */
  function syncSettingsScope() {
    if (state.settings.classId !== state.classId || !CLASS_BY_ID[state.settings.classId]) {
      state.settings.classId = state.classId; state.settings.draft = null;
    }
  }
  function closeAllOverlays() {
    state.students.drawer = null;
    state.ui.classSheet = false;
    state.ui.classAddOpen = false;
    state.ui.aiOpen = false;
    state.ui.qrOpen = false;
    state.ui.resetOpen = false;
    state.test.resultStudent = null;
    state.test.createOpen = false;
    state.guardianOpen = false;
    state.letterOpen = false;
    state.accountOpen = false;
    state.tools.seatOptsOpen = false;
    state.master.preview = null;
    state.master.confirm = false;
    state.ui.confirm = null;
    state.ourClass.ttSheet = false;
    closeQrLive();
  }
  function setTab(tab) {
    if (!TABS.some(function (t) { return t.id === tab; })) return;
    if (tab !== 'tools') toolsCancelTransient();
    state.tab = tab;
    closeAllOverlays();
    if (tab === 'settings') syncSettingsScope();
    if (tab === 'students') ensureSelection();
    window.scrollTo(0, 0);
    render();
  }
  function setClass(id) {
    if (!CLASS_BY_ID[id]) return;
    if (state.classId === id) { state.ui.classSheet = false; render(); return; }
    /* 학급을 바꾸면 8개 탭이 모두 이 학급 내용으로 바뀐다 (우리 반 데이터까지) */
    state.classId = id;
    if (liveServer()) saveLastClassId(id);
    state.settings.classId = id;
    state.settings.draft = null;
    state.neisDemo = null;
    state.today.filter = 'all';
    state.students.drawer = null;
    state.students.tab = 'overview';
    state.students.selected = null;
    state.students.q = '';
    state.ui.classSheet = false;
    state.ui.aiOpen = false;
    state.ui.qrOpen = false;
    state.test.view = 'list';
    state.test.assessmentId = null;
    state.test.resultStudent = null;
    state.test.statusFilter = 'all';
    state.test.nowDismissed = false;
    state.test.wrongOnly = false;
    state.test.createOpen = false;
    state.ourClass.noticeForm = false;
    state.ourClass.editId = null;
    state.ourClass.ttPick = null;
    state.ourClass.weeklyMode = 'direct';
    state.ourClass.driveFile = null;
    state.ourClass.draft = { title: '', body: '', audience: 'parent', important: false };
    state.guardianOpen = false;
    state.letterOpen = false;
    state.accountOpen = false;
    state.tools.openCard = null;
    state.tools.tvOpen = false;
    state.tools.seatOptsOpen = false;
    state.convenience.sid = null;
    Object.keys(state.grant).forEach(function (k) { var gg = state.grant[k]; gg.sel = {}; gg.reason = ''; gg.one = ''; });
    state.master.preview = null;
    state.master.confirm = false;
    state.master.pwCond = '';
    state.settings.masterSel = {};
    state.settings.masterUndo = null;
    state.settings.masterBanner = null;
    toolsCancelTransient();
    state.letterClassId = id;
    window.scrollTo(0, 0);
    render();
  }
  function setSubject(id) {
    if (!SUBJ_BY_ID[id] || state.subject === id) return;
    state.subject = id;
    state.settings.draft = null;
    state.ui.qrSubject = id;
    render();
  }
  function openSheet(sid, tab) {
    if (!STUD_BY_ID[sid]) return;
    state.students.drawer = sid;
    state.students.tab = tab || state.students.tab || 'overview';
    state.students.selected = sid;
    var gd = grantCtx('drawer');
    gd.tgt = 'one'; gd.one = sid;
    render();
  }
  function closeSheet() { state.students.drawer = null; render(); }

  function openResultSheet(sid) {
    var a = curAssessment();
    if (!a) return;
    if (!a.results.some(function (r) { return r.studentId === sid; })) {
      var s = STUD_BY_ID[sid];
      if (s && a.results) a.results.push({ studentId: sid, num: s.num, name: s.name, submitted: false, score: null, total: a.questions, wrongNos: [], wrongCount: 0, graded: false, manualPending: 0, published: false, revisionNo: 1, recalled: false, retried: 0, retryCorrect: 0, comment: '', acks: { '엄마': null, '아빠': null } });
    }
    state.test.resultStudent = sid;
    render();
  }

  function openCreate(type, prefill) {
    if (!type && state.test.createDraft) type = state.test.createDraft.type;
    state.test.createDraft = makeDraft(type || 'unit', prefill || {});
    state.test.createOpen = true;
    render();
  }
  function createMinStep(dir) {
    var d = state.test.createDraft;
    if (!d) return;
    d.minutes = Math.max(5, Math.min(120, d.minutes + dir * 5));
    render();
  }
  function saveCreated(asDraft) {
    var d = state.test.createDraft;
    if (!d) return;
    if (liveServer()) { saveCreatedLive(asDraft); return; }
    var cls = CLASS_BY_ID[d.classId] || M.classes[0];
    var units = unitsForClass(d.classId, d.subject, d.semester);
    var unitName = units[Math.min(d.unitIdx || 0, Math.max(0, units.length - 1))] || '';
    var subjName = subjectName(d.subject);
    var items = [];
    if (d.type === 'word' || d.type === 'sentence') {
      items = genItems(d.type, subjName, d.qcount);
    } else {
      items = genItems('unit', subjName, d.qcount);
    }
    var id = 'new-' + Date.now();
    var a = {
      id: id, classId: cls.id, className: cls.name, type: d.type, subject: d.subject, publisher: d.publisher,
      unitIdx: d.unitIdx, unit: unitName, title: (d.title || autoTitle(d)).trim(), status: asDraft ? 'draft' : 'open',
      questions: items.length, minutes: d.minutes, submitted: 0, size: classCount(cls.id),
      gradedCount: 0, manualPending: 0, ackCount: 0, avg: 0, publishedAt: null, revisionNo: 1, remainingMin: d.minutes,
      openAt: asDraft ? '' : nowClock(), items: items, results: [], mostWrong: []
    };
    M.assessments.unshift(a);
    state.test.createOpen = false;
    state.tab = 'test';
    state.test.view = 'list';
    state.test.statusFilter = 'all';
    window.scrollTo(0, 0);
    render();
    toast(asDraft ? '초안으로 저장했어요' : '평가를 배정했어요');
  }
  function genItems(type, subjName, n) {
    var out = [];
    for (var i = 1; i <= n; i++) {
      var kind = type === 'word' ? 'short' : type === 'sentence' ? 'sentence' : ((i % 7 === 0) ? 'essay' : (i % 5 === 0) ? 'ox' : (i % 3 === 0) ? 'short' : 'mc');
      var tl = kind === 'essay' ? ('서술형 · ' + subjName) : kind === 'ox' ? ('OX · ' + subjName) : kind === 'short' ? (type === 'word' ? '영어 단어 · 영타' : ('단답형 · ' + subjName)) : kind === 'sentence' ? '영어 문장 · 영타' : ('객관식 · ' + subjName);
      out.push({
        no: i, kind: kind, typeLabel: tl,
        prompt: type === 'word' ? (i + '번 단어의 뜻을 보고 영어 단어를 쓰세요.') : type === 'sentence' ? (i + '번 문장을 영어로 쓰세요.') : (subjName + ' ' + i + '번 문항'),
        answerText: '정답', answerHTML: '정답', concept: subjName, expl: '교과서 개념을 다시 확인해요.', manual: kind === 'essay'
      });
    }
    return out;
  }

  function testCounts(a) {
    var st = statA(a);
    var pendingRows = a.results.filter(function (r) { return r.submitted && (r.manualPending > 0 || !r.graded); }).length;
    var pendingItems = a.results.reduce(function (n, r) { return n + (r.submitted && !(r.graded && r.manualPending === 0) ? (r.manualPending || 1) : 0); }, 0);
    var ready = a.results.filter(function (r) { return r.submitted && r.graded && r.manualPending === 0; }).length;
    var pub = a.results.filter(function (r) { return r.published; }).length;
    return { st: st, pendingRows: pendingRows, pendingItems: pendingItems, ready: ready, pub: pub };
  }
  function confirmAll() {
    var a = curAssessment();
    if (!a) return;
    var c = testCounts(a);
    if (!c.pendingRows) { toast('확정할 채점이 없어요'); return; }
    askConfirm({
      key: 'test-confirm-all', okLabel: c.pendingRows + '명 확정',
      title: '확인 필요 ' + c.pendingRows + '명의 채점을 확정할까요?',
      lines: [
        '대상 · ' + esc(a.className) + ' ' + esc(subjectName(a.subject)) + ' · ' + esc(a.title),
        '응시 ' + c.st.submitted + '명 중 <b>' + c.pendingRows + '명</b>의 확인 필요 채점이 확정돼요',
        '미응시 ' + c.st.unsub + '명은 그대로 남아요',
        '확정 뒤에도 학생별 결과에서 다시 고칠 수 있어요'
      ],
      note: '확정해야 학부모에게 공개할 수 있어요.'
    });
  }
  function doConfirmAll() {
    var a = curAssessment();
    if (!a) return;
    var n = 0;
    a.results.forEach(function (r) { if (r.submitted && (r.manualPending > 0 || !r.graded)) { r.graded = true; r.manualPending = 0; n++; } });
    toast(n ? ('채점 확정 · ' + n + '명') : '확정할 채점이 없어요');
    render();
  }
  function publishAll() {
    var a = curAssessment();
    if (!a || !canPublish(a)) return;
    var c = testCounts(a);
    askConfirm({
      key: 'test-publish-all', okLabel: '학부모에게 공개',
      title: '학부모에게 공개할까요?',
      lines: [
        '대상 · ' + esc(a.className) + ' ' + esc(subjectName(a.subject)) + ' · ' + esc(a.title),
        '응시 ' + c.st.submitted + '명 중 <b>' + c.ready + '명</b> 결과를 공개해요',
        c.st.manual ? '확정하지 못한 ' + c.st.manual + '건은 빠집니다' : '확인 필요로 남은 채점은 없어요',
        '미응시 ' + c.st.unsub + '명은 제외돼요',
        '잘못 공개했으면 <b>일괄 회수</b>할 수 있어요'
      ]
    });
  }
  function doPublishAll() {
    var a = curAssessment();
    if (!a) return;
    a.results.forEach(function (r) { if (r.submitted && r.graded && r.manualPending === 0) r.published = true; });
    a.status = 'published';
    if (!a.publishedAt) a.publishedAt = nowClock();
    toast('학부모에게 공개했어요');
    render();
  }
  function recallAllAsk() {
    var a = curAssessment();
    if (!a) return;
    var c = testCounts(a);
    if (!c.pub) { toast('회수할 공개가 없어요'); return; }
    askConfirm({
      key: 'test-recall-all', danger: true, okLabel: '모두 회수',
      title: '학부모 공개를 모두 회수할까요?',
      lines: [
        '대상 · ' + esc(a.className) + ' ' + esc(subjectName(a.subject)) + ' · ' + esc(a.title),
        '공개된 <b>' + c.pub + '명</b> 결과가 모두 비공개로 돌아가요',
        '학부모 화면에는 “선생님이 다시 확인하고 있어요”로 보여요',
        '다시 공개하면 확인이 새로 시작돼요'
      ]
    });
  }
  function doRecallAll() {
    var a = curAssessment();
    if (!a) return;
    var n = 0;
    a.results.forEach(function (r) {
      if (r.published) { r.published = false; r.recalled = true; r.hadPublish = true; n++; }
    });
    a.status = 'graded';
    render();
    toast('학부모 공개 ' + n + '명을 모두 회수했어요');
  }
  function togglePublish(r) {
    if (!canTogglePublish(r)) return;
    var a = curAssessment();
    if (r.published) {
      r.published = false; r.recalled = true; r.hadPublish = true;
      toast('회수했어요 · 학부모 화면: 선생님이 다시 확인하고 있어요');
    } else {
      if (r.recalled || r.hadPublish) {
        r.revisionNo = (r.revisionNo || 1) + 1;
        r.acks = { '엄마': null, '아빠': null };
        if (a) a.revisionNo = Math.max(a.revisionNo || 1, r.revisionNo);
        toast('r' + r.revisionNo + '로 다시 공개했어요 · 확인이 새로 시작돼요');
      } else {
        toast('학부모에게 공개했어요');
      }
      r.published = true; r.recalled = false; r.hadPublish = true;
    }
    render();
  }

  /* ---------- 타이머 액션 ---------- */
  function timerToggle() {
    var t = state.tools.timer;
    if (t.running) {
      t.left = timerRemain();
      t.running = false;
      t.deadline = 0;
    } else {
      if (t.left <= 0) { t.left = t.total; t.done = false; }
      t.running = true;
      t.done = false;
      t.deadline = Date.now() + t.left * 1000;
    }
    render();
  }
  function timerReset() { var t = state.tools.timer; t.running = false; t.done = false; t.left = t.total; t.deadline = 0; render(); }
  function timerPlus() {
    var t = state.tools.timer;
    var left = timerRemain() + 60;
    t.done = false;
    t.left = left;
    if (t.running) t.deadline = Date.now() + left * 1000;
    render();
  }
  function timerStep(dir) {
    var t = state.tools.timer;
    var left = Math.max(0, timerRemain() + dir * 60);
    t.left = left;
    if (t.running) t.deadline = Date.now() + left * 1000;
    if (left === 0) { t.running = false; t.done = true; }
    render();
  }
  function timerPreset(sec) {
    var t = state.tools.timer;
    t.running = false; t.done = false; t.total = sec; t.left = sec; t.deadline = 0;
    render();
  }
  function timerTick() {
    noiseTick();
    var t = state.tools.timer;
    if (!t.running) return;
    var left = timerRemain();
    if (left <= 0) {
      t.left = 0; t.running = false; t.done = true; t.deadline = 0;
      render();
      toast('시간이 끝났어요!');
      beep();
      return;
    }
    t.left = left;
    paintTimer();
  }

  /* ---------- 기타 액션 ---------- */
  function pinReset(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    askConfirm({
      key: 'pin-reset', data: { sid: sid }, danger: true, okLabel: 'PIN 초기화',
      title: s.name + '의 PIN을 초기화할까요?',
      lines: [s.name + ' · ' + esc(s.className) + ' · ' + s.num + '번', '학생이 다음 접속 때 새 4자리 PIN을 정해요', '지금 PIN으로는 바로 들어올 수 없어요']
    });
  }
  function doPinReset(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var S = srv();
    if (liveServer() && S && S.resetPin) {
      /* 실계정 모드 — teacher_reset_student_pin 이 성공했을 때만 완료 표시·토스트(실패 시 거짓 성공 금지) */
      S.resetPin(s.classId, s).then(function (res) {
        if (res && res.ok !== false) {
          s.pinResetAt = '방금';
          toast('PIN을 초기화했어요 · 학생이 다음 접속 때 새 4자리 PIN을 정해요');
        } else {
          toast('PIN을 초기화하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
        }
        render();
      }, function () {
        render();
        toast('PIN을 초기화하지 못했어요 · ' + SRV_MSG.network_error);
      });
      return;
    }
    s.pinResetAt = '방금';
    toast('PIN을 초기화했어요 · 학생이 다음 접속 때 새 4자리 PIN을 정해요');
    render();
    if (S && S.resetPin) S.resetPin(s.classId, s);
  }
  function guardianAsk(action, sid, gid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var g = (M.guardians[sid] || []).filter(function (x) { return x.id === gid; })[0];
    if (action === 'g-revoke' && g) {
      askConfirm({ key: 'g-revoke', data: { sid: sid, gid: gid }, danger: true, okLabel: '기기 해제', title: g.relation + ' 기기 연결을 해제할까요?',
        lines: [s.name + ' · ' + esc(g.relation) + ' 연결을 끊어요', '다시 연결하려면 새 링크를 발급해야 해요'] });
      return;
    }
    if (action === 'g-reject' && g) {
      askConfirm({ key: 'g-reject', data: { sid: sid, gid: gid }, danger: true, okLabel: '요청 거절', title: g.relation + ' 연결 요청을 거절할까요?',
        lines: [s.name + ' · ' + esc(g.relation) + ' 요청(' + esc(g.requestedAt || '') + ')', '거절하면 그 요청은 사라져요'] });
      return;
    }
    if (action === 'g-reissue') {
      askConfirm({ key: 'g-reissue', data: { sid: sid, gid: gid }, danger: true, okLabel: '재발급', title: s.name + ' 보호자 초대 링크를 재발급할까요?',
        lines: ['지금 링크는 바로 무효가 돼요', '보호자가 새 링크로 다시 연결해야 해요', '이미 연결된 기기는 그대로예요'] });
      return;
    }
    guardianAct(action, sid, gid);
  }
  function guardianAct(action, sid, gid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var gs = M.guardians[sid] || [];
    var g = gs.filter(function (x) { return x.id === gid; })[0];
    if (action === 'g-add-link') {
      var S1 = srv();
      if (liveServer() && S1 && S1.issueParentInvite) {
        /* 실계정 모드 — teacher_parent_invite_issue 성공(실토큰 발급) 시에만 완료 안내 */
        S1.issueParentInvite(s.classId, s, '보호자', { revoke_previous: false }).then(function (res) {
          if (res && res.ok !== false && S1.inviteTokenOf && S1.inviteTokenOf(s)) {
            s.extraLinks = (s.extraLinks || 0) + 1;
            toast('보호자 링크를 추가 발급했어요 · 기존 링크도 유효해요');
          } else toast('보호자 링크를 발급하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
          render();
        }, function () { toast('보호자 링크를 발급하지 못했어요 · ' + SRV_MSG.network_error); });
      } else {
        s.extraLinks = (s.extraLinks || 0) + 1;
        s.inviteIssued = true;
        toast('보호자 링크를 추가 발급했어요 · 기존 링크도 유효해요');
        if (S1 && S1.issueParentInvite) S1.issueParentInvite(s.classId, s, '보호자', { revoke_previous: false }).then(function () { render(); });
      }
    } else if (action === 'g-reissue') {
      var S2 = srv();
      var label2 = (g && g.relation) || '보호자';
      if (liveServer() && S2 && S2.issueParentInvite) {
        S2.issueParentInvite(s.classId, s, label2, { revoke_previous: true }).then(function (res) {
          if (res && res.ok !== false && S2.inviteTokenOf && S2.inviteTokenOf(s)) {
            s.inviteRevoked = false; s.reissuedAt = '방금';
            toast('초대 링크를 재발급했어요 · 기존 링크는 바로 무효');
          } else toast('초대 링크를 재발급하지 못했어요 · ' + srvErrMsg(res, '잠시 뒤 다시 시도해 주세요'));
          render();
        }, function () { toast('초대 링크를 재발급하지 못했어요 · ' + SRV_MSG.network_error); });
      } else {
        s.inviteRevoked = false; s.reissuedAt = '방금'; s.inviteIssued = true;
        toast('초대 링크를 재발급했어요 · 기존 링크는 바로 무효');
        if (S2 && S2.issueParentInvite) S2.issueParentInvite(s.classId, s, label2, { revoke_previous: true }).then(function () { render(); });
      }
    } else if (action === 'g-revoke') {
      if (!g) return;
      g.state = 'revoked'; g.revokedAt = '방금';
      toast(g.relation + ' 기기를 해제했어요');
      var S3 = srv();
      if (S3 && S3.revokeParentSession) S3.revokeParentSession(s.classId, s);
    } else if (action === 'g-approve') {
      if (!g) return;
      g.state = 'approved'; g.approvedAt = '방금';
      toast(g.relation + ' 연결을 승인했어요');
    } else if (action === 'g-reject') {
      if (!g) return;
      g.state = 'revoked'; g.revokedAt = '방금';
      toast('연결 요청을 거절했어요');
    } else if (action === 'g-invite-slot') {
      toast('미리보기에서는 실제 토큰을 만들지 않아요');
    }
    render();
  }
  function weekStartStr() {
    try {
      var d = new Date();
      var dow = d.getDay();
      var diff = dow === 0 ? -6 : 1 - dow;
      var m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diff);
      var mm = m.getMonth() + 1, dd = m.getDate();
      return m.getFullYear() + '-' + (mm < 10 ? '0' + mm : mm) + '-' + (dd < 10 ? '0' + dd : dd);
    } catch (e) { return null; }
  }
  function ourClassAct(action, el) {
    var oc = state.ourClass;
    var d = el.dataset;
    if (action === 'oc-notice-new') {
      oc.noticeForm = true; oc.editId = null;
      oc.draft = { title: '', body: '', audience: 'parent', important: false };
    } else if (action === 'oc-notice-cancel') {
      oc.noticeForm = false; oc.editId = null;
    } else if (action === 'oc-notice-save') {
      var dr = oc.draft;
      var title = (dr.title || '').trim() || '제목 없는 공지';
      var S = srv();
      if (oc.editId) {
        var n = M.notices.filter(function (x) { return x.id === oc.editId; })[0];
        if (n) {
          n.title = title.slice(0, 40); n.body = dr.body || ''; n.audience = dr.audience; n.important = dr.important;
          n.revisionNo = (n.revisionNo || 1) + 1; n.updatedAt = nowIso();
          toast('공지를 수정했어요 · r' + n.revisionNo + ' (확인 새로 시작)');
          if (S && S.saveNotice) S.saveNotice(state.classId, { serverId: n.serverId, title: n.title, body: n.body, audience: n.audience, important: n.important });
        }
      } else {
        var nn = { id: 'nt-' + Date.now(), classId: state.classId, title: title.slice(0, 40), body: dr.body || '', audience: dr.audience, important: dr.important, revisionNo: 1, updatedAt: nowIso(), hidden: false };
        M.notices.unshift(nn);
        toast('공지를 올렸어요');
        if (S && S.saveNotice) S.saveNotice(state.classId, { title: nn.title, body: nn.body, audience: nn.audience, important: nn.important }).then(function (res) { if (res && res.ok && res.notice && res.notice.notice_id) nn.serverId = res.notice.notice_id; });
      }
      oc.noticeForm = false; oc.editId = null;
    } else if (action === 'oc-notice-edit') {
      var n2 = M.notices.filter(function (x) { return x.id === d.id; })[0];
      if (n2) {
        oc.editId = n2.id; oc.noticeForm = true;
        oc.draft = { title: n2.title, body: n2.body, audience: n2.audience, important: n2.important };
      }
    } else if (action === 'oc-notice-hide') {
      var n3 = M.notices.filter(function (x) { return x.id === d.id; })[0];
      if (n3) {
        n3.hidden = true; toast('공지를 숨겼어요 · 학부모 화면에서 빠져요');
        var S3 = srv();
        if (S3 && S3.hideNotice) S3.hideNotice(state.classId, n3);
      }
    } else if (action === 'oc-important') {
      oc.draft.important = !oc.draft.important;
    } else if (action === 'oc-tt-copy') {
      var tt = hubOf(state.classId).timetable;
      var inc = clone(tt);
      hubOf(state.classId).timetable = inc;
      toast('지난 시간표를 복사했어요');
    } else if (action === 'oc-tt-save') {
      oc.ttPick = null;
      var Stt = srv();
      var pTt = (Stt && Stt.saveTimetable) ? Stt.saveTimetable(state.classId, hubOf(state.classId).timetable) : null;
      saveContractToast(pTt, '시간표를 저장했어요');
    } else if (action === 'oc-wl-copy') {
      var hw1 = hubOf(state.classId).weekly;
      if (!hw1.previous || !hw1.previous.rows) { toast('지난주 학습 안내가 아직 없어요'); return; }
      hw1.current.rows = clone(hw1.previous.rows);
      toast('지난주 학습을 복사했어요');
    } else if (action === 'oc-wl-save') {
      toast('주간 학습을 저장했어요');
      var Sw = srv();
      if (Sw && Sw.saveWeeklyGuide) Sw.saveWeeklyGuide(state.classId, hubOf(state.classId).weekly.current.rows, weekStartStr(), hubOf(state.classId).weekly.current.prep || null);
    } else if (action === 'oc-drive-apply') {
      var hw2 = hubOf(state.classId).weekly;
      hw2.current.rows = clone(hw2.converted);
      oc.weeklyMode = 'direct'; oc.driveFile = null;
      toast('주간 학습 표에 반영했어요 · 원본 파일명은 내려가지 않아요');
      var Sw2 = srv();
      if (Sw2 && Sw2.saveWeeklyGuide) Sw2.saveWeeklyGuide(state.classId, hw2.current.rows, weekStartStr(), hw2.current.prep || null);
    } else if (action === 'oc-cal-add') {
      /* v3.0 — 클린 스타트(실계정·미리 보기)에서는 예시 일정을 임의로 넣지 않는다 */
      if (cleanStartMode()) { toast('학사 일정 추가는 아직 열리지 않았어요 · 준비되면 화면에서 바로 넣을 수 있어요'); return; }
      var newCal = { id: 'cal-new-' + Date.now(), date: '2027-01-20', dateLabel: '1월 20일(수)', title: '겨울방학 마무리 안내', dday: 'D-19' };
      hubOf(state.classId).calendar.push(newCal);
      var Scal = srv();
      var pCal = (Scal && Scal.addCalendarItem) ? Scal.addCalendarItem(state.classId, newCal) : null;
      saveContractToast(pCal, '학사 일정에 추가했어요');
    } else if (action === 'oc-links-save') {
      var Slk = srv();
      var pLk = (Slk && Slk.saveClassLinks) ? Slk.saveClassLinks(state.classId, hubOf(state.classId).links) : null;
      saveContractToast(pLk, '학교 바로가기를 저장했어요');
    }
  }

  var CLICK_SEL = '[data-action],[data-tab],[data-class],[data-subject],[data-student],[data-rstudent],[data-stu-tab],[data-mod-toggle],[data-mod-reset],[data-mod-step],[data-mod-seg],[data-vis],[data-qr-tab],[data-qr-subject],[data-ai-example],[data-bulk-seg],[data-test-seg],[data-test-filter],[data-tsheet],[data-oc-aud],[data-tt-cell],[data-tt-subj],[data-weekly-mode],[data-drive-file],[data-type-tile],[data-cr-seg],[data-master-range],[data-reward-type],[data-desk-cell],[data-desk-id]';

  document.addEventListener('click', function (e) {
    /* v2.3: 토스트 안 1탭 액션 (되돌리기) */
    var tAct = e.target.closest ? e.target.closest('[data-toast-act]') : null;
    if (tAct) {
      e.preventDefault();
      var fn = toastActionFn;
      hideToast();
      if (typeof fn === 'function') fn();
      return;
    }
    /* TV: 1탭 숨김 (버튼이 아닌 곳을 누르면 크롬 토글) */
    var tvEl = e.target.closest ? e.target.closest('.tv') : null;
    if (tvEl) {
      var tvBtn = e.target.closest('button, [data-action]');
      if (!tvBtn) {
        state.tools.tvChrome = !state.tools.tvChrome;
        tvEl.classList.toggle('chrome-hidden', !state.tools.tvChrome);
        return;
      }
    }
    var el = e.target.closest ? e.target.closest(CLICK_SEL) : null;
    if (!el) return;
    var d = el.dataset;

    if (d.tab) { setTab(d.tab); return; }
    if (d.class) { setClass(d.class); return; }
    if (d.subject) { setSubject(d.subject); return; }
    if (d.modToggle) { toggleModule(d.modToggle); return; }
    if (d.modReset) { resetModule(d.modReset); return; }
    if (d.modStep) { stepModule(d.modStep, Number(d.dir), d.field); return; }
    if (d.modSeg) { setModSeg(d.modSeg, d.field, d.val); return; }
    if (d.vis) { if (d.sid) { draftFor(d.sid).vis = d.vis; render(); } return; }
    if (d.bulkSeg) {
      var dr = ensureSettingsDraft();
      if (d.bulkSeg === 'semester') {
        var wanted = Number(d.val);
        if (!semesterAllowed(settingsClassId(), wanted)) return;
        if (Number(dr.semester) !== wanted) { dr.semester = wanted; dr.unitIdx = 0; }
      }
      if (d.bulkSeg === 'publisher') dr.publisher = d.val;
      render(); return;
    }
    if (d.qrTab) { state.ui.qrTab = d.qrTab; if (d.qrTab === 'arcade') state.ui.qrSubject = state.ui.qrSubject || state.subject; render(); return; }
    if (d.qrSubject) { state.ui.qrSubject = d.qrSubject; render(); return; }
    if (d.aiExample) { var inp = $('#aiInput'); if (inp) { inp.value = d.aiExample; state.ui.aiError = ''; inp.focus(); } return; }
    if (d.student) { openSheet(d.student); return; }
    if (d.rstudent) { openSheet(d.rstudent, 'overview'); return; }
    if (d.stuTab) { state.students.tab = d.stuTab; render(); return; }
    if (d.testSeg) { state.test.seg = d.testSeg; state.test.wrongOnly = false; render(); return; }
    if (d.testFilter) { state.test.statusFilter = d.testFilter; render(); return; }
    if (d.tsheet) { openResultSheet(d.tsheet); return; }
    if (d.ocAud) { state.ourClass.draft.audience = d.ocAud; render(); return; }
    if (d.ttCell) {
      var pp = d.ttCell.split('-');
      state.ourClass.ttPick = { d: Number(pp[0]), p: Number(pp[1]) };
      state.ourClass.ttSheet = isMobile();
      render(); return;
    }
    if (d.ttSubj !== undefined) {
      var pick = state.ourClass.ttPick;
      if (pick) {
        hubOf(state.classId).timetable.cells[pick.d][pick.p] = d.ttSubj;
        state.ourClass.ttPick = null;
        state.ourClass.ttSheet = false;
        render();
        toast(d.ttSubj ? '시간표를 바꿨어요 · 저장을 눌러 주세요' : '시간표 칸을 비웠어요 · 저장을 눌러 주세요');
      } else toast('먼저 시간표 칸을 눌러 주세요');
      return;
    }
    if (d.weeklyMode) { state.ourClass.weeklyMode = d.weeklyMode; render(); return; }
    if (d.driveFile) { state.ourClass.driveFile = d.driveFile; state.ourClass.driveStep = 1; render(); return; }
    if (d.typeTile) {
      if (state.test.createOpen && state.test.createDraft) {
        var curD = state.test.createDraft;
        var wasAuto = !curD.titleTouched || curD.title === autoTitle(curD);
        var nd = makeDraft(d.typeTile, { classId: curD.classId, subject: (d.typeTile === 'unit' ? (curD.type === 'unit' ? curD.subject : state.subject) : 'eng'), unitIdx: curD.unitIdx });
        if (!wasAuto) { nd.title = curD.title; nd.titleTouched = true; }
        nd.minutes = curD.minutes; nd.period = curD.period; nd.showNow = curD.showNow; nd.pickMode = curD.pickMode;
        state.test.createDraft = nd;
      } else {
        openCreate(d.typeTile, {});
        return;
      }
      render(); return;
    }
    if (d.crSeg) { if (state.test.createDraft) { state.test.createDraft[d.crSeg] = d.val; render(); } return; }
    if (d.masterRange) {
      var ms = state.settings.masterSel || {};
      ms.range = (ms.range === d.masterRange) ? null : d.masterRange;
      state.settings.masterSel = ms;
      render(); return;
    }
    if (d.deskCell) {
      var dcp = String(d.deskCell).split(',');
      var Sdc = seatState(state.classId);
      if (!Sdc.edit) return;
      if (!Sdc.selDesk) { toast('먼저 옮길 책상을 눌러 주세요'); return; }
      seatDeskMoveTo(Number(dcp[0]), Number(dcp[1]));
      return;
    }
    if (d.deskId && !d.action) {
      if (state.tools._deskDragJust) { state.tools._deskDragJust = false; return; }
      var Sdk = seatState(state.classId);
      if (!Sdk.edit) return;
      Sdk.selDesk = (Sdk.selDesk === d.deskId) ? null : d.deskId;
      render(); SFX.tick();
      return;
    }

    if (d.action) {
      switch (d.action) {
        case 'ai-open': state.ui.aiOpen = true; state.ui.aiPreview = null; state.ui.aiError = ''; render(); break;
        case 'ai-close': state.ui.aiOpen = false; state.ui.aiPreview = null; state.ui.aiError = ''; render(); break;
        case 'confirm-ok': confirmOk(); break;
        case 'tt-sheet-close': state.ourClass.ttSheet = false; state.ourClass.ttPick = null; render(); break;
        case 'confirm-cancel': state.ui.confirm = null; render(); break;
        case 'fold-toggle': state.fold[d.id] = !foldOpen(d.id); render(); break;
        case 'ai-apply': runAi(); break;
        case 'ai-back': state.ui.aiPreview = null; state.ui.aiError = ''; render(); break;
        case 'ai-preview-apply': aiPreviewAsk(); break;
        case 'class-open': state.ui.classSheet = true; render(); break;
        case 'class-close': state.ui.classSheet = false; render(); break;
        case 'close-sheet': closeSheet(); break;
        case 'toggle-dev': state.settings.devOpen = !state.settings.devOpen; render(); break;
        case 'bulk-apply': applyBulk(); break;
        case 'bulk-undo': undoBulk(); break;
        case 'send-feedback': sendFeedback(d.sid); break;
        case 'qr-issue': reissueQR(d.sid); break;
        case 'qr-open': state.ui.qrOpen = true; state.ui.qrTab = d.mode || 'student'; if (d.mode === 'arcade') state.ui.qrSubject = state.subject; render(); break;
        case 'qr-close': state.ui.qrOpen = false; render(); break;
        case 'do-print': try { window.print(); } catch (er) {} break;
        case 'arch-backup': archBackup(); break;
        case 'arch-snapshot': archSnapshot(); break;
        case 'arch-reset-open': state.ui.resetOpen = true; render(); break;
        case 'reset-close': state.ui.resetOpen = false; render(); break;
        case 'reset-confirm': doReset(); break;

        /* 계정 */
        case 'account-open': state.accountOpen = true; render(); break;
        case 'account-close': state.accountOpen = false; render(); break;
        case 'logout':
          state.accountOpen = false; render();
          if (window.__TEACHER_GATE__ && typeof window.__TEACHER_GATE__.signOut === 'function') { window.__TEACHER_GATE__.signOut(); break; }
          toast('로그아웃했어요 (미리보기)'); break;

        /* 오늘 */
        case 'test-open-now': {
          var oa = openNowAssessment();
          if (oa) { state.tab = 'test'; state.test.view = 'detail'; state.test.assessmentId = oa.id; state.test.seg = 'student'; window.scrollTo(0, 0); render(); }
          break;
        }
        case 'test-now-dismiss': state.test.nowDismissed = true; render(); break;
        case 'pilot-start': {
          var pa = M.assessments.filter(function (x) { return x.classId === state.classId; })[0];
          if (pa) { state.tab = 'test'; state.test.view = 'detail'; state.test.assessmentId = pa.id; state.test.seg = 'student'; window.scrollTo(0, 0); render(); }
          break;
        }
        case 'pilot-retry': toast('틀린 문제만 다시 풀어요 (미리보기)'); break;

        /* Y 테스트 */
        case 'test-create-open': openCreate('unit', {}); break;
        case 'test-quick-create': if (!M.lastUnit) { toast('방금 끝낸 단원이 아직 없어요'); break; } openCreate('unit', { subject: M.lastUnit.subject, unitIdx: M.lastUnit.unitIdx, classId: state.classId }); break;
        case 'test-create-type': openCreate(d.type || 'unit', {}); break;
        case 'create-close': state.test.createOpen = false; render(); break;
        case 'create-min-dn': createMinStep(-1); break;
        case 'create-min-up': createMinStep(1); break;
        case 'create-toggle': if (state.test.createDraft) { state.test.createDraft[d.k] = !state.test.createDraft[d.k]; render(); } break;
        case 'create-save-draft': saveCreated(true); break;
        case 'create-assign': saveCreated(false); break;
        /* v3.1 Y 테스트 실연동 (0085) */
        case 'test-live-reload': LIVE_TEST.listLoaded = false; LIVE_TEST.listError = null; ensureLiveAssessments(true); render(); break;
        case 'test-live-reload-detail': ensureLiveResults(d.aid, true); render(); break;
        case 'test-live-publish': livePublishNow(d.aid, d.mode === 'close' ? 'close' : 'open'); break;
        case 'test-open': state.test.view = 'detail'; state.test.assessmentId = d.aid; state.test.seg = 'student'; state.test.wrongOnly = false; state.test.explNo = null; if (liveServer()) ensureLiveResults(d.aid, true); window.scrollTo(0, 0); render(); break;
        case 'test-back': state.test.view = 'list'; state.test.assessmentId = null; state.test.resultStudent = null; state.test.wrongOnly = false; window.scrollTo(0, 0); render(); break;
        case 'test-wrong-only': state.test.wrongOnly = !state.test.wrongOnly; render(); break;
        case 'test-confirm-all': confirmAll(); break;
        case 'test-publish-all': publishAll(); break;
        case 'test-recall-all': recallAllAsk(); break;
        case 'test-remind': {
          var ra = curAssessment();
          toast('미응시자 ' + (ra ? statA(ra).unsub : 0) + '명에게 다시 알렸어요 (미리보기)');
          break;
        }
        case 'test-item-expl': state.test.explNo = (state.test.explNo === Number(d.no)) ? null : Number(d.no); render(); break;
        case 'test-item-accept': {
          var ia = curAssessment();
          if (ia) { ia._accepted = ia._accepted || {}; ia._accepted[d.no] = !ia._accepted[d.no]; toast(ia._accepted[d.no] ? (d.no + '번 문항을 정답 처리했어요') : (d.no + '번 정답 처리를 풀었어요')); }
          render(); break;
        }
        case 'test-item-edit': toast('문항 수정은 다음 업데이트에서 열려요'); break;
        case 'tv-explain': state.tools.tvScene = 'explain'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;

        /* 결과 시트 */
        case 'result-close': state.test.resultStudent = null; render(); break;
        case 'rw-correct': {
          var rr = curResult();
          if (rr) { rr.corrected = rr.corrected || {}; rr.corrected[d.no] = true; toast(d.no + '번을 정답 처리했어요'); }
          render(); break;
        }
        case 'rw-partial': toast('부분 점수는 본체에서 입력할 수 있어요'); break;
        case 'fb-chip': {
          var rb = curResult();
          if (rb) { rb.comment = rb.name + '아, ' + d.text; render(); }
          break;
        }
        case 'eval-send': {
          var rs = curResult();
          if (rs && (rs.comment || '').trim()) { toast('피드백을 보냈어요'); rs.commentSent = true; render(); }
          break;
        }
        case 'rs-publish-toggle': case 'rs-recall': case 'rs-republish': {
          var rt = curResult();
          if (rt) togglePublish(rt);
          break;
        }
        case 'rs-confirm': {
          var rc = curResult();
          if (rc && rc.submitted) { rc.graded = true; rc.manualPending = 0; toast('채점을 확정했어요'); render(); }
          break;
        }

        /* 수업 설정 — 전과목(5과목) 한 번에 (v2.3) */
        case 'master-apply': masterApply(); break;

        /* 학생·피드백 · 편의·관리 — 자유 지급 · 회수 콘솔 (v2.7) */
        case 'grant-mode': { var gmode = grantCtx(d.gctx || 'page'); gmode.mode = d.mode === 'claw' ? 'claw' : 'grant'; render(); SFX.tick(); break; }
        case 'grant-target': { var gtgt = grantCtx(d.gctx || 'page'); gtgt.tgt = d.tgt === 'multi' ? 'multi' : d.tgt === 'one' ? 'one' : 'all'; render(); SFX.tick(); break; }
        case 'grant-qty': { var gqty = grantCtx(d.gctx || 'page'); gqty.qty = String(Number(d.n) || 10); render(); SFX.tick(); break; }
        case 'grant-apply': grantApply(d.gctx || 'page'); break;

        /* 편의·관리 — 마스터 권한 & 피클 직결 (v2.3) */
        case 'promise-toggle': promiseToggle(d.id); break;
        case 'promise-del': promiseDel(d.id); break;
        case 'promise-add': promiseAdd(); break;
        case 'master-tab': state.master.tab = ['grant', 'unlock', 'promise', 'log'].indexOf(d.mtab) >= 0 ? d.mtab : 'grant'; render(); SFX.tick(); break;
        case 'master-preview': state.master.preview = d.act; state.master.confirm = false; render(); break;
        case 'master-close': state.master.preview = null; state.master.confirm = false; render(); break;
        case 'master-execute': masterExecute(); break;
        case 'audit-undo': undoAudit(d.id); break;
        /* v3.1 지급·회수·감사로그 실연동 (0085) */
        case 'live-action-undo': liveActionUndo(d.id); break;
        case 'live-actions-reload': LIVE_GRANT.loaded = false; LIVE_GRANT.error = null; ensureLiveActions(true); render(); break;
        case 'master-preset-save': saveMasterPreset(); break;
        case 'master-preset-load': masterPresetLoadAsk(); break;
        case 'master-preset-del': masterPresetDelAsk(); break;
        case 'master-undo': undoMasterApply(); break;

        /* 교수·학습 도구 */
        case 'tool-seg': if (d.seg !== 'class' && (NOISE_MIC.active || NOISE_MIC.starting)) noiseMicStop(true); closeBoardZoom(); state.tools.seg = d.seg; state.tools.openCard = null; render(); break;
        case 'tool-sub': if (state.tools.sub !== d.sub) { toolsCancelTransient(); state.tools.sub = d.sub; } render(); break;
        case 'tool-preview': state.tools.openCard = (state.tools.openCard === d.tool) ? null : d.tool; render(); break;
        case 'tools-sfx': state.tools.sfx = !state.tools.sfx; render(); if (state.tools.sfx) SFX.pop(); toast(state.tools.sfx ? '효과음 켜짐' : '효과음 음소거'); break;
        /* 자리 바꾸기 */
        case 'seat-layout': seatSetLayout(d.layout); break;
        case 'seat-shuffle': seatShuffleStart(); break;
        case 'seat-skip': seatShuffleSkip(); break;
        case 'seat-mode': {
          var Smd = seatState(state.classId);
          if (Smd.phase !== 'count' && Smd.phase !== 'shuffle') {
            Smd.mode = Number(d.mode) === 30 ? 30 : 15;
            render(); SFX.tick();
            toast(Smd.mode === 30 ? '두근두근 30초 풀버전 · 훼이크 4~5회 + 반전!' : '⚡ 15초 셔플 · 훼이크 2회');
          }
          break;
        }
        case 'seat-edit-toggle': seatEditToggle(); break;
        case 'desk-add': seatDeskAdd(); break;
        case 'desk-del': seatDeskDel(d.id || d.deskId); break;
        case 'seat-edit-save': seatEditSave(); break;
        case 'seat-custom-back': seatCustomBack(); break;
        case 'seat-save': seatSave(); break;
        case 'seat-tv-open': state.tools.tvScene = 'seat'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        case 'seat-mission-copy': seatCopyMission(); break;
        case 'seat-opt-open': state.tools.seatOptsOpen = true; render(); break;
        case 'seat-opt-close': state.tools.seatOptsOpen = false; render(); break;
        case 'seat-opt-avoid': seatOptAvoid(); break;
        case 'seat-opt-fixed': seatOptFixed(d.sid); break;
        case 'seat-opt-sep-clear': { var Ssc = seatState(state.classId); Ssc.opts.sepA = ''; Ssc.opts.sepB = ''; render(); break; }
        /* 랜덤 뽑기 */
        case 'pick-go': pickStart(); break;
        case 'pick-mode': { var Pmo = pickState(state.classId); if (Pmo.stage !== 'scan') { Pmo.mode = d.mode === 'group' ? 'group' : 'pick'; if (Pmo.mode === 'pick') Pmo.count = Number(d.n) || 1; Pmo.stage = 'idle'; Pmo.winners = []; Pmo.groups = []; render(); SFX.tick(); } break; }
        case 'pick-size': { var Psz = pickState(state.classId); if (Psz.stage !== 'scan') { Psz.groupSize = GROUP_SIZES.indexOf(Number(d.n)) >= 0 ? Number(d.n) : 4; render(); SFX.tick(); } break; }
        case 'pick-count': { var Pc = pickState(state.classId); if (Pc.stage !== 'scan') { Pc.mode = 'pick'; Pc.count = Number(d.n) || 1; render(); } break; }
        case 'pick-exclude': { var Pe = pickState(state.classId); if (Pe.stage !== 'scan') { Pe.exclude = !Pe.exclude; render(); } break; }
        case 'pick-weight': { var Pw = pickState(state.classId); if (Pw.stage !== 'scan') { Pw.weight = !Pw.weight; render(); } break; }
        case 'pick-reset': pickReset(); break;
        case 'pick-tv-open': state.tools.tvScene = 'pick'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        /* 체크리스트 */
        case 'check-preset': checkApplyPreset(state.classId, d.preset); render(); SFX.pop(); toast(CHECK_PRESETS[d.preset].name + ' 할 일을 불러왔어요'); break;
        case 'check-add': checkAdd(); break;
        case 'check-toggle': checkToggle(d.id); break;
        case 'check-del': checkDel(d.id); break;
        case 'check-move': checkMove(d.id, Number(d.dir)); break;
        case 'check-edit': { var Ce = checkState(state.classId); Ce.editing = !Ce.editing; render(); break; }
        case 'check-reset': checkReset(); break;
        case 'check-tv-open': state.tools.tvScene = 'check'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        case 'timer-toggle': timerToggle(); break;
        case 'timer-reset': timerReset(); break;
        case 'timer-plus': timerPlus(); break;
        case 'timer-step': timerStep(Number(d.dir)); break;
        case 'timer-preset': timerPreset(Number(d.sec)); break;
        case 'timer-mute': state.tools.timer.sound = !state.tools.timer.sound; render(); break;
        case 'tv-open': state.tools.tvScene = state.tools.tvScene === 'explain' && state.tools.tvOpen ? 'explain' : 'timer'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        case 'tv-close': state.tools.tvOpen = false; closeBoardZoom(); render(); break;
        case 'tv-names': state.tools.tvNames = !state.tools.tvNames; render(); break;
        case 'tv-fullscreen': toggleTvFullscreen(); break;
        /* 바운시 볼 소음계 */
        case 'noise-mic': noiseMicToggle(); break;
        case 'noise-sim': noiseSimSet(d.val); break;
        case 'noise-target': noiseSetTarget(Number(d.sec)); break;
        case 'noise-focus': noiseFocusToggle(); break;
        case 'noise-focus-reset': noiseFocusReset(); break;
        case 'noise-tv-open': state.tools.tvScene = 'noise'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        /* 학생 참여 — ④ 📊 맞춤 설문·투표 */
        case 'poll-inc': pollInc(Number(d.idx)); break;
        case 'poll-dec': pollDec(Number(d.idx)); break;
        case 'poll-reset-ask': pollResetAsk(); break;
        case 'poll-switch': pollSwitch(d.id); break;
        case 'poll-prev': pollStep(-1); break;
        case 'poll-next': pollStep(1); break;
        case 'poll-type': pollSetType(d.type); break;
        case 'poll-choice-add': pollChoiceAdd(); break;
        case 'poll-choice-del': pollChoiceDel(Number(d.i)); break;
        case 'poll-open-new': pollOpenNew(); break;
        case 'poll-tv-open': state.tools.tvScene = 'poll'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        /* 다 했어요! 라이브 현황판 */
        case 'done-toggle': doneToggle(d.sid); break;
        case 'done-names': doneToggleNames(); break;
        case 'done-task-apply': doneApplyTask(); break;
        case 'done-reset-ask': doneResetAsk(); break;
        case 'done-after': donePickAfter(d.val); break;
        case 'done-tv-open': state.tools.tvScene = 'done'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;

        /* 학생 참여 — ① 📌 우리 반 보드 (패들렛형) */
        case 'part-sub': if ((state.tools.part || 'board') !== d.sub) { closeBoardZoom(); state.tools.part = d.sub === 'qna' ? 'qna' : d.sub === 'cloud' ? 'cloud' : d.sub === 'poll' ? 'poll' : 'board'; } render(); break;
        case 'qr-live-open': openQrLive(d.tool); break;
        case 'board-color': BOARD_DRAFT.color = d.color; render(); break;
        case 'board-add': boardAdd(); break;
        case 'board-like': boardLike(d.cid); break;
        case 'board-hide': boardToggleHide(d.cid); break;
        case 'board-del-ask': boardDelAsk(d.cid); break;
        case 'board-open': if (state.tools._boardDragJust) { state.tools._boardDragJust = false; break; } openBoardZoom(d.cid); break;
        case 'board-mode': boardModeSet(d.mode); break;
        case 'board-topic-apply': boardTopicApply(); break;
        case 'board-reset-ask': boardResetAsk(); break;
        case 'board-tv-open': closeBoardZoom(); state.tools.tvScene = 'board'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        /* 우리 반 보드 v2.8 — 주제별 열 · 카드 옮기기 · 이전 보드 보관함 */
        case 'board-move': boardMoveNext(d.cid); break;
        case 'board-col-add': boardColAdd(); break;
        case 'board-col-rename': boardColRename(d.col); break;
        case 'board-col-save': boardColSave(); break;
        case 'board-col-cancel': boardColCancel(); break;
        case 'board-col-del-ask': boardColDelAsk(d.col); break;
        case 'board-archive-toggle': BOARD_UI.archiveOpen = !BOARD_UI.archiveOpen; render(); SFX.tick(); break;
        case 'board-archive-save': boardArchiveSave(); break;
        case 'board-archive-load': boardArchiveLoadAsk(d.aid); break;
        case 'board-archive-copy': boardArchiveCopy(d.aid); break;
        case 'board-archive-del-ask': boardArchiveDelAsk(d.aid); break;
        /* 학생 참여 — ② 💬 질문·의견함 (슬라이도형) */
        case 'qna-sort': qnaSetSort(d.sort); break;
        case 'qna-add': qnaAdd(); break;
        case 'qna-like': qnaLike(d.qid); break;
        case 'qna-answered': qnaAnswered(d.qid); break;
        case 'qna-hide': qnaHide(d.qid); break;
        case 'qna-authors': qnaToggleAuthors(); break;
        case 'qna-focus-tv': qnaFocusTv(d.qid); break;
        case 'qna-tv-open': qnaFocusTv(''); break;
        case 'qna-tv-focus': qnaState(state.classId).focus = d.qid; render(); SFX.tick(); break;
        case 'qna-tv-back': qnaTvBack(); break;
        /* 학생 참여 — ③ ☁️ 워드클라우드 (멘티미터형) */
        case 'cloud-add': cloudAdd(); break;
        case 'cloud-chip': cloudChip(d.word); break;
        case 'cloud-hide': cloudHide(d.word); break;
        case 'cloud-ban-add': cloudBanAdd(); break;
        case 'cloud-ban-del': cloudBanDel(d.word); break;
        case 'cloud-shuffle': cloudShuffle(); break;
        case 'cloud-reset-ask': cloudResetAsk(); break;
        case 'cloud-topic-apply': cloudTopicApply(); break;
        case 'cloud-demo-clear': cloudDemoClear(); break;
        case 'cloud-demo-fill': cloudDemoFill(); break;
        case 'cloud-tv-open': state.tools.tvScene = 'cloud'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;

        /* 우리 반 (독립 탭) */
        case 'go-ourclass': setTab('ourclass'); break;
        case 'oc-notice-new': case 'oc-notice-cancel': case 'oc-notice-save': case 'oc-notice-edit': case 'oc-notice-hide': case 'oc-important':
        case 'oc-tt-copy': case 'oc-tt-save': case 'oc-wl-copy': case 'oc-wl-save': case 'oc-drive-apply': case 'oc-cal-add': case 'oc-links-save':
          ourClassAct(d.action, el); render(); break;

        /* 편의·관리 — 학부모실 노출 섹션 토글 */
        case 'parent-sec-toggle': parentSecToggle(d.sec); break;

        /* 보호자 · PIN */
        case 'guardian-open': state.guardianOpen = true; render(); break;
        case 'guardian-close': state.guardianOpen = false; render(); break;
        case 'g-add-link': case 'g-reissue': case 'g-revoke': case 'g-approve': case 'g-reject':
          guardianAsk(d.action, d.sid, d.gid); break;
        case 'pin-reset': pinReset(d.sid); break;

        /* 가정통신문 */
        case 'letter-open':
          state.letterClassId = state.classId;
          state.letterSid = '';
          state.letterOpen = true; render(); break;
        case 'letter-close': state.letterOpen = false; render(); break;
        case 'letter-print': try { window.print(); } catch (er) {} break;
        case 'letter-opt': if (d.opt === 'letterCompact' || d.opt === 'letterBW') { state[d.opt] = !state[d.opt]; render(); } break;
        case 'letter-drive': toast('Google Drive 저장은 HWPX 양식 연동 후 열려요'); break;
      }
      return;
    }
  });

  /* v3.0 — 첫 학급 만들기 · 첫 학생 받기 · 시작 체크리스트 전용 핸들러 */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!t) return;
    var a = t.getAttribute('data-action');
    if (a === 'onboard-create') { e.preventDefault(); onboardCreate(); }
    else if (a === 'student-add') { e.preventDefault(); studentAddSubmit(); }
    else if (a === 'v30-issue-qr') { e.preventDefault(); checklistIssueQr(); }
    else if (a === 'v30-open-letter') {
      e.preventDefault();
      state.letterClassId = state.classId; state.letterSid = ''; state.letterOpen = true; render();
    }
    else if (a === 'v30-invite') { e.preventDefault(); checklistInvite(); }
    else if (a === 'v30-copy-invite') { e.preventDefault(); checklistCopyInvite(); }
    else if (a === 'v30-dismiss-start') { e.preventDefault(); state.startDismissed = true; render(); }
    /* v3.2 — 학급 로딩 다시 시도 · 새 학급 만들기(드롭다운 맨 아래·학년도 학급 관리) */
    else if (a === 'class-load-retry') { e.preventDefault(); retryClassLoad(); }
    else if (a === 'class-add-open') { e.preventDefault(); state.ui.classSheet = false; state.ui.classAddOpen = true; render(); }
    else if (a === 'class-add-close') { e.preventDefault(); state.ui.classAddOpen = false; render(); }
    else if (a === 'class-add-submit') { e.preventDefault(); classAddSubmit(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target) return;
    if (e.target.id === 'obName') { e.preventDefault(); onboardCreate(); }
    else if (e.target.id === 'caName') { e.preventDefault(); classAddSubmit(); }
    else if (e.target.id === 'fsName' || e.target.id === 'fsNo') { e.preventDefault(); studentAddSubmit(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'aiInput' && e.key === 'Enter') { e.preventDefault(); runAi(); return; }
    if (e.target && e.target.id === 'checkInput' && e.key === 'Enter') { e.preventDefault(); checkAdd(); return; }
    if (e.target && e.target.id === 'pollQInput' && e.key === 'Enter') { e.preventDefault(); pollOpenNew(); return; }
    if (e.target && e.target.matches && e.target.matches('[data-poll-choice]') && e.key === 'Enter') { e.preventDefault(); pollOpenNew(); return; }
    if (e.target && e.target.id === 'doneTaskInput' && e.key === 'Enter') { e.preventDefault(); doneApplyTask(); return; }
    if (e.target && e.target.id === 'boardTopicIn' && e.key === 'Enter') { e.preventDefault(); boardTopicApply(); return; }
    if (e.target && e.target.id === 'qnaInput' && e.key === 'Enter') { e.preventDefault(); qnaAdd(); return; }
    if (e.target && e.target.id === 'cloudInput' && e.key === 'Enter') { e.preventDefault(); cloudAdd(); return; }
    if (e.target && e.target.id === 'cloudTopicIn' && e.key === 'Enter') { e.preventDefault(); cloudTopicApply(); return; }
    if (e.target && e.target.id === 'cloudBanIn' && e.key === 'Enter') { e.preventDefault(); cloudBanAdd(); return; }
    if (e.target && e.target.id === 'boardNewColIn' && e.key === 'Enter') { e.preventDefault(); boardColAdd(); return; }
    if (e.target && e.target.id === 'boardColEditIn' && e.key === 'Enter') { e.preventDefault(); boardColSave(); return; }
    if (e.target && e.target.id === 'boardArchiveTitle' && e.key === 'Enter') { e.preventDefault(); boardArchiveSave(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.board-card')) { e.preventDefault(); openBoardZoom(e.target.getAttribute('data-cid')); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.tv-bcard, .tvq-card')) { e.preventDefault(); var tk = e.target.getAttribute('data-action'); if (tk === 'board-open') openBoardZoom(e.target.getAttribute('data-cid')); else if (tk === 'qna-tv-focus') { qnaState(state.classId).focus = e.target.getAttribute('data-qid'); render(); SFX.tick(); } return; }
    if (e.key === 'Escape') {
      if (anyOverlayOpen()) { closeAllOverlays(); render(); }
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('.mcard')) {
      e.preventDefault();
      openSheet(e.target.getAttribute('data-student'));
    }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.matches && el.matches('[data-board-author]')) { BOARD_DRAFT.author = el.value || ''; return; }
    if (el.matches && el.matches('[data-board-col]')) { BOARD_DRAFT.col = el.value || ''; return; }
    if (el.matches && el.matches('[data-qna-author]')) { QNA_DRAFT.author = el.value || ''; return; }
    if (el.matches && el.matches('[data-master-sel]')) {
      var mk = el.getAttribute('data-master-sel');
      var ms2 = state.settings.masterSel || {};
      if (el.value === 'mix') delete ms2[mk]; else ms2[mk] = el.value;
      state.settings.masterSel = ms2;
      render(); return;
    }
    if (el.matches && el.matches('[data-conv-student]')) { state.convenience.sid = el.value; render(); return; }
    if (el.matches && el.matches('[data-pw-reward]')) { state.master.pwReward = el.value; return; }
    if (el.matches && el.matches('[data-grant-cur]')) { var gc = grantCtx(el.getAttribute('data-gctx') || 'page'); gc.cur = el.value; render(); return; }
    if (el.matches && el.matches('[data-grant-one]')) { var gone = grantCtx(el.getAttribute('data-gctx') || 'page'); gone.one = el.value; render(); return; }
    if (el.matches && el.matches('[data-grant-pick]')) {
      var gp = grantCtx(el.getAttribute('data-gctx') || 'page');
      var gsid = el.getAttribute('data-grant-pick');
      if (el.checked) gp.sel[gsid] = true; else delete gp.sel[gsid];
      render(); return;
    }
    if (el.matches && el.matches('[data-grant-floor]')) { var gfl = grantCtx(el.getAttribute('data-gctx') || 'page'); gfl.floor = el.checked; render(); return; }
    if (el.matches && el.matches('[data-master-confirm]')) { state.master.confirm = el.checked; render(); return; }
    if (el.matches && el.matches('[data-seat-sep]')) {
      var Ssep = seatState(state.classId);
      var which = el.getAttribute('data-seat-sep');
      if (which === 'a') Ssep.opts.sepA = el.value; else Ssep.opts.sepB = el.value;
      render(); return;
    }
    if (el.matches('[data-bulk]')) {
      var k = el.getAttribute('data-bulk');
      var d = ensureSettingsDraft();
      if (k === 'klass') { state.settings.classId = el.value; state.settings.draft = null; render(); return; }
      if (k === 'subject') { state.subject = el.value; state.settings.draft = null; state.ui.qrSubject = el.value; render(); return; }
      if (k === 'grade') { d.grade = Number(el.value); d.unitIdx = 0; render(); return; }
      if (k === 'unitIdx') { d.unitIdx = Number(el.value); render(); return; }
    }
    if (el.matches('[data-mod-unit]')) {
      var key = el.getAttribute('data-mod-unit');
      var cfg = configs[settingsClassId()][state.subject];
      var v = Number(el.value);
      cfg.modules[key].unitIdx = (v === cfg.global.unitIdx) ? null : v;
      render(); return;
    }
    if (el.matches('[data-mod-date]')) {
      var akey = el.getAttribute('data-mod-date');
      var afield = el.getAttribute('data-field');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { render(); return; }
      configs[settingsClassId()][state.subject].modules[akey][afield] = el.value;
      render(); return;
    }
    if (el.matches('[data-cr]')) {
      var draft = state.test.createDraft;
      if (!draft) return;
      var ck = el.getAttribute('data-cr');
      var wasAuto = !draft.titleTouched || draft.title === autoTitle(draft);
      if (ck === 'classId') {
        draft.classId = el.value;
        draft.publisher = (PUB_DEFAULT[draft.classId] && PUB_DEFAULT[draft.classId][draft.subject]) || 'icream';
        if (!semesterAllowed(draft.classId, draft.semester)) draft.semester = semestersOf(draft.classId)[0];
        var nu = unitsForClass(draft.classId, draft.subject, draft.semester);
        draft.unitIdx = Math.min(draft.unitIdx, Math.max(0, nu.length - 1));
      } else if (ck === 'subject') {
        draft.subject = el.value;
        draft.publisher = (PUB_DEFAULT[draft.classId] && PUB_DEFAULT[draft.classId][draft.subject]) || 'icream';
        draft.unitIdx = 0;
      } else if (ck === 'semester') {
        draft.semester = Number(el.value);
        draft.unitIdx = 0;
      } else if (ck === 'publisher') {
        draft.publisher = el.value;
      } else if (ck === 'unitIdx') {
        draft.unitIdx = Number(el.value);
      } else if (ck === 'period') {
        draft.period = el.value;
      }
      if (wasAuto) draft.title = autoTitle(draft);
      render(); return;
    }
    if (el.matches('[data-letter-class]')) {
      state.letterClassId = el.value;
      state.letterSid = '';
      render(); return;
    }
    if (el.matches('[data-letter-student]')) {
      state.letterSid = el.value;
      render(); return;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'pollQInput') { POLL_DRAFT.question = t.value; return; }
    if (t.matches && t.matches('[data-poll-choice]')) { POLL_DRAFT.choices[Number(t.getAttribute('data-poll-choice'))] = t.value; return; }
    if (t.id === 'boardTitle') { BOARD_DRAFT.title = t.value; return; }
    if (t.id === 'boardBody') { BOARD_DRAFT.body = t.value; return; }
    if (t.id === 'boardArchiveTitle') { BOARD_UI.archiveTitle = t.value; return; }
    if (t.id === 'qnaInput') { QNA_DRAFT.text = t.value; return; }
    if (t.id === 'cloudInput') { CLOUD_DRAFT.text = t.value; return; }
    if (t.matches && t.matches('[data-noise-sens]')) { noiseSensInput(t.value); return; }
    if (t.matches && t.matches('[data-noise-sim]')) { noiseSimInput(t.value); return; }
    if (t.matches && t.matches('[data-grant-reason]')) { var gre = grantCtx(t.getAttribute('data-gctx') || 'page'); gre.reason = t.value; return; }
    if (t.matches && t.matches('[data-grant-qty]')) { var gqi2 = grantCtx(t.getAttribute('data-gctx') || 'page'); gqi2.qty = t.value; grantRefreshDom(t.getAttribute('data-gctx') || 'page'); return; }
    if (t.matches && t.matches('[data-pw-cond]')) { state.master.pwCond = t.value; return; }
    if (t.id === 'rosterSearch') {
      state.students.q = t.value;
      var rl = $('#rosterList'); if (rl) rl.innerHTML = rosterRowsHTML(); return;
    }
    if (t.id === 'archInput') {
      state.archive.typed = t.value;
      var btn = $('[data-action="arch-reset-open"]');
      if (btn) btn.disabled = t.value.trim() !== ((state.archive.year + 1) + '학년도 시작');
      return;
    }
    if (t.matches && t.matches('[data-fb-input]')) {
      var sid = t.getAttribute('data-fb-input');
      var dr = draftFor(sid);
      dr.text = t.value;
      var comp = t.closest('.composer');
      if (comp) { var b = comp.querySelector('[data-action="send-feedback"]'); if (b) b.disabled = !t.value.trim(); }
      return;
    }
    if (t.matches && t.matches('[data-cr="title"]')) {
      if (state.test.createDraft) { state.test.createDraft.title = t.value; state.test.createDraft.titleTouched = true; }
      return;
    }
    if (t.matches && t.matches('[data-oc-field]')) {
      state.ourClass.draft[t.getAttribute('data-oc-field')] = t.value;
      return;
    }
    if (t.matches && t.matches('[data-fb-eval]')) {
      var rr = curResult();
      if (rr) {
        rr.comment = t.value;
        var send = $('.rs-fb-send');
        if (send) send.disabled = !t.value.trim();
      }
      return;
    }
    if (t.matches && t.matches('[data-wl-cell]')) {
      var parts = String(t.getAttribute('data-wl-cell')).split(':');
      var hw = hubOf(state.classId).weekly;
      if (!hw.current.rows || !hw.current.rows.length) hw.current.rows = blankWeekRows();
      if (hw.current.rows[Number(parts[0])]) hw.current.rows[Number(parts[0])][parts[1]] = t.value;
      return;
    }
  });

  /* ---------- AI 한마디 (v3 유지) ---------- */

  function parseAi(text) {
    var out = { clsId: null, subj: null, unitNo: null, pub: null, matched: false };
    var cm = text.match(/([3-6])\s*(?:학년|[-–])\s*([0-4])\s*반/);
    if (cm) {
      var nm = cm[1] + '학년 ' + cm[2] + '반';
      var c = M.classes.filter(function (x) { return x.name === nm; })[0];
      if (c) { out.clsId = c.id; out.matched = true; }
    }
    if (/국어/.test(text)) { out.subj = 'kor'; out.matched = true; }
    else if (/수학/.test(text)) { out.subj = 'math'; out.matched = true; }
    else if (/사회/.test(text)) { out.subj = 'soc'; out.matched = true; }
    else if (/과학/.test(text)) { out.subj = 'sci'; out.matched = true; }
    else if (/영어/.test(text)) { out.subj = 'eng'; out.matched = true; }
    var um = text.match(/([1-9])\s*단원/);
    if (um) { out.unitNo = parseInt(um[1], 10); out.matched = true; }
    if (/아이스크림/.test(text)) { out.pub = 'icream'; out.matched = true; }
    else if (/천재/.test(text)) { out.pub = 'chunjae'; out.matched = true; }
    else if (/공통/.test(text)) { out.pub = 'common'; out.matched = true; }
    return out;
  }
  function runAi() {
    var input = $('#aiInput');
    var text = ((input && input.value) || '').trim();
    if (!text) { if (input) input.focus(); return; }
    var p = parseAi(text);
    var curCls = CLASS_BY_ID[settingsClassId()] || M.classes[0];
    if (!p.matched) {
      state.ui.aiPreview = null;
      state.ui.aiError = '무슨 말인지 못 알아들었어요 · 아무것도 바꾸지 않았어요. 반·과목·단원·출판사 중 하나는 넣어 말해 주세요. 예) “3학년 2반 수학 1단원 천재로 맞춰줘”';
      render(); return;
    }
    var clsId = p.clsId || curCls.id;
    var subj = p.subj || state.subject;
    var cls = CLASS_BY_ID[clsId];
    var cfg = configs[clsId][subj];
    var units = unitsForClass(clsId, subj, cfg.global.semester);
    var sc = scopeOf(clsId);
    var lim = sc.unitLimit === 'all' ? 99 : Number(sc.unitLimit) || 99;
    if (p.unitNo && p.unitNo > lim) {
      state.ui.aiPreview = null;
      state.ui.aiError = cls.name + '은 지금 ' + scopeLabel(clsId) + '까지만 열려 있어요 · ' + p.unitNo + '단원으로는 바꾸지 않았어요.';
      render(); return;
    }
    if (p.unitNo && p.unitNo > units.length) {
      state.ui.aiPreview = null;
      state.ui.aiError = cls.name + ' ' + SUBJ_BY_ID[subj].name + '에는 ' + p.unitNo + '단원이 없어요 (' + units.length + '단원까지). 바꾸지 않았어요.';
      render(); return;
    }
    var unitIdx = p.unitNo ? p.unitNo - 1 : Math.min(cfg.global.unitIdx, Math.max(0, units.length - 1));
    var publisher = p.pub || cfg.global.publisher;
    var lines = [];
    lines.push('반 · ' + cls.name + (clsId !== curCls.id ? ' <em>지금 ' + esc(curCls.name) + ' → 이동</em>' : ' <em>그대로</em>'));
    lines.push('과목 · ' + SUBJ_BY_ID[subj].name + (subj !== state.subject ? ' <em>지금 ' + esc(SUBJ_BY_ID[state.subject].name) + ' → 이동</em>' : ' <em>그대로</em>'));
    lines.push('단원 · ' + (unitIdx + 1) + '단원 ' + esc(units[unitIdx] || '') + (p.unitNo ? '' : ' <em>그대로</em>'));
    lines.push('출판사 · ' + pubName(publisher) + (p.pub ? '' : ' <em>그대로</em>'));
    lines.push('모듈 · 켜짐 상태는 그대로, 이 과목 기본 구성으로 정렬');
    state.ui.aiError = '';
    state.ui.aiPreview = { clsId: clsId, subj: subj, unitIdx: unitIdx, publisher: publisher, lines: lines, moves: (clsId !== curCls.id || subj !== state.subject) };
    render();
  }
  function aiPreviewAsk() {
    var pv = state.ui.aiPreview;
    if (!pv) return;
    if (pv.moves) {
      askConfirm({ key: 'ai-apply', okLabel: '이동해서 적용', title: '다른 반·과목으로 이동해서 적용할까요?', lines: pv.lines, note: '보던 반·과목이 이 설정으로 바뀌어요.' });
      return;
    }
    applyAiPreview();
  }
  function applyAiPreview() {
    var pv = state.ui.aiPreview;
    if (!pv) return;
    var cls = CLASS_BY_ID[pv.clsId];
    var subj = pv.subj;
    var cfg = configs[cls.id][subj];
    var units = unitsForClass(cls.id, subj, cfg.global.semester);
    var unitIdx = Math.max(0, Math.min(units.length - 1, pv.unitIdx));
    var prev = clone(cfg);
    var mods = defaultModules(subj, cls.grade);
    mods.angae = prev.modules.angae;
    M.modules.forEach(function (m) { mods[m.key].enabled = prev.modules[m.key].enabled; });
    cfg.global = { grade: cls.grade, semester: cfg.global.semester, unitIdx: unitIdx, publisher: pv.publisher };
    cfg.modules = mods;
    state.classId = cls.id;
    state.settings.classId = cls.id;
    state.subject = subj;
    state.ui.qrSubject = subj;
    state.settings.draft = clone(cfg.global);
    state.settings.banners[cls.id + ':' + subj] = {
      text: cls.name + ' · ' + cls.grade + '학년 ' + cfg.global.semester + '학기 · ' + (unitIdx + 1) + '단원 ' + units[unitIdx] + ' · ' + pubName(pv.publisher) + ' — 단원 정렬 완료 (별빛 항해록은 자체 설정)',
      prev: prev
    };
    state.settings.flashAll = Date.now();
    state.tab = 'settings';
    state.ui.aiOpen = false;
    state.ui.aiPreview = null;
    state.ui.aiError = '';
    state.students.drawer = null;
    window.scrollTo(0, 0);
    render();
    toast('AI 한마디 적용 · ' + cls.name + ' ' + subjectName(subj) + ' ' + (unitIdx + 1) + '단원');
    setTimeout(function () { $$('.mod-card').forEach(function (c) { c.classList.remove('flash'); }); }, 950);
  }

  /* v3.2 — 실서버 어댑터가 학급 목록을 ready/error 로 확정하면 화면을 다시 그린다 */
  window.addEventListener('ysys-teacher-sync', function () {
    pullLiveState();
    render();
  });

  /* =====================================================================
     시작
     ===================================================================== */
  /* 인증 게이트(teacher-gate.js)를 통과한 뒤에만 부팅한다(fail-closed).
     teacher.html 이 window.YsysTeacherGate.require(cb) 안에서 window.__TOSS_TEACHER_BOOT__() 를 부른다. */
  var __booted = false;
  /* P2-2: teacher.html?tab=<id> 딥링크 — 허용된 8탭 화이트리스트만, 인증 게이트를 통과한 뒤(__bootTeacher)에만 반영한다 */
  function queryTab() {
    try {
      var t = new URLSearchParams(location.search || '').get('tab');
      /* 게이트가 ?tab= 을 sessionStorage('ysys_teacher_tab') 로 넘기고 cleanUrl() 로 주소를 지우므로 그 값도 읽는다 */
      if (!t) { try { t = sessionStorage.getItem('ysys_teacher_tab'); } catch (e2) { t = null; } }
      if (!t) return null;
      try { sessionStorage.removeItem('ysys_teacher_tab'); } catch (e3) {}
      return TABS.some(function (x) { return x.id === t; }) ? t : null;
    } catch (e) { return null; }
  }
  function __bootTeacher() {
    if (__booted) return;
    __booted = true;
    /* v3.0 — 실계정(__YSYS_TEACHER_LIVE__)과 미리 보기(?mode=clean)는 예시 데이터를 먼저 걷어 내고 시작한다 */
    if ((CLEAN_PARAM || window.__YSYS_TEACHER_LIVE__ === true) && !CLEAN_APPLIED) purgeExamples();
    pullLiveState();
    buildConfigs();
    ensureClassSelected();
    var qt = queryTab();
    if (qt) {
      state.tab = qt;
      explicitDeepLink = true;
      if (qt === 'settings') syncSettingsScope();
      if (qt === 'students') ensureSelection();
    }
    render();
    setInterval(timerTick, 250);
  }
  window.__TOSS_TEACHER_BOOT__ = __bootTeacher;
  /* v3.0 — ?mode=clean 미리 보기: 인증 게이트 없이 바로 빈 교사실을 연다(서버 호출 0 · 로컬 메모리만).
     게이트 스크립트는 require() 가 불릴 때만 시작한다 — 그 전에 require 만 비워 두고 잠금을 푼다. */
  function bootCleanPreview() {
    if (!CLEAN_PARAM) return;
    try { window.YsysTeacherGate = undefined; } catch (e) {}
    var g = document.getElementById('tAuthGate');
    if (g) { g.classList.add('t-gate-hide'); g.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('auth-lock');
    __bootTeacher();
  }
  if (CLEAN_PARAM) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootCleanPreview);
    else setTimeout(bootCleanPreview, 0);
  }

  /* 검증용 훅 (읽기 전용 스냅샷 + 데모 상태 전환) */
  window.__TOSS_TEACHER__ = {
    /* 서버 첫 동기화가 끝난 뒤 teacher.html 이 부른다 — 매핑·발급 토큰을 화면에 다시 반영 */
    refresh: function () { pullLiveState(); render(); },
    /* 교사실 → 학생실 링크(항상 from=teacher · as_teacher=1) — 미리보기·검증용 */
    studentRoomUrl: studentRoomUrl,
    isTeacherOpenedStudentLink: isTeacherOpenedStudentLink,
    getState: function () {
      return clone({
        tab: state.tab, subject: state.subject, classId: state.classId, neisDemo: state.neisDemo,
        today: state.today, students: state.students, archive: state.archive, ui: { aiOpen: state.ui.aiOpen, aiPreview: state.ui.aiPreview, aiError: state.ui.aiError, confirm: state.ui.confirm, qrOpen: state.ui.qrOpen, resetOpen: state.ui.resetOpen, ttSheet: state.ourClass.ttSheet },
        fold: state.fold, letter: { sid: state.letterSid, compact: state.letterCompact, bw: state.letterBW },
        studentsDrawer: state.students.drawer, studentsTab: state.students.tab,
        test: { view: state.test.view, assessmentId: state.test.assessmentId, seg: state.test.seg, statusFilter: state.test.statusFilter, wrongOnly: state.test.wrongOnly, resultStudent: state.test.resultStudent },
        tools: { seg: state.tools.seg, part: state.tools.part, tvOpen: state.tools.tvOpen, tvChrome: state.tools.tvChrome, tvNames: state.tools.tvNames, tvScene: state.tools.tvScene, timer: state.tools.timer },
        ourClass: { noticeForm: state.ourClass.noticeForm, editId: state.ourClass.editId, ttPick: state.ourClass.ttPick, weeklyMode: state.ourClass.weeklyMode, driveFile: state.ourClass.driveFile }
      });
    },
    getConfig: function (classId, subj) { return clone(configs[classId || settingsClassId()][subj || state.subject]); },
    /* v3.0 — 클린 스타트 진단용(읽기 전용) */
    cleanMode: function () { return { clean: cleanStartMode(), preview: CLEAN_PARAM, applied: CLEAN_APPLIED, live: window.__YSYS_TEACHER_LIVE__ === true,
      classes: M.classes.length, students: M.students.length, assessments: M.assessments.length, notices: M.notices.length }; },
    getStudent: function (id) { return clone(STUD_BY_ID[id]); },
    getAssessment: function (id) {
      var a = M.assessments.filter(function (x) { return x.id === id; })[0];
      return a ? clone({ id: a.id, status: a.status, revisionNo: a.revisionNo, submitted: a.submitted, size: a.size }) : null;
    },
    setNeisDemo: function (mode) { state.neisDemo = mode; render(); },
    setTimer: function (sec) {
      var t = state.tools.timer;
      t.total = sec; t.left = sec; t.running = true; t.done = false; t.deadline = Date.now() + sec * 1000;
      render();
    },
    getTimer: function () { var t = state.tools.timer; return { total: t.total, left: timerRemain(), running: t.running, done: t.done }; },
    setNoiseLeft: function (sec) { var NN = noiseState(state.classId); NN.left = sec; paintNoiseLive(); },
    getTools: function () {
      var clsId = state.classId;
      var S = seatState(clsId), P = pickState(clsId), C = checkState(clsId);
      var plan = seatPlan(clsId);
      return clone({
        classId: clsId, sub: state.tools.sub, sfx: state.tools.sfx, seg: state.tools.seg,
        tvOpen: state.tools.tvOpen, tvScene: state.tools.tvScene, tvNames: state.tools.tvNames, seatOptsOpen: state.tools.seatOptsOpen,
        seat: { layout: S.layout, phase: S.phase, seats: plan.assign.seats, geo: plan.geo.seats, opts: S.opts, lastPairs: S.lastPairs, saved: S.saved, mission: S.mission, seq: S.seq, relaxNote: S.relaxNote,
          mode: S.mode, edit: !!S.edit, selDesk: S.selDesk,
          custom: S.custom ? { cols: S.custom.cols, rows: S.custom.rows, desks: S.custom.desks.length, list: S.custom.desks } : null,
          editDesks: S.editLayout ? S.editLayout.desks.map(function (d) { return { id: d.id, gx: d.gx, gy: d.gy }; }) : null,
          anim: S.anim ? { mode: S.anim.mode, totalMs: S.anim.totalMs, stage: S.anim.stage, stageLabel: S.anim.stageLabel, pairs: S.anim.pairs, meetPlan: S.anim.meetPlan, plan: S.anim.plan, remainingMs: Math.max(0, S.anim.totalMs - (Date.now() - S.anim.t0)), finalSeats: S.anim.final.assign.seats } : null },
        pick: { exclude: P.exclude, weight: P.weight, count: P.count, picked: P.picked, hist: P.hist, stage: P.stage, winners: P.winners, seq: P.seq, at: P.at, mode: P.mode, groupSize: P.groupSize, groups: P.groups },
        check: { preset: C.preset, items: C.items, celebrated: C.celebrated, editing: C.editing },
        noise: (function () { var N = noiseState(clsId); return { sensitivity: N.sensitivity, sim: N.sim, simMode: N.simMode, targetSec: N.targetSec, left: Math.round(N.left), running: N.running, done: N.done, band: NOISE_LIVE.band, level: Math.round(NOISE_LIVE.level * 100) / 100, micActive: NOISE_MIC.active, micErr: NOISE_MIC.err, balls: NOISE_VIEW.balls.length, airborne: NOISE_VIEW.balls.filter(function (b) { return b.hgt > 1; }).length, canvas: { w: NOISE_VIEW.pw, h: NOISE_VIEW.ph } }; })(),
        poll: (function () { var P = pollState(clsId), pi = pollActive(clsId); return { activeId: P.activeId, item: pi ? { id: pi.id, question: pi.question, type: pi.type, choices: pi.choices.slice(), counts: pi.counts.slice() } : null, total: pollTotal(pi), surveys: P.items.map(function (x) { return { id: x.id, question: x.question, type: x.type, choices: x.choices.slice(), counts: x.counts.slice() }; }), draft: { question: POLL_DRAFT.question, type: POLL_DRAFT.type, choices: POLL_DRAFT.choices.slice() } }; })(),
        done: (function () { var D = doneState(clsId); return { task: D.task, done: Object.keys(D.done).length, order: D.order.slice(), showNames: D.showNames, celebrated: D.celebrated, after: D.after }; })(),
        part: state.tools.part || 'board',
        qrLive: { open: !!QR_LIVE.open, tab: QR_LIVE.tab, tool: QR_LIVE.tool, clsId: QR_LIVE.clsId, classUrl: qrLiveClassUrl(clsId), activityUrl: qrLiveToolUrl(state.tools.part === 'cloud' ? 'cloud' : (state.tools.part || 'board'), clsId) },
        board: (function () {
          var B = boardState(clsId), v = boardVisible(clsId);
          return {
            topic: B.topic, mode: B.mode, count: B.cards.length, visible: v.length, hidden: B.cards.length - v.length,
            activityId: B.activityId, cols: B.cols.map(function (c) { return { id: c.id, name: c.name }; }), colEdit: BOARD_UI.colEdit, archiveOpen: !!BOARD_UI.archiveOpen,
            archives: B.archives.map(function (a) { return { id: a.id, title: a.title, topic: a.topic, savedAt: a.savedAt, mode: a.mode, count: a.count, cols: (a.cols || []).map(function (c) { return { id: c.id, name: c.name }; }) }; }),
            cards: B.cards.map(function (c) { return { id: c.id, title: c.title, body: c.body, color: c.color, likes: c.likes, hidden: !!c.hidden, col: c.col || '', x: c.x, y: c.y, z: c.z }; })
          };
        })(),
        qna: (function () { var Q = qnaState(clsId); return { sort: Q.sort, showAuthors: Q.showAuthors, focus: Q.focus, activityId: Q.activityId, items: qnaSorted(clsId).map(function (q) { return { id: q.id, text: q.text, likes: q.likes, answered: !!q.answered, hidden: !!q.hidden, authorId: q.authorId, at: q.at }; }) }; })(),
        cloud: (function () { var C = cloudState(clsId), d = cloudDisplay(clsId), P = wcPlacement(clsId); return { topic: C.topic, isDemo: !!C.isDemo, activityId: C.activityId, words: C.words.map(function (x) { return { w: x.w, n: x.n, hidden: !!x.hidden }; }), banned: C.banned.slice(), display: d.map(function (x) { return { w: x.w, n: x.n }; }), seed: C.seed, placed: P.list.map(function (p) { return { w: p.w, n: p.n, fs: p.fs, x: p.x, y: p.y, x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1, cfs: p.cfs || 0, crown: p.crown || null }; }) }; })()
      });
    },
    getToolsOf: function (clsId) {
      var S = seatState(clsId), P = pickState(clsId), C = checkState(clsId);
      return clone({ seatLayout: S.layout, phase: S.phase, pickPicked: P.picked, pickStage: P.stage, checkItems: C.items, pickMode: P.mode });
    },
    getMaster: function (clsId) {
      var id = clsId || state.classId;
      return clone({
        classId: id, promises: promisesOf(id), state: masterStateOf(id), audit: auditOf(id),
        rewards: REWARDS[id] || {}, preset: state.master.presets[id] ? { at: state.master.presets[id].at } : null,
        sel: state.settings.masterSel, undoReady: !!state.settings.masterUndo, preview: state.master.preview, confirm: state.master.confirm,
        grant: state.grant, currencies: GRANT_CURS.map(function (c) { return c.id; })
      });
    },
    /* v3.3 — 지문·그래프 공통 안전 렌더러(검증용 읽기 전용 순수 함수) */
    qSafe: {
      passageHTML: passageHTML,
      chartHTML: chartHTML,
      stimulusHTML: questionStimulusHTML,
      sanitizeChartSvg: sanitizeChartSvg,
      chartDataSvg: chartDataSvg
    },
    getRewards: function (clsId, sid) {
      var id = clsId || state.classId;
      if (sid) return clone(rewardsOf(id, sid));
      return clone(REWARDS[id] || {});
    }
  };
})();
