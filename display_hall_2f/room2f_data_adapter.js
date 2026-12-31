/* ============================================================================
 * Y-SYSTEM · 2층 진열실 실데이터 어댑터 — room2f_data_adapter.js
 *
 *  미리보기(GitHub Pages) 2층 진열실의 배움·모험·우리 진열장을 학생 기기의
 *  실제 학습 기록에서 읽어 2층 모듈 계약 모양(payload)으로 옮긴다.
 *
 *   · 배움(learn[])      ← 〈무한의 탑〉 상태
 *        호스트: record.tower  (index.html ① 어댑터 storage — STORAGE.set('tower'))
 *        폴백  : localStorage['tower_v22_demo_state_v1:student:<학생>'] (탑 단독 실행 키)
 *        읽는 필드: bestFloor·checkpoint·flags[]·souvenirs[]·badges[]·honorTitles[]·claimedStarMilestones[]
 *        매핑:
 *          - badges[kind='madi'] ∪ flags[] (층)  → kind 'keeper' (그 마디 보스 수호자) + kind 'title' (마디 칭호)
 *          - souvenirs[]                          → kind 'magnet' (별 최초 돌파 마그넷 유물 — claimedStarMilestones 의
 *                                                    magnet 구간 10~50층과 만나는 층) 또는 kind 'souvenir' (기념 유물)
 *          - badges[kind='badge']                 → kind 'badge' (별 최초 돌파 기념 배지)
 *          - honorTitles[]                        → kind 'title' (명예 칭호)
 *        원천에 날짜가 없으므로 date 는 빈 문자열(표시 '—')로 둔다 — 지어내지 않는다.
 *        그림은 저장소에 실제 있는 파일만 쓴다: assets/keepers/<boss>.webp 9장(보스만),
 *        assets/souvenirs/<souv_id>.webp 18장. 표에 없는 항목은 일반 아이콘으로 폴백한다.
 *
 *   · 모험(adventure[])  ← 「별빛 항해록」 성좌 공용 프로필
 *        호스트: record.angae.profile  ({souvenirs[], themes{}, constellations[], worldFlags[]})
 *        폴백  : localStorage['angae_profile_v1'] (단독 실행 · 호스트 레코드가 없을 때만)
 *        매핑: profile.souvenirs[] 의 id `adv_<테마번호>_<관문번호>_<이름>` →
 *              그 테마(angae/data/themes_index.js 의 no→slot)의 그 관문 기념품(name·img).
 *              그림 경로는 angie 실제 파일 angie/themes/<slot>/img/<img> (400장 전량 존재 확인).
 *              테마팩·프로필이 없거나 비어 있으면 오류 없이 빈 배열.
 *        날짜 필드 없음 → date ''.
 *
 *   · 우리(our[])        ← 「우리」 탭 상태
 *        호스트: record.our['ourv2.demo.state.v1'] · record.our['ourv2.demo.settings.v1'] (JSON 문자열)
 *        폴백  : localStorage 같은 키 (호스트 레코드가 없을 때만)
 *        매핑: progress ≥ 50/100/200/500/1000/1500 → kind 'tree' stage 1~6
 *              (settings.goalTotal 이 있으면 그 목표까지의 단계만)
 *              receivedStamps[] stamp_1~6 → 종류별 한 칸 kind 'stamp' (몇 번 모았는지는 caption 에만)
 *        집 이름·날짜 필드가 없으므로 house·date 는 빈 문자열(표시 '—').
 *        그림: tree → ../assets/our_v2/objs/tree_s<1..6>.png (실제 파일 확인),
 *              도장 → assets/our/ic_stamp.png (2층 모듈의 정수 배율 도장 아이콘 그대로).
 *
 *   · Y 아케이드(arcade) ← 결정 3(a): 지금은 0073 빈 계약 응답(trophies [] · slots [null×5] · counts 0).
 *        모듈이 arcade 를 객체로 읽으므로 배열이 아니라 0073 빈 응답 모양으로 돌려준다
 *        (빈 실루엣 5칸·빈 안내 문구·총점 0 유지).
 *
 *   · meta: hostMeta() (index.html) 가 만든 실제 세션 값
 *        studentId·studentName·className·grade·classNo·viewerRole·preview·npc·channel·demo
 *
 *  · 정적 표(TOWER_* · OUR_* · ANGAE_THEMES)는 같은 저장소의 원천 파일에서 추출했다:
 *      tower_v251_v63.html (madi · KEEPERS · SOUVENIRS · starCurve)
 *      assets/our/OurTab_V2_2_1_Village_Relative.html (STAMPS · GOAL_STAGES · MILE)
 *      angae/data/themes_index.js + angae/themes/themeNN.js (40테마 × 기념품 10)
 * ========================================================================== */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var HOST_RECORD_KEY = 'ysystem:roomreview:skins:r2';   /* index.html STORE = scope + 이 이름 */
  var TOWER_STORE_KEY = 'tower_v22_demo_state_v1';
  var ANGAE_PROFILE_KEY = 'angae_profile_v1';
  var OUR_STATE_KEY = 'ourv2.demo.state.v1';
  var OUR_SETTINGS_KEY = 'ourv2.demo.settings.v1';
  var GAMES = ['survivor', 'slime', 'fishing', 'crypto', 'siege'];
  /* display_hall_2f/ 기준 상대 경로 · 2층 모듈이 갖고 있는 안전 폴백 아이콘 */
  var FALLBACK_LEARN_ICON = 'assets/learn/icon_tower_emblem.webp';
  var FALLBACK_TITLE_ICON = 'assets/learn/icon_star.webp';

  /* ── 무한의 탑 정적 표 (tower_v251_v63.html 원문에서 추출) ───────────── */
  /* madi 9마디 — 10층 단위 순환(90층 주기). title=마디 칭호 · badge=세리머니 배지 */
  var TOWER_MADI = [
    {"no":1,"name":"바람의 왕국","title":"바람길 산책자","badge":"바람개비 세리머니 배지","boss":"keeper_38_10","treasure":"souv_38_01","bossSouv":"souv_38_10"},
    {"no":2,"name":"하늘 왕국","title":"구름 위 여행자","badge":"구름돛 세리머니 배지","boss":"keeper_18_10","treasure":"souv_18_01","bossSouv":"souv_18_10"},
    {"no":3,"name":"인어 왕국","title":"산호빛 손님","badge":"진주조개 세리머니 배지","boss":"keeper_31_10","treasure":"souv_31_01","bossSouv":"souv_31_06"},
    {"no":4,"name":"심해 탐험","title":"심해의 별지기","badge":"푸른 심해 세리머니 배지","boss":"keeper_12_10","treasure":"souv_12_01","bossSouv":"souv_12_04"},
    {"no":5,"name":"공룡시대","title":"태초의 발굴자","badge":"고사리잎 세리머니 배지","boss":"keeper_05_10","treasure":"souv_05_01","bossSouv":"souv_05_10"},
    {"no":6,"name":"정글탐험","title":"정글의 심장 탐험가","badge":"연잎 물방울 세리머니 배지","boss":"keeper_16_10","treasure":"souv_16_01","bossSouv":"souv_16_10"},
    {"no":7,"name":"사막탐험","title":"사막 별길 인도자","badge":"태양석 세리머니 배지","boss":"keeper_14_10","treasure":"souv_14_01","bossSouv":"souv_14_10"},
    {"no":8,"name":"극지탐험","title":"오로라의 증인","badge":"극광 서리 세리머니 배지","boss":"keeper_15_10","treasure":"souv_15_01","bossSouv":"souv_15_10"},
    {"no":9,"name":"화산탐험","title":"씨앗의 별 등반왕","badge":"돌피리 세리머니 배지","boss":"keeper_17_10","treasure":"souv_17_01","bossSouv":"souv_17_10"}
  ];

  /* KEEPERS 26키 (보스 keeper_XX_10 9명 포함) */
  var TOWER_KEEPERS = {
    "keeper_05_01":{"name":"고사리등 공룡 펀","role":"고사리 숲길 문지기"},
    "keeper_05_05":{"name":"구르는 암모나이트 스피라","role":"화석 절벽 문지기"},
    "keeper_05_10":{"name":"뿔공룡 원로 트라","role":"태초의 계곡 수호자"},
    "keeper_12_06":{"name":"등불해파리 젤리","role":"빛나는 해파리 군락 문지기"},
    "keeper_12_10":{"name":"푸른고래 마레","role":"심해의 푸른 궁전 수호자"},
    "keeper_14_01":{"name":"낙타길잡이 하딘","role":"모래언덕 출발지 문지기"},
    "keeper_14_04":{"name":"오아시스물소 미르","role":"야자수 오아시스 문지기"},
    "keeper_14_10":{"name":"태양사자 솔","role":"태양의 오아시스 성 수호자"},
    "keeper_15_01":{"name":"극지탐사기 터크","role":"극지 전초기지 문지기"},
    "keeper_15_05":{"name":"돌둥지 펭귄 페블","role":"펭귄 서식지 문지기"},
    "keeper_15_10":{"name":"안테나게 노스","role":"극점 종합 연구소 수호자"},
    "keeper_16_01":{"name":"나루카피바라 카누","role":"강가 나루터 문지기"},
    "keeper_16_03":{"name":"폭포청개구리 폰","role":"폭포 물안개 길 문지기"},
    "keeper_16_10":{"name":"폭포재규어 나루","role":"정글의 심장 폭포 수호자"},
    "keeper_17_01":{"name":"화산학자 마그","role":"화산 관측소 문지기"},
    "keeper_17_05":{"name":"주상절리거북 바살","role":"현무암 주상절리 문지기"},
    "keeper_17_10":{"name":"정상독수리 크레스트","role":"활화산 정상 관측탑 수호자"},
    "keeper_18_02":{"name":"풍차토끼 휘오","role":"바람개비 섬 문지기"},
    "keeper_18_07":{"name":"기상부엉이 발룬","role":"별빛 기상 관측소 문지기"},
    "keeper_18_10":{"name":"황금하늘고래 오라","role":"천공의 대항구 수호자"},
    "keeper_31_05":{"name":"노래고둥 송","role":"조개 껍데기 극장 문지기"},
    "keeper_31_10":{"name":"산호 궁전 안내자","role":"산호 궁전 대연회장 수호자"},
    "keeper_38_01":{"name":"바람개비토끼 핀","role":"바람개비 들판 문지기"},
    "keeper_38_03":{"name":"활강독수리 글라이드","role":"절벽 활강장 문지기"},
    "keeper_38_05":{"name":"구름돛가오리 세일","role":"구름 돛 전망대 문지기"},
    "keeper_38_10":{"name":"왕궁로크 에어론","role":"바람의 대성채 수호자"}
  };

  /* SOUVENIRS 18점 (테마당 보물 1 + 보스 1) */
  var TOWER_SOUVENIRS = [
    {"id":"souv_38_01","name":"멈춤 바람개비","desc":"얼어붙은 바람 고리 안에 멈춘 네 날개 바람개비"},
    {"id":"souv_38_10","name":"말하는 성문 열쇠","desc":"성문 아치 고리에 나침반 별을 품은 황금 열쇠"},
    {"id":"souv_18_01","name":"하늘 매듭 팔찌","desc":"하늘색 밧줄 뱃사공 매듭 팔찌 — 별·구름 참"},
    {"id":"souv_18_10","name":"열세 번째 선장 모자","desc":"다섯 마리 새와 별 휘장이 달린 크림·네이비 선장 모자"},
    {"id":"souv_31_01","name":"진주 대문 열쇠","desc":"조개 모양 고리에 진주를 물린 금빛 대문 열쇠"},
    {"id":"souv_31_06","name":"합창 진주 상자","desc":"진주 상감 음악상자 — 합창하듯 늘어선 작은 진주와 음표"},
    {"id":"souv_12_01","name":"소라 초인종","desc":"바다 깊은 곳, 종소리가 울리는 소라 모양 초인종"},
    {"id":"souv_12_04","name":"난파선 모형","desc":"돛대와 닻을 그대로 본뜬 작은 난파선 모형"},
    {"id":"souv_05_01","name":"고사리 왕관","desc":"고사리 숲길 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_05_10","name":"태초의 뿔피리","desc":"태초의 계곡 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_16_01","name":"나무 카누 모형","desc":"강가 나루터 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_16_10","name":"정글의 심장 북","desc":"정글의 심장 폭포 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_14_01","name":"사막 낙타 배지","desc":"모래언덕 출발지 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_14_10","name":"태양석 왕관","desc":"태양의 오아시스 성 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_15_01","name":"전초기지 깃발","desc":"극지 전초기지 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_15_10","name":"극점 안테나 모형","desc":"극점 종합 연구소 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_17_01","name":"땅울림 악보","desc":"화산 관측소 관문 기념품 — 황동 메달리온 배지"},
    {"id":"souv_17_10","name":"화산 지휘봉","desc":"활화산 정상 관측탑 관문 기념품 — 황동 메달리온 배지"}
  ];

  /* 별 최초 돌파 곡선(starCurve 의 kind·구간만) — magnet 10~50 / badge 60~200·230~300 / honor 350+ */
  var TOWER_STAR_CURVE = [{"kind":"magnet","from":10,"to":50,"first":10,"step":10},{"kind":"badge","from":60,"to":200,"first":60,"step":20},{"kind":"badge","from":201,"to":300,"first":230,"step":30},{"kind":"honor","from":301,"to":null,"first":350,"step":50}];

  /* 보스 수호자 그림이 실제로 있는 9키 (assets/keepers/*.webp) */
  var KEEPER_IMG_KEYS = ["keeper_05_10","keeper_12_10","keeper_14_10","keeper_15_10","keeper_16_10","keeper_17_10","keeper_18_10","keeper_31_10","keeper_38_10"];

  /* ── 우리 탭 정적 표 (OurTab_V2_2_1 원문에서 추출) ─────────────────── */
  var OUR_STAMP_NAMES = {
    "stamp_1":"하트 도장",
    "stamp_2":"꽃 도장",
    "stamp_3":"별 도장",
    "stamp_4":"클로버 도장",
    "stamp_5":"해님 도장",
    "stamp_6":"무지개 도장"
  };
  var OUR_GOAL_STAGES = [50,100,200,500,1000,1500];
  var OUR_MILESTONE_NAMES = {
    50:"첫 열매 증표",
    100:"100 조각 증표",
    200:"200 조각 증표",
    500:"500 완성 증표 · 기념 액자",
    1000:"1000 열매 만개 증표 · 황금 가지",
    1500:"1500 축제 등불 증표 · 별의 왕관"
  };

  /* ── 별빛 항해록 40테마 표 ──────────────────────────────────────────
   * 각 행: [slot, themeNo, label, chapterTitle, [[기념품 이름, 그림 파일], …10(관문 1~10 순)]]
   * 그림 파일은 angae/themes/<slot>/img/<파일> 에 실제 존재한다. */
  var ANGAE_THEMES = [
    ["01","01","대항해시대","별빛 우편선과 소리를 삼킨 유리병",[["분홍 산호 우표","item_01_coral_stamp.webp"],["안개 구멍 종","item_02_mist_bell.webp"],["깃털 우편 가방","item_03_feather_mailbag.webp"],["유리 물결 거울","item_04_glass_wave_mirror.webp"],["해적의 웃음 금니","item_05_pirate_gold_tooth.webp"],["세 박자 별빛등","item_06_three_beat_lamp.webp"],["얼음 음표 귀마개","item_07_ice_note_earmuffs.webp"],["고래 등 금메달","item_08_whale_back_medal.webp"],["꽃잎 찻잔","item_09_petal_teacup.webp"],["별빛 우편선 망토","item_10_mail_cloak.webp"]]],
    ["02","12","심해 탐험","바다 밑에서 울린 초인종",[["소라 초인종","souv_12_01.webp"],["산호 꽃화분","souv_12_02.webp"],["해초 빨랫줄","souv_12_03.webp"],["난파선 모형","souv_12_04.webp"],["검은 연기 찻잔","souv_12_05.webp"],["해파리 무드등","souv_12_06.webp"],["심해 탐사 안경","souv_12_07.webp"],["야광 현관 매트","souv_12_08.webp"],["문어 손잡이 의자","souv_12_09.webp"],["걷는 궁전 시계","souv_12_10.webp"]]],
    ["03","31","인어 왕국","노래를 삼킨 진주와 마지막 음",[["진주 대문 열쇠","souv_31_01.webp"],["일곱 거품 목걸이","souv_31_02.webp"],["메아리 산호 아치","souv_31_03.webp"],["노래하는 그네","souv_31_04.webp"],["자개 막 장식","souv_31_05.webp"],["합창 진주 상자","souv_31_06.webp"],["은비늘 악보대","souv_31_07.webp"],["해마 행진 나팔","souv_31_08.webp"],["물방울 요람","souv_31_09.webp"],["궁전 지휘봉","souv_31_10.webp"]]],
    ["04","18","하늘 왕국","비행선 13번의 빈자리",[["하늘 매듭 팔찌","souv_18_01.webp"],["열세 날개 바람개비","souv_18_02.webp"],["구름구멍 랜턴","souv_18_03.webp"],["그림자 스패너","souv_18_04.webp"],["햇살 승선권","souv_18_05.webp"],["안개 경적","souv_18_06.webp"],["별자리 항로판","souv_18_07.webp"],["새소리 여행 가방","souv_18_08.webp"],["공중 찻잔","souv_18_09.webp"],["열세 번째 선장 모자","souv_18_10.webp"]]],
    ["05","38","바람의 왕국","바람이 빌려 간 목소리",[["멈춤 바람개비","souv_38_01.webp"],["풍차 밀가루 자루","souv_38_02.webp"],["하늘 꼬리표","souv_38_03.webp"],["협곡 은종","souv_38_04.webp"],["구름 자수 돛","souv_38_05.webp"],["편지 날개","souv_38_06.webp"],["제비 깃펜","souv_38_07.webp"],["번개 유리병","souv_38_08.webp"],["낮잠 부채","souv_38_09.webp"],["말하는 성문 열쇠","souv_38_10.webp"]]],
    ["06","05","공룡시대","발 달린 알의 대이동",[["고사리 왕관","souv_05_01.webp"],["호박 속 코 자국","souv_05_02.webp"],["풀잎 행진 깃발","souv_05_03.webp"],["세 발가락 점토판","souv_05_04.webp"],["둥지 무늬 화석","souv_05_05.webp"],["익룡 날개 연","souv_05_06.webp"],["물안개 방울 장식","souv_05_07.webp"],["초록 줄무늬 신발","souv_05_08.webp"],["햇살 둥지 쿠션","souv_05_09.webp"],["태초의 뿔피리","souv_05_10.webp"]]],
    ["07","16","정글 탐험","강을 거슬러 달리는 폭포",[["나무 카누 모형","souv_16_01.webp"],["덩굴 그네","souv_16_02.webp"],["무지개 물보라 핀","souv_16_03.webp"],["연잎 방석","souv_16_04.webp"],["원숭이 꼬리 벨트","souv_16_05.webp"],["바나나 물고기 인형","souv_16_06.webp"],["돌다람쥐 조각상","souv_16_07.webp"],["대나무 물피리","souv_16_08.webp"],["통나무 긴 의자","souv_16_09.webp"],["정글의 심장 북","souv_16_10.webp"]]],
    ["08","14","사막 탐험","그늘을 파는 밤시장",[["사막 낙타 배지","souv_14_01.webp"],["가시꽃 머리핀","souv_14_02.webp"],["바람구멍 피리","souv_14_03.webp"],["야자잎 부채","souv_14_04.webp"],["모래색 두건","souv_14_05.webp"],["상인의 자물쇠","souv_14_06.webp"],["별무늬 카펫","souv_14_07.webp"],["소금꽃 유리병","souv_14_08.webp"],["오아시스 찻상","souv_14_09.webp"],["태양석 왕관","souv_14_10.webp"]]],
    ["09","15","극지 탐험","눈밭에 찍힌 별 발자국",[["전초기지 깃발","souv_15_01.webp"],["고드름 왕관","souv_15_02.webp"],["눈보라 고글","souv_15_03.webp"],["빙하 무늬 망원경","souv_15_04.webp"],["펭귄 발 슬리퍼","souv_15_05.webp"],["은빛 스케이트","souv_15_06.webp"],["오로라 유리돔","souv_15_07.webp"],["만년설 기념우표","souv_15_08.webp"],["별무늬 침낭","souv_15_09.webp"],["극점 안테나 모형","souv_15_10.webp"]]],
    ["10","17","화산 탐험","산 아래에서 울린 앙코르!",[["땅울림 악보","souv_17_01.webp"],["잿빛 발자국 판화","souv_17_02.webp"],["세 바늘 지진계","souv_17_03.webp"],["노랑 귀 모양 등","souv_17_04.webp"],["여섯 기둥 돌피리","souv_17_05.webp"],["붉은 물결 스노볼","souv_17_06.webp"],["춤추는 돌 표본","souv_17_07.webp"],["앙코르 깃발","souv_17_08.webp"],["벙커 초인종","souv_17_09.webp"],["화산 지휘봉","souv_17_10.webp"]]],
    ["11","06","고대유적","하늘로 내리는 비",[["물길 천막 모형","souv_06_01.webp"],["이끼 수염 가면","souv_06_02.webp"],["열 번째 돌계단","souv_06_03.webp"],["이슬 별자리판","souv_06_04.webp"],["뒤집힌 그림자 등불","souv_06_05.webp"],["황동 물고기 수문","souv_06_06.webp"],["거인의 눈물 보석","souv_06_07.webp"],["햇살 원반 목걸이","souv_06_08.webp"],["구름 주전자","souv_06_09.webp"],["첫 소나기 금잔","souv_06_10.webp"]]],
    ["12","21","고대 이집트","태양 고양이의 긴 그림자",[["나일강 미니 돛단배","souv_21_01.webp"],["갈대 귀 장식","souv_21_02.webp"],["돌사자 수염 빗","souv_21_03.webp"],["날아간 새의 석판","souv_21_04.webp"],["꼬리 해시계","souv_21_05.webp"],["별 발자국 인장","souv_21_06.webp"],["끝없는 계단 모형","souv_21_07.webp"],["태양 털실 공","souv_21_08.webp"],["고양이 그늘 양산","souv_21_09.webp"],["황금 발바닥 왕관","souv_21_10.webp"]]],
    ["13","08","중세 기사","결투장에 핀 데이지",[["꽃잎 성문 열쇠","souv_08_01.webp"],["꼬마 교관 목검","souv_08_02.webp"],["은빛 골무 투구","souv_08_03.webp"],["솔방울 응원 깃발","souv_08_04.webp"],["돌다리 말발굽 부적","souv_08_05.webp"],["초대 기사단 명부","souv_08_06.webp"],["안개 망루 망원경","souv_08_07.webp"],["두 겹 원탁 모형","souv_08_08.webp"],["치즈 수프 단지","souv_08_09.webp"],["백은 데이지 나팔","souv_08_10.webp"]]],
    ["14","09","조선시대","그림 밖으로 나온 까치",[["날개 달린 벼루","souv_09_01.webp"],["은행잎 책갈피","souv_09_02.webp"],["복주머니 엿가위","souv_09_03.webp"],["까치 사또 모자","souv_09_04.webp"],["물결 무늬 노","souv_09_05.webp"],["기와집 풍경","souv_09_06.webp"],["구름 문양 깃발","souv_09_07.webp"],["연꽃 먹물통","souv_09_08.webp"],["청자 까치 잔","souv_09_09.webp"],["경회루 미니 병풍","souv_09_10.webp"]]],
    ["15","22","시간 여행","도망친 1분과 안개바람의 밤",[["내일 도착한 엽서","souv_22_01.webp"],["빈 눈금 회중시계","souv_22_02.webp"],["골목만큼 긴 엿","souv_22_03.webp"],["공룡 발바닥 슬리퍼","souv_22_04.webp"],["증기선 손수건","souv_22_05.webp"],["미래 신문 액자","souv_22_06.webp"],["은하 승차권","souv_22_07.webp"],["기억 모래성","souv_22_08.webp"],["멈춘 찻김 잔","souv_22_09.webp"],["웃는 진자 장식","souv_22_10.webp"]]],
    ["16","04","탐정단","그림자를 훔친 사진사",[["탐정의 중절모","souv_04_01.webp"],["검은 고양이 발도장","souv_04_02.webp"],["은빛 연감 표지","souv_04_03.webp"],["거꾸로 손전등","souv_04_04.webp"],["분침 넥타이핀","souv_04_05.webp"],["안개색 뱃고리","souv_04_06.webp"],["야광 액자","souv_04_07.webp"],["반달 암호판","souv_04_08.webp"],["두 그림자 크림빵","souv_04_09.webp"],["광장 사진기","souv_04_10.webp"]]],
    ["17","03","마법학교","수요일이 도망쳤다",[["재채기 튤립 화분","souv_03_01.webp"],["두 겹 주문 배지","souv_03_02.webp"],["햄스터 날개 빗","souv_03_03.webp"],["보랏빛 휴가 물약","souv_03_04.webp"],["수요일 종소리 병","souv_03_05.webp"],["발 달린 계단 모형","souv_03_06.webp"],["비밀 방 책갈피","souv_03_07.webp"],["장난꾸러기 빗자루","souv_03_08.webp"],["불씨 방석","souv_03_09.webp"],["일곱 빛 열쇠 고리","souv_03_10.webp"]]],
    ["18","10","핼러윈","열세 번째 종소리",[["울보 호박 랜턴","souv_10_01.webp"],["춤추는 양초","souv_10_02.webp"],["소용돌이 사탕 핀","souv_10_03.webp"],["속삭임 찻주전자","souv_10_04.webp"],["안개 발자국 매트","souv_10_05.webp"],["보랏빛 다락 열쇠","souv_10_06.webp"],["박쥐 별 브로치","souv_10_07.webp"],["보름달 손거울","souv_10_08.webp"],["호박죽 냄비","souv_10_09.webp"],["유령의 은종","souv_10_10.webp"]]],
    ["19","11","크리스마스","선물 상자에 갇힌 내일",[["눈송이 우편함","souv_11_01.webp"],["빨간 코 방울","souv_11_02.webp"],["은방울 팔찌","souv_11_03.webp"],["두 겹 리본 머리띠","souv_11_04.webp"],["줄무늬 지팡이","souv_11_05.webp"],["벽돌집 오르골","souv_11_06.webp"],["오로라 망토","souv_11_07.webp"],["태양 트리 장식","souv_11_08.webp"],["마시멜로 컵","souv_11_09.webp"],["황금 태엽 인형","souv_11_10.webp"]]],
    ["20","19","동화 왕국","악당이 달아난 책",[["떡갈나무 첫 문장","souv_19_01.webp"],["홀씨 편지","souv_19_02.webp"],["도깨비 잼빵","souv_19_03.webp"],["빨간 지붕 연필꽂이","souv_19_04.webp"],["물갈퀴 오르골","souv_19_05.webp"],["잉크 돛 종이배","souv_19_06.webp"],["용의 웃음 장미","souv_19_07.webp"],["뒷면을 보는 거울","souv_19_08.webp"],["각설탕 왕관","souv_19_09.webp"],["공주의 검은 가면","souv_19_10.webp"]]],
    ["21","13","스팀펑크","시간표에 없는 0번 열차",[["중앙역 회중시계","souv_13_01.webp"],["황동 톱니 귀걸이","souv_13_02.webp"],["미니 증기 드릴","souv_13_03.webp"],["구리관 쌍안경","souv_13_04.webp"],["분침 모양 검","souv_13_05.webp"],["보랏빛 신호등","souv_13_06.webp"],["비행선 닻 장식","souv_13_07.webp"],["불꽃 보일러 램프","souv_13_08.webp"],["난로 옆 고양이 쿠션","souv_13_09.webp"],["황금 차장 모자","souv_13_10.webp"]]],
    ["22","20","로봇 도시","로봇들의 첫 쉬는 시간",[["세 팔 로봇 인형","souv_20_01.webp"],["무지개 구슬 레일","souv_20_02.webp"],["번개 헤드폰","souv_20_03.webp"],["상자 성 모형","souv_20_04.webp"],["웃는 회로 액자","souv_20_05.webp"],["하트 비행 리본","souv_20_06.webp"],["나란히 금메달","souv_20_07.webp"],["보라 신호등","souv_20_08.webp"],["웃음 톱니바퀴","souv_20_09.webp"],["첫 휴식 시계","souv_20_10.webp"]]],
    ["23","07","사이버 미래","도시에서 사라진 0번 버스",[["네온 승차 팔찌","souv_07_01.webp"],["구름 타이어 장식","souv_07_02.webp"],["육각 수리 안경","souv_07_03.webp"],["막차 기념 승차권","souv_07_04.webp"],["빛 조각 고글","souv_07_05.webp"],["번개 표시등","souv_07_06.webp"],["무지개 길 조각","souv_07_07.webp"],["하늘역 제복 모자","souv_07_08.webp"],["충전 컵 조명","souv_07_09.webp"],["도시 심장 오르골","souv_07_10.webp"]]],
    ["24","02","우주 탐험","두 번째 달이 부화한다",[["토끼 발자국 월석","souv_02_01.webp"],["궤도 구슬 팔찌","souv_02_02.webp"],["붉은 초승달 병","souv_02_03.webp"],["메아리 얼음 결정","souv_02_04.webp"],["성운 솜털 베개","souv_02_05.webp"],["우주 통역 귀걸이","souv_02_06.webp"],["검은빛 항로 나침반","souv_02_07.webp"],["은하수 조명","souv_02_08.webp"],["초소형 로켓 부츠","souv_02_09.webp"],["별고래 귀환 깃발","souv_02_10.webp"]]],
    ["25","32","천공 왕국","거꾸로 내리는 비와 그 방의 창문",[["구름 발판","souv_32_01.webp"],["햇살 날개깃","souv_32_02.webp"],["무지개 물병","souv_32_03.webp"],["날개 손질 빗","souv_32_04.webp"],["떠오르는 별 타일","souv_32_05.webp"],["빗방울 하프","souv_32_06.webp"],["흰구름 성벽 모형","souv_32_07.webp"],["황금 우산 고리","souv_32_08.webp"],["구름 솜사탕 기계","souv_32_09.webp"],["하늘 고래 화분","souv_32_10.webp"]]],
    ["26","23","얼음 왕국","눈송이 안의 왕국",[["첫눈 털모자","souv_23_01.webp"],["쌍둥이 얼음 다리","souv_23_02.webp"],["솔방울 가로등","souv_23_03.webp"],["오로라 허리띠","souv_23_04.webp"],["고드름 종","souv_23_05.webp"],["눈벽의 작은 문","souv_23_06.webp"],["수정꽃 화분","souv_23_07.webp"],["푸른 발소리 구두","souv_23_08.webp"],["눈집 벽난로","souv_23_09.webp"],["두 여왕의 눈꽃 핀","souv_23_10.webp"]]],
    ["27","24","불의 왕국","불사조의 두 번째 생일",[["불씨 유리 단추","souv_24_01.webp"],["흑요석 아기 신발","souv_24_02.webp"],["불꽃 아치 등","souv_24_03.webp"],["잿빛 생일 종","souv_24_04.webp"],["깃털 우산","souv_24_05.webp"],["태양 풀무 모형","souv_24_06.webp"],["붉은 수정 거울","souv_24_07.webp"],["노을빛 이름표","souv_24_08.webp"],["졸고 있는 등불","souv_24_09.webp"],["노래하는 생일 초","souv_24_10.webp"]]],
    ["28","25","엘프의 숲","숲이 이사 가는 밤",[["걸어가는 문패","souv_25_01.webp"],["이슬 맺힌 발찌","souv_25_02.webp"],["두 갈래 매듭","souv_25_03.webp"],["달그림자 낚싯대","souv_25_04.webp"],["속삭임 부채","souv_25_05.webp"],["도토리 도시락","souv_25_06.webp"],["은발굽 편자","souv_25_07.webp"],["첫걸음 종","souv_25_08.webp"],["도토리 찻잔","souv_25_09.webp"],["거목 도시 모형","souv_25_10.webp"]]],
    ["29","26","드워프 왕국","0번 수레의 비밀",[["0번 승차권","souv_26_01.webp"],["네 박자 망치","souv_26_02.webp"],["천장 바퀴 탁본","souv_26_03.webp"],["불꽃 기관차 등","souv_26_04.webp"],["세 번째 신호기","souv_26_05.webp"],["초승달 쇠표","souv_26_06.webp"],["순금 미니 레일","souv_26_07.webp"],["지하의 안내 나팔","souv_26_08.webp"],["두 손잡이 코코아 잔","souv_26_09.webp"],["모루왕의 차장 모자","souv_26_10.webp"]]],
    ["30","28","드래곤 왕국","그림자 비행단",[["비행단 망원경","souv_28_01.webp"],["쌍둥이 비늘","souv_28_02.webp"],["협곡 바람피리","souv_28_03.webp"],["날개 달린 알 장식","souv_28_04.webp"],["열 꼬리 연","souv_28_05.webp"],["검은 발바닥 도장","souv_28_06.webp"],["활강 우승 띠","souv_28_07.webp"],["용의 금화 방석","souv_28_08.webp"],["구름 무늬 수면모","souv_28_09.webp"],["성채의 날개 휘장","souv_28_10.webp"]]],
    ["31","29","요정 왕국","초대장보다 작은 손님",[["꽃봉오리 승선패","souv_29_01.webp"],["민들레 춤구두","souv_29_02.webp"],["꿀 한 방울 접시","souv_29_03.webp"],["보랏빛 점무늬 망토","souv_29_04.webp"],["잎사귀 초대장","souv_29_05.webp"],["금실 날개핀","souv_29_06.webp"],["이슬 결정 모자","souv_29_07.webp"],["별꽃 관람석","souv_29_08.webp"],["설탕 계단 찻잔","souv_29_09.webp"],["작은 무도회 오르골","souv_29_10.webp"]]],
    ["32","33","버섯 왕국","밤마다 이사 가는 집",[["이끼 문패","souv_33_01.webp"],["거꾸로 우산","souv_33_02.webp"],["야광 포자병","souv_33_03.webp"],["달팽이 승차권","souv_33_04.webp"],["걸어가는 단추","souv_33_05.webp"],["도토리 배낭","souv_33_06.webp"],["물빛 이끼등","souv_33_07.webp"],["나이테 달력","souv_33_08.webp"],["발 달린 방석","souv_33_09.webp"],["광장 회중시계","souv_33_10.webp"]]],
    ["33","34","곤충 왕국","등번호 없는 선수",[["첫 출발 호루라기","souv_34_01.webp"],["이슬 유리구두","souv_34_02.webp"],["홀씨 비행모","souv_34_03.webp"],["잎맥 신발","souv_34_04.webp"],["꿀방울 물통","souv_34_05.webp"],["반딧불 팔찌","souv_34_06.webp"],["점박이 망원경","souv_34_07.webp"],["황금 뿔 바통","souv_34_08.webp"],["꽃잎 담요","souv_34_09.webp"],["투명 우승패","souv_34_10.webp"]]],
    ["34","35","장난감 왕국","0번 방의 장난감",[["무지개 성벽 조각","souv_35_01.webp"],["거꾸로 태엽","souv_35_02.webp"],["은박 비행기","souv_35_03.webp"],["쌍둥이 구슬","souv_35_04.webp"],["나무 철길 표지","souv_35_05.webp"],["인형극 가면","souv_35_06.webp"],["오르골 손잡이","souv_35_07.webp"],["0번 칸 표찰","souv_35_08.webp"],["별무늬 단추","souv_35_09.webp"],["접이식 왕관","souv_35_10.webp"]]],
    ["35","36","디저트 왕국","사라진 한 입",[["도넛 운전대","souv_36_01.webp"],["구름 거품기","souv_36_02.webp"],["두 빛깔 마카롱","souv_36_03.webp"],["카카오 노","souv_36_04.webp"],["박하색 풍경","souv_36_05.webp"],["포도 젤리 방석","souv_36_06.webp"],["와플 방패","souv_36_07.webp"],["체리 꼭지 종","souv_36_08.webp"],["복숭아 찻주전자","souv_36_09.webp"],["불 꺼지지 않는 초","souv_36_10.webp"]]],
    ["36","30","거인 왕국","산이 일어나는 아침",[["줄 선 조약돌","souv_30_01.webp"],["이끼 계단 발판","souv_30_02.webp"],["돌수염 빗","souv_30_03.webp"],["돌가루 항아리","souv_30_04.webp"],["접히는 돌담","souv_30_05.webp"],["구름 걸린 모자","souv_30_06.webp"],["오 분 모래시계","souv_30_07.webp"],["산눈썹 깃발","souv_30_08.webp"],["장작 불씨통","souv_30_09.webp"],["기우뚱 왕관","souv_30_10.webp"]]],
    ["37","37","크리스털 동굴","거울 속의 열한 번째 나",[["쌍둥이 수정화","souv_37_01.webp"],["보랏빛 소리통","souv_37_02.webp"],["공중 수정 화분","souv_37_03.webp"],["뒤집힌 낚싯대","souv_37_04.webp"],["작은 부유석","souv_37_05.webp"],["여덟 빛깔 렌즈","souv_37_06.webp"],["그림자 손전등","souv_37_07.webp"],["두근두근 결정","souv_37_08.webp"],["온기 품은 베개","souv_37_09.webp"],["열한 번째 왕좌","souv_37_10.webp"]]],
    ["38","27","정령의 세계","파란색이 숨은 곳과 안개바람의 이름",[["버섯길 손전등","souv_27_01.webp"],["반딧불 유리등","souv_27_02.webp"],["잎맥 귀걸이","souv_27_03.webp"],["달아나는 이슬 구슬","souv_27_04.webp"],["여섯 빛 스카프","souv_27_05.webp"],["고목 별단추","souv_27_06.webp"],["폭포 오르골","souv_27_07.webp"],["빛의 나비 브로치","souv_27_08.webp"],["이끼 낮잠 베개","souv_27_09.webp"],["작은 빛의 창문","souv_27_10.webp"]]],
    ["39","39","음악 왕국","한 박자짜리 도둑과 마흔 화음의 밤",[["첫음 문고리","souv_39_01.webp"],["짝짝이 건반","souv_39_02.webp"],["달빛 바이올린 활","souv_39_03.webp"],["박자 물방울","souv_39_04.webp"],["손바닥 탬버린","souv_39_05.webp"],["일곱 줄 하프","souv_39_06.webp"],["극장 망원안경","souv_39_07.webp"],["그림자 지휘봉","souv_39_08.webp"],["꿈결 오르골","souv_39_09.webp"],["황금 발자국 조명","souv_39_10.webp"]]],
    ["40","40","꿈속 세계","도망친 아침을 찾아서: 기억이 머무는 방",[["햇살 나룻배","souv_40_01.webp"],["구름 등대 랜턴","souv_40_02.webp"],["별모래 시계","souv_40_03.webp"],["별빛 책갈피","souv_40_04.webp"],["새벽 승차표","souv_40_05.webp"],["거울 정원 조각","souv_40_06.webp"],["무지개 잠옷 깃","souv_40_07.webp"],["여덟 성좌 종추","souv_40_08.webp"],["기억의 찻잔","souv_40_09.webp"],["기억이 머무는 열쇠","souv_40_10.webp"]]]
  ];

  /* ── 파생 인덱스 ── */
  var TOWER_SOUV_BY_ID = {};
  TOWER_SOUVENIRS.forEach(function (s) { TOWER_SOUV_BY_ID[s.id] = s; });
  var ANGAE_BY_NO = {};
  ANGAE_THEMES.forEach(function (t) { ANGAE_BY_NO[t[1]] = { slot: t[0], no: t[1], label: t[2], chapterTitle: t[3], souvenirs: t[4] }; });

  /* ── 작은 도우미 ── */
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function pickStrings(v) { var out = []; arr(v).forEach(function (x) { if (typeof x === 'string' && x && out.indexOf(x) < 0) out.push(x); }); return out; }
  function lsGet(k) { try { return global.localStorage ? global.localStorage.getItem(k) : null; } catch (e) { return null; } }
  function parseJSON(raw) { if (!raw) return null; try { var v = JSON.parse(raw); return v; } catch (e) { return null; } }

  /* ── 소스 읽기 ────────────────────────────────────────────────────────
   * ① 호스트 레코드: window.YSYS_CORE.getRecord() (index.html 의 record() — 현재 학생·scope 그대로)
   *    없으면 localStorage 에서 '…ysystem:roomreview:skins:r2' 맵을 찾아 'student:<id>' 레코드를 본다.
   * ② 호스트 레코드가 아예 없을 때만(단독/데모) 원시 키 폴백. */
  function coreRecord() {
    try {
      var C = global.YSYS_CORE;
      if (C && typeof C.getRecord === 'function') {
        var r = C.getRecord();
        if (isObj(r)) return r;
      }
    } catch (e) {}
    return null;
  }
  function hostRecordFromLS(studentId) {
    try {
      var ls = global.localStorage;
      if (!ls || typeof ls.key !== 'function') return null;
      var want = 'student:' + String(studentId || 'demo-01');
      var keys = [];
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (k && k.length >= HOST_RECORD_KEY.length && k.slice(-HOST_RECORD_KEY.length) === HOST_RECORD_KEY) keys.push(k);
      }
      for (var j = 0; j < keys.length; j++) {
        var doc = parseJSON(ls.getItem(keys[j]));
        if (isObj(doc) && isObj(doc[want])) return doc[want];
      }
    } catch (e) {}
    return null;
  }
  function readSources(opts) {
    opts = opts || {};
    var sid = String(opts.studentId || 'demo-01');
    var viaCore = false, rec = coreRecord();
    if (rec) viaCore = true; else rec = hostRecordFromLS(sid);
    var tower = null, profile = null, ourState = null, ourSettings = null;
    if (rec) {
      if (isObj(rec.tower)) tower = rec.tower;
      if (isObj(rec.angae) && isObj(rec.angae.profile)) profile = rec.angae.profile;
      if (isObj(rec.our)) {
        ourState = parseJSON(rec.our[OUR_STATE_KEY]);
        ourSettings = parseJSON(rec.our[OUR_SETTINGS_KEY]);
        if (!isObj(ourState)) ourState = null;
        if (!isObj(ourSettings)) ourSettings = null;
      }
    }
    /* 탑 단독 키는 학생별 키라 호스트 레코드에 tower 가 없어도 같은 학생이면 그대로 읽는다. */
    if (!tower) {
      var t = parseJSON(lsGet(TOWER_STORE_KEY + ':student:' + sid));
      if (isObj(t)) tower = t;
    }
    /* 성좌 프로필·우리 상태의 원시 localStorage 키는 학생 구분이 없어 호스트 레코드가 없을 때만 본다. */
    if (!rec) {
      var p = parseJSON(lsGet(ANGAE_PROFILE_KEY));
      if (isObj(p)) profile = p;
      var os = parseJSON(lsGet(OUR_STATE_KEY)); if (isObj(os)) ourState = os;
      var og = parseJSON(lsGet(OUR_SETTINGS_KEY)); if (isObj(og)) ourSettings = og;
    }
    return {
      studentId: sid, hostRecord: !!rec, hostRecordViaCore: viaCore,
      tower: tower, angaeProfile: profile, ourState: ourState, ourSettings: ourSettings
    };
  }

  /* ── 무한의 탑 파생 ── */
  function chapterOfFloor(floor) {
    floor = Number(floor) || 0;
    if (floor < 1) return null;
    var N = TOWER_MADI.length, M = 10;
    var idx = Math.floor((floor - 1) / M) % N;
    var cycle = Math.floor((floor - 1) / (M * N));
    var m = TOWER_MADI[idx];
    return { idx: idx, cycle: cycle, no: m.no, name: m.name, title: m.title, badge: m.badge,
      boss: m.boss, treasure: m.treasure, bossSouv: m.bossSouv,
      zone: (cycle * N + idx + 1) + '마디' };
  }
  function souvenirFloorOf(id) {
    for (var i = 0; i < TOWER_MADI.length; i++) {
      var m = TOWER_MADI[i];
      if (m.treasure === id) return i * 10 + 5;
      if (m.bossSouv === id) return i * 10 + 10;
    }
    return 0;
  }
  function starMilestoneFor(floor) {
    floor = Number(floor) || 0;
    if (floor < 1) return null;
    for (var i = 0; i < TOWER_STAR_CURVE.length; i++) {
      var b = TOWER_STAR_CURVE[i];
      var hi = b.to == null ? Infinity : b.to;
      if (floor < b.from || floor > hi) continue;
      if (floor < b.first || (floor - b.first) % b.step !== 0) return null;
      return b.kind;
    }
    return null;
  }

  /* 무한의 탑 상태 → learn[] */
  function towerToLearn(state) {
    if (!isObj(state)) return [];
    var keepers = [], madiTitles = [], souvenirs = [], badges = [], honors = [], seen = {};

    /* 1) 마디 보스 통과 — badges[kind='madi'] ∪ flags[] */
    var floors = {};
    arr(state.badges).forEach(function (b) {
      if (isObj(b) && b.kind === 'madi') { var n = Math.round(Number(b.floor) || 0); if (n > 0) floors[n] = 1; }
    });
    arr(state.flags).forEach(function (f) { var n = Math.round(Number(f) || 0); if (n > 0) floors[n] = 1; });
    var floorList = Object.keys(floors).map(Number).sort(function (a, b) { return b - a; });
    floorList.forEach(function (floor) {
      var ch = chapterOfFloor(floor);
      if (!ch) return;
      var k = TOWER_KEEPERS[ch.boss];
      if (k && !seen['lrn-keeper-' + floor]) {
        seen['lrn-keeper-' + floor] = 1;
        keepers.push({
          id: 'lrn-keeper-' + floor, kind: 'keeper', floor: floor,
          name: k.name, subtitle: k.role, date: '',
          img: (KEEPER_IMG_KEYS.indexOf(ch.boss) >= 0) ? '../assets/keepers/' + ch.boss + '.webp' : FALLBACK_LEARN_ICON,
          kicker: floor + '층 수호자',
          caption: ch.name + ' ' + floor + '층 문을 지키던 ' + k.role + ' 수호자와 친구가 되었어요. ' + floor + '층을 통과할 때 받는 「' + ch.badge + '」과 짝이에요.'
        });
      }
      if (!seen['lrn-title-madi-' + floor]) {
        seen['lrn-title-madi-' + floor] = 1;
        madiTitles.push({
          id: 'lrn-title-madi-' + floor, kind: 'title', floor: floor,
          name: ch.title, subtitle: ch.name + ' 마디 칭호', date: '',
          img: FALLBACK_TITLE_ICON, kicker: '칭호',
          caption: '무한의 탑 ' + floor + '층(' + ch.name + ')을 통과해 받은 마디 칭호예요.'
        });
      }
    });

    /* 2) 기념 유물 — souvenirs[] (별 최초 돌파 마그넷 구간 10~50층은 '마그넷 유물'로) */
    var magnetFloors = {};
    arr(state.claimedStarMilestones).forEach(function (f) {
      var n = Math.round(Number(f) || 0);
      if (n > 0 && starMilestoneFor(n) === 'magnet') magnetFloors[n] = 1;
    });
    pickStrings(state.souvenirs).forEach(function (id) {
      if (seen['lrn-souv-' + id]) return;
      seen['lrn-souv-' + id] = 1;
      var sv = TOWER_SOUV_BY_ID[id] || null;
      var floor = souvenirFloorOf(id);
      var ch = floor ? chapterOfFloor(floor) : null;
      var isMagnet = !!magnetFloors[floor];
      var kind = isMagnet ? 'magnet' : 'souvenir';
      var kicker = isMagnet ? '마그넷 유물' : '기념 유물';
      var isTreasure = !!(ch && id === ch.treasure);
      var where = ch ? (ch.name + ' ' + (isTreasure ? '보물 상자' : '마디 보스')) : '무한의 탑';
      souvenirs.push({
        id: 'lrn-souv-' + id, kind: kind, floor: floor || undefined,
        name: sv ? sv.name : '기억 유물',
        subtitle: where + ' 유물', date: '',
        img: sv ? '../assets/souvenirs/' + id + '.webp' : FALLBACK_LEARN_ICON,
        kicker: kicker,
        caption: sv ? sv.desc : '무한의 탑에서 얻은 기념 유물이에요.',
        info: [
          ['종류', kicker],
          ['마디', ch ? ch.name : '—'],
          ['받은 층', floor ? floor + '층' : '—'],
          ['받은 날', '—']
        ]
      });
    });

    /* 3) 별 최초 돌파 기념 배지 — badges[kind='badge'] */
    arr(state.badges).forEach(function (b) {
      if (!isObj(b) || b.kind !== 'badge') return;
      var floor = Math.round(Number(b.floor) || 0);
      if (floor <= 0 || seen['lrn-badge-' + floor]) return;
      seen['lrn-badge-' + floor] = 1;
      var ch = chapterOfFloor(floor);
      badges.push({
        id: 'lrn-badge-' + floor, kind: 'badge', floor: floor,
        name: String(b.name || (floor + '층 기념 배지')),
        subtitle: '별 최초 돌파 기념 배지', date: '',
        img: FALLBACK_TITLE_ICON, kicker: '기념 배지',
        caption: '무한의 탑 ' + floor + '층을 처음 넘어 받은 기념 배지예요.' + (ch ? ' (' + ch.name + ')' : '')
      });
    });

    /* 4) 명예 칭호 — honorTitles[] */
    arr(state.honorTitles).forEach(function (t) {
      if (!isObj(t)) return;
      var floor = Math.round(Number(t.floor) || 0);
      var title = String(t.title || '').trim();
      if (!title) return;
      var id = 'lrn-title-honor-' + floor + '-' + title;
      if (seen[id]) return;
      seen[id] = 1;
      honors.push({
        id: id, kind: 'title', floor: floor || undefined,
        name: title, subtitle: '명예 칭호', date: '',
        img: FALLBACK_TITLE_ICON, kicker: '칭호',
        caption: '무한의 탑 ' + floor + '층을 넘어 받은 명예 칭호예요.'
      });
    });

    return keepers.concat(souvenirs, badges, madiTitles, honors);
  }

  /* 별빛 항해록 성좌 프로필 → adventure[] */
  function angaeToAdventure(profile) {
    if (!isObj(profile)) return [];
    var list = pickStrings(profile.souvenirs);
    var out = [], seen = {};
    /* 프로필 souvenirs[] 는 얻은 순서(뒤로 쌓임) → 최근에 얻은 것부터 보여 준다 */
    for (var i = list.length - 1; i >= 0; i--) {
      var id = list[i];
      if (seen[id]) continue;
      seen[id] = 1;
      var m = /^adv_(\d{2})_(\d{2})_/.exec(id);
      if (!m) continue;
      var theme = ANGAE_BY_NO[m[1]];
      if (!theme) continue;
      var gate = parseInt(m[2], 10);
      var sv = theme.souvenirs[gate - 1];
      if (!sv) continue;
      out.push({
        id: 'adv-' + id, kind: 'souvenir',
        name: sv[0], theme_no: theme.slot, theme_name: theme.label, date: '',
        img: '../angae/themes/' + theme.slot + '/img/' + sv[1],
        caption: theme.label + ' · ' + theme.chapterTitle + '에서 얻은 기념품이에요.'
      });
    }
    return out;
  }

  /* 우리 탭 상태 → our[] */
  function ourToOur(state, settings) {
    if (!isObj(state)) return [];
    var out = [];
    var progress = Number(state.progress);
    if (!isFinite(progress)) progress = 0;
    var goal = isObj(settings) && Number(settings.goalTotal) > 0 ? Number(settings.goalTotal) : null;
    var maxStage = OUR_GOAL_STAGES.length;
    if (goal) {
      maxStage = 0;
      for (var g = 0; g < OUR_GOAL_STAGES.length; g++) if (OUR_GOAL_STAGES[g] <= goal) maxStage = g + 1;
    }
    for (var i = OUR_GOAL_STAGES.length; i >= 1; i--) {
      if (i > maxStage) continue;
      var thr = OUR_GOAL_STAGES[i - 1];
      if (progress < thr) continue;
      out.push({
        id: 'our-tree-' + i, kind: 'tree', stage: i,
        name: '우리 반 황금 나무 ' + i + '단계', date: '',
        img: '../assets/our_v2/objs/tree_s' + i + '.png', imgKind: 'px', px: true,
        kicker: i + '단계',
        caption: '우리 반이 함께 모은 ' + thr + '조각으로 황금 나무가 ' + i + '단계가 되었어요. 증표 이름은 「' + (OUR_MILESTONE_NAMES[thr] || thr + ' 조각 증표') + '」이에요.'
      });
    }
    var counts = {}, order = [];
    arr(state.receivedStamps).forEach(function (sk) {
      var id = String(sk || '');
      if (!hasOwn(OUR_STAMP_NAMES, id)) return;
      if (!counts[id]) { counts[id] = 0; order.push(id); }
      counts[id]++;
    });
    order.sort(function (a, b) { return (parseInt(a.slice(6), 10) || 99) - (parseInt(b.slice(6), 10) || 99); });
    order.forEach(function (id) {
      var name = OUR_STAMP_NAMES[id], c = counts[id];
      out.push({
        id: 'our-stamp-' + id, kind: 'stamp', name: name, house: '', date: '',
        img: 'assets/our/ic_stamp.png', imgKind: 'px', px: true, kicker: '방문 도장',
        caption: '우리 반 친구 집을 방문해 받은 ' + name + '이에요.' + (c > 1 ? ' 지금까지 ' + c + '번 모았어요.' : '')
      });
    });
    return out;
  }

  /* Y 아케이드 — 결정 3(a): 0073 빈 계약 응답 (trophies 0 · slots 5칸 null · counts 0) */
  function emptyArcade(meta) {
    meta = meta || {};
    var byGame = {};
    GAMES.forEach(function (g) { byGame[g] = 0; });
    return {
      ok: true, schema_version: '0073',
      viewer_role: meta.viewerRole === 'teacher' ? 'teacher' : 'student',
      student_id: meta.studentId || null,
      returned: 0, limit: 60,
      counts: { total: 0, by_game: byGame },
      slots: [null, null, null, null, null],
      trophies: []
    };
  }

  var META_KEYS = ['studentId', 'studentName', 'className', 'grade', 'classNo', 'viewerRole', 'preview', 'npc', 'channel', 'demo'];
  function buildMeta(opts) {
    opts = opts || {};
    var meta = {};
    META_KEYS.forEach(function (k) { if (opts[k] !== undefined) meta[k] = opts[k]; });
    if (!meta.viewerRole) meta.viewerRole = 'student';
    meta.preview = !!meta.preview;
    meta.npc = !!meta.npc;
    if (meta.demo === undefined) meta.demo = false; else meta.demo = !!meta.demo;
    meta.generatedAt = new Date().toISOString();
    return meta;
  }

  /* 실데이터 payload — layout 어댑터(buildPayload)가 감싸 floor2_items 를 붙인다. */
  function buildData(opts) {
    opts = opts || {};
    var src = isObj(opts.sources) ? opts.sources : readSources(opts);
    var meta = buildMeta(opts);
    return {
      meta: meta,
      learn: towerToLearn(src.tower),
      adventure: angaeToAdventure(src.angaeProfile),
      our: ourToOur(src.ourState, src.ourSettings),
      arcade: emptyArcade(meta)
    };
  }

  global.YSYS_ROOM2F_DATA = {
    VERSION: VERSION,
    readSources: readSources, buildMeta: buildMeta, buildData: buildData,
    towerToLearn: towerToLearn, angaeToAdventure: angaeToAdventure, ourToOur: ourToOur, emptyArcade: emptyArcade,
    chapterOfFloor: chapterOfFloor, souvenirFloorOf: souvenirFloorOf, starMilestoneFor: starMilestoneFor,
    tables: { madi: TOWER_MADI, keepers: TOWER_KEEPERS, souvenirs: TOWER_SOUVENIRS, starCurve: TOWER_STAR_CURVE,
      stampNames: OUR_STAMP_NAMES, goalStages: OUR_GOAL_STAGES, milestones: OUR_MILESTONE_NAMES, themes: ANGAE_THEMES }
  };
})(typeof window !== 'undefined' ? window : this);
