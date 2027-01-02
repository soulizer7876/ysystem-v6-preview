/* ============================================================================
 * games/_shared/arcade_client.js — Y 아케이드 중앙 문항 풀 공용 클라이언트 (`arcade-bank-v1`)
 *
 * 정본 API (Vercel, ysystem 저장소)
 *   POST /api/arcade/questions  { subject, grade, difficulty?, unit?, unit_name?, semester?, types?, count, excludeIds? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questions:[{ id, subject, grade, semester, unitId, unitNo,
 *         unitName?, type:'객관식'|'OX'|'단답형', difficulty:'하'|'중'|'상', text, answerMode:'choice'|'ox'|'text',
 *         choices:[{ id, text }], answerCheck?:{ alg:'sha256-v1', salt, hash } }],
 *         unit, unitName, units:[{ unitId, unitNo, unitName, semester }], count, poolTotal, poolAvailable, fallbackUsed }
 *     ※ 정답·해설·is_answer 는 내려오지 않는다.
 *   POST /api/arcade/check     { questionId, answer, sessionId?, attempt?, maxAttempts?, attemptToken? }
 *     → { ok, bank:'arcade-bank-v1', version:1, questionId, correct, firstTry, attempt, maxAttempts,
 *         canRetry, reveal:'solved'|'retry'|'final', explanation,
 *         correctAnswer, correctAnswerText, attemptToken }
 *
 * 즉시 채점 (`sha256-v1`) — 객관식·OX 문항은 서버 왕복 없이 0.01초 안에 판정한다.
 *   · 문항에 `answerCheck: { alg:'sha256-v1', salt, hash }` 가 있으면 Web Crypto 로
 *     `SHA-256( UTF-8( `${salt}:${normalizeChoiceKey(answer)}` ) )` 를 계산해 `hash` 와 비교한다.
 *   · normalizeChoiceKey(value) — ① Unicode NFC ② 모든 공백 제거 ③ 대문자
 *     ④ OX 표기 동치(○·ㅇ·true·맞다… → O, ×·false·아니다… → X).
 *     객관식은 `choice.id`(A~D) 를 보내는 것이 정석. 보기 본문을 보내도 같은 보기의 id 로 바꿔 해시한다.
 *   · `answerCheck` 가 없는 문항(단답형 `text`)이나 Web Crypto 를 쓸 수 없는 환경은 자동으로
 *     POST /api/arcade/check 로 폴백한다. 같은 문항을 다시 도전(retry)해도 같은 해시로 즉시 판정한다.
 *   · 즉시 채점 응답: { ok:true, local:true, questionId, correct, firstTry, attempt, maxAttempts,
 *     canRetry, reveal, explanation:'', correctAnswer, correctAnswerText, local:true }
 *     (해설은 응답에 없으므로 빈 문자열 — 해설이 필요하면 서버 채점 경로를 쓰면 된다.)
 *
 * 게임(별빛 서바이벌 · 슬라임 머지 · 보물 낚시왕)에 붙이는 순서
 *   1) HTML 에서 이 파일을 먼저 읽는다:  <script src="../_shared/arcade_client.js"></script>
 *   2) YSYSArcadeBank.configure({ baseUrl: 'https://ysystem-eight.vercel.app' });
 *      (같은 출처에서 서빙하면 baseUrl: '' — 기본값은 위 운영 주소)
 *   3) const r = await YSYSArcadeBank.nextQuestion({ subject: '수학', grade: 3 });
 *      r.ok 이면 r.question — subject 는 '수학'/'과학'/'사회'/'영어' 또는 'math'/'science'/'social'/'english'.
 *   4) 화면 그리기
 *      · answerMode 'choice' — question.choices(보기 {id,text})를 버튼으로. 답으로 보낼 값은 choice.id
 *      · answerMode 'ox'     — O / X 버튼. 답으로 보낼 값은 'O' 또는 'X'
 *      · answerMode 'text'   — 입력칸. 입력한 글자를 그대로
 *   5) const res = await YSYSArcadeBank.checkAnswer({ questionId: question.id, question, answer });
 *      · question(또는 answerCheck)을 함께 넘기면 answerCheck 가 있을 때 즉시 로컬 채점,
 *        없으면 자동으로 서버 POST /api/arcade/check 로 폴백한다. (questionId 만 넘기는 구버전 호출도 그대로 동작)
 *      · res.correct — 정답 여부
 *      · res.explanation — 1줄 해설(오답에도 내려온다)
 *      · res.canRetry 가 true 면 "한 번 더 도전" 버튼 → 같은 question.id 로 다시 checkAnswer()
 *        (attemptToken 을 헬퍼가 기억하므로 서버가 2번째 도전으로 센다)
 *      · res.reveal === 'final' 이면 res.correctAnswerText 로 최종 정답을 보여 준다
 *      · res.firstTry — 1번째 도전에서 맞혔는지(보상·기록용)
 *   6) 게임 내장 문항 형식 { q, choices[], a, ex } 를 쓰던 곳은 `a`·`ex` 대신 위 checkAnswer 응답을 쓴다.
 *      (중앙 문항에는 정답 index 가 없다 — 로컬 채점 금지)
 *
 * 세션·도전 상태
 *   · sessionId 는 익명 임의 문자열(개인정보 0). sessionStorage 에 유지한다(없으면 메모리).
 *   · 문항별 도전 횟수·attemptToken 도 sessionStorage 에 둔다(새로고침해도 재도전 상태 유지).
 *   · 실패해도 throw 하지 않고 { ok:false, code, message } 를 돌려준다 — 게임은 내장 문항으로 폴백하면 된다.
 *
 * v1.4.0 — 국어 지문(passage) 표시 공용 헬퍼 (알파 PR #60 · 마이그레이션 0082)
 *   · API 문항에 `passage: { id, title?, type?, text }` 가 있으면(국어 지문 트랙) 퀴즈 위에 지문 박스를 그린다.
 *   · passageOf(q)        정규화된 { id, title, type, text } 또는 null (text 가 공백뿐이면 null)
 *   · passageHTML(q)      지문 박스 HTML 문자열 또는 '' (passage 없으면 빈 문자열 — 기존 화면과 100% 동일)
 *   · renderPassage(el,q) el.innerHTML = passageHTML(q); el.hidden = !html.
 *   · injectPassageStyles(doc?)  <style id="ysys-passage-style"> 1회 주입.
 *   · 본문·제목·유형 모두 escapeHTML 처리(XSS 안전). 줄바꿈은 CSS white-space:pre-line 으로 살린다.
 *   · 색·최대높이는 게임 컨테이너의 CSS 변수로 조정:
 *       --ys-passage-bg · --ys-passage-border · --ys-passage-ink · --ys-passage-sub · --ys-passage-accent · --ys-passage-chip · --ys-passage-max
 *
 * v1.3.1 — 출판사 아이스크림 API 키 정합(알파 PR #57 · 마이그레이션 0075 `publishers.key` = 'icream')
 *   · 내부 UI·저장 키는 iscream 그대로, 서버로 보내는 publisher 파라미터만 ICREAM_API_KEY(기본 'icream')로 바꿔 보낸다.
 *   · 응답 문항의 출판사 메타(publisher·publisher_key·publisher_refs)는 iscream*·icream* 둘 다 아이스크림 별칭으로 인식.
 *   · 서버 계약이 다시 'iscream' 쪽으로 바뀌면 아래 ICREAM_API_KEY 한 줄만 바꾸면 된다.
 *
 * v1.3.0 — 5과목(kor·math·soc·sci·eng) + 출판사 3종(아이스크림·천재·공통) + 국어 전용 제약
 *   · 국어(kor): types=['객관식','OX'] 강제 · keyword_or_teacher 단답형 제외 · 짧은 지문 우선 정렬.
 *   · 출판사: iscream(아이스크림)·chunjae(천재)·common(공통) 3종만. 옛 chunjae_* → chunjae, 그 밖의 키는 버림.
 *   · 국어 미적재/0건 → code:'kor_not_ready' + 안내 문구(KOR_EMPTY_MESSAGE). 기존 4과목 동작은 그대로.
 *
 * v1.2 통합 — games/slime · crypto · fishing · survivor 가 모두 같은 파일을 읽는다.
 *   · 게임별 차이는 configure({ baseUrl, fetch, sessionId, storage, recentKey, prefetch }) 옵션으로만 둔다.
 *     예) recentKey: 'ysys.arcade.recentQids.fishing' / prefetch: { initial: 40, refillBelow: 12, maxUsed: 200, maxExclude: 300 }
 *     (기본값은 v1.2: initial 40 · refillBelow 12 · maxUsed 200 · maxExclude 300 · recentMax 200 · maxBatch 50)
 *   · sha256-v1 즉시 채점 · formatMathHTML() 세로 분수 · 오프라인(서버 실패) 폴백을 그대로 유지한다.
 *
 * v1.1 — 0ms 프리페치 큐 (과목·학년·단원·유형별)
 *   · prefetchWarm(options)   최초 40문항 선로드(이미 12문항 초과로 차 있으면 즉시 반환). 응답의 units 도 보관.
 *   · takeQuestion(options)   큐에서 **동기로 즉시 pop** → { ok:true, question, cached:true, queueLeft } | { ok:false, code:'empty' }.
 *                             꺼낸 뒤 잔량이 12문항 이하이면 백그라운드에서 비동기 자동 보충(초기 40 수준).
 *   · nextQuestion(options)   큐에 문항이 있으면 Promise.resolve(마이크로태스크)로 즉시 반환 + 백그라운드 보충,
 *                             큐가 비었으면 선로드/inflight 를 기다렸다가 꺼낸다. (기존 API 그대로 호환)
 *   · prefetchState(options)  { key, count, inflight, used, hits, misses, refills, lastStatus, units }
 *   · clearPrefetch(options?) 해당 key(또는 전체) 큐를 비운다.
 *   · 낸 문항 id 는 key 별 used 에 쌓고, configure({ recentKey }) 의 localStorage 에 최근 200개를 남겨
 *     다음 보충 요청의 excludeIds(최대 300개)로 보낸다(중복 출제 방지 · 새 판에서도 반복 완화).
 *
 * v1.1 — 초등학생용 세로 분수·수학 표기 렌더러 (DB 문항 풀은 그대로, 프론트 렌더링만 변환)
 *   · formatMathHTML(rawText)  HTML escape 선행(XSS 안전) → 수학 표기 변환 후 HTML 문자열 반환.
 *       - 대분수 `2 3/4`, `2와 3/4`, `3과 2/5` → <span class="ys-mixed"><span class="ys-whole">2</span><span class="ys-frac">…
 *       - 진분수·가분수 `3/4`, `7/5`, `12/15` → <span class="ys-frac"><span class="ys-num">3</span><span class="ys-den">4</span></span>
 *       - 유니코드 분수 ½ ⅓ ⅔ ¼ ¾ ⅕ … → 같은 세로 분수. `1½` → 대분수.
 *       - 초등 보조: cm2→cm², m2→m², cm3→cm³, m3→m³, km2/km3, 숫자 사이 `*`→` × `.
 *       - 오탐 방지: O/X·A/B·URL·2026/12/30·1/2/3·12/30(수)·km/h·m/s·g/cm³·3개/4명 은 그대로 둔다.
 *   · injectMathStyles(doc?)  <style id="ysys-math-style"> 1회 주입(세로 분수 CSS: 2px 가로선, 0.82em 분자/분모, vertical-align:middle).
 * ========================================================================== */
