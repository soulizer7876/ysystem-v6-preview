/* =====================================================================
   YSY 아케이드 공통 진입 — 교사 설정 게이트 + 학생 QR (2027-01-02)
   games/_shared/ysys_arcade_entry.js  ·  의존성: arcade_client.js, qrcode.js(로컬)

   모든 게임(별빛 서바이벌·슬라임 진화 머지·뚝딱 공성전·암호를 지켜라!·보물 낚시왕)이
   같은 URL 파라미터 규격과 같은 첫 화면을 쓰도록 공통 모듈로 뺐다.

   ■ 공통 URL 파라미터 규격 (QR · 링크 공통)
     ?pupil=1                학생 모드(설정창 건너뛰고 배지 + 게임 시작)
     &subject=<code>         math | eng | sci | soc | kor   (한글·별칭도 허용: 수학·영어·english…)
     &grade=<3|4|5|6>        학년
     &publisher=<csv>        iscream,chunjae,common  (아이스크림·천재·공통)
     &unit=<unitId>          curr_g5_s1_math_01 (선택)
     &unitName=<단원명>       배지 표시용(선택)
     &class=<반 이름>         전광판·표시용(선택)

   ■ 교사(일반 진입): 첫 화면에 학년·과목·단원·출판사 선택 카드 +
     큰 [📱 학생 QR 띄우기] [▶ 게임 시작] (터치 높이 ≥ 48px).
     선택값은 localStorage['ysys.arcade.entry.v1.<gameId>'] 에 저장된다.
   ■ 학생(pupil=1): 설정창 없이 선택된 단원 정보 배지 + [▶ 게임 시작] 만 보여 준다.
   ■ ?dev=1 : html.yqe-dev → 개발/검수용 버튼(.yqe-dev-only) 표시.

   사용법(각 게임 부팅 끝):
   window.YSYS_ARCADE_ENTRY = window.YSYSArcadeEntry.init({
     gameId: 'survivor', title: '별빛 서바이벌', emoji: '✨',
     defaults: { subject: 'math', grade: 5, publisher: 'iscream,chunjae,common', unit: '' },
     apply: function (cfg) { ...게임 설정에 반영... },   // cfg.subject = 코드(math/eng/sci/soc/kor)
     start: function (cfg) { ...게임 시작... },
     openDetails: function () { ...게임 자체 교사 설정 모달...(선택) }
   });
   ===================================================================== */
