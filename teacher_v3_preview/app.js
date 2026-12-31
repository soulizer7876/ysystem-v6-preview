/* =====================================================================
   Y 시스템 교사실 · 토스풍 독립 시안 — app.js
   탭 4개: 오늘 / 수업 설정 / 학생·피드백 / 학년도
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

  /* ---------- 아이콘 ---------- */
  var ICON_ATTR = 'class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    today: '<svg ' + ICON_ATTR + '><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3.2v3.6M16 3.2v3.6"/><path d="M8.6 14.6l2.2 2.2 4.6-4.6"/></svg>',
    settings: '<svg ' + ICON_ATTR + '><path d="M4 7.5h9.5M18.5 7.5H20M4 16.5h1.5M10.5 16.5H20"/><circle cx="16" cy="7.5" r="2.3"/><circle cx="8" cy="16.5" r="2.3"/></svg>',
    students: '<svg ' + ICON_ATTR + '><circle cx="9" cy="8.6" r="3.2"/><path d="M3.4 19.2c.7-3.1 2.8-4.8 5.6-4.8s4.9 1.7 5.6 4.8"/><circle cx="16.9" cy="9.6" r="2.4"/><path d="M15.9 14.7c2.3.1 3.9 1.4 4.5 3.7"/></svg>',
    year: '<svg ' + ICON_ATTR + '><ellipse cx="12" cy="6.6" rx="7.6" ry="3"/><path d="M4.4 6.6v4c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3v-4"/><path d="M4.4 11v4.4c0 1.7 3.4 3 7.6 3s7.6-1.3 7.6-3V11"/></svg>',
    sparkle: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M10.6 3.6l1.7 4.7 4.7 1.7-4.7 1.7-1.7 4.7-1.7-4.7-4.7-1.7 4.7-1.7z"/><path d="M18.4 13.6l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>',
    search: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.2 4.2"/></svg>',
    chevDown: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>',
    chevLeft: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg>',
    chevRight: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6.5L15 12l-5.5 5.5"/></svg>',
    close: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    check: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.8"/></svg>'
  };

  var TABS = [
    { id: 'today', label: '오늘', icon: 'today' },
    { id: 'settings', label: '수업 설정', icon: 'settings' },
    { id: 'students', label: '학생·피드백', icon: 'students' },
    { id: 'archive', label: '학년도', icon: 'year' }
  ];

  /* ---------- 상태 ---------- */
  var configs = {};
  var state = {
    tab: 'today',
    subject: 'math',
    classId: 'all',
    today: { q: '', filter: 'all', page: 1 },
    settings: { classId: 'c31', draft: null, banners: {}, devOpen: false, flashAll: 0 },
    students: { q: '', selected: null },
    sheet: null,
    drafts: {},
    ui: { classSheet: false, aiOpen: false, qrOpen: false, qrTab: 'student', qrSubject: 'math', resetOpen: false },
    archive: { year: M.year, step1: false, step2: false, step2At: null, typed: '' }
  };

  var PUB_DEFAULT = {
    c31: { kor: 'icream', math: 'icream', soc: 'chunjae', sci: 'chunjae', eng: 'common' },
    c42: { kor: 'chunjae', math: 'chunjae', soc: 'icream', sci: 'icream', eng: 'common' },
    c51: { kor: 'icream', math: 'icream', soc: 'common', sci: 'chunjae', eng: 'chunjae' },
    c63: { kor: 'common', math: 'chunjae', soc: 'icream', sci: 'icream', eng: 'chunjae' }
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
        /* 별빛 항해록은 과목·단원을 쓰지 않는다 — 학년 밴드·개방 방식만 */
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
          global: { grade: c.grade, semester: 1, unitIdx: 0, publisher: PUB_DEFAULT[c.id][sb.id] },
          modules: defaultModules(sb.id, c.grade)
        };
      });
    });
  }

  /* ---------- 파생 계산 ---------- */
  function classCount(id) { return M.students.filter(function (s) { return s.classId === id; }).length; }
  function scopeStudents() { return state.classId === 'all' ? M.students : M.students.filter(function (s) { return s.classId === state.classId; }); }
  function pubName(id) { return PUB_BY_ID[id] ? PUB_BY_ID[id].name : id; }
  function unitsOf(subj, grade) { return M.units[subj][String(grade)]; }
  function enabledKeys(cfg) { return M.modules.filter(function (m) { return cfg.modules[m.key].enabled; }).map(function (m) { return m.key; }); }
  function settingsClassId() { return state.classId !== 'all' ? state.classId : state.settings.classId; }

  function moduleEff(cfg, subj, key) {
    var g = cfg.global, m = cfg.modules[key];
    if (key === 'angae') {
      return { enabled: m.enabled, unitIdx: 0, unitName: '', publisher: '', grade: g.grade, semester: g.semester, self: true };
    }
    var units = unitsOf(subj, g.grade);
    var gIdx = Math.max(0, Math.min(g.unitIdx, units.length - 1));
    var uIdx = m.unitIdx == null ? gIdx : Math.max(0, Math.min(m.unitIdx, units.length - 1));
    return { enabled: m.enabled, unitIdx: uIdx, unitName: units[uIdx], publisher: g.publisher, grade: g.grade, semester: g.semester, self: false };
  }
  function moduleIsCustom(cfg, subj, key) {
    if (key === 'angae') return false; /* 과목·단원 비사용 — 자체 설정 카드 */
    var g = cfg.global, m = cfg.modules[key];
    var units = unitsOf(subj, g.grade);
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
  function filteredToday() {
    var list = scopeStudents();
    var subj = state.subject;
    var q = state.today.q.trim().toLowerCase();
    return list.filter(function (s) {
      if (q && !(s.name.toLowerCase().indexOf(q) >= 0 || String(s.num) === q)) return false;
      var f = state.today.filter;
      if (f === 'all') return true;
      var cfg = configs[s.classId][subj];
      var st = studentStat(s, subj, cfg);
      if (f === 'todo') return st.anyTodo;
      if (f === 'progress') return st.cat === 'progress';
      if (f === 'done') return st.cat === 'done';
      return true;
    });
  }
  function dateLabel() {
    try {
      return new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }).format(new Date());
    } catch (e) { return ''; }
  }
  function isMobile() { return window.matchMedia('(max-width: 900px)').matches; }

  /* =====================================================================
     CHROME (사이드바 · 상단바 · 하단 탭)
     ===================================================================== */
  function renderChrome() {
    var sb = '<div class="brand"><div class="brand-mark">Y</div><div class="brand-name">교사실</div></div><nav class="nav">';
    sb += TABS.map(function (t) {
      return '<button type="button" class="nav-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '"' + (state.tab === t.id ? ' aria-current="page"' : '') + '>' + ICONS[t.icon] + '<span>' + t.label + '</span></button>';
    }).join('');
    sb += '</nav>';
    $('#sidebar').innerHTML = '<div class="sidebar-in">' + sb + '</div>';

    $('#tabbar').innerHTML = TABS.map(function (t) {
      return '<button type="button" class="tab-item' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '">' + ICONS[t.icon] + '<span>' + t.label + '</span></button>';
    }).join('');

    var pills = '<div class="class-pills" aria-label="학급">';
    pills += '<button type="button" class="class-pill' + (state.classId === 'all' ? ' on' : '') + '" data-class="all">전체<span class="cnt">' + M.students.length + '명</span></button>';
    M.classes.forEach(function (c) {
      pills += '<button type="button" class="class-pill' + (state.classId === c.id ? ' on' : '') + '" data-class="' + c.id + '">' + c.name + '<span class="cnt">' + classCount(c.id) + '명</span></button>';
    });
    pills += '</div>';

    var curName = state.classId === 'all' ? '전체' : CLASS_BY_ID[state.classId].name;
    var curCnt = (state.classId === 'all' ? M.students.length : classCount(state.classId)) + '명';
    var classBtn = '<button type="button" class="class-btn" data-action="class-open"><b>' + curName + '</b><span>' + curCnt + '</span>' + ICONS.chevDown + '</button>';

    var t = M.teacher;
    $('#topbar').innerHTML = classBtn + pills +
      '<div class="top-actions">' +
      '<div class="account"><span class="avatar" aria-hidden="true">' + esc(t.name.charAt(0)) + '</span><span class="account-name">' + esc(t.name) + '</span><span class="role">' + esc(t.role) + '</span></div>' +
      '<button type="button" class="ai-btn" data-action="ai-open">' + ICONS.sparkle + '<span>AI 한마디</span></button>' +
      '</div>';
  }

  /* =====================================================================
     ① 오늘
     ===================================================================== */
  function subjectSegHTML() {
    return '<div class="subject-seg" role="tablist" aria-label="과목">' + M.subjects.map(function (sb) {
      var on = sb.id === state.subject;
      return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? 'on' : '') + '" data-subject="' + sb.id + '">' + sb.name + '</button>';
    }).join('') + '</div>';
  }
  function viewToday() {
    var list = scopeStudents();
    var st = statsFor(list, state.subject);
    var rate = st.total ? Math.round(st.done / st.total * 100) : 0;

    var statsHTML = '<div class="stats">' +
      '<div class="stat"><div class="stat-label">오늘 완료율</div><div class="stat-value tnum">' + rate + '<small>%</small></div><div class="stat-sub tnum">' + st.done + '명 / ' + st.total + '명</div><div class="stat-bar"><i style="width:' + rate + '%"></i></div></div>' +
      '<div class="stat"><div class="stat-label">진행 중</div><div class="stat-value tnum">' + st.progress + '<small>명</small></div></div>' +
      '<div class="stat danger"><div class="stat-label">확인 필요</div><div class="stat-value tnum">' + st.need + '<small>명</small></div></div>' +
      '</div>';

    var chips = [
      { id: 'all', label: '전체', n: st.total },
      { id: 'todo', label: '안 했음 있음', n: st.todoAny },
      { id: 'progress', label: '진행 중', n: st.progress },
      { id: 'done', label: '다 했음', n: st.done }
    ].map(function (c) {
      return '<button type="button" class="chip' + (state.today.filter === c.id ? ' on' : '') + '" data-filter="' + c.id + '">' + c.label + '<span class="cnt">' + c.n + '</span></button>';
    }).join('');

    return '<section class="page page-today">' +
      '<div class="page-head"><div class="ph-left"><h1>오늘</h1><span class="page-date">' + esc(dateLabel()) + '</span></div>' + subjectSegHTML() + '</div>' +
      statsHTML +
      '<div class="toolbar">' +
      '<div class="search">' + ICONS.search + '<input id="todaySearch" type="search" autocomplete="off" placeholder="학생 이름 검색" value="' + esc(state.today.q) + '"></div>' +
      '<div class="chips">' + chips + '</div>' +
      '</div>' +
      '<div id="todayBody">' + todayBodyHTML() + '</div>' +
      '</section>';
  }

  function todayBodyHTML() {
    var list = filteredToday();
    var totalPages = Math.max(1, Math.ceil(list.length / PAGE));
    if (state.today.page > totalPages) state.today.page = totalPages;
    var pageList = list.slice((state.today.page - 1) * PAGE, state.today.page * PAGE);
    if (!list.length) return '<div class="card empty">검색 결과가 없어요</div>';
    return matrixHTML(pageList) +
      '<div class="mlist">' + pageList.map(mcardHTML).join('') + '</div>' +
      pagerHTML(totalPages, state.today.page);
  }

  function rowHTML(s) {
    var cfg = configs[s.classId][state.subject];
    var st = studentStat(s, state.subject, cfg);
    var cells = M.modules.map(function (m) {
      if (!cfg.modules[m.key].enabled) return '<td><span class="st off">—</span></td>';
      var c = s.subjects[state.subject][m.key];
      var label = c.state === 'done' ? '했음' : c.state === 'progress' ? '진행 중' : '안 했음';
      var cls = c.state === 'done' ? 'done' : c.state === 'progress' ? 'prog' : 'todo';
      return '<td><span class="st ' + cls + '"><i></i>' + label + '</span></td>';
    }).join('');
    var ctag = state.classId === 'all' ? '<span class="ctag">' + esc(s.className.replace('반', '')) + '</span>' : '';
    var flag = st.cat === 'need' ? '<span class="flag">확인</span>' : '';
    return '<tr class="srow" data-student="' + s.id + '">' +
      '<td class="c-name"><div class="nm-wrap"><span class="snum">' + s.num + '</span><span class="sname">' + esc(s.name) + '</span>' + ctag + flag + '</div></td>' +
      '<td class="c-load tnum">' + esc(loadText(cfg)) + '</td>' +
      cells +
      '<td class="c-chev">' + ICONS.chevRight + '</td></tr>';
  }
  function matrixHTML(pageList) {
    var head = '<thead><tr><th class="c-name">학생</th><th class="c-load">오늘 할 양</th>' +
      M.modules.map(function (m) { return '<th>' + esc(m.name) + '</th>'; }).join('') +
      '<th class="c-chev"></th></tr></thead>';
    return '<div class="card table-card"><table class="matrix">' + head + '<tbody>' + pageList.map(rowHTML).join('') + '</tbody></table></div>';
  }
  function mcardHTML(s) {
    var cfg = configs[s.classId][state.subject];
    var st = studentStat(s, state.subject, cfg);
    var dots = M.modules.map(function (m) {
      var en = cfg.modules[m.key].enabled;
      var c = en ? s.subjects[state.subject][m.key] : { state: 'off' };
      var cls = c.state === 'done' ? 'done' : c.state === 'progress' ? 'prog' : c.state === 'off' ? 'off' : 'todo';
      return '<div class="mdot ' + cls + '"><i></i><span>' + esc(m.name) + '</span></div>';
    }).join('');
    var ctag = state.classId === 'all' ? '<span class="ctag">' + esc(s.className.replace('반', '')) + '</span>' : '';
    var flag = st.cat === 'need' ? '<span class="flag">확인</span>' : '';
    return '<article class="mcard" data-student="' + s.id + '" role="button" tabindex="0">' +
      '<div class="mc-top"><div class="mc-name"><span class="snum">' + s.num + '</span><span class="nm">' + esc(s.name) + '</span>' + ctag + flag + '</div>' +
      '<div class="mc-prog tnum">오늘 <b>' + st.doneCount + '</b>/' + st.totalEnabled + '</div></div>' +
      '<div class="mc-dots">' + dots + '</div></article>';
  }
  function pagerHTML(totalPages, page) {
    var nums = '';
    for (var i = 1; i <= totalPages; i++) nums += '<button type="button" class="pg' + (i === page ? ' on' : '') + '" data-page="' + i + '">' + i + '</button>';
    return '<div class="pager">' +
      '<button type="button" class="pg nav" data-page-dir="-1" aria-label="이전 페이지"' + (page <= 1 ? ' disabled' : '') + '>' + ICONS.chevLeft + '</button>' +
      nums +
      '<button type="button" class="pg nav" data-page-dir="1" aria-label="다음 페이지"' + (page >= totalPages ? ' disabled' : '') + '>' + ICONS.chevRight + '</button>' +
      '</div>';
  }
  function renderTodayBody() {
    var el = $('#todayBody');
    if (el) el.innerHTML = todayBodyHTML();
  }

  /* =====================================================================
     ② 수업 설정
     ===================================================================== */
  function ensureSettingsDraft() {
    if (state.classId !== 'all') state.settings.classId = state.classId;
    if (!CLASS_BY_ID[state.settings.classId]) state.settings.classId = M.classes[0].id;
    if (!state.settings.draft) {
      state.settings.draft = clone(configs[state.settings.classId][state.subject].global);
    }
    var d = state.settings.draft;
    var units = M.units[state.subject][String(d.grade)];
    if (!units) { d.grade = CLASS_BY_ID[state.settings.classId].grade; units = M.units[state.subject][String(d.grade)]; }
    if (d.unitIdx == null || d.unitIdx < 0 || d.unitIdx >= units.length) d.unitIdx = 0;
    if (!PUB_BY_ID[d.publisher]) d.publisher = M.publishers[0].id;
    if (!(d.semester === 1 || d.semester === 2)) d.semester = 1;
    return d;
  }
  function field(label, cls, inner) {
    return '<div class="field ' + cls + '"><span>' + label + '</span>' + inner + '</div>';
  }
  function selWrap(selHTML) { return '<div class="sel-wrap">' + selHTML + '</div>'; }

  function viewSettings() {
    var d = ensureSettingsDraft();
    var clsId = settingsClassId();
    var cls = CLASS_BY_ID[clsId];
    var subj = state.subject;
    var units = unitsOf(subj, d.grade);
    var cfg = configs[clsId][subj];
    var showKlass = state.classId === 'all';

    var klassField = showKlass ? field('학급', 'c3', selWrap('<select class="sel" data-bulk="klass" aria-label="학급">' + M.classes.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === clsId ? ' selected' : '') + '>' + c.name + '</option>';
    }).join('') + '</select>')) : '';
    var subjectField = field('과목', showKlass ? 'c3' : 'c4', selWrap('<select class="sel" data-bulk="subject" aria-label="과목">' + M.subjects.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === subj ? ' selected' : '') + '>' + s.name + '</option>';
    }).join('') + '</select>'));
    var gradeField = field('학년', showKlass ? 'c3' : 'c4', selWrap('<select class="sel" data-bulk="grade" aria-label="학년">' + [3, 4, 5, 6].map(function (g) {
      return '<option value="' + g + '"' + (g === Number(d.grade) ? ' selected' : '') + '>' + g + '학년</option>';
    }).join('') + '</select>'));
    var semField = field('학기', (showKlass ? 'c3' : 'c4') + ' sem-field', '<div class="seg">' + [1, 2].map(function (v) {
      return '<button type="button" class="' + (Number(d.semester) === v ? 'on' : '') + '" data-bulk-seg="semester" data-val="' + v + '">' + v + '학기</button>';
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
      else if (moduleIsCustom(cfg, subj, m.key)) cust++;
      else inh++;
    });
    var countText = '일괄 ' + inh + ' · 개별 ' + cust + (selfN ? ' · 자체 ' + selfN : '') + (off ? ' · 꺼짐 ' + off : '');

    var flashAll = state.settings.flashAll && (Date.now() - state.settings.flashAll < 950);
    var cards = M.modules.map(function (m) { return modCardHTML(clsId, subj, m.key, flashAll); }).join('');

    var devHTML = '<div class="dev"><button type="button" class="dev-toggle" data-action="toggle-dev">개발자 · DB 저장 JSON</button>' +
      (state.settings.devOpen ? '<pre class="dev-pre">' + esc(JSON.stringify(contractJSON(clsId, subj), null, 2)) + '</pre>' : '') + '</div>';

    return '<section class="page page-settings">' +
      '<div class="page-head"><div class="ph-left"><h1>수업 설정</h1></div></div>' +
      '<div class="card bulk-card">' +
      '<h2 class="sec-title">일괄 정렬</h2>' +
      '<div class="bulk-grid' + (showKlass ? ' has-klass' : '') + '">' + klassField + subjectField + gradeField + semField + unitField + pubField + '</div>' +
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
    var eff = moduleEff(cfg, subj, key);
    var custom = moduleIsCustom(cfg, subj, key);
    var units = unitsOf(subj, cfg.global.grade);
    var isAngae = key === 'angae';

    var badge;
    if (!c.enabled) badge = '<span class="badge off">꺼짐</span>';
    else if (isAngae) badge = '<span class="badge self">자체 설정</span>';
    else if (custom) badge = '<span class="badge custom">개별 수정됨</span>';
    else badge = '<span class="badge inherit">일괄 정렬</span>';

    var sum, reset = '', ctrl;
    if (isAngae) {
      /* 별빛 항해록 — 과목·단원 비사용. 학년 밴드·개방 방식만 */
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
    var units = unitsOf(subj, g.grade);
    var mods = {};
    M.modules.forEach(function (m) {
      var c = cfg.modules[m.key];
      if (m.key === 'angae') {
        /* 별빛 항해록(angae) — 과목·단원 필드 비사용. 학년 밴드·개방 방식만 */
        mods.angae = {
          enabled: c.enabled,
          gradeBand: c.gradeBand,
          openMode: c.openMode,
          constellationMax: c.constellationMax,
          startDate: c.startDate,
          dailyEntries: c.dailyEntries
        };
        return;
      }
      var eff = moduleEff(cfg, subj, m.key);
      var custom = moduleIsCustom(cfg, subj, m.key);
      var o = { enabled: c.enabled, mode: custom ? 'custom' : 'inherit', unit_index: c.unitIdx == null ? null : c.unitIdx, unit: eff.unitName };
      if (m.ctl === 'stepper' || m.ctl === 'seg') o[m.ctlKey] = c[m.ctlKey];
      if (m.key === 'arcade') o.games = M.arcadeGames.map(function (g2) { return g2.id; });
      mods[JSON_KEY[m.key]] = o;
    });
    return {
      contract: 'ysystem.teacher.classConfig/v1',
      table: 'teacher_class_config',
      schema: '0075+',
      class_id: cls.id,
      class_name: cls.name,
      subject: subj,
      subject_enum: ['kor', 'math', 'soc', 'sci', 'eng'],
      publisher_enum: ['icream', 'chunjae', 'common'],
      updated_at: new Date().toISOString(),
      global: { grade: g.grade, semester: g.semester, unit_index: g.unitIdx, unit: units[g.unitIdx], publisher: g.publisher },
      modules: mods
    };
  }

  function applyBulk() {
    var clsId = settingsClassId(), subj = state.subject;
    var d = ensureSettingsDraft();
    var cfg = configs[clsId][subj];
    var units = unitsOf(subj, d.grade);
    var unitIdx = Math.max(0, Math.min(units.length - 1, Number(d.unitIdx)));
    var prev = clone(cfg);
    var mods = defaultModules(subj, Number(d.grade));
    mods.angae = prev.modules.angae; /* 별빛 항해록은 과목·단원 비사용 — 그대로 유지 */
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
    var v = Math.max(min, Math.min(max, (Number(c[f]) || 0) + Number(dir) * step));
    c[f] = v;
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
  function setDifficulty(key, val) {
    var cfg = configs[settingsClassId()][state.subject];
    cfg.modules[key].difficulty = val;
    render();
  }

  /* =====================================================================
     ③ 학생·피드백
     ===================================================================== */
  function draftFor(sid) {
    if (!state.drafts[sid]) state.drafts[sid] = { vis: 'student', text: '' };
    return state.drafts[sid];
  }
  function studentUrl(s) { return 'https://ysystem-eight.vercel.app/?join=' + s.id + '&t=' + s.qrToken; }
  function arcadeUrl(gameId, grade, subj) { return 'https://ysystem-eight.vercel.app/games/' + gameId + '/?grade=' + grade + '&subject=' + subj; }

  function ensureSelection() {
    var list = scopeStudents();
    var ok = state.students.selected && STUD_BY_ID[state.students.selected] && list.some(function (s) { return s.id === state.students.selected; });
    if (!ok) state.students.selected = list.length ? list[0].id : null;
  }
  function viewStudents() {
    ensureSelection();
    var sel = STUD_BY_ID[state.students.selected];
    return '<section class="page page-students">' +
      '<div class="page-head"><div class="ph-left"><h1>학생·피드백</h1></div>' +
      '<div class="ph-acts"><button type="button" class="btn soft sm" data-action="qr-open" data-mode="student">학생 QR</button><button type="button" class="btn soft sm" data-action="qr-open" data-mode="arcade">아케이드 QR</button></div></div>' +
      '<div class="stu-layout">' +
      rosterHTML() +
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
  function detailHTML(s) {
    var url = studentUrl(s);
    return '<div class="card qr-card">' +
      '<div class="det-head"><div><div class="det-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="det-name">' + esc(s.name) + '</h2></div>' +
      '<span class="qstate ' + (s.qrIssued ? 'ok' : 'no') + '">' + (s.qrIssued ? '발급됨' : '미발급') + '</span></div>' +
      '<div class="qr-row"><div class="qr-box" data-qr data-qr-url="' + esc(url) + '"></div>' +
      '<div class="qr-info"><div class="qr-link">' + esc(url.replace(/^https?:\/\//, '')) + '</div>' +
      '<div class="qr-acts"><button type="button" class="btn soft" data-action="qr-issue" data-sid="' + s.id + '">' + (s.qrIssued ? '재발급' : '발급') + '</button>' +
      '<button type="button" class="btn soft" data-action="qr-open" data-mode="student">인쇄 미리보기</button></div></div></div>' +
      '</div>' +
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
    if (!s.qrIssued) {
      s.qrIssued = true;
      toast('QR을 발급했어요');
    } else {
      var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
      for (var i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
      s.qrToken = out;
      toast('QR을 재발급했어요');
    }
    render();
  }

  /* =====================================================================
     ④ 학년도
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
      stepper +
      '<div class="asteps">' + step1 + step2 + step3 + '</div>' +
      '</div></section>';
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
    } catch (e) { /* 저장 실패해도 데모 진행 */ }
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
     오버레이 (상세 시트 · 학급 메뉴 · AI 한마디 · QR · 리셋 확인)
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
        : moduleEff(cfg, state.subject, m.key).unitName;
      if (!en) {
        return '<div class="sh-row off"><div class="sh-left"><i class="dot off"></i><div class="sh-names"><b>' + esc(m.name) + '</b><span>' + esc(subText) + '</span></div></div><div class="sh-right"><span class="stlab off">꺼짐</span></div></div>';
      }
      var info = cellInfo(s, state.subject, m.key, cfg);
      var stCls = info.state === 'done' ? 'done' : info.state === 'progress' ? 'prog' : 'todo';
      var stLab = info.state === 'done' ? '했음' : info.state === 'progress' ? '진행 중' : '안 했음';
      return '<div class="sh-row"><div class="sh-left"><i class="dot ' + stCls + '"></i><div class="sh-names"><b>' + esc(m.name) + '</b><span>' + esc(subText) + '</span></div></div>' +
        '<div class="sh-right"><span class="frac tnum">' + info.done + '/' + info.total + '</span><span class="stlab ' + stCls + '">' + stLab + '</span></div></div>';
    }).join('');
    return '<div class="sheet" data-overlay="sheet">' +
      '<div class="backdrop" data-action="close-sheet"></div>' +
      '<aside class="sheet-panel" role="dialog" aria-modal="true" aria-label="' + esc(s.name) + ' 상세">' +
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-top"><div><div class="sheet-sub">' + esc(s.className) + ' · ' + s.num + '번 · ' + SUBJ_BY_ID[state.subject].name + '</div><h2 class="sheet-name">' + esc(s.name) + '</h2></div>' +
      '<button type="button" class="icon-btn" data-action="close-sheet" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<div class="sh-list">' + rows + '</div>' +
      '<div class="sheet-fb"><h3 class="card-h">피드백</h3>' + fbListHTML(s) + composerHTML(s) + '</div>' +
      '</aside></div>';
  }

  function classSheetHTML() {
    function item(id, name, cnt) {
      var on = state.classId === id;
      return '<button type="button" class="menu-item' + (on ? ' on' : '') + '" data-class="' + id + '"><span>' + name + '</span><span class="menu-cnt tnum">' + cnt + '명</span><span class="menu-chk">' + (on ? ICONS.check : '') + '</span></button>';
    }
    return '<div class="overlay align-end" data-overlay="class">' +
      '<div class="backdrop" data-action="class-close"></div>' +
      '<div class="menu-sheet" role="dialog" aria-modal="true" aria-label="학급 선택"><div class="sheet-handle"></div><div class="menu-title">학급</div>' +
      item('all', '전체', M.students.length) +
      M.classes.map(function (c) { return item(c.id, c.name, classCount(c.id)); }).join('') +
      '</div></div>';
  }

  function aiModalHTML() {
    var ex = ['3-1반 1단원으로 맞춰줘', '4-2반 국어 2단원으로', '5-1반 천재 3단원'];
    return '<div class="overlay" data-overlay="ai"><div class="modal ai-modal" role="dialog" aria-modal="true" aria-label="AI 한마디">' +
      '<div class="modal-head"><h2 class="modal-title">' + ICONS.sparkle + '<span>AI 한마디</span></h2><button type="button" class="icon-btn" data-action="ai-close" aria-label="닫기">' + ICONS.close + '</button></div>' +
      '<input id="aiInput" type="text" autocomplete="off" placeholder="3-1반 1단원으로 맞춰줘">' +
      '<div class="examples">' + ex.map(function (t) { return '<button type="button" class="ex" data-ai-example="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="btn primary" data-action="ai-apply">적용</button>' +
      '</div></div>';
  }

  function qrModalHTML() {
    var ui = state.ui;
    var tab = ui.qrTab;
    var sel = STUD_BY_ID[state.students.selected];
    var targetClsId = state.classId !== 'all' ? state.classId : ((sel && sel.classId) || state.settings.classId || M.classes[0].id);
    if (tab === 'arcade' && state.classId !== 'all') targetClsId = state.classId;
    var cls = CLASS_BY_ID[targetClsId] || M.classes[0];
    var body;
    if (tab === 'student') {
      var list = M.students.filter(function (s) { return s.classId === cls.id; });
      body = '<div class="qr-context">' + cls.name + ' · ' + list.length + '명</div>' +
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

  var prevOverlays = {};
  function instantize(html, key, prev) {
    if (!html || !prev[key]) return html;
    return html.replace(/class="([^"]*)"/, function (m, c) { return 'class="' + c + ' instant"'; });
  }
  function renderOverlays() {
    var cur = { sheet: !!state.sheet, 'class': state.ui.classSheet, ai: state.ui.aiOpen, qr: state.ui.qrOpen, reset: state.ui.resetOpen };
    var html = '';
    if (cur.sheet) html += instantize(sheetHTML(), 'sheet', prevOverlays);
    if (cur['class']) html += instantize(classSheetHTML(), 'class', prevOverlays);
    if (cur.ai) html += instantize(aiModalHTML(), 'ai', prevOverlays);
    if (cur.qr) html += instantize(qrModalHTML(), 'qr', prevOverlays);
    if (cur.reset) html += instantize(resetModalHTML(), 'reset', prevOverlays);
    prevOverlays = cur;
    $('#overlays').innerHTML = html;
    var locked = !!(state.sheet || state.ui.classSheet || state.ui.aiOpen || state.ui.qrOpen || state.ui.resetOpen);
    document.body.classList.toggle('no-scroll', locked);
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
        for (var c = 0; c < n; c++) {
          if (qr.isDark(r, c)) d += 'M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z';
        }
      }
      var size = n + pad * 2;
      svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="' + size + '" height="' + size + '" fill="#fff"/><path d="' + d + '" fill="#191F28"/></svg>';
    } catch (e) {
      svg = '<div class="qr-fail"></div>';
    }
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
    t.textContent = msg;
    t.hidden = false;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2200);
  }

  /* =====================================================================
     전체 렌더
     ===================================================================== */
  function render() {
    renderChrome();
    var v = $('#view');
    if (state.tab === 'today') v.innerHTML = viewToday();
    else if (state.tab === 'settings') v.innerHTML = viewSettings();
    else if (state.tab === 'students') v.innerHTML = viewStudents();
    else v.innerHTML = viewArchive();
    renderOverlays();
    paintQRs();
    if (state.ui.aiOpen) {
      var ai = $('#aiInput');
      if (ai) { try { ai.focus({ preventScroll: true }); } catch (e) { ai.focus(); } }
    }
  }

  /* =====================================================================
     상태 변경
     ===================================================================== */
  function syncSettingsScope() {
    if (state.classId !== 'all') {
      if (state.settings.classId !== state.classId) { state.settings.classId = state.classId; state.settings.draft = null; }
    } else if (!CLASS_BY_ID[state.settings.classId]) {
      state.settings.classId = M.classes[0].id; state.settings.draft = null;
    }
  }
  function setTab(tab) {
    if (!TABS.some(function (t) { return t.id === tab; })) return;
    state.tab = tab;
    state.sheet = null;
    state.ui.classSheet = false;
    if (tab === 'settings') syncSettingsScope();
    if (tab === 'students') ensureSelection();
    window.scrollTo(0, 0);
    render();
  }
  function setClass(id) {
    if (id !== 'all' && !CLASS_BY_ID[id]) id = 'all';
    state.classId = id;
    state.today.page = 1;
    state.sheet = null;
    state.students.selected = null;
    state.ui.classSheet = false;
    state.settings.draft = null;
    if (id !== 'all') state.settings.classId = id;
    window.scrollTo(0, 0);
    render();
  }
  function setSubject(id) {
    if (!SUBJ_BY_ID[id] || state.subject === id) return;
    state.subject = id;
    state.settings.draft = null;
    state.today.page = 1;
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

  function runAi() {
    var input = $('#aiInput');
    var text = ((input && input.value) || '').trim();
    if (!text) { if (input) input.focus(); return; }
    var cm = text.match(/([3-6])\s*[-–]\s*([1-4])\s*반/);
    var cls = null;
    if (cm) {
      var nm = cm[1] + '-' + cm[2] + '반';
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
    var units = unitsOf(subj, cls.grade);
    var unitIdx = um ? Math.max(0, Math.min(units.length - 1, parseInt(um[1], 10) - 1)) : Math.min(cfg.global.unitIdx, units.length - 1);
    var publisher = pub || cfg.global.publisher;
    var prev = clone(cfg);
    var mods = defaultModules(subj, cls.grade);
    mods.angae = prev.modules.angae; /* 별빛 항해록은 과목·단원 비사용 — 그대로 유지 */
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
     이벤트
     ===================================================================== */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-tab],[data-class],[data-subject],[data-filter],[data-page],[data-page-dir],[data-student],[data-rstudent],[data-action],[data-mod-toggle],[data-mod-reset],[data-mod-step],[data-mod-seg],[data-mod-diff],[data-vis],[data-qr-tab],[data-qr-subject],[data-ai-example],[data-bulk-seg]');
    if (!el) return;
    var d = el.dataset;

    if (d.tab) { setTab(d.tab); return; }
    if (d.class) { setClass(d.class); return; }
    if (d.subject) { setSubject(d.subject); return; }
    if (d.filter) { state.today.filter = d.filter; state.today.page = 1; render(); return; }
    if (d.page) { state.today.page = Number(d.page); renderTodayBody(); scrollToTodayBody(); return; }
    if (d.pageDir) {
      var cur = state.today.page + Number(d.pageDir);
      if (cur < 1) cur = 1;
      state.today.page = cur;
      renderTodayBody();
      scrollToTodayBody();
      return;
    }
    if (d.modToggle) { toggleModule(d.modToggle); return; }
    if (d.modReset) { resetModule(d.modReset); return; }
    if (d.modStep) { stepModule(d.modStep, Number(d.dir), d.field); return; }
    if (d.modSeg) { setModSeg(d.modSeg, d.field, d.val); return; }
    if (d.modDiff) { setDifficulty(d.modDiff, d.val); return; }
    if (d.vis) { var vsid = d.sid; if (vsid) { draftFor(vsid).vis = d.vis; render(); } return; }
    if (d.bulkSeg) {
      var dr = ensureSettingsDraft();
      if (d.bulkSeg === 'semester') dr.semester = Number(d.val);
      if (d.bulkSeg === 'publisher') dr.publisher = d.val;
      render();
      return;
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
      }
      return;
    }
  });

  function scrollToTodayBody() {
    var el = $('#todayBody');
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.pageYOffset - 78;
    if (window.pageYOffset > y) window.scrollTo(0, Math.max(0, y));
  }

  document.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'aiInput' && e.key === 'Enter') { e.preventDefault(); runAi(); return; }
    if (e.key === 'Escape') {
      if (state.ui.aiOpen || state.ui.qrOpen || state.ui.resetOpen || state.ui.classSheet || state.sheet) {
        state.ui.aiOpen = false; state.ui.qrOpen = false; state.ui.resetOpen = false; state.ui.classSheet = false; state.sheet = null;
        render();
      }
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
      if (k === 'subject') { state.subject = el.value; state.settings.draft = null; state.today.page = 1; state.ui.qrSubject = el.value; render(); return; }
      if (k === 'grade') { d.grade = Number(el.value); d.unitIdx = 0; render(); return; }
      if (k === 'unitIdx') { d.unitIdx = Number(el.value); render(); return; }
    }
    if (el.matches('[data-mod-unit]')) {
      var key = el.getAttribute('data-mod-unit');
      var cfg = configs[settingsClassId()][state.subject];
      var v = Number(el.value);
      cfg.modules[key].unitIdx = (v === cfg.global.unitIdx) ? null : v;
      render();
      return;
    }
    if (el.matches('[data-mod-date]')) {
      var akey = el.getAttribute('data-mod-date');
      var afield = el.getAttribute('data-field');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { render(); return; }
      configs[settingsClassId()][state.subject].modules[akey][afield] = el.value;
      render();
      return;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'todaySearch') {
      state.today.q = t.value; state.today.page = 1; renderTodayBody(); return;
    }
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
  });

  /* =====================================================================
     시작
     ===================================================================== */
  buildConfigs();
  render();

  /* 검증용 훅 (읽기 전용 스냅샷) */
  window.__TOSS_TEACHER__ = {
    getState: function () { return clone({ tab: state.tab, subject: state.subject, classId: state.classId, today: state.today, students: state.students, archive: state.archive, ui: state.ui }); },
    getConfig: function (classId, subj) { return clone(configs[classId || settingsClassId()][subj || state.subject]); },
    getStudent: function (id) { return clone(STUD_BY_ID[id]); }
  };
})();
