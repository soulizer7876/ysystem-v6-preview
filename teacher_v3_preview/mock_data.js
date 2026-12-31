/* =====================================================================
   Y 시스템 교사실 · 토스풍 독립 시안 — 목 데이터
   · 외부 의존 없음, 시드 고정(재현 가능)
   · 84명 / 4개 학급 / 5과목(kor·math·soc·sci·eng) / 출판사 3종
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 5과목 (국 · 수 · 사 · 과 · 영) ---------- */
  var SUBJECTS = [
    { id: 'kor',  name: '국어', short: '국' },
    { id: 'math', name: '수학', short: '수' },
    { id: 'soc',  name: '사회', short: '사' },
    { id: 'sci',  name: '과학', short: '과' },
    { id: 'eng',  name: '영어', short: '영' }
  ];

  /* ---------- 과목×학년 단원 ---------- */
  var UNITS = {
    kor: {
      '3': ['감동을 나타내요', '칭찬하는 말을 주고받아요', '내 마음을 편지에 담아요', '실감 나게 읽어요', '글에 담긴 생각을 찾아요', '일이 일어난 차례를 살펴요'],
      '4': ['생각을 키우는 독서', '재미있는 말놀이', '내 생각은 이래요', '사실과 의견을 구분해요', '마음을 움직이는 말', '알아보고 전해요'],
      '5': ['마음으로 감상해요', '대화로 생각을 넓혀요', '글에서 근거를 찾아요', '적절한 매체를 활용해요', '생각을 펼치는 글을 써요', '말의 신호를 살펴요'],
      '6': ['생각을 나누는 대화', '내 경험을 글로 옮겨요', '문학으로 세상을 보고 마음을 나누어요', '글을 읽고 마음으로 그려요', '우리말을 바르게 사용해요', '매체 자료를 읽는 눈']
    },
    math: {
      '3': ['덧셈과 뺄셈', '평면도형', '나눗셈', '곱셈', '길이와 시간', '분수와 소수'],
      '4': ['큰 수', '각도', '곱셈과 나눗셈', '평면도형의 이동', '막대그래프', '규칙 찾기'],
      '5': ['자연수의 혼합계산', '약분과 통분', '분수의 덧셈과 뺄셈', '다각형의 둘레와 넓이', '분수의 곱셈', '평균과 가능성'],
      '6': ['분수의 나눗셈', '각기둥과 각뿔', '소수의 나눗셈', '비와 비율', '원의 넓이', '원기둥의 겉넓이와 부피']
    },
    soc: {
      '3': ['우리 고장의 모습', '우리 고장의 자연과 생활', '교통과 통신 수단의 변화', '우리 고장의 옛이야기'],
      '4': ['촌락과 도시의 생활 모습', '교류와 이동의 발달', '경제 활동과 선택', '사람들이 만든 사회 제도'],
      '5': ['국토와 우리 생활', '인권 존중과 정의로운 사회', '법이 필요한 까닭', '옛사람들의 삶과 문화', '나라의 등장과 발전', '독창적 문화를 발전시킨 조선', '민족 문화를 지켜 나간 조선'],
      '6': ['민주 국가의 발전', '우리나라의 경제 발전', '동아시아의 역사', '세계 여러 나라의 자연과 문화']
    },
    sci: {
      '3': ['동물의 생활', '지표의 변화', '물질의 상태', '소리의 성질'],
      '4': ['식물의 생활', '물의 상태 변화', '그림자와 거울', '화산과 지진'],
      '5': ['온도와 열', '태양계와 별', '용해와 용액', '다양한 생물과 우리 생활', '생물과 환경', '날씨와 우리 생활', '물체의 운동', '산과 염기'],
      '6': ['전기와 자기', '여러 가지 기체', '렌즈의 이용', '계절의 변화', '빛과 렌즈', '연소와 소화']
    },
    eng: {
      '3': ['Unit 1 · Hello', 'Unit 2 · My family', 'Unit 3 · Colors', 'Unit 4 · Numbers'],
      '4': ['Unit 1 · My day', 'Unit 2 · Time', 'Unit 3 · Weather', 'Unit 4 · At the store'],
      '5': ['Unit 1 · Who is this?', 'Unit 2 · My routine', 'Unit 3 · Weekend plans', 'Unit 4 · At the market', 'Unit 5 · Weather and clothes', 'Unit 6 · Memories'],
      '6': ['Unit 1 · Past events', 'Unit 2 · Future plans', 'Unit 3 · Directions', 'Unit 4 · Health']
    }
  };

  /* ---------- 출판사 딱 3종 ---------- */
  var PUBLISHERS = [
    { id: 'icream', name: '아이스크림' },
    { id: 'chunjae',  name: '천재' },
    { id: 'common',   name: '공통' }
  ];

  /* ---------- 콘텐츠 5종 ---------- */
  var MODULES = [
    { key: 'map',    name: '배움 지도',   ctl: 'stepper', ctlKey: 'daily',      ctlLabel: '하루 문항', min: 4, max: 40, step: 2 },
    { key: 'lt',     name: '꼬마 선생님', ctl: 'seg',     ctlKey: 'difficulty', ctlLabel: '난이도',
      options: [{ id: 'easy', name: '쉬움' }, { id: 'normal', name: '보통' }, { id: 'hard', name: '도전' }] },
    { key: 'tower',  name: '무한의 탑',   ctl: 'stepper', ctlKey: 'floors',     ctlLabel: '하루 층수', min: 1, max: 10, step: 1 },
    { key: 'angae',  name: '별빛 항해록', ctl: 'angae' },
    { key: 'arcade', name: 'Y 아케이드',  ctl: 'games' }
  ];

  /* ---------- Y 아케이드 5종 ---------- */
  var ARCADE_GAMES = [
    { id: 'survivor', no: '01', name: '별빛 서바이벌' },
    { id: 'slime',    no: '02', name: '슬라임 진화 머지' },
    { id: 'fishing',  no: '03', name: '보물 낚시왕' },
    { id: 'crypto',   no: '04', name: '암호를 지켜라!' },
    { id: 'castle',   no: '05', name: '뚝딱 성 공성전' }
  ];

  /* ---------- 모듈별 기본값 (과목별 · 단원 비사용 콘텐츠 제외) ---------- */
  function moduleDefault(subject, key) {
    switch (key) {
      case 'map':    return { daily: (subject === 'eng') ? 8 : (subject === 'kor' || subject === 'soc') ? 10 : 12 };
      case 'lt':     return { difficulty: 'normal' };
      case 'tower':  return { floors: 3 };
      default:       return {};
    }
  }
  /* 별빛 항해록(angae) — 과목·단원 필드 비사용. 학년 밴드·개방 방식만 운용 */
  function angaeDefault(grade) {
    return { gradeBand: Number(grade) <= 4 ? '3-4' : '5-6', openMode: 'manual', constellationMax: 8, startDate: '2027-03-02', dailyEntries: 3 };
  }
  var ANGAE_OPEN = [
    { id: 'manual', name: '수동 지정' },
    { id: 'monthly_constellation', name: '월 1성좌' },
    { id: 'weekly_theme', name: '주 1테마' }
  ];
  var ANGAE_BANDS = [
    { id: '3-4', name: '3~4' },
    { id: '5-6', name: '5~6' }
  ];

  /* ---------- 학급 4개 · 이름 84명 ---------- */
  var CLASS_DEFS = [
    { id: 'c31', name: '3-1반', grade: 3, names: ['김민수','이서연','박서준','최하은','정우진','강지아','조도윤','윤예린','장시우','임수아','한지호','오채원','서준서','신유나','권건우','황다은','안현우','송소율','류지훈','홍하린','전은찬','고나윤'] },
    { id: 'c42', name: '4-2반', grade: 4, names: ['문태윤','손윤서','배재민','백지우','허성민','유아린','남동현','심세아','노민재','하가은','곽승현','성유진','차정훈','주예서','우한결','구로아','민시윤','유하율','표도현','연시연','위주원'] },
    { id: 'c51', name: '5-1반', grade: 5, names: ['진나은','탁예준','도지민','감가윤','남궁태민','제갈서아','선우준혁','설하은','방윤호','공예은','현승우','원채린','변지환','엄다인','여준영','추소민','간세진','석지안','피현서','두민서'] },
    { id: 'c63', name: '6-3반', grade: 6, names: ['기도경','라윤아','마주안','시하람','염도현','옥서진','은태오','강채운','방유림','하도윤','조서아','윤민준','장예원','임태성','한지민','오세린','서지성','신다인','권유준','황보미','안재하'] }
  ];

  /* ---------- 시드 PRNG ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function token4(rng) {
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
    for (var i = 0; i < 4; i++) out += chars[Math.floor(rng() * chars.length)];
    return out;
  }

  /* ---------- 피드백 샘플 ---------- */
  var FB_POOL = [
    { vis: 'student', text: '틀린 문제를 끝까지 다시 풀었어요. 멋져요!', at: '12.30' },
    { vis: 'parent',  text: '이번 주 내내 빠짐없이 참여했어요.', at: '12.29' },
    { vis: 'memo',    text: '약분에서 한 번 멈춤. 내일 따로 확인하기.', at: '12.28' },
    { vis: 'student', text: '질문을 스스로 잘 찾아요.', at: '12.27' },
    { vis: 'parent',  text: '오늘 5개 콘텐츠를 모두 마쳤어요.', at: '12.26' },
    { vis: 'student', text: '무한의 탑 3층까지 올라갔어요.', at: '12.24' }
  ];

  /* ---------- 학생 84명 생성 ---------- */
  var classes = CLASS_DEFS.map(function (cd) {
    return { id: cd.id, name: cd.name, grade: cd.grade, count: cd.names.length };
  });

  var students = [];
  CLASS_DEFS.forEach(function (cd, ci) {
    var rng = mulberry32(0x51A7 + ci * 7919);
    cd.names.forEach(function (name, i) {
      var num = i + 1;
      var id = cd.id + '-' + num;
      var subjects = {};
      SUBJECTS.forEach(function (sb, si) {
        var srng = mulberry32(0xBEEF + ci * 100003 + si * 1009 + num * 37);
        var r = srng();
        var archetype = r < 0.42 ? 'done' : r < 0.76 ? 'partial' : 'need';
        var cells = {};
        MODULES.forEach(function (m) {
          if (archetype === 'done') { cells[m.key] = { state: 'done', ratio: 1 }; return; }
          if (archetype === 'need') { cells[m.key] = { state: 'todo', ratio: 0 }; return; }
          var q = srng();
          var st = q < 0.40 ? 'done' : q < 0.76 ? 'progress' : 'todo';
          var ratio = st === 'done' ? 1 : st === 'todo' ? 0 : Math.round((0.15 + srng() * 0.62) * 100) / 100;
          cells[m.key] = { state: st, ratio: ratio };
        });
        if (archetype === 'partial') {
          var hasProg = MODULES.some(function (m) { return cells[m.key].state === 'progress'; });
          var allDone = MODULES.every(function (m) { return cells[m.key].state === 'done'; });
          if (!hasProg || allDone) {
            var pick = MODULES[Math.floor(srng() * MODULES.length)];
            cells[pick.key] = { state: 'progress', ratio: Math.round((0.2 + srng() * 0.55) * 100) / 100 };
          }
        }
        subjects[sb.id] = cells;
      });

      var feedback = [];
      if ((num + ci * 3) % 11 === 1) {
        var f = FB_POOL[(num + ci) % FB_POOL.length];
        feedback.push({ id: 'fb-gen-' + id, vis: f.vis, text: f.text, at: f.at });
      }

      students.push({
        id: id, classId: cd.id, className: cd.name, grade: cd.grade,
        num: num, name: name,
        pin: String(1000 + Math.floor(rng() * 9000)),
        qrToken: token4(rng),
        qrIssued: rng() > 0.14,
        subjects: subjects,
        feedback: feedback
      });
    });
  });

  /* ---------- 화면용 대표 상태 고정 (스크린샷 재현성) ---------- */
  (function pinShowcase() {
    function set(id, subj, cells) {
      var s = students.filter(function (x) { return x.id === id; })[0];
      if (s) s.subjects[subj] = cells;
    }
    // 3-1반 1번 김민수 · 수학: 2/5 (진행 중)
    set('c31-1', 'math', {
      map:    { state: 'done',     ratio: 1 },
      lt:     { state: 'done',     ratio: 1 },
      tower:  { state: 'progress', ratio: 0.67 },
      angae:  { state: 'progress', ratio: 0.5 },
      arcade: { state: 'todo',     ratio: 0 }
    });
    // 3-1반 2번 이서연 · 수학: 3/5 (진행 중) + 피드백 1건
    set('c31-2', 'math', {
      map:    { state: 'done',     ratio: 1 },
      lt:     { state: 'progress', ratio: 0.5 },
      tower:  { state: 'done',     ratio: 1 },
      angae:  { state: 'progress', ratio: 0.5 },
      arcade: { state: 'done',     ratio: 1 }
    });
    var s1 = students.filter(function (x) { return x.id === 'c31-1'; })[0];
    if (s1) s1.feedback = [{ id: 'fb-c31-1', vis: 'parent', text: '한 주 동안 꾸준히 했어요.', at: '12.30' }];
    var s2 = students.filter(function (x) { return x.id === 'c31-2'; })[0];
    if (s2) s2.feedback = [{ id: 'fb-c31-2', vis: 'student', text: '오늘 배움 지도 끝까지 풀었어요. 내일은 항해 2관문까지!', at: '12.31' }];
    // 김민수 씨는 국어도 진행 중이 있도록 (5과목 필터 데모)
    set('c31-1', 'kor', {
      map:    { state: 'progress', ratio: 0.5 },
      lt:     { state: 'todo',     ratio: 0 },
      tower:  { state: 'progress', ratio: 0.33 },
      angae:  { state: 'todo',     ratio: 0 },
      arcade: { state: 'done',     ratio: 1 }
    });
  })();

  /* ---------- 내보내기 ---------- */
  window.TOSS_MOCK = {
    teacher: { name: '송영윤', role: '교사' },
    year: 2026,
    subjects: SUBJECTS,
    units: UNITS,
    publishers: PUBLISHERS,
    modules: MODULES,
    arcadeGames: ARCADE_GAMES,
    classes: classes,
    students: students,
    moduleDefault: moduleDefault,
    angaeDefault: angaeDefault,
    angaeOpen: ANGAE_OPEN,
    angaeBands: ANGAE_BANDS,
    fbPool: FB_POOL
  };
})();