(function (root) {
  'use strict';

  var VERSION = '1.0.0';
  var LS_PREFIX = 'ysys.arcade.entry.v1.';
  var ALL_PUB = 'iscream,chunjae,common';
  var SUBJECTS = [
    { k: 'kor', label: '국어', icon: '📖' },
    { k: 'math', label: '수학', icon: '🧮' },
    { k: 'eng', label: '영어', icon: '🔤' },
    { k: 'sci', label: '과학', icon: '🔬' },
    { k: 'soc', label: '사회', icon: '🌍' }
  ];
  var GRADES = [3, 4, 5, 6];
  var PUBLISHERS = [
    { k: 'iscream', label: '아이스크림' },
    { k: 'chunjae', label: '천재' },
    { k: 'common', label: '공통' }
  ];

  var QS = (function () { try { return new URLSearchParams(location.search || ''); } catch (e) { return null; } })();
  var IS_DEV = !!(QS && (QS.get('dev') === '1' || QS.get('dev') === 'true' || QS.get('dev') === ''));
  if (IS_DEV) { try { document.documentElement.classList.add('yqe-dev'); } catch (e) { } }
  var IS_PUPIL = false;
  if (QS) {
    var pv = QS.get('pupil');
    IS_PUPIL = QS.has('pupil') && pv !== '0' && pv !== 'false' && pv !== 'no';
  }

  /* ───────────── 정규화 ───────────── */
  function normSubject(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    if (!s) return null;
    var map = {
      '국어': 'kor', kor: 'kor', korean: 'kor',
      '수학': 'math', math: 'math', mathematics: 'math',
      '영어': 'eng', eng: 'eng', english: 'eng',
      '과학': 'sci', sci: 'sci', science: 'sci',
      '사회': 'soc', soc: 'soc', social: 'soc',
      '전체': 'all', all: 'all'
    };
    return Object.prototype.hasOwnProperty.call(map, s) ? map[s] : null;
  }
  function normGrade(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    if (s === 'all' || s === '전체') return 'all';
    var n = Number(s);
    return GRADES.indexOf(n) >= 0 ? n : null;
  }
  function normPublisherItem(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return null;
    if (s === 'all' || s === '전체') return 'all';
    if (s === 'iscream' || s === 'icream' || s === '아이스크림' || s === '아이스크림미디어') return 'iscream';
    if (s === 'chunjae' || s === '천재' || s === '천재교육' || s === '천재교과서' || s.indexOf('chunjae') === 0) return 'chunjae';
    if (s === 'common' || s === '공통' || s === '공통문항' || s === '공통과목' || s.indexOf('common') === 0) return 'common';
    if (s.indexOf('iscream') === 0 || s.indexOf('icream') === 0) return 'iscream';
    return null;
  }
  function normPublishers(v) {
    var raw = [];
    if (Array.isArray(v)) raw = v.slice();
    else if (typeof v === 'string') raw = v.split(',');
    else if (v && typeof v === 'object') raw = [v.publisher || v.key || ''];
    var picked = {}, all = false, i;
    for (i = 0; i < raw.length; i++) {
      var k = normPublisherItem(raw[i]);
      if (!k) continue;
      if (k === 'all') { all = true; continue; }
      picked[k] = true;
    }
    if (all || !Object.keys(picked).length) return ALL_PUB;
    var out = [];
    for (i = 0; i < PUBLISHERS.length; i++) if (picked[PUBLISHERS[i].k]) out.push(PUBLISHERS[i].k);
    return out.length ? out.join(',') : ALL_PUB;
  }
  function subjectLabel(k) {
    for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].k === k) return SUBJECTS[i].label;
    return k === 'all' ? '전체 과목' : String(k || '');
  }
  function subjectIcon(k) {
    for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].k === k) return SUBJECTS[i].icon;
    return '📚';
  }
  function publisherLabel(csv) {
    var list = String(csv || '').split(',').filter(Boolean), out = [];
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < PUBLISHERS.length; j++) if (PUBLISHERS[j].k === list[i]) out.push(PUBLISHERS[j].label);
    }
    if (out.length === 3) return '아이스크림·천재·공통';
    return out.join('·') || '전체';
  }
  function gradeLabel(g) { return g === 'all' || g == null ? '전체 학년' : (Number(g) + '학년'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  /* 게임별 추가 옵션(예: 별빛 서바이벌 생존 시간) — extraOptions 배열을 정규화한다 */
  function normExtraOptions(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var g = raw[i]; if (!g || !g.key || !Array.isArray(g.items)) continue;
      var items = [], k, it;
      for (k = 0; k < g.items.length; k++) {
        it = g.items[k]; if (!it) continue;
        var vv = (it.v != null ? it.v : it.value); if (vv == null) continue;
        items.push({ v: String(vv), label: it.label != null ? String(it.label) : String(vv), badge: it.badge ? String(it.badge) : '' });
      }
      if (!items.length) continue;
      var dv = (g.def != null) ? String(g.def) : items[0].v, ok = false;
      for (k = 0; k < items.length; k++) if (items[k].v === dv) ok = true;
      if (!ok) dv = items[0].v;
      out.push({ key: String(g.key), param: String(g.param || g.key), label: String(g.label || g.key), items: items, def: dv });
    }
    return out;
  }

  function readURLConfig() {
    var o = {};
    if (!QS) return o;
    var s = normSubject(QS.get('subject')); if (s) o.subject = s;
    var g = normGrade(QS.get('grade')); if (g != null) o.grade = g;
    var p = QS.get('publisher'); if (p) { var np = normPublishers(p); if (np) o.publisher = np; }
    var u = QS.get('unit'); if (u && u !== 'all') o.unit = String(u);
    var un = QS.get('unitName'); if (un) o.unitName = String(un);
    var cl = QS.get('class') || QS.get('classId'); if (cl) o.class = String(cl).slice(0, 24);
    return o;
  }

  /* ───────────── CSS ───────────── */
  var CSS = [
    '#yqeGate{position:fixed;inset:0;z-index:100000;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(16px,env(safe-area-inset-top)) 14px max(24px,env(safe-area-inset-bottom));background:radial-gradient(900px 460px at 50% -160px,rgba(224,168,69,.20),transparent 70%),radial-gradient(760px 460px at 100% 8%,rgba(56,189,248,.12),transparent 70%),linear-gradient(180deg,#132638 0%,#0f1d2b 420px,#0b1620 100%);color:#16283a;font-family:"Pretendard","Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;box-sizing:border-box}',
    '#yqeGate[hidden]{display:none!important}',
    '#yqeGate *{box-sizing:border-box}',
    '.yqe-card{width:100%;max-width:620px;margin:auto;background:linear-gradient(180deg,#fffdf7 0%,#f7f1e3 100%);border-radius:26px;border:1.5px solid rgba(224,168,69,.55);box-shadow:0 26px 70px rgba(2,8,14,.55),0 2px 0 rgba(255,255,255,.6) inset;padding:22px 22px 20px;animation:yqeIn .22s ease-out}',
    '@keyframes yqeIn{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}',
    '.yqe-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;min-height:44px}',
    '.yqe-back{display:inline-flex;align-items:center;min-height:44px;padding:0 13px;border-radius:12px;background:#fff;border:1.5px solid #e2d9c6;color:#3c5063;font-size:13px;font-weight:800;text-decoration:none}',
    '.yqe-back:hover{border-color:#c9a35a}',
'.yqe-nav{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}',
'.yqe-back.sys{background:linear-gradient(180deg,#24486a,#17324c);border-color:#17324c;color:#fff8ea;padding:0 14px}',
'.yqe-back.sys:hover{border-color:#0f2538;filter:brightness(1.08)}',
'.yqe-back.hub{padding:0 12px}',
'.yqe-card.pupil .yqe-top{justify-content:center}',
    '.yqe-x{min-width:44px;min-height:44px;border-radius:12px;border:1.5px solid #e2d9c6;background:#fff;color:#3c5063;font-size:18px;font-weight:900;cursor:pointer;line-height:1}',
    '.yqe-head{display:flex;align-items:center;gap:12px;margin:2px 0 14px}',
    '.yqe-emoji{width:56px;height:56px;flex:0 0 auto;border-radius:16px;display:grid;place-items:center;font-size:30px;line-height:1;background:linear-gradient(145deg,#ffffff 0%,#fdf3da 55%,#f7e2ab 100%);border:1.5px solid #dfbe6e;box-shadow:0 6px 16px rgba(120,88,24,.22),inset 0 1px 0 #fff}',
    '.yqe-head h1{margin:0;font-size:23px;line-height:1.2;font-weight:900;letter-spacing:-.03em;color:#132333}',
    '.yqe-head p{margin:3px 0 0;font-size:13px;font-weight:700;color:#687b8c;letter-spacing:-.01em}',
    '.yqe-head.has-logo{flex-direction:column;align-items:flex-start;gap:5px;margin:2px 0 12px}',
    '.yqe-head .yqe-logo{display:block;width:min(100%,330px);height:auto;max-width:100%;min-width:0;object-fit:contain;flex:0 0 auto;filter:drop-shadow(0 4px 9px rgba(40,28,8,.16))}',
    '.yqe-head-tx{min-width:0;width:100%}',
    '.yqe-head.has-logo p{margin:0}',
    '.yqe-head .yqe-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
    '.yqe-card.pupil .yqe-head.has-logo{align-items:center}',
    '.yqe-card.pupil .yqe-head .yqe-logo{width:min(88%,310px)}',
    '.yqe-field{display:flex;align-items:flex-start;gap:10px;margin-top:11px}',
    '.yqe-flabel{flex:0 0 52px;padding-top:13px;font-size:13.5px;font-weight:900;color:#4a5d6f;letter-spacing:-.01em}',
    '.yqe-opts{flex:1 1 auto;display:flex;flex-wrap:wrap;gap:7px;min-width:0}',
    '.yqe-chip{min-height:46px;padding:0 15px;border-radius:12px;border:1.5px solid #d9d0bd;background:#fff;color:#22364a;font-size:15px;font-weight:800;font-family:inherit;cursor:pointer;letter-spacing:-.01em;transition:background .12s,border-color .12s,transform .06s}',
    '.yqe-chip:active{transform:scale(.97)}',
    '.yqe-chip.on{background:linear-gradient(180deg,#24486a,#17324c);border-color:#17324c;color:#fff8ea;box-shadow:0 5px 14px rgba(23,50,76,.28)}',
    '.yqe-chip.pub.on{background:linear-gradient(180deg,#f6d27a,#e0a845);border-color:#d29a36;color:#2a1e06;box-shadow:0 5px 14px rgba(224,168,69,.32)}',
    '.yqe-unit{width:100%;min-height:50px;padding:0 42px 0 14px;border-radius:12px;border:1.5px solid #d9d0bd;background:#fff url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%2714%27 height=%279%27 viewBox=%270 0 14 9%27><path d=%27M1 1l6 6 6-6%27 fill=%27none%27 stroke=%27%234a5d6f%27 stroke-width=%272%27 stroke-linecap=%27round%27/></svg>") no-repeat right 15px center;color:#22364a;font-size:15px;font-weight:800;font-family:inherit;appearance:none;-webkit-appearance:none}',
    '.yqe-unit:disabled{background-color:#f1ece0;color:#8a97a3}',
    '.yqe-hint{margin:7px 0 0 62px;font-size:12px;font-weight:700;color:#7c8c9b;line-height:1.45}',
    '.yqe-field.yqe-extra .yqe-flabel{flex:0 0 64px;white-space:nowrap;font-size:12.5px}',
    '.yqe-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}',
    '.yqe-btn{flex:1 1 220px;min-height:56px;padding:0 18px;border-radius:16px;font-family:inherit;font-size:17px;font-weight:900;letter-spacing:-.02em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;transition:transform .07s,filter .12s}',
    '.yqe-btn:active{transform:scale(.98)}',
    '.yqe-btn.qr{background:#fff;border:2px solid #1d3a56;color:#17324c}',
    '.yqe-btn.go{background:linear-gradient(180deg,#f8d57e,#e0a845);color:#241805;box-shadow:0 10px 22px rgba(224,168,69,.36),inset 0 1px 0 rgba(255,255,255,.55)}',
    '.yqe-btn.go:hover{filter:brightness(1.04)}',
    '.yqe-under{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;flex-wrap:wrap}',
    '.yqe-linkbtn{min-height:40px;padding:0 10px;border-radius:10px;border:0;background:none;color:#52667a;font-family:inherit;font-size:13px;font-weight:800;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '.yqe-mark{font-size:11.5px;font-weight:800;color:#93a2b0;letter-spacing:.02em}',
    /* 학생 게이트 */
    '.yqe-card.pupil{max-width:430px;text-align:center;padding:26px 20px 24px}',
    '.yqe-card.pupil .yqe-head{flex-direction:column;gap:8px;margin-bottom:14px;text-align:center}',
    '.yqe-pbadge-k{font-size:12px;font-weight:900;color:#8a6a24;letter-spacing:.14em;margin-bottom:10px}',
    '.yqe-badges{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:0 0 6px}',
    '.yqe-badge{display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:0 13px;border-radius:999px;background:#fff;border:1.5px solid #e0d8c8;color:#1d3449;font-size:14px;font-weight:900;letter-spacing:-.01em}',
    '.yqe-badge.unit{background:linear-gradient(180deg,#24486a,#17324c);border-color:#17324c;color:#fff8ea}',
    '.yqe-badge.grade{background:linear-gradient(180deg,#f6d27a,#e0a845);border-color:#d29a36;color:#2a1e06}',
    '.yqe-pnote{margin:8px 0 0;font-size:12.5px;font-weight:700;color:#76848f}',
    '.yqe-card.pupil .yqe-btn{width:100%;flex:none;min-height:60px;font-size:19px;margin-top:16px}',
    /* QR 모달 */
    '#yqeQrModal{position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(5,12,20,.74);overflow-y:auto}',
    '#yqeQrModal[hidden]{display:none!important}',
    '.yqe-qm{width:100%;max-width:420px;background:linear-gradient(180deg,#fffdf7,#f7f1e3);border-radius:24px;border:1.5px solid rgba(224,168,69,.6);box-shadow:0 26px 70px rgba(2,8,14,.6);padding:18px 18px 16px;color:#16283a;font-family:"Pretendard","Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;box-sizing:border-box;margin:auto}',
    '.yqe-qm *{box-sizing:border-box}',
    '.yqe-qm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}',
    '.yqe-qm-head h2{margin:0;font-size:20px;font-weight:900;letter-spacing:-.03em}',
    '.yqe-qm-sum{margin:0 0 10px;font-size:13px;font-weight:800;color:#55687a;line-height:1.4}',
    '.yqe-qrbox{display:flex;justify-content:center;padding:10px;border-radius:18px;background:#fff;border:1.5px solid #e2dac9}',
    '#yqeQrCanvas{width:260px;height:260px;max-width:100%;height:auto;aspect-ratio:1/1;display:block;image-rendering:pixelated}',
    '.yqe-qrurl{margin:10px 0 0;padding:9px 11px;border-radius:11px;background:#eef2f6;border:1px solid #dbe3ea;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.45;color:#2c4054;word-break:break-all;max-height:78px;overflow:auto}',
    '.yqe-qm-actions{display:flex;gap:8px;margin-top:12px}',
    '.yqe-qm-actions .yqe-btn{flex:1 1 0;min-height:50px;font-size:15px;border-radius:14px}',
    '.yqe-qm-actions a.yqe-btn{text-decoration:none}',
    '.yqe-copy{flex:1 1 0;min-height:50px;border-radius:14px;border:2px solid #1d3a56;background:#fff;color:#17324c;font-family:inherit;font-size:15px;font-weight:900;cursor:pointer}',
    '.yqe-closebtn{flex:1 1 0;min-height:50px;border-radius:14px;border:0;background:linear-gradient(180deg,#24486a,#17324c);color:#fff8ea;font-family:inherit;font-size:15px;font-weight:900;cursor:pointer}',
    /* 교사용 인게임 재진입 버튼 */
    '#yqeFab{position:fixed;right:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:950;min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid rgba(224,168,69,.65);background:rgba(15,29,43,.9);color:#ffe9b8;font-family:"Pretendard","Pretendard Variable","Apple SD Gothic Neo","Noto Sans KR",sans-serif;font-size:13px;font-weight:900;letter-spacing:-.01em;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.35);display:inline-flex;align-items:center;gap:5px}',
    '#yqeFab[hidden]{display:none!important}',
    'html:not(.yqe-dev) .yqe-dev-only{display:none!important}',
    /* 게임 자체의 구석진 작은 교사 설정 버튼은 공통 게이트로 대체 */
    'html.yqe-teacher #btnTeacher{display:none!important}',
    'html.yqe-pupil .more-set,html.yqe-pupil #harborSet,html.yqe-pupil #playSet{display:none!important}',
    '@media (max-width:520px){',
    ' .yqe-card{padding:16px 15px 15px;border-radius:22px}',
    ' .yqe-head h1{font-size:20px}',
    ' .yqe-emoji{width:48px;height:48px;font-size:26px;border-radius:14px}',
    ' .yqe-head .yqe-logo{width:min(84%,290px)}',
    ' .yqe-card.pupil .yqe-head .yqe-logo{width:min(88%,290px)}',
    ' .yqe-field{gap:6px;margin-top:9px}',
    ' .yqe-flabel{flex:0 0 44px;padding-top:12px;font-size:13px}',
    ' .yqe-field.yqe-extra .yqe-flabel{flex:0 0 58px;font-size:12px}',
    ' .yqe-chip{min-height:46px;padding:0 12px;font-size:14.5px}',
    ' .yqe-hint{margin-left:50px}',
    ' .yqe-actions{gap:8px;margin-top:14px}',
    ' .yqe-btn{flex:1 1 100%;min-height:54px}',
    ' .yqe-btn.qr{order:1} .yqe-btn.go{order:2}',
    '}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('yqe-css')) return;
    var st = document.createElement('style');
    st.id = 'yqe-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ───────────── 단원 목록 (문항은행 API units 카탈로그) ───────────── */
  var unitCache = {}, unitPending = {};
  function fetchUnits(subject, grade, cb) {
    if (!subject || subject === 'all' || grade === 'all' || grade == null) { cb([]); return; }
    var key = subject + '|' + grade;
    if (unitCache[key]) { cb(unitCache[key]); return; }
    if (unitPending[key]) { unitPending[key].push(cb); return; }
    unitPending[key] = [cb];
    function done(list) {
      unitCache[key] = list || [];
      var cbs = unitPending[key] || []; delete unitPending[key];
      for (var i = 0; i < cbs.length; i++) { try { cbs[i](unitCache[key]); } catch (e) { } }
    }
    var bank = root.YSYSArcadeBank;
    if (!bank || typeof bank.questions !== 'function') { done([]); return; }
    var p;
    try {
      p = bank.questions({ subject: subject, grade: Number(grade), types: ['객관식', 'OX'], count: 1 });
    } catch (e) { done([]); return; }
    if (!p || typeof p.then !== 'function') { done([]); return; }
    p.then(function (res) {
      var units = (res && Array.isArray(res.units)) ? res.units.slice() : [];
      done(units);
    }, function () { done([]); });
  }
  function unitLabelOf(u) {
    if (!u) return '';
    return (u.semester ? u.semester + '학기 ' : '') + (u.unitNo != null ? u.unitNo + '단원 · ' : '') + (u.unitName || '');
  }
  function findUnit(subject, grade, unitId) {
    var key = subject + '|' + grade;
    var list = unitCache[key] || [];
    for (var i = 0; i < list.length; i++) if (list[i].unitId === unitId) return list[i];
    return null;
  }

  /* ───────────── QR 그리기 ───────────── */
  function drawQR(canvas, text) {
    if (!canvas || typeof root.qrcode !== 'function') return false;
    var q;
    try { q = root.qrcode(0, 'M'); q.addData(text, 'Byte'); q.make(); } catch (e) { return false; }
    var n = q.getModuleCount();
    var size = 560, quiet = 4;
    canvas.width = size; canvas.height = size;
    var g = canvas.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, size, size);
    var cell = Math.floor(size / (n + quiet * 2));
    if (cell < 1) cell = 1;
    var total = cell * n, off = Math.floor((size - total) / 2);
    g.fillStyle = '#0f1d2b';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(off + c * cell, off + r * cell, cell, cell);
    canvas.setAttribute('data-qr', text);
    canvas.setAttribute('data-qr-modules', String(n));
    return true;
  }

  /* ───────────── 설정 게이트 ───────────── */
  function init(opts) {
    opts = opts || {};
    var gameId = opts.gameId || 'arcade';
    var title = opts.title || 'Y 아케이드';
    var emoji = opts.emoji || '🎮';
    /* opts.logo — 생성형 타이포그래픽 타이틀 이미지(선택). 있으면 이모지+글자 대신 로고 그림을 보여 준다. */
    var logo = opts.logo ? String(opts.logo) : '';
    function headHTML(sub) {
      if (logo) {
        return '<div class="yqe-head has-logo">' +
          '<img class="yqe-logo" src="' + esc(logo) + '" alt="' + esc(title) + '">' +
          '<div class="yqe-head-tx"><h1 class="yqe-sr">' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' +
        '</div>';
      }
      return '<div class="yqe-head">' +
        '<div class="yqe-emoji" aria-hidden="true">' + esc(emoji) + '</div>' +
        '<div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' +
      '</div>';
    }
    var LS_KEY = LS_PREFIX + gameId;
    var EXTRAS = normExtraOptions(opts.extraOptions);
    function extraItem(group, v) { for (var i = 0; i < group.items.length; i++) if (group.items[i].v === String(v)) return group.items[i]; return null; }
    function extraBase() { var o = {}; for (var i = 0; i < EXTRAS.length; i++) o[EXTRAS[i].key] = EXTRAS[i].def; return o; }
    function extraMerge(base, src) { var o = base; if (!src || typeof src !== 'object') return o; for (var i = 0; i < EXTRAS.length; i++) { var g = EXTRAS[i], v = src[g.key]; if (v != null && extraItem(g, v)) o[g.key] = String(v); } return o; }
    function extraFromURL(base) {
      var o = base; if (!QS) return o;
      for (var i = 0; i < EXTRAS.length; i++) {
        var g = EXTRAS[i], v = QS.get(g.param); if (v == null) v = QS.get(g.key);
        if (v != null && extraItem(g, String(v).trim())) o[g.key] = String(v).trim();
      }
      return o;
    }

    injectCSS();
    document.documentElement.classList.toggle('yqe-teacher', !IS_PUPIL);
    document.documentElement.classList.toggle('yqe-pupil', IS_PUPIL);
    try { document.body && document.body.classList.add(IS_PUPIL ? 'yqe-pupil' : 'yqe-teacher'); } catch (e) { }

    var ur = readURLConfig();
    var cfg;

    if (IS_PUPIL) {
      cfg = { subject: 'all', grade: 'all', publisher: ALL_PUB, unit: '', unitName: '', class: '', extra: extraFromURL(extraBase()) };
      // 학생 링크에는 교사 로컬 저장값을 절대 섞지 않는다.
      if (ur.subject) cfg.subject = ur.subject;
      if (ur.grade != null) cfg.grade = ur.grade;
      if (ur.publisher) cfg.publisher = ur.publisher;
      if (ur.unit) cfg.unit = ur.unit;
      if (ur.unitName) cfg.unitName = ur.unitName;
      if (ur.class) cfg.class = ur.class;
    } else {
      var d = opts.defaults || {};
      cfg = {
        subject: 'math', grade: 5, publisher: ALL_PUB, unit: '', unitName: '', class: '', extra: extraMerge(extraBase(), d.extra)
      };
      if (normSubject(d.subject) && normSubject(d.subject) !== 'all') cfg.subject = normSubject(d.subject);
      if (normGrade(d.grade) && normGrade(d.grade) !== 'all') cfg.grade = normGrade(d.grade);
      if (d.publisher) cfg.publisher = normPublishers(d.publisher);
      if (d.unit) cfg.unit = String(d.unit);
      if (d.unitName) cfg.unitName = String(d.unitName);
      try {
        var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
        if (saved && typeof saved === 'object') {
          if (normSubject(saved.subject) && normSubject(saved.subject) !== 'all') cfg.subject = normSubject(saved.subject);
          if (normGrade(saved.grade) && normGrade(saved.grade) !== 'all') cfg.grade = normGrade(saved.grade);
          if (saved.publisher) cfg.publisher = normPublishers(saved.publisher);
          if (typeof saved.unit === 'string') cfg.unit = saved.unit;
          if (typeof saved.unitName === 'string') cfg.unitName = saved.unitName;
          if (typeof saved.class === 'string') cfg.class = saved.class;
          if (saved.extra) cfg.extra = extraMerge(cfg.extra, saved.extra);
        }
      } catch (e) { }
      if (ur.subject && ur.subject !== 'all') cfg.subject = ur.subject;
      if (ur.grade != null && ur.grade !== 'all') cfg.grade = ur.grade;
      if (ur.publisher) cfg.publisher = ur.publisher;
      if (ur.unit) { cfg.unit = ur.unit; cfg.unitName = ur.unitName || cfg.unitName || ''; }
      if (ur.class) cfg.class = ur.class;
      cfg.extra = extraFromURL(cfg.extra);
    }

    var startedOnce = false;
    var gate = document.createElement('div');
    gate.id = 'yqeGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-label', title + ' 수업 설정');
    document.body.appendChild(gate);

    var qrModal = document.createElement('div');
    qrModal.id = 'yqeQrModal';
    qrModal.hidden = true;
    document.body.appendChild(qrModal);

    var fab = null;
    if (!IS_PUPIL) {
      fab = document.createElement('button');
      fab.id = 'yqeFab'; fab.type = 'button'; fab.hidden = true;
      fab.innerHTML = '<span aria-hidden="true">⚙</span> 수업 설정';
      fab.title = '수업 설정'; fab.setAttribute('aria-label', '수업 설정 열기');
      fab.addEventListener('click', function () { openGate(); });
      document.body.appendChild(fab);
    }

    var prevOverflow = '';
    function lockScroll(on) {
      if (!document.body) return;
      if (on) { prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
      else { document.body.style.overflow = prevOverflow || ''; }
    }

    /* ── 교사 설정 카드 ── */
    function chipRow(kind, list) {
      var html = '';
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var on = (kind === 'subject') ? (cfg.subject === it.k)
          : (kind === 'grade') ? (String(cfg.grade) === String(it.k))
            : (String(cfg.publisher).split(',').indexOf(it.k) >= 0);
        html += '<button type="button" class="yqe-chip' + (kind === 'publisher' ? ' pub' : '') + (on ? ' on' : '') + '" data-kind="' + kind + '" data-v="' + esc(it.k) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(it.label) + '</button>';
      }
      return html;
    }
    function unitOptionsHTML(units, loading) {
      var list = units || [];
      var html = '<option value="">전체 단원 (선택 안 함)</option>';
      var has = false;
      for (var i = 0; i < list.length; i++) {
        var u = list[i];
        if (u.unitId === cfg.unit) has = true;
        html += '<option value="' + esc(u.unitId) + '" data-name="' + esc(u.unitName || '') + '"' + (u.unitId === cfg.unit ? ' selected' : '') + '>' + esc(unitLabelOf(u)) + '</option>';
      }
      if (cfg.unit && !has) {
        // 저장/URL 로 들어온 단원이 아직 목록에 없을 때도 선택을 유지한다.
        html += '<option value="' + esc(cfg.unit) + '" data-name="' + esc(cfg.unitName || '') + '" selected>' + esc(cfg.unitName || cfg.unit) + '</option>';
      }
      if (loading) html = '<option value="">단원 불러오는 중…</option>' + html;
      return html;
    }

    function renderTeacherGate() {
      var subjChips = chipRow('subject', SUBJECTS.map(function (s) { return { k: s.k, label: s.icon + ' ' + s.label }; }));
      var gradeChips = chipRow('grade', GRADES.map(function (g) { return { k: g, label: g + '학년' }; }));
      var pubChips = chipRow('publisher', PUBLISHERS);
      var extraHtml = '';
      for (var xi = 0; xi < EXTRAS.length; xi++) {
        var xg = EXTRAS[xi], chipsX = '';
        for (var xk = 0; xk < xg.items.length; xk++) {
          var xx = xg.items[xk], onx = String(cfg.extra[xg.key]) === xx.v;
          chipsX += '<button type="button" class="yqe-chip' + (onx ? ' on' : '') + '" data-kind="extra" data-ekey="' + esc(xg.key) + '" data-v="' + esc(xx.v) + '" aria-pressed="' + (onx ? 'true' : 'false') + '">' + esc(xx.label) + '</button>';
        }
        extraHtml += '<div class="yqe-field yqe-extra"><div class="yqe-flabel">' + esc(xg.label) + '</div><div class="yqe-opts" id="yqeExtraOpts_' + esc(xg.key) + '">' + chipsX + '</div></div>';
      }
      gate.innerHTML =
        '<div class="yqe-card">' +
          '<div class="yqe-top">' +
            '<div class="yqe-nav">' +
              '<a class="yqe-back sys" id="yqeToYSystem" href="../../" aria-label="Y 시스템으로 돌아가기">← Y 시스템</a>' +
              '<a class="yqe-back hub" id="yqeToArcade" href="../' + (location.search || '') + '" aria-label="Y 아케이드로 돌아가기">← 아케이드</a>' +
            '</div>' +
            '<button type="button" class="yqe-x" id="yqeClose" aria-label="닫기"' + (startedOnce ? '' : ' hidden') + '>✕</button>' +
          '</div>' +
          headHTML('학년·과목·단원을 고르고 게임을 시작하세요') +
          '<div class="yqe-field"><div class="yqe-flabel">과목</div><div class="yqe-opts" id="yqeSubjOpts">' + subjChips + '</div></div>' +
          '<div class="yqe-field"><div class="yqe-flabel">학년</div><div class="yqe-opts" id="yqeGradeOpts">' + gradeChips + '</div></div>' +
          '<div class="yqe-field"><div class="yqe-flabel">출판사</div><div class="yqe-opts" id="yqePubOpts">' + pubChips + '</div></div>' +
          '<div class="yqe-field"><div class="yqe-flabel">단원</div><div class="yqe-opts"><select class="yqe-unit" id="yqeUnitSel" aria-label="단원 선택">' + unitOptionsHTML(null, true) + '</select></div></div>' +
          '<div class="yqe-hint" id="yqeUnitHint"></div>' +
          extraHtml +
          '<div class="yqe-actions">' +
            '<button type="button" class="yqe-btn qr" id="yqeBtnQr"><span aria-hidden="true">📱</span> 학생 QR 띄우기</button>' +
            '<button type="button" class="yqe-btn go" id="yqeBtnStart"><span aria-hidden="true">▶</span> 게임 시작</button>' +
          '</div>' +
          '<div class="yqe-under">' +
            '<button type="button" class="yqe-linkbtn" id="yqeDetails"' + (typeof opts.openDetails === 'function' ? '' : ' hidden') + '>세부 설정 (시간·AI 등)</button>' +
            '<span class="yqe-mark">' + (IS_DEV ? 'dev=1' : '') + '</span>' +
          '</div>' +
        '</div>';
      bindTeacherGate();
      refreshUnitsUI(true);
    }

    function refreshUnitsUI(loading) {
      var sel = document.getElementById('yqeUnitSel');
      if (!sel) return;
      var subject = cfg.subject, grade = cfg.grade;
      if (subject === 'all' || grade === 'all') {
        sel.innerHTML = '<option value="">전체 단원 (선택 안 함)</option>';
        sel.disabled = true; sel.setAttribute('data-ready', '1');
        setUnitHint('과목과 학년을 고르면 단원을 고를 수 있어요.');
        return;
      }
      if (subject === 'kor') {
        sel.innerHTML = '<option value="">전체 단원 (국어는 준비 중)</option>' + (cfg.unit ? '<option value="' + esc(cfg.unit) + '" selected>' + esc(cfg.unitName || cfg.unit) + '</option>' : '');
        sel.disabled = !cfg.unit; sel.setAttribute('data-ready', '1');
        setUnitHint('국어 문항은 준비되는 대로 열려요.');
        return;
      }
      sel.disabled = false;
      var peek = fetchUnitsPeek(subject, grade);
      sel.setAttribute('data-unit-key', subject + '|' + grade);
      if (!peek) sel.removeAttribute('data-ready');
      /* 과목·학년이 바뀌는 순간 이전 목록을 비운다 — 다른 과목·학년 단원이 남아 잘못 선택되는 것을 막는다 */
      sel.innerHTML = unitOptionsHTML(peek || [], true);
      if (peek) { sel.setAttribute('data-ready', '1'); sel.value = cfg.unit || ''; }
      fetchUnits(subject, grade, function (units) {
        var s2 = document.getElementById('yqeUnitSel');
        if (!s2) return;
        if (cfg.subject !== subject || cfg.grade !== grade) return;
        s2.innerHTML = unitOptionsHTML(units, false);
        s2.value = cfg.unit || '';
        if (cfg.unit && s2.value !== cfg.unit) s2.value = cfg.unit;
        s2.setAttribute('data-ready', '1');
        setUnitHint(units.length ? ('단원 ' + units.length + '개 · 고르지 않으면 전체 단원') : '이 과목·학년은 단원 목록이 없어 전체 단원으로 진행돼요.');
      });
    }
    function fetchUnitsPeek(subject, grade) { return unitCache[subject + '|' + grade] || null; }
    function setUnitHint(t) { var h = document.getElementById('yqeUnitHint'); if (h) h.textContent = t || ''; }

    function bindTeacherGate() {
      gate.querySelectorAll('.yqe-chip').forEach(function (b) {
        b.addEventListener('click', function () {
          var kind = b.getAttribute('data-kind'), v = b.getAttribute('data-v');
          if (kind === 'subject') {
            if (cfg.subject !== v) { cfg.subject = v; cfg.unit = ''; cfg.unitName = ''; }
          } else if (kind === 'grade') {
            var g = Number(v);
            if (Number(cfg.grade) !== g) { cfg.grade = g; cfg.unit = ''; cfg.unitName = ''; }
          } else if (kind === 'publisher') {
            var cur = String(cfg.publisher || '').split(',').filter(Boolean);
            var i = cur.indexOf(v);
            if (i >= 0) { if (cur.length <= 1) return; cur.splice(i, 1); }
            else cur.push(v);
            cfg.publisher = normPublishers(cur.join(','));
          } else if (kind === 'extra') {
            var ek = b.getAttribute('data-ekey');
            if (ek) cfg.extra[ek] = v;
          }
          persistTeacher();
          // 선택 상태만 다시 칠한다(스크롤 유지).
          gate.querySelectorAll('.yqe-chip').forEach(function (x) {
            var kd = x.getAttribute('data-kind'), vv = x.getAttribute('data-v');
            var on = kd === 'subject' ? (cfg.subject === vv) : kd === 'grade' ? (String(cfg.grade) === String(vv)) : kd === 'extra' ? (String(cfg.extra[x.getAttribute('data-ekey')]) === vv) : (String(cfg.publisher).split(',').indexOf(vv) >= 0);
            x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          if (kind === 'subject' || kind === 'grade') refreshUnitsUI(false);
        });
      });
      var sel = document.getElementById('yqeUnitSel');
      if (sel) sel.addEventListener('change', function () {
        var v = sel.value || '';
        cfg.unit = v;
        var o = sel.options[sel.selectedIndex];
        cfg.unitName = (v && o) ? (o.getAttribute('data-name') || '') : '';
        persistTeacher();
      });
      var btnQr = document.getElementById('yqeBtnQr');
      if (btnQr) btnQr.addEventListener('click', function () { openQR(); });
      var btnStart = document.getElementById('yqeBtnStart');
      if (btnStart) btnStart.addEventListener('click', function () { startGame(); });
      var btnClose = document.getElementById('yqeClose');
      if (btnClose) btnClose.addEventListener('click', function () { closeGate(); });
      var btnDetails = document.getElementById('yqeDetails');
      if (btnDetails) btnDetails.addEventListener('click', function () {
        persistTeacher();
        closeGate();
        try { if (typeof opts.openDetails === 'function') opts.openDetails(); } catch (e) { }
      });
    }

    function persistTeacher() {
      if (IS_PUPIL) return;
      try { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (e) { }
    }

    /* ── 학생 배지 카드 ── */
    function pupilUnitText() {
      var lk = (cfg.subject !== 'all' && cfg.grade !== 'all') ? findUnit(cfg.subject, cfg.grade, cfg.unit) : null;
      if (lk) return unitLabelOf(lk);
      if (cfg.unitName) return cfg.unitName;
      if (cfg.unit) return cfg.unit;
      return '전체 단원';
    }
    function renderPupilGate() {
      var extraBadges = '';
      for (var xi = 0; xi < EXTRAS.length; xi++) {
        var xg = EXTRAS[xi], xit = extraItem(xg, cfg.extra[xg.key]);
        if (xit) extraBadges += '<span class="yqe-badge" data-extra="' + esc(xg.key) + '">' + esc(xit.badge || (xg.label + ' ' + xit.label)) + '</span>';
      }
      var badges =
        '<span class="yqe-badge grade">' + esc(gradeLabel(cfg.grade)) + '</span>' +
        '<span class="yqe-badge">' + esc(subjectIcon(cfg.subject) + ' ' + subjectLabel(cfg.subject)) + '</span>' +
        '<span class="yqe-badge unit" id="yqePupilUnit">📘 ' + esc(pupilUnitText()) + '</span>' +
        '<span class="yqe-badge">🏷 ' + esc(publisherLabel(cfg.publisher)) + '</span>' +
        extraBadges +
        (cfg.class ? '<span class="yqe-badge">🏫 ' + esc(cfg.class) + '</span>' : '');
      gate.innerHTML =
        '<div class="yqe-card pupil">' +
          '<div class="yqe-top">' +
            '<a class="yqe-back sys" href="../../" aria-label="Y 시스템으로 돌아가기">← Y 시스템</a>' +
            '<a class="yqe-back hub" href="../' + (location.search || '') + '" aria-label="Y 아케이드로 돌아가기">← 아케이드</a>' +
          '</div>' +
          '<div class="yqe-pbadge-k">선생님이 고른 오늘의 학습</div>' +
          headHTML('') +
          '<div class="yqe-badges">' + badges + '</div>' +
          '<button type="button" class="yqe-btn go" id="yqeBtnStart"><span aria-hidden="true">▶</span> 게임 시작</button>' +
          '<p class="yqe-pnote">설정 없이 바로 시작해요!</p>' +
        '</div>';
      var btn = document.getElementById('yqeBtnStart');
      if (btn) btn.addEventListener('click', function () { startGame(); });
      // 단원 번호·이름을 문항은행 목록에서 보충한다(URL unitName 은 API 용 순수 단원명).
      if (cfg.subject !== 'all' && cfg.grade !== 'all' && cfg.unit) {
        var elU = document.getElementById('yqePupilUnit');
        if (elU && unitCache[cfg.subject + '|' + cfg.grade]) elU.textContent = '📘 ' + pupilUnitText();
        fetchUnits(cfg.subject, cfg.grade, function () {
          var el = document.getElementById('yqePupilUnit');
          if (el) el.textContent = '📘 ' + pupilUnitText();
        });
      }
    }

    gate.addEventListener('click', function (e) { if (e.target === gate && startedOnce) closeGate(); });

    function openGate() {
      if (IS_PUPIL) { gate.hidden = false; lockScroll(true); return; }
      if (fab) fab.hidden = true;
      renderTeacherGate();
      gate.hidden = false;
      lockScroll(true);
    }
    function closeGate() {
      gate.hidden = true;
      lockScroll(false);
      if (fab && startedOnce && !IS_PUPIL) fab.hidden = false;
    }

    /* ── 학생 QR 모달 ── */
    function buildURL(c) {
      var base = location.href.split('#')[0].split('?')[0];
      base = base.replace(/index\.html$/, '');
      var q = new URLSearchParams();
      q.set('pupil', '1');
      q.set('subject', c.subject);
      q.set('grade', String(c.grade));
      q.set('publisher', c.publisher || ALL_PUB);
      if (c.unit) { q.set('unit', c.unit); if (c.unitName) q.set('unitName', c.unitName); }
      if (c.class) q.set('class', c.class);
      for (var xi = 0; xi < EXTRAS.length; xi++) { var g = EXTRAS[xi]; q.set(g.param, (c.extra && c.extra[g.key] != null) ? String(c.extra[g.key]) : g.def); }
      return base + '?' + q.toString();
    }

    function summaryText(c) {
      var parts = [];
      parts.push(gradeLabel(c.grade));
      parts.push(subjectLabel(c.subject));
      var lk = (c.subject !== 'all' && c.grade !== 'all') ? findUnit(c.subject, c.grade, c.unit) : null;
      var unitTxt = lk ? unitLabelOf(lk) : (c.unitName || c.unit || '전체 단원');
      parts.push(c.unit ? ('📘 ' + unitTxt) : '전체 단원');
      parts.push(publisherLabel(c.publisher));
      for (var xi = 0; xi < EXTRAS.length; xi++) { var g = EXTRAS[xi], it = extraItem(g, c.extra && c.extra[g.key]); parts.push(g.label + ' ' + (it ? it.label : '')); }
      return parts.join(' · ');
    }

    function openQR() {
      if (IS_PUPIL) return;
      var url = buildURL(cfg);
      qrModal.innerHTML =
        '<div class="yqe-qm" role="dialog" aria-modal="true" aria-label="학생 QR">' +
          '<div class="yqe-qm-head"><h2>📱 학생 QR</h2><button type="button" class="yqe-x" id="yqeQrX" aria-label="QR 닫기">✕</button></div>' +
          '<p class="yqe-qm-sum" id="yqeQrSum">' + esc(summaryText(cfg)) + '</p>' +
          '<div class="yqe-qrbox"><canvas id="yqeQrCanvas" width="560" height="560" role="img" aria-label="학생 접속 QR 코드"></canvas></div>' +
          '<div class="yqe-qrurl" id="yqeQrUrl">' + esc(url) + '</div>' +
          '<div class="yqe-qm-actions">' +
            '<button type="button" class="yqe-copy" id="yqeQrCopy">링크 복사</button>' +
            '<button type="button" class="yqe-closebtn" id="yqeQrClose">닫기</button>' +
          '</div>' +
        '</div>';
      qrModal.hidden = false;
      var cv = document.getElementById('yqeQrCanvas');
      var ok = drawQR(cv, url);
      if (!ok) { var box = document.querySelector('.yqe-qrbox'); if (box) box.innerHTML = '<p style="font-size:13px;font-weight:800;color:#a04a2a;padding:20px;text-align:center">QR 생성기를 불러오지 못했어요. 아래 주소를 복사해 주세요.</p>'; }
      api.lastQR = url;
      api.lastQRModules = ok ? Number(cv.getAttribute('data-qr-modules')) : 0;
      document.getElementById('yqeQrX').addEventListener('click', closeQR);
      document.getElementById('yqeQrClose').addEventListener('click', closeQR);
      document.getElementById('yqeQrCopy').addEventListener('click', function () {
        var btn = this;
        function done() { btn.textContent = '복사됨 ✓'; setTimeout(function () { btn.textContent = '링크 복사'; }, 1400); }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
          } else { fallbackCopy(url); done(); }
        } catch (e) { fallbackCopy(url); done(); }
      });
    }
    function fallbackCopy(text) {
      try {
        var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      } catch (e) { }
    }
    function closeQR() { qrModal.hidden = true; qrModal.innerHTML = ''; }
    qrModal.addEventListener('click', function (e) { if (e.target === qrModal) closeQR(); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !qrModal.hidden) { closeQR(); }
    });

    /* ── 시작 ── */
    function applyToGame() {
      try { if (typeof opts.apply === 'function') opts.apply(api.getConfig()); } catch (e) { try { console.warn('[YSYSArcadeEntry] apply 실패', e); } catch (e2) { } }
    }
    function startGame() {
      if (IS_PUPIL) {
        // 학생: URL 설정을 그대로 게임에 반영하고 바로 시작
        applyToGame();
        gate.hidden = true; lockScroll(false);
        api.started = true;
        try { if (typeof opts.start === 'function') opts.start(api.getConfig()); } catch (e) { try { console.warn('[YSYSArcadeEntry] start 실패', e); } catch (e2) { } }
        return;
      }
      persistTeacher();
      applyToGame();
      gate.hidden = true; lockScroll(false);
      startedOnce = true; api.started = true;
      if (fab) fab.hidden = false;
      try { if (typeof opts.start === 'function') opts.start(api.getConfig()); } catch (e) { try { console.warn('[YSYSArcadeEntry] start 실패', e); } catch (e2) { } }
    }

    var api = {
      version: VERSION,
      gameId: gameId,
      isPupil: IS_PUPIL,
      isDev: IS_DEV,
      started: false,
      lastQR: '',
      lastQRModules: 0,
      getConfig: function () { return JSON.parse(JSON.stringify(cfg)); },
      buildURL: function () { return buildURL(cfg); },
      openGate: function () { openGate(); },
      closeGate: function () { closeGate(); },
      openQR: function () { if (!gate.hidden) openQR(); },
      _start: startGame
    };

    if (IS_PUPIL) renderPupilGate(); else renderTeacherGate();
    gate.hidden = false;
    lockScroll(true);
    return api;
  }

  root.YSYSArcadeEntry = {
    version: VERSION,
    init: init,
    isPupil: IS_PUPIL,
    isDev: IS_DEV,
    normalizeSubject: normSubject,
    normalizePublisherList: normPublishers,
    buildParams: function (c) { c = c || {}; return { subject: c.subject || 'math', grade: c.grade || 5, publisher: c.publisher || ALL_PUB, unit: c.unit || '' }; }
  };
})(window);
