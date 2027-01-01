/* =====================================================================
   Y 시스템 교사실 v2.2 · 목 데이터 (parent.html V5 계약 1:1 정렬)
   · 외부 의존 없음, 시드 고정(재현 가능)
   · 85명 / 5개 학급(1인 파일럿 포함) / 5과목(kor·math·soc·sci·eng) / 출판사 3종
   · 실제 Google Drive ID·URL, 실제 Supabase 키, 개인 이메일 0건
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

  /* ---------- 모듈별 기본값 ---------- */
  function moduleDefault(subject, key) {
    switch (key) {
      case 'map':    return { daily: (subject === 'eng') ? 8 : (subject === 'kor' || subject === 'soc') ? 10 : 12 };
      case 'lt':     return { difficulty: 'normal' };
      case 'tower':  return { floors: 3 };
      default:       return {};
    }
  }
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

  /* ---------- 학급 5개 · 이름 85명 (모두 가상 이름) ----------
     · class_id가 최상위 레이어 — 학급마다 진도 범위(학기·단원)가 독립한다.
       c31 = 3학년 2반(22명): 3학년 1학기 1단원까지만 열림 (일반 학급)
       cp1 = 우리 집 파일럿(1명): 3학년 1·2학기 전체 열림 (class_size === 1 간편 모드) */
  var CLASS_DEFS = [
    { id: 'c31', name: '3학년 2반', grade: 3, type: 'homeroom', curriculum: { semesters: [1], unitLimit: 1 }, names: ['김민수','이서연','박서준','최하은','정우진','강지아','조도윤','윤예린','장시우','임수아','한지호','오채원','서준서','신유나','권건우','황다은','안현우','송소율','류지훈','홍하린','전은찬','고나윤'] },
    { id: 'c42', name: '4학년 2반', grade: 4, type: 'homeroom', curriculum: { semesters: [1], unitLimit: 2 }, names: ['문태윤','손윤서','배재민','백지우','허성민','유아린','남동현','심세아','노민재','하가은','곽승현','성유진','차정훈','주예서','우한결','구로아','민시윤','유하율','표도현','연시연','위주원'] },
    { id: 'c51', name: '5학년 1반', grade: 5, type: 'homeroom', curriculum: { semesters: [1, 2], unitLimit: 'all' }, names: ['진나은','탁예준','도지민','감가윤','남궁태민','제갈서아','선우준혁','설하은','방윤호','공예은','현승우','원채린','변지환','엄다인','여준영','추소민','간세진','석지안','피현서','두민서'] },
    { id: 'c63', name: '6학년 3반', grade: 6, type: 'homeroom', curriculum: { semesters: [1, 2], unitLimit: 'all' }, names: ['기도경','라윤아','마주안','시하람','염도현','옥서진','은태오','강채운','방유림','하도윤','조서아','윤민준','장예원','임태성','한지민','오세린','서지성','신다인','권유준','황보미','안재하'] },
    { id: 'cp1', name: '우리 집 파일럿', fullName: '우리 집 파일럿', grade: 3, type: 'pilot', curriculum: { semesters: [1, 2], unitLimit: 'all' }, names: ['한하늘'] }
  ];

  /* ---------- 2학기 단원 (3학년 · 1·2학기 전체 열린 학급에서 사용) ---------- */
  var UNITS_S2 = {
    kor: { '3': ['작품 속 인물이 되어', '중요한 내용을 중심으로', '알고 싶은 내용을 찾아요', '바르고 정확하게 써요', '마음을 움직이는 표현', '이야기를 꾸며 써요'] },
    math: { '3': ['곱셈', '나눗셈', '원', '분수', '들이와 무게', '그림그래프'] },
    soc: { '3': ['오늘날의 우리 고장', '우리 고장의 문화유산', '시장과 물건의 이동', '사람들이 모여 사는 곳'] },
    sci: { '3': ['동물의 특징', '자석의 이용', '빛의 성질', '땅에 사는 작은 생물'] },
    eng: { '3': ['Unit 5 · My day', 'Unit 6 · My room', 'Unit 7 · I like apples', 'Unit 8 · Good night'] }
  };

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

  /* ---------- 학생 85명 생성 ---------- */
  var classes = CLASS_DEFS.map(function (cd) {
    return { id: cd.id, name: cd.name, fullName: cd.fullName || cd.name, grade: cd.grade, type: cd.type, count: cd.names.length, curriculum: cd.curriculum };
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
        pinResetAt: null,
        extraLinks: 0,
        inviteRevoked: false,
        subjects: subjects,
        feedback: feedback
      });
    });
  });

  /* ---------- 화면용 대표 상태 고정 ---------- */
  (function pinShowcase() {
    function set(id, subj, cells) {
      var s = students.filter(function (x) { return x.id === id; })[0];
      if (s) s.subjects[subj] = cells;
    }
    set('c31-1', 'math', {
      map:    { state: 'done',     ratio: 1 },
      lt:     { state: 'done',     ratio: 1 },
      tower:  { state: 'progress', ratio: 0.67 },
      angae:  { state: 'progress', ratio: 0.5 },
      arcade: { state: 'todo',     ratio: 0 }
    });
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
    set('c31-1', 'kor', {
      map:    { state: 'progress', ratio: 0.5 },
      lt:     { state: 'todo',     ratio: 0 },
      tower:  { state: 'progress', ratio: 0.33 },
      angae:  { state: 'todo',     ratio: 0 },
      arcade: { state: 'done',     ratio: 1 }
    });
  })();

  /* ---------- 참고 문제지 슬롯 (실제 Drive ID·URL 0건) ---------- */
  var REF_LINKS = {
    ownerEmail: 'teacher@example.com',   /* 예시 값 — 본체에서는 teacher_ref_links.owner_email 로 교체 */
    items: [
      { id: 'ref-1', label: '수학 2단원 평면도형 참고 문제지', subject: 'math', disabled: true },
      { id: 'ref-2', label: '국어 1단원 참고 문제지', subject: 'kor', disabled: true }
    ]
  };

  var FEEDBACK_CHIPS = ['끝까지 풀었어요', '다시 풀어 맞혔어요', '약분 복습', '다음엔 더 잘할 수 있어요'];

  /* ---------- 세로 분수 샘플 (구조화 값) ---------- */
  var FRAC_SAMPLES = [
    { kind: 'frac', n: 1, d: 2 },
    { kind: 'frac', n: 2, d: 4 },
    { kind: 'mixed', w: 1, n: 1, d: 2 }
  ];

  /* ---------- 평가 문항 ---------- */
  function f(n, d) { return { kind: 'frac', n: n, d: d }; }
  function mx(w, n, d) { return { kind: 'mixed', w: w, n: n, d: d }; }
  function fracText(v) {
    if (v.kind === 'mixed') return v.w + '와 ' + v.d + '분의 ' + v.n;
    return v.d + '분의 ' + v.n;
  }
  function fracHTML(v) {
    if (v.kind === 'mixed') {
      return '<span class="mixed" role="math" aria-label="' + fracText(v) + '">' + v.w +
        '<span class="frac" role="math" aria-label="' + fracText(v) + '"><span class="num">' + v.n + '</span><span class="bar" aria-hidden="true"></span><span class="den">' + v.d + '</span></span></span>';
    }
    return '<span class="frac" role="math" aria-label="' + fracText(v) + '"><span class="num">' + v.n + '</span><span class="bar" aria-hidden="true"></span><span class="den">' + v.d + '</span></span>';
  }
  function F(v) { return fracHTML(v); }   /* 짧은 별칭 — 목 데이터 내부 전용 */

  var MATH_ITEMS = [
    { no: 1, kind: 'mc', typeLabel: '객관식 · 평면도형', prompt: '직각삼각형에서 가장 긴 변은 어느 것일까요?', choices: ['가장 짧은 변', '빗변', '밑변', '높이'], answerText: '② 빗변', answerHTML: '②', concept: '평면도형', expl: '직각과 마주 보는 변이 빗변으로 가장 길어요.', manual: false },
    { no: 2, kind: 'ox', typeLabel: 'OX · 평면도형', prompt: '정삼각형은 세 변의 길이가 모두 같아요.', answerText: 'O', answerHTML: 'O', concept: '평면도형', expl: '정삼각형은 세 변과 세 각이 모두 같아요.', manual: false },
    { no: 3, kind: 'short', typeLabel: '단답형 · 평면도형', prompt: '네 각이 모두 직각인 사각형을 무엇이라고 할까요?', answerText: '직사각형', answerHTML: '직사각형', concept: '평면도형', expl: '네 각이 직각인 사각형은 직사각형이에요.', manual: false },
    { no: 4, kind: 'mc', typeLabel: '객관식 · 평면도형', prompt: '평행한 변이 한 쌍만 있는 사각형은 어느 것일까요?', choices: ['정사각형', '직사각형', '사다리꼴', '마름모'], answerText: '③ 사다리꼴', answerHTML: '③', concept: '평면도형', expl: '평행한 변이 한 쌍만 있는 사각형은 사다리꼴이에요.', manual: false },
    { no: 5, kind: 'math_num', typeLabel: '수학 주관식 · 약분', prompt: '분수 ' + F(f(2, 4)) + '을 기약분수로 나타내어라.', answerValue: f(1, 2), answerHTML: F(f(1, 2)), concept: '약분과 통분', expl: '분모와 분자를 같은 수로 나눠요.', manual: false },
    { no: 6, kind: 'math_num', typeLabel: '수학 주관식 · 대분수', prompt: F(mx(1, 1, 2)) + '을 가분수로 나타내면?', answerValue: f(3, 2), answerHTML: F(f(3, 2)), concept: '약분과 통분', expl: '자연수 부분에 분모를 곱하고 분자를 더해요.', manual: false },
    { no: 7, kind: 'math_num', typeLabel: '수학 주관식 · 약분', prompt: '분수 ' + F(f(2, 4)) + '와 크기가 같은 분수로 바르게 약분한 것은?', answerValue: f(1, 2), answerHTML: F(f(1, 2)), concept: '약분과 통분', expl: '분모와 분자를 같은 수로 나눠요.', manual: false },
    { no: 8, kind: 'short', typeLabel: '단답형 · 원', prompt: '원의 중심에서 원 위의 한 점까지의 거리를 무엇이라고 할까요?', answerText: '반지름', answerHTML: '반지름', concept: '원', expl: '중심에서 원 위까지의 거리가 반지름이에요.', manual: false },
    { no: 9, kind: 'mc', typeLabel: '객관식 · 원', prompt: '원의 지름은 반지름의 몇 배일까요?', choices: ['1배', '2배', '3배', '4배'], answerText: '② 2배', answerHTML: '②', concept: '원', expl: '지름은 반지름의 2배예요.', manual: false },
    { no: 10, kind: 'ox', typeLabel: 'OX · 원', prompt: '원의 크기는 반지름이 길수록 커져요.', answerText: 'O', answerHTML: 'O', concept: '원', expl: '반지름이 길수록 원이 커져요.', manual: false },
    { no: 11, kind: 'math_num', typeLabel: '수학 주관식 · 분수', prompt: '분수 ' + F(f(3, 4)) + '에서 분자는 얼마일까요?', answerValue: { kind: 'num', raw: '3' }, answerHTML: '3', concept: '분수', expl: '위에 있는 수가 분자예요.', manual: false },
    { no: 12, kind: 'mc', typeLabel: '객관식 · 약분', prompt: F(f(1, 2)) + '과 크기가 같은 분수는 어느 것일까요?', choices: [F(f(2, 3)), F(f(2, 4)), F(f(3, 4)), F(f(1, 4))], choicesHTML: [F(f(2, 3)), F(f(2, 4)), F(f(3, 4)), F(f(1, 4))], answerText: '②', answerHTML: '② ' + F(f(2, 4)), concept: '약분과 통분', expl: '분자와 분모에 같은 수를 곱하면 크기가 같아요.', manual: false },
    { no: 13, kind: 'essay', typeLabel: '서술형 · 평면도형', prompt: '정사각형과 직사각형의 공통점과 차이점을 써 보세요.', answerText: '네 각이 직각이고, 정사각형은 네 변의 길이가 모두 같아요.', answerHTML: '네 각이 직각이고, 정사각형은 네 변의 길이가 모두 같아요.', concept: '평면도형', expl: '공통점은 네 각이 직각이라는 점이에요.', manual: true },
    { no: 14, kind: 'short', typeLabel: '단답형 · 각도', prompt: '두 변이 이루는 각이 90도일 때 이 각을 무엇이라고 할까요?', answerText: '직각', answerHTML: '직각', concept: '각도', expl: '90도인 각을 직각이라고 해요.', manual: false },
    { no: 15, kind: 'math_num', typeLabel: '수학 주관식 · 대분수', prompt: F(mx(2, 1, 3)) + '을 가분수로 나타내면?', answerValue: f(7, 3), answerHTML: F(f(7, 3)), concept: '약분과 통분', expl: '2 × 3 + 1 = 7이 분자가 돼요.', manual: false },
    { no: 16, kind: 'mc', typeLabel: '객관식 · 평면도형', prompt: '다음 중 정다각형이 아닌 것은 어느 것일까요?', choices: ['정삼각형', '정사각형', '직사각형', '정오각형'], answerText: '③ 직사각형', answerHTML: '③', concept: '평면도형', expl: '직사각형은 변의 길이가 모두 같지 않을 수 있어요.', manual: false },
    { no: 17, kind: 'ox', typeLabel: 'OX · 평면도형', prompt: '직사각형은 네 변의 길이가 모두 같아요.', answerText: 'X', answerHTML: 'X', concept: '평면도형', expl: '네 변의 길이가 모두 같은 사각형은 정사각형이에요.', manual: false },
    { no: 18, kind: 'short', typeLabel: '단답형 · 원', prompt: '원의 한가운데를 지나고 양쪽 끝이 원 위에 있는 선분은?', answerText: '지름', answerHTML: '지름', concept: '원', expl: '중심을 지나는 가장 긴 선분이 지름이에요.', manual: false },
    { no: 19, kind: 'essay', typeLabel: '서술형 · 약분', prompt: '약분과 통분이 왜 필요한지 내 말로 설명해 보세요.', answerText: '분수를 더 쉽게 비교하고 계산하기 위해서예요.', answerHTML: '분수를 더 쉽게 비교하고 계산하기 위해서예요.', concept: '약분과 통분', expl: '분수를 간단히 하거나 분모를 맞추면 계산이 쉬워요.', manual: true },
    { no: 20, kind: 'math_num', typeLabel: '수학 주관식 · 분수', prompt: F(f(1, 2)) + ' + ' + F(f(1, 4)) + '을 계산하면?', answerValue: f(3, 4), answerHTML: F(f(3, 4)), concept: '분수', expl: '분모를 4로 통분한 뒤 더해요.', manual: false }
  ];

  function genericItems(type, subjectName, n) {
    var out = [];
    var labels = {
      kor: ['객관식 · 국어', '단답형 · 국어', 'OX · 국어', '서술형 · 국어'],
      soc: ['객관식 · 사회', '단답형 · 사회', 'OX · 사회', '서술형 · 사회'],
      sci: ['객관식 · 과학', '단답형 · 과학', 'OX · 과학', '서술형 · 과학'],
      eng: ['단어 · 영어', '단어 · 영어', '단어 · 영어', '단어 · 영어']
    };
    var pool = labels[subjectName] || labels.sci;
    for (var i = 1; i <= n; i++) {
      var kind = (i % 7 === 0) ? 'essay' : (i % 5 === 0) ? 'ox' : (i % 3 === 0) ? 'short' : 'mc';
      if (type === 'word') kind = 'short';
      if (type === 'sentence') kind = 'sentence';
      var tl = kind === 'essay' ? ('서술형 · ' + (subjectName === 'eng' ? '영어' : subjectName))
        : kind === 'ox' ? ('OX · ' + subjectName)
        : kind === 'short' ? (type === 'word' ? '영어 단어 · 영타' : ('단답형 · ' + subjectName))
        : kind === 'sentence' ? '영어 문장 · 영타'
        : ('객관식 · ' + subjectName);
      out.push({
        no: i, kind: kind, typeLabel: tl,
        prompt: type === 'word' ? (i + '번 단어의 뜻을 보고 영어 단어를 쓰세요.') : type === 'sentence' ? (i + '번 문장을 영어로 쓰세요.') : (subjectName + ' ' + i + '번 문항'),
        answerText: type === 'word' ? ['apple', 'family', 'color', 'number', 'happy'][i % 5] : type === 'sentence' ? ['I like apples.', 'She is my sister.', 'It is red.', 'I have three pencils.', 'We are happy.'][i % 5] : '정답',
        answerHTML: type === 'word' ? ['apple', 'family', 'color', 'number', 'happy'][i % 5] : type === 'sentence' ? ['I like apples.', 'She is my sister.', 'It is red.', 'I have three pencils.', 'We are happy.'][i % 5] : '정답',
        concept: subjectName, expl: '교과서 개념을 다시 확인해요.', manual: kind === 'essay'
      });
    }
    return out;
  }

  /* ---------- 평가 결과 생성 ---------- */
  function buildResults(cls, items, opt) {
    opt = opt || {};
    var out = [];
    var total = items.length;
    var manualNos = items.filter(function (it) { return it.manual; }).map(function (it) { return it.no; });
    var rng = mulberry32(opt.seed || 0x9911);
    for (var i = 0; i < cls.length; i++) {
      var s = cls[i];
      var submitted = opt.unsubmittedFrom == null ? true : i < opt.unsubmittedFrom;
      var manualPending = 0, graded = submitted, score = 0, wrongNos = [], wrongCount = 0;
      if (submitted) {
        var wc = opt.pilot ? 2 : Math.max(0, Math.min(total - 4, Math.floor(rng() * 7)));
        wrongCount = wc;
        var pool = items.filter(function (it) { return !it.manual; }).map(function (it) { return it.no; });
        for (var k = 0; k < wc; k++) {
          var pick = pool[Math.floor(rng() * pool.length)];
          if (wrongNos.indexOf(pick) < 0) wrongNos.push(pick);
        }
        score = total - wrongNos.length;
        if (opt.manualPendingIdx && opt.manualPendingIdx.indexOf(i) >= 0 && manualNos.length) {
          manualPending = 1;
          graded = false;
        }
      }
      var acks = { '엄마': null, '아빠': null };
      if (submitted && opt.ackFrom != null && i < opt.ackFrom) acks['엄마'] = (i === 5 || i === 9) ? '1.1 09:34' : '1.1 09:20';
      if (submitted && opt.ackBothIdx && opt.ackBothIdx.indexOf(i) >= 0) acks['아빠'] = '1.1 09:41';
      out.push({
        studentId: s.id, num: s.num, name: s.name,
        submitted: submitted, score: submitted ? score : null, total: total,
        wrongNos: wrongNos, wrongCount: submitted ? wrongNos.length : 0,
        graded: submitted ? graded : false, manualPending: manualPending,
        published: submitted ? !!opt.published : false,
        revisionNo: opt.revisionNo || 1,
        recalled: false,
        retried: (i === 1) ? 1 : (i % 7 === 0 ? 1 : 0),
        retryCorrect: (i === 1) ? 1 : (i % 7 === 0 ? 1 : 0),
        comment: '',
        acks: acks,
        itemResults: {}
      });
    }
    return out;
  }

  var c31 = students.filter(function (s) { return s.classId === 'c31'; });
  var c42 = students.filter(function (s) { return s.classId === 'c42'; });
  var c51 = students.filter(function (s) { return s.classId === 'c51'; });
  var c63 = students.filter(function (s) { return s.classId === 'c63'; });
  var cp1 = students.filter(function (s) { return s.classId === 'cp1'; });

  /* a1 — 3-1 수학 2단원 평면도형 평가 (주 데모: 문항·결과·채점·공개) */
  var a1Items = MATH_ITEMS;
  var a1Results = buildResults(c31, a1Items, { seed: 0x5EED1, unsubmittedFrom: 18, manualPendingIdx: [1, 7, 12, 15], ackFrom: 14, ackBothIdx: [5, 9], published: false, revisionNo: 1 });
  /* 이서연(2번, idx 1) — 16/20 · 틀린 4 (7·12·15·19) · 다시 풀어 1개 맞힘 */
  (function () {
    var r = a1Results[1];
    r.score = 16; r.wrongNos = [7, 12, 15, 19]; r.wrongCount = 4;
    r.manualPending = 1; r.graded = false; r.retried = 1; r.retryCorrect = 1;
    r.acks = { '엄마': '1.1 09:20', '아빠': null };
  })();

  function ackCount(results) {
    return results.filter(function (r) {
      return (r.acks && (r.acks['엄마'] || r.acks['아빠'])) || false;
    }).length;
  }
  function gradedCount(results) {
    return results.filter(function (r) { return r.submitted && r.graded && r.manualPending === 0; }).length;
  }
  function avgOf(results) {
    var sub = results.filter(function (r) { return r.submitted && r.score != null; });
    if (!sub.length) return 0;
    var sum = sub.reduce(function (a, r) { return a + r.score; }, 0);
    return Math.round(sum / sub.length * 10) / 10;
  }
  function worstItems(results, items) {
    return items.map(function (it) {
      var wrong = results.filter(function (r) { return r.submitted && r.wrongNos.indexOf(it.no) >= 0; }).length;
      return { no: it.no, wrong: wrong };
    }).sort(function (a, b) { return b.wrong - a.wrong; });
  }

  var a2Items = genericItems('word', '영어', 15);
  var a2Results = buildResults(c31, a2Items, { seed: 0x2222, ackFrom: null, published: false });
  a2Results.forEach(function (r, i) { if (i === 3) { r.manualPending = 1; r.graded = false; } });

  var a3Items = genericItems('unit', '국어', 20);
  var a3Results = buildResults(c31, a3Items, { seed: 0x3333, ackFrom: 14, ackBothIdx: [2], published: true, revisionNo: 1 });

  var a4Items = genericItems('unit', '과학', 20);
  var a5Items = genericItems('unit', '수학', 20);
  var a6Items = genericItems('unit', '사회', 20);
  var a6Results = buildResults(c31, a6Items, { seed: 0x6666, ackFrom: 6, published: true, revisionNo: 1 });

  var b1Items = genericItems('word', '영어', 15);
  var b1Results = buildResults(c42, b1Items, { seed: 0x7777, ackFrom: 15, published: true, revisionNo: 1 });

  var p1Items = genericItems('unit', '과학', 10);
  var p1Results = buildResults(cp1, p1Items, { seed: 0x8888, ackFrom: 0, published: false, revisionNo: 1 });
  (function () {
    var r = p1Results[0];
    r.score = 8; r.wrongNos = [3, 8]; r.wrongCount = 2; r.graded = true; r.manualPending = 0;
  })();

  function mkAssessment(o) {
    var a = {
      id: o.id, classId: o.classId, className: o.className, type: o.type, subject: o.subject,
      publisher: o.publisher || 'icream', unitIdx: o.unitIdx == null ? 0 : o.unitIdx, unit: o.unit,
      title: o.title, status: o.status, questions: o.items.length, minutes: o.minutes || 20,
      submitted: o.results ? o.results.filter(function (r) { return r.submitted; }).length : 0,
      size: o.size,
      gradedCount: o.results ? gradedCount(o.results) : 0,
      manualPending: o.results ? o.results.reduce(function (n, r) { return n + (r.manualPending || 0); }, 0) : 0,
      ackCount: o.results ? ackCount(o.results) : 0,
      avg: o.results ? avgOf(o.results) : 0,
      publishedAt: o.publishedAt || null,
      revisionNo: o.revisionNo || 1,
      remainingMin: o.remainingMin || 0,
      openAt: o.openAt || '',
      items: o.items, results: o.results || [],
      mostWrong: o.results ? worstItems(o.results, o.items).filter(function (x) { return x.wrong > 0; }).slice(0, 3).map(function (x) { return x.no; }) : []
    };
    (a.results || []).forEach(function (r) {
      r.published = r.published && (a.status === 'published' || a.status === 'archived' || a.status === 'open' || a.status === 'need_grading') ? r.published : r.published;
    });
    return a;
  }

  var ASSESSMENTS = [
    mkAssessment({ id: 'a1', classId: 'c31', className: '3학년 2반', type: 'unit', subject: 'math', publisher: 'icream', unitIdx: 0, unit: '1단원 덧셈과 뺄셈', title: '3학년 2반 수학 1단원 평가', status: 'open', minutes: 20, size: 22, items: a1Items, results: a1Results, remainingMin: 32, openAt: '1.1 09:00', revisionNo: 1 }),
    mkAssessment({ id: 'a2', classId: 'c31', className: '3학년 2반', type: 'word', subject: 'eng', publisher: 'chunjae', unitIdx: 0, unit: 'Unit 1 · Hello', title: '3학년 2반 영어 Unit 1 단어 시험', status: 'need_grading', minutes: 10, size: 22, items: a2Items, results: a2Results, publishedAt: '12.31 14:20', revisionNo: 1 }),
    mkAssessment({ id: 'a3', classId: 'c31', className: '3학년 2반', type: 'unit', subject: 'kor', publisher: 'icream', unitIdx: 0, unit: '1단원 감동을 나타내요', title: '3학년 2반 국어 1단원 감동을 나타내요 평가', status: 'published', minutes: 25, size: 22, items: a3Items, results: a3Results, publishedAt: '1.1 09:12', revisionNo: 1 }),
    mkAssessment({ id: 'a4', classId: 'c31', className: '3학년 2반', type: 'unit', subject: 'sci', publisher: 'chunjae', unitIdx: 0, unit: '1단원 동물의 생활', title: '3학년 2반 과학 1단원 동물의 생활 평가', status: 'scheduled', minutes: 20, size: 22, items: a4Items, results: [], openAt: '1.2 09:00', revisionNo: 1 }),
    mkAssessment({ id: 'a5', classId: 'c31', className: '3학년 2반', type: 'unit', subject: 'math', publisher: 'icream', unitIdx: 0, unit: '1단원 덧셈과 뺄셈', title: '3학년 2반 수학 1단원 다시 풀기 평가', status: 'draft', minutes: 20, size: 22, items: a5Items, results: [], revisionNo: 1 }),
    mkAssessment({ id: 'a6', classId: 'c31', className: '3학년 2반', type: 'unit', subject: 'soc', publisher: 'common', unitIdx: 0, unit: '1단원 우리 고장의 모습', title: '3학년 2반 사회 1단원 우리 고장의 모습 평가', status: 'archived', minutes: 20, size: 22, items: a6Items, results: a6Results, publishedAt: '12.26 10:00', revisionNo: 1 }),
    mkAssessment({ id: 'b1', classId: 'c42', className: '4학년 2반', type: 'word', subject: 'eng', publisher: 'chunjae', unitIdx: 1, unit: 'Unit 2 · Time', title: '4학년 2반 영어 Unit 2 Time 단어 시험', status: 'published', minutes: 10, size: 21, items: b1Items, results: b1Results, publishedAt: '12.30 11:05', revisionNo: 1 }),
    mkAssessment({ id: 'p1', classId: 'cp1', className: '우리 집 파일럿', type: 'unit', subject: 'sci', publisher: 'common', unitIdx: 0, unit: '1단원 동물의 생활', title: '겨울방학 1회전 · 과학 1단원', status: 'open', minutes: 15, size: 1, items: p1Items, results: p1Results, remainingMin: 12, openAt: '1.1 10:00', revisionNo: 1 }),
    mkAssessment({ id: 'p2', classId: 'cp1', className: '우리 집 파일럿', type: 'unit', subject: 'math', publisher: 'icream', unitIdx: 0, unit: '1단원 곱셈 (2학기)', title: '우리 집 파일럿 수학 2학기 1단원 곱셈', status: 'draft', minutes: 15, size: 1, items: genericItems('unit', '수학', 8), results: [], revisionNo: 1 })
  ];
  /* a1: 응시 중 배너용 open · 내부에 수동 채점 4명(manualPending)을 함께 가진다 */

  /* ---------- 급식 (NEIS 목) — parent.html V5와 1:1 단일 소스 ----------
     · 2027-01-01 신정(휴일) · 2027-01-11~31 겨울방학은 메뉴 없이 빈 상태
     · 2026-12-28~31, 2027-01-04~08 정상 예시 메뉴(체험용) ---------- */
  var MEAL_TODAY_KEY = '2027-01-01';
  var MEAL_HOLIDAYS = { '2027-01-01': '신정' };
  var MEAL_VACATIONS = [{ from: '2027-01-11', to: '2027-01-31', label: '겨울방학' }];
  function mealRec(key, kcal, dishes) {
    return { key: key, kcal: kcal, dishes: dishes.map(function (d) { return { n: d[0], a: d[1], role: d[2] || '' }; }) };
  }
  var MEALS_BY_DATE = {};
  [
    mealRec('2026-12-28', 648, [['현미밥', '5'], ['미소국', '5·6', 'soup'], ['불고기', '5·6', 'main'], ['콩나물무침', '5'], ['배추김치', '9'], ['사과', '12']]),
    mealRec('2026-12-29', 601, [['잡곡밥', '5'], ['계란국', '1', 'soup'], ['돈가스', '1·5·6', 'main'], ['오이무침', '6'], ['배추김치', '9'], ['요구르트', '2']]),
    mealRec('2026-12-30', 655, [['잡곡밥', '5'], ['무국', '5·6', 'soup'], ['닭강정', '5·6·13', 'main'], ['감자채볶음', '5'], ['배추김치', '9'], ['귤', '12']]),
    mealRec('2026-12-31', 590, [['잡곡밥', '5'], ['떡국', '1·6', 'soup'], ['새우전', '1·5·6·9·12', 'main'], ['양배추샐러드', '1'], ['배추김치', '9'], ['우유', '2']]),
    mealRec('2027-01-04', 622, [['잡곡밥', '5'], ['미소국', '5·6', 'soup'], ['불고기', '5·6', 'main'], ['숙주나물', '5'], ['배추김치', '9'], ['귤', '12']]),
    mealRec('2027-01-05', 598, [['흰쌀밥', '5'], ['계란국', '1', 'soup'], ['돈가스', '1·5·6', 'main'], ['오이무침', '6'], ['배추김치', '9'], ['요구르트', '2']]),
    mealRec('2027-01-06', 670, [['잡곡밥', '5'], ['북어국', '5·6', 'soup'], ['닭강정', '5·6·13', 'main'], ['감자채볶음', '5'], ['배추김치', '9'], ['사과', '12']]),
    mealRec('2027-01-07', 634, [['잡곡밥', '5'], ['떡국', '1·6', 'soup'], ['장조림', '5·6', 'main'], ['시금치나물', '5'], ['배추김치', '9'], ['우유', '2']]),
    mealRec('2027-01-08', 618, [['잡곡밥', '5'], ['김치국', '5·6', 'soup'], ['떡갈비', '5·6', 'main'], ['콩나물무침', '5'], ['배추김치', '9'], ['귤', '12']])
  ].forEach(function (m) { MEALS_BY_DATE[m.key] = m; });
  var MEAL_WEEK_KEYS = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01'];
  var MEAL_NEXT_WEEK_KEYS = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08'];
  var MEALS = {
    table: 'neis_meals', todayKey: MEAL_TODAY_KEY, byDate: MEALS_BY_DATE,
    holidays: MEAL_HOLIDAYS, vacations: MEAL_VACATIONS,
    weekKeys: MEAL_WEEK_KEYS, nextWeekKeys: MEAL_NEXT_WEEK_KEYS,
    tag: 'NEIS 나이스 자동 연동'
  };

  /* ---------- 우리 반 (목) — parent.html V5 계약 1:1 정렬 ----------
     · NOTICES: {id, classId, title, body, audience('parent'|'both'), important(=중요 팝업), revisionNo, updatedAt(ISO), hidden}
     · nt-01 제목·본문·개정은 parent.html V5와 같은 값으로 통일 ---------- */
  var NOTICES = [
    { id: 'nt-01', classId: 'c31', title: '겨울방학 안전 안내', audience: 'parent', important: true, revisionNo: 2, updatedAt: '2027-01-01T09:30:00+09:00', hidden: false,
      body: '겨울방학 동안 물놀이·눈길 안전 수칙을 꼭 지켜 주세요.\n방학 중에도 매일 30분씩 배움 지도를 이어 가요.\n겨울방학 기간(1월 11일~1월 31일)에는 급식이 운영되지 않아요.\n개학은 3월 2일(화)입니다.' },
    { id: 'nt-02', classId: 'c31', title: '실내화·개인물병 챙겨 주세요', audience: 'parent', important: false, revisionNo: 1, updatedAt: '2026-12-30T08:30:00+09:00', hidden: false,
      body: '겨울방학 전 마지막 주입니다. 실내화와 개인 물병을 꼭 챙겨 보내 주세요.' },
    { id: 'nt-06', classId: 'c31', title: '겨울방학 배움 지도 도전장', audience: 'both', important: false, revisionNo: 1, updatedAt: '2026-12-14T09:00:00+09:00', hidden: false,
      body: '방학 동안 배움 지도 1단원을 끝내 보세요. 아이가 직접 오늘의 목표를 고를 수 있어요.' },
    { id: 'nt-p1', classId: 'cp1', title: '우리 집 파일럿 1주차 안내', audience: 'both', important: false, revisionNo: 1, updatedAt: '2027-01-01T10:00:00+09:00', hidden: false,
      body: '3학년 1·2학기 전체를 우리 속도로 천천히 돌아요. 오늘 1회전부터 시작!' },
    { id: 'nt-42', classId: 'c42', title: '4학년 2반 체험학습 안내', audience: 'parent', important: false, revisionNo: 1, updatedAt: '2026-12-30T09:00:00+09:00', hidden: false,
      body: '다음 주 체험학습 준비물을 확인해 주세요.' }
  ];
  var TT_SUBJECTS = [
    { id: 'kor', label: '국' }, { id: 'math', label: '수' }, { id: 'soc', label: '사' }, { id: 'sci', label: '과' },
    { id: 'eng', label: '영' }, { id: 'pe', label: '체' }, { id: 'mus', label: '음' }, { id: 'art', label: '미' },
    { id: 'chang', label: '창체' }, { id: 'etc', label: '기타' }
  ];
  var TIMETABLE = {
    table: 'class_timetable',
    days: ['월', '화', '수', '목', '금'], periods: 7,
    cells: [
      ['국어', '수학', '사회', '과학', '영어', '체육', '창체'],
      ['수학', '국어', '영어', '사회', '과학', '음악', ''],
      ['국어', '수학', '과학', '체육', '미술', '미술', ''],
      ['사회', '과학', '수학', '국어', '영어', '체육', '창체'],
      ['국어', '영어', '수학', '과학', '사회', '', '']
    ]
  };
  /* 주간 학습 안내 — weekly_learning_guides 구조(range·prep·rows[{day,date,subj,cont}]).
     driveFiles(원본 파일명)는 교사 화면 전용 — 학부모 응답에는 rows만 내려간다 */
  var WEEKLY_LEARNING = {
    table: 'weekly_learning_guides',
    current: {
      id: 'wg-2026-12-28', range: '12월 28일 ~ 1월 3일', prep: '각도기, 삼각자', publicSummaryPdfUrl: null,
      rows: [
        { day: '월', date: '12.28', subj: '국어', cont: '글에서 근거 찾기 · 읽기 기록 정리' },
        { day: '화', date: '12.29', subj: '수학', cont: '약분과 통분 연습 문제 10개' },
        { day: '수', date: '12.30', subj: '영어', cont: 'Unit 2 일과 문장 5개 쓰기' },
        { day: '목', date: '12.31', subj: '과학', cont: '태양계 행성 순서 정리' },
        { day: '금', date: '1.1', subj: '사회', cont: '인권 침해 사례와 해결 방법 조사' }
      ]
    },
    previous: {
      id: 'wg-2026-12-21', range: '12월 21일 ~ 12월 27일', prep: '없음',
      rows: [
        { day: '월', date: '12.21', subj: '국어', cont: '주장과 이유로 짧은 글 쓰기' },
        { day: '화', date: '12.22', subj: '수학', cont: '이분모 분수 뺄셈 오답 다시 풀기' },
        { day: '수', date: '12.23', subj: '영어', cont: 'Unit 1 자기소개 표현 익히기' },
        { day: '목', date: '12.24', subj: '과학', cont: '용해와 용액 실험 보고서' },
        { day: '금', date: '12.25', subj: '사회', cont: '옛사람들의 삶과 문화 조사' }
      ]
    },
    driveFolder: '2027 겨울 학습',
    driveFiles: [
      { id: 'df-1', name: '이번 주 학습 안내.hwpx', meta: 'HWPX · 82KB' },
      { id: 'df-2', name: '겨울방학 주간 학습.pdf', meta: 'PDF · 210KB' }
    ],
    converted: [
      { day: '월', date: '12.28', subj: '국어', cont: '글에서 근거 찾기 · 읽기 기록 정리' },
      { day: '화', date: '12.29', subj: '수학', cont: '약분과 통분 연습 문제 10개' },
      { day: '수', date: '12.30', subj: '영어', cont: 'Unit 2 일과 문장 5개 쓰기' },
      { day: '목', date: '12.31', subj: '과학', cont: '태양계 행성 순서 정리' },
      { day: '금', date: '1.1', subj: '사회', cont: '인권 침해 사례와 해결 방법 조사' }
    ]
  };
  /* class_links · class_settings — parent.html V5와 1:1 (name/href/icon + 대표전화) */
  var CLASS_SETTINGS = {
    table: 'class_settings', schoolName: '아야진초등학교', phone: '033-633-5856', phoneLabel: '학교 대표전화 걸기'
  };
  var CLASS_LINKS = [
    { id: 'band', table: 'class_links', name: '우리 반 네이버 밴드', href: 'https://band.us/', icon: 'band' },
    { id: 'school', table: 'class_links', name: '학교 홈페이지 · 공지', href: 'https://ayajin.gwe.es.kr/main.do', icon: 'school' },
    { id: 'trip', table: 'class_links', name: '교외체험학습 신청', href: 'https://www.gwe.go.kr/', icon: 'compass' },
    { id: 'absent', table: 'class_links', name: '결석신고서 · 안내', href: 'https://www.gwe.go.kr/', icon: 'doc' },
    { id: 'care', table: 'class_links', name: '방과후 · 돌봄', href: 'https://www.gwe.go.kr/', icon: 'clock' },
    { id: 'neis', table: 'class_links', name: '나이스 학부모(NEIS+)', href: 'https://parents.neis.go.kr/', icon: 'people' }
  ];
  /* 학사 일정 — class_calendar_items (교사 개인 일정 TEACHER_SCHEDULE과 분리) */
  var CLASS_CALENDAR = {
    table: 'class_calendar_items',
    items: [
      { id: 'cal-1', date: '2027-01-08', dateLabel: '1월 8일(금)', title: '겨울방학식', dday: 'D-7' },
      { id: 'cal-2', date: '2027-01-11', dateLabel: '1월 11일(월)', title: '겨울방학 시작', dday: 'D-10' },
      { id: 'cal-3', date: '2027-02-10', dateLabel: '2월 10일(수)', title: '졸업식', dday: 'D-40' },
      { id: 'cal-4', date: '2027-03-02', dateLabel: '3월 2일(화)', title: '새 학기 개학식', dday: 'D-60' }
    ]
  };
  /* 교사 개인 일정 — 학사 일정과 별개(개인 스케줄) */
  var TEACHER_SCHEDULE = [
    { date: '1.5', title: '겨울방학 학급 운영 회의' },
    { date: '1.12', title: '생활기록부 마감' }
  ];

  /* ---------- 보호자 N:M (guardian_students 목) ---------- */
  var GUARDIANS = {};
  students.forEach(function (s) {
    var gs = [];
    gs.push({ id: s.id + '-g-mom', relation: '엄마', state: 'approved', ackAt: null, device: 'iPhone', requestedAt: null });
    if (s.classId === 'c31' && s.num % 2 === 0) {
      gs.push({ id: s.id + '-g-dad', relation: '아빠', state: 'approved', ackAt: null, device: 'Galaxy', requestedAt: null });
    }
    if (s.id === 'c31-2') {
      gs.push({ id: s.id + '-g-grand', relation: '조부모', state: 'pending', ackAt: null, device: '', requestedAt: '1.1 21:02' });
    }
    GUARDIANS[s.id] = gs;
  });

  /* ---------- 교수·학습 도구 카탈로그 ---------- */
  var TOOL_CATALOG = [
    { id: 'seat', name: '살아 움직이는 짝·자리 바꾸기', phase: 2, sig: true, icon: 'seat', summary: '아바타가 곡선 경로로 350~600ms 이동하고 도착 때 살짝 튀어요. 지난번 짝 피하기·앞자리 고정·분리 옵션.' },
    { id: 'done', name: '다 했어요! 라이브 현황판', phase: 2, icon: 'done', summary: '누른 아바타가 만세 3프레임, 18/24 카운트업 200ms. TV도 같은 화면.' },
    { id: 'pick', name: '아바타 스포트라이트 랜덤 뽑기', phase: 2, icon: 'pick', summary: '1.2초 릴 긴장 → 당첨 아바타 확대·바운스. 오늘 뽑힌 친구 제외 옵션.' },
    { id: 'traffic', name: '이해도 신호등', phase: 2, icon: 'traffic', summary: '초록·노랑·빨강 3색 원탭 → TV 집계 막대. 아직 안 보낸 아바타는 회색.' },
    { id: 'poll', name: '1초 투표 · 아침 기분 체크인', phase: 2, icon: 'poll', summary: '선택지 2~4개에 1탭 응답, 결과 막대가 즉시 자라요.' },
    { id: 'board', name: '우리 반 보드', phase: 3, icon: 'board', summary: '미술관 액자 감성 카드. 교사 승인 후 게시, 학부모 공개 1탭.' },
    { id: 'wordcloud', name: '워드클라우드', phase: 3, icon: 'cloud', summary: '학생 단어 1~3개 → 빈도 클라우드를 TV에 크게.' },
    { id: 'gallery', name: '갤러리 워크', phase: 3, icon: 'gallery', summary: '보드·그림 카드 전시 → 하트 스티커로 투표.' },
    { id: 'slido', name: '슬라이도', phase: 3, icon: 'slido', summary: '익명 질문·공감 — 화면엔 익명, 교사 기록엔 student_id 보관.' },
    { id: 'kwl', name: 'KWL · 마인드맵 · 타임라인', phase: 3, icon: 'kwl', summary: '알 것(K)–알고 싶은 것(W)–배운 것(L) 3칸 카드.' },
    { id: 'noise', name: '바운시 볼 소음계', phase: 3, icon: 'noise', summary: '기기 안에서만 계산 · 녹음/전송 0. 음량에 따라 아바타가 통통.' }
  ];
  var BOARD_SAMPLES = [
    { id: 'bp-1', author: '5번 친구', text: '우리 동네 한 바퀴 그리기', time: '1.1' },
    { id: 'bp-2', author: '12번 친구', text: '겨울 방학 계획 카드', time: '12.31' },
    { id: 'bp-3', author: '18번 친구', text: '분수 모형 사진', time: '12.30' }
  ];

  /* ---------- 외부 업무 런처 (정적 상수, 새 탭) ---------- */
  var LAUNCHERS = [
    { id: 'neis', name: '나이스 업무포털', short: '나이스', url: 'https://www.neis.go.kr/' },
    { id: 'neis-parent', name: '나이스 학부모 서비스', short: '학부모 서비스', url: 'https://parents.neis.go.kr/' },
    { id: 'band', name: '네이버 밴드', short: '밴드', url: 'https://band.us/' },
    { id: 'edupine', name: '에듀파인', short: '에듀파인', url: 'https://edupine.go.kr/' }
  ];

  /* ---------- 방금 끝낸 단원 ---------- */
  var LAST_UNIT = { subject: 'math', grade: 3, unitIdx: 0, unit: '1단원 덧셈과 뺄셈', title: '3학년 2반 수학 1단원 평가' };

  /* ---------- 내보내기 ---------- */
  window.TOSS_MOCK = {
    teacher: { name: '송영윤', role: '교사' },
    year: 2026,
    subjects: SUBJECTS,
    units: UNITS,
    unitsS2: UNITS_S2,
    publishers: PUBLISHERS,
    modules: MODULES,
    arcadeGames: ARCADE_GAMES,
    classes: classes,
    students: students,
    moduleDefault: moduleDefault,
    angaeDefault: angaeDefault,
    angaeOpen: ANGAE_OPEN,
    angaeBands: ANGAE_BANDS,
    fbPool: FB_POOL,
    refLinks: REF_LINKS,
    feedbackChips: FEEDBACK_CHIPS,
    fracSamples: FRAC_SAMPLES,
    assessments: ASSESSMENTS,
    meals: MEALS,
    notices: NOTICES,
    classSettings: CLASS_SETTINGS,
    classCalendar: CLASS_CALENDAR,
    ttSubjects: TT_SUBJECTS,
    timetable: TIMETABLE,
    weeklyLearning: WEEKLY_LEARNING,
    classLinks: CLASS_LINKS,
    teacherSchedule: TEACHER_SCHEDULE,
    guardians: GUARDIANS,
    toolCatalog: TOOL_CATALOG,
    boardSamples: BOARD_SAMPLES,
    launchers: LAUNCHERS,
    lastUnit: LAST_UNIT
  };
})();
