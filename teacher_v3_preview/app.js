/* =====================================================================
   Y 시스템 교사실 v2.2 · 통일 리디자인 — app.js
   탭 7개: 오늘 / 우리 반 / Y 테스트 / 교수·학습 도구 / 학생·피드백 / 수업 설정 / 학년도
   · parent.html V5 토큰·탭 고유 포인트 컬러·우리 반 계약 1:1
   · 인원·점수·건수는 인라인 비율(18/22명) — 세로 분수(.frac)는 수학 분수 전용
   · 목 데이터 전용 (외부 요청 0 · localStorage 0)
   ===================================================================== */
(function () {
  'use strict';

  var M = window.TOSS_MOCK;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var SUBJ_BY_ID = {}; M.subjects.forEach(function (s) { SUBJ_BY_ID[s.id] = s; });
  var PUB_BY_ID = {}; M.publishers.forEach(function (p) { PUB_BY_ID[p.id] = p; });
  var MOD_BY_KEY = {}; M.modules.forEach(function (m) { MOD_BY_KEY[m.key] = m; });
  var CLASS_BY_ID = {}; M.classes.forEach(function (c) { CLASS_BY_ID[c.id] = c; });
  var STUD_BY_ID = {}; M.students.forEach(function (s) { STUD_BY_ID[s.id] = s; });

  var JSON_KEY = { map: 'learning_map', lt: 'little_teacher', tower: 'tower', angae: 'angae', arcade: 'arcade' };
  var VIS_LABEL = { memo: '교사 메모', student: '학생 공개', parent: '학부모 공개' };
  var PAGE = 20;

  var TYPE_NAME = { unit: '단원 평가', word: '단어 시험', sentence: '문장 쓰기' };
  var ST_META = {
    open:         { label: '응시 중',   s: 'open' },
    need_grading: { label: '채점 필요', s: 'need_grading' },
    published:    { label: '공개됨',    s: 'published' },
    scheduled:    { label: '배정됨',    s: 'scheduled' },
    draft:        { label: '초안',      s: 'draft' },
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
    traffic: '<svg ' + ICON_ATTR + '><rect x="7.4" y="3.4" width="9.2" height="17.2" rx="4.6"/><circle cx="12" cy="8" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="16" r="1.4"/></svg>',
    poll: '<svg ' + ICON_ATTR + '><path d="M5 19.5V11M10.3 19.5V5.5M15.7 19.5v-7M21 19.5v-11"/></svg>',
    board: '<svg ' + ICON_ATTR + '><rect x="3.6" y="4.4" width="16.8" height="13.2" rx="2.4"/><path d="M7.6 8.2h8.8M7.6 11.4h5.6M9 17.6l-1.6 2.4M15 17.6l1.6 2.4"/></svg>',
    cloud: '<svg ' + ICON_ATTR + '><path d="M7.4 17.6h9.2a3.6 3.6 0 0 0 .5-7.2A5 5 0 0 0 7.6 9 4.2 4.2 0 0 0 7.4 17.6z"/></svg>',
    gallery: '<svg ' + ICON_ATTR + '><rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.6"/><circle cx="8.6" cy="9.4" r="1.5"/><path d="M4.4 16.6l4.4-3.8 3.2 2.8 3.2-2.6 4.4 3.8"/></svg>',
    slido: '<svg ' + ICON_ATTR + '><path d="M4 6.4a2.6 2.6 0 0 1 2.6-2.6h10.8A2.6 2.6 0 0 1 20 6.4v7.2a2.6 2.6 0 0 1-2.6 2.6H11l-4.4 3.4v-3.4H6.6A2.6 2.6 0 0 1 4 13.6z"/><path d="M8.4 9.4h7.2M8.4 12h4.4"/></svg>',
    kwl: '<svg ' + ICON_ATTR + '><rect x="4" y="4.4" width="16" height="15.2" rx="3"/><path d="M8.2 9h7.6M8.2 12.4h7.6M8.2 15.8h4.2"/></svg>',
    noise: '<svg ' + ICON_ATTR + '><path d="M4 12h1.6M8 8v8M11.6 4.6v14.8M15.2 7.4v9.2M18.8 10v4"/></svg>'
  };

  /* 7탭 확정 IA (v2.2) — 모바일 라벨은 교수·학습 도구 → 도구 · 하단 탭바는 가로 스와이프 */
  var TABS = [
    { id: 'today', label: '오늘', icon: 'today' },
    { id: 'ourclass', label: '우리 반', icon: 'ourclass' },
    { id: 'test', label: 'Y 테스트', icon: 'test' },
    { id: 'tools', label: '교수·학습 도구', short: '도구', icon: 'tools' },
    { id: 'students', label: '학생·피드백', icon: 'students' },
    { id: 'settings', label: '수업 설정', icon: 'settings' },
    { id: 'archive', label: '학년도', icon: 'year' }
  ];
  /* 7탭 고유 포인트 컬러 (parent.html V5와 짝 맞춤) — html[data-tabcolor]로 전환 */
  var TAB_COLOR = {
    today: '#2563EB', ourclass: '#4F46E5', test: '#059669', tools: '#D97706',
    students: '#E11D48', settings: '#0891B2', archive: '#475569'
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
      seg: 'class', tvOpen: false, tvChrome: true, tvNames: false, tvScene: 'timer', openCard: null,
      timer: { total: 300, left: 300, running: false, done: false, sound: true, deadline: 0 }
    },
    ourClass: {
      noticeForm: false, editId: null,
      draft: { title: '', body: '', audience: 'parent', important: false },
      ttPick: null, weeklyMode: 'direct', driveStep: 0, driveFile: null, calAdded: 0
    },
    guardianOpen: false,
    letterOpen: false, letterClassId: 'c31',
    accountOpen: false,
    settings: { classId: 'c31', draft: null, banners: {}, devOpen: false, flashAll: 0 },
    students: { q: '', selected: 'c31-2' },
    sheet: null,
    drafts: {},
    ui: { classSheet: false, aiOpen: false, qrOpen: false, qrTab: 'student', qrSubject: 'math', resetOpen: false },
    archive: { year: M.year, step1: false, step2: false, step2At: null, typed: '' }
  };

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
      configs[c.id] = {};
      M.subjects.forEach(function (sb) {
        configs[c.id][sb.id] = {
          global: { grade: c.grade, semester: scopeOf(c.id).semesters[0], unitIdx: 0, publisher: (PUB_DEFAULT[c.id] && PUB_DEFAULT[c.id][sb.id]) || 'icream' },
          modules: defaultModules(sb.id, c.grade)
        };
      });
    });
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
  function settingsClassId() { return CLASS_BY_ID[state.classId] ? state.classId : (state.settings.classId || M.classes[0].id); }
  function isPilotClass(id) { var c = CLASS_BY_ID[id || state.classId]; return !!(c && c.count === 1); }
  function curClass() { return CLASS_BY_ID[state.classId] || M.classes[0]; }
  function curClassName() {
    var c = CLASS_BY_ID[state.classId] || M.classes[0];
    return c.fullName || c.name;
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
     CHROME (사이드바 · 상단바 · 하단 탭)
     ===================================================================== */
  function launcherLinksHTML(cls) {
    return M.launchers.map(function (l) {
      return '<a class="' + cls + '" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(l.name) + ' (새 탭)">' + esc(l.short) + '</a>';
    }).join('');
  }
  function renderChrome() {
    document.documentElement.setAttribute('data-tabcolor', state.tab);
    var sb = '<div class="brand"><div class="brand-mark">Y</div><div class="brand-name">교사실</div></div><nav class="nav" aria-label="교사실 메뉴">';
    sb += TABS.map(function (t) {
      return '<button type="button" class="nav-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '"' + (state.tab === t.id ? ' aria-current="page"' : '') + '>' + ICONS[t.icon] + '<span>' + t.label + '</span></button>';
    }).join('');
    sb += '</nav>';
    sb += '<div class="side-launch"><div class="side-launch-title">외부 업무</div>' + launcherLinksHTML('side-launch-a') + '</div>';
    $('#sidebar').innerHTML = '<div class="sidebar-in">' + sb + '</div>';

    var tb = $('#tabbar');
    tb.innerHTML = TABS.map(function (t) {
      return '<button type="button" class="tab-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '"' + (state.tab === t.id ? ' aria-current="page"' : '') + '>' + ICONS[t.icon] + '<span class="tab-label">' + (t.short || t.label) + '</span></button>';
    }).join('');
    /* 모바일: 활성 탭이 가로 스와이프 레일 안에서 보이도록 가운데 정렬 */
    try {
      var act = tb.querySelector('.tab-item.on');
      if (act && tb.scrollWidth > tb.clientWidth) {
        tb.scrollLeft = Math.max(0, act.offsetLeft - (tb.clientWidth - act.offsetWidth) / 2);
      }
    } catch (e) {}

    var pills = '<div class="class-pills" aria-label="학급">';
    M.classes.forEach(function (c) {
      pills += '<button type="button" class="class-pill' + (state.classId === c.id ? ' on' : '') + '" data-class="' + c.id + '" title="' + esc(scopeLabel(c.id)) + '">' + esc(c.name) + '<span class="cnt">' + classCount(c.id) + '명</span></button>';
    });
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
  function viewToday() {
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
      }).join('') + '</div></section>';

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

    return '<section class="page page-today' + (pilot ? ' is-pilot' : '') + '">' + head + statsHTML + (pilot ? pilotTodayHTML() : '') + confirmHTML + glanceHTML + '</section>';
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
      '<p class="oc-note-line">1.11(월)부터 겨울방학 · 급식 없음 — 방학·공휴일은 빈 상태(‘신정 · 급식 없음’)로 보여요</p></section>';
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
      '<p class="oc-note-line">중요 팝업 ON → 학부모 첫 진입 1회 · 수정하면 r+1 (확인 새로 시작) · 숨김은 학부모에게 안 보여요</p>' +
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
      '<div class="oc-foot-row"><button type="button" class="btn soft" data-action="oc-tt-copy">지난 시간표 복사</button><button type="button" class="btn primary" data-action="oc-tt-save">저장</button></div></section>';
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
    var pub = '<div class="wl-pub" aria-label="학부모 공개 표"><div class="wl-range"><b>' + esc(cur.range) + '</b><span class="wl-prep">' + LINK_IC.prep + '준비물 · ' + esc(cur.prep) + '</span></div>' + weeklyTableHTML(cur.rows) + '</div>';
    var modeSeg = '<div class="seg wl-mode" role="tablist" aria-label="주간 학습 입력 방식"><button type="button" role="tab" aria-selected="' + (oc.weeklyMode === 'direct') + '" class="' + (oc.weeklyMode === 'direct' ? 'on' : '') + '" data-weekly-mode="direct">직접 입력</button><button type="button" role="tab" aria-selected="' + (oc.weeklyMode === 'drive') + '" class="' + (oc.weeklyMode === 'drive' ? 'on' : '') + '" data-weekly-mode="drive">Drive에서 가져오기</button></div>';
    var body;
    if (oc.weeklyMode === 'drive') {
      var files = wl.driveFiles.map(function (f) {
        return '<button type="button" class="drive-file' + (oc.driveFile === f.id ? ' on' : '') + '" data-drive-file="' + f.id + '"><span>' + esc(f.name) + '</span><span class="df-meta">' + esc(f.meta) + '</span></button>';
      }).join('');
      var conv = '';
      if (oc.driveFile) {
        conv = '<div class="conv-preview"><div class="conv-title">변환 미리보기 · HWPX/PDF → 표 데이터 (행 5)</div>' +
          '<table class="conv-table"><thead><tr><th>요일</th><th>과목</th><th>학습 내용</th></tr></thead><tbody>' +
          wl.converted.map(function (c) { return '<tr><td>' + esc(c.day) + '</td><td>' + esc(c.subj) + '</td><td>' + esc(c.cont) + '</td></tr>'; }).join('') +
          '</tbody></table><button type="button" class="btn primary sm" data-action="oc-drive-apply">이 표로 반영</button></div>';
      }
      body = '<div class="drive-box"><div class="drive-folder">📁 지정 폴더 · ' + esc(wl.driveFolder) + ' <em class="drive-only">교사 전용</em></div>' + files + conv +
        '<p class="drive-note">HWPX 파서는 추후 본체에서 연결 · 지금은 PDF 텍스트 추출 먼저. 원본 파일명은 학부모 응답에 내려가지 않아요.</p></div>';
    } else {
      var editRows = cur.rows.map(function (r, i) {
        return '<div class="wl-row"><span class="wl-day">' + esc(r.day) + '</span><span class="wl-date">' + esc(r.date) + '</span>' +
          '<input class="wl-subj-in" type="text" data-wl-cell="' + i + ':subj" value="' + esc(r.subj) + '" aria-label="' + esc(r.day) + '요일 과목">' +
          '<input class="wl-line" type="text" data-wl-cell="' + i + ':cont" value="' + esc(r.cont) + '" aria-label="' + esc(r.day) + '요일 학습 내용"></div>';
      }).join('');
      body = '<div class="wl-edit">' + editRows + '<div class="oc-foot-row"><button type="button" class="btn soft" data-action="oc-wl-copy">지난주 복사</button><button type="button" class="btn primary" data-action="oc-wl-save">저장</button></div></div>';
    }
    return '<section class="card oc-card weekly-card" data-table="weekly_learning_guides">' + ocHead('주간 학습 안내', '이번 주 · ' + esc(cur.range)) +
      pub +
      '<div class="wl-edit-head">교사 편집</div>' + modeSeg + body +
      '<p class="oc-note-line">학부모 화면에는 이 표(range·prep·rows)만 보여요 · 원본 파일명은 내려가지 않아요</p></section>';
  }
  function calendarCardHTML() {
    var hub = hubOf(state.classId);
    var items = hub.calendar.map(function (c) {
      return '<li class="cal-item"><span class="cal-date">' + esc(c.dateLabel) + '</span><span class="cal-name">' + esc(c.title) + '</span><span class="cal-dday">' + esc(c.dday) + '</span></li>';
    }).join('');
    var ts = hub.teacherSchedule.map(function (s) { return '<div class="oc-sched"><b>' + esc(s.date) + '</b><span>' + esc(s.title) + '</span></div>'; }).join('');
    return '<section class="card oc-card cal-card" data-table="class_calendar_items">' + ocHead('학사 일정', '학교 학사일정', '<button type="button" class="btn soft sm oc-head-btn" data-action="oc-cal-add">+ 일정 추가</button>') +
      '<ul class="cal-list">' + items + '</ul>' +
      '<div class="oc-sec-h"><span>교사 개인 일정 — 학사 일정과 분리</span></div><div class="oc-scheds">' + ts + '</div></section>';
  }
  function linksCardHTML() {
    var hub = hubOf(state.classId);
    var tiles = hub.links.map(function (l) {
      var href = safeHref(l.href);
      if (!href) return '';
      return '<a class="sg-tile" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(l.name) + ' (새 창)"><span class="sg-ico" aria-hidden="true">' + (LINK_IC[l.icon] || '') + '</span><span class="sg-name">' + esc(l.name) + '</span></a>';
    }).join('');
    var telHref = safeHref('tel:' + hub.settings.phone);
    var tel = telHref ? '<a class="sg-tel" href="' + esc(telHref) + '" aria-label="' + esc(hub.settings.phoneLabel) + ' ' + esc(hub.settings.phone) + '">' + LINK_IC.phone + esc(hub.settings.phoneLabel) + ' · <b>' + esc(hub.settings.phone) + '</b></a>' : '';
    return '<section class="card oc-card links-card" data-table="class_links">' + ocHead('학교 바로가기', '6개') +
      '<div class="sg-grid">' + tiles + '</div>' + tel +
      '<div class="oc-sec-h"><span>외부 업무 바로가기</span></div><div class="launcher-bar">' + launcherLinksHTML('launch-chip') + '</div></section>';
  }
  function viewOurClass() {
    return '<section class="page page-ourclass">' +
      '<div class="page-head"><div class="ph-left"><h1>우리 반</h1><span class="page-date">' + esc(curClassName()) + ' · ' + esc(scopeLabel(state.classId)) + '</span></div>' +
      '<span class="scope-chip">학부모실 우리 반과 같은 내용</span></div>' +
      mealCardHTML() + timetableCardHTML() + noticesCardHTML() + weeklyCardHTML() + calendarCardHTML() + linksCardHTML() +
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
    var pilot = !!(cls && cls.count === 1);
    var st = statA(a);
    var meta;
    if (pilot && st.submitted > 0) {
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
    var filters = [
      { id: 'all', label: '전체' },
      { id: 'open', label: '응시 중' },
      { id: 'need_grading', label: '채점 필요' },
      { id: 'published', label: '공개됨' },
      { id: 'draft', label: '초안' }
    ];
    var counts = {};
    filters.forEach(function (f) { counts[f.id] = f.id === 'all' ? all.length : all.filter(function (a) { return a.status === f.id; }).length; });
    var fchips = filters.map(function (f) {
      return '<button type="button" class="chip' + (state.test.statusFilter === f.id ? ' on' : '') + '" data-test-filter="' + f.id + '">' + f.label + '<span class="cnt">' + counts[f.id] + '</span></button>';
    }).join('');
    var list = all.filter(function (a) { return state.test.statusFilter === 'all' || a.status === state.test.statusFilter; });
    var order = { open: 0, need_grading: 1, published: 2, scheduled: 3, draft: 4, archived: 5 };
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
    var quickChip = '<button type="button" class="quick-chip" data-action="test-quick-create">' +
      '<span class="qc-ico" aria-hidden="true">↻</span><span>방금 끝낸 단원: ' + esc(subjectName(lu.subject) + ' ' + lu.unit) + ' → 바로 출제</span></button>';
    var tiles = '<div class="quick-create">' + typeTilesHTML(null) + '</div>';
    var cards = list.length ? list.map(testListCardHTML).join('') : '<div class="card empty">아직 평가가 없어요</div>';
    var ref = '<div class="ref-card"><button type="button" class="ref-slot" disabled title="교사 로그인 후 열려요">📎 참고 문제지 열기</button>' +
      '<span class="ref-note">교사 로그인 후 열려요 · 이 자료는 ' + esc(M.refLinks.ownerEmail) + ' 계정에서 열려요</span></div>';

    return '<section class="page page-test">' +
      '<div class="page-head"><div class="ph-left"><h1>Y 테스트</h1></div>' +
      '<div class="ph-acts"><button type="button" class="btn primary sm test-new-btn" data-action="test-create-open">' + ICONS.plus + '새 평가</button></div></div>' +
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
      '<span class="ref-inline-note">이 자료는 ' + esc(M.refLinks.ownerEmail) + ' 계정에서 열려요</span></div>' +
      '<label class="cr-field cr-title-field"><span>제목</span><input class="cr-title-in" type="text" data-cr="title" maxlength="60" value="' + esc(d.title) + '" aria-label="제목"></label>' +
      '<div class="cr-seg-label">출제</div><div class="seg cr-pick-seg">' + pickSeg + '</div>' +
      '<div class="cr-hint">풀에서 자동 ' + d.qcount + '문항 뽑기 · 과목별 기본값 기억</div>' +
      '</div>' +
      '<div class="cr-step"><div class="cr-step-title"><span class="cr-num">3</span>응시</div>' +
      '<div class="cr-row"><span class="cr-lab">시간</span><div class="stepper cr-time"><button type="button" data-action="create-min-dn" aria-label="시간 줄이기">−</button><b class="tnum">' + d.minutes + '분</b><button type="button" data-action="create-min-up" aria-label="시간 늘리기">+</button></div></div>' +
      '<div class="cr-row"><span class="cr-lab">응시 기간</span><span class="sel-wrap cr-period"><select class="sel" data-cr="period" aria-label="응시 기간"><option value="today"' + (d.period === 'today' ? ' selected' : '') + '>오늘 수업 시간</option><option value="custom"' + (d.period === 'custom' ? ' selected' : '') + '>직접 지정</option></select></span></div>' +
      '<div class="cr-switch-row"><div><div class="cr-switch-label">결과 즉시 보여주기</div><span class="cr-switch-sub">끄면 채점 확정 후 학생에게 보여요</span></div><button type="button" class="switch" role="switch" aria-checked="' + d.showNow + '" data-action="create-toggle" data-k="showNow" aria-label="결과 즉시 보여주기"></button></div>' +
      '<div class="cr-switch-row"><div><div class="cr-switch-label">학부모 공개</div><span class="cr-switch-sub">채점 확정 후</span></div><button type="button" class="switch" role="switch" aria-checked="false" disabled title="채점을 확정하면 공개할 수 있어요" aria-label="학부모 공개"></button></div>' +
      '<div class="quick30"><b>30초 출제</b><span>지난번 기본값: ' + d.minutes + '분 · ' + d.qcount + '문항 · ' + esc(pubName(d.publisher)) + '</span></div>' +
      '</div>' +
      '<div class="cr-foot"><button type="button" class="btn soft" data-action="create-save-draft">초안 저장</button><button type="button" class="btn primary" data-action="create-assign">배정하기</button></div>' +
      '</div></div>';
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
      : '<span class="warn-chip">수동 ' + r.manualPending + '</span>';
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
      : '<span class="warn-chip">수동 ' + r.manualPending + '</span>';
    return '<button type="button" class="td-card" data-tsheet="' + r.studentId + '">' +
      '<div class="tdc-top"><span class="tdc-name"><span class="snum">' + r.num + '</span>' + esc(s.name) + '</span>' +
      '<span class="tdc-score tnum">' + (r.submitted ? scoreRatio(r.score, r.total) : '—') + '</span></div>' +
      '<div class="tdc-chips">' + gradedHTML + gradedHTML + '<span class="' + ackCls + '">' + esc(ack) + '</span>' + (r.published ? '<span class="ack-chip done">공개</span>' : '') + '</div>' +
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
    var cls = CLASS_BY_ID[a.classId];
    var pilot = !!(cls && cls.count === 1);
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
        '<div class="rs-cell"><div class="rs-label">채점 확정</div><div class="rs-value">' + countRatio(st.graded, st.size, '명') + '</div><div class="rs-sub">수동 ' + st.manual + '</div></div>' +
        '</div>';
    }
    var rows = wrongOnlyFiltered(a, a.results || []);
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
      (pilot ? '' : '<button type="button" class="chip" data-action="test-confirm-all">전원 일괄 확정</button>') +
      '<span class="td-count tnum">' + (state.test.seg === 'student' ? ('학생 ' + rows.length + '명') : ('문항 ' + (state.test.wrongOnly ? a.items.filter(function (it) { return itemWrongCount(a, it.no) > 0; }).length : a.items.length) + '개')) + '</span>' +
      '</div>' +
      bodyHTML + bottom +
      '</section>';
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
     ③ 교수·학습 도구 — 타이머 · 카탈로그 · 우리 반 보드 · 전자칠판
     (v2.2: '우리 반 안내'는 독립 탭으로 분리 → 화면 내 세그는 3개)
     ===================================================================== */
  var TOOL_SEGS = [
    { id: 'class', label: '수업 도구' },
    { id: 'board', label: '우리 반 보드' },
    { id: 'tv', label: '전자칠판' }
  ];
  var RING_C = 578.05;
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
      '<div class="timer-head"><div><h2 class="timer-title">타이머</h2><span class="timer-tag">기본 타이머 · Phase 1</span></div>' +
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
      '<span class="tt-body"><b>' + esc(tl.name) + '</b><span class="tt-meta"><span class="tt-phase">Phase ' + tl.phase + '</span><span class="tt-soon">준비중</span>' + (tl.sig ? '<span class="tt-sig">시그니처</span>' : '') + '</span></span>' +
      (open ? '<span class="tt-sum">' + esc(tl.summary) + '</span>' : '') +
      '</button>';
  }
  function viewTools() {
    var seg = state.tools.seg;
    var segHTML = '<div class="seg tool-seg" role="tablist" aria-label="교수·학습 도구">' + TOOL_SEGS.map(function (s) {
      return '<button type="button" role="tab" aria-selected="' + (seg === s.id) + '" class="' + (seg === s.id ? 'on' : '') + '" data-action="tool-seg" data-seg="' + s.id + '">' + s.label + '</button>';
    }).join('') + '</div>';
    var body = '';
    if (seg === 'class') {
      body = timerCardHTML() +
        '<div class="sec-row tool-sec-row"><h2>수업 도구</h2><span class="sec-count">Phase 2 · 3 준비중 ' + M.toolCatalog.length + '개</span></div>' +
        '<div class="tool-grid">' + M.toolCatalog.map(toolTileHTML).join('') + '</div>';
    } else if (seg === 'board') {
      body = '<div class="card board-preview"><div class="bp-head"><h2 class="card-h">우리 반 보드</h2><span class="tt-phase">Phase 3</span><span class="tt-soon">준비중</span></div>' +
        '<p class="bp-sub">' + esc(curClassName()) + ' · 미술관 액자 감성 — 흰 매트 · 얇은 그림자 · 캡션(작성자 아바타 · 시간)</p>' +
        '<div class="board-frames">' + M.boardSamples.map(function (b) {
          return '<div class="board-frame"><div class="bf-mat">' + esc(b.text) + '</div><div class="bf-cap"><span class="bf-dot"></span><span>' + esc(b.author) + '</span><span class="bf-time">' + esc(b.time) + '</span></div></div>';
        }).join('') + '</div>' +
        '<p class="bp-note">사진 속 다른 친구 얼굴은 가려서 올려요 · [학부모 공개] 1탭 → 성장 앨범 액자</p></div>';
    } else {
      body = '<div class="card tv-launch"><div class="tvl-badge">' + ICONS.tv + '</div>' +
        '<h2 class="tvl-title">전자칠판 · 터치 TV 모드</h2>' +
        '<div class="tv-chips"><span class="tv-chip-static">16:9 전체화면</span><span class="tv-chip-static">64px+ 터치</span><span class="tv-chip-static">8m 고대비</span><span class="tv-chip-static">이름 토글 OFF 기본</span></div>' +
        '<button type="button" class="btn primary tvl-open" data-action="tv-open">' + ICONS.tv + '<span>전자칠판 TV 열기</span></button>' +
        '<p class="tvl-note">화면 아무 곳 1탭 → 크롬 숨김 · 다시 1탭 → 표시</p></div>' +
        '<div class="card cc-preview"><div class="card-h">TV에 지금 띄우는 것</div><div class="cc-rows"><div class="cc-row"><b>타이머</b><span>' + fmtTime(timerRemain()) + ' · 남은 시간</span></div><div class="cc-row"><b>이름</b><span>토글 OFF (아바타만)</span></div></div></div>';
    }
    return '<section class="page page-tools">' +
      '<div class="page-head"><div class="ph-left"><h1>교수·학습 도구</h1><span class="page-date">' + esc(curClassName()) + '</span></div></div>' +
      segHTML + body +
      '</section>';
  }
  function tvModeHTML() {
    if (!state.tools.tvOpen) return '';
    var t = state.tools.timer;
    var left = timerRemain();
    var scene = state.tools.tvScene;
    var center;
    if (scene === 'explain') {
      var a = curAssessment();
      var nos = a ? mostWrongNos(a) : [];
      var lis = nos.map(function (no) {
        var it = a.items.filter(function (x) { return x.no === no; })[0];
        return '<li class="te-item"><span class="te-no tnum">' + no + '번</span><span class="te-prompt">' + (it ? it.prompt : '') + '</span></li>';
      }).join('');
      center = '<div class="tv-center tv-explain"><div class="tv-label">가장 많이 틀린 3문제 · 1분 해설</div><ol class="te-list">' + (lis || '<li class="te-item">해당 문항이 없어요</li>') + '</ol></div>';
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
    return '<div class="tv' + (state.tools.tvChrome ? '' : ' chrome-hidden') + '" data-tv>' +
      '<div class="tv-stage" data-tv-stage>' +
      '<div class="tv-chrome tv-top"><span class="tv-brand">전자칠판 · ' + (scene === 'explain' ? '1분 해설' : '타이머') + '</span>' +
      '<div class="tv-acts"><button type="button" class="tv-chip" data-action="tv-names" aria-pressed="' + state.tools.tvNames + '">이름 토글 ' + (state.tools.tvNames ? 'ON' : 'OFF') + '</button>' +
      '<button type="button" class="tv-chip" data-action="tv-close">닫기</button></div></div>' +
      center +
      '<div class="tv-chrome tv-foot">1탭 숨김 · 8m 고대비 · ' + (state.tools.tvNames ? '이름 표시' : '이름 토글 OFF') + '</div>' +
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
    var devHTML = summaryNote + '<div class="dev"><button type="button" class="dev-toggle" data-action="toggle-dev">개발자 · DB 저장 JSON</button>' +
      (state.settings.devOpen ? '<pre class="dev-pre">' + esc(JSON.stringify(contractJSON(clsId, subj), null, 2)) + '</pre>' : '') + '</div>';

    return '<section class="page page-settings">' +
      '<div class="page-head"><div class="ph-left"><h1>수업 설정</h1><span class="page-date">' + esc(curClassName()) + '</span></div>' +
      '<span class="scope-chip">진도 범위 · ' + esc(scopeLabel(clsId)) + '</span></div>' +
      '<div class="card bulk-card">' +
      '<h2 class="sec-title">일괄 정렬</h2>' +
      '<div class="bulk-grid' + (showKlass ? ' has-klass' : '') + '">' + subjectField + gradeField + semField + unitField + pubField + '</div>' +
      '<button type="button" class="btn primary bulk-btn" data-action="bulk-apply">전체 콘텐츠 한 번에 맞추기</button>' +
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

  function applyBulk() {
    var clsId = settingsClassId(), subj = state.subject;
    var d = ensureSettingsDraft();
    if (!CLASS_BY_ID[clsId]) return;
    var cfg = configs[clsId][subj];
    var units = unitsForClass(clsId, subj, d.semester);
    var unitIdx = Math.max(0, Math.min(units.length - 1, Number(d.unitIdx)));
    var prev = clone(cfg);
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
    toast('4개 콘텐츠 정렬 완료');
    setTimeout(function () { $$('.mod-card').forEach(function (c) { c.classList.remove('flash'); }); }, 950);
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
    var cfg = configs[settingsClassId()][state.subject];
    cfg.modules[key].enabled = !cfg.modules[key].enabled;
    render();
  }
  function resetModule(key) {
    var cfg = configs[settingsClassId()][state.subject];
    var def = defaultModules(state.subject, cfg.global.grade)[key];
    def.enabled = cfg.modules[key].enabled;
    cfg.modules[key] = def;
    render();
  }
  function stepModule(key, dir, field) {
    var cfg = configs[settingsClassId()][state.subject];
    var c = cfg.modules[key];
    var f, min, max, step;
    if (key === 'angae') {
      f = field; step = 1;
      var meta = ANGAE_NUM[f];
      if (!meta) return;
      min = meta.min; max = meta.max;
    } else {
      var m = MOD_BY_KEY[key];
      f = m.ctlKey; min = m.min; max = m.max; step = m.step;
    }
    c[f] = Math.max(min, Math.min(max, (Number(c[f]) || 0) + Number(dir) * step));
    render();
  }
  function setModSeg(key, field, val) {
    var cfg = configs[settingsClassId()][state.subject];
    var m = MOD_BY_KEY[key];
    var f = field || (m && m.ctlKey);
    if (key === 'angae') {
      if (f === 'gradeBand' && val !== '3-4' && val !== '5-6') return;
      if (f === 'openMode' && !ANGAE_OPEN.some(function (o) { return o.id === val; })) return;
    }
    cfg.modules[key][f] = val;
    render();
  }

  /* =====================================================================
     ⑤ 학생·피드백 (+ 보호자 연결 · PIN · 가정통신문)
     ===================================================================== */
  function draftFor(sid) {
    if (!state.drafts[sid]) state.drafts[sid] = { vis: 'student', text: '' };
    return state.drafts[sid];
  }
  function studentUrl(s) { return 'https://ysystem-eight.vercel.app/?join=' + s.id + '&t=' + s.qrToken; }
  function parentInviteUrl(s) { return 'https://example.invalid/parent.html?invite=DEMO-' + s.id; }
  function arcadeUrl(gameId, grade, subj) { return 'https://ysystem-eight.vercel.app/games/' + gameId + '/?grade=' + grade + '&subject=' + subj; }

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
      '<button type="button" class="btn soft sm" data-action="g-add-link" data-sid="' + s.id + '">보호자 링크 추가 발급</button>' +
      '<button type="button" class="btn soft sm" data-action="g-reissue" data-sid="' + s.id + '">재발급</button>' +
      '<button type="button" class="btn soft sm slot-disabled" disabled title="미리보기에서는 실제 토큰을 만들지 않아요">초대 링크</button>' +
      '<span class="gc-max">초대 링크 1개 · 기기별 토큰 · 승인제</span>' +
      '</div>';
  }
  function viewStudents() {
    ensureSelection();
    var sel = STUD_BY_ID[state.students.selected];
    var pend = pendingCountInScope();
    var pins = pinAlertInScope();
    var quiet = '';
    if (pend > 0 || pins.length) {
      quiet = '<div class="quiet-row">' +
        (pend > 0 ? '<button type="button" class="quiet-badge req" data-action="guardian-open">🔔 새 보호자 연결 요청 ' + pend + '</button>' : '') +
        pins.map(function (a) { var s = STUD_BY_ID[a.studentId]; return '<button type="button" class="quiet-badge pin" data-action="guardian-open">PIN 5회 실패 · ' + esc(s ? s.name : a.studentId) + '</button>'; }).join('') +
        '</div>';
    }
    return '<section class="page page-students">' +
      '<div class="page-head"><div class="ph-left"><h1>학생·피드백</h1></div>' +
      '<div class="ph-acts"><button type="button" class="btn soft sm" data-action="letter-open">가정통신문 만들기</button>' +
      '<button type="button" class="btn soft sm" data-action="guardian-open">보호자·QR 관리</button>' +
      '<button type="button" class="btn soft sm" data-action="qr-open" data-mode="student">학생 QR</button>' +
      '<button type="button" class="btn soft sm" data-action="qr-open" data-mode="arcade">아케이드 QR</button></div></div>' +
      quiet +
      '<div class="stu-layout">' + rosterHTML() +
      '<div class="stu-detail">' + (sel ? detailHTML(sel) : '') + '</div>' +
      '</div></section>';
  }
  function rosterHTML() {
    return '<div class="card roster-card">' +
      '<div class="roster-search"><div class="search">' + ICONS.search + '<input id="rosterSearch" type="search" autocomplete="off" placeholder="학생 이름 검색" value="' + esc(state.students.q) + '"></div></div>' +
      '<div class="roster-list" id="rosterList">' + rosterRowsHTML() + '</div></div>';
  }
  function rosterRowsHTML() {
    var q = state.students.q.trim().toLowerCase();
    var list = scopeStudents().filter(function (s) { return !q || s.name.toLowerCase().indexOf(q) >= 0 || String(s.num) === q; });
    if (!list.length) return '<div class="roster-empty">검색 결과가 없어요</div>';
    return list.map(function (s) {
      var cfg = configs[s.classId][state.subject];
      var cells = s.subjects[state.subject];
      var dots = M.modules.map(function (m) {
        var en = cfg.modules[m.key].enabled;
        var st = en ? cells[m.key].state : 'off';
        var cls = st === 'done' ? 'done' : st === 'progress' ? 'prog' : st === 'off' ? 'off' : 'todo';
        return '<i class="dt ' + cls + '"></i>';
      }).join('');
      var ctag = state.classId === 'all' ? '<span class="ctag">' + esc(s.className.replace('반', '')) + '</span>' : '';
      return '<button type="button" class="rrow' + (s.id === state.students.selected ? ' on' : '') + '" data-rstudent="' + s.id + '">' +
        '<span class="rnum tnum">' + s.num + '</span><span class="rname">' + esc(s.name) + '</span>' + ctag + '<span class="rdots">' + dots + '</span></button>';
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
      '<span class="pin-note">' + (s.pinResetAt ? ('초기화됨 · ' + esc(s.pinResetAt) + ' · 다음 접속 때 새 4자리 PIN 설정') : 'PIN 3단 방패 · 장기 잠금 없음') + '</span></div>';
  }
  function detailHTML(s) {
    var url = studentUrl(s);
    return '<div class="card qr-card">' +
      '<div class="det-head"><div><div class="det-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="det-name">' + esc(s.name) + '</h2></div>' +
      '<span class="qstate ' + (s.qrIssued ? 'ok' : 'no') + '">' + (s.qrIssued ? '발급됨' : '미발급') + '</span></div>' +
      '<div class="qr-row"><div class="qr-box" data-qr data-qr-url="' + esc(url) + '"></div>' +
      '<div class="qr-info"><div class="qr-link">' + esc(url.replace(/^https?:\/\//, '')) + '</div>' +
      '<div class="qr-acts"><button type="button" class="btn soft" data-action="qr-issue" data-sid="' + s.id + '">' + (s.qrIssued ? '재발급' : '발급') + '</button>' +
      '<button type="button" class="btn soft" data-action="qr-open" data-mode="student">인쇄 미리보기</button></div></div></div>' +
      pinRowHTML(s) +
      '</div>' +
      '<div class="card guard-card">' + guardianSectionHTML(s) + '</div>' +
      '<div class="card fb-card"><div class="card-head"><h3 class="card-h">피드백</h3></div>' + fbListHTML(s) + composerHTML(s) + '</div>';
  }
  function sendFeedback(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var dr = draftFor(sid);
    var text = dr.text.trim();
    if (!text) return;
    s.feedback.unshift({ id: 'fb-' + Date.now(), vis: dr.vis, text: text, at: '방금' });
    dr.text = '';
    render();
    toast('피드백을 보냈어요');
  }
  function reissueQR(sid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    if (!s.qrIssued) { s.qrIssued = true; toast('QR을 발급했어요'); }
    else {
      var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
      for (var i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
      s.qrToken = out;
      toast('QR을 재발급했어요');
    }
    render();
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
      acts += '<button type="button" class="mini-btn" data-action="g-add-link" data-sid="' + s.id + '">보호자 링크 추가 발급</button>' +
        '<button type="button" class="mini-btn" data-action="g-reissue" data-sid="' + s.id + '">재발급</button>';
      if (firstG && firstG.state === 'approved') acts += '<button type="button" class="mini-btn" data-action="g-revoke" data-sid="' + s.id + '" data-gid="' + firstG.id + '">기기 해제</button>';
      acts += '<button type="button" class="mini-btn slot" data-action="g-invite-slot" data-sid="' + s.id + '">초대 링크</button>' +
        '<button type="button" class="mini-btn" data-action="pin-reset" data-sid="' + s.id + '">PIN 초기화</button>';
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
      '<div class="auto-login-note">학부모: 처음 한 번만 초대 링크로 연결하면 로그아웃·기기 해제 전까지 자동 로그인돼요. 홈 화면에 추가하면 원탭으로 열려요.</div>' +
      '<div class="gs-sum"><span class="gs-pill">가정 기준 확인 완료 ' + doneN + '</span><span class="gs-pill">승인 대기 ' + pend + '</span><span class="gs-pill">PIN 실패 ' + pins.length + '</span><span class="gs-pill">보호자 최대 4명</span></div>' +
      '<div class="gs-list">' + rows + '</div>' +
      '</aside></div>';
  }

  /* ---------- 가정통신문 (A4 취절형 · 학생 1번~끝번) ---------- */
  function letterCardHTML(s) {
    var cls = CLASS_BY_ID[s.classId] || { name: s.className };
    return '<article class="letter-card" data-lnum="' + s.num + '">' +
      '<div class="lc-cut"><span>✂</span><span class="lc-cutline"></span></div>' +
      '<div class="lc-head"><span class="lc-brand">Y 시스템</span><span class="lc-to">' + esc(cls.name) + ' · ' + s.num + '번 ' + esc(s.name) + '</span></div>' +
      '<div class="lc-sec lc-intro"><h3>① Y 시스템, 이렇게 써요</h3>' +
      '<p>학교 공부를 가볍게 돕는 우리 반 학습 시스템이에요. 집에서도 하루 10분이면 충분해요.</p></div>' +
      '<div class="lc-sec lc-student"><h3>② 학생용 QR · 본인 4자리 PIN</h3>' +
      '<div class="lc-qr-row"><div class="lc-qr" data-qr data-qr-url="' + esc(studentUrl(s)) + '"></div>' +
      '<div class="lc-txt"><b>처음 한 번만 QR을 찍고 내 4자리 PIN을 정해요</b>' +
      '<p>같은 기기에서는 다음부터 바로 열려요.</p></div></div></div>' +
      '<div class="lc-sec lc-parent"><h3>③ 부모님 초대 QR · 링크</h3>' +
      '<div class="lc-qr-row"><div class="lc-qr" data-qr data-qr-url="' + esc(parentInviteUrl(s)) + '"></div>' +
      '<div class="lc-txt"><b>엄마 / 아빠 / 보호자 중 고르고 연결하기</b>' +
      '<p>한 번 연결하면 로그아웃하거나 선생님이 기기를 해제하기 전까지 자동 로그인돼요.</p>' +
      '<p>홈 화면에 추가하면 원탭으로 열려요.</p></div></div></div>' +
      '<p class="lc-foot">재스캔은 필요 없어요 · 분실·재발급 때만 선생님께 새 QR을 받아요.</p>' +
      '</article>';
  }
  function letterModalHTML() {
    if (!state.letterOpen) return '';
    var clsId = state.letterClassId || 'c31';
    if (!CLASS_BY_ID[clsId]) clsId = 'c31';
    var cls = CLASS_BY_ID[clsId];
    var list = M.students.filter(function (s) { return s.classId === clsId; });
    var clsOpts = M.classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === clsId ? ' selected' : '') + '>' + esc(c.name) + ' · ' + classCount(c.id) + '명</option>'; }).join('');
    return '<div class="overlay letter-overlay" data-overlay="letter"><div class="backdrop" data-action="letter-close"></div>' +
      '<div class="modal letter-modal" role="dialog" aria-modal="true" aria-label="가정통신문 미리보기">' +
      '<div class="modal-head letter-no-print"><div><h2 class="modal-title">가정통신문 만들기</h2><span class="letter-sub">' + esc(cls.fullName || cls.name) + ' · ' + list.length + '명 · 1번~' + list.length + '번 · A4 취절형 미리보기(목)</span></div>' +
      '<button type="button" class="icon-btn" data-action="letter-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="letter-tools letter-no-print">' +
      '<span class="sel-wrap letter-cls-wrap"><select class="sel letter-class-sel" data-letter-class aria-label="학급">' + clsOpts + '</select></span>' +
      '<button type="button" class="btn primary letter-print-btn" data-action="letter-print">🖨 A4 일괄 인쇄 / PDF 저장</button>' +
      '<button type="button" class="btn soft letter-drive-btn" data-action="letter-drive" disabled title="HWPX 양식 연동 예정 · 미리보기에서는 비활성">Google Drive 저장</button>' +
      '</div>' +
      '<p class="letter-note letter-no-print">Google Drive 저장은 추후 HWPX 양식으로 연동 예정 · 지금은 A4 일괄 인쇄 / PDF 저장만 동작해요.</p>' +
      '<div class="letter-print" id="letterPrint">' + list.map(letterCardHTML).join('') + '</div>' +
      '<div class="modal-foot letter-no-print"><button type="button" class="btn soft" data-action="letter-close">닫기</button><button type="button" class="btn primary" data-action="letter-print">A4 일괄 인쇄 / PDF 저장</button></div>' +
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
     ⑥ 학년도 (v3 그대로)
     ===================================================================== */
  function stepItem(num, cls, full, short) {
    var inner = cls === 'done' ? ICONS.check : num;
    return '<div class="step ' + cls + '"><span class="step-dot">' + inner + '</span><span class="step-label"><span class="lf">' + full + '</span><span class="ls">' + short + '</span></span></div>';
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
    var cfg = configs[s.classId][state.subject];
    var rows = M.modules.map(function (m) {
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
    }).join('');
    return '<div class="sheet" data-overlay="sheet">' +
      '<div class="backdrop" data-action="close-sheet"></div>' +
      '<aside class="sheet-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name) + ' 상세">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="sheet-name">' + esc(s.name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-action="close-sheet" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="sh-list">' + rows + '</div>' +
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
      '<div class="menu-sheet" role="dialog" aria-modal="true" aria-label="학급 선택"><div class="sheet-handle"></div><div class="menu-title">학급 — 바꾸면 7개 탭이 그 학급 레이어로 전환돼요</div>' +
      M.classes.map(item).join('') +
      '</div></div>';
  }
  function aiModalHTML() {
    var ex = ['3학년 2반 1단원으로 맞춰줘', '4학년 2반 국어 1단원으로', '5학년 1반 천재 2단원'];
    return '<div class="overlay" data-overlay="ai"><div class="modal ai-modal" role="dialog" aria-modal="true" aria-label="AI 한마디">' +
      '<div class="modal-head"><h2 class="modal-title">' + ICONS.sparkle + '<span>AI 한마디</span></h2><button type="button" class="icon-btn" data-action="ai-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<input id="aiInput" type="text" autocomplete="off" placeholder="3학년 2반 1단원으로 맞춰줘">' +
      '<div class="examples">' + ex.map(function (t) { return '<button type="button" class="ex" data-ai-example="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="btn primary" data-action="ai-apply">적용</button>' +
      '</div></div>';
  }
  function qrModalHTML() {
    var ui = state.ui, tab = ui.qrTab;
    var cls = CLASS_BY_ID[state.classId] || M.classes[0];
    var body;
    if (tab === 'student') {
      var list = M.students.filter(function (s) { return s.classId === cls.id; });
      body = '<div class="qr-context">' + esc(cls.name) + ' · ' + list.length + '명</div>' +
        '<div class="qr-grid">' + list.map(function (s) {
          return '<div class="qr-card"><div class="qr-mini" data-qr data-qr-url="' + esc(studentUrl(s)) + '"></div><div class="qrc-name">' + s.num + '번 ' + esc(s.name) + '</div><div class="qrc-sub">' + esc(s.className) + '</div></div>';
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

  /* ---------- 오버레이 렌더 ---------- */
  var prevOverlays = {};
  function instantize(html, key, prev) {
    if (!html || !prev[key]) return html;
    return html.replace(/class="([^"]*)"/, function (m, c) { return 'class="' + c + ' instant"'; });
  }
  function anyOverlayOpen() {
    return !!(state.sheet || state.ui.classSheet || state.ui.aiOpen || state.ui.qrOpen || state.ui.resetOpen ||
      state.test.resultStudent || state.guardianOpen || state.letterOpen || state.accountOpen ||
      state.test.createOpen || state.tools.tvOpen);
  }
  function renderOverlays() {
    var cur = {
      sheet: !!state.sheet, 'class': state.ui.classSheet, ai: state.ui.aiOpen, qr: state.ui.qrOpen, reset: state.ui.resetOpen,
      result: !!state.test.resultStudent, guardian: state.guardianOpen,
      letter: state.letterOpen, account: state.accountOpen, create: state.test.createOpen
    };
    var html = '';
    if (cur.sheet) html += instantize(sheetHTML(), 'sheet', prevOverlays);
    if (cur['class']) html += instantize(classSheetHTML(), 'class', prevOverlays);
    if (cur.ai) html += instantize(aiModalHTML(), 'ai', prevOverlays);
    if (cur.qr) html += instantize(qrModalHTML(), 'qr', prevOverlays);
    if (cur.reset) html += instantize(resetModalHTML(), 'reset', prevOverlays);
    if (cur.result) html += instantize(resultSheetHTML(), 'result', prevOverlays);
    if (cur.guardian) html += instantize(guardianSheetHTML(), 'guardian', prevOverlays);
    if (cur.letter) html += instantize(letterModalHTML(), 'letter', prevOverlays);
    if (cur.account) html += instantize(accountModalHTML(), 'account', prevOverlays);
    if (cur.create) html += instantize(createModalHTML(), 'create', prevOverlays);
    html += tvModeHTML();
    prevOverlays = cur;
    $('#overlays').innerHTML = html;
    document.body.classList.toggle('no-scroll', anyOverlayOpen());
  }

  /* ---------- QR 그리기 ---------- */
  var qrCache = {};
  function qrSvg(text) {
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
    $$('[data-qr]').forEach(function (el) {
      var url = el.getAttribute('data-qr-url');
      if (!url) return;
      if (el.getAttribute('data-qr-painted') === url) return;
      el.innerHTML = qrSvg(url);
      el.setAttribute('data-qr-painted', url);
    });
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2400);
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
    var v = $('#view');
    if (state.tab === 'today') v.innerHTML = viewToday();
    else if (state.tab === 'ourclass') v.innerHTML = viewOurClass();
    else if (state.tab === 'test') v.innerHTML = (state.test.view === 'detail' && curAssessment()) ? viewTestDetail() : viewTestList();
    else if (state.tab === 'tools') v.innerHTML = viewTools();
    else if (state.tab === 'settings') v.innerHTML = viewSettings();
    else if (state.tab === 'students') v.innerHTML = viewStudents();
    else v.innerHTML = viewArchive();
    renderOverlays();
    paintQRs();
    paintTimer();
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
    state.sheet = null;
    state.ui.classSheet = false;
    state.ui.aiOpen = false;
    state.ui.qrOpen = false;
    state.ui.resetOpen = false;
    state.test.resultStudent = null;
    state.test.createOpen = false;
    state.guardianOpen = false;
    state.letterOpen = false;
    state.accountOpen = false;
  }
  function setTab(tab) {
    if (!TABS.some(function (t) { return t.id === tab; })) return;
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
    /* class_id 최상위 레이어 — 학급을 바꾸면 7개 탭 전체가 그 학급 레이어로 전환 (우리 반 데이터까지) */
    state.classId = id;
    state.settings.classId = id;
    state.settings.draft = null;
    state.neisDemo = null;
    state.today.filter = 'all';
    state.sheet = null;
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
  function openSheet(sid) {
    if (!STUD_BY_ID[sid]) return;
    state.sheet = { studentId: sid };
    state.students.selected = sid;
    render();
  }
  function closeSheet() { state.sheet = null; render(); }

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

  function confirmAll() {
    var a = curAssessment();
    if (!a) return;
    var n = 0;
    a.results.forEach(function (r) { if (r.submitted && (r.manualPending > 0 || !r.graded)) { r.graded = true; r.manualPending = 0; n++; } });
    toast(n ? ('전원 채점 확정 · ' + n + '명') : '확정할 채점이 없어요');
    render();
  }
  function publishAll() {
    var a = curAssessment();
    if (!a || !canPublish(a)) return;
    a.results.forEach(function (r) { if (r.submitted && r.graded && r.manualPending === 0) r.published = true; });
    a.status = 'published';
    if (!a.publishedAt) a.publishedAt = nowClock();
    toast('학부모에게 공개했어요');
    render();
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
    s.pinResetAt = '방금';
    toast('PIN을 초기화했어요 · 학생이 다음 접속 때 새 4자리 PIN을 정해요');
    render();
  }
  function guardianAct(action, sid, gid) {
    var s = STUD_BY_ID[sid];
    if (!s) return;
    var gs = M.guardians[sid] || [];
    var g = gs.filter(function (x) { return x.id === gid; })[0];
    if (action === 'g-add-link') {
      s.extraLinks = (s.extraLinks || 0) + 1;
      toast('보호자 링크를 추가 발급했어요 · 기존 링크도 유효해요');
    } else if (action === 'g-reissue') {
      s.inviteRevoked = false; s.reissuedAt = '방금';
      toast('초대 링크를 재발급했어요 · 기존 링크는 바로 무효');
    } else if (action === 'g-revoke') {
      if (!g) return;
      g.state = 'revoked'; g.revokedAt = '방금';
      toast(g.relation + ' 기기를 해제했어요');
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
      if (oc.editId) {
        var n = M.notices.filter(function (x) { return x.id === oc.editId; })[0];
        if (n) {
          n.title = title.slice(0, 40); n.body = dr.body || ''; n.audience = dr.audience; n.important = dr.important;
          n.revisionNo = (n.revisionNo || 1) + 1; n.updatedAt = nowIso();
          toast('공지를 수정했어요 · r' + n.revisionNo + ' (확인 새로 시작)');
        }
      } else {
        M.notices.unshift({ id: 'nt-' + Date.now(), classId: state.classId, title: title.slice(0, 40), body: dr.body || '', audience: dr.audience, important: dr.important, revisionNo: 1, updatedAt: nowIso(), hidden: false });
        toast('공지를 올렸어요');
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
      if (n3) { n3.hidden = true; toast('공지를 숨겼어요 · 학부모 화면에서 빠져요'); }
    } else if (action === 'oc-important') {
      oc.draft.important = !oc.draft.important;
    } else if (action === 'oc-tt-copy') {
      var tt = hubOf(state.classId).timetable;
      var inc = clone(tt);
      hubOf(state.classId).timetable = inc;
      toast('지난 시간표를 복사했어요');
    } else if (action === 'oc-tt-save') {
      oc.ttPick = null; toast('시간표를 저장했어요');
    } else if (action === 'oc-wl-copy') {
      var hw1 = hubOf(state.classId).weekly;
      hw1.current.rows = clone(hw1.previous.rows);
      toast('지난주 학습을 복사했어요');
    } else if (action === 'oc-wl-save') {
      toast('주간 학습을 저장했어요');
    } else if (action === 'oc-drive-apply') {
      var hw2 = hubOf(state.classId).weekly;
      hw2.current.rows = clone(hw2.converted);
      oc.weeklyMode = 'direct'; oc.driveFile = null;
      toast('주간 학습 표에 반영했어요 · 원본 파일명은 내려가지 않아요');
    } else if (action === 'oc-cal-add') {
      hubOf(state.classId).calendar.push({ id: 'cal-new-' + Date.now(), date: '2027-01-20', dateLabel: '1월 20일(수)', title: '겨울방학 마무리 안내', dday: 'D-19' });
      toast('학사 일정에 추가했어요');
    } else if (action === 'oc-links-save') {
      toast('학교 바로가기를 저장했어요');
    }
  }

  var CLICK_SEL = '[data-action],[data-tab],[data-class],[data-subject],[data-student],[data-rstudent],[data-mod-toggle],[data-mod-reset],[data-mod-step],[data-mod-seg],[data-vis],[data-qr-tab],[data-qr-subject],[data-ai-example],[data-bulk-seg],[data-test-seg],[data-test-filter],[data-tsheet],[data-oc-aud],[data-tt-cell],[data-tt-subj],[data-weekly-mode],[data-drive-file],[data-type-tile],[data-cr-seg]';

  document.addEventListener('click', function (e) {
    /* TV: 1탭 숨김 (버튼이 아닌 곳을 누르면 크롬 토글) */
    var tvEl = e.target.closest ? e.target.closest('.tv') : null;
    if (tvEl) {
      var tvBtn = e.target.closest('button');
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
    if (d.aiExample) { var inp = $('#aiInput'); if (inp) { inp.value = d.aiExample; inp.focus(); } return; }
    if (d.student) { openSheet(d.student); return; }
    if (d.rstudent) {
      if (isMobile()) openSheet(d.rstudent);
      else { state.students.selected = d.rstudent; render(); }
      return;
    }
    if (d.testSeg) { state.test.seg = d.testSeg; state.test.wrongOnly = false; render(); return; }
    if (d.testFilter) { state.test.statusFilter = d.testFilter; render(); return; }
    if (d.tsheet) { openResultSheet(d.tsheet); return; }
    if (d.ocAud) { state.ourClass.draft.audience = d.ocAud; render(); return; }
    if (d.ttCell) {
      var pp = d.ttCell.split('-');
      state.ourClass.ttPick = { d: Number(pp[0]), p: Number(pp[1]) };
      render(); return;
    }
    if (d.ttSubj !== undefined) {
      var pick = state.ourClass.ttPick;
      if (pick) {
        hubOf(state.classId).timetable.cells[pick.d][pick.p] = d.ttSubj;
        state.ourClass.ttPick = null;
        render();
        toast('시간표를 바꿨어요 · 저장을 눌러 주세요');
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

    if (d.action) {
      switch (d.action) {
        case 'ai-open': state.ui.aiOpen = true; render(); break;
        case 'ai-close': state.ui.aiOpen = false; render(); break;
        case 'ai-apply': runAi(); break;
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
        case 'logout': state.accountOpen = false; render(); toast('로그아웃했어요 (미리보기)'); break;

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
        case 'test-quick-create': openCreate('unit', { subject: M.lastUnit.subject, unitIdx: M.lastUnit.unitIdx, classId: state.classId }); break;
        case 'test-create-type': openCreate(d.type || 'unit', {}); break;
        case 'create-close': state.test.createOpen = false; render(); break;
        case 'create-min-dn': createMinStep(-1); break;
        case 'create-min-up': createMinStep(1); break;
        case 'create-toggle': if (state.test.createDraft) { state.test.createDraft[d.k] = !state.test.createDraft[d.k]; render(); } break;
        case 'create-save-draft': saveCreated(true); break;
        case 'create-assign': saveCreated(false); break;
        case 'test-open': state.test.view = 'detail'; state.test.assessmentId = d.aid; state.test.seg = 'student'; state.test.wrongOnly = false; state.test.explNo = null; window.scrollTo(0, 0); render(); break;
        case 'test-back': state.test.view = 'list'; state.test.assessmentId = null; state.test.resultStudent = null; state.test.wrongOnly = false; window.scrollTo(0, 0); render(); break;
        case 'test-wrong-only': state.test.wrongOnly = !state.test.wrongOnly; render(); break;
        case 'test-confirm-all': confirmAll(); break;
        case 'test-publish-all': publishAll(); break;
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
        case 'test-item-edit': toast('문항 수정은 Phase 2에서 열려요'); break;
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

        /* 교수·학습 도구 */
        case 'tool-seg': state.tools.seg = d.seg; state.tools.openCard = null; render(); break;
        case 'tool-preview': state.tools.openCard = (state.tools.openCard === d.tool) ? null : d.tool; render(); break;
        case 'timer-toggle': timerToggle(); break;
        case 'timer-reset': timerReset(); break;
        case 'timer-plus': timerPlus(); break;
        case 'timer-step': timerStep(Number(d.dir)); break;
        case 'timer-preset': timerPreset(Number(d.sec)); break;
        case 'timer-mute': state.tools.timer.sound = !state.tools.timer.sound; render(); break;
        case 'tv-open': state.tools.tvScene = state.tools.tvScene === 'explain' && state.tools.tvOpen ? 'explain' : 'timer'; state.tools.tvOpen = true; state.tools.tvChrome = true; render(); break;
        case 'tv-close': state.tools.tvOpen = false; render(); break;
        case 'tv-names': state.tools.tvNames = !state.tools.tvNames; render(); break;

        /* 우리 반 (독립 탭) */
        case 'go-ourclass': setTab('ourclass'); break;
        case 'oc-notice-new': case 'oc-notice-cancel': case 'oc-notice-save': case 'oc-notice-edit': case 'oc-notice-hide': case 'oc-important':
        case 'oc-tt-copy': case 'oc-tt-save': case 'oc-wl-copy': case 'oc-wl-save': case 'oc-drive-apply': case 'oc-cal-add': case 'oc-links-save':
          ourClassAct(d.action, el); render(); break;

        /* 보호자 · PIN */
        case 'guardian-open': state.guardianOpen = true; render(); break;
        case 'guardian-close': state.guardianOpen = false; render(); break;
        case 'g-add-link': case 'g-reissue': case 'g-revoke': case 'g-approve': case 'g-reject': case 'g-invite-slot':
          guardianAct(d.action, d.sid, d.gid); break;
        case 'pin-reset': pinReset(d.sid); break;

        /* 가정통신문 */
        case 'letter-open':
          state.letterClassId = state.classId;
          state.letterOpen = true; render(); break;
        case 'letter-close': state.letterOpen = false; render(); break;
        case 'letter-print': try { window.print(); } catch (er) {} break;
        case 'letter-drive': toast('Google Drive 저장은 HWPX 양식 연동 후 열려요'); break;
      }
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'aiInput' && e.key === 'Enter') { e.preventDefault(); runAi(); return; }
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
      render(); return;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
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
      if (hw.current.rows[Number(parts[0])]) hw.current.rows[Number(parts[0])][parts[1]] = t.value;
      return;
    }
  });

  /* ---------- AI 한마디 (v3 유지) ---------- */
  function runAi() {
    var input = $('#aiInput');
    var text = ((input && input.value) || '').trim();
    if (!text) { if (input) input.focus(); return; }
    var cm = text.match(/([3-6])\s*(?:학년|[-–])\s*([1-4])\s*반/);
    var cls = null;
    if (cm) {
      var nm = cm[1] + '학년 ' + cm[2] + '반';
      cls = M.classes.filter(function (c) { return c.name === nm; })[0] || null;
    }
    var subj = null;
    if (/국어/.test(text)) subj = 'kor';
    else if (/수학/.test(text)) subj = 'math';
    else if (/사회/.test(text)) subj = 'soc';
    else if (/과학/.test(text)) subj = 'sci';
    else if (/영어/.test(text)) subj = 'eng';
    if (!subj) subj = state.subject;
    var um = text.match(/(\d)\s*단원/);
    var pub = null;
    if (/아이스크림/.test(text)) pub = 'icream';
    else if (/천재/.test(text)) pub = 'chunjae';
    else if (/공통/.test(text)) pub = 'common';
    if (!cls) cls = CLASS_BY_ID[settingsClassId()] || M.classes[0];

    var cfg = configs[cls.id][subj];
    var units = unitsForClass(cls.id, subj, cfg.global.semester);
    var unitIdx = um ? Math.max(0, Math.min(units.length - 1, parseInt(um[1], 10) - 1)) : Math.min(cfg.global.unitIdx, units.length - 1);
    var publisher = pub || cfg.global.publisher;
    var prev = clone(cfg);
    var mods = defaultModules(subj, cls.grade);
    mods.angae = prev.modules.angae;
    M.modules.forEach(function (m) { mods[m.key].enabled = prev.modules[m.key].enabled; });
    cfg.global = { grade: cls.grade, semester: cfg.global.semester, unitIdx: unitIdx, publisher: publisher };
    cfg.modules = mods;

    state.classId = cls.id;
    state.settings.classId = cls.id;
    state.subject = subj;
    state.ui.qrSubject = subj;
    state.settings.draft = clone(cfg.global);
    state.settings.banners[cls.id + ':' + subj] = {
      text: cls.name + ' · ' + cls.grade + '학년 ' + cfg.global.semester + '학기 · ' + (unitIdx + 1) + '단원 ' + units[unitIdx] + ' · ' + pubName(publisher) + ' — 단원 정렬 완료 (별빛 항해록은 자체 설정)',
      prev: prev
    };
    state.settings.flashAll = Date.now();
    state.tab = 'settings';
    state.ui.aiOpen = false;
    state.sheet = null;
    window.scrollTo(0, 0);
    render();
    toast('AI 한마디 적용 · ' + cls.name + ' ' + (unitIdx + 1) + '단원');
    setTimeout(function () { $$('.mod-card').forEach(function (c) { c.classList.remove('flash'); }); }, 950);
  }

  /* =====================================================================
     시작
     ===================================================================== */
  buildConfigs();
  render();
  setInterval(timerTick, 250);

  /* 검증용 훅 (읽기 전용 스냅샷 + 데모 상태 전환) */
  window.__TOSS_TEACHER__ = {
    getState: function () {
      return clone({
        tab: state.tab, subject: state.subject, classId: state.classId, neisDemo: state.neisDemo,
        today: state.today, students: state.students, archive: state.archive, ui: state.ui,
        test: { view: state.test.view, assessmentId: state.test.assessmentId, seg: state.test.seg, statusFilter: state.test.statusFilter, wrongOnly: state.test.wrongOnly, resultStudent: state.test.resultStudent },
        tools: { seg: state.tools.seg, tvOpen: state.tools.tvOpen, tvChrome: state.tools.tvChrome, tvNames: state.tools.tvNames, timer: state.tools.timer },
        ourClass: { noticeForm: state.ourClass.noticeForm, editId: state.ourClass.editId, ttPick: state.ourClass.ttPick, weeklyMode: state.ourClass.weeklyMode, driveFile: state.ourClass.driveFile }
      });
    },
    getConfig: function (classId, subj) { return clone(configs[classId || settingsClassId()][subj || state.subject]); },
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
    getTimer: function () { var t = state.tools.timer; return { total: t.total, left: timerRemain(), running: t.running, done: t.done }; }
  };
})();
