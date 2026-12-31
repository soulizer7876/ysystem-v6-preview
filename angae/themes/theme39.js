/* 별빛 항해록 테마팩 · slot 39 · 정본 39 music_kingdom 「음악 왕국」 《한 박자짜리 도둑과 마흔 화음의 밤》 (제8성좌 〈거울의 별〉 4/5장) — 원문 무수정 · 규칙 층만 부가 */
/* schema angae.theme-pack/v1 · 빌드: work/beta_adventure_theme39_build/build_theme39.py · 검증: tools/validate_theme_pack.py */
(window.ANGAE_THEMES = window.ANGAE_THEMES || {})['39'] = {
 "schema": "angae.theme-pack/v1",
 "meta": {
  "schema": "angae.theme-pack/v1",
  "slot": "39",
  "themeNo": "39",
  "themeKey": "music_kingdom",
  "constellationId": "constellation_08_mirror",
  "constellationName": "제8성좌 〈거울의 별〉",
  "constellationOrder": 4,
  "chapterLabel": "제39장",
  "label": "음악 왕국",
  "chapterTitle": "한 박자짜리 도둑과 마흔 화음의 밤",
  "hook": "3장 정령의 세계에서 안개바람이 맑게 걷히자, 저 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 울리며 너를 불렀다! 그런데 정문에 도착하자 기막힌 소동이 벌어지고 있다—여덟 대륙의 소리가 한데 모였는데, 모든 곡에서 딱 '한 박자'씩 감쪽같이 사라져 버린 것! 첫 음이 빠져 손님들이 뒤뚱뒤뚱 뒷걸음질로 입장하고, 피아노 계단의 세 번째 검은 건반이 혼자 쿵 내려앉았으며, 바이올린 광장에선 누군가 가장 가는 줄을 발가락으로 톡 튕기고 달아난다! 대교향곡을 앞두고 딱 한 박자만 훔쳐 가는 정체불명의 도둑은 대체 누구일까?",
  "hook51": "여덟 대륙의 소리가 모인 음악 왕국! 모든 곡에서 딱 '한 박자'씩 감쪽같이 사라졌어. 첫 음이 빠져 손님들은 뒷걸음질 입장, 피아노 계단은 혼자 쿵! 대체 누가 훔쳐 간 걸까?",
  "worldKey": "arc8_key_forty_harmony_baton",
  "worldKeyName": "마흔 화음의 지휘봉",
  "derivedWorldKey": null,
  "constellationOnClear": null,
  "prev": {
   "slot": "38",
   "themeNo": "27",
   "label": "정령의 세계",
   "chapterTitle": "파란색이 숨은 곳과 안개바람의 이름"
  },
  "next": {
   "slot": "40",
   "themeNo": "40",
   "label": "꿈속 세계",
   "chapterTitle": "도망친 아침을 찾아서: 기억이 머무는 방",
   "teaser": "깨우는 종이 울려도 해가 뜨지 않는다! 별 대신 동전이 닿는 별빛 나루터… 「제8성좌 〈거울의 별〉 다섯 번째 항로가 깨어나고 있어!」 5번 테마 40 꿈속 세계 《도망친 아침을 찾아서: 기억이 머무는 방》의 문이 열린다!"
  },
  "source": "P8_39_music_kingdom_raw.md (345줄) · 39_music_kingdom.json (R02 rev2)",
  "saveKey": "angae_theme39_v1",
  "mapshopKey": null,
  "tone": {
   "accent": "#b8892b",
   "glow": "#fff0c2"
  },
  "copy": {
   "coverTitleHtml": "한 박자짜리 도둑과<br>마흔 화음의 밤",
   "finalPlace": "꿈속 세계",
   "titleWord": "음악 왕국 칭호",
   "badTitles": {
    "lantern": "꺼져 가는 음표 등불",
    "hp": "지친 음악 왕국 여행자"
   },
   "companionHint": "동료가 함께할수록 주사위 성공 가능성이 높아져요 (최대 2명). 39-10 히든 대결말은 동료 4명 이상 · 위험 거점 성공 2회 이상 · 마음 거울 숨은 성향이 조건이에요.",
   "revoyageLabel": "재탐험 (음악 왕국을 다시 걷기)",
   "voyageWord": "탐험"
  }
 },
 "gates": [
  {
   "no": 1,
   "id": "g01",
   "gateId": "music_kingdom/unit_01",
   "place": "멜로디 정문",
   "title": "첫 음이 사라져 뒷걸음질로 입장하는 손님들",
   "genre": "음향·관찰 · 정문 현장 감식",
   "link": "arc8_key_morning_mist_bottle 또는 adv_27_10_little_light_window (3장 맑아진 아침 안개병 / 작은 빛의 창문)",
   "keeper": {
    "name": "선율새 멜로",
    "short": "멜로",
    "img": "keeper_39_01.webp"
   },
   "souvenir": {
    "name": "첫음 문고리",
    "id": "adv_39_01_first_note_door_knob",
    "img": "souv_39_01.webp"
   },
   "marker": "isle_melody_gate.webp",
   "map": [
    820,
    880
   ],
   "view": [
    49,
    58,
    1.9
   ],
   "narration": "화려한 음표 아치가 반짝이는 '멜로디 정문'. 그런데 손님들이 하나같이 뒤뚱뒤뚱 뒷걸음질로 입장하고 있다! 첫 음이 사라져 정문이 제대로 열리지 않는 모양이다. 선율새 멜로가 문 위에서 맑은 울음으로 날아온다.",
   "keeperLine": {
    "speaker": "멜로",
    "note": "",
    "text": "\"정문의 첫 음이 사라져서 손님들이 자꾸 뒷걸음질로 들어가! 리듬 모래시계로 시간을 한 박자 늦추면 빈칸에 찍힌 작은 발자국이 보일 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "정문 바닥에 새겨진 음표 눈금과 발자국 방향을 손끝으로 짚어 본다",
     "result": "첫 음표 자리에만 하얗게 빈칸이 비어 있고, 그 안에 아주 작은 검은 발자국이 콕 찍혀 있다!",
     "marker": "(+1, 단서: d39_g1_note_blank)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "멜로에게 첫 음이 언제부터 사라졌는지 노래처럼 흥얼거려 본다",
     "result": "멜로가 깃털을 바짝 세운다. \"어제 저녁부터야. 문이 열리기 전에 누가 딱 한 박자만 슬쩍 가져갔어.\"",
     "marker": "(+1, 단서: d39_g1_melo_song)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "리듬 모래시계를 거꾸로 돌리고 정문 앞을 힘차게 뛰어가 빈칸을 들여다본다",
     "result": "모래시계가 뒤집히자 시간이 한 박자 늦춰지며, 빈칸 속에서 작은 검은 발이 살짝 움찔하는 게 보인다!",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "첫음 문고리를 살살 흔들어 문 너머의 소리를 들어 본다",
     "result": "\"또록—\" 문고리 소리에 문 안에서 \"나도 끼어도 돼?\" 아주 작은 숨소리가 새어 나온다!",
     "marker": "(+1, 단서: d39_g1_knob_listen)"
    }
   ],
   "memory": {
    "cond": "맑아진 아침 안개병 또는 작은 빛의 창문",
    "text": "3장에서 받은 맑아진 아침 안개병의 바람에 1장 산호초 세 박자 리듬을 실어 보낸다! 맑은 아침 바람이 세 박자 리듬을 싣고 불어오자, 첫음 문이 활짝 열리며 정문이 눈부시게 반짝인다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_morning_mist_bottle"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "adv_27_10_little_light_window"
       }
      }
     ],
     "why": "맑아진 아침 안개병 또는 작은 빛의 창문 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 정문이 \"쿵!\" 닫히며 손님들이 우르르 밀려났다! 멜로가 정문 기둥의 멜로디 정문 음향 공명판을 가리키며 외친다. \"공명판 잠금을 풀어야 첫 음이 다시 울려! 공명판의 소리와 자연·과학 상식 인증 한 문제만 얼른 풀어 줘!\"",
    "success": "\"도—레—미!\" 정문이 첫 음을 맑게 울리며 활짝 열렸고, 손님들이 박수를 치며 반듯하게 입장했다! (주사위 +2)",
    "fail": "정문이 \"도레미… 파?\" 엉뚱한 음을 내며 손님들이 빙글빙글 돌아 버렸고, 멜로가 그 리듬에 맞춰 춤을 추자 모두가 깔깔 웃으며 입장했다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "정문 빈칸에 작은 검은 발자국이 또렷해졌다! 한 박자만큼 짧고 동그란 발자국이 피아노 건반 계단 쪽으로 이어져 있다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·추적",
     "label": "리듬 모래시계를 거꾸로 돌려 한 박자 늦춘 뒤 빈칸 발자국을 따라간다 → 시간이 한 박자 늦춰지며 피아노 건반 계단으로 이어진 발자국이 또렷해진다!",
     "dice": false,
     "route": "r39_flip_follow",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 가벼운 첫 멜로 비행!",
     "label": "멜로의 등에 올라 정문 위를 날아 빈칸을 내려다본다!",
     "dice": true,
     "route": "",
     "success": "멜로의 등에서 내려다보니 빈칸 발자국이 반짝이는 길처럼 보였고 첫 음의 열쇠도 함께 찾았다!",
     "fail": "멜로가 방향을 틀어 문 위 깃발에 툭 걸렸고, 멜로가 웃으며 다시 날아올랐다!"
    },
    {
     "idx": 2,
     "mark": "안전·합창",
     "label": "멜로와 함께 정문 앞에서 첫 음 \"도—!\"를 길게 노래한다 → 사라졌던 첫 음이 돌아오며 문이 환하게 빛난다!",
     "dice": false,
     "route": "r39_sing_first_note",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "멜로가 첫음 문고리를 날개로 쓸어 올리며 묻는다. \"누군가 실수로 첫 음을 가져가 버렸다면, 너는 어떻게 할래?\"",
    "question": "누군가 실수로 첫 음을 가져가 버렸다면, 너는 어떻게 할래?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "멜로의 노랫소리가 ‘맑게’ 울렸어. ‘첫 음을 잃은 마음을 먼저 헤아렸어. 문이 별빛 음표가 떠올랐어.’",
     "special": "멜로가 ‘높이’ 날아올라 힘차게 울었어! ‘뒷걸음질하는 손님들 사이를 뚫고 첫 음을 되찾았으니, 정문의 첫음 수호자 자리를 줄게!’",
     "normal": "멜로가 문 위에 앉아 고개를 갸웃했어. ‘빈칸의 발자국을 읽는 눈, 예리하구나.’"
    }
   },
   "endings": [
    {
     "id": "v39_g01_normal",
     "tier": "normal",
     "label": "일반",
     "title": "뒷걸음질 입장 소동",
     "summary": "정문의 첫 음이 사라진 까닭을 찾고 첫 음을 되찾아, 첫음 문고리를 받아 피아노 건반 계단으로 출발한다.",
     "bookLine": "멜로디 정문에서 첫 음이 사라져 손님들이 뒷걸음질하던 소동을 풀었다.",
     "grantFlag": "v39_tiny_footprint_1",
     "grantFlags": [
      "v39_tiny_footprint_1"
     ]
    },
    {
     "id": "v39_g01_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "빈칸 속 작은 발자국",
     "summary": "빈칸에 찍힌 동그란 검은 발자국을 찾아내 계단 쪽으로 향한다!",
     "bookLine": "첫 음의 빈칸에서 범인의 작은 검은 발자국을 발견했다.",
     "grantFlag": "v39_small_footprint_in_gap",
     "grantFlags": [
      "v39_tiny_footprint_1",
      "v39_small_footprint_in_gap"
     ]
    },
    {
     "id": "v39_g01_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "모래시계 박자 흉내",
     "summary": "뒤집은 모래시계 박자에 맞춰 손님들과 빙글빙글 엉뚱한 입장 퍼레이드를 벌이며 웃었다!",
     "bookLine": "뒤집은 모래시계 박자에 맞춰 손님들과 엉뚱한 입장 퍼레이드를 벌였다.",
     "grantFlag": "v39_hourglass_beat_mimic",
     "grantFlags": [
      "v39_tiny_footprint_1",
      "v39_hourglass_beat_mimic"
     ]
    },
    {
     "id": "v39_g01_special",
     "tier": "special",
     "label": "특별",
     "title": "정문의 첫음 수호자",
     "summary": "아침 안개병 바람과 산호초 리듬으로 첫 음을 되찾아, 멜로에게 '정문의 첫음 수호자' 자리를 얻는다!",
     "bookLine": "멜로디 정문의 첫 음을 되찾아 빈칸 속 발자국의 주인을 쫓기 시작했다.",
     "grantFlag": "v39_first_note_guardian",
     "grantFlags": [
      "v39_tiny_footprint_1",
      "v39_small_footprint_in_gap",
      "v39_first_note_guardian"
     ]
    }
   ],
   "b5Target": 3,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "첫 음표 자리에만 하얗게 빈칸이 비어 있고, 그 안에 아주 작은 검은 발자국이 콕 찍혀 있다!",
    "B": "멜로가 깃털을 바짝 세운다. \"어제 저녁부터야. 문이 열리기 전에 누가 딱 한 박자만 슬쩍 가져갔어.\"",
    "C": "모래시계가 뒤집히자 시간이 한 박자 늦춰지며, 빈칸 속에서 작은 검은 발이 살짝 움찔하는 게 보인다!",
    "D": "\"또록—\" 문고리 소리에 문 안에서 \"나도 끼어도 돼?\" 아주 작은 숨소리가 새어 나온다!",
    "M": "3장에서 받은 맑아진 아침 안개병의 바람에 1장 산호초 세 박자 리듬을 실어 보낸다! 맑은 아침 바람이 세 박자 리듬을 싣고 불어오자, 첫음 문이 활짝 열리며 정문이 눈부시게 반짝인다! (특별 엔딩 직결)",
    "F": "정문이 \"도레미… 파?\" 엉뚱한 음을 내며 손님들이 빙글빙글 돌아 버렸고, 멜로가 그 리듬에 맞춰 춤을 추자 모두가 깔깔 웃으며 입장했다!"
   },
   "flagRaw": ""
  },
  {
   "no": 2,
   "id": "g02",
   "gateId": "music_kingdom/unit_02",
   "place": "피아노 건반 계단",
   "title": "혼자 내려앉은 검은 건반과 '나도 끼어도 돼?'",
   "genre": "추적·리듬 · 1차 반전(수줍은 아기 쉼표!)",
   "link": "adv_39_01_first_note_door_knob (39-01 첫음 문고리)",
   "keeper": {
    "name": "건반애벌레 키",
    "short": "키",
    "img": "keeper_39_02.webp"
   },
   "souvenir": {
    "name": "짝짝이 건반",
    "id": "adv_39_02_mismatched_key",
    "img": "souv_39_02.webp"
   },
   "marker": "isle_piano_key_stairs.webp",
   "map": [
    350,
    585
   ],
   "view": [
    6,
    45,
    1.9
   ],
   "narration": "하얗고 까만 건반이 층층이 놓인 '피아노 건반 계단'. 오르려는데 세 번째 검은 건반이 \"쿵!\" 혼자 내려앉아 있다! 건반애벌레 키가 몸을 꼬물거리며 입을 뻐끔거린다.",
   "keeperLine": {
    "speaker": "키",
    "note": "",
    "text": "\"검은 건반이 계속 혼자 내려가! 계단 밑에 속삭임 마이크를 대 보면 누가 밟고 있는지 들릴지도 몰라.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "흰 건반과 검은 건반의 높낮이를 살피며 세 번째 검은 건반의 움직임을 기록한다",
     "result": "세 번째 검은 건반만 '미' 음보다 낮게 가라앉아 있고, 그 밑에 작은 그림자가 쏙 숨어 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "키에게 검은 건반이 언제부터 내려앉았는지 캐어 본다",
     "result": "키의 더듬이가 꿈틀한다. \"한 박자 전부터야! 밟을 때마다 '나도 끼어도 돼?' 하는 소리가 나.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "계단 위에서 폴짝 뛰어올라 세 번째 검은 건반을 두 손으로 눌러 본다",
     "result": "\"쿵—솔!\" 건반이 깊게 내려앉으며 \"앗!\" 작은 놀란 소리가 들려온다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "계단 밑에 속삭임 마이크를 대고 두 마디 쉬어 주는 소리를 들어 본다",
     "result": "\"쉬— 이— 나도 끼어도 돼?\" 수줍은 목소리가 계단 밑에서 또렷이 울린다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-01 기념품 「첫음 문고리」",
    "text": "39-01의 첫음 문고리를 살살 두드려 계단 밑 아기 쉼표에게 신호를 보낸다! 문고리 소리가 작은 북소리처럼 퍼지자 계단 밑에서 \"나도 끼어도 돼?\" 가느다란 숨소리가 반갑게 답한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_01_first_note_door_knob"
       }
      }
     ],
     "why": "39-01 기념품 「첫음 문고리」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 건반 계단 전체가 \"와르르!\" 내려앉으며 키가 굴러떨어질 뻔했다! 키가 계단 난간의 피아노 계단 균형 조율판을 가리키며 외친다. \"조율판을 맞춰야 계단이 다시 올라와! 조율판의 소리와 진동·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "\"도레미파솔—\" 건반들이 제자리로 올라왔고, 세 번째 검은 건반만 살짝 웃으며 한 박자 여유를 남겼다! (주사위 +2)",
    "fail": "건반들이 제멋대로 내려앉아 계단이 미끄럼틀이 됐고, 키와 함께 꼬물꼬물 미끄러져 내려오며 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "계단 밑에서 동그란 검은 그림자가 데굴 굴러 나왔다—한 박자를 훔친 범인은 도둑이 아니라, 모두의 노래 속에서 숨 쉴 자리를 찾던 수줍은 '아기 쉼표'였다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·위로",
     "label": "속삭임 마이크로 아기 쉼표에게 \"천천히 말해도 돼\" 하고 말을 건넨다 → \"나도… 끼어도 돼?\" 목소리가 북소리처럼 퍼지며 계단이 부드럽게 길을 연다!",
     "dice": false,
     "route": "r39_talk_rest",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "키의 등에 올라타 건반 계단을 타고 내려가 본다!",
     "dice": true,
     "route": "",
     "success": "\"도레미파솔—\" 가뿐히 내려가 계단 밑에서 아기 쉼표와 눈을 맞췄다!",
     "fail": "건반이 쿵 꺾여 계단 사이에 쏙 끼었고, 키가 이끌어 주며 한참 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·박자",
     "label": "키와 함께 건반을 하나씩 두드려 \"하나, 둘, 쉬어—\" 아기 쉼표의 숨박자에 맞춘다 → 아기 쉼표가 방긋 웃으며 계단 위로 둥실 떠오른다!",
     "dice": false,
     "route": "r39_key_pat",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "키가 짝짝이 건반을 몸으로 감으며 묻는다. \"수줍어서 숨어 있는 친구에게 어떻게 말을 걸어 줄래?\"",
    "question": "수줍어서 숨어 있는 친구에게 어떻게 말을 걸어 줄래?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "키의 몸이 ‘몽글몽글’ 부풀었어. ‘수줍은 목소리를 기다려 줬어. 건반들이 발밑에 작은 음표를 틔웠어.’",
     "special": "키가 ‘꼬물!’ 몸을 세우며 외쳤어! ‘작은 검은 건반 아래까지 찾아갔구나!’ 계단의 다정한 청중 자리가 네 몫이 됐어.",
     "normal": "키가 계단에 몸을 기댔어. 작은 숨소리도 놓치지 않고 듣는 귀라니, 계단이 한결 부드러워 보였어."
    }
   },
   "endings": [
    {
     "id": "v39_g02_normal",
     "tier": "normal",
     "label": "일반",
     "title": "혼자 내려간 검은 건반",
     "summary": "혼자 내려앉은 세 번째 검은 건반의 비밀을 쫓아, 짝짝이 건반을 받아 바이올린 광장으로 향한다.",
     "bookLine": "피아노 건반 계단에서 혼자 내려앉은 세 번째 검은 건반의 비밀을 쫓았다.",
     "grantFlag": "v39_baby_rest_breath",
     "grantFlags": [
      "v39_baby_rest_breath"
     ]
    },
    {
     "id": "v39_g02_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "'나도 끼어도 돼?'",
     "summary": "속삭임 마이크로 수줍은 아기 쉼표의 숨소리를 처음 확인한다!",
     "bookLine": "계단 밑에서 수줍은 아기 쉼표의 ‘나도 끼어도 돼?’ 숨소리를 들었다.",
     "grantFlag": "v39_can_i_join_whisper",
     "grantFlags": [
      "v39_baby_rest_breath",
      "v39_can_i_join_whisper"
     ]
    },
    {
     "id": "v39_g02_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "키와 건반 뜀뛰기 쇼",
     "summary": "내려앉은 건반들을 트램펄린 삼아 키와 신나는 뜀뛰기 쇼를 벌이며 웃었다!",
     "bookLine": "내려앉은 건반들을 트램펄린 삼아 키와 신나는 뜀뛰기 놀이를 했다.",
     "grantFlag": "v39_caterpillar_key_hop",
     "grantFlags": [
      "v39_baby_rest_breath",
      "v39_caterpillar_key_hop"
     ]
    },
    {
     "id": "v39_g02_special",
     "tier": "special",
     "label": "특별",
     "title": "계단의 다정한 청중",
     "summary": "첫음 문고리 북소리로 아기 쉼표의 숨소리에 다정히 답해, '계단의 다정한 청중' 자리를 얻는다!",
     "bookLine": "건반 계단 아래 수줍은 아기 쉼표의 숨소리에 다정하게 답했다.",
     "grantFlag": "v39_stair_kind_listener",
     "grantFlags": [
      "v39_baby_rest_breath",
      "v39_can_i_join_whisper",
      "v39_stair_kind_listener"
     ]
    }
   ],
   "b5Target": 4,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "세 번째 검은 건반만 '미' 음보다 낮게 가라앉아 있고, 그 밑에 작은 그림자가 쏙 숨어 있다!",
    "B": "키의 더듬이가 꿈틀한다. \"한 박자 전부터야! 밟을 때마다 '나도 끼어도 돼?' 하는 소리가 나.\"",
    "C": "\"쿵—솔!\" 건반이 깊게 내려앉으며 \"앗!\" 작은 놀란 소리가 들려온다!",
    "D": "\"쉬— 이— 나도 끼어도 돼?\" 수줍은 목소리가 계단 밑에서 또렷이 울린다!",
    "M": "39-01의 첫음 문고리를 살살 두드려 계단 밑 아기 쉼표에게 신호를 보낸다! 문고리 소리가 작은 북소리처럼 퍼지자 계단 밑에서 \"나도 끼어도 돼?\" 가느다란 숨소리가 반갑게 답한다! (특별 엔딩 직결)",
    "F": "건반들이 제멋대로 내려앉아 계단이 미끄럼틀이 됐고, 키와 함께 꼬물꼬물 미끄러져 내려오며 깔깔 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 3,
   "id": "g03",
   "gateId": "music_kingdom/unit_03",
   "place": "바이올린 광장",
   "title": "발가락으로 튕긴 줄과 고요의 2중주",
   "genre": "합주·화해 · 고요한 독주 자리",
   "link": "adv_01_07_ice_note_earmuffs (1성좌 얼음 음표 귀마개) 또는 adv_39_02_mismatched_key (39-02 짝짝이 건반)",
   "keeper": {
    "name": "바이올린여우 아르코",
    "short": "아르코",
    "img": "keeper_39_03.webp"
   },
   "souvenir": {
    "name": "달빛 바이올린 활",
    "id": "adv_39_03_moonlight_violin_bow",
    "img": "souv_39_03.webp"
   },
   "marker": "isle_violin_plaza.webp",
   "map": [
    245,
    765
   ],
   "view": [
    0,
    52,
    1.9
   ],
   "narration": "'바이올린 광장'의 연주가 \"띅—\" 자꾸 끊어진다! 누군가 가장 가는 줄을 발가락으로 톡 튕기고 달아나고 있다. 바이올린여우 아르코가 활을 세우고 주위를 살핀다.",
   "keeperLine": {
    "speaker": "아르코",
    "note": "",
    "text": "\"가장 가는 줄이 발가락에 튕길 때마다 연주가 멈춰! 일부러 우리 연주를 멈춰 그 아이에게 독주 자리를 비워 주면 어떨까?\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "광장 바닥에 떨어진 보랏빛 발자국과 바이올린 줄의 떨림을 살핀다",
     "result": "발자국이 아주 작고 동그라며, 줄이 튕길 때마다 정확히 한 박자씩 띄어져 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "아르코에게 그 발가락 도둑이 어떤 소리를 내는지 엿듣는다",
     "result": "아르코의 꼬리가 살랑인다. \"내가 연주를 멈추면 그 틈에서 '쉬—' 하고 맑은 숨소리가 들려. 차례를 기다리는 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "광장 한가운데로 뛰어가 바이올린을 받쳐 들고 활을 크게 휘둘러 본다",
     "result": "활 끝이 공중에서 멈추자, 그 고요 속에서 '쉬—' 맑은 숨소리가 들려온다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "바이올린의 가장 가는 줄을 손끝으로 살짝 눌러 멈춰 본다",
     "result": "광장이 정적에 잠기자 그 사이로 예쁜 숨소리가 또렷해진다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "얼음 음표 귀마개 또는 39-02 기념품 「짝짝이 건반」",
    "text": "1부의 얼음 음표 귀마개와 짝짝이 건반으로 아기 조개의 마지막 음을 불러 본다! 얼음 음표와 건반이 화답하자 인어 왕국 아기 조개의 끝음이 겹쳐지며 눈부신 2중주가 완성된다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "adv_01_07_ice_note_earmuffs"
       }
      },
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_02_mismatched_key"
       }
      }
     ],
     "why": "얼음 음표 귀마개 또는 39-02 기념품 「짝짝이 건반」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 광장의 악기들이 \"웅—\" 울며 연주를 멈춰 버렸다! 아르코가 광장 기둥의 바이올린 광장 음향 조율판을 가리키며 외친다. \"조율판을 맞춰야 악기들이 고요와 어우러져! 조율판의 현악기·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "아르코가 활을 살랑 내려놓자 광장이 고요해졌고, 아기 쉼표가 스르륵 무대 가운데로 나와 맑게 숨을 쉬었다! (주사위 +2)",
    "fail": "활이 \"뽕—\" 미끄러져 엉뚱한 소리가 났고, 아르코가 까르르 웃으며 꼬리를 흔들자 관객들도 박수를 쳤다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "고요 속에서 맑은 숨소리가 길게 울리며 아기 쉼표가 무대 위에서 조금씩 모습을 드러낸다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·배려",
     "label": "아르코와 함께 활을 내려놓고 고요한 독주 자리를 아기 쉼표에게 비워 준다 → 아기 쉼표가 무대 가운데서 고요를 노래해 광장 모두가 감탄한다!",
     "dice": false,
     "route": "r39_give_silence",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "아르코의 등에 올라타 광장 위를 뛰어넘어 활로 신호를 보내 본다!",
     "dice": true,
     "route": "",
     "success": "높이 뛰어올라 활 끝으로 '쉬' 신호를 그리자 아기 쉼표가 기뻐하며 무대 위로 떠올랐다!",
     "fail": "활이 뽕 하고 엉뚱한 소리를 냈고, 아르코가 웃자 관객들이 박수로 답했다!"
    },
    {
     "idx": 2,
     "mark": "안전·박수",
     "label": "아르코와 함께 바이올린을 내려놓고 아기 쉼표에게 고요로 박수를 보낸다 → 광장에 맑은 고요의 화음이 퍼진다!",
     "dice": false,
     "route": "r39_silent_applause",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "아르코가 달빛 바이올린 활을 꼬리로 휘두르며 묻는다. \"누군가 무대에 끼고 싶어 하지만 방법을 몰라 맴돌 때, 어떻게 해 줄래?\"",
    "question": "누군가 무대에 끼고 싶어 하지만 방법을 몰라 맴돌 때, 어떻게 해 줄래?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "아르코의 꼬리가 달빛처럼 흔들렸어. 차례를 기다리는 마음을 알아보고 자리를 비워 준 덕분에 광장의 촛불들이 은빛 음표를 띄웠어.",
     "special": "‘고요 속에서도 끝까지 아기 쉼표를 찾아냈지!’ 아르코가 앞발을 ‘쿵’ 굴리며 환하게 웃었어. 광장의 음악 이해자 자리가 네 몫이야.",
     "normal": "‘소리와 고요를 모두 귀하게 여기는 마음이 곱네.’ 아르코가 바이올린을 살며시 내려놓았어."
    }
   },
   "endings": [
    {
     "id": "v39_g03_normal",
     "tier": "normal",
     "label": "일반",
     "title": "발가락 바이올린 연주",
     "summary": "가장 가는 줄을 튕긴 발가락의 정체를 찾아 고요 속 숨소리를 듣고, 달빛 바이올린 활을 받아 리듬 분수대로 향한다.",
     "bookLine": "바이올린 광장에서 가장 가는 줄을 튕긴 작은 발가락의 정체를 쫓았다.",
     "grantFlag": "v39_silence_chord",
     "grantFlags": [
      "v39_silence_chord"
     ]
    },
    {
     "id": "v39_g03_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "쉼표가 만든 2중주",
     "summary": "연주를 멈춰 독주 자리를 비워 주어 아기 쉼표와 눈부신 2중주를 완성한다!",
     "bookLine": "고요를 악기 삼아 아기 쉼표와 눈부신 2중주를 만들었다.",
     "grantFlag": "v39_rest_made_duet",
     "grantFlags": [
      "v39_silence_chord",
      "v39_rest_made_duet"
     ]
    },
    {
     "id": "v39_g03_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "달빛 활 공중 회전",
     "summary": "활이 미끄러져 공중 회전한 소리에 맞춰 아르코와 광장에서 한바탕 축제를 벌였다!",
     "bookLine": "달빛 활의 신기한 회전 소리에 맞춰 광장에서 한바탕 축제를 벌였다.",
     "grantFlag": "v39_moonlight_bow_spin",
     "grantFlags": [
      "v39_silence_chord",
      "v39_moonlight_bow_spin"
     ]
    },
    {
     "id": "v39_g03_special",
     "tier": "special",
     "label": "특별",
     "title": "광장의 음악 이해자",
     "summary": "얼음 음표와 짝짝이 건반으로 소리와 고요의 조화를 이끌어, '광장의 음악 이해자'가 된다!",
     "bookLine": "소리와 고요의 조화를 이끌어 광장의 음악 이해자가 되었다.",
     "grantFlag": "v39_plaza_music_understander",
     "grantFlags": [
      "v39_silence_chord",
      "v39_rest_made_duet",
      "v39_plaza_music_understander"
     ]
    }
   ],
   "b5Target": 4,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "발자국이 아주 작고 동그라며, 줄이 튕길 때마다 정확히 한 박자씩 띄어져 있다!",
    "B": "아르코의 꼬리가 살랑인다. \"내가 연주를 멈추면 그 틈에서 '쉬—' 하고 맑은 숨소리가 들려. 차례를 기다리는 거야.\"",
    "C": "활 끝이 공중에서 멈추자, 그 고요 속에서 '쉬—' 맑은 숨소리가 들려온다!",
    "D": "광장이 정적에 잠기자 그 사이로 예쁜 숨소리가 또렷해진다!",
    "M": "1부의 얼음 음표 귀마개와 짝짝이 건반으로 아기 조개의 마지막 음을 불러 본다! 얼음 음표와 건반이 화답하자 인어 왕국 아기 조개의 끝음이 겹쳐지며 눈부신 2중주가 완성된다! (특별 엔딩 직결)",
    "F": "활이 \"뽕—\" 미끄러져 엉뚱한 소리가 났고, 아르코가 까르르 웃으며 꼬리를 흔들자 관객들도 박수를 쳤다!"
   },
   "flagRaw": ""
  },
  {
   "no": 4,
   "id": "g04",
   "gateId": "music_kingdom/unit_04",
   "place": "리듬 분수대",
   "title": "멈춘 물방울 사이로 보이는 검은 발과 탭댄스",
   "genre": "타이밍·액션 · 짝꿍 탭댄스",
   "link": "adv_39_03_moonlight_violin_bow (39-03 달빛 바이올린 활) 또는 adv_16_08_bamboo_water_flute (2성좌 대나무 물피리) 또는 adv_17_05_six_pillar_flute (2성좌 여섯 기둥 돌피리)",
   "keeper": {
    "name": "분수개구리 리듬",
    "short": "리듬",
    "img": "keeper_39_04.webp"
   },
   "souvenir": {
    "name": "박자 물방울",
    "id": "adv_39_04_beat_waterdrop",
    "img": "souv_39_04.webp"
   },
   "marker": "isle_rhythm_fountain.webp",
   "map": [
    500,
    700
   ],
   "view": [
    20,
    50,
    1.9
   ],
   "narration": "'리듬 분수대'의 물줄기가 솟구치다가 \"뚝!\" 멈춘 찰나에만 공중에 작은 검은 발이 보인다! 분수개구리 리듬이 박자에 맞춰 물 위를 뛰고 있다.",
   "keeperLine": {
    "speaker": "리듬",
    "note": "",
    "text": "\"분수가 멈추는 그 찰나에만 아기 쉼표의 발이 보여! 방울 구두로 뒤축을 두 번 부딪쳐 탭댄스를 맞추면 우리를 알아볼 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "분수가 멈추는 간격과 물방울이 머무는 높이를 번갈아 살펴본다",
     "result": "분수는 '하나, 둘, 쉬어' 박자로 멈추고, 멈춘 물방울 높이가 검은 발 위치와 똑같다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "리듬에게 분수대 박자가 왜 자꾸 멈추는지 묻는다",
     "result": "리듬이 웃는다. \"아기 쉼표가 물방울 위에서 쉬고 싶어 해. 우리가 박자를 맞춰 주면 같이 춤춰 줄 거야!\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "분수대 가장자리에 올라가 방울 구두 뒤축을 \"탁탁!\" 힘차게 부딪쳐 본다",
     "result": "멈춘 물방울이 딸랑 떨리며 검은 발이 살랑 박자를 맞춰 춤춘다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "박자 물방울을 손가락 위에 올려 분수의 멈춘 박자와 견줘 본다",
     "result": "물방울을 사이에 두고 검은 발이 따라 움직인다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-03 기념품 「달빛 바이올린 활」 또는 대나무 물피리 또는 여섯 기둥 돌피리",
    "text": "달빛 바이올린 활과 정글 물피리·화산 돌피리의 울림을 분수대에 겹친다! 거대한 물의 악기가 솟구치며 장엄한 물의 교향곡이 울린다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_03_moonlight_violin_bow"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "adv_16_08_bamboo_water_flute"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "adv_17_05_six_pillar_flute"
       }
      }
     ],
     "why": "39-03 기념품 「달빛 바이올린 활」 또는 대나무 물피리 또는 여섯 기둥 돌피리 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 분수대가 크게 흔들리며 물줄기가 사방으로 튀었다! 리듬이 분수대 옆 분수 리듬 수압 제어판을 가리키며 외친다. \"수압을 맞춰야 멈춘 박자가 이어져! 제어판의 물과 힘·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "\"탁, 탁— 쉬어!\" 분수가 리듬을 이어 갔고, 검은 발이 기뻐하며 너와 나란히 탭댄스를 췄다! (주사위 +2)",
    "fail": "물줄기가 콸콸 쏟아져 흠뻑 젖었고, 리듬이 물수제비를 튕기며 둘 다 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "멈춘 물방울이 검은 발 옆에 맺히며 아기 쉼표가 함께 춤추자는 듯 발을 구른다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·박자",
     "label": "리듬과 함께 방울 구두 뒤축을 두 번 부딪쳐 \"탁, 탁— 쉬어!\" 정확한 박자를 만든다 → 아기 쉼표가 내려와 마주 보고 춤춘다!",
     "dice": false,
     "route": "r39_two_taps",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "멈춘 분수 물방울 위를 뛰어넘어 검은 발 앞으로 가 본다!",
     "dice": true,
     "route": "",
     "success": "멈춘 물방울을 차례로 밟고 건너가 착지하자 아기 쉼표가 까르르 웃었다!",
     "fail": "물방울이 굴러 분수대에 풍덩 빠졌고, 리듬이 \"수영 실력 늘겠다!\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·합창",
     "label": "리듬과 함께 분수 물보라에 맞춰 \"탁! 탁! 쉬어—!\" 합창 박자를 외친다 → 물보라가 무지개로 번진다!",
     "dice": false,
     "route": "r39_tap_chorus",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "리듬이 박자 물방울을 손끝에 얹으며 묻는다. \"어떤 일을 하다가 '잠깐 쉬어 가는 것'은 어떤 의미라고 생각해?\"",
    "question": "어떤 일을 하다가 '잠깐 쉬어 가는 것'은 어떤 의미라고 생각해?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "‘쉬어 가는 박자도 소중히 여겼어!’ 리듬의 초록 등이 ‘반짝’ 빛나며 물방울들이 무지개 곡선을 그렸어.",
     "special": "리듬이 ‘높이’ 폴짝 뛰어올라 힘차게 울었어! ‘분수 물보라를 가르고 박자를 끝까지 맞췄으니, 분수대의 리듬 챔피언이라 불러도 좋겠어!’",
     "normal": "리듬이 분수 가장자리에 걸터앉았어. ‘물방울 박자를 잘도 맞히는걸! 다음 박자는 어떻게 이어 볼까?’"
    }
   },
   "endings": [
    {
     "id": "v39_g04_normal",
     "tier": "normal",
     "label": "일반",
     "title": "멈춘 분수의 찰나",
     "summary": "분수가 멈추는 찰나에만 보이는 검은 발을 발견하고, 박자 물방울을 받아 탬버린 골목으로 향한다.",
     "bookLine": "리듬 분수대가 멈추는 찰나에만 보이는 작은 검은 발을 발견했다.",
     "grantFlag": "v39_water_percussion",
     "grantFlags": [
      "v39_water_percussion"
     ]
    },
    {
     "id": "v39_g04_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "완벽한 짝꿍 탭댄스",
     "summary": "방울 구두로 박자를 맞춰 아기 쉼표와 완벽한 짝꿍 탭댄스를 완성한다!",
     "bookLine": "물방울이 멈춘 찰나에 아기 쉼표와 완벽한 탭댄스를 완성했다.",
     "grantFlag": "v39_perfect_tap_dance",
     "grantFlags": [
      "v39_water_percussion",
      "v39_perfect_tap_dance"
     ]
    },
    {
     "id": "v39_g04_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "구두 방울 굴리기 추적",
     "summary": "물보라 속에서 데굴데굴 굴러간 방울 구두를 따라가며 리듬과 물놀이를 즐겼다!",
     "bookLine": "분수대 물보라 속에서 방울 구두를 따라가며 물놀이를 즐겼다.",
     "grantFlag": "v39_sliding_shoe_chase",
     "grantFlags": [
      "v39_water_percussion",
      "v39_sliding_shoe_chase"
     ]
    },
    {
     "id": "v39_g04_special",
     "tier": "special",
     "label": "특별",
     "title": "분수대의 리듬 챔피언",
     "summary": "물의 악기 울림과 완벽한 탭댄스로, '분수대의 리듬 챔피언'이 된다!",
     "bookLine": "분수대의 물줄기와 박자를 완벽히 맞춰 리듬 챔피언이 되었다.",
     "grantFlag": "v39_fountain_rhythm_champ",
     "grantFlags": [
      "v39_water_percussion",
      "v39_perfect_tap_dance",
      "v39_fountain_rhythm_champ"
     ]
    }
   ],
   "b5Target": 4,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "분수는 '하나, 둘, 쉬어' 박자로 멈추고, 멈춘 물방울 높이가 검은 발 위치와 똑같다!",
    "B": "리듬이 웃는다. \"아기 쉼표가 물방울 위에서 쉬고 싶어 해. 우리가 박자를 맞춰 주면 같이 춤춰 줄 거야!\"",
    "C": "멈춘 물방울이 딸랑 떨리며 검은 발이 살랑 박자를 맞춰 춤춘다!",
    "D": "물방울을 사이에 두고 검은 발이 따라 움직인다!",
    "M": "달빛 바이올린 활과 정글 물피리·화산 돌피리의 울림을 분수대에 겹친다! 거대한 물의 악기가 솟구치며 장엄한 물의 교향곡이 울린다! (특별 엔딩 직결)",
    "F": "물줄기가 콸콸 쏟아져 흠뻑 젖었고, 리듬이 물수제비를 튕기며 둘 다 깔깔 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 5,
   "id": "g05",
   "gateId": "music_kingdom/unit_05",
   "place": "탬버린 골목",
   "title": "혼자 손뼉 치는 아기 쉼표와 정식 파트 편성",
   "genre": "코미디·협력 · 골목 대합창",
   "link": "adv_39_04_beat_waterdrop (39-04 박자 물방울)",
   "keeper": {
    "name": "탬버린너구리 탬비",
    "short": "탬비",
    "img": "keeper_39_05.webp"
   },
   "souvenir": {
    "name": "손바닥 탬버린",
    "id": "adv_39_05_palm_tambourine",
    "img": "souv_39_05.webp"
   },
   "marker": "isle_tambourine_alley.webp",
   "map": [
    95,
    505
   ],
   "view": [
    0,
    40,
    1.9
   ],
   "narration": "양쪽에서 탬버린 소리가 울려 퍼지는 '탬버린 골목'. 그런데 가운데에서 \"짝, 짝!\" 혼자 손뼉 치는 작은 그림자가 보인다! 탬버린너구리 탬비가 꼬리를 흔들며 웃는다.",
   "keeperLine": {
    "speaker": "탬비",
    "note": "",
    "text": "\"골목 한가운데서 아기 쉼표가 혼자 손뼉을 치고 있어! 우리 탬버린 사이에 끼워 주면 주인공 파트가 될 텐데. 어떻게 편성해 줄까?\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "양쪽 탬버린 소리와 가운데 손뼉 소리의 간격을 발로 짚어 본다",
     "result": "탬버린이 울린 바로 다음 빈 박자를 아기 쉼표가 지키고 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "탬비에게 아기 쉼표가 언제부터 골목에 나왔는지 묻는다",
     "result": "탬비가 배를 톡톡 친다. \"어제부터야. 너무 신나서 나와 봤는데 아무도 자기 차례를 안 주는 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "골목 가운데로 뛰어가 아기 쉼표 옆에 나란히 서서 손뼉을 크게 친다",
     "result": "손뼉이 겹치자 골목 전체가 환하게 울린다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "손바닥 탬버린을 아기 쉼표의 손뼉 박자에 맞춰 흔들어 본다",
     "result": "탬버린과 손뼉이 주고받자 아기 쉼표가 신나서 어깨춤을 춘다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-04 기념품 「박자 물방울」",
    "text": "39-04의 박자 물방울을 탬버린 위에 톡 떨어뜨려 장단을 맞춘다! 물방울이 튀자 조선 장구와 중세 나팔의 흥겨운 장단이 골목으로 몰려 합류한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_04_beat_waterdrop"
       }
      }
     ],
     "why": "39-04 기념품 「박자 물방울」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 골목 양쪽 탬버린이 우당탕 엉키며 소리가 멈췄다! 탬비가 골목 벽의 탬버린 골목 박자판을 가리키며 외친다. \"박자판을 맞춰야 골목이 다시 신나게 울려! 박자판의 소리·세계 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "탬비가 신나게 탬버린을 흔들자 아기 쉼표의 손뼉이 골목 한가운데 주인공 파트로 우렁차게 울려 퍼졌다! (주사위 +2)",
    "fail": "탬버린이 데굴데굴 굴러 너와 탬비가 함께 엉켜 버렸고, 아기 쉼표가 까르르 웃으며 손뼉을 쳤다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "아기 쉼표가 손뼉을 치며 골목 끝을 가리킨다—그쪽에서 익숙한 장구와 나팔 소리가 들려오고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·편성",
     "label": "탬비와 함께 아기 쉼표의 손뼉을 주인공 파트로 넣어 \"찰랑— 짝— 찰랑— 짝짝!\" 리듬을 짠다 → 골목 전체가 신명 나게 들썩인다!",
     "dice": false,
     "route": "r39_feature_clap",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "탬비의 등에 올라타 골목 위를 굴러가며 탬버린을 흔들어 본다!",
     "dice": true,
     "route": "",
     "success": "탬비 등 위에서 탬버린을 흔들며 골목을 가로지르자 아기 쉼표가 박수를 쳤다!",
     "fail": "탬비 꼬리에 걸려 둘이 골목에 굴렀고, 아기 쉼표가 웃으며 구해 줬다!"
    },
    {
     "idx": 2,
     "mark": "안전·합창",
     "label": "탬비와 아기 쉼표 셋이서 골목 대합창을 한다 → 창문들이 활짝 열리고 꽃가루가 쏟아진다!",
     "dice": false,
     "route": "r39_alley_trio",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "탬비가 손바닥 탬버린을 앞발로 흔들며 묻는다. \"모두가 자기 차례를 기다릴 때, 너는 누구에게 먼저 차례를 양보하고 싶어?\"",
    "question": "모두가 자기 차례를 기다릴 때, 너는 누구에게 먼저 차례를 양보하고 싶어?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "‘주인공 자리를 기꺼이 나눴어.’ 탬비의 꼬리가 ‘부드럽게’ 너를 감쌌어. ‘탬버린들이 반짝이는 꽃가루를 흩날렸어.’",
     "special": "탬비가 ‘찰랑!’ 높이 탬버린을 흔들며 외쳤어! ‘골목 가운데로 뛰어들어 함께 손뼉을 쳐 주었으니, 골목의 신명 반장 자리를 줄게!’",
     "normal": "탬비가 앞발로 손뼉을 ‘짝’ 쳤어. 작은 손뼉 소리도 귀하게 듣는 마음에 골목이 한층 신났어."
    }
   },
   "endings": [
    {
     "id": "v39_g05_normal",
     "tier": "normal",
     "label": "일반",
     "title": "가운데의 손뼉 소리",
     "summary": "혼자 손뼉 치던 아기 쉼표와 장단을 맞추고, 손바닥 탬버린을 받아 하프 울림의 다리로 향한다.",
     "bookLine": "탬버린 골목 한가운데서 혼자 손뼉을 치던 아기 쉼표를 발견했다.",
     "grantFlag": "v39_continent_rhythm",
     "grantFlags": [
      "v39_continent_rhythm"
     ]
    },
    {
     "id": "v39_g05_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "정식 편성 손뼉 파트",
     "summary": "아기 쉼표의 손뼉을 골목 악단의 정식 파트로 편성한다!",
     "bookLine": "아기 쉼표의 손뼉을 골목 악단의 정식 파트로 편성했다.",
     "grantFlag": "v39_clap_duet_part_official",
     "grantFlags": [
      "v39_continent_rhythm",
      "v39_clap_duet_part_official"
     ]
    },
    {
     "id": "v39_g05_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "탬버린 머리 얹기 쇼",
     "summary": "굴러온 탬버린을 머리에 얹고 셋이 한참 동안 배를 잡고 웃었다!",
     "bookLine": "굴러온 탬버린을 머리에 얹고 셋이 한참 동안 폭소했다.",
     "grantFlag": "v39_tambourine_head_show",
     "grantFlags": [
      "v39_continent_rhythm",
      "v39_tambourine_head_show"
     ]
    },
    {
     "id": "v39_g05_special",
     "tier": "special",
     "label": "특별",
     "title": "골목의 신명 반장",
     "summary": "박자 물방울로 대륙의 장단을 합류시켜 대합창을 완성해, '골목의 신명 반장'이 된다!",
     "bookLine": "골목 악단의 신명 나는 리듬을 이끌어 아기 쉼표와 친구가 되었다.",
     "grantFlag": "v39_alley_rhythm_leader",
     "grantFlags": [
      "v39_continent_rhythm",
      "v39_clap_duet_part_official",
      "v39_alley_rhythm_leader"
     ]
    }
   ],
   "b5Target": 4,
   "boss": true,
   "duelCount": 3,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "탬버린이 울린 바로 다음 빈 박자를 아기 쉼표가 지키고 있다!",
    "B": "탬비가 배를 톡톡 친다. \"어제부터야. 너무 신나서 나와 봤는데 아무도 자기 차례를 안 주는 거야.\"",
    "C": "손뼉이 겹치자 골목 전체가 환하게 울린다!",
    "D": "탬버린과 손뼉이 주고받자 아기 쉼표가 신나서 어깨춤을 춘다!",
    "M": "39-04의 박자 물방울을 탬버린 위에 톡 떨어뜨려 장단을 맞춘다! 물방울이 튀자 조선 장구와 중세 나팔의 흥겨운 장단이 골목으로 몰려 합류한다! (특별 엔딩 직결)",
    "F": "탬버린이 데굴데굴 굴러 너와 탬비가 함께 엉켜 버렸고, 아기 쉼표가 까르르 웃으며 손뼉을 쳤다!"
   },
   "flagRaw": ""
  },
  {
   "no": 6,
   "id": "g06",
   "gateId": "music_kingdom/unit_06",
   "place": "하프 울림의 다리",
   "title": "하프 줄 틈에 숨은 마흔 화음 총보",
   "genre": "해독·악보 · 마흔 화음 총보 복원",
   "link": "adv_39_05_palm_tambourine (39-05 손바닥 탬버린)",
   "keeper": {
    "name": "하프매미 하르프",
    "short": "하르프",
    "img": "keeper_39_06.webp"
   },
   "souvenir": {
    "name": "일곱 줄 하프",
    "id": "adv_39_06_seven_string_harp",
    "img": "souv_39_06.webp"
   },
   "marker": "isle_harp_bridge.webp",
   "map": [
    960,
    575
   ],
   "view": [
    61,
    46,
    1.9
   ],
   "narration": "일곱 줄 하프가 맑게 울리는 '하프 울림의 다리'. 그런데 줄 사이에 작은 발만 한 틈이 벌어져 있다! 하프매미 하르프가 줄 위에 앉아 너를 내려다본다.",
   "keeperLine": {
    "speaker": "하르프",
    "note": "",
    "text": "\"하프 줄이 벌어지며 생긴 틈에서 작은 검은 발자국이 보여! 지금까지 모은 빈 박자 발자국들을 뒤집어 읽으면 여덟 대륙을 잇는 마흔 화음 총보가 드러날 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "하프 줄의 굵기와 진동하는 순서를 짚으며 빈 틈의 모양을 살핀다",
     "result": "일곱 번째 가는 줄 양옆 틈에 작은 발자국이 또박또박 찍혀 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "하르프에게 이 하프 줄 틈이 언제 생겼는지 듣는다",
     "result": "하르프가 답한다. \"아기 쉼표가 줄 사이를 지나다 걸린 거야. 그 뒤로 틈이 벌어졌다 좁아졌다 해.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "하프 줄 위로 올라가 일곱 줄을 손가락으로 \"도레미파솔라시—\" 튕겨 본다",
     "result": "일곱 음이 다 울리자 틈이 활짝 벌어지며 안쪽 악보가 빛난다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "손바닥 탬버린을 하프 줄 옆에 대고 빈 박자 발자국들을 뒤집어 세어 본다",
     "result": "숨은 글씨가 『마흔 화음 총보』라는 제목으로 또렷해진다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-05 기념품 「손바닥 탬버린」",
    "text": "39-05의 손바닥 탬버린을 하프 줄에 맞춰 흔들어 숨은 악보를 읽는다! 탬버린 소리에 맞춰 하프 줄 사이로 핼러윈 은종과 동화 오르골의 음색이 반짝 떠오른다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_05_palm_tambourine"
       }
      }
     ],
     "why": "39-05 기념품 「손바닥 탬버린」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 하프 줄들이 세게 진동하며 다리가 흔들렸다! 하르프가 다리 기둥의 하프 줄 장력 조절판을 가리키며 외친다. \"틈이 닫히기 전에 장력을 맞춰야 해! 조절판의 소리와 현·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "줄 틈이 활짝 열리며 악보가 완성됐고, 일곱 줄이 화음으로 빛나며 다리 끝에 비밀 합주실 문이 나타났다! (주사위 +2)",
    "fail": "하프 줄이 엉뚱한 소리를 내며 너를 줄 사이에 톡 감아 버렸고, 하르프가 \"그것도 하프 연주야!\" 하며 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "완성된 마흔 화음 총보에 여덟 대륙의 소리가 주루룩 적혀 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·연주",
     "label": "하르프와 함께 일곱 줄을 차례로 튕겨 \"도-레-미-쉬-파-솔-라-쉬-시!\" 빈 박자 발자국을 읽어 낸다 → 마흔 화음 총보가 환하게 완성된다!",
     "dice": false,
     "route": "r39_read_score",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "하프 줄 위를 미끄러지듯 건너 틈 안의 악보를 잡아 본다!",
     "dice": true,
     "route": "",
     "success": "줄을 타고 가뿐히 건너 틈 안의 악보를 잡자 하르프가 날개로 박수를 쳤다!",
     "fail": "줄이 튀어 몸이 데굴 굴렀고, 하르프가 줄을 늘어뜨려 부드럽게 받아 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·노래",
     "label": "하르프와 함께 하프 줄을 두드리며 \"마흔 화음의 밤—!\" 악보 제목을 노래한다!",
     "dice": false,
     "route": "r39_sing_score_title",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "하르프가 일곱 줄 하프를 날개로 감싸며 묻는다. \"여러 사람이 함께 만드는 노래에서 가장 중요한 건 무엇이라고 생각해?\"",
    "question": "여러 사람이 함께 만드는 노래에서 가장 중요한 건 무엇이라고 생각해?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "하르프의 날개가 ‘맑게’ 울었어. ‘서로의 소리를 맞춰 주는 마음을 알았어. 하프 줄들이 보드라운 화음을 울렸어.’",
     "special": "하르프가 ‘띄잉—’ 높이 울며 날아올랐어! ‘줄 위를 끝까지 건너 숨은 악보를 찾아냈어. 다리 위의 악보 복원자 자리를 줄게!’",
     "normal": "하르프가 하프 줄을 한 번 감았어. ‘악보 빈칸을 하나씩 채우는 솜씨가 꼼꼼한걸. 다음 소절엔 어떤 음을 넣고 싶어?’"
    }
   },
   "endings": [
    {
     "id": "v39_g06_normal",
     "tier": "normal",
     "label": "일반",
     "title": "벌어진 하프 줄 틈",
     "summary": "하프 줄 틈의 작은 발자국을 살피고, 일곱 줄 하프를 받아 오케스트라 원형 극장으로 향한다.",
     "bookLine": "하프 울림의 다리에서 줄 사이에 벌어진 작은 틈의 비밀을 들여다보았다.",
     "grantFlag": "v39_forty_score",
     "grantFlags": [
      "v39_forty_score"
     ]
    },
    {
     "id": "v39_g06_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "마흔 화음 총보 발견",
     "summary": "빈 박자 발자국을 뒤집어 읽어 여덟 대륙을 잇는 마흔 화음 총보를 발견한다!",
     "bookLine": "하프 줄 틈에서 여덟 대륙을 잇는 마흔 화음 총보를 발견했다.",
     "grantFlag": "v39_forty_score_discovered",
     "grantFlags": [
      "v39_forty_score",
      "v39_forty_score_discovered"
     ]
    },
    {
     "id": "v39_g06_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "하르프와 줄 튕기기",
     "summary": "하르프와 하프 줄을 장난감 삼아 신나는 줄 튕기기 놀이를 벌이며 웃었다!",
     "bookLine": "하르프와 하프 줄을 장난감 삼아 신나는 줄 튕기기 놀이를 했다.",
     "grantFlag": "v39_cicada_string_pluck",
     "grantFlags": [
      "v39_forty_score",
      "v39_cicada_string_pluck"
     ]
    },
    {
     "id": "v39_g06_special",
     "tier": "special",
     "label": "특별",
     "title": "다리 위의 악보 복원가",
     "summary": "탬버린으로 핼러윈 은종과 동화 오르골 음색까지 불러내 총보를 복원해, '다리 위의 악보 복원가'가 된다!",
     "bookLine": "하프 줄의 빈 박자를 이어 마흔 화음 총보를 온전히 복원했다.",
     "grantFlag": "v39_bridge_score_restorer",
     "grantFlags": [
      "v39_forty_score",
      "v39_forty_score_discovered",
      "v39_bridge_score_restorer"
     ]
    }
   ],
   "b5Target": 4,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "일곱 번째 가는 줄 양옆 틈에 작은 발자국이 또박또박 찍혀 있다!",
    "B": "하르프가 답한다. \"아기 쉼표가 줄 사이를 지나다 걸린 거야. 그 뒤로 틈이 벌어졌다 좁아졌다 해.\"",
    "C": "일곱 음이 다 울리자 틈이 활짝 벌어지며 안쪽 악보가 빛난다!",
    "D": "숨은 글씨가 『마흔 화음 총보』라는 제목으로 또렷해진다!",
    "M": "39-05의 손바닥 탬버린을 하프 줄에 맞춰 흔들어 숨은 악보를 읽는다! 탬버린 소리에 맞춰 하프 줄 사이로 핼러윈 은종과 동화 오르골의 음색이 반짝 떠오른다! (특별 엔딩 직결)",
    "F": "하프 줄이 엉뚱한 소리를 내며 너를 줄 사이에 톡 감아 버렸고, 하르프가 \"그것도 하프 연주야!\" 하며 깔깔 웃었다!"
   },
   "flagRaw": "",
   "gift": {
    "lantern": 1,
    "label": "일곱 줄 하프의 맑은 온기"
   }
  },
  {
   "no": 7,
   "id": "g07",
   "gateId": "music_kingdom/unit_07",
   "place": "오케스트라 원형 극장",
   "title": "관객 전원의 동시 기침과 아기 쉼표의 무대 데뷔!",
   "genre": "추리·주사위 · 아기 쉼표 무대 데뷔",
   "link": "adv_39_06_seven_string_harp (39-06 일곱 줄 하프)",
   "keeper": {
    "name": "지휘부엉이 마에",
    "short": "마에",
    "img": "keeper_39_07.webp"
   },
   "souvenir": {
    "name": "극장 망원안경",
    "id": "adv_39_07_theater_spyglass",
    "img": "souv_39_07.webp"
   },
   "marker": "isle_orchestra_amphitheater.webp",
   "map": [
    1425,
    590
   ],
   "view": [
    100,
    48,
    1.9
   ],
   "narration": "웅장한 합주가 울려 퍼지는 '오케스트라 원형 극장'. 그런데 애매한 순간마다 관객 전원이 \"쿨럭!\" 똑같이 기침을 한다! 지휘부엉이 마에가 지휘봉을 멈추고 눈을 동그랗게 뜬다.",
   "keeperLine": {
    "speaker": "마에",
    "note": "",
    "text": "\"합주 중 한 박자마다 관객이 동시에 기침을 해. 그 박자에 맞춰 손뼉을 치면 숨어 있던 아기 쉼표가 무대에 나올 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "기침이 터지는 박자와 악보의 빈칸 위치를 대조한다",
     "result": "기침은 정확히 '쉬어' 박자에서만 터진다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "마에에게 관객들이 왜 그 박자에 기침하는지 추리를 청한다",
     "result": "마에가 지휘봉을 든다. \"관객들이 아기 쉼표를 숨겨 주려고 '쿨럭' 소리로 박자를 채워 주는 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "무대 앞으로 달려가 관객들과 함께 기침 박자에 손뼉을 쳐 본다",
     "result": "\"짝! 쿨럭! 짝!\" 웃음이 터지며 커튼 뒤에서 작은 발이 움직인다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "극장 망원안경으로 무대 커튼 틈을 들여다본다",
     "result": "커튼 뒤 작은 검은 그림자가 기침 박자에 맞춰 준비 운동을 하고 있다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-06 기념품 「일곱 줄 하프」",
    "text": "39-06의 일곱 줄 하프를 뜯어 0번 열차 기적과 우주 별고래 노래를 불러낸다! 웅장한 울림이 극장 돔을 가득 메운다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_06_seven_string_harp"
       }
      }
     ],
     "why": "39-06 기념품 「일곱 줄 하프」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 극장 천장이 울리며 합주가 멈춰 버렸다! 마에가 지휘대 옆 극장 음향 박자 제어판을 가리키며 외친다. \"제어판을 맞춰야 관객과 악단의 박자가 이어져! 제어판의 소리·세계 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "마에가 지휘봉을 힘차게 휘두르자 합주가 다시 시작됐고, 커튼 밖으로 아기 쉼표가 당당히 걸어 나왔다! (주사위 +2)",
    "fail": "박자가 엇갈려 관객들이 \"쿨럭쿨럭!\" 합창을 해 버렸고, 마에가 지휘봉을 빙글 돌리며 웃자 모두가 박수로 화답했다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "아기 쉼표가 무대 한복판에 당당히 서서 고개를 숙여 인사하자 관객석에서 우레 같은 박수가 터진다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·호명",
     "label": "마에와 함께 기침이 터지는 박자에 맞춰 손뼉을 치며 아기 쉼표를 부른다 → 커튼이 열리며 아기 쉼표가 무대로 나온다!",
     "dice": false,
     "route": "r39_clap_call",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 5 — 떨리는 원형 극장 지휘 챌린지!",
     "label": "지휘봉을 이어받아 아기 쉼표의 박자에 맞춰 지휘해 본다!",
     "dice": true,
     "route": "",
     "success": "정확한 박자에 극장 전체가 환호했고 아기 쉼표가 무대 중앙에서 빙글 돌며 인사했다!",
     "fail": "지휘봉이 돌아 엉뚱한 박자가 됐고, 관객들이 웃으며 따라 박자를 맞춰 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·호흡",
     "label": "마에와 관객 모두 \"쉬— 짝!\" 함께 숨을 고른 뒤 손뼉을 친다 → 아기 쉼표가 감동해 고개를 숙인다!",
     "dice": false,
     "route": "r39_whole_breath",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "마에가 극장 망원안경을 날개 끝에 걸며 묻는다. \"모두가 지켜보는 무대에 용기 내어 나서려면 어떤 마음이 필요할까?\"",
    "question": "모두가 지켜보는 무대에 용기 내어 나서려면 어떤 마음이 필요할까?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "마에의 지휘봉 끝에서 ‘반짝’ 빛이 튀었어. ‘무대에 나서는 작은 용기를 지켜 줬어. 극장의 조명이 무대 위로 쏟아졌어.’",
     "special": "마에가 지휘봉을 높이 들며 힘차게 울었어! ‘관객들의 기침 속에서도 박자를 끝까지 찾아냈구나!’ 원형 극장의 연출왕 자리가 네 몫이 됐어.",
     "normal": "‘기침 소리 속에서 박자를 읽어 내는 귀가 예리하구나.’ 마에가 지휘봉을 천천히 내렸어."
    }
   },
   "endings": [
    {
     "id": "v39_g07_normal",
     "tier": "normal",
     "label": "일반",
     "title": "전원 동시 기침 소동",
     "summary": "관객들이 동시에 기침하던 박자의 비밀을 밝혀, 극장 망원안경을 받아 지휘자의 발코니로 향한다.",
     "bookLine": "오케스트라 원형 극장에서 관객들이 동시에 기침하던 박자의 비밀을 밝혔다.",
     "grantFlag": "v39_baby_rest_debut",
     "grantFlags": [
      "v39_baby_rest_debut"
     ]
    },
    {
     "id": "v39_g07_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "무대 위 아기 쉼표",
     "summary": "기침 박자에 맞춰 손뼉을 쳐 아기 쉼표를 무대 위 주인공으로 데려낸다!",
     "bookLine": "기침 박자 신호에 답해 아기 쉼표를 무대 위 주인공으로 데려냈다.",
     "grantFlag": "v39_baby_rest_on_stage",
     "grantFlags": [
      "v39_baby_rest_debut",
      "v39_baby_rest_on_stage"
     ]
    },
    {
     "id": "v39_g07_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "엇박자 메아리 웃음",
     "summary": "엇박자 지휘 소동으로 관객들과 웃음 가득한 기침 합창을 즐겼다!",
     "bookLine": "엇박자 지휘 소동으로 관객들과 웃음 가득한 기침 합창을 했다.",
     "grantFlag": "v39_offbeat_echo_laugh",
     "grantFlags": [
      "v39_baby_rest_debut",
      "v39_offbeat_echo_laugh"
     ]
    },
    {
     "id": "v39_g07_special",
     "tier": "special",
     "label": "특별",
     "title": "원형 극장의 연출왕",
     "summary": "일곱 줄 하프로 0번 열차와 별고래 노래를 불러 데뷔를 이끌어, '원형 극장의 연출왕' 자리를 얻는다!",
     "bookLine": "기침 박자를 지휘해 아기 쉼표의 무대 데뷔를 성공시켰다.",
     "grantFlag": "v39_round_theater_director",
     "grantFlags": [
      "v39_baby_rest_debut",
      "v39_baby_rest_on_stage",
      "v39_round_theater_director"
     ]
    }
   ],
   "b5Target": 5,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "기침은 정확히 '쉬어' 박자에서만 터진다!",
    "B": "마에가 지휘봉을 든다. \"관객들이 아기 쉼표를 숨겨 주려고 '쿨럭' 소리로 박자를 채워 주는 거야.\"",
    "C": "\"짝! 쿨럭! 짝!\" 웃음이 터지며 커튼 뒤에서 작은 발이 움직인다!",
    "D": "커튼 뒤 작은 검은 그림자가 기침 박자에 맞춰 준비 운동을 하고 있다!",
    "M": "39-06의 일곱 줄 하프를 뜯어 0번 열차 기적과 우주 별고래 노래를 불러낸다! 웅장한 울림이 극장 돔을 가득 메운다! (특별 엔딩 직결)",
    "F": "박자가 엇갈려 관객들이 \"쿨럭쿨럭!\" 합창을 해 버렸고, 마에가 지휘봉을 빙글 돌리며 웃자 모두가 박수로 화답했다!"
   },
   "flagRaw": ""
  },
  {
   "no": 8,
   "id": "g08",
   "gateId": "music_kingdom/unit_08",
   "place": "지휘자의 발코니",
   "title": "한 박자 먼저 뛰는 그림자 지휘봉과 38세계 리허설",
   "genre": "연결·리허설 · 38개 세계 소리 조율",
   "link": "adv_39_07_theater_spyglass (39-07 극장 망원안경)",
   "keeper": {
    "name": "발코니두루미 피루",
    "short": "피루",
    "img": "keeper_39_08.webp"
   },
   "souvenir": {
    "name": "그림자 지휘봉",
    "id": "adv_39_08_shadow_baton",
    "img": "souv_39_08.webp"
   },
   "marker": "isle_conductors_balcony.webp",
   "map": [
    530,
    200
   ],
   "view": [
    23,
    22,
    1.9
   ],
   "narration": "'지휘자의 발코니'에 올라서자 손에 든 지휘봉 그림자가 나보다 한 박자 먼저 움직인다! 발코니두루미 피루가 긴 목을 숙여 미소 짓는다.",
   "keeperLine": {
    "speaker": "피루",
    "note": "",
    "text": "\"그림자 지휘봉이 한 박자 먼저 박자를 알려 줘! 제6부 드래곤 날갯짓부터 제7부 요정 오르골까지 38개 세계의 소리를 하나로 조율해 보자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "지휘봉 그림자의 움직임과 발밑 악보의 박자 눈금을 살핀다",
     "result": "그림자가 한 박자 앞서 움직인 뒤 박자가 딱 맞춰진다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "피루에게 그림자 지휘봉이 왜 먼저 움직이는지 묻는다",
     "result": "피루가 답한다. \"그림자는 다음 박자를 미리 알고 있어. 서로의 소리를 들으면 그림자처럼 앞서갈 수 있지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "발코니 난간에 올라가 그림자 지휘봉을 높이 들어 크게 휘둘러 본다",
     "result": "그림자가 먼저 박자를 그리자 아래 악단이 우렁차게 따라 울린다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "극장 망원안경으로 각 악단의 박자를 살펴 그림자와 맞춰 본다",
     "result": "드래곤 날갯짓, 요정 오르골, 디저트 종소리가 차례로 박자를 기다리고 있다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-07 기념품 「극장 망원안경」",
    "text": "39-07의 극장 망원안경으로 무대와 객석의 박자를 세며 아기 쉼표의 자리를 확인한다! 아기 쉼표가 음표들과 나란히 한 박자 쉬고 노래하는 모습이 보이며, \"이제 완벽한 교향곡이야\"라는 깨달음이 번진다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_07_theater_spyglass"
       }
      }
     ],
     "why": "39-07 기념품 「극장 망원안경」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 발코니 아래에서 드래곤 날개 소리와 오르골 소리가 엇박자로 부딪혔다! 피루가 발코니 난간의 발코니 합주 동기화판을 가리키며 외친다. \"38개 세계의 소리가 어긋났어! 동기화판의 소리와 세계 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "그림자 지휘봉을 한 박자 앞서 휘두르자 모든 소리가 하나로 어우러지며 38개 세계의 리허설이 완벽하게 끝났다! (주사위 +2)",
    "fail": "지휘봉 그림자가 꼬여 드래곤 날개 소리와 오르골 소리가 엉뚱하게 섞였고 둘 다 웃음을 터뜨렸다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "38개 세계의 소리가 한 줄로 맞춰졌고, 아기 쉼표가 그 사이를 한 박자씩 오가며 노래와 숨을 나누고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·지휘",
     "label": "피루와 함께 그림자 지휘봉을 한 박자 앞서 휘둘러 박자를 맞춘다 → 38개 세계의 소리가 웅장하게 하나로 합쳐진다!",
     "dice": false,
     "route": "r39_lead_shadow",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "발코니 위에서 그림자 지휘봉을 돌리며 리허설을 이끌어 본다!",
     "dice": true,
     "route": "",
     "success": "그림자 지휘봉을 빙글 돌리자 모든 악단이 따라오며 38세계 합주가 완벽히 맞춰졌다!",
     "fail": "지휘봉이 발코니 커튼에 걸렸고, 피루가 웃으며 부리로 풀어 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·날개",
     "label": "피루의 날갯짓 박자에 맞춰 지휘봉을 위아래로 흔든다 → 38세계가 환하게 빛난다!",
     "dice": false,
     "route": "r39_crane_wing_beat",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "피루가 그림자 지휘봉을 날개로 가리키며 묻는다. \"여럿이 함께 어울려 연주하려면, 무엇을 가장 먼저 살펴야 할까?\"",
    "question": "여럿이 함께 어울려 연주하려면, 무엇을 가장 먼저 살펴야 할까?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "피루의 날갯깃이 ‘포근’ 너를 감쌌어. 각자의 박자를 살펴 준 덕분에 발코니의 깃발들이 지휘봉 끝에 별빛을 맺었어.",
     "special": "‘어긋난 38세계의 소리를 끝까지 맞춰 냈지!’ 피루가 날개를 ‘활짝’ 펴고 길게 울었어. 발코니의 명지휘자 자리가 네 몫이야.",
     "normal": "피루가 날개를 반쯤 접어 인사했어. ‘그림자 박자를 잘도 읽는구나, 나도 배우고 싶어.’"
    }
   },
   "endings": [
    {
     "id": "v39_g08_normal",
     "tier": "normal",
     "label": "일반",
     "title": "먼저 뛰는 그림자 지휘봉",
     "summary": "한 박자 앞서 움직이는 그림자 지휘봉의 비밀을 듣고, 그림자 지휘봉을 받아 잔잔한 자장가 방으로 향한다.",
     "bookLine": "지휘자의 발코니에서 한 박자 앞서 움직이는 그림자 지휘봉의 비밀을 들었다.",
     "grantFlag": "v39_world_rehearsal_ready",
     "grantFlags": [
      "v39_world_rehearsal_ready"
     ]
    },
    {
     "id": "v39_g08_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "38세계 최종 리허설",
     "summary": "38개 세계의 소리를 하나로 조율해 최종 리허설을 완성한다!",
     "bookLine": "38개 세계의 소리를 하나로 조율해 최종 리허설을 완성했다.",
     "grantFlag": "v39_38world_final_rehearsal",
     "grantFlags": [
      "v39_world_rehearsal_ready",
      "v39_38world_final_rehearsal"
     ]
    },
    {
     "id": "v39_g08_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "두루미 피루와 날개 박자",
     "summary": "커튼에 걸린 지휘봉 대신 피루의 날갯짓에 맞춰 38세계와 엉뚱한 박자 합주를 벌였다!",
     "bookLine": "피루의 날갯짓에 맞춰 38세계와 엉뚱한 박자 합주를 벌였다.",
     "grantFlag": "v39_crane_wing_beat",
     "grantFlags": [
      "v39_world_rehearsal_ready",
      "v39_crane_wing_beat"
     ]
    },
    {
     "id": "v39_g08_special",
     "tier": "special",
     "label": "특별",
     "title": "발코니의 명지휘자",
     "summary": "극장 망원안경으로 완벽한 교향곡의 조화를 깨닫고 지휘해, '발코니의 명지휘자' 자리를 얻는다!",
     "bookLine": "발코니에서 38세계 합주를 지휘해 대음악당 무대를 준비했다.",
     "grantFlag": "v39_balcony_maestro",
     "grantFlags": [
      "v39_world_rehearsal_ready",
      "v39_38world_final_rehearsal",
      "v39_balcony_maestro"
     ]
    }
   ],
   "b5Target": 4,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "그림자가 한 박자 앞서 움직인 뒤 박자가 딱 맞춰진다!",
    "B": "피루가 답한다. \"그림자는 다음 박자를 미리 알고 있어. 서로의 소리를 들으면 그림자처럼 앞서갈 수 있지.\"",
    "C": "그림자가 먼저 박자를 그리자 아래 악단이 우렁차게 따라 울린다!",
    "D": "드래곤 날갯짓, 요정 오르골, 디저트 종소리가 차례로 박자를 기다리고 있다!",
    "M": "39-07의 극장 망원안경으로 무대와 객석의 박자를 세며 아기 쉼표의 자리를 확인한다! 아기 쉼표가 음표들과 나란히 한 박자 쉬고 노래하는 모습이 보이며, \"이제 완벽한 교향곡이야\"라는 깨달음이 번진다! (특별 엔딩 직결)",
    "F": "지휘봉 그림자가 꼬여 드래곤 날개 소리와 오르골 소리가 엉뚱하게 섞였고 둘 다 웃음을 터뜨렸다!"
   },
   "flagRaw": ""
  },
  {
   "no": 9,
   "id": "g09",
   "gateId": "music_kingdom/unit_09",
   "place": "잔잔한 자장가 방",
   "title": "자장가가 멈추면 눈을 뜨는 곰 인형과 아침 멜로디",
   "genre": "회고·전야 · 마지막 아침 멜로디 완성",
   "link": "앞 관문 테마 플래그 3종 모두 보유 (v39_tiny_footprint_1 + v39_continent_rhythm + v39_world_rehearsal_ready)",
   "keeper": {
    "name": "오르골고양이 룰라",
    "short": "룰라",
    "img": "keeper_39_09.webp"
   },
   "souvenir": {
    "name": "꿈결 오르골",
    "id": "adv_39_09_dream_music_box",
    "img": "souv_39_09.webp"
   },
   "marker": "isle_lullaby_room.webp",
   "map": [
    1490,
    380
   ],
   "view": [
    100,
    34,
    1.9
   ],
   "narration": "오르골 소리가 잦아들면 침대 위 곰 인형이 슬쩍 눈을 뜨는 '잔잔한 자장가 방'. 오르골고양이 룰라가 잠자리 곁에서 꼬리를 살랑인다.",
   "keeperLine": {
    "speaker": "룰라",
    "note": "",
    "text": "\"자장가가 멈출 때마다 곰 인형이 깨어나. 이제 단 하나 남은 40번째 세계 꿈속 세계를 깨울 마지막 아침 멜로디를 함께 완성하자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "오르골 통 속 톱니와 곰 인형 눈망울을 살핀다",
     "result": "오르골 톱니가 딱 한 칸 남아 있다! 그 톱니를 감으면 마지막 아침 멜로디가 완성된다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "룰라에게 이 자장가가 누구를 위한 곡인지 묻는다",
     "result": "룰라가 답한다. \"꿈속 세계의 어린 아침이 잠들 때 듣는 노래야. 두려워하지 않도록 '괜찮아' 하고 노래해 주는 거지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "오르골 태엽을 힘껏 감아 마지막 톱니까지 돌려 본다",
     "result": "오르골이 힘차게 돌며 곰 인형이 깜빡 눈을 뜬다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "꿈결 오르골을 품에 안고 자장가의 빈 박자와 곰 인형의 숨을 겹쳐 본다",
     "result": "빈 박자에서 곰 인형이 편안히 숨 쉬며 마지막 아침 멜로디의 첫 소절이 떠오른다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "39-01 결말 「뒷걸음질 입장 소동」 · 39-05 결말 「가운데의 손뼉 소리」 · 39-08 결말 「먼저 뛰는 그림자 지휘봉」",
    "text": "작은 발자국·대륙의 장단·38세계 합주 준비 세 단서를 자장가 방에 모은다! 세 단서가 오르골 위에서 이어지자, 여덟 대륙 39개 세계의 대표 문지기들이 황금 무대 객석에 차례로 자리를 잡는다! (특별 엔딩 직결)",
    "open": {
     "all": [
      {
       "has": {
        "scope": "theme",
        "id": "v39_tiny_footprint_1"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v39_continent_rhythm"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v39_world_rehearsal_ready"
       }
      }
     ],
     "why": "39-01 결말 「뒷걸음질 입장 소동」 · 39-05 결말 「가운데의 손뼉 소리」 · 39-08 결말 「먼저 뛰는 그림자 지휘봉」 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 오르골이 \"드륵—\" 멈추며 방 안이 조용해졌다! 룰라가 오르골 받침대의 오르골 태엽 고정판을 가리키며 외친다. \"고정판을 맞춰야 마지막 아침 멜로디가 완성돼! 고정판의 기계·소리 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "오르골이 맑게 돌기 시작하며 방 안에 따뜻한 아침빛이 스며들고 마지막 멜로디가 완성됐다! (주사위 +2)",
    "fail": "오르골이 엉뚱한 소리를 내며 곰 인형이 뒤척 뒤집어졌고, 룰라가 웃으며 곰 인형을 바로 눕혀 줬다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "오르골에서 황금빛 음표가 떠올라 대음악당 황금 무대 쪽으로 날아가고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·태엽",
     "label": "룰라와 함께 오르골 태엽을 천천히 감아 마지막 멜로디를 완성한다 → 곰 인형이 편안히 잠든다!",
     "dice": false,
     "route": "r39_wind_melody",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 포근한 룰라와 오르골 잡기!",
     "label": "룰라의 등에 올라타 잔잔한 방을 가로질러 오르골을 잡아 본다!",
     "dice": true,
     "route": "",
     "success": "사뿐히 오르골을 잡자 마지막 톱니가 돌며 아침 멜로디가 흘러나왔다!",
     "fail": "룰라가 베개에 빠져 둘이 나란히 잠들 뻔했고, 곰 인형이 대신 오르골을 건네줬다!"
    },
    {
     "idx": 2,
     "mark": "안전·자장가",
     "label": "룰라와 함께 곰 인형을 안고 자장가를 반 박자 느리게 불러 방 안을 포근하게 데운다!",
     "dice": false,
     "route": "r39_slow_lullaby",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "룰라가 꿈결 오르골을 앞발로 감으며 묻는다. \"큰 무대를 앞둔 밤, 어떤 마음으로 잠자리에 들고 싶어?\"",
    "question": "큰 무대를 앞둔 밤, 어떤 마음으로 잠자리에 들고 싶어?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "‘무대를 앞둔 밤에도 친구를 떠올렸어!’ 룰라의 꼬리가 ‘포근히’ 너를 감싸자 오르골이 베개맡에 별빛 멜로디를 흘렸어.",
     "special": "룰라가 ‘길게’ 기지개를 켜며 외쳤어! ‘마지막 톱니까지 감아 멜로디를 완성했으니, 밤을 지킨 자장가 벗이라 불러도 좋겠어!’",
     "normal": "룰라가 곰 인형을 품에 안았어. ‘잔잔한 밤을 지켜 주는 마음이 포근하네. 내일 무대는 어떨 것 같아?’"
    }
   },
   "endings": [
    {
     "id": "v39_g09_normal",
     "tier": "normal",
     "label": "일반",
     "title": "눈 뜨는 곰 인형",
     "summary": "자장가가 멈추면 곰 인형이 깨던 까닭을 찾고, 꿈결 오르골을 받아 대음악당 황금 무대로 향한다.",
     "bookLine": "잔잔한 자장가 방에서 자장가가 멈추면 곰 인형이 깨던 까닭을 찾았다.",
     "grantFlag": "v39_morning_melody_done",
     "grantFlags": [
      "v39_morning_melody_done"
     ]
    },
    {
     "id": "v39_g09_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "마지막 아침 멜로디 완성",
     "summary": "오르골의 마지막 톱니를 감아 꿈속 세계를 깨울 마지막 아침 멜로디를 완성한다!",
     "bookLine": "오르골의 마지막 톱니를 감아 꿈속 세계를 깨울 마지막 아침 멜로디를 완성했다.",
     "grantFlag": "v39_last_morning_melody",
     "grantFlags": [
      "v39_morning_melody_done",
      "v39_last_morning_melody"
     ]
    },
    {
     "id": "v39_g09_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "오르골 자장가 낮잠",
     "summary": "자장가에 취해 룰라와 곰 인형과 함께 포근한 낮잠을 즐겼다!",
     "bookLine": "오르골 자장가에 취해 룰라와 곰 인형과 함께 낮잠을 즐겼다.",
     "grantFlag": "v39_musicbox_lullaby_nap",
     "grantFlags": [
      "v39_morning_melody_done",
      "v39_musicbox_lullaby_nap"
     ]
    },
    {
     "id": "v39_g09_special",
     "tier": "special",
     "label": "특별",
     "title": "밤을 지킨 자장가 벗",
     "summary": "세 단서를 모아 39개 세계 대표 문지기들을 객석에 모시고, '밤을 지킨 자장가 벗'이 된다!",
     "bookLine": "룰라와 밤을 지키며 대음악당 무대를 위한 마지막 아침 멜로디를 완성했다.",
     "grantFlag": "v39_night_lullaby_friend",
     "grantFlags": [
      "v39_morning_melody_done",
      "v39_last_morning_melody",
      "v39_night_lullaby_friend"
     ]
    }
   ],
   "b5Target": 3,
   "boss": false,
   "duelCount": 2,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "오르골 톱니가 딱 한 칸 남아 있다! 그 톱니를 감으면 마지막 아침 멜로디가 완성된다!",
    "B": "룰라가 답한다. \"꿈속 세계의 어린 아침이 잠들 때 듣는 노래야. 두려워하지 않도록 '괜찮아' 하고 노래해 주는 거지.\"",
    "C": "오르골이 힘차게 돌며 곰 인형이 깜빡 눈을 뜬다!",
    "D": "빈 박자에서 곰 인형이 편안히 숨 쉬며 마지막 아침 멜로디의 첫 소절이 떠오른다!",
    "M": "작은 발자국·대륙의 장단·38세계 합주 준비 세 단서를 자장가 방에 모은다! 세 단서가 오르골 위에서 이어지자, 여덟 대륙 39개 세계의 대표 문지기들이 황금 무대 객석에 차례로 자리를 잡는다! (특별 엔딩 직결)",
    "F": "오르골이 엉뚱한 소리를 내며 곰 인형이 뒤척 뒤집어졌고, 룰라가 웃으며 곰 인형을 바로 눕혀 줬다!"
   },
   "flagRaw": "",
   "rest": {
    "lantern": 2,
    "hp": 2
   }
  },
  {
   "no": 10,
   "id": "g10",
   "gateId": "music_kingdom/unit_10",
   "place": "대음악당 황금 무대",
   "title": "마흔 화음의 대교향곡, 그리고 도망친 어린 아침!",
   "genre": "대합창 피날레 · 최종장(40 꿈속 세계) 직결",
   "link": "min_flags: 4 + v39_morning_melody_done + arc8_key_voice_crystal",
   "keeper": {
    "name": "황금공작 오르간",
    "short": "오르간",
    "img": "keeper_39_10.webp"
   },
   "souvenir": {
    "name": "황금 발자국 조명",
    "id": "adv_39_10_golden_footprint_light",
    "img": "souv_39_10.webp"
   },
   "marker": "isle_golden_stage.webp",
   "map": [
    650,
    400
   ],
   "view": [
    34,
    38,
    1.9
   ],
   "narration": "웅장한 대음악당 황금 무대! 텅 빈 바닥에 마흔 개의 황금 발자국 조명이 내려앉고, 황금공작 오르간이 황금 꼬리를 활짝 펼치며 너를 맞는다.",
   "keeperLine": {
    "speaker": "오르간",
    "note": "",
    "text": "\"무대 위에 아기 쉼표가 당당히 서 있어! 네가 지휘봉을 들고 마흔 개의 악기와 아기 쉼표의 숨결을 하나로 이끌어 줘.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "황금 무대 바닥의 마흔 개 발자국 조명을 하나씩 짚어 본다",
     "result": "그 가운데 작은 검은 발자국 하나가 가장 밝게 빛난다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "오르간에게 이 무대에서 첫 연주를 한 게 누구인지 청한다",
     "result": "오르간이 답한다. \"첫 번째 여행자와 40개 세계의 문지기들이었어. 그때 멈췄던 마흔 화음을 이제 네가 완성할 차례야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "황금 무대 한복판으로 걸어가 아기 쉼표 옆에 나란히 선다",
     "result": "무대 전체가 환하게 빛나며 아기 쉼표가 환하게 손을 흔든다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "황금 발자국 조명을 따라 지휘봉을 들어 첫 박자를 준비한다",
     "result": "발밑에 마흔 화음 악보가 투영되고 아기 쉼표가 그 위에 올라선다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "앞 관문에서 모은 테마 플래그 4개 이상 · 39-09 결말 「눈 뜨는 곰 인형」 · 첫 여행자의 육성 수정",
    "text": "아침 멜로디와 첫 여행자의 육성 수정을 황금 무대 천장에 비춘다! 천장이 활짝 열리며 은하수 징검다리가 놓이고, 잠옷 바람으로 도망친 '어린 아침'이 펄쩍 뛰어오르며 최종장으로 향하는 길이 열린다! (히든·특별 진 엔딩 조건)",
    "open": {
     "all": [
      {
       "minFlags": 4
      },
      {
       "has": {
        "scope": "theme",
        "id": "v39_morning_melody_done"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_voice_crystal"
       }
      }
     ],
     "why": "앞 관문에서 모은 테마 플래그 4개 이상 · 39-09 결말 「눈 뜨는 곰 인형」 · 첫 여행자의 육성 수정 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 무대 위 마흔 개의 악기가 숨을 들이쉬며 마지막 박자를 기다렸다! 오르간이 지휘대 앞 대음악당 황금 공명 석판을 가리키며 외친다. \"공명 석판을 맞춰야 대교향곡이 완성돼! 석판의 과학·세계 최종 상식 문답을 풀어 줘!\"",
    "success": "지휘봉을 힘차게 휘두르자 마흔 개의 악기와 아기 쉼표의 숨결이 하나로 폭발하며 대음악당 천장까지 마흔 화음이 울려 퍼졌다! (주사위 +2)",
    "fail": "지휘봉이 미끄러져 엉뚱한 박자가 됐지만, 아기 쉼표가 손뼉을 쳐 리듬을 살려 줘 관객들도 함께 박수를 보냈다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD, 중/상 난이도"
   },
   "twist": "마흔 화음이 밤하늘 끝까지 울려 퍼졌다! 모든 세계에 새벽이 찾아올 시간—그런데 깨우는 종이 울려도 아직 해가 뜨지 않는다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·지휘",
     "label": "아기 쉼표의 숨결에 맞춰 \"하나— 둘— 셋— 쉬어!\" 마흔 악기를 지휘한다 → 대교향곡이 장엄하게 완성된다!",
     "dice": false,
     "route": "r39_conduct_symphony",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "황금 무대 위로 뛰어올라 지휘봉을 크게 휘둘러 마흔 화음을 이끌어 본다!",
     "dice": true,
     "route": "",
     "success": "지휘봉 끝에서 황금빛 음표가 쏟아지며 관객 전원이 기립박수를 보냈다!",
     "fail": "무대 위에서 데굴 넘어졌지만 아기 쉼표가 지휘봉을 대신 집어 주며 모두가 웃고 박수 쳤다!"
    },
    {
     "idx": 2,
     "mark": "안전·감사",
     "label": "아기 쉼표와 손을 맞잡고 마흔 악기와 40개 세계의 문지기들에게 감사의 인사를 전한다!",
     "dice": false,
     "route": "r39_symphony_bow",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "오르간이 황금 발자국 조명과 대륙 열쇠 32 마흔 화음의 지휘봉을 네 손에 올려놓으며 묻는다. \"긴 연주가 끝나는 순간, 누구에게 가장 먼저 고맙다고 말하고 싶어?\"",
    "question": "긴 연주가 끝나는 순간, 누구에게 가장 먼저 고맙다고 말하고 싶어?",
    "hiddenTags": [
     "배려",
     "나눔",
     "공감",
     "평화"
    ],
    "specialTags": [
     "용기",
     "근성",
     "책임",
     "성실"
    ],
    "replies": {
     "hidden": "‘함께한 모든 존재에게 고마움을 전했어.’ 오르간의 황금 꼬리가 ‘환하게’ 펼쳐졌어. ‘무대가 황금 꽃길이 피어났어.’",
     "special": "오르간이 ‘높이’ 울며 무대를 흔들었어! ‘마흔 개의 악기와 아기 쉼표를 하나로 이끌어 냈으니, 대음악당의 전설적인 지휘자 자리를 줄게!’",
     "normal": "오르간이 날개를 고이 접었어. 마지막 박자까지 이끄는 네 손길에 40개 세계가 조용히 숨을 죽였어."
    }
   },
   "endings": [
    {
     "id": "v39_g10_normal",
     "tier": "normal",
     "label": "일반",
     "title": "빛나는 빈 무대 조명",
     "summary": "황금 무대의 마흔 발자국 조명을 밝혀 대합창의 막을 올렸고, 황금 발자국 조명과 대륙 열쇠 32 마흔 화음의 지휘봉을 받는다!",
     "bookLine": "대음악당 황금 무대에서 마흔 개의 발자국 조명을 밝히고 대합창을 준비했다.",
     "grantFlag": "v39_forty_harmony_night",
     "grantFlags": [
      "v39_forty_harmony_night"
     ]
    },
    {
     "id": "v39_g10_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "[대교향곡] 마흔 화음의 밤",
     "summary": "(진 엔딩): 지휘봉을 힘차게 휘둘러 마흔 악기와 아기 쉼표의 숨결을 하나로 모아 40개 세계의 대교향곡을 밤하늘까지 울려 퍼뜨린다!",
     "bookLine": "지휘봉을 들어 마흔 화음의 대교향곡을 완성하고 대음악당을 빛냈다.",
     "grantFlag": "v39_forty_harmony_choir",
     "grantFlags": [
      "v39_forty_harmony_night",
      "v39_forty_harmony_choir"
     ]
    },
    {
     "id": "v39_g10_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "밤새 이어진 거리 공연",
     "summary": "엉뚱한 박자 소동에 아기 쉼표가 손뼉으로 리듬을 살려 주며, 관객들이 쏟아져 나와 밤새 거리 공연을 이어 갔다!",
     "bookLine": "엉뚱한 박자 소동이 밤새 모든 세계가 함께하는 거리 공연이 되었다.",
     "grantFlag": "v39_all_night_street_show",
     "grantFlags": [
      "v39_forty_harmony_night",
      "v39_all_night_street_show"
     ]
    },
    {
     "id": "v39_g10_special",
     "tier": "special",
     "label": "특별",
     "title": "[최종장 연결] 도망친 어린 아침",
     "summary": "아기 쉼표와 마흔 화음을 완성하자 황금 무대 천장이 열리며 은하수 징검다리가 놓였고—그 위로 잠옷 바람의 '어린 아침'이 펄쩍 뛰어올라 마지막 세계로 향했다!\n드디어 대서사시 400관문의 마지막 종착역, 8성좌 5번 테마 40 꿈속 세계의 문이 활짝 열린다!",
     "bookLine": "마흔 화음의 지휘봉을 얻어 천장 너머 꿈속 세계로 향하는 어린 아침을 만났다.",
     "grantFlag": "v39_fleeing_morning_child",
     "grantFlags": [
      "v39_forty_harmony_night",
      "v39_forty_harmony_choir",
      "v39_fleeing_morning_child"
     ]
    }
   ],
   "b5Target": 4,
   "boss": true,
   "duelCount": 3,
   "rhythm": [
    "B1",
    "B2",
    "B3",
    "B4",
    "B5",
    "B6",
    "B7"
   ],
   "clues": {
    "A": "그 가운데 작은 검은 발자국 하나가 가장 밝게 빛난다!",
    "B": "오르간이 답한다. \"첫 번째 여행자와 40개 세계의 문지기들이었어. 그때 멈췄던 마흔 화음을 이제 네가 완성할 차례야.\"",
    "C": "무대 전체가 환하게 빛나며 아기 쉼표가 환하게 손을 흔든다!",
    "D": "발밑에 마흔 화음 악보가 투영되고 아기 쉼표가 그 위에 올라선다!",
    "M": "아침 멜로디와 첫 여행자의 육성 수정을 황금 무대 천장에 비춘다! 천장이 활짝 열리며 은하수 징검다리가 놓이고, 잠옷 바람으로 도망친 '어린 아침'이 펄쩍 뛰어오르며 최종장으로 향하는 길이 열린다! (히든·특별 진 엔딩 조건)",
    "F": "지휘봉이 미끄러져 엉뚱한 박자가 됐지만, 아기 쉼표가 손뼉을 쳐 리듬을 살려 줘 관객들도 함께 박수를 보냈다!"
   },
   "flagRaw": ""
  }
 ],
 "items": {
  "souvenirs": [
   {
    "no": 1,
    "gate": "g01",
    "name": "첫음 문고리",
    "id": "adv_39_01_first_note_door_knob",
    "img": "souv_39_01.webp"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "짝짝이 건반",
    "id": "adv_39_02_mismatched_key",
    "img": "souv_39_02.webp"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "달빛 바이올린 활",
    "id": "adv_39_03_moonlight_violin_bow",
    "img": "souv_39_03.webp"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "박자 물방울",
    "id": "adv_39_04_beat_waterdrop",
    "img": "souv_39_04.webp"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "손바닥 탬버린",
    "id": "adv_39_05_palm_tambourine",
    "img": "souv_39_05.webp"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "일곱 줄 하프",
    "id": "adv_39_06_seven_string_harp",
    "img": "souv_39_06.webp"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "극장 망원안경",
    "id": "adv_39_07_theater_spyglass",
    "img": "souv_39_07.webp"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "그림자 지휘봉",
    "id": "adv_39_08_shadow_baton",
    "img": "souv_39_08.webp"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "꿈결 오르골",
    "id": "adv_39_09_dream_music_box",
    "img": "souv_39_09.webp"
   },
   {
    "no": 10,
    "gate": "g10",
    "name": "황금 발자국 조명",
    "id": "adv_39_10_golden_footprint_light",
    "img": "souv_39_10.webp"
   }
  ],
  "companions": [
   {
    "no": 1,
    "gate": "g01",
    "name": "멜로",
    "full": "선율새 멜로",
    "img": "keeper_39_01.webp",
    "line": "멜로디 정문"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "키",
    "full": "건반애벌레 키",
    "img": "keeper_39_02.webp",
    "line": "피아노 건반 계단"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "아르코",
    "full": "바이올린여우 아르코",
    "img": "keeper_39_03.webp",
    "line": "바이올린 광장"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "리듬",
    "full": "분수개구리 리듬",
    "img": "keeper_39_04.webp",
    "line": "리듬 분수대"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "탬비",
    "full": "탬버린너구리 탬비",
    "img": "keeper_39_05.webp",
    "line": "탬버린 골목"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "하르프",
    "full": "하프매미 하르프",
    "img": "keeper_39_06.webp",
    "line": "하프 울림의 다리"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "마에",
    "full": "지휘부엉이 마에",
    "img": "keeper_39_07.webp",
    "line": "오케스트라 원형 극장"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "피루",
    "full": "발코니두루미 피루",
    "img": "keeper_39_08.webp",
    "line": "지휘자의 발코니"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "룰라",
    "full": "오르골고양이 룰라",
    "img": "keeper_39_09.webp",
    "line": "잔잔한 자장가 방"
   }
  ],
  "endings": [
   {
    "gate": 1,
    "id": "v39_g01_normal",
    "tier": "normal",
    "label": "일반",
    "title": "뒷걸음질 입장 소동",
    "summary": "정문의 첫 음이 사라진 까닭을 찾고 첫 음을 되찾아, 첫음 문고리를 받아 피아노 건반 계단으로 출발한다.",
    "bookLine": "멜로디 정문에서 첫 음이 사라져 손님들이 뒷걸음질하던 소동을 풀었다.",
    "grantFlag": "v39_tiny_footprint_1",
    "grantFlags": [
     "v39_tiny_footprint_1"
    ]
   },
   {
    "gate": 1,
    "id": "v39_g01_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "빈칸 속 작은 발자국",
    "summary": "빈칸에 찍힌 동그란 검은 발자국을 찾아내 계단 쪽으로 향한다!",
    "bookLine": "첫 음의 빈칸에서 범인의 작은 검은 발자국을 발견했다.",
    "grantFlag": "v39_small_footprint_in_gap",
    "grantFlags": [
     "v39_tiny_footprint_1",
     "v39_small_footprint_in_gap"
    ]
   },
   {
    "gate": 1,
    "id": "v39_g01_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "모래시계 박자 흉내",
    "summary": "뒤집은 모래시계 박자에 맞춰 손님들과 빙글빙글 엉뚱한 입장 퍼레이드를 벌이며 웃었다!",
    "bookLine": "뒤집은 모래시계 박자에 맞춰 손님들과 엉뚱한 입장 퍼레이드를 벌였다.",
    "grantFlag": "v39_hourglass_beat_mimic",
    "grantFlags": [
     "v39_tiny_footprint_1",
     "v39_hourglass_beat_mimic"
    ]
   },
   {
    "gate": 1,
    "id": "v39_g01_special",
    "tier": "special",
    "label": "특별",
    "title": "정문의 첫음 수호자",
    "summary": "아침 안개병 바람과 산호초 리듬으로 첫 음을 되찾아, 멜로에게 '정문의 첫음 수호자' 자리를 얻는다!",
    "bookLine": "멜로디 정문의 첫 음을 되찾아 빈칸 속 발자국의 주인을 쫓기 시작했다.",
    "grantFlag": "v39_first_note_guardian",
    "grantFlags": [
     "v39_tiny_footprint_1",
     "v39_small_footprint_in_gap",
     "v39_first_note_guardian"
    ]
   },
   {
    "gate": 2,
    "id": "v39_g02_normal",
    "tier": "normal",
    "label": "일반",
    "title": "혼자 내려간 검은 건반",
    "summary": "혼자 내려앉은 세 번째 검은 건반의 비밀을 쫓아, 짝짝이 건반을 받아 바이올린 광장으로 향한다.",
    "bookLine": "피아노 건반 계단에서 혼자 내려앉은 세 번째 검은 건반의 비밀을 쫓았다.",
    "grantFlag": "v39_baby_rest_breath",
    "grantFlags": [
     "v39_baby_rest_breath"
    ]
   },
   {
    "gate": 2,
    "id": "v39_g02_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "'나도 끼어도 돼?'",
    "summary": "속삭임 마이크로 수줍은 아기 쉼표의 숨소리를 처음 확인한다!",
    "bookLine": "계단 밑에서 수줍은 아기 쉼표의 ‘나도 끼어도 돼?’ 숨소리를 들었다.",
    "grantFlag": "v39_can_i_join_whisper",
    "grantFlags": [
     "v39_baby_rest_breath",
     "v39_can_i_join_whisper"
    ]
   },
   {
    "gate": 2,
    "id": "v39_g02_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "키와 건반 뜀뛰기 쇼",
    "summary": "내려앉은 건반들을 트램펄린 삼아 키와 신나는 뜀뛰기 쇼를 벌이며 웃었다!",
    "bookLine": "내려앉은 건반들을 트램펄린 삼아 키와 신나는 뜀뛰기 놀이를 했다.",
    "grantFlag": "v39_caterpillar_key_hop",
    "grantFlags": [
     "v39_baby_rest_breath",
     "v39_caterpillar_key_hop"
    ]
   },
   {
    "gate": 2,
    "id": "v39_g02_special",
    "tier": "special",
    "label": "특별",
    "title": "계단의 다정한 청중",
    "summary": "첫음 문고리 북소리로 아기 쉼표의 숨소리에 다정히 답해, '계단의 다정한 청중' 자리를 얻는다!",
    "bookLine": "건반 계단 아래 수줍은 아기 쉼표의 숨소리에 다정하게 답했다.",
    "grantFlag": "v39_stair_kind_listener",
    "grantFlags": [
     "v39_baby_rest_breath",
     "v39_can_i_join_whisper",
     "v39_stair_kind_listener"
    ]
   },
   {
    "gate": 3,
    "id": "v39_g03_normal",
    "tier": "normal",
    "label": "일반",
    "title": "발가락 바이올린 연주",
    "summary": "가장 가는 줄을 튕긴 발가락의 정체를 찾아 고요 속 숨소리를 듣고, 달빛 바이올린 활을 받아 리듬 분수대로 향한다.",
    "bookLine": "바이올린 광장에서 가장 가는 줄을 튕긴 작은 발가락의 정체를 쫓았다.",
    "grantFlag": "v39_silence_chord",
    "grantFlags": [
     "v39_silence_chord"
    ]
   },
   {
    "gate": 3,
    "id": "v39_g03_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "쉼표가 만든 2중주",
    "summary": "연주를 멈춰 독주 자리를 비워 주어 아기 쉼표와 눈부신 2중주를 완성한다!",
    "bookLine": "고요를 악기 삼아 아기 쉼표와 눈부신 2중주를 만들었다.",
    "grantFlag": "v39_rest_made_duet",
    "grantFlags": [
     "v39_silence_chord",
     "v39_rest_made_duet"
    ]
   },
   {
    "gate": 3,
    "id": "v39_g03_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "달빛 활 공중 회전",
    "summary": "활이 미끄러져 공중 회전한 소리에 맞춰 아르코와 광장에서 한바탕 축제를 벌였다!",
    "bookLine": "달빛 활의 신기한 회전 소리에 맞춰 광장에서 한바탕 축제를 벌였다.",
    "grantFlag": "v39_moonlight_bow_spin",
    "grantFlags": [
     "v39_silence_chord",
     "v39_moonlight_bow_spin"
    ]
   },
   {
    "gate": 3,
    "id": "v39_g03_special",
    "tier": "special",
    "label": "특별",
    "title": "광장의 음악 이해자",
    "summary": "얼음 음표와 짝짝이 건반으로 소리와 고요의 조화를 이끌어, '광장의 음악 이해자'가 된다!",
    "bookLine": "소리와 고요의 조화를 이끌어 광장의 음악 이해자가 되었다.",
    "grantFlag": "v39_plaza_music_understander",
    "grantFlags": [
     "v39_silence_chord",
     "v39_rest_made_duet",
     "v39_plaza_music_understander"
    ]
   },
   {
    "gate": 4,
    "id": "v39_g04_normal",
    "tier": "normal",
    "label": "일반",
    "title": "멈춘 분수의 찰나",
    "summary": "분수가 멈추는 찰나에만 보이는 검은 발을 발견하고, 박자 물방울을 받아 탬버린 골목으로 향한다.",
    "bookLine": "리듬 분수대가 멈추는 찰나에만 보이는 작은 검은 발을 발견했다.",
    "grantFlag": "v39_water_percussion",
    "grantFlags": [
     "v39_water_percussion"
    ]
   },
   {
    "gate": 4,
    "id": "v39_g04_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "완벽한 짝꿍 탭댄스",
    "summary": "방울 구두로 박자를 맞춰 아기 쉼표와 완벽한 짝꿍 탭댄스를 완성한다!",
    "bookLine": "물방울이 멈춘 찰나에 아기 쉼표와 완벽한 탭댄스를 완성했다.",
    "grantFlag": "v39_perfect_tap_dance",
    "grantFlags": [
     "v39_water_percussion",
     "v39_perfect_tap_dance"
    ]
   },
   {
    "gate": 4,
    "id": "v39_g04_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "구두 방울 굴리기 추적",
    "summary": "물보라 속에서 데굴데굴 굴러간 방울 구두를 따라가며 리듬과 물놀이를 즐겼다!",
    "bookLine": "분수대 물보라 속에서 방울 구두를 따라가며 물놀이를 즐겼다.",
    "grantFlag": "v39_sliding_shoe_chase",
    "grantFlags": [
     "v39_water_percussion",
     "v39_sliding_shoe_chase"
    ]
   },
   {
    "gate": 4,
    "id": "v39_g04_special",
    "tier": "special",
    "label": "특별",
    "title": "분수대의 리듬 챔피언",
    "summary": "물의 악기 울림과 완벽한 탭댄스로, '분수대의 리듬 챔피언'이 된다!",
    "bookLine": "분수대의 물줄기와 박자를 완벽히 맞춰 리듬 챔피언이 되었다.",
    "grantFlag": "v39_fountain_rhythm_champ",
    "grantFlags": [
     "v39_water_percussion",
     "v39_perfect_tap_dance",
     "v39_fountain_rhythm_champ"
    ]
   },
   {
    "gate": 5,
    "id": "v39_g05_normal",
    "tier": "normal",
    "label": "일반",
    "title": "가운데의 손뼉 소리",
    "summary": "혼자 손뼉 치던 아기 쉼표와 장단을 맞추고, 손바닥 탬버린을 받아 하프 울림의 다리로 향한다.",
    "bookLine": "탬버린 골목 한가운데서 혼자 손뼉을 치던 아기 쉼표를 발견했다.",
    "grantFlag": "v39_continent_rhythm",
    "grantFlags": [
     "v39_continent_rhythm"
    ]
   },
   {
    "gate": 5,
    "id": "v39_g05_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "정식 편성 손뼉 파트",
    "summary": "아기 쉼표의 손뼉을 골목 악단의 정식 파트로 편성한다!",
    "bookLine": "아기 쉼표의 손뼉을 골목 악단의 정식 파트로 편성했다.",
    "grantFlag": "v39_clap_duet_part_official",
    "grantFlags": [
     "v39_continent_rhythm",
     "v39_clap_duet_part_official"
    ]
   },
   {
    "gate": 5,
    "id": "v39_g05_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "탬버린 머리 얹기 쇼",
    "summary": "굴러온 탬버린을 머리에 얹고 셋이 한참 동안 배를 잡고 웃었다!",
    "bookLine": "굴러온 탬버린을 머리에 얹고 셋이 한참 동안 폭소했다.",
    "grantFlag": "v39_tambourine_head_show",
    "grantFlags": [
     "v39_continent_rhythm",
     "v39_tambourine_head_show"
    ]
   },
   {
    "gate": 5,
    "id": "v39_g05_special",
    "tier": "special",
    "label": "특별",
    "title": "골목의 신명 반장",
    "summary": "박자 물방울로 대륙의 장단을 합류시켜 대합창을 완성해, '골목의 신명 반장'이 된다!",
    "bookLine": "골목 악단의 신명 나는 리듬을 이끌어 아기 쉼표와 친구가 되었다.",
    "grantFlag": "v39_alley_rhythm_leader",
    "grantFlags": [
     "v39_continent_rhythm",
     "v39_clap_duet_part_official",
     "v39_alley_rhythm_leader"
    ]
   },
   {
    "gate": 6,
    "id": "v39_g06_normal",
    "tier": "normal",
    "label": "일반",
    "title": "벌어진 하프 줄 틈",
    "summary": "하프 줄 틈의 작은 발자국을 살피고, 일곱 줄 하프를 받아 오케스트라 원형 극장으로 향한다.",
    "bookLine": "하프 울림의 다리에서 줄 사이에 벌어진 작은 틈의 비밀을 들여다보았다.",
    "grantFlag": "v39_forty_score",
    "grantFlags": [
     "v39_forty_score"
    ]
   },
   {
    "gate": 6,
    "id": "v39_g06_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "마흔 화음 총보 발견",
    "summary": "빈 박자 발자국을 뒤집어 읽어 여덟 대륙을 잇는 마흔 화음 총보를 발견한다!",
    "bookLine": "하프 줄 틈에서 여덟 대륙을 잇는 마흔 화음 총보를 발견했다.",
    "grantFlag": "v39_forty_score_discovered",
    "grantFlags": [
     "v39_forty_score",
     "v39_forty_score_discovered"
    ]
   },
   {
    "gate": 6,
    "id": "v39_g06_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "하르프와 줄 튕기기",
    "summary": "하르프와 하프 줄을 장난감 삼아 신나는 줄 튕기기 놀이를 벌이며 웃었다!",
    "bookLine": "하르프와 하프 줄을 장난감 삼아 신나는 줄 튕기기 놀이를 했다.",
    "grantFlag": "v39_cicada_string_pluck",
    "grantFlags": [
     "v39_forty_score",
     "v39_cicada_string_pluck"
    ]
   },
   {
    "gate": 6,
    "id": "v39_g06_special",
    "tier": "special",
    "label": "특별",
    "title": "다리 위의 악보 복원가",
    "summary": "탬버린으로 핼러윈 은종과 동화 오르골 음색까지 불러내 총보를 복원해, '다리 위의 악보 복원가'가 된다!",
    "bookLine": "하프 줄의 빈 박자를 이어 마흔 화음 총보를 온전히 복원했다.",
    "grantFlag": "v39_bridge_score_restorer",
    "grantFlags": [
     "v39_forty_score",
     "v39_forty_score_discovered",
     "v39_bridge_score_restorer"
    ]
   },
   {
    "gate": 7,
    "id": "v39_g07_normal",
    "tier": "normal",
    "label": "일반",
    "title": "전원 동시 기침 소동",
    "summary": "관객들이 동시에 기침하던 박자의 비밀을 밝혀, 극장 망원안경을 받아 지휘자의 발코니로 향한다.",
    "bookLine": "오케스트라 원형 극장에서 관객들이 동시에 기침하던 박자의 비밀을 밝혔다.",
    "grantFlag": "v39_baby_rest_debut",
    "grantFlags": [
     "v39_baby_rest_debut"
    ]
   },
   {
    "gate": 7,
    "id": "v39_g07_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "무대 위 아기 쉼표",
    "summary": "기침 박자에 맞춰 손뼉을 쳐 아기 쉼표를 무대 위 주인공으로 데려낸다!",
    "bookLine": "기침 박자 신호에 답해 아기 쉼표를 무대 위 주인공으로 데려냈다.",
    "grantFlag": "v39_baby_rest_on_stage",
    "grantFlags": [
     "v39_baby_rest_debut",
     "v39_baby_rest_on_stage"
    ]
   },
   {
    "gate": 7,
    "id": "v39_g07_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "엇박자 메아리 웃음",
    "summary": "엇박자 지휘 소동으로 관객들과 웃음 가득한 기침 합창을 즐겼다!",
    "bookLine": "엇박자 지휘 소동으로 관객들과 웃음 가득한 기침 합창을 했다.",
    "grantFlag": "v39_offbeat_echo_laugh",
    "grantFlags": [
     "v39_baby_rest_debut",
     "v39_offbeat_echo_laugh"
    ]
   },
   {
    "gate": 7,
    "id": "v39_g07_special",
    "tier": "special",
    "label": "특별",
    "title": "원형 극장의 연출왕",
    "summary": "일곱 줄 하프로 0번 열차와 별고래 노래를 불러 데뷔를 이끌어, '원형 극장의 연출왕' 자리를 얻는다!",
    "bookLine": "기침 박자를 지휘해 아기 쉼표의 무대 데뷔를 성공시켰다.",
    "grantFlag": "v39_round_theater_director",
    "grantFlags": [
     "v39_baby_rest_debut",
     "v39_baby_rest_on_stage",
     "v39_round_theater_director"
    ]
   },
   {
    "gate": 8,
    "id": "v39_g08_normal",
    "tier": "normal",
    "label": "일반",
    "title": "먼저 뛰는 그림자 지휘봉",
    "summary": "한 박자 앞서 움직이는 그림자 지휘봉의 비밀을 듣고, 그림자 지휘봉을 받아 잔잔한 자장가 방으로 향한다.",
    "bookLine": "지휘자의 발코니에서 한 박자 앞서 움직이는 그림자 지휘봉의 비밀을 들었다.",
    "grantFlag": "v39_world_rehearsal_ready",
    "grantFlags": [
     "v39_world_rehearsal_ready"
    ]
   },
   {
    "gate": 8,
    "id": "v39_g08_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "38세계 최종 리허설",
    "summary": "38개 세계의 소리를 하나로 조율해 최종 리허설을 완성한다!",
    "bookLine": "38개 세계의 소리를 하나로 조율해 최종 리허설을 완성했다.",
    "grantFlag": "v39_38world_final_rehearsal",
    "grantFlags": [
     "v39_world_rehearsal_ready",
     "v39_38world_final_rehearsal"
    ]
   },
   {
    "gate": 8,
    "id": "v39_g08_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "두루미 피루와 날개 박자",
    "summary": "커튼에 걸린 지휘봉 대신 피루의 날갯짓에 맞춰 38세계와 엉뚱한 박자 합주를 벌였다!",
    "bookLine": "피루의 날갯짓에 맞춰 38세계와 엉뚱한 박자 합주를 벌였다.",
    "grantFlag": "v39_crane_wing_beat",
    "grantFlags": [
     "v39_world_rehearsal_ready",
     "v39_crane_wing_beat"
    ]
   },
   {
    "gate": 8,
    "id": "v39_g08_special",
    "tier": "special",
    "label": "특별",
    "title": "발코니의 명지휘자",
    "summary": "극장 망원안경으로 완벽한 교향곡의 조화를 깨닫고 지휘해, '발코니의 명지휘자' 자리를 얻는다!",
    "bookLine": "발코니에서 38세계 합주를 지휘해 대음악당 무대를 준비했다.",
    "grantFlag": "v39_balcony_maestro",
    "grantFlags": [
     "v39_world_rehearsal_ready",
     "v39_38world_final_rehearsal",
     "v39_balcony_maestro"
    ]
   },
   {
    "gate": 9,
    "id": "v39_g09_normal",
    "tier": "normal",
    "label": "일반",
    "title": "눈 뜨는 곰 인형",
    "summary": "자장가가 멈추면 곰 인형이 깨던 까닭을 찾고, 꿈결 오르골을 받아 대음악당 황금 무대로 향한다.",
    "bookLine": "잔잔한 자장가 방에서 자장가가 멈추면 곰 인형이 깨던 까닭을 찾았다.",
    "grantFlag": "v39_morning_melody_done",
    "grantFlags": [
     "v39_morning_melody_done"
    ]
   },
   {
    "gate": 9,
    "id": "v39_g09_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "마지막 아침 멜로디 완성",
    "summary": "오르골의 마지막 톱니를 감아 꿈속 세계를 깨울 마지막 아침 멜로디를 완성한다!",
    "bookLine": "오르골의 마지막 톱니를 감아 꿈속 세계를 깨울 마지막 아침 멜로디를 완성했다.",
    "grantFlag": "v39_last_morning_melody",
    "grantFlags": [
     "v39_morning_melody_done",
     "v39_last_morning_melody"
    ]
   },
   {
    "gate": 9,
    "id": "v39_g09_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "오르골 자장가 낮잠",
    "summary": "자장가에 취해 룰라와 곰 인형과 함께 포근한 낮잠을 즐겼다!",
    "bookLine": "오르골 자장가에 취해 룰라와 곰 인형과 함께 낮잠을 즐겼다.",
    "grantFlag": "v39_musicbox_lullaby_nap",
    "grantFlags": [
     "v39_morning_melody_done",
     "v39_musicbox_lullaby_nap"
    ]
   },
   {
    "gate": 9,
    "id": "v39_g09_special",
    "tier": "special",
    "label": "특별",
    "title": "밤을 지킨 자장가 벗",
    "summary": "세 단서를 모아 39개 세계 대표 문지기들을 객석에 모시고, '밤을 지킨 자장가 벗'이 된다!",
    "bookLine": "룰라와 밤을 지키며 대음악당 무대를 위한 마지막 아침 멜로디를 완성했다.",
    "grantFlag": "v39_night_lullaby_friend",
    "grantFlags": [
     "v39_morning_melody_done",
     "v39_last_morning_melody",
     "v39_night_lullaby_friend"
    ]
   },
   {
    "gate": 10,
    "id": "v39_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "빛나는 빈 무대 조명",
    "summary": "황금 무대의 마흔 발자국 조명을 밝혀 대합창의 막을 올렸고, 황금 발자국 조명과 대륙 열쇠 32 마흔 화음의 지휘봉을 받는다!",
    "bookLine": "대음악당 황금 무대에서 마흔 개의 발자국 조명을 밝히고 대합창을 준비했다.",
    "grantFlag": "v39_forty_harmony_night",
    "grantFlags": [
     "v39_forty_harmony_night"
    ]
   },
   {
    "gate": 10,
    "id": "v39_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[대교향곡] 마흔 화음의 밤",
    "summary": "(진 엔딩): 지휘봉을 힘차게 휘둘러 마흔 악기와 아기 쉼표의 숨결을 하나로 모아 40개 세계의 대교향곡을 밤하늘까지 울려 퍼뜨린다!",
    "bookLine": "지휘봉을 들어 마흔 화음의 대교향곡을 완성하고 대음악당을 빛냈다.",
    "grantFlag": "v39_forty_harmony_choir",
    "grantFlags": [
     "v39_forty_harmony_night",
     "v39_forty_harmony_choir"
    ]
   },
   {
    "gate": 10,
    "id": "v39_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "밤새 이어진 거리 공연",
    "summary": "엉뚱한 박자 소동에 아기 쉼표가 손뼉으로 리듬을 살려 주며, 관객들이 쏟아져 나와 밤새 거리 공연을 이어 갔다!",
    "bookLine": "엉뚱한 박자 소동이 밤새 모든 세계가 함께하는 거리 공연이 되었다.",
    "grantFlag": "v39_all_night_street_show",
    "grantFlags": [
     "v39_forty_harmony_night",
     "v39_all_night_street_show"
    ]
   },
   {
    "gate": 10,
    "id": "v39_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[최종장 연결] 도망친 어린 아침",
    "summary": "아기 쉼표와 마흔 화음을 완성하자 황금 무대 천장이 열리며 은하수 징검다리가 놓였고—그 위로 잠옷 바람의 '어린 아침'이 펄쩍 뛰어올라 마지막 세계로 향했다!\n드디어 대서사시 400관문의 마지막 종착역, 8성좌 5번 테마 40 꿈속 세계의 문이 활짝 열린다!",
    "bookLine": "마흔 화음의 지휘봉을 얻어 천장 너머 꿈속 세계로 향하는 어린 아침을 만났다.",
    "grantFlag": "v39_fleeing_morning_child",
    "grantFlags": [
     "v39_forty_harmony_night",
     "v39_forty_harmony_choir",
     "v39_fleeing_morning_child"
    ]
   }
  ],
  "themeEndings": [
   {
    "id": "v39_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "빛나는 빈 무대 조명",
    "summary": "황금 무대의 마흔 발자국 조명을 밝혀 대합창의 막을 올렸고, 황금 발자국 조명과 대륙 열쇠 32 마흔 화음의 지휘봉을 받는다!",
    "bookLine": "대음악당 황금 무대에서 마흔 개의 발자국 조명을 밝히고 대합창을 준비했다.",
    "grantFlag": "v39_forty_harmony_night"
   },
   {
    "id": "v39_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[대교향곡] 마흔 화음의 밤",
    "summary": "(진 엔딩): 지휘봉을 힘차게 휘둘러 마흔 악기와 아기 쉼표의 숨결을 하나로 모아 40개 세계의 대교향곡을 밤하늘까지 울려 퍼뜨린다!",
    "bookLine": "지휘봉을 들어 마흔 화음의 대교향곡을 완성하고 대음악당을 빛냈다.",
    "grantFlag": "v39_forty_harmony_choir"
   },
   {
    "id": "v39_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "밤새 이어진 거리 공연",
    "summary": "엉뚱한 박자 소동에 아기 쉼표가 손뼉으로 리듬을 살려 주며, 관객들이 쏟아져 나와 밤새 거리 공연을 이어 갔다!",
    "bookLine": "엉뚱한 박자 소동이 밤새 모든 세계가 함께하는 거리 공연이 되었다.",
    "grantFlag": "v39_all_night_street_show"
   },
   {
    "id": "v39_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[최종장 연결] 도망친 어린 아침",
    "summary": "아기 쉼표와 마흔 화음을 완성하자 황금 무대 천장이 열리며 은하수 징검다리가 놓였고—그 위로 잠옷 바람의 '어린 아침'이 펄쩍 뛰어올라 마지막 세계로 향했다!\n드디어 대서사시 400관문의 마지막 종착역, 8성좌 5번 테마 40 꿈속 세계의 문이 활짝 열린다!",
    "bookLine": "마흔 화음의 지휘봉을 얻어 천장 너머 꿈속 세계로 향하는 어린 아침을 만났다.",
    "grantFlag": "v39_fleeing_morning_child"
   }
  ],
  "titles": [
   {
    "key": "friend",
    "label": "음악 왕국 친구들의 단짝",
    "cond": "신뢰 4 이상 · 위험·비밀 거점 2곳 이상 성공",
    "line": "멜로디 정문부터 대음악당 황금 무대까지, 음악 왕국 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "guide",
    "label": "음악 왕국 지도꾼",
    "cond": "위험·비밀 거점 4곳 이상 성공",
    "line": "피아노 건반 계단 아래 건반 조각 보관 상자부터 지휘자의 발코니 옆 그림자 보관 창고까지, 음악 왕국 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "silly",
    "label": "박자 도둑 폭소 대장",
    "cond": "엉뚱 엔딩 3개 이상 · 해프닝 다수",
    "line": "모래시계 박자 흉내부터 키와 건반 뜀뛰기 쇼·구두 방울 굴리기 추적까지, 온 음악 왕국을 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "마흔 화음의 지휘봉을 받은 음악 친구",
    "cond": "기본 완주",
    "line": "대음악당 황금 무대에서 아기 쉼표와 마흔 화음을 완성해 대륙 열쇠 32 마흔 화음의 지휘봉을 받고, 제8성좌 〈거울의 별〉 네 번째 별을 밝혀낸 음악 왕국의 친구."
   }
  ],
  "wounds": [
   {
    "key": "score_dust_sneeze",
    "name": "악보 가루 재채기",
    "line": "악보 가루가 코끝을 간질여 재채기가 터졌다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "spray_slip",
    "name": "물보라 미끄럼",
    "line": "분수 물보라에 발이 미끄러져 데굴 굴렀다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "baton_bump",
    "name": "지휘봉에 툭",
    "line": "굴러온 지휘봉에 정강이를 톡 맞았다. 다음 주사위마다 보정 −1."
   }
  ]
 },
 "graph": {
  "mapSize": [
   1672,
   941
  ],
  "gates": [
   {
    "no": 1,
    "place": "멜로디 정문",
    "x": 820,
    "y": 880,
    "marker": "isle_melody_gate.webp"
   },
   {
    "no": 2,
    "place": "피아노 건반 계단",
    "x": 350,
    "y": 585,
    "marker": "isle_piano_key_stairs.webp"
   },
   {
    "no": 3,
    "place": "바이올린 광장",
    "x": 245,
    "y": 765,
    "marker": "isle_violin_plaza.webp"
   },
   {
    "no": 4,
    "place": "리듬 분수대",
    "x": 500,
    "y": 700,
    "marker": "isle_rhythm_fountain.webp"
   },
   {
    "no": 5,
    "place": "탬버린 골목",
    "x": 95,
    "y": 505,
    "marker": "isle_tambourine_alley.webp"
   },
   {
    "no": 6,
    "place": "하프 울림의 다리",
    "x": 960,
    "y": 575,
    "marker": "isle_harp_bridge.webp"
   },
   {
    "no": 7,
    "place": "오케스트라 원형 극장",
    "x": 1425,
    "y": 590,
    "marker": "isle_orchestra_amphitheater.webp"
   },
   {
    "no": 8,
    "place": "지휘자의 발코니",
    "x": 530,
    "y": 200,
    "marker": "isle_conductors_balcony.webp"
   },
   {
    "no": 9,
    "place": "잔잔한 자장가 방",
    "x": 1490,
    "y": 380,
    "marker": "isle_lullaby_room.webp"
   },
   {
    "no": 10,
    "place": "대음악당 황금 무대",
    "x": 650,
    "y": 400,
    "marker": "isle_golden_stage.webp"
   }
  ],
  "edges": [
   [
    1,
    2
   ],
   [
    2,
    3
   ],
   [
    3,
    4
   ],
   [
    4,
    5
   ],
   [
    5,
    6
   ],
   [
    6,
    7
   ],
   [
    7,
    8
   ],
   [
    8,
    9
   ],
   [
    9,
    10
   ]
  ],
  "branches": [
   {
    "id": "b1",
    "after": 2,
    "name": "피아노 건반 계단 아래 건반 조각 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 420,
    "y": 860,
    "needText": "동료 키와 함께",
    "intro": "키가 짝짝이 건반을 등에 살짝 메고 계단 밑 작은 상자를 가리킨다. \"여기 봐요! 내가 아끼는 건반 조각과 옛 쪽지를 담아 둔 상자예요. 내가 계단을 근사하게 세워 줄 테니, 같이 열어 봐요!\"",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 음표 향이 밴 쪽지를 꺼냈다. 「바이올린 광장의 가장 가는 줄은 발가락이 튕길 때마다 정확히 한 박자씩 쉰다. 연주를 잠시 멈추면 그 고요 속에서 맑은 숨소리가 들려온다」고 적혀 있다!",
     "clue": "piano_stairs_note",
     "clueLabel": "피아노 건반 계단 아래 건반 조각 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 건반 조각이 와르르 쏟아져 키와 함께 도레미 얼룩 수염이 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 2,
     "why": "동료 키와 함께해야 열려요 (39-02에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b2",
    "after": 3,
    "name": "바이올린 광장 뒤편 악보 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 70,
    "y": 880,
    "needText": "달빛 바이올린 활 또는 등불 1",
    "intro": "바이올린 광장 뒤편, 말린 악보와 활촉이 쌓인 작은 창고가 숨어 있다. 달빛 바이올린 활을 살짝 켜면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "달빛 바이올린 활",
    "bonusIf": {
     "item": "adv_39_03_moonlight_violin_bow",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 달빛 향이 밴 쪽지를 찾았다. 「리듬 분수대는 '하나, 둘, 쉬어' 박자로 멈추고, 멈춘 물방울 높이가 검은 발 위치와 똑같다. 방울 구두 뒤축을 두 번 부딪치면 아기 쉼표가 함께 춤춘다」고 적혀 있다!",
     "clue": "violin_plaza_note",
     "clueLabel": "바이올린 광장 뒤편 악보 보관 창고의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "말아 둔 악보 뭉치가 와르르 쏟아져 머리를 톡 부딪혔다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_39_03_moonlight_violin_bow"
      },
      {
       "lantern": 1
      }
     ],
     "why": "달빛 바이올린 활 또는 등불 1이 필요해요"
    }
   },
   {
    "id": "b3",
    "after": 4,
    "name": "리듬 분수대 옆 물방울 항아리 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 480,
    "y": 455,
    "needText": "등불 1을 태워 입장",
    "intro": "리듬 분수대 옆, 물방울 항아리와 오래된 악보판이 쌓인 작은 창고. 안쪽이 캄캄하다. 등불을 기울이며 들어간다.",
    "target": 5,
    "bonus": 1,
    "bonusFrom": "등불의 온기",
    "costLantern": 1,
    "success": {
     "text": "창고 구석에서 물향이 나는 쪽지를 찾았다. 「탬버린 골목 한가운데에서 아기 쉼표가 혼자 '짝, 짝!' 손뼉을 친다. 탬버린이 울린 바로 다음 빈 박자를 지키고 있으니, 그 손뼉을 정식 파트로 넣어 주면 골목 전체가 신나게 울린다」고 적혀 있다!",
     "clue": "fountain_note",
     "clueLabel": "리듬 분수대 옆 물방울 항아리 창고의 쪽지",
     "lantern": 1
    },
    "fail": {
     "text": "물방울 항아리가 넘어지며 온몸이 흠뻑 젖어 미끄러졌다.",
     "hp": -1
    },
    "need": {
     "lantern": 1,
     "why": "등불 1을 태워 입장해요"
    }
   },
   {
    "id": "b4",
    "after": 5,
    "name": "탬버린 골목 아래 수선집 그늘 쉼터",
    "kind": "rest",
    "icon": "♨",
    "x": 700,
    "y": 700,
    "needText": "언제든",
    "intro": "탬버린 골목 아래, 탬버린 수선 천막이 그늘을 드리운 아늑한 쉼터. 탬버린너구리 탬비가 손바닥 탬버린을 살랑 흔들며 \"여기 앉아 숨을 고르세요! 하프 울림의 다리까지는 골목이 한참 이어진답니다—\" 하고 자리를 권한다.",
    "rest": {
     "text": "수선집 그늘에 걸터앉으니 골목 너머로 맑은 탬버린 소리가 잔잔히 울려 지친 숨이 편안해진다. 등불이 다시 환해졌다.",
     "lantern": 1,
     "hp": 1,
     "label": "탬버린 골목 아래 수선집 그늘 쉼터에서 한숨 (등불 +1 · 체력 +1)"
    },
    "need": {}
   },
   {
    "id": "b5",
    "after": 6,
    "name": "하프 울림의 다리 아래 하프 줄 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 1180,
    "y": 830,
    "needText": "동료 하르프와 함께",
    "intro": "하르프가 날개로 일곱 줄 하프를 살랑 울리며 다리 아래 작은 상자를 가리킨다. \"여기 봐요! 내가 아끼는 하프 줄 조각과 옛 쪽지를 담아 둔 상자예요. 내가 줄을 가볍게 풀어 줄 테니, 같이 살펴봐요!\"",
    "target": 4,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 하프 향이 밴 쪽지를 꺼냈다. 「오케스트라 원형 극장의 기침은 정확히 '쉬어' 박자에서만 터진다. 기침 박자에 맞춰 손뼉을 치면 커튼 뒤에서 아기 쉼표가 당당히 걸어 나온다」고 적혀 있다!",
     "clue": "harp_bridge_note",
     "clueLabel": "하프 울림의 다리 아래 하프 줄 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 하프 줄이 팽팽 튀어 오르며 하르프와 함께 줄 감김 수염이 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 6,
     "why": "동료 하르프와 함께해야 열려요 (39-06에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b6",
    "after": 8,
    "name": "지휘자의 발코니 옆 그림자 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 1200,
    "y": 300,
    "needText": "그림자 지휘봉 또는 등불 1",
    "intro": "지휘자의 발코니 옆, 말린 지휘봉과 그림자 막이 쌓인 작은 창고가 숨어 있다. 그림자 지휘봉을 비추면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "그림자 지휘봉",
    "bonusIf": {
     "item": "adv_39_08_shadow_baton",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 자장가 향이 밴 쪽지를 찾았다. 「잔잔한 자장가 방의 오르골 톱니가 딱 한 칸 남아 있다. 그 톱니를 감으면 40번째 세계 꿈속 세계를 깨울 마지막 아침 멜로디가 완성된다」고 적혀 있다!",
     "clue": "balcony_note",
     "clueLabel": "지휘자의 발코니 옆 그림자 보관 창고의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "그림자 막이 와르르 쏟아져 머리를 톡 부딪혔다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_39_08_shadow_baton"
      },
      {
       "lantern": 1
      }
     ],
     "why": "그림자 지휘봉 또는 등불 1이 필요해요"
    }
   }
  ],
  "mapshop": null,
  "titleRules": [
   {
    "key": "guide",
    "label": "음악 왕국 지도꾼",
    "check": {
     "branchSuccess": 4
    },
    "line": "피아노 건반 계단 아래 건반 조각 보관 상자부터 지휘자의 발코니 옆 그림자 보관 창고까지, 음악 왕국 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "friend",
    "label": "음악 왕국 친구들의 단짝",
    "check": {
     "trust": 4,
     "branchSuccess": 2
    },
    "line": "멜로디 정문부터 대음악당 황금 무대까지, 음악 왕국 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "silly",
    "label": "박자 도둑 폭소 대장",
    "check": {
     "quirkyEndings": 3
    },
    "line": "모래시계 박자 흉내부터 키와 건반 뜀뛰기 쇼·구두 방울 굴리기 추적까지, 온 음악 왕국을 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "마흔 화음의 지휘봉을 받은 음악 친구",
    "check": {},
    "line": "대음악당 황금 무대에서 아기 쉼표와 마흔 화음을 완성해 대륙 열쇠 32 마흔 화음의 지휘봉을 받고, 제8성좌 〈거울의 별〉 네 번째 별을 밝혀낸 음악 왕국의 친구."
   }
  ],
  "rules": {
   "start": {
    "lantern": 3,
    "hp": 3,
    "trust": 0,
    "lanternMax": 5,
    "hpMax": 5,
    "wounds": 2,
    "companionBonusMax": 2
   },
   "b5Targets": {
    "1": 3,
    "2": 4,
    "3": 4,
    "4": 4,
    "5": 4,
    "6": 4,
    "7": 5,
    "8": 4,
    "9": 3,
    "10": 4
   },
   "duelCount": {
    "5": 3,
    "10": 3
   },
   "bossGates": [
    5,
    10
   ],
   "saveKey": "angae_theme39_v1",
   "mapshopKey": null,
   "rareClues": [
    "piano_stairs_note",
    "violin_plaza_note",
    "fountain_note",
    "harp_bridge_note",
    "balcony_note"
   ],
   "restGate": 9,
   "giftGates": {
    "6": {
     "lantern": 1
    }
   },
   "memoLabel": "탐험 메모"
  }
 },
 "images": {
  "base": "themes/39/img/",
  "have": [
   "climax_39_10.webp",
   "cover.webp",
   "isle_conductors_balcony.webp",
   "isle_golden_stage.webp",
   "isle_harp_bridge.webp",
   "isle_lullaby_room.webp",
   "isle_melody_gate.webp",
   "isle_orchestra_amphitheater.webp",
   "isle_piano_key_stairs.webp",
   "isle_rhythm_fountain.webp",
   "isle_tambourine_alley.webp",
   "isle_violin_plaza.webp",
   "keeper_39_01.webp",
   "keeper_39_02.webp",
   "keeper_39_03.webp",
   "keeper_39_04.webp",
   "keeper_39_05.webp",
   "keeper_39_06.webp",
   "keeper_39_07.webp",
   "keeper_39_08.webp",
   "keeper_39_09.webp",
   "keeper_39_10.webp",
   "souv_39_01.webp",
   "souv_39_02.webp",
   "souv_39_03.webp",
   "souv_39_04.webp",
   "souv_39_05.webp",
   "souv_39_06.webp",
   "souv_39_07.webp",
   "souv_39_08.webp",
   "souv_39_09.webp",
   "souv_39_10.webp"
  ],
  "slots": {
   "cover": "cover.webp",
   "keeper": [
    "keeper_39_01.webp",
    "keeper_39_02.webp",
    "keeper_39_03.webp",
    "keeper_39_04.webp",
    "keeper_39_05.webp",
    "keeper_39_06.webp",
    "keeper_39_07.webp",
    "keeper_39_08.webp",
    "keeper_39_09.webp",
    "keeper_39_10.webp"
   ],
   "item": [
    "souv_39_01.webp",
    "souv_39_02.webp",
    "souv_39_03.webp",
    "souv_39_04.webp",
    "souv_39_05.webp",
    "souv_39_06.webp",
    "souv_39_07.webp",
    "souv_39_08.webp",
    "souv_39_09.webp",
    "souv_39_10.webp"
   ],
   "marker": [
    "isle_melody_gate.webp",
    "isle_piano_key_stairs.webp",
    "isle_violin_plaza.webp",
    "isle_rhythm_fountain.webp",
    "isle_tambourine_alley.webp",
    "isle_harp_bridge.webp",
    "isle_orchestra_amphitheater.webp",
    "isle_conductors_balcony.webp",
    "isle_lullaby_room.webp",
    "isle_golden_stage.webp"
   ],
   "climax": "climax_39_10.webp",
   "mapshopBg": null,
   "npc": [],
   "pieces": []
  }
 }
};