(function (root) {
  'use strict';

  /* 출판사 아이스크림 API 키 — 알파 PR #57(0075_school_years_publishers_catalog.sql)의 publishers.key 기준은 'icream'.
   * 내부 키·UI·저장값은 'iscream'으로 두고, API 로 나가는 publisher 파라미터에서만 이 값으로 바꾼다.
   * 서버가 다시 'iscream'을 쓰게 되면 이 한 줄만 'iscream'으로 바꾸면 된다(양쪽 별칭 모두 인식). */
  var ICREAM_API_KEY = 'icream';

  var SPEC = {
    bank: 'arcade-bank-v1',
    version: 1,
    defaultBaseUrl: 'https://ysystem-eight.vercel.app',
    paths: { questions: '/api/arcade/questions', check: '/api/arcade/check' },
    /* v1.3.0 — 5과목 개방(kor·math·soc·sci·eng) + 출판사 3종(아이스크림·천재·공통) + 국어 제약 */
    subjectCodes: ['kor', 'math', 'soc', 'sci', 'eng'],
    subjectLabels: { kor: '국어', math: '수학', soc: '사회', sci: '과학', eng: '영어' },
    subjectIcons: { kor: '\uD83D\uDCD6', math: '\uD83E\uDDEE', soc: '\uD83C\uDF0F', sci: '\uD83D\uDD2C', eng: '\uD83D\uDD24' },
    subjectApi: { kor: 'kor', math: 'math', soc: 'social', sci: 'science', eng: 'english' },
    /* API 응답·과목 표시 이름(기존 4과목 코드 포함) */
    subjects: { kor: '국어', math: '수학', science: '과학', social: '사회', english: '영어' },
    publishers: [
      { key: 'iscream', label: '아이스크림', icon: '\uD83C\uDF66' },   /* 내부 키 — API 전송 시 ICREAM_API_KEY 로 변환 */
      { key: 'chunjae', label: '천재', icon: '\uD83D\uDCD8' },
      { key: 'common', label: '공통', icon: '\uD83E\uDD1D' }
    ],
    publisherKeys: ['iscream', 'chunjae', 'common'],
    kor: { types: ['객관식', 'OX'], excludeAutoGradeModes: ['keyword_or_teacher'], shortPassageMaxChars: 220 },
    answerCheckAlg: 'sha256-v1'
  };
  var KOR_EMPTY_MESSAGE = '\uD83D\uDCD6 국어 문항은 아직 아케이드 문항 은행에 준비 중이에요. 지금은 수학·과학·사회·영어로 즐길 수 있어요.';
  var KOR_FILTERED_EMPTY_MESSAGE = '국어 문항 중 아케이드에 쓸 수 있는 객관식·OX 문항이 아직 없어요. 잠시 후 다시 불러와 주세요.';

  var OX_TRUE = { 'O': 1, '○': 1, 'ㅇ': 1, 'TRUE': 1, 'T': 1, 'YES': 1, '맞다': 1, '맞음': 1, '예': 1 };
  var OX_FALSE = { 'X': 1, '×': 1, 'FALSE': 1, 'F': 1, 'NO': 1, '아니다': 1, '틀림': 1, '아니오': 1, '아니요': 1 };

  /** 정답·선택 키 정규화 — 서버 src/lib/arcade/answer_check.ts normalizeChoiceKey 와 1:1 같은 규칙. */
  function normalizeChoiceKey(value) {
    var s = String(value === undefined || value === null ? '' : value);
    try { if (typeof s.normalize === 'function') s = s.normalize('NFC'); } catch { /* 구형 환경 */ }
    s = s.replace(/\s+/g, '').toUpperCase();
    if (Object.prototype.hasOwnProperty.call(OX_TRUE, s)) return 'O';
    if (Object.prototype.hasOwnProperty.call(OX_FALSE, s)) return 'X';
    return s;
  }

  function subtleAvailable() {
    return !!(root.crypto && root.crypto.subtle && typeof root.crypto.subtle.digest === 'function'
      && typeof root.TextEncoder === 'function');
  }

  function isAnswerCheck(v) {
    return !!(v && typeof v === 'object' && v.alg === SPEC.answerCheckAlg
      && typeof v.salt === 'string' && v.salt.length >= 8
      && typeof v.hash === 'string' && /^[0-9a-fA-F]{64}$/.test(v.hash));
  }

  /** SHA-256(UTF-8(text)) → 소문자 hex 64자. Web Crypto 불가면 null Promise. */
  function sha256Hex(text) {
    if (!subtleAvailable()) return Promise.resolve(null);
    try {
      var bytes = new root.TextEncoder().encode(text);
      return root.crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
        var arr = new Uint8Array(buf), out = '';
        for (var i = 0; i < arr.length; i++) out += ('0' + arr[i].toString(16)).slice(-2);
        return out;
      }).catch(function () { return null; });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  /** 객관식: 보기 id(대소문자·공백 무시) 또는 보기 본문 → 보기 id 정규화 키 */
  function resolveChoiceKey(question, answer) {
    var key = normalizeChoiceKey(answer);
    if (!question || question.answerMode !== 'choice' || !Array.isArray(question.choices)) return key;
    var byText = null;
    for (var i = 0; i < question.choices.length; i++) {
      var c = question.choices[i];
      if (!c || c.id === undefined || c.id === null) continue;
      var cid = normalizeChoiceKey(c.id);
      if (cid === key) return cid;
      if (byText === null && c.text !== undefined && normalizeChoiceKey(c.text) === key) byText = cid;
    }
    return byText !== null ? byText : key;
  }

  function findCorrectChoice(check, question) {
    if (!question || !Array.isArray(question.choices) || question.choices.length === 0) return Promise.resolve(null);
    var list = [], hashes = [];
    for (var i = 0; i < question.choices.length; i++) {
      var c = question.choices[i];
      if (!c || c.id === undefined || c.id === null) continue;
      list.push(c);
      hashes.push(sha256Hex(check.salt + ':' + normalizeChoiceKey(c.id)));
    }
    if (list.length === 0) return Promise.resolve(null);
    return Promise.all(hashes).then(function (got) {
      var target = String(check.hash).toLowerCase();
      for (var j = 0; j < got.length; j++) {
        if (got[j] && got[j] === target) return list[j];
      }
      return null;
    });
  }


  /* ==========================================================================
   * v1.3.0 — 5과목(kor·math·soc·sci·eng) + 출판사 3종 + 국어 전용 규칙
   *   · 과목 표시: SUBJECT_CODES / SUBJECT_LABELS / SUBJECT_ICONS, API 전송 과목은 subjectApi 매핑.
   *   · 출판사: 아이스크림(iscream) · 천재(chunjae) · 공통(common) 3종만 노출.
   *       - 천재 계열 옛 키(chunjae_ham·chunjae_jung·chunjae_han·chunjae_kim …) → chunjae
   *       - 아이스크림 계열 옛 키(iscream_*·icream_*) → 내부 키 iscream (API 전송 시 ICREAM_API_KEY)
   *       - 공통 → common / 그 밖의 출판사 키는 버린다(null).
   *       - 문항에 출판사 메타가 없으면(현재 4과목 문항 등) 필터를 통과시켜 기존 동작 회귀 0.
   *   · 국어(kor) 제약: types=['객관식','OX'] 강제 · keyword_or_teacher 단답형 제외 ·
   *       짧은 지문(track='short' 또는 짧은 passage ≤220자) 우선 정렬.
   *   · 국어 실시간 API 0건/미적재(invalid_subject·not_found·빈 배열) → 안전한 안내 코드(kor_not_ready).
   * ========================================================================== */
  var SUBJECT_ALIASES = {
    kor: 'kor', korean: 'kor', '국어': 'kor',
    math: 'math', mathematics: 'math', '수학': 'math',
    soc: 'soc', social: 'soc', '사회': 'soc',
    sci: 'sci', science: 'sci', '과학': 'sci',
    eng: 'eng', english: 'eng', '영어': 'eng'
  };

  /** 과목(코드·영문·한글) → 5과목 로컬 코드(kor·math·soc·sci·eng), 모르면 null */
  function normalizeSubject(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase();
    if (!s) return null;
    return Object.prototype.hasOwnProperty.call(SUBJECT_ALIASES, s) ? SUBJECT_ALIASES[s] : null;
  }
  /** 5과목 로컬 코드 → API 전송 과목 코드(kor·math·social·science·english). 모르면 원래 값. */
  function apiSubject(value) {
    var c = normalizeSubject(value);
    if (c) return SPEC.subjectApi[c];
    return value;
  }
  function isKoreanSubject(value) { return normalizeSubject(value) === 'kor'; }
  function subjectLabel(code, withIcon) {
    var c = normalizeSubject(code);
    var label = c ? SPEC.subjectLabels[c] : (SPEC.subjects[code] || code || '');
    if (withIcon && c) return SPEC.subjectIcons[c] + ' ' + label;
    return label;
  }
  function subjectIcon(code) {
    var c = normalizeSubject(code);
    return c ? SPEC.subjectIcons[c] : '';
  }

  var PUBLISHER_ALIASES = {
    iscream: 'iscream', icream: 'iscream', '아이스크림': 'iscream', '아이스크림미디어': 'iscream',
    chunjae: 'chunjae', '천재': 'chunjae', '천재교육': 'chunjae', '천재교과서': 'chunjae',
    common: 'common', '공통': 'common', '공통문항': 'common', '공통과목': 'common'
  };

  /** 출판사 키 하나 → iscream|chunjae|common (옛 천재 계열 chunjae_* → chunjae, iscream*·icream* → iscream). 그 밖의 키는 null(버림). */
  function normalizePublisher(value) {
    var s = String(value === undefined || value === null ? '' : value).trim().toLowerCase().replace(/\s+/g, '');
    if (!s) return null;
    if (s === 'all' || s === '전체') return 'all';
    if (Object.prototype.hasOwnProperty.call(PUBLISHER_ALIASES, s)) return PUBLISHER_ALIASES[s];
    if (s.indexOf('chunjae') === 0) return 'chunjae';
    if (s.indexOf('iscream') === 0) return 'iscream';
    if (s.indexOf('icream') === 0) return 'iscream';   /* 알파 0075 publishers.key(icream) 정합 */
    if (s.indexOf('common') === 0) return 'common';
    return null;
  }
  /** 내부 출판사 키(iscream|chunjae|common) → API 전송 키. 아이스크림만 ICREAM_API_KEY 로 바꾼다. */
  function apiPublisherKey(key) {
    return key === 'iscream' ? ICREAM_API_KEY : key;
  }
  /** 출판사 선택값(배열·쉼표 문자열) → API 전송용 publisher 문자열(정규 순서, 아이스크림→ICREAM_API_KEY). 비면 ''. */
  function apiPublisherParam(value) {
    if (value === undefined || value === null || value === '') return '';
    var list = normalizePublisherList(value), out = [];
    for (var i = 0; i < list.length; i++) out.push(apiPublisherKey(list[i]));
    return out.join(',');
  }
  /** 출판사 선택값(배열·쉼표 문자열) → 3종 키 배열(정규 순서). 비었거나 'all' 이면 3종 전체. */
  function normalizePublisherList(value) {
    var raw = [];
    if (Array.isArray(value)) raw = value.slice();
    else if (typeof value === 'string') raw = value.split(',');
    else if (value && typeof value === 'object') raw = [value.publisher || value.key || ''];
    var picked = {}, all = false, i;
    for (i = 0; i < raw.length; i++) {
      var k = normalizePublisher(raw[i]);
      if (!k) continue;
      if (k === 'all') { all = true; continue; }
      picked[k] = true;
    }
    if (all) return SPEC.publisherKeys.slice();
    var out = [];
    for (i = 0; i < SPEC.publisherKeys.length; i++) if (picked[SPEC.publisherKeys[i]]) out.push(SPEC.publisherKeys[i]);
    return out;
  }
  function publisherLabel(key) {
    for (var i = 0; i < SPEC.publishers.length; i++) if (SPEC.publishers[i].key === key) return SPEC.publishers[i].label;
    return '';
  }
  function publisherDefaults() { return SPEC.publisherKeys.slice(); }

  function effectiveTypes(options) {
    var o = options || {};
    if (isKoreanSubject(o.subject)) return SPEC.kor.types.slice();
    return o.types;
  }

  /** 출판사 메타 추출 — 단일 키/배열/객체(publisherRefs) 모두 지원. 메타가 없으면 null. */
  function publisherKeysOf(q) {
    if (!q || typeof q !== 'object') return null;
    var raw = null;
    var keys = ['publisher', 'publisher_key', 'publisherKey', 'publisher_refs', 'publisherRefs'];
    for (var i = 0; i < keys.length; i++) {
      var v = q[keys[i]];
      if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)) { raw = v; break; }
    }
    if (raw === null) return null;
    var list = [];
    if (typeof raw === 'string') list = raw.split(/[,;|]/);
    else if (Array.isArray(raw)) list = raw.slice();
    else if (typeof raw === 'object') {
      for (var k in raw) if (Object.prototype.hasOwnProperty.call(raw, k) && raw[k] !== false && raw[k] !== null && raw[k] !== undefined) list.push(typeof raw[k] === 'string' ? raw[k] : k);
    }
    var out = [], seen = {};
    for (var j = 0; j < list.length; j++) {
      var item = list[j];
      var val = (item && typeof item === 'object') ? (item.publisher_key || item.key || item.publisher || item.name || '') : item;
      var n = normalizePublisher(val);
      if (!n || n === 'all') continue;
      if (!seen[n]) { seen[n] = true; out.push(n); }
    }
    return out;
  }

  function questionPublisherAllowed(q, selected) {
    if (!selected || !selected.length) return false;
    var keys = publisherKeysOf(q);
    if (keys === null) return true;         /* 출판사 메타 없음(기존 4과목 등) → 통과(회귀 0) */
    if (keys.length === 0) return false;    /* 옛 기타 출판사 키만 있음 → 버림 */
    /* 교과서 출판사를 고르면 '공통'(출판사 무관) 문항도 함께 나온다. '공통'만 고르면 공통만. */
    var allow = selected.slice();
    if ((selected.indexOf('iscream') >= 0 || selected.indexOf('chunjae') >= 0) && allow.indexOf('common') < 0) allow.push('common');
    for (var i = 0; i < keys.length; i++) if (allow.indexOf(keys[i]) >= 0) return true;
    return false;
  }

  /** 국어 아케이드 허용 문항 — 단답형·keyword_or_teacher 제외(객관식·OX만). */
  function isKorArcadeAllowed(q) {
    if (!q || typeof q !== 'object') return false;
    var type = String(q.type || q.questionType || '').trim();
    if (type === '단답형' || type === '단답' || type === 'text') return false;
    var mode = String(q.answerMode || q.answer_mode || '').toLowerCase();
    if (mode === 'text' || mode === 'short_answer' || mode === '단답형') return false;
    var gradeMode = String(q.autoGradeMode || q.auto_grade_mode || q.autoGrade || '').toLowerCase();
    if (SPEC.kor.excludeAutoGradeModes.indexOf(gradeMode) >= 0) return false;
    var tag = String(q.learningTag || q.learning_tag || q.learningPurposeTag || q['학습 목적 태그'] || '');
    if (tag.indexOf('keyword_or_teacher') >= 0) return false;
    return true;
  }

  function passageCharsOf(q) {
    q = q || {};
    var chars = Number(q.passageChars || q.passage_chars || q.passageLength || q.passage_len || q.passageLengthChars || 0);
    if (!chars && typeof q.passage === 'string') chars = q.passage.length;
    if (!chars && typeof q.passageText === 'string') chars = q.passageText.length;
    return chars > 0 ? chars : 0;
  }
  function shortPassageScore(q) {
    var track = String(q.track || q.passageTrack || q.passage_track || '').toLowerCase();
    if (track === 'short') return 0;
    if (q.shortPassage === true || q.short_passage === true || q.hasPassage === false || q.has_passage === false) return 0;
    var chars = passageCharsOf(q);
    if (chars > 0) return chars <= SPEC.kor.shortPassageMaxChars ? 1 : 2;
    if (track === 'passage') return 2;
    return 2;
  }

  /** 국어 우선 정렬 — 짧은 지문(track='short'·짧은 passage≤220자) 먼저, 긴 지문은 짧은 순. 메타가 없으면 순서 유지. */
  function preferShortPassage(questions) {
    var arr = Array.isArray(questions) ? questions.slice() : [];
    var hasMeta = false;
    for (var i = 0; i < arr.length; i++) {
      var q = arr[i] || {};
      if (q.track || q.passageTrack || q.passage_track || q.shortPassage === true || q.hasPassage === false || q.passageChars || q.passage_chars || q.passageLength || q.passage) { hasMeta = true; break; }
    }
    if (!hasMeta) return arr;
    var scored = arr.map(function (q, idx) {
      var text = String((q && (q.text || q.stem || q.q)) || '');
      return { q: q, idx: idx, score: shortPassageScore(q || {}), chars: passageCharsOf(q || {}), len: text.length };
    });
    scored.sort(function (a, b) {
      if (a.score !== b.score) return a.score - b.score;
      if (a.score === 1 && a.chars !== b.chars) return a.chars - b.chars;
      if (a.score !== 2 && a.len !== b.len) return a.len - b.len;
      if (a.score === 2 && a.chars !== b.chars) return a.chars - b.chars;
      return a.idx - b.idx;
    });
    return scored.map(function (s) { return s.q; });
  }

  /**
   * 문항 배열 정리 — 출판사 선택 필터 + 국어 규칙(단답형·keyword_or_teacher 제외, 짧은 지문 우선).
   * options: { subject, publisher }
   */
  function filterArcadeQuestions(questions, options) {
    options = options || {};
    var arr = Array.isArray(questions) ? questions.filter(function (q) { return !!q; }) : [];
    var hasPublisherOption = options.publisher !== undefined && options.publisher !== null && options.publisher !== '';
    if (hasPublisherOption) {
      var selected = normalizePublisherList(options.publisher);
      arr = arr.filter(function (q) { return questionPublisherAllowed(q, selected); });
    }
    if (isKoreanSubject(options.subject)) {
      arr = arr.filter(isKorArcadeAllowed);
      arr = preferShortPassage(arr);
    }
    return arr;
  }

  /** API 요청 옵션 → 전송 body. 국어는 types 강제, publisher는 3종 정규 키만 쉼표로. */
  function buildQueryParams(options, count) {
    options = options || {};
    var subjLocal = normalizeSubject(options.subject);
    var out = {
      subject: subjLocal ? SPEC.subjectApi[subjLocal] : options.subject,
      grade: options.grade,
      difficulty: options.difficulty,
      unit: options.unit,
      unitName: options.unitName,
      semester: options.semester,
      types: effectiveTypes(options),
      count: count !== undefined ? count : (options.count || 5)
    };
    if (options.publisher !== undefined && options.publisher !== null && options.publisher !== '') {
      var pub = apiPublisherParam(options.publisher);   /* 아이스크림 → ICREAM_API_KEY(icream) */
      if (pub) out.publisher = pub;
    }
    if (options.excludeIds !== undefined) out.excludeIds = options.excludeIds;
    return out;
  }

  /** 응답 정리 — 국어 미적재(invalid_subject·not_found)·필터 후 0건을 안전한 안내 코드로 바꾼다. */
  function normalizeBankResponse(data, options) {
    if (!data || typeof data !== 'object') return data;
    var kor = isKoreanSubject(options && options.subject);
    if (data.ok !== true) {
      if (kor) {
        var code = String(data.code || '');
        if (code === 'invalid_subject' || code === 'not_found' || code === 'empty' || code === 'invalid_unit_name' || code === 'invalid_grade') {
          return { ok: false, bank: SPEC.bank, version: SPEC.version, subject: 'kor', code: 'kor_not_ready', message: KOR_EMPTY_MESSAGE, questions: [], units: [], count: 0, poolTotal: 0, poolAvailable: 0 };
        }
      }
      return data;
    }
    if (!Array.isArray(data.questions)) return data;
    var rawCount = data.questions.length;
    var filtered = filterArcadeQuestions(data.questions, options || {});
    var out = {};
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) out[k] = data[k];
    out.questions = filtered;
    out.count = filtered.length;
    if (kor && filtered.length === 0) {
      out.ok = false;
      out.subject = 'kor';
      out.code = rawCount > 0 ? 'kor_filtered_empty' : 'kor_not_ready';
      out.message = rawCount > 0 ? KOR_FILTERED_EMPTY_MESSAGE : KOR_EMPTY_MESSAGE;
      out.units = Array.isArray(data.units) ? data.units : [];
      return out;
    }
    return out;
  }

  var SESSION_KEY = 'ysys.arcade.bank.session.v1';
  var ATTEMPTS_KEY = 'ysys.arcade.bank.attempts.v1';

  var cfg = {
    baseUrl: SPEC.defaultBaseUrl,
    fetchImpl: null,
    sessionId: null,
    storage: undefined
  };
  var mem = {};
  var attempts = null;
  var queue = [];
  var usedIds = [];
  var loaded = false;

  function defaultFetch() {
    if (typeof root.fetch === 'function') return root.fetch.bind(root);
    return null;
  }

  function storage() {
    if (cfg.storage === null) return null;
    if (cfg.storage && typeof cfg.storage.getItem === 'function') return cfg.storage;
    try {
      if (root.sessionStorage) return root.sessionStorage;
    } catch { /* 접근 금지 환경 */ }
    return null;
  }

  function storeGet(key) {
    var s = storage();
    if (s) {
      try { var v = s.getItem(key); if (v !== null && v !== undefined) return v; } catch { /* 무시 */ }
    }
    return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
  }

  function storeSet(key, value) {
    mem[key] = value;
    var s = storage();
    if (s) {
      try { s.setItem(key, value); } catch { /* 무시 */ }
    }
  }

  function randomId() {
    var rnd = '';
    try {
      if (root.crypto && typeof root.crypto.getRandomValues === 'function') {
        var buf = new Uint8Array(6);
        root.crypto.getRandomValues(buf);
        for (var i = 0; i < buf.length; i++) rnd += ('0' + buf[i].toString(16)).slice(-2);
      }
    } catch { /* 무시 */ }
    if (!rnd) rnd = Math.random().toString(36).slice(2, 10);
    return 'arcade-' + Date.now().toString(36) + '-' + rnd;
  }

  function ensureSession() {
    if (cfg.sessionId) return cfg.sessionId;
    var existing = storeGet(SESSION_KEY);
    if (!existing || !/^[A-Za-z0-9_.:-]{1,64}$/.test(existing)) {
      existing = randomId();
      storeSet(SESSION_KEY, existing);
    }
    cfg.sessionId = existing;
    return cfg.sessionId;
  }

  function loadAttempts() {
    if (loaded) return;
    loaded = true;
    attempts = {};
    var raw = storeGet(ATTEMPTS_KEY);
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) attempts = parsed;
    } catch { attempts = {}; }
  }

  function saveAttempts() {
    var out = {};
    for (var key in attempts) {
      if (!Object.prototype.hasOwnProperty.call(attempts, key)) continue;
      var item = attempts[key];
      if (item && (item.attempt || item.token)) out[key] = item;
    }
    storeSet(ATTEMPTS_KEY, JSON.stringify(out));
  }

  function trimBase(url) {
    return String(url || '').replace(/\/+$/, '');
  }

  function endpoint(path) {
    return trimBase(cfg.baseUrl) + path;
  }

  function postJson(path, body) {
    var doFetch = cfg.fetchImpl || defaultFetch();
    if (!doFetch) {
      return Promise.resolve({ ok: false, bank: SPEC.bank, code: 'network_error', message: 'fetch 를 쓸 수 없습니다.' });
    }
    var payload = {};
    for (var key in body) {
      if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined && body[key] !== null) {
        payload[key] = body[key];
      }
    }
    return doFetch(endpoint(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (data && typeof data === 'object') {
          if (res.ok) return data;
          if (data.ok === false) return data;
        }
        return {
          ok: false,
          bank: SPEC.bank,
          code: (data && data.code) || (res.ok ? 'invalid_response' : 'network_error'),
          message: (data && data.message) || ('문항 서버 오류 (' + res.status + ')')
        };
      });
    }).catch(function () {
      return { ok: false, bank: SPEC.bank, code: 'network_error', message: '문항 서버에 연결하지 못했습니다.' };
    });
  }

  /* 제외 목록 합치기 — 뒤에 올수록 최신. 최근 것부터 최대 maxExclude(300)개를 남긴다. */
  function mergeExclude(a, b, c) {
    var all = (a || []).concat(b || [], c || []);
    var out = [];
    var seen = {};
    for (var i = all.length - 1; i >= 0; i--) {
      var id = all[i];
      if (typeof id !== 'string' || !id || seen[id]) continue;
      if (!/^[A-Za-z0-9_.:-]{1,80}$/.test(id)) continue;
      seen[id] = true;
      out.push(id);
      if (out.length >= PREFETCH.maxExclude) break;
    }
    out.reverse();
    return out;
  }

  /* ==========================================================================
   * 0ms 프리페치 큐 (v1.2)
   *   key = 과목|학년|단원|단원명|학기|난이도|유형  → key 별 대기열·사용목록을 따로 둔다.
   *   · 최초 40문항 선로드(initial 40 · 배치 최대 50) · 잔량 12 이하에서 자동 보충(refillBelow 12)
   *   · 최근 푼 문항 ID 는 localStorage[recentKey] 에 최대 200개 보관 → 다음 배치 요청 excludeIds(최대 300)로 전달
   *   · 풀 전체가 제외 목록에 걸려 빈 응답이 오면 최근 목록·사용 목록을 한 번 비우고 재요청(순환)
   * ========================================================================== */
  var PREFETCH = { initial: 40, refillBelow: 12, maxUsed: 200, maxExclude: 300, recentMax: 200, maxBatch: 50, maxStores: 4, failCooldownMs: 8000 };
  var pq = {};
  var pqOrder = [];
  var recentKey = null;
  var recentPersist = [];

  function loadRecentPersist() {
    recentPersist = [];
    if (!recentKey) return;
    try {
      var raw = root.localStorage ? root.localStorage.getItem(recentKey) : null;
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) recentPersist = arr.filter(function (x) { return typeof x === 'string' && x; }).slice(-PREFETCH.recentMax);
    } catch (e) { recentPersist = []; }
  }
  function saveRecentPersist() {
    if (!recentKey) return;
    try { root.localStorage.setItem(recentKey, JSON.stringify(recentPersist.slice(-PREFETCH.recentMax))); } catch (e) { /* 저장 실패는 무시 */ }
  }
  function rememberRecent(id) {
    if (!recentKey || typeof id !== 'string' || !id) return;
    var i = recentPersist.indexOf(id);
    if (i >= 0) recentPersist.splice(i, 1);
    recentPersist.push(id);
    if (recentPersist.length > PREFETCH.recentMax) recentPersist = recentPersist.slice(-PREFETCH.recentMax);
    saveRecentPersist();
  }
  function clearRecentPersist() {
    recentPersist = [];
    try { if (recentKey && root.localStorage) root.localStorage.removeItem(recentKey); } catch (e) { /* 무시 */ }
  }

  function prefetchKey(options) {
    var o = options || {};
    var effTypes = effectiveTypes(o);
    var types = Array.isArray(effTypes) ? effTypes.slice().sort().join(',') : String(effTypes || '');
    var pub = (o.publisher !== undefined && o.publisher !== null && o.publisher !== '') ? normalizePublisherList(o.publisher).join(',') : '';
    var subj = normalizeSubject(o.subject) || String(o.subject || '');
    return [subj, Number(o.grade || 0), String(o.unit || ''), String(o.unitName || ''),
      String(o.semester || ''), String(o.difficulty || ''), types, pub].join('|');
  }

  function getPrefetchStore(key, create) {
    var st = pq[key];
    if (st) return st;
    if (!create) return null;
    st = {
      key: key, items: [], queued: {}, used: [], inflight: null, units: [],
      lastStatus: 'idle', lastError: null, lastTryAt: 0,
      hits: 0, misses: 0, refills: 0, received: 0, retriedExhaust: false
    };
    pq[key] = st;
    pqOrder.push(key);
    while (pqOrder.length > PREFETCH.maxStores) {
      var old = pqOrder.shift();
      if (old !== key) delete pq[old];
    }
    return st;
  }

  function prefetchQuery(options, count, used) {
    var o = options || {};
    var q = buildQueryParams(o, count);
    q.excludeIds = mergeExclude(used || [], recentPersist, o.excludeIds || []);
    return q;
  }

  function prefetchRefill(key, st, options, count) {
    if (st.inflight) return st.inflight;
    var want = Math.max(1, Math.min(PREFETCH.maxBatch, count || PREFETCH.initial));
    st.lastStatus = 'pending';
    st.lastTryAt = Date.now();
    st.refills++;
    var p = postJson(SPEC.paths.questions, prefetchQuery(options, want, st.used)).then(function (data) {
      st.inflight = null;
      data = normalizeBankResponse(data, options);
      if (!data || data.ok !== true || !Array.isArray(data.questions)) {
        st.lastStatus = (data && data.code) || 'empty';
        st.lastError = (data && data.message) || null;
        return { ok: false, code: st.lastStatus, message: st.lastError || '문항을 불러오지 못했습니다.', units: st.units || [] };
      }
      if (Array.isArray(data.units) && data.units.length) st.units = data.units.slice();
      st.lastStatus = 'ok';
      st.lastError = null;
      var added = 0;
      var rawLen = data.questions.length;
      for (var i = 0; i < rawLen; i++) {
        var q = data.questions[i];
        if (!q || !q.id) continue;
        if (st.queued[q.id] || st.used.indexOf(q.id) >= 0) continue;
        if (recentPersist.indexOf(q.id) >= 0) continue;   /* 서버가 제외 목록을 무시해도 최근 문항은 다시 넣지 않는다 */
        st.items.push(q);
        st.queued[q.id] = true;
        added++;
      }
      st.received += rawLen;
      if (added === 0 && st.items.length === 0) {
        /* 국어(kor): 미적재·객관식/OX 0건 → 안내 코드로 바로 반환(순환 재요청 안 함) */
        if (isKoreanSubject(options && options.subject)) {
          st.lastStatus = 'kor_not_ready';
          st.lastError = KOR_EMPTY_MESSAGE;
          return { ok: false, code: 'kor_not_ready', key: key, message: KOR_EMPTY_MESSAGE, units: st.units || [], count: 0 };
        }
        /* 풀 전체가 최근 제외 목록에 걸려 빈 응답 → 최근 목록·사용 목록을 비우고 한 번만 다시 요청(순환) */
        if (!st.retriedExhaust) {
          st.retriedExhaust = true;
          clearRecentPersist();
          st.used = [];
          return prefetchRefill(key, st, options, count);
        }
        st.lastStatus = 'empty';
        return { ok: false, code: 'empty', key: key, message: '조건에 맞는 문항이 없습니다.', units: st.units || [], count: 0 };
      }
      if (added > 0) st.retriedExhaust = false;
      return {
        ok: true, bank: data.bank || SPEC.bank, cached: true, key: key, queued: added, count: st.items.length,
        units: st.units || (Array.isArray(data.units) ? data.units : []),
        poolTotal: data.poolTotal, poolAvailable: data.poolAvailable
      };
    }, function (e) {
      st.inflight = null;
      st.lastStatus = 'network_error';
      st.lastError = String(e && e.message || e);
      return { ok: false, code: 'network_error', message: st.lastError, units: st.units || [] };
    });
    st.inflight = p;
    return p;
  }

  function prefetchFill(key, st, options) {
    /* 잔량이 refillBelow 이하일 때 initial 수준까지 채운다 */
    var count = Math.max(PREFETCH.refillBelow, PREFETCH.initial - st.items.length);
    return prefetchRefill(key, st, options, count);
  }

  function prefetchWarmImpl(options) {
    options = options || {};
    var key = prefetchKey(options);
    var st = getPrefetchStore(key, true);
    if (st.inflight) return st.inflight;
    if (st.lastStatus === 'ok') {
      if (st.items.length > PREFETCH.refillBelow) {
        return Promise.resolve({ ok: true, cached: true, key: key, queued: 0, count: st.items.length, units: st.units || [] });
      }
      if (st.items.length > 0) return prefetchFill(key, st, options);
      /* 풀이 바닥난 경우 — 같은 실패를 연달아 반복하지 않도록 잠시 쿨다운 */
      if (Date.now() - st.lastTryAt < PREFETCH.failCooldownMs) {
        return Promise.resolve({ ok: false, code: 'empty', key: key, count: 0, units: st.units || [] });
      }
      return prefetchRefill(key, st, options, Math.max(PREFETCH.initial, Math.min(PREFETCH.maxBatch, Number(options.count) || 0)));
    }
    if ((st.lastStatus === 'network_error' || st.lastStatus === 'empty' || st.lastStatus === 'invalid_response'
      || st.lastStatus === 'kor_not_ready' || st.lastStatus === 'kor_filtered_empty')
      && Date.now() - st.lastTryAt < PREFETCH.failCooldownMs && st.items.length === 0) {
      return Promise.resolve({ ok: false, code: st.lastStatus, key: key, message: st.lastError, count: 0, units: st.units || [] });
    }
    return prefetchRefill(key, st, options, Math.max(PREFETCH.initial, Math.min(PREFETCH.maxBatch, Number(options.count) || 0)));
  }

  function takeQuestionImpl(options) {
    options = options || {};
    var key = prefetchKey(options);
    var st = getPrefetchStore(key, false);
    if (!st) return { ok: false, code: 'empty', key: key, queueLeft: 0 };
    var extra = Array.isArray(options.excludeIds) ? options.excludeIds : null;
    var q = null;
    while (st.items.length) {
      var cand = st.items.shift();
      delete st.queued[cand.id];
      if ((extra && extra.indexOf(cand.id) >= 0) || recentPersist.indexOf(cand.id) >= 0) {
        st.used.push(cand.id);
        if (st.used.length > PREFETCH.maxUsed) st.used.shift();
        continue;
      }
      q = cand;
      break;
    }
    if (!q) { st.misses++; st.lastStatus = st.lastStatus === 'ok' ? 'empty' : st.lastStatus; return { ok: false, code: 'empty', key: key, queueLeft: 0 }; }
    st.used.push(q.id);
    if (st.used.length > PREFETCH.maxUsed) st.used.shift();
    rememberRecent(q.id);
    st.hits++;
    var left = st.items.length;
    if (left <= PREFETCH.refillBelow && !st.inflight) {
      try { prefetchFill(key, st, options); } catch (e) { /* 백그라운드 보충 실패는 무시 */ }
    }
    return { ok: true, question: q, cached: true, key: key, queueLeft: left, refilling: left <= PREFETCH.refillBelow };
  }

  /* ==========================================================================
   * 초등학생용 세로 분수·수학 표기 렌더러 (v1.1) — HTML escape 선행(XSS 안전)
   * ========================================================================== */
  var YS_MATH_STYLE_ID = 'ysys-math-style';
  var YS_MATH_CSS = [
    '.ys-frac{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;vertical-align:middle;font-size:.82em;line-height:1.06;margin:0 .18em 0 .14em;text-align:center;letter-spacing:0;text-indent:0;font-style:normal;white-space:nowrap}',
    '.ys-frac>.ys-num,.ys-frac>.ys-den{display:block;padding:0 .24em;line-height:1.12}',
    '.ys-frac>.ys-num{border-bottom:2px solid currentColor;padding-bottom:.05em}',
    '.ys-frac>.ys-den{padding-top:.05em}',
    '.ys-mixed{display:inline-flex;align-items:center;vertical-align:middle;gap:.1em;line-height:1.05;margin:0 .18em 0 .1em;white-space:nowrap}',
    '.ys-mixed>.ys-whole{font-size:1em;line-height:1}',
    '.ys-mixed>.ys-frac{font-size:.84em;margin:0}'
  ].join('\n');

  function injectMathStyles(doc) {
    try {
      doc = doc || (typeof document !== 'undefined' ? document : null);
      if (!doc || !doc.head) return false;
      if (doc.getElementById(YS_MATH_STYLE_ID)) return true;
      var st = doc.createElement('style');
      st.id = YS_MATH_STYLE_ID;
      st.textContent = YS_MATH_CSS;
      doc.head.appendChild(st);
      return true;
    } catch (e) { return false; }
  }

  function escapeMathHTML(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (m) {
      return m === '&' ? '&amp;' : m === '<' ? '&lt;' : m === '>' ? '&gt;' : m === '"' ? '&quot;' : '&#39;';
    });
  }

  var UNI_FRAC = {
    '\u00BD': [1, 2], '\u2153': [1, 3], '\u2154': [2, 3], '\u00BC': [1, 4], '\u00BE': [3, 4],
    '\u2155': [1, 5], '\u2156': [2, 5], '\u2157': [3, 5], '\u2158': [4, 5],
    '\u2159': [1, 6], '\u215A': [5, 6], '\u2150': [1, 7],
    '\u215B': [1, 8], '\u215C': [3, 8], '\u215D': [5, 8], '\u215E': [7, 8],
    '\u2151': [1, 9], '\u2152': [1, 10]
  };

  function ysFracHTML(num, den) {
    return '<span class="ys-frac"><span class="ys-num">' + num + '</span><span class="ys-den">' + den + '</span></span>';
  }
  function ysMixedHTML(whole, num, den) {
    return '<span class="ys-mixed"><span class="ys-whole">' + whole + '</span>' + ysFracHTML(num, den) + '</span>';
  }

  function formatMathHTML(rawText) {
    var s = escapeMathHTML(rawText);
    if (!s) return s;
    var tokens = [];
    function tok(html) {
      tokens.push(html);
      return '\uE000' + (tokens.length - 1) + '\uE001';
    }
    function goodPrev(str, offset) {
      if (offset <= 0) return true;
      var c = str.charAt(offset - 1);
      if (c >= '0' && c <= '9') return false;
      if (c === '.' || c === '/' || c === '\uE001') return false;
      if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) return false;
      return true;
    }
    function isDateTail(str, end) {
      var rest = str.slice(end, end + 5);
      return /^\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\)/.test(rest);
    }
    function looksLikeYear(n) {
      return n.length === 4 && Number(n) >= 1900 && Number(n) <= 2100;
    }

    /* 0) URL 은 건드리지 않는다 */
    s = s.replace(/https?:\/\/[^\s<>"']+/g, function (m) { return tok(m); });

    /* 1) 유니코드 대분수 : `1½` */
    s = s.replace(/(\d{1,2})\s*([\u00BC-\u00BE\u2150-\u215E])/g, function (m, whole, ch, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var f = UNI_FRAC[ch];
      if (!f || Number(whole) < 1) return m;
      return tok(ysMixedHTML(String(Number(whole)), String(f[0]), String(f[1])));
    });

    /* 2) 한국 교과서 대분수 : `2와 3/4`, `1과 1/2`, `3과 2/5` */
    s = s.replace(/(\d{1,2})\s*[\uACFC\uC640]\s*(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, whole, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var w = Number(whole), n = Number(num), d = Number(den);
      if (!(w >= 1 && n >= 1 && d >= 1 && n < d)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysMixedHTML(String(w), String(n), String(d)));
    });

    /* 3) 공백 대분수 : `2 3/4` (정수 + 공백 + 분자/분모, 분자<분모) */
    s = s.replace(/(\d{1,2})[ \t\u00A0]+(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, whole, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      var w = Number(whole), n = Number(num), d = Number(den);
      if (!(w >= 1 && n >= 1 && d >= 1 && n < d)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysMixedHTML(String(w), String(n), String(d)));
    });

    /* 4) 유니코드 단일 분수 : `½`, `⅓`, `¾` … */
    s = s.replace(/([\u00BC-\u00BE\u2150-\u215E])/g, function (m, ch, offset, str) {
      var f = UNI_FRAC[ch];
      if (!f) return m;
      var pc = offset > 0 ? str.charAt(offset - 1) : '';
      if (pc >= '0' && pc <= '9') return m;
      return tok(ysFracHTML(String(f[0]), String(f[1])));
    });

    /* 5) 진분수·가분수 : `3/4`, `7/5`, `12/15` */
    s = s.replace(/(\d+)\s*\/\s*(\d+)(?![\d/])(?!\s*\([\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C]\))/g, function (m, num, den, offset, str) {
      if (!goodPrev(str, offset)) return m;
      if (looksLikeYear(num) || looksLikeYear(den)) return m;
      if (isDateTail(str, offset + m.length)) return m;
      return tok(ysFracHTML(num, den));
    });

    /* 6) 단위 지수 : cm2→cm², m2→m², cm3→cm³, m3→m³, km2/km3 (앞이 영문자면 제외) */
    s = s.replace(/(cm|km|m)([23])(?![A-Za-z0-9])/g, function (m, unit, p, offset, str) {
      var pc = offset > 0 ? str.charAt(offset - 1) : '';
      if ((pc >= 'a' && pc <= 'z') || (pc >= 'A' && pc <= 'Z')) return m;
      return unit + (p === '2' ? '\u00B2' : '\u00B3');
    });

    /* 7) 숫자 사이 곱셈 `*` → ` × ` */
    s = s.replace(/([0-9])\s*\*\s*([0-9])/g, function (m, a, b) { return a + ' \u00D7 ' + b; });

    /* 8) 토큰 복원 */
    s = s.replace(/\uE000(\d+)\uE001/g, function (m, i) { return tokens[Number(i)] !== undefined ? tokens[Number(i)] : m; });
    return s;
  }

  /* ==========================================================================
   * v1.4.0 — 국어 지문(passage) 표시 헬퍼
   *   · API(0082)는 국어 지문 트랙 문항에 passage:{ id, title?, type?, text } 를 실어 보낸다.
   *   · passage 가 없거나 text 가 공백뿐이면 아무것도 그리지 않는다(빈 박스·여백 0).
   *   · 지문 문자열은 모두 escapeMathHTML 로 이스케이프한다(XSS 안전).
   * ========================================================================== */
  var YS_PASSAGE_STYLE_ID = 'ysys-passage-style';
  var YS_PASSAGE_CSS = [
    '.ys-passage{box-sizing:border-box;margin:0 0 12px;padding:9px 12px 10px;border-radius:13px;border:1.5px solid var(--ys-passage-border,#d9c28e);background:var(--ys-passage-bg,#fff8e6);color:var(--ys-passage-ink,#2a2318);text-align:left;line-height:1.5;text-indent:0}',
    '.ys-passage *{box-sizing:border-box}',
    '.ys-passage-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 5px;min-width:0}',
    '.ys-passage-badge{flex:0 0 auto;font-size:11px;font-weight:800;letter-spacing:.02em;line-height:1.3;color:var(--ys-passage-sub,#7a6a4a);white-space:nowrap}',
    '.ys-passage-title{min-width:0;font-size:14.5px;font-weight:900;letter-spacing:-.01em;line-height:1.35;color:var(--ys-passage-ink,#2a2318);word-break:keep-all;overflow-wrap:anywhere}',
    '.ys-passage-type{flex:0 0 auto;margin-left:auto;padding:1px 8px;border-radius:999px;background:var(--ys-passage-chip,rgba(138,106,26,.14));color:var(--ys-passage-accent,#8a6a1a);font-size:11px;font-weight:800;line-height:1.45;white-space:nowrap}',
    '.ys-passage-body{max-height:210px;max-height:var(--ys-passage-max,min(28dvh,210px));overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:3px;font-size:14.5px;line-height:1.6;letter-spacing:-.005em;color:var(--ys-passage-ink,#2a2318);white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;scrollbar-width:thin;scrollbar-color:var(--ys-passage-border,#d9c28e) transparent}',
    '.ys-passage-body:focus{outline:none}',
    '.ys-passage-body:focus-visible{outline:2px solid var(--ys-passage-accent,#8a6a1a);outline-offset:2px;border-radius:4px}',
    '.ys-passage-body::-webkit-scrollbar{width:6px}',
    '.ys-passage-body::-webkit-scrollbar-thumb{background:var(--ys-passage-border,#d9c28e);border-radius:99px}',
    '.ys-passage-body::-webkit-scrollbar-track{background:transparent}',
    '@media (max-width:480px){.ys-passage{margin-bottom:10px;padding:8px 10px 9px;border-radius:12px}.ys-passage-title{font-size:14px}.ys-passage-body{font-size:14px;line-height:1.6}}'
  ].join('\n');

  function injectPassageStyles(doc) {
    try {
      doc = doc || (typeof document !== 'undefined' ? document : null);
      if (!doc || !doc.head) return false;
      if (doc.getElementById(YS_PASSAGE_STYLE_ID)) return true;
      var st = doc.createElement('style');
      st.id = YS_PASSAGE_STYLE_ID;
      st.textContent = YS_PASSAGE_CSS;
      doc.head.appendChild(st);
      return true;
    } catch (e) { return false; }
  }

  /** passage 객체 정규화 — text 가 문자열이고 공백뿐이 아니면 { id, title, type, text }, 아니면 null. */
  function normalizePassage(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    var text = (p.text === undefined || p.text === null) ? '' : String(p.text);
    if (!text.replace(/\s+/g, '')) return null;
    return {
      id: (p.id === undefined || p.id === null) ? '' : String(p.id),
      title: (p.title === undefined || p.title === null) ? '' : String(p.title).trim(),
      type: (p.type === undefined || p.type === null) ? '' : String(p.type).trim(),
      text: text.replace(/\r\n?/g, '\n').replace(/^\n+/, '')   /* 첫 빈 줄은 살짝 정리 */
    };
  }

  /** 문항에서 지문 꺼내기 — q.passage 우선, 내부 래퍼(q.arcade.passage)도 호환. 없으면 null. */
  function passageOf(q) {
    if (!q || typeof q !== 'object') return null;
    return normalizePassage(q.passage) || normalizePassage(q.arcade && q.arcade.passage);
  }

  /** 지문 박스 HTML — passage 없으면 ''(빈 문자열) → 기존 화면과 100% 동일. 모든 문자열 escape 처리. */
  function passageHTML(q) {
    var p = passageOf(q);
    if (!p) return '';
    var esc = escapeMathHTML;
    var html = '<div class="ys-passage" role="note" aria-label="지문">';
    html += '<div class="ys-passage-head"><span class="ys-passage-badge">\uD83D\uDCD6 지문</span>';
    if (p.title) html += '<span class="ys-passage-title">' + esc(p.title) + '</span>';
    if (p.type) html += '<span class="ys-passage-type">' + esc(p.type) + '</span>';
    html += '</div><div class="ys-passage-body" tabindex="0">' + esc(p.text) + '</div></div>';
    return html;
  }

  /** 감싸는 컨테이너(el)에 지문 박스를 그린다. 지문이 없으면 비우고 hidden — 여백 0 유지. */
  function renderPassage(el, q) {
    if (!el) return false;
    injectPassageStyles(el.ownerDocument || undefined);
    var html = passageHTML(q);
    el.innerHTML = html;
    try { el.hidden = !html; } catch (e) { }
    return !!html;
  }

  var api = {
    SPEC: SPEC,
    version: '1.4.0',
    ICREAM_API_KEY: ICREAM_API_KEY,
    PREFETCH: PREFETCH,
    KOR_EMPTY_MESSAGE: KOR_EMPTY_MESSAGE,
    KOR_FILTERED_EMPTY_MESSAGE: KOR_FILTERED_EMPTY_MESSAGE,
    SUBJECT_CODES: SPEC.subjectCodes,
    SUBJECT_LABELS: SPEC.subjectLabels,
    SUBJECT_ICONS: SPEC.subjectIcons,
    PUBLISHERS: SPEC.publishers,
    normalizeSubject: normalizeSubject,
    apiSubject: apiSubject,
    isKoreanSubject: isKoreanSubject,
    subjectLabel: subjectLabel,
    subjectIcon: subjectIcon,
    normalizePublisher: normalizePublisher,
    normalizePublisherList: normalizePublisherList,
    publisherLabel: publisherLabel,
    publisherDefaults: publisherDefaults,
    publisherKeysOf: publisherKeysOf,
    apiPublisherKey: apiPublisherKey,
    apiPublisherParam: apiPublisherParam,
    PUBLISHER_API_KEYS: (function () { var o = {}; for (var i = 0; i < SPEC.publisherKeys.length; i++) o[SPEC.publisherKeys[i]] = apiPublisherKey(SPEC.publisherKeys[i]); return o; })(),
    effectiveTypes: effectiveTypes,
    buildQueryParams: buildQueryParams,
    filterArcadeQuestions: filterArcadeQuestions,
    preferShortPassage: preferShortPassage,
    isKorArcadeAllowed: isKorArcadeAllowed,
    normalizeBankResponse: normalizeBankResponse,

    /** baseUrl · fetch · sessionId · storage 를 바꾼다. */
    configure: function (options) {
      options = options || {};
      if (options.baseUrl !== undefined) cfg.baseUrl = trimBase(options.baseUrl || '');
      if (options.fetch !== undefined) cfg.fetchImpl = options.fetch || null;
      if (options.sessionId !== undefined) {
        var sid = options.sessionId ? String(options.sessionId) : null;
        if (sid === null || /^[A-Za-z0-9_.:-]{1,64}$/.test(sid)) {
          cfg.sessionId = sid;
          if (sid) storeSet(SESSION_KEY, sid);
        }
      }
      if (options.storage !== undefined) cfg.storage = options.storage;
      if (options.recentKey !== undefined) {
        recentKey = options.recentKey ? String(options.recentKey) : null;
        loadRecentPersist();
      }
      if (options.prefetch && typeof options.prefetch === 'object') {
        var pfKeys = ['initial', 'refillBelow', 'maxUsed', 'maxExclude', 'recentMax', 'maxBatch', 'maxStores', 'failCooldownMs'];
        for (var pi = 0; pi < pfKeys.length; pi++) {
          var pk = pfKeys[pi], pv = options.prefetch[pk];
          if (typeof pv === 'number' && isFinite(pv) && pv >= 0) PREFETCH[pk] = pv;
        }
      }
      return api;
    },

    getSessionId: function () { return ensureSession(); },

    /** 과목 코드 → 한글 이름은 위 subjectLabel(code, withIcon?) 로 통일 (v1.3.0) */

    /** 문항 여러 개를 받는다. 응답은 API 모양 그대로(정답·해설 없음). */
    questions: function (options) {
      options = options || {};
      var body = buildQueryParams(options, options.count || 5);
      body.excludeIds = mergeExclude(options.excludeIds, recentPersist, []);
      return postJson(SPEC.paths.questions, body).then(function (data) { return normalizeBankResponse(data, options); });
    },

    /**
     * 0ms 프리페치 큐 — 미리 선로드(최초 12문항, 잔량 4 이하에서 자동 보충). 응답의 units 도 보관.
     * → Promise<{ ok, cached, key, count, units, queued }>
     */
    prefetchWarm: function (options) { return prefetchWarmImpl(options || {}); },

    /** 큐에서 **동기로 즉시** 꺼낸다(렌더링 0ms). → { ok:true, question, cached:true, queueLeft, refilling } | { ok:false, code:'empty' } */
    takeQuestion: function (options) { return takeQuestionImpl(options || {}); },

    /** key 별 큐 상태 스냅샷 (읽기 전용) */
    prefetchState: function (options) {
      var key = prefetchKey(options || {});
      var st = pq[key];
      if (!st) return { key: key, count: 0, inflight: false, units: [], used: 0, hits: 0, misses: 0, refills: 0, received: 0, lastStatus: 'idle', lastError: null };
      return {
        key: key, count: st.items.length, inflight: !!st.inflight, units: st.units.slice(), used: st.used.length,
        hits: st.hits, misses: st.misses, refills: st.refills, received: st.received, lastStatus: st.lastStatus, lastError: st.lastError
      };
    },

    /** 해당 key(옵션 없으면 전체) 프리페치 큐를 비운다. */
    clearPrefetch: function (options) {
      if (!options || typeof options !== 'object') { pq = {}; pqOrder = []; return true; }
      var key = prefetchKey(options);
      delete pq[key];
      var i = pqOrder.indexOf(key);
      if (i >= 0) pqOrder.splice(i, 1);
      return true;
    },

    prefetchKey: prefetchKey,

    /** 최근 푼 문항 ID 목록(localStorage recentKey 에 보관, 최대 200개). 읽기 전용 복사본. */
    getRecentQids: function () { return recentPersist.slice(); },
    /** 최근 푼 문항 ID 목록을 비운다. */
    clearRecentQids: clearRecentPersist,

    /**
     * 한 문항씩 꺼내 쓴다. 큐에 문항이 있으면 Promise 마이크로태스크로 **즉시** 반환하고
     * 잔량이 4 이하면 백그라운드에서 보충한다. 큐가 비었으면 선로드(12문항)를 기다렸다가 꺼낸다.
     * → Promise<{ ok:true, question, cached?, queueLeft? }> 또는 { ok:false, code, message }
     */
    nextQuestion: function (options) {
      options = options || {};
      var key = prefetchKey(options);
      var st = getPrefetchStore(key, true);
      if (st.items.length > 0) return Promise.resolve(takeQuestionImpl(options));
      var pending = st.inflight || prefetchWarmImpl(options);
      return pending.then(function () {
        if (st.items.length > 0) return takeQuestionImpl(options);
        if (st.inflight) {
          return st.inflight.then(function () {
            if (st.items.length > 0) return takeQuestionImpl(options);
            return { ok: false, code: st.lastStatus || 'empty_pool', message: st.lastError || '조건에 맞는 문항이 없습니다.' };
          });
        }
        return { ok: false, code: st.lastStatus || 'empty_pool', message: st.lastError || '조건에 맞는 문항이 없습니다.' };
      });
    },

    /** 초등학생용 세로 분수·수학 표기 렌더러 — HTML escape 선행(XSS 안전). */
    formatMathHTML: formatMathHTML,
    escapeHTML: escapeMathHTML,
    /** 세로 분수 CSS(<style id="ysys-math-style">)를 문서에 1회 주입. */
    injectMathStyles: injectMathStyles,
    MATH_CSS: YS_MATH_CSS,

    /** v1.4.0 — 국어 지문(passage) 표시 헬퍼. */
    passageOf: passageOf,
    passageHTML: passageHTML,
    renderPassage: renderPassage,
    injectPassageStyles: injectPassageStyles,
    PASSAGE_CSS: YS_PASSAGE_CSS,

    /** 정답 키 정규화(서버와 같은 규칙) — 게임에서 직접 쓸 일이 있으면 노출. */
    normalizeChoiceKey: normalizeChoiceKey,

    /**
     * 0.01초 즉시 로컬 채점 — `answerCheck` 해시와 Web Crypto SHA-256 만 쓴다(네트워크 0).
     * options: { question, answer, maxAttempts?, attempt? } 또는 { questionId, answerCheck, answer, choices?, answerMode? }
     * → Promise<{ ok:true, local:true, questionId, correct, firstTry, attempt, maxAttempts, canRetry, reveal,
     *              explanation:'', correctAnswer, correctAnswerText }> 또는 해시/Web Crypto 가 없으면
     *   { ok:false, code:'local_unavailable' } (이 경우 checkAnswer() 가 서버로 폴백한다).
     */
    checkAnswerLocal: function (options) {
      options = options || {};
      var q = options.question && typeof options.question === 'object' ? options.question : null;
      var check = isAnswerCheck(options.answerCheck) ? options.answerCheck
        : (isAnswerCheck(options) ? options : (q && isAnswerCheck(q.answerCheck) ? q.answerCheck : null));
      var qid = String(options.questionId || (q && q.id) || '');
      var unavailable = { ok: false, bank: SPEC.bank, code: 'local_unavailable', message: '즉시 채점 해시를 쓸 수 없습니다.' };
      if (!check || !qid) return Promise.resolve(unavailable);
      if (q && q.answerMode === 'text') return Promise.resolve(unavailable);
      if (!subtleAvailable()) return Promise.resolve(unavailable);

      var maxAttempts = options.maxAttempts === undefined || options.maxAttempts === null ? 2 : Number(options.maxAttempts);
      if (!(maxAttempts >= 1 && maxAttempts <= 3)) maxAttempts = 2;
      loadAttempts();
      var state = attempts[qid] || null;
      var attempt;
      if (options.attempt !== undefined && options.attempt !== null && options.attempt !== '') {
        attempt = Math.max(1, Math.min(9, Number(options.attempt) || 1));
      } else {
        attempt = Math.min(9, Math.max(1, (state && state.attempt ? state.attempt : 0) + 1));
      }
      var key = resolveChoiceKey(q || { answerMode: options.answerMode, choices: options.choices }, options.answer);

      return sha256Hex(check.salt + ':' + key).then(function (got) {
        if (!got) return unavailable;
        var correct = got === String(check.hash).toLowerCase();
        var firstTry = correct && attempt === 1;
        var canRetry = !correct && attempt < maxAttempts;
        var reveal = correct ? 'solved' : (canRetry ? 'retry' : 'final');
        var revealAnswer = correct || !canRetry;

        if (canRetry) attempts[qid] = { attempt: attempt, token: null };
        else delete attempts[qid];
        saveAttempts();

        var finish = function (found) {
          return {
            ok: true, bank: SPEC.bank, version: SPEC.version, local: true,
            questionId: qid, correct: correct, firstTry: firstTry,
            attempt: attempt, maxAttempts: maxAttempts, canRetry: canRetry, reveal: reveal,
            explanation: '',
            correctAnswer: revealAnswer && found ? String(found.id) : null,
            correctAnswerText: revealAnswer && found ? String(found.text !== undefined && found.text !== null ? found.text : found.id) : null
          };
        };

        if (!revealAnswer) return finish(null);
        if (correct) {
          var qq = q || { answerMode: options.answerMode, choices: options.choices };
          if (qq && Array.isArray(qq.choices)) {
            for (var i = 0; i < qq.choices.length; i++) {
              var c = qq.choices[i];
              if (c && c.id !== undefined && c.id !== null && normalizeChoiceKey(c.id) === key) return finish(c);
            }
          }
          return finish({ id: key, text: key });
        }
        return findCorrectChoice(check, q || { answerMode: options.answerMode, choices: options.choices }).then(finish);
      });
    },

    /**
     * 채점 — 문항에 `answerCheck`(객관식·OX)가 있고 Web Crypto 가 있으면 즉시 로컬 채점,
     * 아니면 기존 POST /api/arcade/check 로 자동 폴백한다.
     * options: { questionId, question?, answerCheck?, answer, maxAttempts?, attempt? }
     */
    checkAnswer: function (options) {
      options = options || {};
      var q = options.question && typeof options.question === 'object' ? options.question : null;
      var qid = String(options.questionId || (q && q.id) || '');
      var check = isAnswerCheck(options.answerCheck) ? options.answerCheck : (q && isAnswerCheck(q.answerCheck) ? q.answerCheck : null);
      if (check && qid && !(q && q.answerMode === 'text') && subtleAvailable()) {
        return api.checkAnswerLocal(options);
      }
      loadAttempts();
      var state = attempts[qid] || null;
      var body = {
        questionId: qid,
        answer: String(options.answer === undefined || options.answer === null ? '' : options.answer),
        sessionId: ensureSession(),
        maxAttempts: options.maxAttempts
      };
      if (state && state.token) body.attemptToken = state.token;
      else if (state && state.attempt) body.attempt = state.attempt + 1;
      else if (options.attempt) body.attempt = options.attempt;

      return postJson(SPEC.paths.check, body).then(function (data) {
        if (data && data.ok === true) data.local = false;
        if (data && data.ok === true) {
          if (data.canRetry) {
            attempts[qid] = { attempt: data.attempt || 1, token: data.attemptToken || null };
          } else {
            delete attempts[qid];
          }
          saveAttempts();
        }
        return data;
      });
    },

    /** 한 문항의 도전 상태를 지운다(같은 문항을 처음부터 다시). */
    resetQuestion: function (questionId) {
      loadAttempts();
      delete attempts[String(questionId || '')];
      saveAttempts();
    },

    /** 대기열·제외 목록·도전 상태를 모두 비운다(새 게임 시작). */
    resetAll: function () {
      queue = [];
      usedIds = [];
      attempts = {};
      pq = {};
      pqOrder = [];
      saveAttempts();
    },

    /** 게임 어댑터 — 별빛 서바이벌의 `getQuestion(ctx)` 같은 자리에 끼운다. */
    createAdapter: function () {
      return {
        bank: SPEC.bank,
        version: SPEC.version,
        configure: api.configure,
        getQuestion: function (ctx) {
          ctx = ctx || {};
          return api.nextQuestion({
            subject: ctx.subject,
            grade: ctx.grade,
            difficulty: ctx.difficulty,
            unit: ctx.unit,
            unitName: ctx.unitName,
            semester: ctx.semester,
            types: ctx.types,
            excludeIds: ctx.usedIds
          }).then(function (res) { return res && res.ok ? res.question : null; });
        },
        checkAnswer: api.checkAnswer,
        checkAnswerLocal: api.checkAnswerLocal,
        subjectLabel: api.subjectLabel,
        resetAll: api.resetAll
      };
    },

    /** 시험용 — 대기열·제외 목록·프리페치 큐 (읽기 전용 스냅샷) */
    _state: function () {
      var pk = {};
      for (var k in pq) {
        if (!Object.prototype.hasOwnProperty.call(pq, k)) continue;
        pk[k] = { count: pq[k].items.length, used: pq[k].used.length, inflight: !!pq[k].inflight, hits: pq[k].hits, misses: pq[k].misses, refills: pq[k].refills, lastStatus: pq[k].lastStatus };
      }
      return { queue: queue.slice(), usedIds: usedIds.slice(), sessionId: cfg.sessionId, prefetch: pk, recent: recentPersist.slice(), recentKey: recentKey };
    }
  };

  function serveNext() {
    var q = queue.shift();
    if (!q || !q.id) return { ok: false, code: 'empty_pool', message: '조건에 맞는 문항이 없습니다.' };
    if (usedIds.indexOf(q.id) < 0) {
      usedIds.push(q.id);
      if (usedIds.length > 200) usedIds.shift();
    }
    return { ok: true, question: q };
  }

  root.YSYSArcadeBank = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
