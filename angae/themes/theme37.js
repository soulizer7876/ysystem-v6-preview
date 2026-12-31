/* 별빛 항해록 테마팩 · slot 37 · 정본 37 crystal_cave 「크리스털 동굴」 《거울 속의 열한 번째 나》 (제8성좌 〈거울의 별〉 2/5장) — 원문 무수정 · 규칙 층만 부가 */
/* schema angae.theme-pack/v1 · 빌드: work/beta_adventure_theme37_build/build_theme37.py · 검증: tools/validate_theme_pack.py */
(window.ANGAE_THEMES = window.ANGAE_THEMES || {})['37'] = {
 "schema": "angae.theme-pack/v1",
 "meta": {
  "schema": "angae.theme-pack/v1",
  "slot": "37",
  "themeNo": "37",
  "themeKey": "crystal_cave",
  "constellationId": "constellation_08_mirror",
  "constellationName": "제8성좌 〈거울의 별〉",
  "constellationOrder": 2,
  "chapterLabel": "제37장",
  "label": "크리스털 동굴",
  "chapterTitle": "거울 속의 열한 번째 나",
  "hook": "1장 거인 섬이 걸어 멈춘 발치 앞에 보랏빛 크리스털 동굴이 열렸다. 그런데 동굴 입구에 들어선 순간 소름이 돋는다—수정 거울은 분명 열 개인데, 거울 속에 비친 내 모습은 열한 명이다! 심지어 맨 끝 거울 속 아이만 나보다 반 박자 먼저 움직이며 혼자 다른 길을 가리키고 있다. 발소리는 하나인데 신발은 두 켤레가 놓여 있고, 인사도 하기 전에 터널 끝에서 \"잘 가—\" 하는 작별 인사가 먼저 들려온다! 나보다 반 박자 앞서 걷는 거울 속 열한 번째 아이는 대체 누구일까?",
  "hook51": "보랏빛 크리스털 동굴이 활짝 열렸다! 수정 거울에 비친 내가 나보다 반 박자 먼저 움직이고, 발소리는 하나인데 신발은 두 켤레, 인사도 전에 작별 인사가 먼저 들려온다—누굴까?",
  "worldKey": "arc8_key_voice_crystal",
  "worldKeyName": "첫 여행자의 육성 수정",
  "derivedWorldKey": null,
  "constellationOnClear": null,
  "prev": {
   "slot": "36",
   "themeNo": "30",
   "label": "거인 왕국",
   "chapterTitle": "산이 일어나는 아침"
  },
  "next": {
   "slot": "38",
   "themeNo": "27",
   "label": "정령의 세계",
   "chapterTitle": "파란색이 숨은 곳과 안개바람의 이름",
   "teaser": "발광 버섯이 하얗게 바랜 하얀 정령의 세계—무지개 안개 다리에선 파란 줄만 빠져 있다! 「제8성좌 〈거울의 별〉 세 번째 항로가 깨어나고 있어!」 3번 테마 27 정령의 세계 《파란색이 숨은 곳과 안개바람의 이름》의 문이 열린다!"
  },
  "source": "P8_37_crystal_cave_raw.md (349줄) · 37_crystal_cave.json (R02 rev2)",
  "saveKey": "angae_theme37_v1",
  "mapshopKey": null,
  "tone": {
   "accent": "#6f58a6",
   "glow": "#e9dcff"
  },
  "copy": {
   "coverTitleHtml": "거울 속의<br>열한 번째 나",
   "finalPlace": "정령의 세계",
   "titleWord": "크리스털 동굴 칭호",
   "badTitles": {
    "lantern": "꺼져 가는 수정 등불",
    "hp": "지친 크리스털 동굴 여행자"
   },
   "companionHint": "동료가 함께할수록 주사위 성공 가능성이 높아져요 (최대 2명). 37-10 히든 대결말은 동료 4명 이상 · 위험 거점 성공 2회 이상 · 마음 거울 숨은 성향이 조건이에요.",
   "revoyageLabel": "재탐험 (크리스털 동굴을 다시 걷기)",
   "voyageWord": "탐험"
  }
 },
 "gates": [
  {
   "no": 1,
   "id": "g01",
   "gateId": "crystal_cave/unit_01",
   "place": "수정 빛 입구",
   "title": "발소리는 하나인데 신발은 두 켤레",
   "genre": "조사·거울 · 입김 없는 틈 추적",
   "link": "arc8_key_giant_telescope 또는 adv_30_10_tilted_crown (1장 거인의 전망 망원경 / 기우뚱 왕관)",
   "keeper": {
    "name": "동굴박쥐 바이올",
    "short": "바이올",
    "img": "keeper_37_01.webp"
   },
   "souvenir": {
    "name": "쌍둥이 수정화",
    "id": "adv_37_01_twin_crystal_shoes",
    "img": "souv_37_01.webp"
   },
   "marker": "isle_crystal_light_entrance.webp",
   "map": [
    300,
    870
   ],
   "view": [
    12,
    56,
    1.9
   ],
   "narration": "보랏빛 수정 바닥이 은은하게 빛나는 '수정 빛 입구'. 천장에 거꾸로 매달린 동굴박쥐 바이올이 날개를 접고 속삭인다. \"어이쿠, 발소리는 하나인데 신발 두 켤레가 너를 기다리고 있어.\"",
   "keeperLine": {
    "speaker": "바이올",
    "note": "",
    "text": "\"거울 모서리에 입김이 서지 않는 틈이 있어. 그 틈을 은실 자로 재면 바닥에 그려진 빛 화살표가 보일 거야. 같이 찾아보자!\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "은실 자를 펴 거울 모서리와 틈의 길이를 한 뼘씩 조심히 잰다",
     "result": "틈의 길이가 정확히 '한 걸음'이다! 자 끝을 맞추자 바닥에 그려진 빛 화살표가 환하게 켜진다!",
     "marker": "(+1, 단서: d37_g1_silk_measure)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "바이올에게 두 켤레 신발 중 하나가 누구의 것인지 묻는다",
     "result": "바이올의 날개가 살랑 흔들린다. \"내가 지켜보니 맨 끝 거울 속 아이가 신는 신발이야. 늘 너보다 반 박자 먼저 움직이더라.\"",
     "marker": "(+1, 단서: d37_g1_bat_whisper)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "반짝이는 수정 신발 한 켤레를 신고 바닥 화살표를 따라 힘차게 내디딘다",
     "result": "발밑에서 맑은 종소리가 울리며 양발이 깃털처럼 가벼워져 바이올이 박수를 친다!",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "거울에 입김을 살짝 불어 서리지 않는 모서리의 모양을 확인한다",
     "result": "오직 한 모서리만 맑게 남았고, 그 자리에 그려진 화살촉 문양이 반짝하며 길을 가리킨다!",
     "marker": "(+1, 단서: d37_g1_breath_corner)"
    }
   ],
   "memory": {
    "cond": "거인의 전망 망원경 또는 기우뚱 왕관",
    "text": "1장에서 받은 거인의 전망 망원경과 기우뚱 왕관으로 수정 화살표 끝을 비춘다! 망원경 렌즈에 보랏빛 빛이 모이자 화살표 끝에서 '내일 날짜'가 적힌 신비한 그림 한 장이 떠오른다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_giant_telescope"
       }
      },
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_30_10_tilted_crown"
       }
      }
     ],
     "why": "거인의 전망 망원경 또는 기우뚱 왕관 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 입구의 수정 거울들이 \"채르릉!\" 흔들리며 빛을 꺼 버렸다! 바이올이 거울 기둥의 수정 반사각 조절판을 가리키며 외친다. \"반사각을 다시 맞춰야 빛 화살표가 켜져! 조절판의 빛과 거울·과학 상식 인증 한 문제만 얼른 풀어 줘!\"",
    "success": "반짝—! 거울들이 빛을 되찾으며 빛 화살표가 바닥을 따라 동굴 안쪽으로 길게 뻗어 나갔다! (주사위 +2)",
    "fail": "거울들이 제각각 빛을 튕겨 바닥에 무지개 얼룩이 생겼고, 바이올이 거꾸로 매달려 빙글 돌며 \"거울이 장난꾸러기 같네!\" 하고 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "화살표 끝에 놓인 작은 수정 카드—오늘 날짜가 아니라 내일의 날짜가 적혀 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·측정",
     "label": "은실 자로 빛 화살표의 한 걸음 길이를 다시 재며 정확히 따라간다 → 자 끝이 카드 앞에 닿자 내일 날짜가 반짝 빛난다!",
     "dice": false,
     "route": "r37_measure_step",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 가벼운 첫 수정 신발 질주!",
     "label": "수정 신발을 신고 빛 화살표를 따라 단숨에 달려가 본다!",
     "dice": true,
     "route": "",
     "success": "발끝마다 종소리가 터지며 카드 앞에 착지하자, 거울 속 아이가 따라와 손뼉을 마주쳤다!",
     "fail": "한 짝만 신어서인지 데구르르 미끄러졌고, 바이올이 날개로 받아 주며 깔깔 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·대칭",
     "label": "두 켤레 신발을 양쪽 거울 앞에 나란히 놓고 빛 화살표를 비춰 본다 → 화살표가 두 갈래(지금과 내일)로 나뉘어 이어진다!",
     "dice": false,
     "route": "r37_twin_shoes_glow",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "바이올이 쌍둥이 수정화를 내려다보며 고개를 갸웃하며 묻는다. \"나와 똑같이 생긴 친구를 만나면 어떤 마음이 들까?\"",
    "question": "나와 똑같이 생긴 친구를 만나면 어떤 마음이 들까?",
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
     "hidden": "바이올의 날개가 포근히 너를 감쌌어. 낯선 거울 속 친구를 반갑게 맞이한 덕분에 수정들이 별가루를 흩뿌렸어.",
     "special": "‘두 켤레 신발을 신고 끝까지 달려 나갔지!’ 바이올이 거꾸로 매달려 힘차게 날개를 폈어. 동굴 입구의 첫 발견자는 네 자리야.",
     "normal": "‘빛의 길이를 재는 눈이 예리하네.’ 바이올이 고개를 갸웃하며 수정화를 닦아 주었어."
    }
   },
   "endings": [
    {
     "id": "v37_g01_normal",
     "tier": "normal",
     "label": "일반",
     "title": "두 켤레의 수정 신발",
     "summary": "은실 자로 입김이 서지 않는 거울 틈을 재어 빛 화살표를 찾고, 쌍둥이 수정화를 받아 보랏빛 수정 터널로 출발한다.",
     "bookLine": "수정 빛 입구에서 입김이 서지 않는 거울 틈을 재어 빛 화살표를 찾아냈다.",
     "grantFlag": "v37_no_breath_gap",
     "grantFlags": [
      "v37_no_breath_gap"
     ]
    },
    {
     "id": "v37_g01_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "내일 날짜의 그림",
     "summary": "빛 화살표 끝에서 내일 날짜가 적힌 신비한 수정 카드를 발견한다!",
     "bookLine": "빛 화살표 끝에서 내일의 날짜가 적힌 신비한 그림을 손에 넣었다.",
     "grantFlag": "v37_tomorrow_date_sketch",
     "grantFlags": [
      "v37_no_breath_gap",
      "v37_tomorrow_date_sketch"
     ]
    },
    {
     "id": "v37_g01_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "손목에 감긴 빛 화살표",
     "summary": "미끄러진 탄력으로 빛 화살표가 손목에 팔찌처럼 감겨 바이올과 한참 웃으며 길을 밝혔다!",
     "bookLine": "미끄러진 탄력으로 빛 화살표 팔찌를 얻어 거울 길을 밝혔다.",
     "grantFlag": "v37_wrist_arrow_glow",
     "grantFlags": [
      "v37_no_breath_gap",
      "v37_wrist_arrow_glow"
     ]
    },
    {
     "id": "v37_g01_special",
     "tier": "special",
     "label": "특별",
     "title": "동굴 입구의 첫 발견자",
     "summary": "거인의 망원경으로 내일 날짜 그림을 비춰 내어, 바이올에게 '동굴 입구의 첫 발견자' 칭호를 받는다!",
     "bookLine": "쌍둥이 수정화로 내일의 길을 밟아 크리스털 동굴의 첫 발견자가 되었다.",
     "grantFlag": "v37_entrance_first_finder",
     "grantFlags": [
      "v37_no_breath_gap",
      "v37_tomorrow_date_sketch",
      "v37_entrance_first_finder"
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
    "A": "틈의 길이가 정확히 '한 걸음'이다! 자 끝을 맞추자 바닥에 그려진 빛 화살표가 환하게 켜진다!",
    "B": "바이올의 날개가 살랑 흔들린다. \"내가 지켜보니 맨 끝 거울 속 아이가 신는 신발이야. 늘 너보다 반 박자 먼저 움직이더라.\"",
    "C": "발밑에서 맑은 종소리가 울리며 양발이 깃털처럼 가벼워져 바이올이 박수를 친다!",
    "D": "오직 한 모서리만 맑게 남았고, 그 자리에 그려진 화살촉 문양이 반짝하며 길을 가리킨다!",
    "M": "1장에서 받은 거인의 전망 망원경과 기우뚱 왕관으로 수정 화살표 끝을 비춘다! 망원경 렌즈에 보랏빛 빛이 모이자 화살표 끝에서 '내일 날짜'가 적힌 신비한 그림 한 장이 떠오른다! (특별 엔딩 직결)",
    "F": "거울들이 제각각 빛을 튕겨 바닥에 무지개 얼룩이 생겼고, 바이올이 거꾸로 매달려 빙글 돌며 \"거울이 장난꾸러기 같네!\" 하고 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 2,
   "id": "g02",
   "gateId": "crystal_cave/unit_02",
   "place": "보랏빛 수정 터널",
   "title": "인사도 하기 전에 들린 작별 인사",
   "genre": "교감·소통 · 안개 붓 답장",
   "link": "adv_37_01_twin_crystal_shoes (37-01 쌍둥이 수정화)",
   "keeper": {
    "name": "자수정뱀 비올라",
    "short": "비올라",
    "img": "keeper_37_02.webp"
   },
   "souvenir": {
    "name": "보랏빛 소리통",
    "id": "adv_37_02_violet_sound_tube",
    "img": "souv_37_02.webp"
   },
   "marker": "isle_violet_crystal_tunnel.webp",
   "map": [
    110,
    560
   ],
   "view": [
    0,
    48,
    1.9
   ],
   "narration": "'보랏빛 수정 터널'에 들어서자 아무 말도 안 했는데 터널 끝에서 \"잘 가—\" 하는 소리가 먼저 울렸다! 자수정뱀 비올라가 몸을 풀며 고개를 기울인다.",
   "keeperLine": {
    "speaker": "비올라",
    "note": "",
    "text": "\"내가 인사를 하기도 전에 저쪽 거울 친구가 먼저 보내는 인사야. 안개 붓으로 거울에 인사를 써 보면 답장이 올 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "터널 벽면의 보랏빛 수정이 울리는 소리의 순서를 손끝으로 짚어 본다",
     "result": "'잘, 가' 두 박자 뒤에 작은 웃음소리가 숨어 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "비올라에게 거울 친구가 언제부터 먼저 인사했는지 묻는다",
     "result": "비올라가 답한다. \"어제부터야. 누군가 거울 앞에 서면 먼저 손을 흔들고, 헤어질 땐 꼭 두 번 인사해.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "수정 벽에 안개 붓을 크게 휘둘러 \"안녕!\" 하고 써 내려간다",
     "result": "보랏빛 글씨가 번지더니 반대편에서 삐뚤빼뚤한 웃는 얼굴이 나타난다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "보랏빛 수정 조각에 귀를 대고 벽 너머의 울림을 들어 본다",
     "result": "'잘 가' 뒤에 아주 작은 '또 만나' 소리가 겹쳐 들린다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-01 기념품 「쌍둥이 수정화」",
    "text": "37-01의 쌍둥이 수정화 한 켤레를 꺼내 거울 벽 양쪽에 나란히 신겨 본다! 두 켤레가 동시에 반짝 빛나며 벽 너머 상대의 발소리를 울렸고, 삐뚤빼뚤한 웃는 얼굴이 더 크게 웃어 보인다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_01_twin_crystal_shoes"
       }
      }
     ],
     "why": "37-01 기념품 「쌍둥이 수정화」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 터널 벽이 \"우웅—\" 울리며 안개가 짙게 끼어 거울이 가려졌다! 비올라가 터널 기둥의 수정 음향 환기판을 가리키며 외친다. \"환기판을 열어야 안개가 걷히고 답장이 보여! 환기판의 소리와 기체·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "안개가 스르르 걷히며 벽 너머에서 맑은 웃음소리와 함께 삐뚤빼뚤한 웃는 얼굴이 환하게 빛났다! (주사위 +2)",
    "fail": "안개 붓이 미끄러져 거울에 큰 얼룩이 생겼는데, 반대편 친구가 그 얼룩을 따라 코웃음을 그려 주어 둘 다 웃음을 터뜨렸다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "거울 너머 웃는 얼굴 옆에서 아주 작은 손이 유리 너머로 다가오고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·답장",
     "label": "안개 붓으로 거울에 큰 웃는 얼굴을 그려 답장을 보낸다 → 거울 친구가 두 손으로 하트를 그리며 \"잘 가— 또 봐!\" 외친다!",
     "dice": false,
     "route": "r37_draw_smile",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "보랏빛 수정 벽을 따라 미끄러져 거울 친구 앞에 닿아 본다!",
     "dice": true,
     "route": "",
     "success": "보랏빛 벽을 타고 사뿐 착지해 손바닥을 대자 친구가 똑같이 손바닥을 맞댔다!",
     "fail": "벽면이 데굴 돌아 어지러워졌고, 비올라가 몸을 감아 받아 주며 \"천천히 가도 돼!\" 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·합주",
     "label": "비올라와 함께 수정 소리통을 두드려 \"안녕\" 박자를 주고받는다 → 세 사람의 인사가 터널에 맑게 울린다!",
     "dice": false,
     "route": "r37_triad_greet",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "비올라가 보랏빛 소리통을 꼬리로 감아 올리며 묻는다. \"나를 먼저 알아봐 주는 누군가에게 어떤 말을 먼저 전하고 싶어?\"",
    "question": "나를 먼저 알아봐 주는 누군가에게 어떤 말을 먼저 전하고 싶어?",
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
     "hidden": "비올라의 비늘이 보랏빛으로 물들었어. ‘먼저 내민 인사를 소중히 받아 줬어. 수정 터널이 네 목소리가 예쁘게 메아리쳤어.’",
     "special": "비올라가 몸을 ‘휙’ 세우며 꼬리를 흔들었어! ‘낯선 거울 속 친구에게 먼저 말을 걸었으니, 보랏빛 터널의 친구 자리를 줄게!’",
     "normal": "비올라가 꼬리 끝으로 ‘톡’ 너를 건드렸어. ‘귀 기울여 듣는 법을 아는구나. 우리 터널의 노래도 한번 들어 보겠어?’"
    }
   },
   "endings": [
    {
     "id": "v37_g02_normal",
     "tier": "normal",
     "label": "일반",
     "title": "먼저 들린 작별 인사",
     "summary": "터널 끝에서 먼저 울린 작별 인사의 뜻을 알아내고, 보랏빛 소리통을 받아 공중 수정 정원으로 향한다.",
     "bookLine": "보랏빛 수정 터널에서 먼저 들려온 작별 인사의 주인을 찾아냈다.",
     "grantFlag": "v37_mirror_friend_greet",
     "grantFlags": [
      "v37_mirror_friend_greet"
     ]
    },
    {
     "id": "v37_g02_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "거울 너머 웃는 얼굴",
     "summary": "안개 붓으로 쓴 인사에 거울 너머 웃는 얼굴이 답장을 보내며 두 손이 마주 닿는다!",
     "bookLine": "거울 벽에 인사를 써서 너머의 웃는 얼굴과 첫 대화를 나눴다.",
     "grantFlag": "v37_smiling_face_beyond",
     "grantFlags": [
      "v37_mirror_friend_greet",
      "v37_smiling_face_beyond"
     ]
    },
    {
     "id": "v37_g02_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "얼음에 새긴 내 이름",
     "summary": "안개 붓이 미끄러져 얼음 벽에 새긴 이름을 거울 친구가 똑같이 따라 쓰며 한층 가까워졌다!",
     "bookLine": "얼음 벽에 새긴 이름 덕분에 거울 친구와 한층 가까워졌다.",
     "grantFlag": "v37_name_on_ice",
     "grantFlags": [
      "v37_mirror_friend_greet",
      "v37_name_on_ice"
     ]
    },
    {
     "id": "v37_g02_special",
     "tier": "special",
     "label": "특별",
     "title": "보랏빛 터널의 친구",
     "summary": "쌍둥이 수정화로 발소리를 울리고 손바닥을 맞대어, 비올라에게 '보랏빛 터널의 친구' 자리를 얻는다!",
     "bookLine": "보랏빛 수정 터널에서 거울 친구와 비올라, 셋이 친구가 되었다.",
     "grantFlag": "v37_violet_tunnel_friend",
     "grantFlags": [
      "v37_mirror_friend_greet",
      "v37_smiling_face_beyond",
      "v37_violet_tunnel_friend"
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
    "A": "'잘, 가' 두 박자 뒤에 작은 웃음소리가 숨어 있다!",
    "B": "비올라가 답한다. \"어제부터야. 누군가 거울 앞에 서면 먼저 손을 흔들고, 헤어질 땐 꼭 두 번 인사해.\"",
    "C": "보랏빛 글씨가 번지더니 반대편에서 삐뚤빼뚤한 웃는 얼굴이 나타난다!",
    "D": "'잘 가' 뒤에 아주 작은 '또 만나' 소리가 겹쳐 들린다!",
    "M": "37-01의 쌍둥이 수정화 한 켤레를 꺼내 거울 벽 양쪽에 나란히 신겨 본다! 두 켤레가 동시에 반짝 빛나며 벽 너머 상대의 발소리를 울렸고, 삐뚤빼뚤한 웃는 얼굴이 더 크게 웃어 보인다! (특별 엔딩 직결)",
    "F": "안개 붓이 미끄러져 거울에 큰 얼룩이 생겼는데, 반대편 친구가 그 얼룩을 따라 코웃음을 그려 주어 둘 다 웃음을 터뜨렸다!"
   },
   "flagRaw": ""
  },
  {
   "no": 3,
   "id": "g03",
   "gateId": "crystal_cave/unit_03",
   "place": "공중 수정 정원",
   "title": "빈자리를 보고 웃는 꽃과 내일의 메모",
   "genre": "관찰·감성 · 이슬 자국 추적",
   "link": "adv_37_02_violet_sound_tube (37-02 보랏빛 소리통)",
   "keeper": {
    "name": "부유보석나비 이리디",
    "short": "이리디",
    "img": "keeper_37_03.webp"
   },
   "souvenir": {
    "name": "공중 수정 화분",
    "id": "adv_37_03_floating_crystal_planter",
    "img": "souv_37_03.webp"
   },
   "marker": "isle_sky_crystal_garden.webp",
   "map": [
    340,
    390
   ],
   "view": [
    6,
    38,
    1.9
   ],
   "narration": "허공에 핀 꽃들이 빈자리 하나를 바라보며 살랑살랑 웃고 있는 '공중 수정 정원'. 부유보석나비 이리디가 꽃가루를 털며 날아온다.",
   "keeperLine": {
    "speaker": "이리디",
    "note": "",
    "text": "\"꽃들이 빈자리를 비워 둔 채 웃고 있어. 내일의 네가 잠깐 들렀다 남긴 이슬 자국을 따라가면 따뜻한 메모가 있을 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "허공에 떠 있는 꽃송이들의 방향을 따라가며 이슬이 맺힌 자리를 찾는다",
     "result": "이슬을 따라가니 작은 수정 판 위에 따뜻한 발자국과 메모가 보인다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "이리디에게 이 꽃들을 누가 심었는지 묻는다",
     "result": "이리디가 답한다. \"아무도 심지 않았어. 누군가 내일의 바람을 닮은 숨을 불어 주면 꽃이 피는 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "허공으로 뛰어올라 꽃잎 위에 손끝을 대고 향기를 맡아 본다",
     "result": "꽃향기가 닿자 빈자리에 희미한 미래의 내 모습이 아른 비친다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "꽃잎에 맺힌 이슬을 손바닥에 받아 수정 판에 비춰 본다",
     "result": "『조금만 더 가면 진짜 편지가 있어!』 작은 글씨가 떠오른다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-02 기념품 「보랏빛 소리통」",
    "text": "37-02의 보랏빛 소리통을 빈 꽃자리에 대어 안쪽 울림을 들어 본다! 소리통에서 \"조금만 더 가면 진짜 편지가 있어!\" 다정한 속삭임이 흘러나오며 꽃들이 환하게 흔들린다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_02_violet_sound_tube"
       }
      }
     ],
     "why": "37-02 기념품 「보랏빛 소리통」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 꽃들이 고개를 숙이며 꽃가루가 사방으로 흩날려 시야를 가렸다! 이리디가 정원 기둥의 공중 정원 바람 조절판을 가리키며 외친다. \"꽃가루 바람을 잠재워야 메모로 가는 길이 열려! 조절판의 식물·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "꽃들이 환하게 피어나며 꽃가루가 반짝이는 다리를 만들어 정원 안쪽으로 길을 열었다! (주사위 +2)",
    "fail": "꽃가루가 얼굴에 쏟아져 재채기가 터졌고, 이리디가 \"꽃들이 반갑다고 인사한 거야!\" 하며 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "빈자리 옆 꽃잎의 맑은 이슬 자국이 반짝이며 메모를 가리키고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·추적",
     "label": "이리디와 함께 꽃향기를 따라가며 이슬 자국을 하나씩 짚는다 → 마지막 자국 위에서 내일의 메모가 반짝인다!",
     "dice": false,
     "route": "r37_follow_scent",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "이리디의 등에 올라 공중 정원 위를 날아가 본다!",
     "dice": true,
     "route": "",
     "success": "꽃들 사이를 가뿐히 날아 메모 앞에 착지하자 꽃들이 꽃잎 박수를 쳤다!",
     "fail": "꽃가루 구름에 폭 빠져 하늘하늘 떨어졌고, 이리디가 날개로 부채질해 꽃잎 위에 내려놓았다!"
    },
    {
     "idx": 2,
     "mark": "안전·나눔",
     "label": "이리디와 꽃들 사이에 서서 꽃잎에 이슬을 한 방울씩 나눠 준다 → 꽃들이 방긋 웃으며 빈자리 모양 길을 활짝 펼쳐 준다!",
     "dice": false,
     "route": "r37_share_dew",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "이리디가 공중 수정 화분을 꽃잎 위에 띄우며 묻는다. \"누군가 비워 둔 자리를 보았을 때, 너는 무엇을 느낄 것 같아?\"",
    "question": "누군가 비워 둔 자리를 보았을 때, 너는 무엇을 느낄 것 같아?",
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
     "hidden": "이리디의 날개가 꽃향기처럼 부드럽게 흔들렸어. ‘비어 있는 자리도 따뜻하게 품어 줬어. 꽃들이 이슬 목걸이를 만들어 걸었어.’",
     "special": "‘허공 꽃밭까지 끝까지 따라왔지!’ 이리디가 ‘훨훨’ 높이 날아올라 꽃잎을 흩뿌렸어. 공중 정원의 청취자 자리가 네 몫이야.",
     "normal": "이리디가 꽃잎 위에 살며시 내려앉았어. 꽃향기를 가만히 음미하는 네 마음에 정원이 한층 활짝 피었지."
    }
   },
   "endings": [
    {
     "id": "v37_g03_normal",
     "tier": "normal",
     "label": "일반",
     "title": "빈자리를 보고 웃는 꽃",
     "summary": "꽃향기를 따라 빈자리의 비밀을 살피고, 공중 수정 화분을 받아 거울 보석 호수로 향한다.",
     "bookLine": "공중 수정 정원에서 빈자리를 보고 웃는 꽃들의 비밀을 들여다보았다.",
     "grantFlag": "v37_skygarden_dew",
     "grantFlags": [
      "v37_skygarden_dew"
     ]
    },
    {
     "id": "v37_g03_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "내일의 내가 남긴 메모",
     "summary": "이슬 자국 끝에서 내일의 내가 남긴 다정한 메모를 발견한다!",
     "bookLine": "이슬 자국을 따라가 내일의 내가 남긴 다정한 메모를 발견했다.",
     "grantFlag": "v37_tomorrow_note",
     "grantFlags": [
      "v37_skygarden_dew",
      "v37_tomorrow_note"
     ]
    },
    {
     "id": "v37_g03_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "수정 나비 꽃가루 비행",
     "summary": "꽃가루 구름 속을 하늘하늘 날며 수정 나비들과 한바탕 웃으며 놀았다!",
     "bookLine": "꽃가루 구름 속을 날며 수정 나비들과 하늘하늘 놀았다.",
     "grantFlag": "v37_crystal_butterfly_flight",
     "grantFlags": [
      "v37_skygarden_dew",
      "v37_crystal_butterfly_flight"
     ]
    },
    {
     "id": "v37_g03_special",
     "tier": "special",
     "label": "특별",
     "title": "공중 정원의 청취자",
     "summary": "보랏빛 소리통으로 빈 꽃자리의 속삭임을 들어, '공중 정원의 청취자' 칭호를 얻는다!",
     "bookLine": "공중 수정 정원의 꽃향기와 이슬을 읽어 미래의 메모를 들었다.",
     "grantFlag": "v37_skygarden_listener",
     "grantFlags": [
      "v37_skygarden_dew",
      "v37_tomorrow_note",
      "v37_skygarden_listener"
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
    "A": "이슬을 따라가니 작은 수정 판 위에 따뜻한 발자국과 메모가 보인다!",
    "B": "이리디가 답한다. \"아무도 심지 않았어. 누군가 내일의 바람을 닮은 숨을 불어 주면 꽃이 피는 거야.\"",
    "C": "꽃향기가 닿자 빈자리에 희미한 미래의 내 모습이 아른 비친다!",
    "D": "『조금만 더 가면 진짜 편지가 있어!』 작은 글씨가 떠오른다!",
    "M": "37-02의 보랏빛 소리통을 빈 꽃자리에 대어 안쪽 울림을 들어 본다! 소리통에서 \"조금만 더 가면 진짜 편지가 있어!\" 다정한 속삭임이 흘러나오며 꽃들이 환하게 흔들린다! (특별 엔딩 직결)",
    "F": "꽃가루가 얼굴에 쏟아져 재채기가 터졌고, 이리디가 \"꽃들이 반갑다고 인사한 거야!\" 하며 깔깔 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 4,
   "id": "g04",
   "gateId": "crystal_cave/unit_04",
   "place": "거울 보석 호수",
   "title": "아래에서 낚싯줄을 당기는 물속 친구",
   "genre": "유머·반전 · 위아래 뒤집힌 호수",
   "link": "adv_37_03_floating_crystal_planter (37-03 공중 수정 화분)",
   "keeper": {
    "name": "거울물고기 미러",
    "short": "미러",
    "img": "keeper_37_04.webp"
   },
   "souvenir": {
    "name": "뒤집힌 낚싯대",
    "id": "adv_37_04_upside_fishing_rod",
    "img": "souv_37_04.webp"
   },
   "marker": "isle_mirror_jewel_lake.webp",
   "map": [
    590,
    780
   ],
   "view": [
    36,
    58,
    1.9
   ],
   "narration": "물 위아래가 정확히 뒤집힌 '거울 보석 호수'. 낚싯대를 드리우자 물속 친구가 낚싯줄을 아래가 아니라 위에서 스르륵 잡아당기고 있다! 거울물고기 미러가 지느러미를 흔든다.",
   "keeperLine": {
    "speaker": "미러",
    "note": "",
    "text": "\"물속의 내가 내 낚싯줄을 잡아당겨요! 거울 호수의 축을 돌려 위아래를 뒤집으면 낚싯바늘에 걸린 빛 열쇠를 건질 수 있을지 몰라요.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "수면에 비친 하늘과 물속 하늘을 번갈아 보며 어느 쪽이 진짜 위인지 살핀다",
     "result": "물속 별자리가 거꾸로 떠 있다! 위아래가 뒤집힌 호수다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "미러에게 낚싯줄을 왜 잡아당기는지 묻는다",
     "result": "미러가 볼을 부풀린다. \"네가 건져야 할 열쇠가 아래에 있는데 낚싯바늘이 위로 떠 있으니까 내가 당겨 주는 거야!\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "낚싯대를 꼭 쥐고 호수 속으로 뛰어들어 물속 친구를 마주 본다",
     "result": "물속에서 진짜 내가 거꾸로 서서 손을 흔들고 있다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "수정 나침반의 축을 천천히 돌려 호수의 위아래를 뒤집어 본다",
     "result": "세상이 데굴 뒤집히며 낚싯바늘이 빛 열쇠 코앞에 정확히 닿는다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-03 기념품 「공중 수정 화분」",
    "text": "37-03의 공중 수정 화분을 호수에 살며시 띄워 물속 친구에게 인사한다! 잔잔한 물결 속에 1부 유리 바다 정령 은결의 노래가 떠오르며 물속의 나와 화해의 악수를 나눈다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_03_floating_crystal_planter"
       }
      }
     ],
     "why": "37-03 기념품 「공중 수정 화분」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 호수 한가운데서 거꾸로 소용돌이가 솟구치며 물결이 사납게 흔들렸다! 미러가 호숫가 기둥의 거울 호수 수평 축 판을 가리키며 외친다. \"수평 축을 고정해야 소용돌이가 멈추고 빛 열쇠가 떠올라! 축 판의 빛과 물·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "소용돌이가 스르르 잦아들며 거꾸로 된 물결 사이로 반짝이는 빛 열쇠가 떠올랐다! (주사위 +2)",
    "fail": "소용돌이가 뒤집혀 물벼락이 쏟아졌고, 미러가 빙글빙글 돌며 웃자 물방울들이 하늘에 무지개를 그렸다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "물속 깊은 곳 빛 열쇠 옆에서 물속의 내가 '같이 건지자' 하듯 두 손을 내밀고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·협동",
     "label": "수정 나침반을 돌려 호수를 뒤집고 물속 친구와 나란히 헤엄쳐 동시에 빛 열쇠를 잡는다!",
     "dice": false,
     "route": "r37_flip_swim",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "뒤집힌 낚싯대를 휘둘러 빛 열쇠를 낚아 올려 본다!",
     "dice": true,
     "route": "",
     "success": "낚싯바늘이 빛 열쇠에 정확히 걸리며 물보라가 무지개처럼 터졌다!",
     "fail": "낚싯줄이 엉켜 물속 친구와 함께 빙글빙글 돌았고, 미러가 \"절반은 내 거!\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·악수",
     "label": "물속 친구와 '거울 악수'를 나누며 손바닥을 맞댄다 → 물속의 내가 환하게 웃으며 빛 열쇠를 쥐여 준다!",
     "dice": false,
     "route": "r37_mirror_handshake",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "미러가 뒤집힌 낚싯대를 물 위로 들어 올리며 묻는다. \"내 또 다른 내가 물 밑에서 기다리고 있다면 어떤 말을 해 줄래?\"",
    "question": "내 또 다른 내가 물 밑에서 기다리고 있다면 어떤 말을 해 줄래?",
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
     "hidden": "‘물 밑의 나에게도 다정한 말을 해 줬어!’ 미러가 ‘뽀글’ 물방울을 내뿜으며 웃자 호수에 무지개 물결이 번졌어.",
     "special": "미러가 물 위로 ‘폴짝’ 뛰어올랐어! ‘뒤집힌 호수 속으로 망설임 없이 뛰어들었네!’ 호수의 거꾸로 낚시꾼 자리가 네 몫이 됐어.",
     "normal": "미러가 꼬리로 수면을 ‘톡톡’ 두드렸어. ‘물속의 나를 가만히 마주하는 눈이 참 좋아. 우리 호수에서 같이 놀아 보자?’"
    }
   },
   "endings": [
    {
     "id": "v37_g04_normal",
     "tier": "normal",
     "label": "일반",
     "title": "아래서 당기는 낚싯줄",
     "summary": "물속 친구가 낚싯줄을 당기던 비밀을 풀고, 뒤집힌 낚싯대를 받아 부유석 교차로로 향한다.",
     "bookLine": "거울 보석 호수에서 물속 친구가 낚싯줄을 당기던 비밀을 풀었다.",
     "grantFlag": "v37_mirror_light_key",
     "grantFlags": [
      "v37_mirror_light_key"
     ]
    },
    {
     "id": "v37_g04_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "거울 너머 빛 열쇠",
     "summary": "뒤집힌 호수 속에서 물속의 나와 함께 빛 열쇠를 건져 낸다!",
     "bookLine": "뒤집힌 호수 속에서 물속의 나와 함께 빛 열쇠를 건져 냈다.",
     "grantFlag": "v37_key_beyond_mirror",
     "grantFlags": [
      "v37_mirror_light_key",
      "v37_key_beyond_mirror"
     ]
    },
    {
     "id": "v37_g04_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "뒤집힌 천장 산책 쇼",
     "summary": "소용돌이에 휩쓸려 위아래가 뒤집힌 채 천장을 걸어 다니며 물속 친구와 한바탕 웃었다!",
     "bookLine": "뒤집힌 호수에서 천장 산책을 하며 물속 친구와 한바탕 웃었다.",
     "grantFlag": "v37_ceiling_walk_show",
     "grantFlags": [
      "v37_mirror_light_key",
      "v37_ceiling_walk_show"
     ]
    },
    {
     "id": "v37_g04_special",
     "tier": "special",
     "label": "특별",
     "title": "호수의 거꾸로 낚시꾼",
     "summary": "수정 화분으로 화해의 악수를 나누고 빛 열쇠를 낚아 올려, '호수의 거꾸로 낚시꾼' 칭호를 받는다!",
     "bookLine": "거울 보석 호수에서 뒤집힌 낚싯대로 빛 열쇠를 낚아 물속 친구와 친해졌다.",
     "grantFlag": "v37_upside_angler",
     "grantFlags": [
      "v37_mirror_light_key",
      "v37_key_beyond_mirror",
      "v37_upside_angler"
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
    "A": "물속 별자리가 거꾸로 떠 있다! 위아래가 뒤집힌 호수다!",
    "B": "미러가 볼을 부풀린다. \"네가 건져야 할 열쇠가 아래에 있는데 낚싯바늘이 위로 떠 있으니까 내가 당겨 주는 거야!\"",
    "C": "물속에서 진짜 내가 거꾸로 서서 손을 흔들고 있다!",
    "D": "세상이 데굴 뒤집히며 낚싯바늘이 빛 열쇠 코앞에 정확히 닿는다!",
    "M": "37-03의 공중 수정 화분을 호수에 살며시 띄워 물속 친구에게 인사한다! 잔잔한 물결 속에 1부 유리 바다 정령 은결의 노래가 떠오르며 물속의 나와 화해의 악수를 나눈다! (특별 엔딩 직결)",
    "F": "소용돌이가 뒤집혀 물벼락이 쏟아졌고, 미러가 빙글빙글 돌며 웃자 물방울들이 하늘에 무지개를 그렸다!"
   },
   "flagRaw": ""
  },
  {
   "no": 5,
   "id": "g05",
   "gateId": "crystal_cave/unit_05",
   "place": "부유석 교차로",
   "title": "혼자서는 뜨지 않는 부유석과 보이지 않는 짝꿍",
   "genre": "협동·균형 · 거울 짝꿍과 보폭 맞추기",
   "link": "adv_37_04_upside_fishing_rod (37-04 뒤집힌 낚싯대)",
   "keeper": {
    "name": "부유돌거북 플로트",
    "short": "플로트",
    "img": "keeper_37_05.webp"
   },
   "souvenir": {
    "name": "작은 부유석",
    "id": "adv_37_05_little_floating_stone",
    "img": "souv_37_05.webp"
   },
   "marker": "isle_floating_stone_crossroad.webp",
   "map": [
    880,
    850
   ],
   "view": [
    52,
    56,
    1.9
   ],
   "narration": "'부유석 교차로'의 돌판이 둥실 떠오르고 있다! 부유돌거북 플로트가 고개를 내밀며 말한다. \"둘이 밟아야 뜨는 돌판인데, 네가 오기도 전에 벌써 혼자 떠 버렸어.\"",
   "keeperLine": {
    "speaker": "플로트",
    "note": "",
    "text": "\"이상하지? 거울 속 열한 번째 네가 반대편에서 먼저 밟아 주고 있었나 봐. 둘이 함께 걸으면 저 끝까지 건널 수 있어.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "돌판에 비친 두 개의 그림자를 살펴 발자국 위치를 맞춰 본다",
     "result": "하나는 내 것, 다른 하나는 반대편에서 똑같은 타이밍에 무게를 실어 주고 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "플로트에게 이 교차로를 건넌 옛 여행자 이야기를 묻는다",
     "result": "플로트가 답한다. \"아주 오래전 별빛 기록관이 마지막으로 건넜어. 그 뒤로는 아무도 둘이 함께 밟지 못했지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "돌판 한가운데로 뛰어올라 두 발로 꾹꾹 눌러 본다",
     "result": "반만 떠올라 기우뚱할 때 반대편에서도 누군가 밟아 주자 돌판이 수평을 찾는다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "작은 부유석을 손바닥에 올려 반대편 거울에 비춰 무게 방향을 확인한다",
     "result": "거울 속 내가 발끝을 대고 있다는 게 도식처럼 드러난다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-04 기념품 「뒤집힌 낚싯대」",
    "text": "37-04의 뒤집힌 낚싯대로 돌판 아래 거울 속 손과 줄을 맞춰 잡는다! 거울 속 열한 번째 내가 줄을 잡아당겨 주며 혼자가 아닌 둘의 호흡으로 가장 빠른 길이 활짝 열린다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_04_upside_fishing_rod"
       }
      }
     ],
     "why": "37-04 기념품 「뒤집힌 낚싯대」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 돌판들이 \"우륵우륵!\" 흔들리며 한쪽으로 쏠렸다! 플로트가 교차로 기둥의 부유석 균형 조율판을 가리키며 외친다. \"반대편 짝과 박자가 어긋났어! 조율판의 무게중심·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "박자가 맞자 돌판들이 수평을 이뤘고, 반대편 거울 속 아이가 환하게 웃으며 손을 흔들었다! (주사위 +2)",
    "fail": "돌판이 기울어 플로트와 한쪽으로 데굴데굴 굴렀고, 등딱지 위에 올라앉아 깔깔 웃자 플로트도 따라 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "돌판 사이로 보이지 않는 짝꿍의 발끝이 비친다—거울 너머 열한 번째 내가 반대편에서 나란히 걷고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·박자",
     "label": "반대편 거울을 보며 짝꿍의 발이 내려앉는 박자에 맞춰 \"하나, 둘!\" 발을 내디딘다 → 돌판이 반듯하게 떠오른다!",
     "dice": false,
     "route": "r37_match_beat",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "플로트의 등에 올라타 반대편 짝꿍과 함께 건너 본다!",
     "dice": true,
     "route": "",
     "success": "플로트가 멋지게 미끄러지며 돌판을 건너 반대편 짝꿍과 손을 마주 잡았다!",
     "fail": "플로트가 물결에 튕겨 돌판 위에 털썩 앉았고, 짝꿍이 웃으며 균형을 잡아 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·신호",
     "label": "거울을 향해 손바닥을 내밀고 짝꿍과 신호를 주고받는다 → 보이지 않던 길이 환하게 드러나 나란히 걷는다!",
     "dice": false,
     "route": "r37_signal_palm",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "플로트가 작은 부유석을 등딱지에 올리며 묻는다. \"보이지 않는 짝꿍과 함께 걸어야 한다면, 무엇이 가장 중요할까?\"",
    "question": "보이지 않는 짝꿍과 함께 걸어야 한다면, 무엇이 가장 중요할까?",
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
     "hidden": "‘보이지 않는 짝의 걸음까지 헤아려 줬어.’ 플로트의 등딱지가 ‘따뜻’하게 빛났어. ‘돌판들이 발밑에 둥실둥실 길을 깔았어.’",
     "special": "플로트가 앞발을 ‘쿵’ 구르며 힘차게 외쳤어! ‘흔들리는 교차로를 끝까지 건넜어. 교차로의 찰떡 콤비라 불러 줄게!’",
     "normal": "‘보폭을 맞춰 걷는 법을 아는구나.’ 플로트가 목을 길게 빼고 ‘으응—’ 하고 울었어."
    }
   },
   "endings": [
    {
     "id": "v37_g05_normal",
     "tier": "normal",
     "label": "일반",
     "title": "혼자 떠오른 부유석",
     "summary": "돌판이 혼자 떠오른 이유를 알아내고, 작은 부유석을 받아 무지개 굴절 회랑으로 향한다.",
     "bookLine": "부유석 교차로에서 혼자 떠오른 돌판 너머의 짝꿍을 알아챘다.",
     "grantFlag": "v37_two_steps_together",
     "grantFlags": [
      "v37_two_steps_together"
     ]
    },
    {
     "id": "v37_g05_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "보이지 않는 짝꿍의 도움",
     "summary": "거울 속 열한 번째 나와 같은 박자로 발을 맞춰 보이지 않는 짝꿍의 도움으로 교차로를 건넌다!",
     "bookLine": "보이지 않는 짝꿍과 박자를 맞춰 부유석 교차로를 함께 건넜다.",
     "grantFlag": "v37_invisible_partner_help",
     "grantFlags": [
      "v37_two_steps_together",
      "v37_invisible_partner_help"
     ]
    },
    {
     "id": "v37_g05_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "플로트 등 위 균형 게임",
     "summary": "플로트 등딱지를 미끄럼틀 삼아 둘만의 균형 게임을 즐기며 한참 웃었다!",
     "bookLine": "부유돌거북 플로트의 등 위에서 균형 게임을 하며 교차로를 즐겼다.",
     "grantFlag": "v37_float_turtle_balance",
     "grantFlags": [
      "v37_two_steps_together",
      "v37_float_turtle_balance"
     ]
    },
    {
     "id": "v37_g05_special",
     "tier": "special",
     "label": "특별",
     "title": "교차로의 찰떡 콤비",
     "summary": "뒤집힌 낚싯대로 호흡을 맞춰 교차로를 건너, '교차로의 찰떡 콤비' 칭호를 얻는다!",
     "bookLine": "보이지 않는 짝꿍과 플로트까지 셋이 힘을 합쳐 부유석 교차로를 건넜다.",
     "grantFlag": "v37_crossroad_combo",
     "grantFlags": [
      "v37_two_steps_together",
      "v37_invisible_partner_help",
      "v37_crossroad_combo"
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
    "A": "하나는 내 것, 다른 하나는 반대편에서 똑같은 타이밍에 무게를 실어 주고 있다!",
    "B": "플로트가 답한다. \"아주 오래전 별빛 기록관이 마지막으로 건넜어. 그 뒤로는 아무도 둘이 함께 밟지 못했지.\"",
    "C": "반만 떠올라 기우뚱할 때 반대편에서도 누군가 밟아 주자 돌판이 수평을 찾는다!",
    "D": "거울 속 내가 발끝을 대고 있다는 게 도식처럼 드러난다!",
    "M": "37-04의 뒤집힌 낚싯대로 돌판 아래 거울 속 손과 줄을 맞춰 잡는다! 거울 속 열한 번째 내가 줄을 잡아당겨 주며 혼자가 아닌 둘의 호흡으로 가장 빠른 길이 활짝 열린다! (특별 엔딩 직결)",
    "F": "돌판이 기울어 플로트와 한쪽으로 데굴데굴 굴렀고, 등딱지 위에 올라앉아 깔깔 웃자 플로트도 따라 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 6,
   "id": "g06",
   "gateId": "crystal_cave/unit_06",
   "place": "무지개 굴절 회랑",
   "title": "여덟 번째 색, 그리고 1차 반전: 미래의 여행자!",
   "genre": "프리즘·퍼즐 · 1차 핵심 반전(여덟 번째 색과 열한 번째 아이의 정체!)",
   "link": "adv_37_05_little_floating_stone (37-05 작은 부유석)",
   "keeper": {
    "name": "굴절도마뱀 리프랙",
    "short": "리프랙",
    "img": "keeper_37_06.webp"
   },
   "souvenir": {
    "name": "여덟 빛깔 렌즈",
    "id": "adv_37_06_eight_color_lens",
    "img": "souv_37_06.webp"
   },
   "marker": "isle_rainbow_refraction_hall.webp",
   "map": [
    1100,
    760
   ],
   "view": [
    70,
    56,
    1.9
   ],
   "narration": "수정 기둥들이 빨주노초파남보 일곱 빛을 뿜어내는 '무지개 굴절 회랑'. 굴절도마뱀 리프랙이 꼬리를 흔들며 빛을 가리킨다.",
   "keeperLine": {
    "speaker": "리프랙",
    "note": "",
    "text": "\"무지개를 유리 사이에 통과시켰더니 여덟 번째 색이 튀어나왔어! 저 색은 열한 번째 아이 옷 색이야. 여덟 빛깔 렌즈로 문을 열어 보자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "회랑 바닥에 꺾여 들어오는 빛의 각도를 따라가며 프리즘 위치를 살핀다",
     "result": "빛이 회랑 오른쪽 벽에서 꺾여 들어온다! 그 각도에 렌즈를 세우면 숨은 문이 보인다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "리프랙에게 여덟 번째 색이 왜 특별한지 묻는다",
     "result": "리프랙이 답한다. \"그건 아직 이름이 없는 색이야. 내일의 네가 고를 색이지. 그래서 더 찬란하게 반짝이는 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "여덟 빛깔 렌즈를 높이 들고 회랑 한가운데로 달려간다",
     "result": "빛이 여덟 갈래로 흩어지며 마지막 여덟 번째 빛이 문 모양을 그린다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "회랑 벽면의 수정 조각에 일곱 성좌의 빛을 비춰 겹쳐 본다",
     "result": "나침반, 씨앗, 모래시계 모양 빛이 차례로 떠올라 숨은 문틈이 보인다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-05 기념품 「작은 부유석」",
    "text": "37-05의 작은 부유석을 렌즈 앞에 띄워 빛을 굴절시킨다! 숨은 무늬가 펼쳐지며 열한 번째 아이가 '내일의 나'이자 미래의 모든 여행자라는 진실이 선명해진다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_05_little_floating_stone"
       }
      }
     ],
     "why": "37-05 기념품 「작은 부유석」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 회랑의 빛들이 흔들리며 순서가 뒤섞여 버렸다! 리프랙이 회랑 기둥의 프리즘 각도 조절판을 가리키며 외친다. \"빛의 순서가 흐트러졌어! 조절판의 빛과 굴절·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "빛들이 가지런히 정렬되며 여덟 번째 빛깔이 숨은 문에 닿아 눈부신 빛이 쏟아졌다! (주사위 +2)",
    "fail": "빛들이 제각각 튀어 회랑이 무지개 얼룩투성이가 됐고, 리프랙이 얼룩 위를 기어 다니며 \"새 옷을 입었네!\" 하고 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "여덟 번째 색이 연 문 뒤로 지금까지 모은 일곱 대륙 성좌의 빛이 걸려 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·정렬",
     "label": "여덟 빛깔 렌즈를 돌려 일곱 빛을 한 줄로 통과시킨다 → 숨겨진 문이 열리며 맑은 바람이 쏟아진다!",
     "dice": false,
     "route": "r37_line_prism",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "리프랙의 등에 올라타 빛 줄기를 타고 문 안으로 들어가 본다!",
     "dice": true,
     "route": "",
     "success": "리프랙이 빛 줄기를 타고 미끄러져 문 안에 사뿐 착지했다!",
     "fail": "빛 줄기가 굴러 회랑 바닥에 털썩 앉았고, 리프랙이 웃으며 반겨 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·노래",
     "label": "리프랙과 함께 여덟 빛깔을 하나씩 손으로 짚으며 노래로 문을 연다 → 빛의 커튼이 활짝 걷힌다!",
     "dice": false,
     "route": "r37_color_song",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "리프랙이 여덟 빛깔 렌즈를 손끝에 끼워 돌리며 묻는다. \"아직 이름 없는 새로운 빛을 만나면 어떻게 할래?\"",
    "question": "아직 이름 없는 새로운 빛을 만나면 어떻게 할래?",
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
     "hidden": "리프랙의 꼬리가 무지개 색으로 물들었어. 새로운 빛을 따뜻하게 받아 준 덕분에 회랑의 빛들이 손끝에 별무리를 그려 냈어.",
     "special": "리프랙이 ‘휙’ 벽을 타고 올라가 포효했어! ‘선명한 빛을 끝까지 쫓아 문을 열었으니, 빛을 모은 프리즘 학자라 불러도 좋겠다!’",
     "normal": "리프랙이 수정 벽에 배를 붙이고 빛을 세었어. ‘빛의 순서를 차근차근 읽는 눈, 정확하네.’"
    }
   },
   "endings": [
    {
     "id": "v37_g06_normal",
     "tier": "normal",
     "label": "일반",
     "title": "여덟 번째 무지개 색",
     "summary": "무지개를 가르자 나온 여덟 번째 색을 따라 숨은 문을 찾고, 여덟 빛깔 렌즈를 받아 발광 결정 탑으로 향한다.",
     "bookLine": "무지개 굴절 회랑에서 일곱 빛 너머의 여덟 번째 색을 발견했다.",
     "grantFlag": "v37_eight_color_gate",
     "grantFlags": [
      "v37_eight_color_gate"
     ]
    },
    {
     "id": "v37_g06_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "일곱 성좌의 프리즘 문",
     "summary": "일곱 대륙 성좌의 빛을 하나로 꿰어 숨겨진 프리즘 문을 연다!",
     "bookLine": "일곱 성좌의 빛을 프리즘으로 통과시켜 숨겨진 문을 열었다.",
     "grantFlag": "v37_seven_star_prism_gate",
     "grantFlags": [
      "v37_eight_color_gate",
      "v37_seven_star_prism_gate"
     ]
    },
    {
     "id": "v37_g06_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "리프랙의 색깔 변신 쇼",
     "summary": "얼룩투성이 회랑에서 리프랙과 무지개 색깔 변신 놀이를 하며 웃음이 멈추지 않았다!",
     "bookLine": "흩어진 무지개 빛 속에서 리프랙과 색깔 변신 놀이를 즐겼다.",
     "grantFlag": "v37_lizards_color_show",
     "grantFlags": [
      "v37_eight_color_gate",
      "v37_lizards_color_show"
     ]
    },
    {
     "id": "v37_g06_special",
     "tier": "special",
     "label": "특별",
     "title": "빛을 모은 프리즘 학자",
     "summary": "부유석 프리즘으로 열한 번째 아이의 정체를 밝혀내어, '빛을 모은 프리즘 학자' 칭호를 얻는다!",
     "bookLine": "일곱 성좌의 빛에 여덟 번째 빛을 더해 굴절 회랑의 문을 완전히 열었다.",
     "grantFlag": "v37_light_gathering_scholar",
     "grantFlags": [
      "v37_eight_color_gate",
      "v37_seven_star_prism_gate",
      "v37_light_gathering_scholar"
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
    "A": "빛이 회랑 오른쪽 벽에서 꺾여 들어온다! 그 각도에 렌즈를 세우면 숨은 문이 보인다!",
    "B": "리프랙이 답한다. \"그건 아직 이름이 없는 색이야. 내일의 네가 고를 색이지. 그래서 더 찬란하게 반짝이는 거야.\"",
    "C": "빛이 여덟 갈래로 흩어지며 마지막 여덟 번째 빛이 문 모양을 그린다!",
    "D": "나침반, 씨앗, 모래시계 모양 빛이 차례로 떠올라 숨은 문틈이 보인다!",
    "M": "37-05의 작은 부유석을 렌즈 앞에 띄워 빛을 굴절시킨다! 숨은 무늬가 펼쳐지며 열한 번째 아이가 '내일의 나'이자 미래의 모든 여행자라는 진실이 선명해진다! (특별 엔딩 직결)",
    "F": "빛들이 제각각 튀어 회랑이 무지개 얼룩투성이가 됐고, 리프랙이 얼룩 위를 기어 다니며 \"새 옷을 입었네!\" 하고 깔깔 웃었다!"
   },
   "flagRaw": "",
   "gift": {
    "lantern": 1,
    "label": "여덟 빛깔 렌즈의 반짝이는 무지개빛"
   }
  },
  {
   "no": 7,
   "id": "g07",
   "gateId": "crystal_cave/unit_07",
   "place": "발광 결정 탑",
   "title": "탑이 깜빡일 때만 보이는 손그림자와 체온",
   "genre": "액션·주사위 · 빛의 찰나 시간 악수",
   "link": "adv_37_06_eight_color_lens (37-06 여덟 빛깔 렌즈)",
   "keeper": {
    "name": "결정새 벨",
    "short": "벨",
    "img": "keeper_37_07.webp"
   },
   "souvenir": {
    "name": "그림자 손전등",
    "id": "adv_37_07_shadow_flashlight",
    "img": "souv_37_07.webp"
   },
   "marker": "isle_luminous_crystal_tower.webp",
   "map": [
    500,
    200
   ],
   "view": [
    30,
    22,
    1.9
   ],
   "narration": "숨 쉬듯 깜빡이며 빛나는 '발광 결정 탑'. 결정새 벨이 탑 위를 빙글 돌며 외친다. \"탑이 깜빡일 때만 그림자를 쓴 아이가 보여!\"",
   "keeperLine": {
    "speaker": "벨",
    "note": "",
    "text": "\"빛이 지나가는 그 찰나에만 거울 너머 아이의 손이 보여. 그림자 손전등으로 신호를 보내면 손을 맞댈 수 있을 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "탑이 깜빡이는 간격을 세어 빛이 지나가는 박자를 찾아낸다",
     "result": "빛이 사그라지는 세 박자 동안에만 아이가 보인다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "벨에게 탑이 왜 깜빡이는지 묻는다",
     "result": "벨이 답한다. \"탑이 세는 건 시간이 아니라 그림자의 수야. 네가 오늘 손을 맞대면 오늘의 그림이 하나 더 늘어나지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "탑 꼭대기까지 기어올라 가장 밝은 수정에 양손을 대 본다",
     "result": "손바닥이 따끈해지며 거울 너머 아이가 놀라 고개를 내민다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "그림자 손전등을 켜 탑의 그림자를 거울 벽에 비춰 본다",
     "result": "반 박자 늦게 따라 움직이는 아이의 그림자가 나란히 비친다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-06 기념품 「여덟 빛깔 렌즈」",
    "text": "37-06의 여덟 빛깔 렌즈를 손전등 앞에 겹쳐 거울 안쪽 옛 빛을 비춘다! 첫 번째 여행자가 남긴 옛 빛 기록이 반짝이며 손이 엇갈린 자리까지 정확히 비춘다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_06_eight_color_lens"
       }
      }
     ],
     "why": "37-06 기념품 「여덟 빛깔 렌즈」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 탑이 빠르게 깜박이며 빛이 흐트러져 아이가 점점 멀어지고 있다! 벨이 탑 난간의 발광 탑 주기 조절판을 가리키며 외친다. \"주기를 맞춰야 빛이 지나가는 순간에 손을 맞댈 수 있어! 조절판의 빛과 시간·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "빛이 지나가는 찰나에 손을 내밀자, 차가운 유리 너머로 따뜻한 체온이 전해지며 아이가 환하게 웃었다! (주사위 +2)",
    "fail": "빛이 꺼져 손이 허공을 휘저었고, 아이가 그 모습을 보고 깔깔 웃더니 다음 깜빡임에 다시 손을 내밀었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "손끝이 맞닿은 순간, 거울 안쪽에 첫 번째 여행자가 남긴 발자국 같은 빛 무늬가 반짝였다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·박자",
     "label": "탑의 깜빡임을 셋까지 세고 정확히 빛이 지나가는 순간에 손을 뻗는다 → 손바닥이 포개지며 따뜻한 온기가 가슴까지 번진다!",
     "dice": false,
     "route": "r37_reach_moment",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 5 — 아찔한 빛의 찰나 시간 악수!",
     "label": "빛이 지나가는 순간 탑 위로 뛰어올라 손을 맞대어 본다!",
     "dice": true,
     "route": "",
     "success": "빛 줄기 위를 타고 정확히 손을 맞대자 두 그림자가 하나로 겹쳐지며 탑 전체가 환하게 빛났다!",
     "fail": "타이밍이 살짝 늦어 빛이 꺼졌고, 아이가 웃으며 다음 번 깜빡임을 기다려 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·그림자",
     "label": "벨과 함께 그림자 손전등으로 거울 벽에 큰 손 모양을 그린다 → 아이가 그 안으로 뛰어들어 두 손을 흔든다!",
     "dice": false,
     "route": "r37_shadow_hand",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "벨이 그림자 손전등을 부리로 물어 내밀며 묻는다. \"빛이 잠깐 꺼진 순간에도 누군가를 믿고 손을 내민다면 어떤 기분일까?\"",
    "question": "빛이 잠깐 꺼진 순간에도 누군가를 믿고 손을 내민다면 어떤 기분일까?",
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
     "hidden": "벨의 깃털이 ‘반짝’ 빛났어. ‘어두운 순간에도 아이를 기다려 줬어. 그림자들이 곁에 포근한 날개를 펼쳐 보였어.’",
     "special": "벨이 탑 위에서 ‘짹—!’ 하고 힘차게 울었어! ‘빛이 꺼지는 찰나에도 손을 놓지 않았으니, 결정 탑의 시간 악수 자리를 줄게!’",
     "normal": "벨이 탑 난간에 앉아 날개를 가다듬었어. ‘빛의 박자를 꼼꼼히 세는 버릇, 대단한걸? 다음엔 어떤 빛을 쫓아 볼래?’"
    }
   },
   "endings": [
    {
     "id": "v37_g07_normal",
     "tier": "normal",
     "label": "일반",
     "title": "깜빡이는 탑의 손맞댐",
     "summary": "탑이 깜빡이는 순간을 노려 거울 너머 아이와 손끝을 맞대고, 그림자 손전등을 받아 마력 수정 코어로 향한다.",
     "bookLine": "발광 결정 탑이 깜빡이는 순간 거울 너머 아이와 손끝을 맞댔다.",
     "grantFlag": "v37_touching_fingertips",
     "grantFlags": [
      "v37_touching_fingertips"
     ]
    },
    {
     "id": "v37_g07_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "거울 너머 체온의 기억",
     "summary": "손이 맞닿은 자리에서 느낀 따뜻한 체온을 오래도록 기억한다!",
     "bookLine": "거울 너머 손끝에서 느낀 체온을 오래도록 기억하게 되었다.",
     "grantFlag": "v37_warmth_memory",
     "grantFlags": [
      "v37_touching_fingertips",
      "v37_warmth_memory"
     ]
    },
    {
     "id": "v37_g07_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "거울 안쪽 1일 체험",
     "summary": "빛이 꺼진 틈에 거울 안쪽으로 빨려 들어가 또 다른 나와 하루 종일 공놀이를 하며 놀았다!",
     "bookLine": "빛이 꺼진 틈에 거울 안쪽을 여행하며 또 다른 나와 놀았다.",
     "grantFlag": "v37_inside_mirror_day_trip",
     "grantFlags": [
      "v37_touching_fingertips",
      "v37_inside_mirror_day_trip"
     ]
    },
    {
     "id": "v37_g07_special",
     "tier": "special",
     "label": "특별",
     "title": "결정 탑의 시간 악수",
     "summary": "여덟 빛깔 렌즈로 옛 빛 기록을 비춰 완벽한 시간 악수를 나눠, '결정 탑의 시간 악수' 칭호를 얻는다!",
     "bookLine": "결정 탑의 깜빡임에 맞춰 거울 너머의 나와 완벽한 시간 악수를 나눴다.",
     "grantFlag": "v37_clocktower_time_handshake",
     "grantFlags": [
      "v37_touching_fingertips",
      "v37_warmth_memory",
      "v37_clocktower_time_handshake"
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
    "A": "빛이 사그라지는 세 박자 동안에만 아이가 보인다!",
    "B": "벨이 답한다. \"탑이 세는 건 시간이 아니라 그림자의 수야. 네가 오늘 손을 맞대면 오늘의 그림이 하나 더 늘어나지.\"",
    "C": "손바닥이 따끈해지며 거울 너머 아이가 놀라 고개를 내민다!",
    "D": "반 박자 늦게 따라 움직이는 아이의 그림자가 나란히 비친다!",
    "M": "37-06의 여덟 빛깔 렌즈를 손전등 앞에 겹쳐 거울 안쪽 옛 빛을 비춘다! 첫 번째 여행자가 남긴 옛 빛 기록이 반짝이며 손이 엇갈린 자리까지 정확히 비춘다! (특별 엔딩 직결)",
    "F": "빛이 꺼져 손이 허공을 휘저었고, 아이가 그 모습을 보고 깔깔 웃더니 다음 깜빡임에 다시 손을 내밀었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 8,
   "id": "g08",
   "gateId": "crystal_cave/unit_08",
   "place": "마력 수정 코어",
   "title": "반 박자 먼저 뛰는 심장 수정과 봉인 해제",
   "genre": "공명·용기 · 심장 박자 맞추기",
   "link": "adv_37_07_shadow_flashlight (37-07 그림자 손전등)",
   "keeper": {
    "name": "광물거미 코어",
    "short": "코어",
    "img": "keeper_37_08.webp"
   },
   "souvenir": {
    "name": "두근두근 결정",
    "id": "adv_37_08_pitapat_crystal",
    "img": "souv_37_08.webp"
   },
   "marker": "isle_mana_crystal_core.webp",
   "map": [
    1250,
    470
   ],
   "view": [
    80,
    48,
    1.9
   ],
   "narration": "\"쿵, 쿵, 쿵!\" 박자를 맞춰 뛰는 거대한 '마력 수정 코어'. 광물거미 코어가 여덟 다리로 코어를 감싸며 속삭인다. \"이 심장은 네 걸음보다 반 박자 먼저 뛰는군.\"",
   "keeperLine": {
    "speaker": "코어",
    "note": "",
    "text": "\"동굴의 심장 수정이 너를 시험하고 있어. 겁내지 말고 네 발걸음 리듬에 맞춰 코어를 울리면 크리스털 대전의 봉인이 열릴 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "코어가 뛰는 박자와 내 심장 박자를 겹쳐 보며 리듬 차이를 잰다",
     "result": "반 박자 먼저 뛴다! 내 걸음으로 코어를 기다리게 하면 박자가 맞는다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "코어에게 대전에 누가 잠겨 있는지 묻는다",
     "result": "코어가 답한다. \"첫 번째 여행자가 남긴 마지막 육성이 잠들어 있어. 아직 때가 되지 않아 봉인이 닫혀 있었지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "두근거리는 가슴을 누르고 코어 앞으로 달려가 손바닥을 댄다",
     "result": "코어가 \"오래 기다렸다!\"는 듯 따뜻한 빛을 내뿜는다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "두근두근 결정을 코어 옆에 대어 두 심장이 함께 뛰게 해 본다",
     "result": "박자가 맞아떨어지며 대전 문틈에 빛이 비친다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-07 기념품 「그림자 손전등」",
    "text": "37-07의 그림자 손전등으로 거울 속 두 기억—제3부 '안개바람의 진실'과 제5부 '그 방의 창문'—을 한 장에 겹쳐 비춘다! 수정 코어가 크게 공명하며 봉인이 떨리기 시작한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_37_07_shadow_flashlight"
       }
      }
     ],
     "why": "37-07 기념품 「그림자 손전등」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 코어가 거칠게 뛰며 푸른 빛을 흩뿌렸다! 광물거미 코어가 벽면의 수정 코어 맥박 조율판을 가리키며 외친다. \"심장이 놀라서 리듬을 잃었어! 조율판의 소리와 진동·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "발을 굴러 박자를 맞추자 코어가 평온하게 뛰었고, 대전의 봉인이 \"철컥!\" 풀리며 맑은 목소리가 울려 퍼졌다! (주사위 +2)",
    "fail": "코어가 엉뚱한 박자로 뛰어 바닥이 흔들렸고, 코어가 여덟 다리로 너를 붙잡아 주며 \"내가 너무 흥분했나 봐!\" 하고 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "봉인이 풀린 대전 안쪽에서 첫 번째 여행자의 목소리가 새어 나온다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·박자",
     "label": "제자리에서 발을 굴러 네 박자를 만들고 코어에 손바닥을 맞춘다 → 대전 문이 스르륵 열린다!",
     "dice": false,
     "route": "r37_march_core",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "코어와 함께 리듬을 타며 대전 문틈으로 뛰어들어 본다!",
     "dice": true,
     "route": "",
     "success": "박자를 맞춰 대전 안으로 폴짝 들어가자 수정 벽들이 환하게 길을 열었다!",
     "fail": "박자가 엇갈려 엉덩방아를 찧었고, 코어가 다리를 뻗어 부드럽게 받아 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·합주",
     "label": "광물거미 코어와 여덟 다리로 바닥을 두드려 합주한다 → 벽면 수정들이 맑은 화음을 더한다!",
     "dice": false,
     "route": "r37_spider_beat",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "코어가 두근두근 결정을 여덟 다리 사이로 굴리며 묻는다. \"가슴이 두근거리는 순간, 너는 어떻게 그 마음을 다뤄?\"",
    "question": "가슴이 두근거리는 순간, 너는 어떻게 그 마음을 다뤄?",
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
     "hidden": "코어의 푸른 빛이 잔잔해졌어. ‘두근거리는 마음을 가만히 가만히 안았어. 수정들이 고른 숨결을 그려 냈어.’",
     "special": "‘떨리는 심장을 꾹 누르고 박자를 끝까지 맞췄지!’ 코어가 여덟 다리를 높이 들고 외쳤어. 코어와 호흡한 탐험가 자리가 네 몫이야.",
     "normal": "‘제 박자를 들여다보는 마음이 단단하구나.’ 코어가 ‘두근—’ 부드럽게 뛰며 눈을 반짝였어."
    }
   },
   "endings": [
    {
     "id": "v37_g08_normal",
     "tier": "normal",
     "label": "일반",
     "title": "반 박자 앞선 심장",
     "summary": "동굴 심장 수정과 박자를 맞춰 대전의 봉인을 열고, 두근두근 결정을 받아 은은한 보석 휴식처로 향한다.",
     "bookLine": "마력 수정 코어가 반 박자 앞서 뛰는 이유를 알아내고 박자를 맞췄다.",
     "grantFlag": "v37_hall_seal_open",
     "grantFlags": [
      "v37_hall_seal_open"
     ]
    },
    {
     "id": "v37_g08_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "열린 대전의 공명",
     "summary": "제자리 박자와 합주로 코어를 울려 크리스털 대전의 봉인을 활짝 연다!",
     "bookLine": "코어와 심장 박자를 맞춰 크리스털 대전의 봉인을 열었다.",
     "grantFlag": "v37_hall_resonance_open",
     "grantFlags": [
      "v37_hall_seal_open",
      "v37_hall_resonance_open"
     ]
    },
    {
     "id": "v37_g08_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "거미 코어와 박자 춤",
     "summary": "박자가 엇갈린 김에 광물거미 코어와 여덟 다리 박자 춤을 추며 대전 문을 열었다!",
     "bookLine": "광물거미 코어와 엉뚱한 박자 춤을 추며 대전 문을 열었다.",
     "grantFlag": "v37_spider_core_dance",
     "grantFlags": [
      "v37_hall_seal_open",
      "v37_spider_core_dance"
     ]
    },
    {
     "id": "v37_g08_special",
     "tier": "special",
     "label": "특별",
     "title": "코어와 호흡한 탐험가",
     "summary": "그림자 손전등으로 두 핵심 기억을 겹쳐 코어를 공명시켜, '코어와 호흡한 탐험가' 칭호를 얻는다!",
     "bookLine": "동굴 심장 수정과 호흡을 맞춰 대전으로 향하는 마지막 문을 열었다.",
     "grantFlag": "v37_core_breather",
     "grantFlags": [
      "v37_hall_seal_open",
      "v37_hall_resonance_open",
      "v37_core_breather"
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
    "A": "반 박자 먼저 뛴다! 내 걸음으로 코어를 기다리게 하면 박자가 맞는다!",
    "B": "코어가 답한다. \"첫 번째 여행자가 남긴 마지막 육성이 잠들어 있어. 아직 때가 되지 않아 봉인이 닫혀 있었지.\"",
    "C": "코어가 \"오래 기다렸다!\"는 듯 따뜻한 빛을 내뿜는다!",
    "D": "박자가 맞아떨어지며 대전 문틈에 빛이 비친다!",
    "M": "37-07의 그림자 손전등으로 거울 속 두 기억—제3부 '안개바람의 진실'과 제5부 '그 방의 창문'—을 한 장에 겹쳐 비춘다! 수정 코어가 크게 공명하며 봉인이 떨리기 시작한다! (특별 엔딩 직결)",
    "F": "코어가 엉뚱한 박자로 뛰어 바닥이 흔들렸고, 코어가 여덟 다리로 너를 붙잡아 주며 \"내가 너무 흥분했나 봐!\" 하고 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 9,
   "id": "g09",
   "gateId": "crystal_cave/unit_09",
   "place": "은은한 보석 휴식처",
   "title": "내 얼굴이 찍힌 따뜻한 베개와 내일의 응원",
   "genre": "회고·위로 · 36개 세계 돌아보기",
   "link": "앞 관문 테마 플래그 3종 모두 보유 (v37_no_breath_gap + v37_mirror_friend_greet + v37_mirror_light_key)",
   "keeper": {
    "name": "보석달팽이 오팔",
    "short": "오팔",
    "img": "keeper_37_09.webp"
   },
   "souvenir": {
    "name": "온기 품은 베개",
    "id": "adv_37_09_warm_pillow",
    "img": "souv_37_09.webp"
   },
   "marker": "isle_soft_jewel_resting_spot.webp",
   "map": [
    1440,
    720
   ],
   "view": [
    95,
    56,
    1.9
   ],
   "narration": "은은한 보석 빛이 감도는 '은은한 보석 휴식처'. 보석달팽이 오팔이 반짝이는 껍질 위에서 너를 반긴다—여분의 베개에 내 얼굴이 쏙 찍혀 있을 만큼 따뜻하게 데워져 있다!",
   "keeperLine": {
    "speaker": "오팔",
    "note": "",
    "text": "\"어서 와. 그동안 36개 세계를 정말 많이 걸었지. 여기 기대어 잠깐 쉬면서 내일의 네가 남긴 응원을 같이 들어 보자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "베개 주변의 보석 가루를 손끝으로 쓸어 모아 본다",
     "result": "별 모양으로 모인 가루 사이에 『수고했어』라는 작은 글씨가 숨어 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "오팔에게 이 휴식처에 들른 여행자 이야기를 묻는다",
     "result": "오팔이 미소 짓는다. \"지칠 때마다 쉬어 갔어. 너처럼 내일의 자신에게 응원받는 아이도 흔치 않지만.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "베개 위로 뛰어올라 얼굴을 묻고 데굴데굴 구른다",
     "result": "포근한 온기가 온몸으로 번지며 피로가 녹는다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "온기 품은 베개의 온기를 느끼며 안쪽을 살핀다",
     "result": "베갯잇 안쪽 작은 주머니가 도톰하게 부풀어 있다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "37-01 결말 「두 켤레의 수정 신발」 · 37-02 결말 「먼저 들린 작별 인사」 · 37-04 결말 「아래서 당기는 낚싯줄」",
    "text": "입김 없는 틈·거울 친구의 인사·거울 속 빛 열쇠 세 단서를 베갯잇 위에 올린다! 편지 봉투가 드러나며 『수고했어, 이제 마지막 진실을 들으러 가자』라는 글씨가 반짝인다! (특별 엔딩 직결)",
    "open": {
     "all": [
      {
       "has": {
        "scope": "theme",
        "id": "v37_no_breath_gap"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v37_mirror_friend_greet"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v37_mirror_light_key"
       }
      }
     ],
     "why": "37-01 결말 「두 켤레의 수정 신발」 · 37-02 결말 「먼저 들린 작별 인사」 · 37-04 결말 「아래서 당기는 낚싯줄」 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 휴식처의 보석 등불들이 가물가물 흐려지며 베개가 식어 가기 시작했다! 오팔이 벽면의 보석 쉼터 온기 조절판을 가리키며 외친다. \"쉼터의 온기가 식고 있어! 조절판의 열·생활 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "보석 등불이 다시 켜지며 베개가 따뜻하게 부풀었고, 베갯잇 밑에서 작은 편지 봉투가 고개를 내밀었다! (주사위 +2)",
    "fail": "등불이 깜빡 꺼져 캄캄해졌지만 오팔의 껍질이 은은히 빛나며 둘을 감싸 주어 어둠 속에서 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "베갯잇 밑에서 나온 내일의 나의 편지—『수고했어, 이제 마지막 진실을 들으러 가자』!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·회고",
     "label": "오팔 곁에 기대어 36개 세계의 친구들을 떠올리며 편지를 펼친다 → 『네가 걸어온 길은 반짝였어』 문장과 작은 보석이 나온다!",
     "dice": false,
     "route": "r37_recall_letters",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 포근한 꿈속 만남!",
     "label": "포근한 베개에 파묻혀 꿈속에서 내일의 나를 만나러 가 본다!",
     "dice": true,
     "route": "",
     "success": "꿈속에서 내일의 내가 손을 흔들며 \"무서워 말고 마지막 진실을 들으러 가자!\" 응원했다!",
     "fail": "꿈이 뒤척 뒤집혀 베개 밑으로 굴러떨어졌고, 오팔이 껍질 손전등을 비춰 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·함께",
     "label": "오팔과 보석 이불을 덮고 셋까지 세어 편지를 함께 읽는다 → 반짝이는 글씨가 환하게 빛난다!",
     "dice": false,
     "route": "r37_read_letter_together",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "오팔이 온기 품은 베개를 껍질 위에 올리며 묻는다. \"긴 여정을 걸어온 자신에게 어떤 말을 해 주고 싶어?\"",
    "question": "긴 여정을 걸어온 자신에게 어떤 말을 해 주고 싶어?",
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
     "hidden": "‘지나온 길을 다독여 주는 마음이 참 포근해.’ 오팔의 껍질이 무지개빛으로 은은하게 빛나며 폭신한 담요가 내려앉았어.",
     "special": "오팔이 천천히 고개를 들어 미소 지었어! ‘36개 세계를 끝까지 걸어왔구나.’ 가장 빛나는 휴식이라는 이름이 어울려.",
     "normal": "오팔이 포근한 목소리로 속삭였어. ‘스스로의 걸음을 돌아보는구나. 그 마음이라면 다음 길도 반짝일 거야.’"
    }
   },
   "endings": [
    {
     "id": "v37_g09_normal",
     "tier": "normal",
     "label": "일반",
     "title": "따뜻한 여분의 베개",
     "summary": "오팔 곁에서 따뜻한 여분의 베개로 쉬며 마음을 다독이고, 온기 품은 베개를 받아 영롱한 크리스털 대전으로 향한다.",
     "bookLine": "은은한 보석 휴식처에서 오팔과 함께 따뜻한 여분의 베개로 쉬었다.",
     "grantFlag": "v37_tomorrow_cheer_letter",
     "grantFlags": [
      "v37_tomorrow_cheer_letter"
     ]
    },
    {
     "id": "v37_g09_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "내일의 내가 쓴 응원",
     "summary": "베갯잇 밑에서 내일의 내가 쓴 응원 편지를 발견한다!",
     "bookLine": "베갯잇 밑에서 내일의 내가 남긴 응원 편지를 발견했다.",
     "grantFlag": "v37_tomorrow_cheer_written",
     "grantFlags": [
      "v37_tomorrow_cheer_letter",
      "v37_tomorrow_cheer_written"
     ]
    },
    {
     "id": "v37_g09_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "오팔과 보석 이불 낮잠",
     "summary": "보석 등불이 꺼진 틈에 오팔의 껍질 이불 아래서 포근한 낮잠과 자장가를 즐겼다!",
     "bookLine": "오팔의 보석 이불 아래서 포근한 낮잠과 함께 자장가를 들었다.",
     "grantFlag": "v37_opal_crystal_blanket_nap",
     "grantFlags": [
      "v37_tomorrow_cheer_letter",
      "v37_opal_crystal_blanket_nap"
     ]
    },
    {
     "id": "v37_g09_special",
     "tier": "special",
     "label": "특별",
     "title": "가장 빛나는 휴식",
     "summary": "세 단서를 베갯잇에 올려 응원 편지를 열고 오팔과 함께 읽어, '가장 빛나는 휴식'을 얻는다!",
     "bookLine": "오팔과 함께 내일의 응원을 읽고 가장 빛나는 휴식을 얻었다.",
     "grantFlag": "v37_brightest_rest",
     "grantFlags": [
      "v37_tomorrow_cheer_letter",
      "v37_tomorrow_cheer_written",
      "v37_brightest_rest"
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
    "A": "별 모양으로 모인 가루 사이에 『수고했어』라는 작은 글씨가 숨어 있다!",
    "B": "오팔이 미소 짓는다. \"지칠 때마다 쉬어 갔어. 너처럼 내일의 자신에게 응원받는 아이도 흔치 않지만.\"",
    "C": "포근한 온기가 온몸으로 번지며 피로가 녹는다!",
    "D": "베갯잇 안쪽 작은 주머니가 도톰하게 부풀어 있다!",
    "M": "입김 없는 틈·거울 친구의 인사·거울 속 빛 열쇠 세 단서를 베갯잇 위에 올린다! 편지 봉투가 드러나며 『수고했어, 이제 마지막 진실을 들으러 가자』라는 글씨가 반짝인다! (특별 엔딩 직결)",
    "F": "등불이 깜빡 꺼져 캄캄해졌지만 오팔의 껍질이 은은히 빛나며 둘을 감싸 주어 어둠 속에서 깔깔 웃었다!"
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
   "gateId": "crystal_cave/unit_10",
   "place": "영롱한 크리스털 대전",
   "title": "핵심 단서 3: 첫 여행자의 육성 편지와 파란 물방울!",
   "genre": "대서사시 핵심 단서 3 · 3장(27 정령의 세계) 직결",
   "link": "min_flags: 4 + v37_tomorrow_cheer_letter + arc8_key_giant_telescope",
   "keeper": {
    "name": "수정사슴 크리스",
    "short": "크리스",
    "img": "keeper_37_10.webp"
   },
   "souvenir": {
    "name": "열한 번째 왕좌",
    "id": "adv_37_10_eleventh_throne",
    "img": "souv_37_10.webp"
   },
   "marker": "isle_radiant_crystal_hall.webp",
   "map": [
    850,
    560
   ],
   "view": [
    55,
    52,
    1.9
   ],
   "narration": "영롱한 수정 기둥이 하늘을 받친 영롱한 크리스털 대전! 의자는 열 개인데 그 뒤에 열한 번째 왕좌가 숨어 있고, 그 너머 열두 번째 의자에서 맑은 메아리가 번지고 있다. 수정사슴 크리스가 고개를 숙이며 길을 비켜 준다.",
   "keeperLine": {
    "speaker": "크리스",
    "note": "",
    "text": "\"의자 열 개 너머에 열한 번째 왕좌가 숨겨져 있어. 열두 번째 의자의 메아리 속에 첫 번째 여행자의 마지막 육성 편지가 기다리고 있지.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "대전 의자 하나하나에 새겨진 별자리 문양과 빈자리 순서를 살핀다",
     "result": "열 번째 의자 뒤에 숨은 작은 별 문양이 왕좌를 가리킨다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "크리스에게 열두 번째 의자가 왜 비어 있는지 묻는다",
     "result": "크리스의 뿔이 반짝인다. \"열두 번째 의자는 다음 여행자를 위해 비워 둔 자리지. 그 메아리가 오늘 너를 불렀어.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "열한 번째 왕좌 뒤로 달려가 숨겨진 왕좌를 양손으로 밀어 연다",
     "result": "안에서 따뜻한 목소리가 울린다—\"어서 왔니, 두 번째 여행자야.\"",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "두근두근 결정을 열두 번째 의자에 올려놓고 메아리를 기다린다",
     "result": "대전 전체에 맑은 목소리가 번지며 육성 편지가 열린다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "앞 관문에서 모은 테마 플래그 4개 이상 · 37-09 결말 「따뜻한 여분의 베개」 · 거인의 전망 망원경",
    "text": "거인의 전망 망원경과 내일의 응원 편지를 왕좌 거울에 겹쳐 비춘다! 빛의 나비 한 마리가 날아올라 도망친 파란 물방울을 쫓으며 진 엔딩의 문이 활짝 열린다! (히든·특별 진 엔딩 조건)",
    "open": {
     "all": [
      {
       "minFlags": 4
      },
      {
       "has": {
        "scope": "theme",
        "id": "v37_tomorrow_cheer_letter"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_giant_telescope"
       }
      }
     ],
     "why": "앞 관문에서 모은 테마 플래그 4개 이상 · 37-09 결말 「따뜻한 여분의 베개」 · 거인의 전망 망원경 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 열두 번째 의자가 \"웅—\" 크게 울리며 대전의 빛이 모두 왕좌에 모여들었다! 크리스가 왕좌 옆 크리스털 대전 공명 인장판을 가리키며 외친다. \"공명 인장판을 맞춰야 첫 여행자의 육성 편지가 온전히 열려! 인장판의 과학·세계 최종 상식 문답을 풀어 줘!\"",
    "success": "대전의 빛이 환하게 터지며 첫 번째 여행자의 마지막 육성 편지가 온 대전에 울려 퍼졌다—\"나는 이야기를 독차지하지 않으려 방을 비웠단다. 이제 이 방의 다음 주인은 너야. 정령의 세계로 가서 외로웠던 안개바람의 진짜 이름을 물어봐 줘!\" (주사위 +2)",
    "fail": "열두 번째 의자가 데굴 굴러 크리스와 함께 왕좌에 굴렀고, 크리스가 \"이것도 숨은 메아리 놀이인가 봐!\" 하며 웃음을 터뜨렸다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD, 중/상 난이도"
   },
   "twist": "첫 번째 여행자가 비워 둔 방의 다음 주인이 바로 나였다! 왕좌의 거울에서 태어난 빛의 나비가 파란 물방울 하나를 쫓아 동굴 밖으로 날아가려 한다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·경청",
     "label": "열두 번째 의자에 앉아 첫 여행자의 육성을 끝까지 듣는다 → \"다음 주인은 너야, 안개바람의 이름을 물어봐 줘!\" 따뜻한 목소리가 가슴에 새겨진다!",
     "dice": false,
     "route": "r37_listen_voice",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "열한 번째 왕좌 위로 뛰어올라 열두 번째 의자의 메아리를 받아 본다!",
     "dice": true,
     "route": "",
     "success": "왕좌 위에 올라서자 첫 여행자의 목소리가 온 대전에 환하게 울려 퍼졌다!",
     "fail": "왕좌가 굴러 크리스 등 위에 떨어졌고, 크리스가 \"내 등을 의자로 착각했나 봐!\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·감사",
     "label": "크리스와 함께 열두 번째 의자 앞에서 첫 여행자에게 감사의 인사를 전한다 → 대전의 수정들이 박수 치듯 반짝인다!",
     "dice": false,
     "route": "r37_thank_first_traveler",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "수정사슴 크리스가 열한 번째 왕좌와 대륙 열쇠 30 첫 여행자의 육성 수정을 네 손에 올려놓으며 묻는다. \"첫 번째 여행자가 비워 둔 방의 다음 주인이 된다면 어떤 마음으로 지내고 싶어?\"",
    "question": "첫 번째 여행자가 비워 둔 방의 다음 주인이 된다면 어떤 마음으로 지내고 싶어?",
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
     "hidden": "‘빈자리를 따뜻한 마음으로 채우려 했어.’ 크리스의 뿔이 맑은 종소리처럼 울렸어. ‘수정 거울들도 은은한 빛을 비쳤어.’",
     "special": "크리스가 우렁차게 울며 뿔을 높이 들었어! ‘열두 번째 의자 메아리 앞에 당당히 섰으니, 첫 여행자의 진정한 후계자라 불러도 좋겠다!’",
     "normal": "크리스가 뿔을 살짝 기울여 인사했어. ‘무거운 진실을 받아들이는 마음이 믿음직해.’"
    }
   },
   "endings": [
    {
     "id": "v37_g10_normal",
     "tier": "normal",
     "label": "일반",
     "title": "열한 번째 왕좌의 비밀",
     "summary": "의자 열 개 뒤에 숨은 열한 번째 왕좌를 열고, 열한 번째 왕좌와 대륙 열쇠 30 첫 여행자의 육성 수정을 받는다!",
     "bookLine": "영롱한 크리스털 대전에서 열한 번째 왕좌의 숨은 비밀을 열었다.",
     "grantFlag": "v37_eleventh_throne_truth",
     "grantFlags": [
      "v37_eleventh_throne_truth"
     ]
    },
    {
     "id": "v37_g10_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "[핵심 단서 3] 첫 여행자의 육성 편지",
     "summary": "(진 엔딩): 열두 번째 의자의 메아리 속에서 첫 번째 여행자의 마지막 육성 편지를 온전히 듣는다—\"정령의 세계로 가서 외로웠던 안개바람의 진짜 이름을 물어봐 줘!\"",
     "bookLine": "열두 번째 의자의 메아리로 첫 번째 여행자의 마지막 육성 편지를 온전히 들었다.",
     "grantFlag": "v37_first_traveler_voice_letter",
     "grantFlags": [
      "v37_eleventh_throne_truth",
      "v37_first_traveler_voice_letter"
     ]
    },
    {
     "id": "v37_g10_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "사슴 크리스와 왕좌 숨바꼭질",
     "summary": "데굴데굴 구른 왕좌 덕분에 크리스와 숨바꼭질을 하며 숨은 의자의 비밀을 유쾌하게 찾았다!",
     "bookLine": "크리스와 왕좌 숨바꼭질을 하며 숨은 의자의 비밀을 재미있게 찾았다.",
     "grantFlag": "v37_deer_throne_hide_seek",
     "grantFlags": [
      "v37_eleventh_throne_truth",
      "v37_deer_throne_hide_seek"
     ]
    },
    {
     "id": "v37_g10_special",
     "tier": "special",
     "label": "특별",
     "title": "[38장 연결] 도망친 파란 물방울",
     "summary": "두 기억의 빛을 왕좌 거울에 비추자 빛의 나비가 탄생해 도망친 파란 물방울을 쫓아 날아올랐고, 동굴 너머 하얀 정령의 세계가 활짝 열렸다!\n드디어 외로웠던 안개바람의 진짜 이름을 묻고 화해하는 무대—8성좌 3번 테마 27 정령의 세계의 문이 열린다!",
     "bookLine": "왕좌의 거울에서 빛의 나비를 깨워 도망친 파란 물방울이 있는 정령의 세계로 향했다.",
     "grantFlag": "v37_fleeing_blue_drop",
     "grantFlags": [
      "v37_eleventh_throne_truth",
      "v37_first_traveler_voice_letter",
      "v37_fleeing_blue_drop"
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
    "A": "열 번째 의자 뒤에 숨은 작은 별 문양이 왕좌를 가리킨다!",
    "B": "크리스의 뿔이 반짝인다. \"열두 번째 의자는 다음 여행자를 위해 비워 둔 자리지. 그 메아리가 오늘 너를 불렀어.\"",
    "C": "안에서 따뜻한 목소리가 울린다—\"어서 왔니, 두 번째 여행자야.\"",
    "D": "대전 전체에 맑은 목소리가 번지며 육성 편지가 열린다!",
    "M": "거인의 전망 망원경과 내일의 응원 편지를 왕좌 거울에 겹쳐 비춘다! 빛의 나비 한 마리가 날아올라 도망친 파란 물방울을 쫓으며 진 엔딩의 문이 활짝 열린다! (히든·특별 진 엔딩 조건)",
    "F": "열두 번째 의자가 데굴 굴러 크리스와 함께 왕좌에 굴렀고, 크리스가 \"이것도 숨은 메아리 놀이인가 봐!\" 하며 웃음을 터뜨렸다!"
   },
   "flagRaw": ""
  }
 ],
 "items": {
  "souvenirs": [
   {
    "no": 1,
    "gate": "g01",
    "name": "쌍둥이 수정화",
    "id": "adv_37_01_twin_crystal_shoes",
    "img": "souv_37_01.webp"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "보랏빛 소리통",
    "id": "adv_37_02_violet_sound_tube",
    "img": "souv_37_02.webp"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "공중 수정 화분",
    "id": "adv_37_03_floating_crystal_planter",
    "img": "souv_37_03.webp"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "뒤집힌 낚싯대",
    "id": "adv_37_04_upside_fishing_rod",
    "img": "souv_37_04.webp"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "작은 부유석",
    "id": "adv_37_05_little_floating_stone",
    "img": "souv_37_05.webp"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "여덟 빛깔 렌즈",
    "id": "adv_37_06_eight_color_lens",
    "img": "souv_37_06.webp"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "그림자 손전등",
    "id": "adv_37_07_shadow_flashlight",
    "img": "souv_37_07.webp"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "두근두근 결정",
    "id": "adv_37_08_pitapat_crystal",
    "img": "souv_37_08.webp"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "온기 품은 베개",
    "id": "adv_37_09_warm_pillow",
    "img": "souv_37_09.webp"
   },
   {
    "no": 10,
    "gate": "g10",
    "name": "열한 번째 왕좌",
    "id": "adv_37_10_eleventh_throne",
    "img": "souv_37_10.webp"
   }
  ],
  "companions": [
   {
    "no": 1,
    "gate": "g01",
    "name": "바이올",
    "full": "동굴박쥐 바이올",
    "img": "keeper_37_01.webp",
    "line": "수정 빛 입구"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "비올라",
    "full": "자수정뱀 비올라",
    "img": "keeper_37_02.webp",
    "line": "보랏빛 수정 터널"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "이리디",
    "full": "부유보석나비 이리디",
    "img": "keeper_37_03.webp",
    "line": "공중 수정 정원"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "미러",
    "full": "거울물고기 미러",
    "img": "keeper_37_04.webp",
    "line": "거울 보석 호수"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "플로트",
    "full": "부유돌거북 플로트",
    "img": "keeper_37_05.webp",
    "line": "부유석 교차로"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "리프랙",
    "full": "굴절도마뱀 리프랙",
    "img": "keeper_37_06.webp",
    "line": "무지개 굴절 회랑"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "벨",
    "full": "결정새 벨",
    "img": "keeper_37_07.webp",
    "line": "발광 결정 탑"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "코어",
    "full": "광물거미 코어",
    "img": "keeper_37_08.webp",
    "line": "마력 수정 코어"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "오팔",
    "full": "보석달팽이 오팔",
    "img": "keeper_37_09.webp",
    "line": "은은한 보석 휴식처"
   }
  ],
  "endings": [
   {
    "gate": 1,
    "id": "v37_g01_normal",
    "tier": "normal",
    "label": "일반",
    "title": "두 켤레의 수정 신발",
    "summary": "은실 자로 입김이 서지 않는 거울 틈을 재어 빛 화살표를 찾고, 쌍둥이 수정화를 받아 보랏빛 수정 터널로 출발한다.",
    "bookLine": "수정 빛 입구에서 입김이 서지 않는 거울 틈을 재어 빛 화살표를 찾아냈다.",
    "grantFlag": "v37_no_breath_gap",
    "grantFlags": [
     "v37_no_breath_gap"
    ]
   },
   {
    "gate": 1,
    "id": "v37_g01_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "내일 날짜의 그림",
    "summary": "빛 화살표 끝에서 내일 날짜가 적힌 신비한 수정 카드를 발견한다!",
    "bookLine": "빛 화살표 끝에서 내일의 날짜가 적힌 신비한 그림을 손에 넣었다.",
    "grantFlag": "v37_tomorrow_date_sketch",
    "grantFlags": [
     "v37_no_breath_gap",
     "v37_tomorrow_date_sketch"
    ]
   },
   {
    "gate": 1,
    "id": "v37_g01_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "손목에 감긴 빛 화살표",
    "summary": "미끄러진 탄력으로 빛 화살표가 손목에 팔찌처럼 감겨 바이올과 한참 웃으며 길을 밝혔다!",
    "bookLine": "미끄러진 탄력으로 빛 화살표 팔찌를 얻어 거울 길을 밝혔다.",
    "grantFlag": "v37_wrist_arrow_glow",
    "grantFlags": [
     "v37_no_breath_gap",
     "v37_wrist_arrow_glow"
    ]
   },
   {
    "gate": 1,
    "id": "v37_g01_special",
    "tier": "special",
    "label": "특별",
    "title": "동굴 입구의 첫 발견자",
    "summary": "거인의 망원경으로 내일 날짜 그림을 비춰 내어, 바이올에게 '동굴 입구의 첫 발견자' 칭호를 받는다!",
    "bookLine": "쌍둥이 수정화로 내일의 길을 밟아 크리스털 동굴의 첫 발견자가 되었다.",
    "grantFlag": "v37_entrance_first_finder",
    "grantFlags": [
     "v37_no_breath_gap",
     "v37_tomorrow_date_sketch",
     "v37_entrance_first_finder"
    ]
   },
   {
    "gate": 2,
    "id": "v37_g02_normal",
    "tier": "normal",
    "label": "일반",
    "title": "먼저 들린 작별 인사",
    "summary": "터널 끝에서 먼저 울린 작별 인사의 뜻을 알아내고, 보랏빛 소리통을 받아 공중 수정 정원으로 향한다.",
    "bookLine": "보랏빛 수정 터널에서 먼저 들려온 작별 인사의 주인을 찾아냈다.",
    "grantFlag": "v37_mirror_friend_greet",
    "grantFlags": [
     "v37_mirror_friend_greet"
    ]
   },
   {
    "gate": 2,
    "id": "v37_g02_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "거울 너머 웃는 얼굴",
    "summary": "안개 붓으로 쓴 인사에 거울 너머 웃는 얼굴이 답장을 보내며 두 손이 마주 닿는다!",
    "bookLine": "거울 벽에 인사를 써서 너머의 웃는 얼굴과 첫 대화를 나눴다.",
    "grantFlag": "v37_smiling_face_beyond",
    "grantFlags": [
     "v37_mirror_friend_greet",
     "v37_smiling_face_beyond"
    ]
   },
   {
    "gate": 2,
    "id": "v37_g02_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "얼음에 새긴 내 이름",
    "summary": "안개 붓이 미끄러져 얼음 벽에 새긴 이름을 거울 친구가 똑같이 따라 쓰며 한층 가까워졌다!",
    "bookLine": "얼음 벽에 새긴 이름 덕분에 거울 친구와 한층 가까워졌다.",
    "grantFlag": "v37_name_on_ice",
    "grantFlags": [
     "v37_mirror_friend_greet",
     "v37_name_on_ice"
    ]
   },
   {
    "gate": 2,
    "id": "v37_g02_special",
    "tier": "special",
    "label": "특별",
    "title": "보랏빛 터널의 친구",
    "summary": "쌍둥이 수정화로 발소리를 울리고 손바닥을 맞대어, 비올라에게 '보랏빛 터널의 친구' 자리를 얻는다!",
    "bookLine": "보랏빛 수정 터널에서 거울 친구와 비올라, 셋이 친구가 되었다.",
    "grantFlag": "v37_violet_tunnel_friend",
    "grantFlags": [
     "v37_mirror_friend_greet",
     "v37_smiling_face_beyond",
     "v37_violet_tunnel_friend"
    ]
   },
   {
    "gate": 3,
    "id": "v37_g03_normal",
    "tier": "normal",
    "label": "일반",
    "title": "빈자리를 보고 웃는 꽃",
    "summary": "꽃향기를 따라 빈자리의 비밀을 살피고, 공중 수정 화분을 받아 거울 보석 호수로 향한다.",
    "bookLine": "공중 수정 정원에서 빈자리를 보고 웃는 꽃들의 비밀을 들여다보았다.",
    "grantFlag": "v37_skygarden_dew",
    "grantFlags": [
     "v37_skygarden_dew"
    ]
   },
   {
    "gate": 3,
    "id": "v37_g03_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "내일의 내가 남긴 메모",
    "summary": "이슬 자국 끝에서 내일의 내가 남긴 다정한 메모를 발견한다!",
    "bookLine": "이슬 자국을 따라가 내일의 내가 남긴 다정한 메모를 발견했다.",
    "grantFlag": "v37_tomorrow_note",
    "grantFlags": [
     "v37_skygarden_dew",
     "v37_tomorrow_note"
    ]
   },
   {
    "gate": 3,
    "id": "v37_g03_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "수정 나비 꽃가루 비행",
    "summary": "꽃가루 구름 속을 하늘하늘 날며 수정 나비들과 한바탕 웃으며 놀았다!",
    "bookLine": "꽃가루 구름 속을 날며 수정 나비들과 하늘하늘 놀았다.",
    "grantFlag": "v37_crystal_butterfly_flight",
    "grantFlags": [
     "v37_skygarden_dew",
     "v37_crystal_butterfly_flight"
    ]
   },
   {
    "gate": 3,
    "id": "v37_g03_special",
    "tier": "special",
    "label": "특별",
    "title": "공중 정원의 청취자",
    "summary": "보랏빛 소리통으로 빈 꽃자리의 속삭임을 들어, '공중 정원의 청취자' 칭호를 얻는다!",
    "bookLine": "공중 수정 정원의 꽃향기와 이슬을 읽어 미래의 메모를 들었다.",
    "grantFlag": "v37_skygarden_listener",
    "grantFlags": [
     "v37_skygarden_dew",
     "v37_tomorrow_note",
     "v37_skygarden_listener"
    ]
   },
   {
    "gate": 4,
    "id": "v37_g04_normal",
    "tier": "normal",
    "label": "일반",
    "title": "아래서 당기는 낚싯줄",
    "summary": "물속 친구가 낚싯줄을 당기던 비밀을 풀고, 뒤집힌 낚싯대를 받아 부유석 교차로로 향한다.",
    "bookLine": "거울 보석 호수에서 물속 친구가 낚싯줄을 당기던 비밀을 풀었다.",
    "grantFlag": "v37_mirror_light_key",
    "grantFlags": [
     "v37_mirror_light_key"
    ]
   },
   {
    "gate": 4,
    "id": "v37_g04_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "거울 너머 빛 열쇠",
    "summary": "뒤집힌 호수 속에서 물속의 나와 함께 빛 열쇠를 건져 낸다!",
    "bookLine": "뒤집힌 호수 속에서 물속의 나와 함께 빛 열쇠를 건져 냈다.",
    "grantFlag": "v37_key_beyond_mirror",
    "grantFlags": [
     "v37_mirror_light_key",
     "v37_key_beyond_mirror"
    ]
   },
   {
    "gate": 4,
    "id": "v37_g04_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "뒤집힌 천장 산책 쇼",
    "summary": "소용돌이에 휩쓸려 위아래가 뒤집힌 채 천장을 걸어 다니며 물속 친구와 한바탕 웃었다!",
    "bookLine": "뒤집힌 호수에서 천장 산책을 하며 물속 친구와 한바탕 웃었다.",
    "grantFlag": "v37_ceiling_walk_show",
    "grantFlags": [
     "v37_mirror_light_key",
     "v37_ceiling_walk_show"
    ]
   },
   {
    "gate": 4,
    "id": "v37_g04_special",
    "tier": "special",
    "label": "특별",
    "title": "호수의 거꾸로 낚시꾼",
    "summary": "수정 화분으로 화해의 악수를 나누고 빛 열쇠를 낚아 올려, '호수의 거꾸로 낚시꾼' 칭호를 받는다!",
    "bookLine": "거울 보석 호수에서 뒤집힌 낚싯대로 빛 열쇠를 낚아 물속 친구와 친해졌다.",
    "grantFlag": "v37_upside_angler",
    "grantFlags": [
     "v37_mirror_light_key",
     "v37_key_beyond_mirror",
     "v37_upside_angler"
    ]
   },
   {
    "gate": 5,
    "id": "v37_g05_normal",
    "tier": "normal",
    "label": "일반",
    "title": "혼자 떠오른 부유석",
    "summary": "돌판이 혼자 떠오른 이유를 알아내고, 작은 부유석을 받아 무지개 굴절 회랑으로 향한다.",
    "bookLine": "부유석 교차로에서 혼자 떠오른 돌판 너머의 짝꿍을 알아챘다.",
    "grantFlag": "v37_two_steps_together",
    "grantFlags": [
     "v37_two_steps_together"
    ]
   },
   {
    "gate": 5,
    "id": "v37_g05_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "보이지 않는 짝꿍의 도움",
    "summary": "거울 속 열한 번째 나와 같은 박자로 발을 맞춰 보이지 않는 짝꿍의 도움으로 교차로를 건넌다!",
    "bookLine": "보이지 않는 짝꿍과 박자를 맞춰 부유석 교차로를 함께 건넜다.",
    "grantFlag": "v37_invisible_partner_help",
    "grantFlags": [
     "v37_two_steps_together",
     "v37_invisible_partner_help"
    ]
   },
   {
    "gate": 5,
    "id": "v37_g05_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "플로트 등 위 균형 게임",
    "summary": "플로트 등딱지를 미끄럼틀 삼아 둘만의 균형 게임을 즐기며 한참 웃었다!",
    "bookLine": "부유돌거북 플로트의 등 위에서 균형 게임을 하며 교차로를 즐겼다.",
    "grantFlag": "v37_float_turtle_balance",
    "grantFlags": [
     "v37_two_steps_together",
     "v37_float_turtle_balance"
    ]
   },
   {
    "gate": 5,
    "id": "v37_g05_special",
    "tier": "special",
    "label": "특별",
    "title": "교차로의 찰떡 콤비",
    "summary": "뒤집힌 낚싯대로 호흡을 맞춰 교차로를 건너, '교차로의 찰떡 콤비' 칭호를 얻는다!",
    "bookLine": "보이지 않는 짝꿍과 플로트까지 셋이 힘을 합쳐 부유석 교차로를 건넜다.",
    "grantFlag": "v37_crossroad_combo",
    "grantFlags": [
     "v37_two_steps_together",
     "v37_invisible_partner_help",
     "v37_crossroad_combo"
    ]
   },
   {
    "gate": 6,
    "id": "v37_g06_normal",
    "tier": "normal",
    "label": "일반",
    "title": "여덟 번째 무지개 색",
    "summary": "무지개를 가르자 나온 여덟 번째 색을 따라 숨은 문을 찾고, 여덟 빛깔 렌즈를 받아 발광 결정 탑으로 향한다.",
    "bookLine": "무지개 굴절 회랑에서 일곱 빛 너머의 여덟 번째 색을 발견했다.",
    "grantFlag": "v37_eight_color_gate",
    "grantFlags": [
     "v37_eight_color_gate"
    ]
   },
   {
    "gate": 6,
    "id": "v37_g06_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "일곱 성좌의 프리즘 문",
    "summary": "일곱 대륙 성좌의 빛을 하나로 꿰어 숨겨진 프리즘 문을 연다!",
    "bookLine": "일곱 성좌의 빛을 프리즘으로 통과시켜 숨겨진 문을 열었다.",
    "grantFlag": "v37_seven_star_prism_gate",
    "grantFlags": [
     "v37_eight_color_gate",
     "v37_seven_star_prism_gate"
    ]
   },
   {
    "gate": 6,
    "id": "v37_g06_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "리프랙의 색깔 변신 쇼",
    "summary": "얼룩투성이 회랑에서 리프랙과 무지개 색깔 변신 놀이를 하며 웃음이 멈추지 않았다!",
    "bookLine": "흩어진 무지개 빛 속에서 리프랙과 색깔 변신 놀이를 즐겼다.",
    "grantFlag": "v37_lizards_color_show",
    "grantFlags": [
     "v37_eight_color_gate",
     "v37_lizards_color_show"
    ]
   },
   {
    "gate": 6,
    "id": "v37_g06_special",
    "tier": "special",
    "label": "특별",
    "title": "빛을 모은 프리즘 학자",
    "summary": "부유석 프리즘으로 열한 번째 아이의 정체를 밝혀내어, '빛을 모은 프리즘 학자' 칭호를 얻는다!",
    "bookLine": "일곱 성좌의 빛에 여덟 번째 빛을 더해 굴절 회랑의 문을 완전히 열었다.",
    "grantFlag": "v37_light_gathering_scholar",
    "grantFlags": [
     "v37_eight_color_gate",
     "v37_seven_star_prism_gate",
     "v37_light_gathering_scholar"
    ]
   },
   {
    "gate": 7,
    "id": "v37_g07_normal",
    "tier": "normal",
    "label": "일반",
    "title": "깜빡이는 탑의 손맞댐",
    "summary": "탑이 깜빡이는 순간을 노려 거울 너머 아이와 손끝을 맞대고, 그림자 손전등을 받아 마력 수정 코어로 향한다.",
    "bookLine": "발광 결정 탑이 깜빡이는 순간 거울 너머 아이와 손끝을 맞댔다.",
    "grantFlag": "v37_touching_fingertips",
    "grantFlags": [
     "v37_touching_fingertips"
    ]
   },
   {
    "gate": 7,
    "id": "v37_g07_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "거울 너머 체온의 기억",
    "summary": "손이 맞닿은 자리에서 느낀 따뜻한 체온을 오래도록 기억한다!",
    "bookLine": "거울 너머 손끝에서 느낀 체온을 오래도록 기억하게 되었다.",
    "grantFlag": "v37_warmth_memory",
    "grantFlags": [
     "v37_touching_fingertips",
     "v37_warmth_memory"
    ]
   },
   {
    "gate": 7,
    "id": "v37_g07_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "거울 안쪽 1일 체험",
    "summary": "빛이 꺼진 틈에 거울 안쪽으로 빨려 들어가 또 다른 나와 하루 종일 공놀이를 하며 놀았다!",
    "bookLine": "빛이 꺼진 틈에 거울 안쪽을 여행하며 또 다른 나와 놀았다.",
    "grantFlag": "v37_inside_mirror_day_trip",
    "grantFlags": [
     "v37_touching_fingertips",
     "v37_inside_mirror_day_trip"
    ]
   },
   {
    "gate": 7,
    "id": "v37_g07_special",
    "tier": "special",
    "label": "특별",
    "title": "결정 탑의 시간 악수",
    "summary": "여덟 빛깔 렌즈로 옛 빛 기록을 비춰 완벽한 시간 악수를 나눠, '결정 탑의 시간 악수' 칭호를 얻는다!",
    "bookLine": "결정 탑의 깜빡임에 맞춰 거울 너머의 나와 완벽한 시간 악수를 나눴다.",
    "grantFlag": "v37_clocktower_time_handshake",
    "grantFlags": [
     "v37_touching_fingertips",
     "v37_warmth_memory",
     "v37_clocktower_time_handshake"
    ]
   },
   {
    "gate": 8,
    "id": "v37_g08_normal",
    "tier": "normal",
    "label": "일반",
    "title": "반 박자 앞선 심장",
    "summary": "동굴 심장 수정과 박자를 맞춰 대전의 봉인을 열고, 두근두근 결정을 받아 은은한 보석 휴식처로 향한다.",
    "bookLine": "마력 수정 코어가 반 박자 앞서 뛰는 이유를 알아내고 박자를 맞췄다.",
    "grantFlag": "v37_hall_seal_open",
    "grantFlags": [
     "v37_hall_seal_open"
    ]
   },
   {
    "gate": 8,
    "id": "v37_g08_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "열린 대전의 공명",
    "summary": "제자리 박자와 합주로 코어를 울려 크리스털 대전의 봉인을 활짝 연다!",
    "bookLine": "코어와 심장 박자를 맞춰 크리스털 대전의 봉인을 열었다.",
    "grantFlag": "v37_hall_resonance_open",
    "grantFlags": [
     "v37_hall_seal_open",
     "v37_hall_resonance_open"
    ]
   },
   {
    "gate": 8,
    "id": "v37_g08_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "거미 코어와 박자 춤",
    "summary": "박자가 엇갈린 김에 광물거미 코어와 여덟 다리 박자 춤을 추며 대전 문을 열었다!",
    "bookLine": "광물거미 코어와 엉뚱한 박자 춤을 추며 대전 문을 열었다.",
    "grantFlag": "v37_spider_core_dance",
    "grantFlags": [
     "v37_hall_seal_open",
     "v37_spider_core_dance"
    ]
   },
   {
    "gate": 8,
    "id": "v37_g08_special",
    "tier": "special",
    "label": "특별",
    "title": "코어와 호흡한 탐험가",
    "summary": "그림자 손전등으로 두 핵심 기억을 겹쳐 코어를 공명시켜, '코어와 호흡한 탐험가' 칭호를 얻는다!",
    "bookLine": "동굴 심장 수정과 호흡을 맞춰 대전으로 향하는 마지막 문을 열었다.",
    "grantFlag": "v37_core_breather",
    "grantFlags": [
     "v37_hall_seal_open",
     "v37_hall_resonance_open",
     "v37_core_breather"
    ]
   },
   {
    "gate": 9,
    "id": "v37_g09_normal",
    "tier": "normal",
    "label": "일반",
    "title": "따뜻한 여분의 베개",
    "summary": "오팔 곁에서 따뜻한 여분의 베개로 쉬며 마음을 다독이고, 온기 품은 베개를 받아 영롱한 크리스털 대전으로 향한다.",
    "bookLine": "은은한 보석 휴식처에서 오팔과 함께 따뜻한 여분의 베개로 쉬었다.",
    "grantFlag": "v37_tomorrow_cheer_letter",
    "grantFlags": [
     "v37_tomorrow_cheer_letter"
    ]
   },
   {
    "gate": 9,
    "id": "v37_g09_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "내일의 내가 쓴 응원",
    "summary": "베갯잇 밑에서 내일의 내가 쓴 응원 편지를 발견한다!",
    "bookLine": "베갯잇 밑에서 내일의 내가 남긴 응원 편지를 발견했다.",
    "grantFlag": "v37_tomorrow_cheer_written",
    "grantFlags": [
     "v37_tomorrow_cheer_letter",
     "v37_tomorrow_cheer_written"
    ]
   },
   {
    "gate": 9,
    "id": "v37_g09_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "오팔과 보석 이불 낮잠",
    "summary": "보석 등불이 꺼진 틈에 오팔의 껍질 이불 아래서 포근한 낮잠과 자장가를 즐겼다!",
    "bookLine": "오팔의 보석 이불 아래서 포근한 낮잠과 함께 자장가를 들었다.",
    "grantFlag": "v37_opal_crystal_blanket_nap",
    "grantFlags": [
     "v37_tomorrow_cheer_letter",
     "v37_opal_crystal_blanket_nap"
    ]
   },
   {
    "gate": 9,
    "id": "v37_g09_special",
    "tier": "special",
    "label": "특별",
    "title": "가장 빛나는 휴식",
    "summary": "세 단서를 베갯잇에 올려 응원 편지를 열고 오팔과 함께 읽어, '가장 빛나는 휴식'을 얻는다!",
    "bookLine": "오팔과 함께 내일의 응원을 읽고 가장 빛나는 휴식을 얻었다.",
    "grantFlag": "v37_brightest_rest",
    "grantFlags": [
     "v37_tomorrow_cheer_letter",
     "v37_tomorrow_cheer_written",
     "v37_brightest_rest"
    ]
   },
   {
    "gate": 10,
    "id": "v37_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "열한 번째 왕좌의 비밀",
    "summary": "의자 열 개 뒤에 숨은 열한 번째 왕좌를 열고, 열한 번째 왕좌와 대륙 열쇠 30 첫 여행자의 육성 수정을 받는다!",
    "bookLine": "영롱한 크리스털 대전에서 열한 번째 왕좌의 숨은 비밀을 열었다.",
    "grantFlag": "v37_eleventh_throne_truth",
    "grantFlags": [
     "v37_eleventh_throne_truth"
    ]
   },
   {
    "gate": 10,
    "id": "v37_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[핵심 단서 3] 첫 여행자의 육성 편지",
    "summary": "(진 엔딩): 열두 번째 의자의 메아리 속에서 첫 번째 여행자의 마지막 육성 편지를 온전히 듣는다—\"정령의 세계로 가서 외로웠던 안개바람의 진짜 이름을 물어봐 줘!\"",
    "bookLine": "열두 번째 의자의 메아리로 첫 번째 여행자의 마지막 육성 편지를 온전히 들었다.",
    "grantFlag": "v37_first_traveler_voice_letter",
    "grantFlags": [
     "v37_eleventh_throne_truth",
     "v37_first_traveler_voice_letter"
    ]
   },
   {
    "gate": 10,
    "id": "v37_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "사슴 크리스와 왕좌 숨바꼭질",
    "summary": "데굴데굴 구른 왕좌 덕분에 크리스와 숨바꼭질을 하며 숨은 의자의 비밀을 유쾌하게 찾았다!",
    "bookLine": "크리스와 왕좌 숨바꼭질을 하며 숨은 의자의 비밀을 재미있게 찾았다.",
    "grantFlag": "v37_deer_throne_hide_seek",
    "grantFlags": [
     "v37_eleventh_throne_truth",
     "v37_deer_throne_hide_seek"
    ]
   },
   {
    "gate": 10,
    "id": "v37_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[38장 연결] 도망친 파란 물방울",
    "summary": "두 기억의 빛을 왕좌 거울에 비추자 빛의 나비가 탄생해 도망친 파란 물방울을 쫓아 날아올랐고, 동굴 너머 하얀 정령의 세계가 활짝 열렸다!\n드디어 외로웠던 안개바람의 진짜 이름을 묻고 화해하는 무대—8성좌 3번 테마 27 정령의 세계의 문이 열린다!",
    "bookLine": "왕좌의 거울에서 빛의 나비를 깨워 도망친 파란 물방울이 있는 정령의 세계로 향했다.",
    "grantFlag": "v37_fleeing_blue_drop",
    "grantFlags": [
     "v37_eleventh_throne_truth",
     "v37_first_traveler_voice_letter",
     "v37_fleeing_blue_drop"
    ]
   }
  ],
  "themeEndings": [
   {
    "id": "v37_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "열한 번째 왕좌의 비밀",
    "summary": "의자 열 개 뒤에 숨은 열한 번째 왕좌를 열고, 열한 번째 왕좌와 대륙 열쇠 30 첫 여행자의 육성 수정을 받는다!",
    "bookLine": "영롱한 크리스털 대전에서 열한 번째 왕좌의 숨은 비밀을 열었다.",
    "grantFlag": "v37_eleventh_throne_truth"
   },
   {
    "id": "v37_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[핵심 단서 3] 첫 여행자의 육성 편지",
    "summary": "(진 엔딩): 열두 번째 의자의 메아리 속에서 첫 번째 여행자의 마지막 육성 편지를 온전히 듣는다—\"정령의 세계로 가서 외로웠던 안개바람의 진짜 이름을 물어봐 줘!\"",
    "bookLine": "열두 번째 의자의 메아리로 첫 번째 여행자의 마지막 육성 편지를 온전히 들었다.",
    "grantFlag": "v37_first_traveler_voice_letter"
   },
   {
    "id": "v37_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "사슴 크리스와 왕좌 숨바꼭질",
    "summary": "데굴데굴 구른 왕좌 덕분에 크리스와 숨바꼭질을 하며 숨은 의자의 비밀을 유쾌하게 찾았다!",
    "bookLine": "크리스와 왕좌 숨바꼭질을 하며 숨은 의자의 비밀을 재미있게 찾았다.",
    "grantFlag": "v37_deer_throne_hide_seek"
   },
   {
    "id": "v37_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[38장 연결] 도망친 파란 물방울",
    "summary": "두 기억의 빛을 왕좌 거울에 비추자 빛의 나비가 탄생해 도망친 파란 물방울을 쫓아 날아올랐고, 동굴 너머 하얀 정령의 세계가 활짝 열렸다!\n드디어 외로웠던 안개바람의 진짜 이름을 묻고 화해하는 무대—8성좌 3번 테마 27 정령의 세계의 문이 열린다!",
    "bookLine": "왕좌의 거울에서 빛의 나비를 깨워 도망친 파란 물방울이 있는 정령의 세계로 향했다.",
    "grantFlag": "v37_fleeing_blue_drop"
   }
  ],
  "titles": [
   {
    "key": "friend",
    "label": "크리스털 동굴 친구들의 단짝",
    "cond": "신뢰 4 이상 · 위험·비밀 거점 2곳 이상 성공",
    "line": "수정 빛 입구부터 영롱한 크리스털 대전까지, 크리스털 동굴 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "guide",
    "label": "크리스털 동굴 지도꾼",
    "cond": "위험·비밀 거점 4곳 이상 성공",
    "line": "보랏빛 수정 터널 옆 메아리 보관 상자부터 마력 수정 코어 옆 박자 보관 창고까지, 크리스털 동굴의 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "silly",
    "label": "수정 반짝 폭소 대장",
    "cond": "엉뚱 엔딩 3개 이상 · 해프닝 다수",
    "line": "수정 신발 미끄럼부터 수정 나비 꽃가루 비행·거미 코어 박자 춤까지, 온 크리스털 동굴을 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "첫 여행자의 육성 수정을 받은 크리스털 친구",
    "cond": "기본 완주",
    "line": "영롱한 크리스털 대전에서 첫 여행자의 육성 수정을 받고, 제8성좌 〈거울의 별〉 두 번째 별을 밝혀낸 크리스털 동굴의 친구."
   }
  ],
  "wounds": [
   {
    "key": "crystal_glare_sneeze",
    "name": "수정 눈부심 재채기",
    "line": "수정 빛이 눈을 간질여 재채기가 터졌다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "mirror_floor_slip",
    "name": "거울 바닥 미끄럼",
    "line": "매끈한 수정 바닥에 발이 미끄러졌다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "crystal_shard_bump",
    "name": "수정 조각에 툭",
    "line": "튀어 오른 수정 조각에 정강이를 톡 맞았다. 다음 주사위마다 보정 −1."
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
    "place": "수정 빛 입구",
    "x": 300,
    "y": 870,
    "marker": "isle_crystal_light_entrance.webp"
   },
   {
    "no": 2,
    "place": "보랏빛 수정 터널",
    "x": 110,
    "y": 560,
    "marker": "isle_violet_crystal_tunnel.webp"
   },
   {
    "no": 3,
    "place": "공중 수정 정원",
    "x": 340,
    "y": 390,
    "marker": "isle_sky_crystal_garden.webp"
   },
   {
    "no": 4,
    "place": "거울 보석 호수",
    "x": 590,
    "y": 780,
    "marker": "isle_mirror_jewel_lake.webp"
   },
   {
    "no": 5,
    "place": "부유석 교차로",
    "x": 880,
    "y": 850,
    "marker": "isle_floating_stone_crossroad.webp"
   },
   {
    "no": 6,
    "place": "무지개 굴절 회랑",
    "x": 1100,
    "y": 760,
    "marker": "isle_rainbow_refraction_hall.webp"
   },
   {
    "no": 7,
    "place": "발광 결정 탑",
    "x": 500,
    "y": 200,
    "marker": "isle_luminous_crystal_tower.webp"
   },
   {
    "no": 8,
    "place": "마력 수정 코어",
    "x": 1250,
    "y": 470,
    "marker": "isle_mana_crystal_core.webp"
   },
   {
    "no": 9,
    "place": "은은한 보석 휴식처",
    "x": 1440,
    "y": 720,
    "marker": "isle_soft_jewel_resting_spot.webp"
   },
   {
    "no": 10,
    "place": "영롱한 크리스털 대전",
    "x": 850,
    "y": 560,
    "marker": "isle_radiant_crystal_hall.webp"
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
    "name": "보랏빛 수정 터널 옆 메아리 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 200,
    "y": 720,
    "needText": "동료 비올라와 함께",
    "intro": "보랏빛 수정 터널 옆, 맑은 메아리가 잔뜩 담긴 작은 수정 상자가 숨어 있다. 비올라가 꼬리 끝으로 상자 뚜껑을 톡톡 두드리며 \"여기 봐! 내가 모아 둔 옛 메아리와 쪽지가 든 상자야. 내가 소리를 잠깐 죽여 줄 테니, 같이 열어 보자!\" 하고 속삭인다.",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 수정 향이 밴 쪽지를 꺼냈다. 「공중 정원의 꽃들은 빈자리 하나를 비워 둔 채 웃는다. 이슬 자국은 내일의 바람을 닮은 숨이 닿은 자리부터 반짝인다. 꽃잎을 스치면 진짜 편지로 가는 길이 드러난다」고 적혀 있다!",
     "clue": "tunnel_echo_note",
     "clueLabel": "보랏빛 수정 터널 옆 메아리 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 메아리가 한꺼번에 쏟아져 비올라와 함께 귀를 막고 빙글빙글 돌았다.",
     "lantern": -1
    },
    "need": {
     "companion": 2,
     "why": "동료 비올라와 함께해야 열려요 (37-02에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b2",
    "after": 3,
    "name": "공중 수정 정원 아래 이슬 보관 항아리",
    "kind": "risk",
    "icon": "⚠",
    "x": 170,
    "y": 250,
    "needText": "공중 수정 화분 또는 등불 1",
    "intro": "공중 수정 정원 아래, 이슬을 받아 두는 작은 항아리와 꽃가루 주머니가 놓인 보관 창고가 숨어 있다. 공중 수정 화분을 꺼내 이슬을 적시면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "공중 수정 화분",
    "bonusIf": {
     "item": "adv_37_03_floating_crystal_planter",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 이슬 향이 밴 쪽지를 찾았다. 「거울 보석 호수의 위아래는 정확히 뒤집혀 있다. 물속 별자리는 거꾸로 떠 있고, 낚싯바늘이 위로 뜨면 물속 친구가 줄을 대신 당겨 준다. 호수의 축을 돌리면 빛 열쇠가 코앞에 닿는다」고 적혀 있다!",
     "clue": "garden_dew_note",
     "clueLabel": "공중 수정 정원 아래 이슬 보관 항아리의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "항아리 속 이슬이 와르르 쏟아져 꽃가루 범벅이 되며 미끄러졌다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_37_03_floating_crystal_planter"
      },
      {
       "lantern": 1
      }
     ],
     "why": "공중 수정 화분 또는 등불 1이 필요해요"
    }
   },
   {
    "id": "b3",
    "after": 4,
    "name": "거울 보석 호수 옆 반사 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 430,
    "y": 640,
    "needText": "등불 1을 태워 입장",
    "intro": "거울 보석 호수 옆, 반사된 빛 조각과 오래된 수정 거울이 쌓인 작은 창고. 안쪽이 캄캄하다. 등불을 기울이며 들어간다.",
    "target": 5,
    "bonus": 1,
    "bonusFrom": "등불의 온기",
    "costLantern": 1,
    "success": {
     "text": "창고 구석에서 물 향이 나는 쪽지를 찾았다. 「부유석 교차로의 돌판은 둘이 밟아야 뜬다. 반대편 거울 속 아이가 반 박자 먼저 무게를 실어 주면 수평이 잡힌다. 짝꿍의 발이 내려앉는 박자를 세어 '하나, 둘!' 하고 내디디면 끝까지 건넌다」고 적혀 있다!",
     "clue": "lake_reflection_note",
     "clueLabel": "거울 보석 호수 옆 반사 보관 창고의 쪽지",
     "lantern": 1
    },
    "fail": {
     "text": "수정 거울 조각이 와르르 쏟아져 물보라와 함께 미끄러졌다.",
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
    "name": "부유석 교차로 아래 수정 그늘 쉼터",
    "kind": "rest",
    "icon": "♨",
    "x": 650,
    "y": 540,
    "needText": "언제든",
    "intro": "부유석 교차로 옆, 둥실 떠 있는 돌판이 시원한 그늘을 드리운 아늑한 쉼터. 부유돌거북 플로트가 등딱지를 기울이며 \"여기 앉아 숨을 고르세요! 무지개 굴절 회랑까지는 수정 계단이 한참 남았답니다—\" 하고 자리를 권한다.",
    "rest": {
     "text": "수정 그늘에 걸터앉으니 돌판 사이로 서늘한 바람이 잔잔히 불어와 지친 숨이 편안해진다. 등불이 다시 환해졌다.",
     "lantern": 1,
     "hp": 1,
     "label": "부유석 교차로 아래 수정 그늘 쉼터에서 한숨 (등불 +1 · 체력 +1)"
    },
    "need": {}
   },
   {
    "id": "b5",
    "after": 6,
    "name": "무지개 굴절 회랑 뒤편 여덟 빛 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 1230,
    "y": 880,
    "needText": "동료 리프랙과 함께",
    "intro": "무지개 굴절 회랑 뒤편, 여덟 빛깔 조각과 옛 프리즘이 담긴 작은 상자가 숨어 있다. 리프랙이 꼬리로 상자 위를 살랑 쓸며 \"여기 봐! 내가 아껴 둔 여덟 빛 조각과 옛 쪽지가 든 상자야. 내가 빛을 잠깐 한 줄로 모아 줄 테니, 같이 열어 보자!\" 하고 웃는다.",
    "target": 4,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 무지개 향이 밴 쪽지를 꺼냈다. 「발광 결정 탑은 숨 쉬듯 세 박자마다 깜빡인다. 빛이 사그라지는 찰나에만 거울 너머 아이의 손이 보인다. 그림자 손전등으로 신호를 보내면 차가운 유리 너머로 따뜻한 체온이 전해진다」고 적혀 있다!",
     "clue": "corridor_prism_note",
     "clueLabel": "무지개 굴절 회랑 뒤편 여덟 빛 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 여덟 빛 조각이 폴짝 튀어 리프랙과 함께 무지개 얼룩투성이가 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 6,
     "why": "동료 리프랙과 함께해야 열려요 (37-06에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b6",
    "after": 8,
    "name": "마력 수정 코어 옆 박자 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 1350,
    "y": 320,
    "needText": "두근두근 결정 또는 등불 1",
    "intro": "마력 수정 코어 옆, 두근거리는 결정 조각과 오래된 맥박 기록이 쌓인 작은 창고가 숨어 있다. 두근두근 결정을 코어에 가까이 대면 문이 맑게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "두근두근 결정",
    "bonusIf": {
     "item": "adv_37_08_pitapat_crystal",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 심장 향이 밴 쪽지를 찾았다. 「은은한 보석 휴식처의 베갯잇 밑에는 내일의 네가 남긴 응원 편지가 숨어 있다. 입김 없는 틈·거울 친구의 인사·거울 속 빛 열쇠 세 단서를 나란히 올리면 편지 봉투가 고개를 내민다」고 적혀 있다!",
     "clue": "core_beat_note",
     "clueLabel": "마력 수정 코어 옆 박자 보관 창고의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "두근거리는 결정 조각이 와르르 쏟아져 발등을 콕 찧었다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_37_08_pitapat_crystal"
      },
      {
       "lantern": 1
      }
     ],
     "why": "두근두근 결정 또는 등불 1이 필요해요"
    }
   }
  ],
  "mapshop": null,
  "titleRules": [
   {
    "key": "guide",
    "label": "크리스털 동굴 지도꾼",
    "check": {
     "branchSuccess": 4
    },
    "line": "보랏빛 수정 터널 옆 메아리 보관 상자부터 마력 수정 코어 옆 박자 보관 창고까지, 크리스털 동굴의 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "friend",
    "label": "크리스털 동굴 친구들의 단짝",
    "check": {
     "trust": 4,
     "branchSuccess": 2
    },
    "line": "수정 빛 입구부터 영롱한 크리스털 대전까지, 크리스털 동굴 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "silly",
    "label": "수정 반짝 폭소 대장",
    "check": {
     "quirkyEndings": 3
    },
    "line": "수정 신발 미끄럼부터 수정 나비 꽃가루 비행·거미 코어 박자 춤까지, 온 크리스털 동굴을 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "첫 여행자의 육성 수정을 받은 크리스털 친구",
    "check": {},
    "line": "영롱한 크리스털 대전에서 첫 여행자의 육성 수정을 받고, 제8성좌 〈거울의 별〉 두 번째 별을 밝혀낸 크리스털 동굴의 친구."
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
   "saveKey": "angae_theme37_v1",
   "mapshopKey": null,
   "rareClues": [
    "tunnel_echo_note",
    "garden_dew_note",
    "lake_reflection_note",
    "corridor_prism_note",
    "core_beat_note"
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
  "base": "themes/37/img/",
  "have": [
   "climax_37_10.webp",
   "cover.webp",
   "isle_crystal_light_entrance.webp",
   "isle_floating_stone_crossroad.webp",
   "isle_luminous_crystal_tower.webp",
   "isle_mana_crystal_core.webp",
   "isle_mirror_jewel_lake.webp",
   "isle_radiant_crystal_hall.webp",
   "isle_rainbow_refraction_hall.webp",
   "isle_sky_crystal_garden.webp",
   "isle_soft_jewel_resting_spot.webp",
   "isle_violet_crystal_tunnel.webp",
   "keeper_37_01.webp",
   "keeper_37_02.webp",
   "keeper_37_03.webp",
   "keeper_37_04.webp",
   "keeper_37_05.webp",
   "keeper_37_06.webp",
   "keeper_37_07.webp",
   "keeper_37_08.webp",
   "keeper_37_09.webp",
   "keeper_37_10.webp",
   "souv_37_01.webp",
   "souv_37_02.webp",
   "souv_37_03.webp",
   "souv_37_04.webp",
   "souv_37_05.webp",
   "souv_37_06.webp",
   "souv_37_07.webp",
   "souv_37_08.webp",
   "souv_37_09.webp",
   "souv_37_10.webp"
  ],
  "slots": {
   "cover": "cover.webp",
   "keeper": [
    "keeper_37_01.webp",
    "keeper_37_02.webp",
    "keeper_37_03.webp",
    "keeper_37_04.webp",
    "keeper_37_05.webp",
    "keeper_37_06.webp",
    "keeper_37_07.webp",
    "keeper_37_08.webp",
    "keeper_37_09.webp",
    "keeper_37_10.webp"
   ],
   "item": [
    "souv_37_01.webp",
    "souv_37_02.webp",
    "souv_37_03.webp",
    "souv_37_04.webp",
    "souv_37_05.webp",
    "souv_37_06.webp",
    "souv_37_07.webp",
    "souv_37_08.webp",
    "souv_37_09.webp",
    "souv_37_10.webp"
   ],
   "marker": [
    "isle_crystal_light_entrance.webp",
    "isle_violet_crystal_tunnel.webp",
    "isle_sky_crystal_garden.webp",
    "isle_mirror_jewel_lake.webp",
    "isle_floating_stone_crossroad.webp",
    "isle_rainbow_refraction_hall.webp",
    "isle_luminous_crystal_tower.webp",
    "isle_mana_crystal_core.webp",
    "isle_soft_jewel_resting_spot.webp",
    "isle_radiant_crystal_hall.webp"
   ],
   "climax": "climax_37_10.webp",
   "mapshopBg": null,
   "npc": [],
   "pieces": []
  }
 }
};
