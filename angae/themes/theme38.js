/* 별빛 항해록 테마팩 · slot 38 · 정본 27 spirit_world 「정령의 세계」 《파란색이 숨은 곳과 안개바람의 이름》 (제8성좌 〈거울의 별〉 3/5장) — 원문 무수정 · 규칙 층만 부가 */
/* schema angae.theme-pack/v1 · 빌드: work/beta_adventure_theme38_build/build_theme38.py · 검증: tools/validate_theme_pack.py */
(window.ANGAE_THEMES = window.ANGAE_THEMES || {})['38'] = {
 "schema": "angae.theme-pack/v1",
 "meta": {
  "schema": "angae.theme-pack/v1",
  "slot": "38",
  "themeNo": "27",
  "themeKey": "spirit_world",
  "constellationId": "constellation_08_mirror",
  "constellationName": "제8성좌 〈거울의 별〉",
  "constellationOrder": 3,
  "chapterLabel": "제38장",
  "label": "정령의 세계",
  "chapterTitle": "파란색이 숨은 곳과 안개바람의 이름",
  "hook": "2장 크리스털 대전에서 날아오른 빛의 나비를 따라 들어선 하얀 정령의 세계. 그런데 밤길을 밝히던 발광 버섯들이 전부 새하얗게 바래 버렸고, 무지개 안개 다리에서는 파란 줄만 쏙 빠져 여섯 색으로 흔들리고 있다! 심지어 연못 바닥엔 파란 창문이 열려 있고, 노랫소리 폭포는 파랑의 독창 차례마다 뚝 멈춰 버린다. 파란색은 대체 왜 정령의 세계에서 가출해 버렸고, 여덟 대륙을 덮었던 낡은 안개바람의 진짜 이름은 무엇일까?",
  "hook51": "하얀 정령의 세계에서 파란색이 몽땅 가출했어! 발광 버섯은 새하얗게 바랬고, 무지개 안개 다리는 파란 줄만 빠져 여섯 색으로 흔들려. 대체 파랑은 어디로 간 걸까?",
  "worldKey": "arc8_key_morning_mist_bottle",
  "worldKeyName": "맑아진 아침 안개병",
  "derivedWorldKey": null,
  "constellationOnClear": null,
  "prev": {
   "slot": "37",
   "themeNo": "37",
   "label": "크리스털 동굴",
   "chapterTitle": "거울 속의 열한 번째 나"
  },
  "next": {
   "slot": "39",
   "themeNo": "39",
   "label": "음악 왕국",
   "chapterTitle": "한 박자짜리 도둑과 마흔 화음의 밤",
   "teaser": "어디선가 마흔 개의 악기가 첫 박자를 맞추는 소리가 들려온다—「제8성좌 〈거울의 별〉 네 번째 항로가 깨어나고 있어!」 4번 테마 39 음악 왕국 《한 박자짜리 도둑과 마흔 화음의 밤》의 문이 열린다!"
  },
  "source": "P8_27_spirit_world_raw.md (345줄) · 27_spirit_world.json (R02 rev2)",
  "saveKey": "angae_theme38_v1",
  "mapshopKey": null,
  "tone": {
   "accent": "#4a7fb5",
   "glow": "#d6f0ff"
  },
  "copy": {
   "coverTitleHtml": "파란색이 숨은 곳과<br>안개바람의 이름",
   "finalPlace": "음악 왕국",
   "titleWord": "정령의 세계 칭호",
   "badTitles": {
    "lantern": "꺼져 가는 발광 버섯 등불",
    "hp": "지친 정령의 세계 여행자"
   },
   "companionHint": "동료가 함께할수록 주사위 성공 가능성이 높아져요 (최대 2명). 27-10 히든 대결말은 동료 4명 이상 · 위험 거점 성공 2회 이상 · 마음 거울 숨은 성향이 조건이에요.",
   "revoyageLabel": "재탐험 (정령의 세계를 다시 걷기)",
   "voyageWord": "탐험"
  }
 },
 "gates": [
  {
   "no": 1,
   "id": "g01",
   "gateId": "spirit_world/unit_01",
   "place": "발광 버섯 길목",
   "title": "하얗게 바랜 파란 버섯과 물방울 속 창문",
   "genre": "조사·빛 · 유리꽃 렌즈 추적",
   "link": "arc8_key_voice_crystal 또는 adv_37_10_eleventh_throne (2장 첫 여행자의 육성 수정 / 열한 번째 왕좌)",
   "keeper": {
    "name": "발광달팽이 글림",
    "short": "글림",
    "img": "keeper_27_01.webp"
   },
   "souvenir": {
    "name": "버섯길 손전등",
    "id": "adv_27_01_mushroom_path_lantern",
    "img": "souv_27_01.webp"
   },
   "marker": "isle_glowing_mushroom_path.webp",
   "map": [
    150,
    640
   ],
   "view": [
    0,
    58,
    1.9
   ],
   "narration": "밤길을 밝히던 발광 버섯들이 전부 새하얗게 바래 버린 '발광 버섯 길목'. 발광달팽이 글림이 깜빡이는 더듬이로 어두운 길을 가리키며 조심스레 말을 건넨다.",
   "keeperLine": {
    "speaker": "글림",
    "note": "",
    "text": "\"파란 빛이 밤마다 한 방울씩 도망쳐 버렸어. 유리꽃 렌즈로 거꾸로 비춰 보면 도망친 물방울 속에 뭐가 있는지 보일 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "유리꽃 렌즈를 들어 도망치는 파란 물방울을 거꾸로 비춰 본다",
     "result": "렌즈 속 물방울 안에 쌀알만 한 파란 창문이 보이고, 작은 정령이 그 창을 정성껏 닦고 있다!",
     "marker": "(+1, 단서: d27_g1_glass_lens)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "글림에게 파란 빛이 언제부터 도망치기 시작했는지 다정히 살핀다",
     "result": "글림의 더듬이가 축 처진다. \"안개가 무지개 다리를 덮은 날부터야. 파랑이 지쳐서 숨어 버렸나 봐.\"",
     "marker": "(+1, 단서: d27_g1_grim_tale)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "길가의 파란 버섯 하나를 두 손으로 감싸 따뜻한 입김을 불어 넣는다",
     "result": "입김에 버섯이 파란빛을 한 번 반짝이더니, 안쪽에서 작은 물방울이 튀어나와 너를 올려다본다!",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "버섯길 손전등의 빛을 거울처럼 꺾어 물방울의 안쪽을 비춘다",
     "result": "빛이 꺾여 물방울 속을 비추자 파란 창문 틈으로 '도와줘' 하는 작은 손짓이 보인다!",
     "marker": "(+1, 단서: d27_g1_bent_light)"
    }
   ],
   "memory": {
    "cond": "첫 여행자의 육성 수정 또는 열한 번째 왕좌",
    "text": "2장에서 받은 첫 여행자의 육성 수정과 열한 번째 왕좌의 빛으로 어둠을 비춘다! 빛의 나비 한 마리가 나타나 길을 비추며 알려 준다—\"저 물방울 속 정령이 안개바람의 친구야!\" (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_voice_crystal"
       }
      },
      {
       "has": {
        "scope": "world",
        "id": "adv_37_10_eleventh_throne"
       }
      }
     ],
     "why": "첫 여행자의 육성 수정 또는 열한 번째 왕좌 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 버섯 길목의 빛이 \"깜빡!\" 꺼져 앞이 캄캄해졌다! 글림이 길옆 발광 버섯 집광 석판을 가리키며 외친다. \"집광 석판을 켜야 버섯 길목이 다시 밝아져! 석판의 빛과 생물·과학 상식 인증 한 문제만 얼른 풀어 줘!\"",
    "success": "환—! 버섯들이 파란빛을 되찾으며 길목 양옆으로 파란 등불이 켜졌고, 반딧불이 연못 쪽 길이 활짝 열렸다! (주사위 +2)",
    "fail": "버섯들이 장난을 치며 불을 껐다 켰다 했고, 글림이 깜빡이는 리듬에 맞춰 춤을 추자 너도 따라 추며 한바탕 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "물방울 속 파란 창문 뒤로 작은 정령의 얼굴이 보인다! 근처 반딧불이 연못 쪽에서 파란 물결이 찰랑 빛나고 있다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·초점",
     "label": "유리꽃 렌즈를 조심히 회전시켜 도망치는 파란 물방울을 정확히 비춘다 → 렌즈 초점이 맞자 물방울이 멈춰 서고, 안쪽 작은 정령이 고개를 끄덕이듯 창문을 활짝 연다!",
     "dice": false,
     "route": "r27_focus_drop",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 가벼운 첫 달팽이 껍질 추적!",
     "label": "글림의 껍질 위에 올라타 파란 물방울을 따라가 본다!",
     "dice": true,
     "route": "",
     "success": "글림이 빠르게 미끄러져 물방울을 따라잡자 물방울이 손안에 포근히 내려앉았다!",
     "fail": "글림이 데구르 굴러떨어졌는데 물방울이 소매에 톡 앉아 작은 집 무늬가 번지며 둘 다 깔깔 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·입김",
     "label": "글림과 함께 하얀 버섯에 손을 대고 파란빛을 하나씩 불어 넣는다 → 길목 전체가 별빛 길로 변한다!",
     "dice": false,
     "route": "r27_blow_color",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "글림이 버섯길 손전등을 더듬이로 밀며 묻는다. \"누군가 지쳐서 빛을 잃었을 때, 너라면 어떻게 도와줄래?\"",
    "question": "누군가 지쳐서 빛을 잃었을 때, 너라면 어떻게 도와줄래?",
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
     "hidden": "글림의 더듬이가 기분 좋게 ‘반짝’ 빛났어. ‘지쳐 숨은 파랑을 먼저 헤아렸네. 버섯들이 발밑에 파란 꽃길을 피워 냈어.’",
     "special": "글림이 껍질을 ‘부르르’ 흔들며 외쳤어! ‘도망치는 빛을 끝까지 쫓아갔구나!’ 정령 길의 첫 등불이 네 손끝에서 환하게 켜졌어.",
     "normal": "‘도망치는 빛을 가만히 비춰 보는 눈이 다정하네.’ 글림이 조심스레 더듬이를 너에게 댔어."
    }
   },
   "endings": [
    {
     "id": "v27_g01_normal",
     "tier": "normal",
     "label": "일반",
     "title": "하얘진 파란 버섯",
     "summary": "유리꽃 렌즈로 물방울 속 작은 정령을 찾아 버섯 길목의 파란빛을 되찾고, 버섯길 손전등을 받아 반딧불이 연못으로 출발한다.",
     "bookLine": "발광 버섯 길목에서 하얗게 바랜 파란빛이 도망친 까닭을 찾아냈다.",
     "grantFlag": "v27_home_in_droplet",
     "grantFlags": [
      "v27_home_in_droplet"
     ]
    },
    {
     "id": "v27_g01_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "물방울 속 파란 창문",
     "summary": "파란 물방울 안에서 작은 창문을 닦고 있는 정령을 발견한다!",
     "bookLine": "도망친 파란 물방울 속에서 조그마한 파란 창문과 정령을 발견했다.",
     "grantFlag": "v27_blue_window_in_drop",
     "grantFlags": [
      "v27_home_in_droplet",
      "v27_blue_window_in_drop"
     ]
    },
    {
     "id": "v27_g01_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "소매에 번진 작은 집",
     "summary": "파란 물방울이 소매에 튀어 작은 정령의 집 무늬가 번진 덕분에 글림과 한바탕 웃었다!",
     "bookLine": "튀어 오른 파란 물방울 덕에 소매에 작은 정령의 집 무늬가 생겼다.",
     "grantFlag": "v27_sleeve_small_house",
     "grantFlags": [
      "v27_home_in_droplet",
      "v27_sleeve_small_house"
     ]
    },
    {
     "id": "v27_g01_special",
     "tier": "special",
     "label": "특별",
     "title": "정령 길의 첫 등불",
     "summary": "빛의 나비 안내로 물방울 속 정령과 인사하고 하얀 버섯에 파란빛을 되돌려, '정령 길의 첫 등불'을 밝힌다!",
     "bookLine": "버섯길의 파란빛을 모두 되찾아 정령의 세계 첫 등불을 밝혔다.",
     "grantFlag": "v27_spirit_path_first_lamp",
     "grantFlags": [
      "v27_home_in_droplet",
      "v27_blue_window_in_drop",
      "v27_spirit_path_first_lamp"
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
    "A": "렌즈 속 물방울 안에 쌀알만 한 파란 창문이 보이고, 작은 정령이 그 창을 정성껏 닦고 있다!",
    "B": "글림의 더듬이가 축 처진다. \"안개가 무지개 다리를 덮은 날부터야. 파랑이 지쳐서 숨어 버렸나 봐.\"",
    "C": "입김에 버섯이 파란빛을 한 번 반짝이더니, 안쪽에서 작은 물방울이 튀어나와 너를 올려다본다!",
    "D": "빛이 꺾여 물방울 속을 비추자 파란 창문 틈으로 '도와줘' 하는 작은 손짓이 보인다!",
    "M": "2장에서 받은 첫 여행자의 육성 수정과 열한 번째 왕좌의 빛으로 어둠을 비춘다! 빛의 나비 한 마리가 나타나 길을 비추며 알려 준다—\"저 물방울 속 정령이 안개바람의 친구야!\" (특별 엔딩 직결)",
    "F": "버섯들이 장난을 치며 불을 껐다 켰다 했고, 글림이 깜빡이는 리듬에 맞춰 춤을 추자 너도 따라 추며 한바탕 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 2,
   "id": "g02",
   "gateId": "spirit_world/unit_02",
   "place": "반딧불이 연못",
   "title": "연못 밑 파란 창과 노을빛의 하늘 교대",
   "genre": "관찰·위로 · 파랑과 노을의 교대",
   "link": "adv_27_01_mushroom_path_lantern (27-01 버섯길 손전등)",
   "keeper": {
    "name": "연못반딧불이 핍",
    "short": "핍",
    "img": "keeper_27_02.webp"
   },
   "souvenir": {
    "name": "반딧불 유리등",
    "id": "adv_27_02_firefly_glass_lamp",
    "img": "souv_27_02.webp"
   },
   "marker": "isle_firefly_pond.webp",
   "map": [
    1180,
    770
   ],
   "view": [
    80,
    50,
    1.9
   ],
   "narration": "노란 불빛들이 몽글몽글 모여 있는 '반딧불이 연못'. 연못반딧불이 핍이 작은 날개를 부채질하며 속삭인다. \"쟤네들이 연못 바닥 파란 창을 계속 들여다보고 있어.\"",
   "keeperLine": {
    "speaker": "핍",
    "note": "",
    "text": "\"파란 물방울이 연못 밑에 숨어서 '딱 한 번만 다른 색이 하늘을 맡아 주면 좋겠다'고 하는 것 같아. 낮잠 주머니를 펼쳐 보여 줄래?\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "연못 수면에 비친 파란 창의 모양과 반딧불이의 비행 방향을 살핀다",
     "result": "반딧불이들이 한 점을 향해 모여 있고, 그 아래 파란 창문 너머로 작은 물방울이 웅크리고 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "핍에게 파란 물방울이 언제부터 연못 밑에 숨었는지 살며시 말을 건넨다",
     "result": "핍의 불빛이 가물거린다. \"어제 저녁부터야. 늘 하늘을 파랗게 칠하느라 지쳤나 봐.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "연못가에 쪼그려 앉아 조심스레 물을 건드려 동그란 물결을 보낸다",
     "result": "물결이 퍼지자 파란 물방울이 슬며시 고개를 내밀며 \"나 좀 쉬어도 돼?\" 하는 눈빛을 보낸다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "낮잠 주머니를 펼쳐 연못 위에 따뜻한 노란빛 그늘을 만들어 준다",
     "result": "노란 온기가 퍼지자 파란 물방울이 어깨에 기대듯 물 위로 둥실 떠오른다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-01 기념품 「버섯길 손전등」",
    "text": "27-01의 버섯길 손전등으로 연못 바닥의 파란 창을 환하게 비춘다! 손전등 불빛이 연못 밑까지 닿자 노을빛이 기꺼이 하늘을 교대해 주며 세상에 아름다운 저녁노을이 번진다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_01_mushroom_path_lantern"
       }
      }
     ],
     "why": "27-01 기념품 「버섯길 손전등」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 연못 물이 날카롭게 흔들리며 반딧불이들이 흩어졌고, 파란 물방울이 하늘로 도망치려 한다! 핍이 연못가 기둥의 반딧불 연못 수면 안정판을 가리키며 외친다. \"수면 안정판을 켜야 물방울이 안심해! 안정판의 빛과 자연·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "물방울이 멈춰 서고 핍과 반딧불이들이 노란빛으로 연못을 감싸 주자, 물방울이 안심하고 연못에 내려앉았다! (주사위 +2)",
    "fail": "물방울이 튀어 핍의 머리 위에 톡 앉았고, 핍이 \"파란 모자 썼네!\" 하며 빙글빙글 돌자 모두가 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "파란 물방울이 연못 위에 둥실 떠오르며 작은 목소리로 말한다—\"딱 한 번만, 다른 색이 하늘을 맡아 주면 좋겠어.\"",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·그늘",
     "label": "낮잠 주머니를 파란 물방울 위에 덮어 포근한 그늘을 만들어 준다 → 물방울이 \"고마워, 잠깐만 쉴게\" 하며 안심하고 쏙 들어간다!",
     "dice": false,
     "route": "r27_tuck_drop",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "반딧불이들과 함께 연못 위를 빙글빙글 날아 노을을 불러 본다!",
     "dice": true,
     "route": "",
     "success": "노란 빛 길을 그리자 서쪽 하늘에서 노을빛이 기꺼이 달려와 연못이 주황빛으로 물들었다!",
     "fail": "물방울이 데굴 굴러 핍과 부딪히며 물수제비처럼 튀어 올라 둘 다 깔깔 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·노래",
     "label": "핍과 반딧불이들과 함께 \"파랑아, 오늘은 노을에게 하늘을 맡기자\" 노래를 작게 불러 준다!",
     "dice": false,
     "route": "r27_sing_rest",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "핍이 반딧불 유리등을 살랑 흔들며 묻는다. \"누군가 자기 몫을 혼자 다 하느라 지쳐 있다면, 어떤 말을 해 주고 싶어?\"",
    "question": "누군가 자기 몫을 혼자 다 하느라 지쳐 있다면, 어떤 말을 해 주고 싶어?",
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
     "hidden": "핍의 노란 불빛이 포근하게 커졌어. ‘대신 쉬어 가라고 다정히 말해 줬어. 반딧불이들이 어깨에 노란 망토가 둘러졌어.’",
     "special": "핍이 날개를 힘차게 펼쳐 높이 날았어! ‘지친 색을 위해 하늘까지 달려갔어. 지친 색깔의 친구 자리를 줄게!’",
     "normal": "핍이 연못 위에 내려앉았어. ‘상대의 지침을 살피는 마음이 따뜻하네. 내일은 어떤 친구의 빛을 찾아가 볼까?’"
    }
   },
   "endings": [
    {
     "id": "v27_g02_normal",
     "tier": "normal",
     "label": "일반",
     "title": "연못 밑 작은 파란 창",
     "summary": "연못 바닥의 파란 창을 찾아 물방울을 위로하고, 반딧불 유리등을 받아 속삭이는 잎사귀 숲으로 향한다.",
     "bookLine": "반딧불이 연못에서 파란 물방울이 숨어 사는 작은 창을 찾아냈다.",
     "grantFlag": "v27_sky_shift_promise",
     "grantFlags": [
      "v27_sky_shift_promise"
     ]
    },
    {
     "id": "v27_g02_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "파랑과 노을의 교대",
     "summary": "노을빛이 기꺼이 하늘을 교대해 주어 보라와 주황이 물든 아름다운 교대를 이끌어 낸다!",
     "bookLine": "노을빛과 파랑이 하늘을 나눠 칠하는 아름다운 교대를 이끌어 냈다.",
     "grantFlag": "v27_blue_sunset_shift",
     "grantFlags": [
      "v27_sky_shift_promise",
      "v27_blue_sunset_shift"
     ]
    },
    {
     "id": "v27_g02_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "파랗게 물든 머리카락",
     "summary": "물방울이 튀어 머리카락이 파랗게 물든 채 핍과 물수제비 놀이를 하며 깔깔 웃었다!",
     "bookLine": "파란 물방울 덕에 머리카락이 물들어 연못가에서 한바탕 놀았다.",
     "grantFlag": "v27_blue_hair_dye",
     "grantFlags": [
      "v27_sky_shift_promise",
      "v27_blue_hair_dye"
     ]
    },
    {
     "id": "v27_g02_special",
     "tier": "special",
     "label": "특별",
     "title": "지친 색깔의 친구",
     "summary": "버섯길 손전등으로 노을을 불러 지친 파랑에게 쉼을 건네, '지친 색깔의 친구'가 된다!",
     "bookLine": "지친 파랑에게 쉼을 건네고 반딧불이와 함께 노을을 선물했다.",
     "grantFlag": "v27_tired_color_friend",
     "grantFlags": [
      "v27_sky_shift_promise",
      "v27_blue_sunset_shift",
      "v27_tired_color_friend"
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
    "A": "반딧불이들이 한 점을 향해 모여 있고, 그 아래 파란 창문 너머로 작은 물방울이 웅크리고 있다!",
    "B": "핍의 불빛이 가물거린다. \"어제 저녁부터야. 늘 하늘을 파랗게 칠하느라 지쳤나 봐.\"",
    "C": "물결이 퍼지자 파란 물방울이 슬며시 고개를 내밀며 \"나 좀 쉬어도 돼?\" 하는 눈빛을 보낸다!",
    "D": "노란 온기가 퍼지자 파란 물방울이 어깨에 기대듯 물 위로 둥실 떠오른다!",
    "M": "27-01의 버섯길 손전등으로 연못 바닥의 파란 창을 환하게 비춘다! 손전등 불빛이 연못 밑까지 닿자 노을빛이 기꺼이 하늘을 교대해 주며 세상에 아름다운 저녁노을이 번진다! (특별 엔딩 직결)",
    "F": "물방울이 튀어 핍의 머리 위에 톡 앉았고, 핍이 \"파란 모자 썼네!\" 하며 빙글빙글 돌자 모두가 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 3,
   "id": "g03",
   "gateId": "spirit_world/unit_03",
   "place": "속삭이는 잎사귀 숲",
   "title": "파랑을 숨겨 준 숲과 수천 가지 바다색",
   "genre": "비밀·공감 · 쉼을 지켜 주는 약속",
   "link": "adv_27_02_firefly_glass_lamp (27-02 반딧불 유리등)",
   "keeper": {
    "name": "잎여우 리프",
    "short": "리프",
    "img": "keeper_27_03.webp"
   },
   "souvenir": {
    "name": "잎맥 귀걸이",
    "id": "adv_27_03_leaf_vein_earring",
    "img": "souv_27_03.webp"
   },
   "marker": "isle_whispering_leaf_forest.webp",
   "map": [
    1490,
    330
   ],
   "view": [
    100,
    26,
    1.9
   ],
   "narration": "나뭇잎들이 \"쉿— 쉿—\" 서로에게 비밀을 전하는 '속삭이는 잎사귀 숲'. 잎여우 리프가 꼬리를 세우고 귀를 쫑긋하며 너를 맞는다.",
   "keeperLine": {
    "speaker": "리프",
    "note": "",
    "text": "\"나뭇잎들이 파랑이를 숨겨 주고 있어. 또 일을 시킬까 봐 걱정인 거야. 쉬어도 된다고 약속해 주면 숨은 안개바람의 소리가 들릴지 몰라.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "나뭇잎마다 맺힌 푸른 이슬과 잎맥의 방향을 따라가며 숨은 자리를 찾는다",
     "result": "잎맥이 한 방향으로 모여 파랑이 숨은 나뭇가지 쪽으로 이끈다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "리프에게 나뭇잎들이 왜 파랑을 숨겨 주는지 조용히 여쭌다",
     "result": "리프의 눈이 반짝인다. \"파랑이는 매일 하늘을 칠하다 지쳤어. 나뭇잎들이 '오늘은 우리가 지켜 줄게' 하고 숨겨 준 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "나뭇가지 사이로 뛰어올라 가장 푸른 나뭇잎을 양손으로 헤쳐 본다",
     "result": "잎사귀가 열리며 파란 물방울이 깜짝 고개를 내민다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "잎맥 귀걸이를 귀에 걸고 나뭇잎들의 속삭임을 자세히 들어 본다",
     "result": "\"파랑아, 쉬어도 돼\" 하는 다정한 속삭임이 나뭇잎마다 번지고 있다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-02 기념품 「반딧불 유리등」",
    "text": "27-02의 반딧불 유리등에 작은 바다 기억들을 담아 나뭇잎 사이로 비춘다! 유리등 속에서 파랑이 혼자 간직해 온 수천 가지 바다색이 눈부시게 쏟아져 나온다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_02_firefly_glass_lamp"
       }
      }
     ],
     "why": "27-02 기념품 「반딧불 유리등」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 나뭇잎들이 크게 흔들리며 파란 빛을 감춰 버렸다! 리프가 나무 기둥의 숲속 잎맥 공명판을 가리키며 외친다. \"공명판을 열어야 나뭇잎들이 우리 마음을 믿어 줄 거야! 공명판의 식물·자연 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "나뭇잎들이 길을 열었고, 파란 물방울이 나뭇잎 침대에서 둥실 떠오르며 고마워했다! (주사위 +2)",
    "fail": "나뭇잎들이 몰려들어 너와 리프를 낙엽 더미 속에 폭 묻어 버렸고, 리프가 잎을 털며 재채기를 하자 둘 다 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "나뭇잎 틈에서 안개바람의 한숨 소리가 새어 나온다! 나뭇잎들이 조용히 갈라지며 오래 숨겨 둔 길을 보여 준다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·약속",
     "label": "리프와 함께 나뭇잎 하나하나를 쓰다듬으며 \"쉬어도 돼\"라고 약속한다 → 파란 물방울이 안심하고 내려앉으며 안개바람의 소리가 한결 맑게 들린다!",
     "dice": false,
     "route": "r27_pet_leaves",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "리프처럼 나뭇가지 위를 가볍게 뛰어 파랑을 찾아 나서 본다!",
     "dice": true,
     "route": "",
     "success": "가지를 타고 가뿐히 올라가니 가장 푸른 나뭇잎 위에 파란 물방울이 옹기종기 모여 있었다!",
     "fail": "나뭇가지가 흔들려 낙엽 속에 풍덩 빠졌고, 리프가 꼬리로 끌어 올려 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·자장가",
     "label": "리프와 나뭇잎에 대고 아주 작은 목소리로 자장가를 속삭인다 → 파란 물방울이 새근새근 잠든다!",
     "dice": false,
     "route": "r27_whisper_lullaby",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "리프가 잎맥 귀걸이를 나뭇가지에 매달며 묻는다. \"누군가 아무것도 하지 않고 쉬고 싶어 할 때, 어떤 마음으로 곁에 있어 줄래?\"",
    "question": "누군가 아무것도 하지 않고 쉬고 싶어 할 때, 어떤 마음으로 곁에 있어 줄래?",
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
     "hidden": "리프의 꼬리가 ‘살랑살랑’ 너의 발목을 감쌌어. 숨고 싶은 마음을 지켜 준 덕분에 나뭇잎들이 초록 담요가 어깨 위로 내려왔어.",
     "special": "리프가 ‘폴짝’ 나뭇가지 위로 뛰어올랐어! ‘나뭇잎을 하나하나 헤쳐 끝까지 파랑을 찾아냈으니, 쉼을 지켜 주는 숲 친구 자리를 줄게!’",
     "normal": "‘서두르지 않고 기다려 주는 마음이 편안하네.’ 리프가 조용히 너의 곁에 앉았어."
    }
   },
   "endings": [
    {
     "id": "v27_g03_normal",
     "tier": "normal",
     "label": "일반",
     "title": "파랑을 숨겨 준 숲",
     "summary": "나뭇잎들이 파랑을 숨겨 준 사연을 헤아리고, 잎맥 귀걸이를 받아 이슬빛 샘터로 향한다.",
     "bookLine": "속삭이는 잎사귀 숲에서 나뭇잎들이 파랑을 숨겨 준 사연을 헤아렸다.",
     "grantFlag": "v27_thousand_sea_colors",
     "grantFlags": [
      "v27_thousand_sea_colors"
     ]
    },
    {
     "id": "v27_g03_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "수천 가지 바다색 선물",
     "summary": "파랑이 혼자 만들어 온 수천 가지 바다색 기억을 선물로 받는다!",
     "bookLine": "파랑이 간직해 온 수천 가지 바다색 기억을 선물로 받았다.",
     "grantFlag": "v27_thousand_sea_color_gift",
     "grantFlags": [
      "v27_thousand_sea_colors",
      "v27_thousand_sea_color_gift"
     ]
    },
    {
     "id": "v27_g03_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "리프와 나뭇잎 속삭임",
     "summary": "낙엽 더미 속에서 리프와 재채기 대결을 벌이며 나뭇잎들의 속삭임 놀이를 즐겼다!",
     "bookLine": "낙엽 더미 속에서 리프와 나뭇잎들의 속삭임 놀이를 즐겼다.",
     "grantFlag": "v27_leaf_whispers_with_fox",
     "grantFlags": [
      "v27_thousand_sea_colors",
      "v27_leaf_whispers_with_fox"
     ]
    },
    {
     "id": "v27_g03_special",
     "tier": "special",
     "label": "특별",
     "title": "쉼을 지켜 주는 숲 친구",
     "summary": "반딧불 유리등으로 바다색 기억을 비춰 파랑 곁을 지켜 주며, '쉼을 지켜 주는 숲 친구' 자리를 얻는다!",
     "bookLine": "쉬고 싶은 파랑 곁을 지켜 주며 숲의 신뢰를 얻었다.",
     "grantFlag": "v27_rest_guardian_forest",
     "grantFlags": [
      "v27_thousand_sea_colors",
      "v27_thousand_sea_color_gift",
      "v27_rest_guardian_forest"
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
    "A": "잎맥이 한 방향으로 모여 파랑이 숨은 나뭇가지 쪽으로 이끈다!",
    "B": "리프의 눈이 반짝인다. \"파랑이는 매일 하늘을 칠하다 지쳤어. 나뭇잎들이 '오늘은 우리가 지켜 줄게' 하고 숨겨 준 거야.\"",
    "C": "잎사귀가 열리며 파란 물방울이 깜짝 고개를 내민다!",
    "D": "\"파랑아, 쉬어도 돼\" 하는 다정한 속삭임이 나뭇잎마다 번지고 있다!",
    "M": "27-02의 반딧불 유리등에 작은 바다 기억들을 담아 나뭇잎 사이로 비춘다! 유리등 속에서 파랑이 혼자 간직해 온 수천 가지 바다색이 눈부시게 쏟아져 나온다! (특별 엔딩 직결)",
    "F": "나뭇잎들이 몰려들어 너와 리프를 낙엽 더미 속에 폭 묻어 버렸고, 리프가 잎을 털며 재채기를 하자 둘 다 깔깔 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 4,
   "id": "g04",
   "gateId": "spirit_world/unit_04",
   "place": "이슬빛 샘터",
   "title": "손바닥에서 도망치는 이슬 구슬의 두려움",
   "genre": "추적·교감 · 기다림의 안심",
   "link": "adv_01_10_starlight_mail_cloak (1성좌 별빛 우편선 망토) 또는 adv_27_03_leaf_vein_earring (27-03 잎맥 귀걸이)",
   "keeper": {
    "name": "샘개구리 스프링",
    "short": "스프링",
    "img": "keeper_27_04.webp"
   },
   "souvenir": {
    "name": "달아나는 이슬 구슬",
    "id": "adv_27_04_fleeing_dew_bead",
    "img": "souv_27_04.webp"
   },
   "marker": "isle_dewlight_spring.webp",
   "map": [
    650,
    640
   ],
   "view": [
    34,
    42,
    1.9
   ],
   "narration": "하루 종일 마르지 않는 '이슬빛 샘터'. 그런데 손을 대면 이슬 구슬들이 데굴데굴 자꾸 도망간다! 샘개구리 스프링이 샘물 위로 뛰어오른다.",
   "keeperLine": {
    "speaker": "스프링",
    "note": "",
    "text": "\"저 이슬 구슬은 안개바람이 흘리고 간 작은 두려움 조각이야. 물방울 거울로 하늘의 파란 점을 비추면 안심하고 손바닥에 내려앉을 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "샘물 위로 떠다니는 이슬 구슬의 움직임과 하늘의 파란 점을 번갈아 살핀다",
     "result": "구슬이 꼭 하늘의 깜빡이는 파란 점 아래로만 피해 다닌다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "스프링에게 이슬 구슬이 왜 도망 다니는지 다정히 이유를 듣는다",
     "result": "스프링이 답한다. \"잡으려고 하면 더 도망가. 안심시켜 주면 스스로 내려앉지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "샘물 속으로 뛰어들어 이슬 구슬과 물장난을 치며 따라간다",
     "result": "구슬이 놀라 스르륵 달아나자 스프링이 \"재밌겠다!\" 하며 함께 튀어 오른다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "물방울 거울에 하늘의 파란 점을 비춰 구슬에게 조용히 보여 준다",
     "result": "구슬이 멈춰 서서 거울을 물끄러미 바라본다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "별빛 우편선 망토 또는 27-03 기념품 「잎맥 귀걸이」",
    "text": "1장의 별빛 우편선 망토와 잎맥 귀걸이로 그동안 모은 기억의 온기를 비춘다! 따뜻한 기억들이 이슬 구슬을 감싸자 구슬이 안심하고 손바닥 위에 톡 내려앉는다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "adv_01_10_starlight_mail_cloak"
       }
      },
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_03_leaf_vein_earring"
       }
      }
     ],
     "why": "별빛 우편선 망토 또는 27-03 기념품 「잎맥 귀걸이」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 하늘의 파란 점이 흔들리며 샘물이 떨려 구슬들이 모두 흩어지려 한다! 스프링이 샘터 돌기둥의 샘터 물결 안정판을 가리키며 외친다. \"안정판을 맞춰야 구슬들이 안 놀라! 안정판의 물과 빛·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "구슬들이 멈춰 서고 샘물이 잔잔해지며 이슬 구슬들이 손바닥 쪽으로 둥실 모여들었다! (주사위 +2)",
    "fail": "구슬들이 데굴데굴 굴러 스프링의 등 위에 옹기종기 올라앉았고, 스프링이 \"등이 시원해!\" 하고 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "구슬 조각마다 『잊히지 않게 해 줘』라는 작은 떨림이 새겨져 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·기다림",
     "label": "양손을 물방울 그릇처럼 모아 이슬 구슬이 올 때까지 조용히 기다린다 → 구슬이 스르륵 손바닥에 내려앉아 반짝인다!",
     "dice": false,
     "route": "r27_wait_palm",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "스프링과 함께 샘물을 가로질러 이슬 구슬을 모아 본다!",
     "dice": true,
     "route": "",
     "success": "물수제비처럼 튀어 오르며 구슬들을 톡톡 받아 내자 손안에서 별처럼 반짝였다!",
     "fail": "물이 콸 튀어 얼굴이 흠뻑 젖었고, 스프링이 웃자 둘 다 웃음이 터졌다!"
    },
    {
     "idx": 2,
     "mark": "안전·그늘",
     "label": "연잎 하나를 구슬 위에 덮어 포근한 그늘을 만들어 주자 두려움 조각들이 안색을 되찾는다!",
     "dice": false,
     "route": "r27_make_shade",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "스프링이 달아나는 이슬 구슬을 손바닥에 굴리며 묻는다. \"두려워 도망치는 마음을 만나면, 너는 어떻게 해 볼래?\"",
    "question": "두려워 도망치는 마음을 만나면, 너는 어떻게 해 볼래?",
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
     "hidden": "‘도망가는 마음도 따뜻하게 기다려 줬어!’ 스프링이 샘물 위를 ‘동그랗게’ 그리며 미소 지었어. 이슬이 손바닥 위에 무지개를 그렸어.",
     "special": "‘도망치는 구슬을 끝까지 쫓아 안심시켰지!’ 스프링이 ‘개굴!’ 울며 높이 뛰었어. 샘터의 맑은 거울 자리가 네 몫이야.",
     "normal": "스프링이 이끼 위에 앉아 눈을 깜빡였어. 한 방울씩 모으는 네 손길이 신중해 보였어."
    }
   },
   "endings": [
    {
     "id": "v27_g04_normal",
     "tier": "normal",
     "label": "일반",
     "title": "도망치는 이슬 구슬",
     "summary": "도망가는 이슬 구슬이 안개바람의 두려움 조각임을 알아내고, 달아나는 이슬 구슬을 받아 무지개 안개 다리로 향한다.",
     "bookLine": "이슬빛 샘터에서 자꾸 도망가는 이슬 구슬의 정체를 알아냈다.",
     "grantFlag": "v27_rested_dew",
     "grantFlags": [
      "v27_rested_dew"
     ]
    },
    {
     "id": "v27_g04_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "손바닥 위의 안심",
     "summary": "기다림 끝에 이슬 구슬을 손바닥 위에 편안히 내려앉혀 별빛으로 바꾼다!",
     "bookLine": "기다림 끝에 이슬 구슬을 손바닥 위에 편안히 내려앉혔다.",
     "grantFlag": "v27_palm_peace",
     "grantFlags": [
      "v27_rested_dew",
      "v27_palm_peace"
     ]
    },
    {
     "id": "v27_g04_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "그림자에 번진 파란 잉크",
     "summary": "물장난 끝에 그림자가 파란 잉크로 번져 스프링과 샘터를 웃음바다로 만들었다!",
     "bookLine": "물장난 끝에 파란 잉크 그림자를 얻어 샘터를 웃음바다로 만들었다.",
     "grantFlag": "v27_blue_ink_shadow",
     "grantFlags": [
      "v27_rested_dew",
      "v27_blue_ink_shadow"
     ]
    },
    {
     "id": "v27_g04_special",
     "tier": "special",
     "label": "특별",
     "title": "샘터의 맑은 거울",
     "summary": "기억의 온기로 이슬 구슬을 모두 달래, '샘터의 맑은 거울' 자리를 얻는다!",
     "bookLine": "샘터의 이슬 구슬을 모두 달래 맑은 거울 같은 샘물을 되찾았다.",
     "grantFlag": "v27_spring_clear_mirror",
     "grantFlags": [
      "v27_rested_dew",
      "v27_palm_peace",
      "v27_spring_clear_mirror"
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
    "A": "구슬이 꼭 하늘의 깜빡이는 파란 점 아래로만 피해 다닌다!",
    "B": "스프링이 답한다. \"잡으려고 하면 더 도망가. 안심시켜 주면 스스로 내려앉지.\"",
    "C": "구슬이 놀라 스르륵 달아나자 스프링이 \"재밌겠다!\" 하며 함께 튀어 오른다!",
    "D": "구슬이 멈춰 서서 거울을 물끄러미 바라본다!",
    "M": "1장의 별빛 우편선 망토와 잎맥 귀걸이로 그동안 모은 기억의 온기를 비춘다! 따뜻한 기억들이 이슬 구슬을 감싸자 구슬이 안심하고 손바닥 위에 톡 내려앉는다! (특별 엔딩 직결)",
    "F": "구슬들이 데굴데굴 굴러 스프링의 등 위에 옹기종기 올라앉았고, 스프링이 \"등이 시원해!\" 하고 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 5,
   "id": "g05",
   "gateId": "spirit_world/unit_05",
   "place": "무지개 안개 다리",
   "title": "파란 줄이 빠진 다리와 안개바람의 첫 고백",
   "genre": "연결·치유 · 안개바람의 첫 목소리",
   "link": "adv_27_04_fleeing_dew_bead (27-04 달아나는 이슬 구슬)",
   "keeper": {
    "name": "무지개나방 프리즘",
    "short": "프리즘",
    "img": "keeper_27_05.webp"
   },
   "souvenir": {
    "name": "여섯 빛 스카프",
    "id": "adv_27_05_six_color_scarf",
    "img": "souv_27_05.webp"
   },
   "marker": "isle_rainbow_mist_bridge.webp",
   "map": [
    1040,
    430
   ],
   "view": [
    68,
    34,
    1.9
   ],
   "narration": "파란 줄만 쏙 빠져 여섯 색으로 흔들리는 '무지개 안개 다리'. 무지개나방 프리즘의 날개가 일곱 빛으로 일렁이며 안개 사이를 가리킨다.",
   "keeperLine": {
    "speaker": "프리즘",
    "note": "",
    "text": "\"파랑이 가출해서 다리가 위태로워. 다른 여섯 색들이 돌아가며 파란 자리를 따뜻하게 감싸 주면 좋을 텐데.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "다리 양쪽에서 흔들리는 여섯 색줄의 박자와 빈자리 폭을 재어 본다",
     "result": "정확히 한 줄 폭! 여섯 색이 차례로 안아 주면 다리가 단단해질 것이다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "프리즘에게 파랑이 왜 다리에서 사라졌는지 나긋이 사정을 듣는다",
     "result": "프리즘이 답한다. \"파랑이 '매일 내가 제일 힘들어' 하고 울면서 도망쳤어. 다른 색들이 미안해하고 있어.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "다리 한가운데로 달려가 빈 파란 자리에 두 팔을 벌려 직접 안아 본다",
     "result": "안개가 생각보다 푹신하며 빈자리가 포근해진다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "여섯 빛 스카프를 펼쳐 빈 줄 옆에 살며시 걸쳐 둔다",
     "result": "빈자리에서 작은 목소리가 속삭인다—\"나도 잊히기 싫었어…\" 안개바람의 첫 고백이다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-04 기념품 「달아나는 이슬 구슬」",
    "text": "27-04의 달아나는 이슬 구슬을 다리 위 안개에 띄워 파랑의 마음을 읽는다! 구슬이 빛나는 순간 안개 사이로 \"나도 잊히기 싫었어…\" 안개바람의 첫 목소리가 또렷이 스친다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_04_fleeing_dew_bead"
       }
      }
     ],
     "why": "27-04 기념품 「달아나는 이슬 구슬」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 안개 다리가 크게 기울어지며 여섯 색줄이 제각각 흔들렸다! 프리즘이 다리 기둥의 무지개 다리 빛 결속판을 가리키며 외친다. \"결속판을 맞춰야 여섯 색의 마음이 하나로 모여! 결속판의 빛과 색·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "여섯 색이 돌아가며 빈자리를 감싸 안자 다리가 반듯해지며 환하게 빛났다! (주사위 +2)",
    "fail": "색줄들이 데굴데굴 엉켜 다리가 방석처럼 접혔고, 프리즘이 웃으며 안개 방석 위에 너를 앉혔다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "안개바람이 처음으로 \"나도 잊히기 싫었어…\" 하고 마음속을 보여 주었다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·차례",
     "label": "여섯 색 친구들을 하나씩 만져 주며 빈자리를 돌아가며 감싸게 한다 → 무지개 다리가 환하게 빛난다!",
     "dice": false,
     "route": "r27_six_turns",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "프리즘의 등에 올라 안개 다리를 가로질러 빈자리를 찾아 본다!",
     "dice": true,
     "route": "",
     "success": "안개를 가르고 다리 위에 사뿐 내려앉자 빈 파란 자리에서 작은 빛 알갱이가 손을 흔들었다!",
     "fail": "안개가 뭉게 피어 얼굴이 하얗게 변했고, 프리즘이 날개로 안개를 쓸어 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·감싸기",
     "label": "프리즘과 함께 여섯 색 스카프를 빈자리에 둘러 따뜻한 빈자리를 만든다!",
     "dice": false,
     "route": "r27_wrap_gap",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "프리즘이 여섯 빛 스카프를 날개로 펼치며 묻는다. \"누군가 무리에서 빠져 외로워하고 있을 때, 어떻게 해 주고 싶어?\"",
    "question": "누군가 무리에서 빠져 외로워하고 있을 때, 어떻게 해 주고 싶어?",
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
     "hidden": "‘빈자리를 억지로 채우지 않고 따뜻하게 감쌌어.’ 프리즘의 날개가 일곱 빛으로 빛났어. ‘무지개가 예쁜 스카프를 길게 늘어뜨렸어.’",
     "special": "프리즘이 높이 날아올라 눈부시게 날갯짓했어! ‘빈자리를 두 팔로 꼭 안아 주었구나!’ 다리가 무지개 빛으로 반짝이며 길을 열었어.",
     "normal": "프리즘이 안개 위에 살며시 앉았어. ‘서로 다른 색을 고이 잇는 마음, 참 곱네.’"
    }
   },
   "endings": [
    {
     "id": "v27_g05_normal",
     "tier": "normal",
     "label": "일반",
     "title": "여섯 줄 무지개 다리",
     "summary": "빠진 파란 줄 대신 여섯 색으로 빈자리를 감싸 다리를 잇고, 여섯 빛 스카프를 받아 별빛 고목 아래로 향한다.",
     "bookLine": "무지개 안개 다리에서 가출한 파란 줄의 빈자리를 여섯 빛으로 다독였다.",
     "grantFlag": "v27_mistwind_confession",
     "grantFlags": [
      "v27_mistwind_confession"
     ]
    },
    {
     "id": "v27_g05_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "안개바람의 첫 목소리",
     "summary": "안개 사이로 '나도 잊히기 싫었어…'라는 안개바람의 첫 목소리를 듣는다!",
     "bookLine": "무지개 다리 위 안개 속에서 안개바람의 첫 목소리를 들었다.",
     "grantFlag": "v27_mistwind_first_voice",
     "grantFlags": [
      "v27_mistwind_confession",
      "v27_mistwind_first_voice"
     ]
    },
    {
     "id": "v27_g05_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "프리즘 색깔 바꿔 입기",
     "summary": "엉킨 무지개 줄 사이에서 프리즘과 색깔 변신 쇼를 벌이며 안개를 웃음으로 물들였다!",
     "bookLine": "엉킨 무지개 줄 사이에서 프리즘과 색깔 변신 놀이를 했다.",
     "grantFlag": "v27_prism_color_costume",
     "grantFlags": [
      "v27_mistwind_confession",
      "v27_prism_color_costume"
     ]
    },
    {
     "id": "v27_g05_special",
     "tier": "special",
     "label": "특별",
     "title": "무지개의 화해 예술가",
     "summary": "이슬 구슬로 안개바람의 첫 마음을 듣고 빈자리를 안아, '무지개의 화해 예술가' 칭호를 얻는다!",
     "bookLine": "빈자리를 안아 무지개 다리를 잇고 안개바람의 첫 마음을 들었다.",
     "grantFlag": "v27_rainbow_reconcile_artist",
     "grantFlags": [
      "v27_mistwind_confession",
      "v27_mistwind_first_voice",
      "v27_rainbow_reconcile_artist"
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
    "A": "정확히 한 줄 폭! 여섯 색이 차례로 안아 주면 다리가 단단해질 것이다!",
    "B": "프리즘이 답한다. \"파랑이 '매일 내가 제일 힘들어' 하고 울면서 도망쳤어. 다른 색들이 미안해하고 있어.\"",
    "C": "안개가 생각보다 푹신하며 빈자리가 포근해진다!",
    "D": "빈자리에서 작은 목소리가 속삭인다—\"나도 잊히기 싫었어…\" 안개바람의 첫 고백이다!",
    "M": "27-04의 달아나는 이슬 구슬을 다리 위 안개에 띄워 파랑의 마음을 읽는다! 구슬이 빛나는 순간 안개 사이로 \"나도 잊히기 싫었어…\" 안개바람의 첫 목소리가 또렷이 스친다! (특별 엔딩 직결)",
    "F": "색줄들이 데굴데굴 엉켜 다리가 방석처럼 접혔고, 프리즘이 웃으며 안개 방석 위에 너를 앉혔다!"
   },
   "flagRaw": ""
  },
  {
   "no": 6,
   "id": "g06",
   "gateId": "spirit_world/unit_06",
   "place": "별빛 고목 아래",
   "title": "물방울로 진 파란 별과 잊힌 원래 이름",
   "genre": "기억·반전 · 안개바람의 진짜 이름 발견!",
   "link": "adv_27_05_six_color_scarf (27-05 여섯 빛 스카프)",
   "keeper": {
    "name": "고목부엉이 오울",
    "short": "오울",
    "img": "keeper_27_06.webp"
   },
   "souvenir": {
    "name": "고목 별단추",
    "id": "adv_27_06_oldtree_star_button",
    "img": "souv_27_06.webp"
   },
   "marker": "isle_starlight_old_tree.webp",
   "map": [
    170,
    250
   ],
   "view": [
    0,
    24,
    1.9
   ],
   "narration": "나무줄기에 박힌 파란 별들이 흔들리는 '별빛 고목 아래'. 그런데 별 하나가 물방울로 변해 떨어지고 있다! 고목부엉이 오울이 안경을 고쳐 쓴다.",
   "keeperLine": {
    "speaker": "오울",
    "note": "",
    "text": "\"첫 번째 여행자가 옛날에 적어 둔 안개바람의 원래 이름 기록을 같이 찾아보자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "고목 껍질에 새겨진 별자리 문양과 글자 흔적을 손끝으로 더듬어 찾는다",
     "result": "껍질 틈에 『아침 이슬을 부르는…』 글씨가 새겨져 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "오울에게 첫 번째 여행자가 이 고목에 들렀을 때의 이야기를 청한다",
     "result": "오울이 답한다. \"그가 나무에 별단추를 달며 '이름을 잊지 않게 여기 새겨 둬'라고 했지.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "고목 가장 높은 가지까지 기어올라 물방울이 된 파란 별을 두 손으로 받아 본다",
     "result": "물방울 속에서 『산들바람』이라는 글자가 둥실 떠오른다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "고목 별단추를 떼어 나무껍질의 글자 위에 갖다 댄다",
     "result": "사라졌던 글자들이 제자리를 찾으며 『아침 이슬을 부르는 산들바람』 이름이 완성된다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-05 기념품 「여섯 빛 스카프」",
    "text": "27-05의 여섯 빛 스카프를 펼쳐 안개바람의 원래 이름 『아침 이슬을 부르는 산들바람』을 속삭인다! 먹구름 같던 안개가 부드러운 흰 솜이불처럼 풀린다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_05_six_color_scarf"
       }
      }
     ],
     "why": "27-05 기념품 「여섯 빛 스카프」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 고목이 크게 흔들리며 파란 별들이 우수수 떨어져 이름이 지워지려 한다! 오울이 고목 기둥의 고목 별단추 고정판을 가리키며 외친다. \"별단추를 다시 박아야 이름이 안 지워져! 고정판의 나무·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "별단추가 나무에 다시 박히며 고목 전체가 파란 별빛으로 환하게 피어났다! (주사위 +2)",
    "fail": "파란 별들이 굴러 오울의 머리 위에 수북이 쌓여 '별 단추 모자'가 됐고, 둘 다 웃음을 터뜨렸다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "별단추 밑에서 빛나는 첫 번째 여행자의 손글씨—『안개바람의 원래 이름은 아침 이슬을 부르는 산들바람이란다.』",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·낭독",
     "label": "오울과 함께 껍질 글자를 한 자씩 읽으며 원래 이름을 소리 내어 읊는다 → 고목 잎사귀들이 파랗게 빛나며 바람이 다정하게 불어온다!",
     "dice": false,
     "route": "r27_read_true_name",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "오울의 날개를 잡고 고목 꼭대기 파란 별을 꺼내 본다!",
     "dice": true,
     "route": "",
     "success": "오울이 조용히 날아올라 꼭대기 별을 물어 오자 '산들바람' 소리가 맑게 울렸다!",
     "fail": "날개가 흔들려 가지에 매달렸고, 오울이 \"가지도 별을 좋아하나 봐\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·노래",
     "label": "오울과 함께 별단추를 하나씩 달며 원래 이름 노래를 불러 잊혔던 이름을 되살린다!",
     "dice": false,
     "route": "r27_button_song",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "오울이 고목 별단추를 날개 끝에 올리며 묻는다. \"누군가 잊혀 버린 이름을 만나면, 너는 어떻게 해 주고 싶어?\"",
    "question": "누군가 잊혀 버린 이름을 만나면, 너는 어떻게 해 주고 싶어?",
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
     "hidden": "오울의 둥근 눈이 잔잔하게 빛났어. ‘잊힌 이름을 소중히 불러 줬어. 별단추들이 파란 별무리를 이루었어.’",
     "special": "오울이 날개를 활짝 펴며 힘차게 울었어! ‘고목 꼭대기까지 올라 잊힌 이름을 되찾았으니, 잊힌 이름의 발견자 자리를 줄게!’",
     "normal": "오울이 고개를 살짝 기울였어. ‘옛 기록을 차근차근 읽어 내는 눈이 야무지네. 다음 기록은 무엇을 찾아볼까?’"
    }
   },
   "endings": [
    {
     "id": "v27_g06_normal",
     "tier": "normal",
     "label": "일반",
     "title": "물방울로 진 파란 별",
     "summary": "파란 별이 물방울로 변한 비밀을 살피고, 고목 별단추를 받아 노랫소리 폭포로 향한다.",
     "bookLine": "별빛 고목 아래에서 물방울로 변한 파란 별의 비밀을 들여다보았다.",
     "grantFlag": "v27_mistwind_true_name",
     "grantFlags": [
      "v27_mistwind_true_name"
     ]
    },
    {
     "id": "v27_g06_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "안개바람의 원래 이름",
     "summary": "첫 번째 여행자의 기록에서 안개바람의 원래 이름 '아침 이슬을 부르는 산들바람'을 되찾는다!",
     "bookLine": "고목의 별단추 아래에서 안개바람의 원래 이름을 되찾았다.",
     "grantFlag": "v27_mistwind_true_name_found",
     "grantFlags": [
      "v27_mistwind_true_name",
      "v27_mistwind_true_name_found"
     ]
    },
    {
     "id": "v27_g06_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "오울과 별단추 수집",
     "summary": "별단추 모자가 된 오울과 떨어진 파란 별단추를 주우며 고목 아래에서 웃었다!",
     "bookLine": "오울과 함께 떨어진 파란 별단추를 주우며 고목 아래에서 놀았다.",
     "grantFlag": "v27_owl_star_button_collect",
     "grantFlags": [
      "v27_mistwind_true_name",
      "v27_owl_star_button_collect"
     ]
    },
    {
     "id": "v27_g06_special",
     "tier": "special",
     "label": "특별",
     "title": "잊힌 이름의 발견자",
     "summary": "여섯 빛 스카프로 원래 이름을 속삭여 안개를 풀어 내어, '잊힌 이름의 발견자' 자리를 얻는다!",
     "bookLine": "잊힌 안개바람의 원래 이름을 찾아 고목에 되살렸다.",
     "grantFlag": "v27_forgotten_name_finder",
     "grantFlags": [
      "v27_mistwind_true_name",
      "v27_mistwind_true_name_found",
      "v27_forgotten_name_finder"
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
    "A": "껍질 틈에 『아침 이슬을 부르는…』 글씨가 새겨져 있다!",
    "B": "오울이 답한다. \"그가 나무에 별단추를 달며 '이름을 잊지 않게 여기 새겨 둬'라고 했지.\"",
    "C": "물방울 속에서 『산들바람』이라는 글자가 둥실 떠오른다!",
    "D": "사라졌던 글자들이 제자리를 찾으며 『아침 이슬을 부르는 산들바람』 이름이 완성된다!",
    "M": "27-05의 여섯 빛 스카프를 펼쳐 안개바람의 원래 이름 『아침 이슬을 부르는 산들바람』을 속삭인다! 먹구름 같던 안개가 부드러운 흰 솜이불처럼 풀린다! (특별 엔딩 직결)",
    "F": "파란 별들이 굴러 오울의 머리 위에 수북이 쌓여 '별 단추 모자'가 됐고, 둘 다 웃음을 터뜨렸다!"
   },
   "flagRaw": "",
   "gift": {
    "lantern": 1,
    "label": "고목 별단추의 반짝이는 온기"
   }
  },
  {
   "no": 7,
   "id": "g07",
   "gateId": "spirit_world/unit_07",
   "place": "노랫소리 폭포",
   "title": "독창 차례마다 멈추는 폭포와 쉼표의 노래",
   "genre": "음악·예고 · 40화음 예고",
   "link": "adv_27_06_oldtree_star_button (27-06 고목 별단추)",
   "keeper": {
    "name": "폭포물총새 트릴",
    "short": "트릴",
    "img": "keeper_27_07.webp"
   },
   "souvenir": {
    "name": "폭포 오르골",
    "id": "adv_27_07_waterfall_music_box",
    "img": "souv_27_07.webp"
   },
   "marker": "isle_singing_waterfall.webp",
   "map": [
    400,
    230
   ],
   "view": [
    12,
    28,
    1.9
   ],
   "narration": "시원하게 쏟아지다가도 파랑의 독창 차례가 되면 뚝 멈춰 버리는 '노랫소리 폭포'. 폭포물총새 트릴이 물보라 사이를 날며 너를 부른다.",
   "keeperLine": {
    "speaker": "트릴",
    "note": "",
    "text": "\"파랑이 노래할 차례마다 폭포가 숨을 죽여. 쉼표도 노래의 일부라는 걸 알려 주면 폭포가 다시 맑게 노래할 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "폭포가 멈추는 순간과 파란 물방울의 움직임을 번갈아 살펴 박자를 찾는다",
     "result": "폭포가 멈출 때마다 파란 물방울이 한 박자씩 고개를 끄덕이며 쉼표를 달라고 신호한다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "트릴에게 파랑의 노래가 왜 자꾸 멈추는지 까닭을 듣는다",
     "result": "트릴이 답한다. \"목소리가 아주 맑은데 숨 쉴 틈을 몰라서 그래. 쉼표를 주면 더 예쁘게 노래할 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "폭포 아래 돌 위에 올라가 \"짝, 짝, 쉬어—\" 손뼉을 쳐 박자를 맞춘다",
     "result": "폭포가 다시 쏟아지며 물보라가 무지개를 그린다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "폭포 오르골을 흔들어 파랑의 노래에 작은 쉼표를 넣어 준다",
     "result": "파란 물방울이 편안히 숨을 고르며 더 맑게 노래한다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-06 기념품 「고목 별단추」",
    "text": "27-06의 고목 별단추를 폭포 오르골에 달아 파랑과 바람의 노래를 맞춘다! 파란 물방울과 맑은 바람이 한 멜로디로 어우러져 청아한 곡이 탄생한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_06_oldtree_star_button"
       }
      }
     ],
     "why": "27-06 기념품 「고목 별단추」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 폭포가 그치며 물이 거꾸로 솟구쳤다! 트릴이 폭포 옆 폭포 음향 박자 석판을 가리키며 외친다. \"박자 석판을 맞춰야 쉼표가 제자리에 들어가! 석판의 소리·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "폭포가 맑게 쏟아지며 물줄기마다 무지개가 걸렸고, 멀리서 음악 왕국의 마흔 번째 화음이 예고되듯 울렸다! (주사위 +2)",
    "fail": "폭포가 물벼락을 쏟아 너와 트릴이 흠뻑 젖었고, 트릴이 \"시원한 박자네!\" 하며 물보라 속에서 빙글빙글 날아 둘 다 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "쉼표가 들어가자 폭포 노래가 수정처럼 맑아졌고, 저 너머 음악 왕국이 반짝이는 게 보인다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·쉼표",
     "label": "트릴과 함께 눈을 감고 폭포 소리의 빈 박자에 \"쉿—\" 소리를 넣는다 → 빈 박자가 오히려 곡을 빛나게 한다!",
     "dice": false,
     "route": "r27_hush_waterfall",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "트릴의 등에 올라 폭포 물보라를 가로질러 멜로디를 찾아 본다!",
     "dice": true,
     "route": "",
     "success": "물보라를 가뿐히 가르고 폭포 한가운데 착지하자 무지개 멜로디가 떠올랐다!",
     "fail": "물보라가 얼굴을 덮었고, 트릴이 깃털로 물기를 털어 주며 깔깔 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·합주",
     "label": "트릴과 폭포 오르골로 '쉼표가 있는 노래'를 함께 완성한다!",
     "dice": false,
     "route": "r27_box_waterfall_duet",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "트릴이 폭포 오르골을 날개로 감싸며 묻는다. \"노래하다 숨이 찰 때, 너는 어떻게 해 줘야 한다고 생각해?\"",
    "question": "노래하다 숨이 찰 때, 너는 어떻게 해 줘야 한다고 생각해?",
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
     "hidden": "트릴의 날개가 물방울처럼 ‘반짝’ 빛났어. ‘쉬어 가는 박자를 선물해 줬어. 폭포 물줄기들이 무지개 다리를 이뤘어.’",
     "special": "트릴이 ‘삐리리!’ 높이 울며 하늘을 한 바퀴 그렸어! ‘거꾸로 솟는 폭포 속에서도 박자를 끝까지 찾아냈어. 폭포의 작은 지휘자 자리를 줄게!’",
     "normal": "트릴이 폭포 옆 바위에 앉았어. ‘쉼표가 있는 노래가 더 아름답다는 걸 아는구나. 다음엔 어떤 노래를 불러 볼까?’"
    }
   },
   "endings": [
    {
     "id": "v27_g07_normal",
     "tier": "normal",
     "label": "일반",
     "title": "쉬어 가는 폭포 노래",
     "summary": "파랑의 독창에 쉼표를 넣어 폭포 노래를 되살리고, 폭포 오르골을 받아 빛의 나비 제단으로 향한다.",
     "bookLine": "노랫소리 폭포에서 파랑의 노래에 쉼표를 넣어 맑은 물소리를 되찾았다.",
     "grantFlag": "v27_spirit_clear_chord",
     "grantFlags": [
      "v27_spirit_clear_chord"
     ]
    },
    {
     "id": "v27_g07_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "쉼표가 만든 맑은 곡",
     "summary": "오르골과 함께 쉼표를 넣은 노래를 완성해 음악 왕국의 마흔 화음을 예감한다!",
     "bookLine": "쉼표가 들어간 폭포 노래를 완성해 음악 왕국의 마흔 화음을 예감했다.",
     "grantFlag": "v27_clear_song_made_in_rest",
     "grantFlags": [
      "v27_spirit_clear_chord",
      "v27_clear_song_made_in_rest"
     ]
    },
    {
     "id": "v27_g07_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "트릴과 물보라 합창",
     "summary": "물보라 속에서 트릴과 흠뻑 젖은 채 신나는 물보라 합창을 즐겼다!",
     "bookLine": "물보라 속에서 트릴과 합창하며 폭포의 신나는 리듬을 즐겼다.",
     "grantFlag": "v27_kingfisher_splash_choir",
     "grantFlags": [
      "v27_spirit_clear_chord",
      "v27_kingfisher_splash_choir"
     ]
    },
    {
     "id": "v27_g07_special",
     "tier": "special",
     "label": "특별",
     "title": "폭포의 작은 지휘자",
     "summary": "고목 별단추로 파랑과 바람의 멜로디를 맞춰, '폭포의 작은 지휘자' 자리를 얻는다!",
     "bookLine": "폭포의 물줄기를 지휘해 쉼표가 있는 맑은 화음을 완성했다.",
     "grantFlag": "v27_falls_little_conductor",
     "grantFlags": [
      "v27_spirit_clear_chord",
      "v27_clear_song_made_in_rest",
      "v27_falls_little_conductor"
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
    "A": "폭포가 멈출 때마다 파란 물방울이 한 박자씩 고개를 끄덕이며 쉼표를 달라고 신호한다!",
    "B": "트릴이 답한다. \"목소리가 아주 맑은데 숨 쉴 틈을 몰라서 그래. 쉼표를 주면 더 예쁘게 노래할 거야.\"",
    "C": "폭포가 다시 쏟아지며 물보라가 무지개를 그린다!",
    "D": "파란 물방울이 편안히 숨을 고르며 더 맑게 노래한다!",
    "M": "27-06의 고목 별단추를 폭포 오르골에 달아 파랑과 바람의 노래를 맞춘다! 파란 물방울과 맑은 바람이 한 멜로디로 어우러져 청아한 곡이 탄생한다! (특별 엔딩 직결)",
    "F": "폭포가 물벼락을 쏟아 너와 트릴이 흠뻑 젖었고, 트릴이 \"시원한 박자네!\" 하며 물보라 속에서 빙글빙글 날아 둘 다 웃었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 8,
   "id": "g08",
   "gateId": "spirit_world/unit_08",
   "place": "빛의 나비 제단",
   "title": "먹구름 자루와 하늘의 파란 물미끄럼틀!",
   "genre": "액션·주사위 · 파란 물미끄럼틀 비상",
   "link": "adv_27_07_waterfall_music_box (27-07 폭포 오르골)",
   "keeper": {
    "name": "빛나비 루시아",
    "short": "루시아",
    "img": "keeper_27_08.webp"
   },
   "souvenir": {
    "name": "빛의 나비 브로치",
    "id": "adv_27_08_light_butterfly_brooch",
    "img": "souv_27_08.webp"
   },
   "marker": "isle_light_butterfly_altar.webp",
   "map": [
    570,
    385
   ],
   "view": [
    27,
    40,
    1.9
   ],
   "narration": "비를 잔뜩 담은 먹구름 자루가 금방이라도 터질 듯 흔들리는 '빛의 나비 제단'. 빛나비 루시아가 날개를 반짝이며 비상을 준비한다.",
   "keeperLine": {
    "speaker": "루시아",
    "note": "",
    "text": "\"먹구름 자루의 바람 실타래가 엉켰어! 매듭을 풀어 주면 하늘에 파란 물미끄럼틀이 펼쳐질 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "먹구름 자루에 묶인 실타래의 색과 매듭 방향을 살펴본다",
     "result": "파랑과 회색으로 꼬여 있다! 파란 줄부터 풀면 매듭이 차례로 풀릴 것이다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "루시아에게 먹구름 자루가 왜 하늘을 덮었는지 이야기를 청한다",
     "result": "루시아가 답한다. \"파랑이가 하늘을 못 칠해 주니까 비구름이 대신 울어 버린 거야. 우리가 달래 주면 활짝 웃을 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "제단 위로 뛰어올라 먹구름 자루를 양손으로 꼭 붙잡아 본다",
     "result": "자루가 놀라 흔들렸지만 꼭 붙들자 비 대신 파란 방울이 톡톡 튀어나온다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "폭포 오르골을 흔들어 바람 실타래에 리듬을 맞춰 준다",
     "result": "오르골 소리에 맞춰 매듭이 스르륵 풀려 간다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-07 기념품 「폭포 오르골」",
    "text": "27-07의 폭포 오르골을 흔들어 파란 거품 속 가장 큰 거품을 띄운다! 그 위에 올라타 하늘로 비상한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_27_07_waterfall_music_box"
       }
      }
     ],
     "why": "27-07 기념품 「폭포 오르골」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 먹구름 자루가 갈라지며 굵은 빗줄기가 쏟아지려 한다! 루시아가 제단 기둥의 제단 바람 실타래 조절판을 가리키며 외친다. \"조절판을 맞춰야 매듭이 풀리고 하늘로 뛰어올라! 조절판의 기상·과학 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "매듭이 풀리며 먹구름이 파란빛으로 변했고, 하늘에 눈부신 파란 물미끄럼틀이 펼쳐졌다! (주사위 +2)",
    "fail": "빗줄기가 쏟아져 흠뻑 젖었지만, 루시아가 \"시원한 물놀이 되겠다!\" 하며 날개를 흔들자 빗방울이 무지개 빛으로 튀었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "파란 물미끄럼틀이 하늘로 이어져 그 너머 대정령의 빛나는 신전이 환하게 보인다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·풀기",
     "label": "루시아와 함께 파란 줄부터 하나씩 당겨 바람 매듭을 푼다 → 파란 거품이 솟구치며 하늘에 첫 물미끄럼틀 줄이 연결된다!",
     "dice": false,
     "route": "r27_untie_knot",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 5 — 아찔한 하늘 파란 물미끄럼틀 비상!",
     "label": "루시아와 함께 파란 물미끄럼틀을 타고 하늘로 올라 본다!",
     "dice": true,
     "route": "",
     "success": "슈우웅—! 파란 물미끄럼틀을 타고 신전 앞까지 날아올랐다!",
     "fail": "미끄럼틀이 꺾여 파란 거품 속에 풍덩 빠졌고, 루시아가 거품을 걷어 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·놀이",
     "label": "루시아와 하늘의 파란 거품을 톡톡 터뜨리며 놀아 주자 먹구름이 새하얀 구름으로 변한다!",
     "dice": false,
     "route": "r27_pop_bubbles",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "루시아가 빛의 나비 브로치를 날개에 달며 묻는다. \"누군가 슬픔으로 먹구름이 돼 버렸을 때, 어떤 마음을 전하고 싶어?\"",
    "question": "누군가 슬픔으로 먹구름이 돼 버렸을 때, 어떤 마음을 전하고 싶어?",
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
     "hidden": "루시아의 날개가 눈부신 파란빛으로 빛났어. 비구름이 된 마음까지 따뜻하게 달랜 덕분에 하늘이 빛의 날개를 펼쳐 보였어.",
     "special": "‘엉킨 매듭을 끝까지 풀고 하늘을 날아올랐지!’ 루시아가 제단 위를 ‘힘차게’ 날아올라 빛무리를 뿌렸어. 나비 제단의 하늘 기수 자리가 네 몫이야.",
     "normal": "‘구름의 매듭을 하나씩 풀어 가는 손길이 믿음직해.’ 루시아가 반짝이는 날개를 천천히 접었어."
    }
   },
   "endings": [
    {
     "id": "v27_g08_normal",
     "tier": "normal",
     "label": "일반",
     "title": "흔들리는 먹구름 자루",
     "summary": "먹구름 자루의 바람 매듭을 풀어 환한 빛으로 바꾸고, 빛의 나비 브로치를 받아 포근한 이끼 쉼터로 향한다.",
     "bookLine": "빛의 나비 제단에서 비를 머금은 먹구름 자루의 매듭을 풀어 냈다.",
     "grantFlag": "v27_cleared_sky_sack",
     "grantFlags": [
      "v27_cleared_sky_sack"
     ]
    },
    {
     "id": "v27_g08_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "하늘의 파란 물미끄럼틀",
     "summary": "바람 매듭을 풀어 먹구름을 파란 물미끄럼틀로 바꿔 신전을 향해 비상한다!",
     "bookLine": "먹구름 자루를 파란 물미끄럼틀로 바꿔 하늘 너머 신전으로 향했다.",
     "grantFlag": "v27_blue_waterslide_sky",
     "grantFlags": [
      "v27_cleared_sky_sack",
      "v27_blue_waterslide_sky"
     ]
    },
    {
     "id": "v27_g08_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "파란 비눗방울 대소동",
     "summary": "빗줄기 속 파란 비눗방울 대소동으로 무지개가 펼쳐지며 모두가 웃었다!",
     "bookLine": "쏟아진 빗줄기 속에서 파란 비눗방울 대소동을 벌이며 웃었다.",
     "grantFlag": "v27_blue_bubble_chaos",
     "grantFlags": [
      "v27_cleared_sky_sack",
      "v27_blue_bubble_chaos"
     ]
    },
    {
     "id": "v27_g08_special",
     "tier": "special",
     "label": "특별",
     "title": "나비 제단의 하늘 기수",
     "summary": "폭포 오르골로 가장 큰 파란 거품을 띄워 하늘을 가로질러, '나비 제단의 하늘 기수' 자리를 얻는다!",
     "bookLine": "빛의 나비 루시아와 하늘을 날아 대정령의 신전으로 향했다.",
     "grantFlag": "v27_butterfly_altar_sky_rider",
     "grantFlags": [
      "v27_cleared_sky_sack",
      "v27_blue_waterslide_sky",
      "v27_butterfly_altar_sky_rider"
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
    "A": "파랑과 회색으로 꼬여 있다! 파란 줄부터 풀면 매듭이 차례로 풀릴 것이다!",
    "B": "루시아가 답한다. \"파랑이가 하늘을 못 칠해 주니까 비구름이 대신 울어 버린 거야. 우리가 달래 주면 활짝 웃을 거야.\"",
    "C": "자루가 놀라 흔들렸지만 꼭 붙들자 비 대신 파란 방울이 톡톡 튀어나온다!",
    "D": "오르골 소리에 맞춰 매듭이 스르륵 풀려 간다!",
    "M": "27-07의 폭포 오르골을 흔들어 파란 거품 속 가장 큰 거품을 띄운다! 그 위에 올라타 하늘로 비상한다! (특별 엔딩 직결)",
    "F": "빗줄기가 쏟아져 흠뻑 젖었지만, 루시아가 \"시원한 물놀이 되겠다!\" 하며 날개를 흔들자 빗방울이 무지개 빛으로 튀었다!"
   },
   "flagRaw": ""
  },
  {
   "no": 9,
   "id": "g09",
   "gateId": "spirit_world/unit_09",
   "place": "포근한 이끼 쉼터",
   "title": "파란 꿈에 젖은 이불과 '이제 잊지 않을게'",
   "genre": "회고·치유 · 안개바람의 꿈 달래기",
   "link": "앞 관문 테마 플래그 3종 모두 보유 (v27_mistwind_true_name + v27_mistwind_confession + v27_spirit_clear_chord)",
   "keeper": {
    "name": "이끼고슴도치 모시",
    "short": "모시",
    "img": "keeper_27_09.webp"
   },
   "souvenir": {
    "name": "이끼 낮잠 베개",
    "id": "adv_27_09_moss_nap_pillow",
    "img": "souv_27_09.webp"
   },
   "marker": "isle_cozy_moss_shelter.webp",
   "map": [
    860,
    570
   ],
   "view": [
    52,
    46,
    1.9
   ],
   "narration": "누우면 파란 꿈을 꾸고 이불이 축축해지는 '포근한 이끼 쉼터'. 이끼고슴도치 모시가 가시 대신 부드러운 이끼를 부풀리며 너를 감싸 준다.",
   "keeperLine": {
    "speaker": "모시",
    "note": "",
    "text": "\"안개바람이 여기서도 파란 꿈을 꾸고 있어. 1~8부 동안 만난 오해와 외로움을 떠올리며 이끼 베개를 선물해 주자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "이끼 이불에 남은 꿈의 물결무늬를 따라가며 파란 흔적을 찾아본다",
     "result": "이끼 결에 안개바람이 꿈속에서 흘린 눈물 자국이 새겨져 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "모시에게 안개바람이 어떤 꿈을 꾸는지 나긋이 묻는다",
     "result": "모시가 답한다. \"모두에게 잊히는 꿈을 꾸고 있어. 누가 '잊지 않을게'라고 말해 주면 꿈이 맑아질 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "이끼 이불 속으로 뛰어들어 파란 꿈 조각을 두 팔로 꼭 안아 본다",
     "result": "파란 꿈 조각이 따뜻한 물결로 변한다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "이끼 낮잠 베개를 꿈속 물결에 살며시 띄워 준다",
     "result": "베개가 따뜻하게 데워지며 \"이제 안심하고 잘 수 있겠어\" 하는 속삭임이 들린다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "27-06 결말 「물방울로 진 파란 별」 · 27-05 결말 「여섯 줄 무지개 다리」 · 27-07 결말 「쉬어 가는 폭포 노래」",
    "text": "안개바람의 진짜 이름·고백·맑은 화음 세 단서를 이끼 베개에 올린다! 세 단서가 피어오르자 안개바람이 부끄럽게 웃으며 포근한 아침 안개로 변신한다! (특별 엔딩 직결)",
    "open": {
     "all": [
      {
       "has": {
        "scope": "theme",
        "id": "v27_mistwind_true_name"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v27_mistwind_confession"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v27_spirit_clear_chord"
       }
      }
     ],
     "why": "27-06 결말 「물방울로 진 파란 별」 · 27-05 결말 「여섯 줄 무지개 다리」 · 27-07 결말 「쉬어 가는 폭포 노래」 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 이끼 이불이 떨리며 파란 꿈이 사방으로 흩어지려 한다! 모시가 쉼터 벽의 이끼 쉼터 습도 조절판을 가리키며 외친다. \"안개바람이 무서운 꿈을 꾸고 있어! 조절판의 자연·생활 상식 잠금 한 문제만 얼른 풀어 줘!\"",
    "success": "파란 꿈이 맑아지며 모시가 이끼 베개를 네 무릎에 올려놓고 기쁘게 웃었다! (주사위 +2)",
    "fail": "이끼가 얼굴에 잔뜩 묻어 초록 수염이 됐고, 모시가 \"이끼 수염도 귀엽네!\" 하며 깔깔 웃었다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD"
   },
   "twist": "이끼 베개 위에서 안개바람의 파란 물방울이 동그랗게 맺혔다! 따뜻한 말을 건넬 마지막 밤이다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·약속",
     "label": "모시와 함께 이끼 베개를 두드려 푹신하게 만들고 안개바람 곁에 놓는다 → \"이제 잊지 않을게\"라는 말이 이끼 사이로 울린다!",
     "dice": false,
     "route": "r27_fluff_pillow",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3 — 포근한 이끼 꿈속 달리기!",
     "label": "이끼 이불 속에서 파란 꿈 조각을 따라 달려가 본다!",
     "dice": true,
     "route": "",
     "success": "꿈속을 가뿐히 달려 파란 물방울을 안자 꿈이 환하게 밝아졌다!",
     "fail": "이끼가 미끄러져 꿈속 구렁이에 폭 파묻혔고, 모시가 이끼를 헤쳐 주며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·토닥임",
     "label": "모시와 함께 이끼 이불을 두들겨 안개바람의 꿈을 맑은 하늘빛으로 채운다!",
     "dice": false,
     "route": "r27_pat_blanket",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "모시가 이끼 낮잠 베개를 등에 얹으며 묻는다. \"누군가 잊히는 게 무서워할 때, 어떤 말을 해 주고 싶어?\"",
    "question": "누군가 잊히는 게 무서워할 때, 어떤 말을 해 주고 싶어?",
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
     "hidden": "‘잊지 않겠다는 약속을 전해 줬어!’ 모시의 이끼가 ‘몽글몽글’ 부풀며 포근한 이불이 포근하게 덮였어.",
     "special": "모시가 이끼를 ‘부풀’ 세우며 힘찬 목소리로 외쳤어! ‘파란 꿈속을 끝까지 달려가 안아 주었으니, 바람의 마음을 안은 벗이라 불러도 좋겠어!’",
     "normal": "모시가 이끼 이불을 고쳐 덮어 주었어. ‘지나온 오해를 하나씩 떠올리는 마음, 참 다정해.’"
    }
   },
   "endings": [
    {
     "id": "v27_g09_normal",
     "tier": "normal",
     "label": "일반",
     "title": "파란 꿈이 젖은 이불",
     "summary": "이끼 이불에 남은 파란 꿈의 흔적을 헤아리고, 이끼 낮잠 베개를 받아 대정령의 빛나는 신전으로 향한다.",
     "bookLine": "포근한 이끼 쉼터에서 파란 꿈에 젖은 이끼 이불의 사연을 헤아렸다.",
     "grantFlag": "v27_morning_mist",
     "grantFlags": [
      "v27_morning_mist"
     ]
    },
    {
     "id": "v27_g09_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "아침 안개로 바뀐 바람",
     "summary": "'이제 잊지 않을게'라는 약속으로 안개바람이 포근한 아침 안개로 바뀐다!",
     "bookLine": "잊지 않겠다는 약속으로 안개바람이 포근한 아침 안개로 변했다.",
     "grantFlag": "v27_mist_became_morning",
     "grantFlags": [
      "v27_morning_mist",
      "v27_mist_became_morning"
     ]
    },
    {
     "id": "v27_g09_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "모시와 낮잠 1분 챌린지",
     "summary": "초록 수염이 된 채 모시와 낮잠 1분 챌린지를 벌이다 둘 다 먼저 잠들어 한참 웃었다!",
     "bookLine": "모시와 이끼 이불 속 낮잠 챌린지에서 깊은 쉼을 즐겼다.",
     "grantFlag": "v27_moss_nap_one_minute",
     "grantFlags": [
      "v27_morning_mist",
      "v27_moss_nap_one_minute"
     ]
    },
    {
     "id": "v27_g09_special",
     "tier": "special",
     "label": "특별",
     "title": "바람의 마음을 안은 벗",
     "summary": "세 단서를 베개에 올려 안개바람의 외로움을 안아 주며, '바람의 마음을 안은 벗'이 된다!",
     "bookLine": "이끼 쉼터에서 안개바람의 외로움을 안아 주며 마음의 벗이 되었다.",
     "grantFlag": "v27_wind_heart_friend",
     "grantFlags": [
      "v27_morning_mist",
      "v27_mist_became_morning",
      "v27_wind_heart_friend"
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
    "A": "이끼 결에 안개바람이 꿈속에서 흘린 눈물 자국이 새겨져 있다!",
    "B": "모시가 답한다. \"모두에게 잊히는 꿈을 꾸고 있어. 누가 '잊지 않을게'라고 말해 주면 꿈이 맑아질 거야.\"",
    "C": "파란 꿈 조각이 따뜻한 물결로 변한다!",
    "D": "베개가 따뜻하게 데워지며 \"이제 안심하고 잘 수 있겠어\" 하는 속삭임이 들린다!",
    "M": "안개바람의 진짜 이름·고백·맑은 화음 세 단서를 이끼 베개에 올린다! 세 단서가 피어오르자 안개바람이 부끄럽게 웃으며 포근한 아침 안개로 변신한다! (특별 엔딩 직결)",
    "F": "이끼가 얼굴에 잔뜩 묻어 초록 수염이 됐고, 모시가 \"이끼 수염도 귀엽네!\" 하며 깔깔 웃었다!"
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
   "gateId": "spirit_world/unit_10",
   "place": "대정령의 빛나는 신전",
   "title": "안개바람과의 화해, 그리고 마흔 악기의 초대장!",
   "genre": "1~8부 안개바람 화해 대단원 · 4장(39 음악 왕국) 직결",
   "link": "min_flags: 4 + v27_morning_mist + v27_mistwind_true_name",
   "keeper": {
    "name": "가지사슴 실바",
    "short": "실바",
    "img": "keeper_27_10.webp"
   },
   "souvenir": {
    "name": "작은 빛의 창문",
    "id": "adv_27_10_little_light_window",
    "img": "souv_27_10.webp"
   },
   "marker": "isle_great_spirit_temple.webp",
   "map": [
    730,
    240
   ],
   "view": [
    41,
    22,
    1.9
   ],
   "narration": "유리창에 박힌 파란 조각들이 안쪽에서 열리고 있는 대정령의 빛나는 신전! 가지사슴 실바가 반짝이는 뿔을 숙이며 너를 맞는다.",
   "keeperLine": {
    "speaker": "실바",
    "note": "",
    "text": "\"마침내 여기까지 왔구나. 안개바람에게 이름을 불러 주고 따뜻하게 안아 주자. 그가 있던 자리에는 작은 빛의 창문이 열릴 거야.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "신전 유리창의 파란 조각들 사이로 보이는 작은 마을의 모습을 들여다본다",
     "result": "비 오는 날에만 보이던 작은 정령의 마을이 환하게 빛나고 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "실바에게 안개바람과 처음 마주했을 때의 이야기를 청한다",
     "result": "실바의 뿔이 잔잔하게 빛난다. \"그는 모두에게 잊힐까 봐 소중한 기억을 감싸 안았어. 미워서가 아니라 무서워서 그런 거야.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "신전 계단을 달려 올라가 작은 빛의 창문을 양손으로 밀어 연다",
     "result": "창문이 열리며 여덟 대륙을 덮었던 안개가 걷히기 시작한다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "신전 유리창에 안개바람의 이름 『아침 이슬을 부르는 산들바람』을 손가락으로 적어 준다",
     "result": "글씨가 빛나며 안개가 부드러운 흰빛으로 변한다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "앞 관문에서 모은 테마 플래그 4개 이상 · 27-09 결말 「파란 꿈이 젖은 이불」 · 27-06 결말 「물방울로 진 파란 별」",
    "text": "맑은 아침 안개와 안개바람의 진짜 이름을 신전 창문에 비춘다! 걷힌 안개 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 치는 소리가 웅장하게 울려 퍼진다! (히든·특별 진 엔딩 조건)",
    "open": {
     "all": [
      {
       "minFlags": 4
      },
      {
       "has": {
        "scope": "theme",
        "id": "v27_morning_mist"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v27_mistwind_true_name"
       }
      }
     ],
     "why": "앞 관문에서 모은 테마 플래그 4개 이상 · 27-09 결말 「파란 꿈이 젖은 이불」 · 27-06 결말 「물방울로 진 파란 별」 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "그때 신전 전체가 울리며 안개가 마지막으로 소용돌이쳤다! 실바가 신전 정면의 대정령 신전 공명 석판을 가리키며 외친다. \"안개바람이 아직 무서워하고 있어! 석판의 과학·세계 최종 상식 문답으로 마음을 열어 줘!\"",
    "success": "\"산들바람아, 이제 잊지 않을게!\" 네 외침에 안개가 환하게 부서지며 맑은 아침 안개로 걷혔고, 온 여덟 대륙이 반짝이며 제 모습을 드러냈다! (주사위 +2)",
    "fail": "안개가 뭉게뭉게 몰려들어 둘을 폭 안아 버렸고, 실바가 \"포근하네!\" 하며 웃자 안개도 따라 웃으며 조금씩 옅어졌다!",
    "quizLabel": "비교과 상식 1문항 — SCI/WLD, 중/상 난이도"
   },
   "twist": "안개가 걷힌 자리에 작은 빛의 창문이 열리고, 그 너머로 음악 왕국 대음악당의 황금 지붕이 빛나고 있다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·호명",
     "label": "실바와 함께 창문 앞에 서서 \"아침 이슬을 부르는 산들바람!\" 이름을 다 같이 크게 부른다 → 안개가 맑은 아침 안개로 변해 창문을 감싸 안는다!",
     "dice": false,
     "route": "r27_call_name_together",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "신전 계단을 단숨에 올라 작은 빛의 창문을 활짝 열어 본다!",
     "dice": true,
     "route": "",
     "success": "계단을 단숨에 올라 창문을 활짝 열자 눈부신 아침 빛이 쏟아지며 여덟 대륙이 반짝였다!",
     "fail": "계단에서 데굴 굴러 안개 방석에 폭 안겼고, 실바가 \"안개도 너를 반긴대!\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·포옹",
     "label": "실바와 안개바람을 함께 꼬옥 안아 주며 \"이제 잊지 않을게, 산들바람아\" 속삭인다 → 안개가 눈부신 빛의 창문으로 변한다!",
     "dice": false,
     "route": "r27_hug_mistwind",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "여덟 대륙을 덮었던 안개가 맑은 아침 안개로 걷혔다! 가지사슴 실바가 작은 빛의 창문과 대륙 열쇠 31 맑아진 아침 안개병을 네 손에 올려놓으며 묻는다. \"오래도록 외로워하던 존재와 마주하게 됐을 때, 너는 어떻게 할래?\"",
    "question": "오래도록 외로워하던 존재와 마주하게 됐을 때, 너는 어떻게 할래?",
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
     "hidden": "‘미워하지 않고 이름을 불렀어.’ 실바의 뿔에서 맑은 빛이 번졌어. ‘신전 유리창들도 아침 무지개를 빚어냈어.’",
     "special": "실바가 우렁차게 울며 뿔을 높이 들었어! ‘두렵던 안개에게 먼저 다가가 안아 주었구나!’ 여덟 대륙에 평화의 숨결이 돌기 시작했어.",
     "normal": "실바가 잔잔한 눈으로 너를 내려다봤어. ‘상대의 두려움을 헤아리는 마음이 곱구나. 이제 여덟 대륙이 숨을 쉴 수 있겠어.’"
    }
   },
   "endings": [
    {
     "id": "v27_g10_normal",
     "tier": "normal",
     "label": "일반",
     "title": "열린 작은 빛의 창문",
     "summary": "신전 유리창을 열어 안개바람과 화해하고, 작은 빛의 창문과 대륙 열쇠 31 맑아진 아침 안개병을 받는다!",
     "bookLine": "대정령의 신전에서 작은 빛의 창문을 열고 안개바람과 화해했다.",
     "grantFlag": "v27_reconciled_mist",
     "grantFlags": [
      "v27_reconciled_mist"
     ]
    },
    {
     "id": "v27_g10_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "[핵심 돌파] 맑아진 여덟 대륙",
     "summary": "(진 엔딩): \"산들바람아, 이제 잊지 않을게\" 외치자 안개가 환하게 걷히며 여덟 대륙 전체가 맑은 아침 빛으로 반짝인다!",
     "bookLine": "안개바람의 이름을 불러 여덟 대륙을 맑은 아침으로 되돌렸다.",
     "grantFlag": "v27_eight_continent_cleared",
     "grantFlags": [
      "v27_reconciled_mist",
      "v27_eight_continent_cleared"
     ]
    },
    {
     "id": "v27_g10_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "파란비 물놀이장 개장",
     "summary": "걷힌 안개가 파란 비가 되어 쏟아지자 신전 앞마당이 물놀이장으로 변해 실바와 한참 웃었다!",
     "bookLine": "걷힌 안개가 내려 준 파란 비로 실바와 신전 앞마당에서 물놀이를 했다.",
     "grantFlag": "v27_blue_rain_playground",
     "grantFlags": [
      "v27_reconciled_mist",
      "v27_blue_rain_playground"
     ]
    },
    {
     "id": "v27_g10_special",
     "tier": "special",
     "label": "특별",
     "title": "[39장 연결] 마흔 악기의 초대장",
     "summary": "안개바람을 따뜻하게 안아 맑은 아침 안개로 바꾸자, 걷힌 안개 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 치며 너를 불렀다!\n드디어 마흔 화음을 완성하는 무대—8성좌 4번 테마 39 음악 왕국의 문이 활짝 열린다!",
     "bookLine": "안개바람과 완전히 화해하고 맑아진 아침 안개병을 얻어 음악 왕국으로 향했다.",
     "grantFlag": "v27_forty_instrument_invite",
     "grantFlags": [
      "v27_reconciled_mist",
      "v27_eight_continent_cleared",
      "v27_forty_instrument_invite"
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
    "A": "비 오는 날에만 보이던 작은 정령의 마을이 환하게 빛나고 있다!",
    "B": "실바의 뿔이 잔잔하게 빛난다. \"그는 모두에게 잊힐까 봐 소중한 기억을 감싸 안았어. 미워서가 아니라 무서워서 그런 거야.\"",
    "C": "창문이 열리며 여덟 대륙을 덮었던 안개가 걷히기 시작한다!",
    "D": "글씨가 빛나며 안개가 부드러운 흰빛으로 변한다!",
    "M": "맑은 아침 안개와 안개바람의 진짜 이름을 신전 창문에 비춘다! 걷힌 안개 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 치는 소리가 웅장하게 울려 퍼진다! (히든·특별 진 엔딩 조건)",
    "F": "안개가 뭉게뭉게 몰려들어 둘을 폭 안아 버렸고, 실바가 \"포근하네!\" 하며 웃자 안개도 따라 웃으며 조금씩 옅어졌다!"
   },
   "flagRaw": ""
  }
 ],
 "items": {
  "souvenirs": [
   {
    "no": 1,
    "gate": "g01",
    "name": "버섯길 손전등",
    "id": "adv_27_01_mushroom_path_lantern",
    "img": "souv_27_01.webp"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "반딧불 유리등",
    "id": "adv_27_02_firefly_glass_lamp",
    "img": "souv_27_02.webp"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "잎맥 귀걸이",
    "id": "adv_27_03_leaf_vein_earring",
    "img": "souv_27_03.webp"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "달아나는 이슬 구슬",
    "id": "adv_27_04_fleeing_dew_bead",
    "img": "souv_27_04.webp"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "여섯 빛 스카프",
    "id": "adv_27_05_six_color_scarf",
    "img": "souv_27_05.webp"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "고목 별단추",
    "id": "adv_27_06_oldtree_star_button",
    "img": "souv_27_06.webp"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "폭포 오르골",
    "id": "adv_27_07_waterfall_music_box",
    "img": "souv_27_07.webp"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "빛의 나비 브로치",
    "id": "adv_27_08_light_butterfly_brooch",
    "img": "souv_27_08.webp"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "이끼 낮잠 베개",
    "id": "adv_27_09_moss_nap_pillow",
    "img": "souv_27_09.webp"
   },
   {
    "no": 10,
    "gate": "g10",
    "name": "작은 빛의 창문",
    "id": "adv_27_10_little_light_window",
    "img": "souv_27_10.webp"
   }
  ],
  "companions": [
   {
    "no": 1,
    "gate": "g01",
    "name": "글림",
    "full": "발광달팽이 글림",
    "img": "keeper_27_01.webp",
    "line": "발광 버섯 길목"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "핍",
    "full": "연못반딧불이 핍",
    "img": "keeper_27_02.webp",
    "line": "반딧불이 연못"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "리프",
    "full": "잎여우 리프",
    "img": "keeper_27_03.webp",
    "line": "속삭이는 잎사귀 숲"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "스프링",
    "full": "샘개구리 스프링",
    "img": "keeper_27_04.webp",
    "line": "이슬빛 샘터"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "프리즘",
    "full": "무지개나방 프리즘",
    "img": "keeper_27_05.webp",
    "line": "무지개 안개 다리"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "오울",
    "full": "고목부엉이 오울",
    "img": "keeper_27_06.webp",
    "line": "별빛 고목 아래"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "트릴",
    "full": "폭포물총새 트릴",
    "img": "keeper_27_07.webp",
    "line": "노랫소리 폭포"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "루시아",
    "full": "빛나비 루시아",
    "img": "keeper_27_08.webp",
    "line": "빛의 나비 제단"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "모시",
    "full": "이끼고슴도치 모시",
    "img": "keeper_27_09.webp",
    "line": "포근한 이끼 쉼터"
   }
  ],
  "endings": [
   {
    "gate": 1,
    "id": "v27_g01_normal",
    "tier": "normal",
    "label": "일반",
    "title": "하얘진 파란 버섯",
    "summary": "유리꽃 렌즈로 물방울 속 작은 정령을 찾아 버섯 길목의 파란빛을 되찾고, 버섯길 손전등을 받아 반딧불이 연못으로 출발한다.",
    "bookLine": "발광 버섯 길목에서 하얗게 바랜 파란빛이 도망친 까닭을 찾아냈다.",
    "grantFlag": "v27_home_in_droplet",
    "grantFlags": [
     "v27_home_in_droplet"
    ]
   },
   {
    "gate": 1,
    "id": "v27_g01_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "물방울 속 파란 창문",
    "summary": "파란 물방울 안에서 작은 창문을 닦고 있는 정령을 발견한다!",
    "bookLine": "도망친 파란 물방울 속에서 조그마한 파란 창문과 정령을 발견했다.",
    "grantFlag": "v27_blue_window_in_drop",
    "grantFlags": [
     "v27_home_in_droplet",
     "v27_blue_window_in_drop"
    ]
   },
   {
    "gate": 1,
    "id": "v27_g01_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "소매에 번진 작은 집",
    "summary": "파란 물방울이 소매에 튀어 작은 정령의 집 무늬가 번진 덕분에 글림과 한바탕 웃었다!",
    "bookLine": "튀어 오른 파란 물방울 덕에 소매에 작은 정령의 집 무늬가 생겼다.",
    "grantFlag": "v27_sleeve_small_house",
    "grantFlags": [
     "v27_home_in_droplet",
     "v27_sleeve_small_house"
    ]
   },
   {
    "gate": 1,
    "id": "v27_g01_special",
    "tier": "special",
    "label": "특별",
    "title": "정령 길의 첫 등불",
    "summary": "빛의 나비 안내로 물방울 속 정령과 인사하고 하얀 버섯에 파란빛을 되돌려, '정령 길의 첫 등불'을 밝힌다!",
    "bookLine": "버섯길의 파란빛을 모두 되찾아 정령의 세계 첫 등불을 밝혔다.",
    "grantFlag": "v27_spirit_path_first_lamp",
    "grantFlags": [
     "v27_home_in_droplet",
     "v27_blue_window_in_drop",
     "v27_spirit_path_first_lamp"
    ]
   },
   {
    "gate": 2,
    "id": "v27_g02_normal",
    "tier": "normal",
    "label": "일반",
    "title": "연못 밑 작은 파란 창",
    "summary": "연못 바닥의 파란 창을 찾아 물방울을 위로하고, 반딧불 유리등을 받아 속삭이는 잎사귀 숲으로 향한다.",
    "bookLine": "반딧불이 연못에서 파란 물방울이 숨어 사는 작은 창을 찾아냈다.",
    "grantFlag": "v27_sky_shift_promise",
    "grantFlags": [
     "v27_sky_shift_promise"
    ]
   },
   {
    "gate": 2,
    "id": "v27_g02_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "파랑과 노을의 교대",
    "summary": "노을빛이 기꺼이 하늘을 교대해 주어 보라와 주황이 물든 아름다운 교대를 이끌어 낸다!",
    "bookLine": "노을빛과 파랑이 하늘을 나눠 칠하는 아름다운 교대를 이끌어 냈다.",
    "grantFlag": "v27_blue_sunset_shift",
    "grantFlags": [
     "v27_sky_shift_promise",
     "v27_blue_sunset_shift"
    ]
   },
   {
    "gate": 2,
    "id": "v27_g02_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "파랗게 물든 머리카락",
    "summary": "물방울이 튀어 머리카락이 파랗게 물든 채 핍과 물수제비 놀이를 하며 깔깔 웃었다!",
    "bookLine": "파란 물방울 덕에 머리카락이 물들어 연못가에서 한바탕 놀았다.",
    "grantFlag": "v27_blue_hair_dye",
    "grantFlags": [
     "v27_sky_shift_promise",
     "v27_blue_hair_dye"
    ]
   },
   {
    "gate": 2,
    "id": "v27_g02_special",
    "tier": "special",
    "label": "특별",
    "title": "지친 색깔의 친구",
    "summary": "버섯길 손전등으로 노을을 불러 지친 파랑에게 쉼을 건네, '지친 색깔의 친구'가 된다!",
    "bookLine": "지친 파랑에게 쉼을 건네고 반딧불이와 함께 노을을 선물했다.",
    "grantFlag": "v27_tired_color_friend",
    "grantFlags": [
     "v27_sky_shift_promise",
     "v27_blue_sunset_shift",
     "v27_tired_color_friend"
    ]
   },
   {
    "gate": 3,
    "id": "v27_g03_normal",
    "tier": "normal",
    "label": "일반",
    "title": "파랑을 숨겨 준 숲",
    "summary": "나뭇잎들이 파랑을 숨겨 준 사연을 헤아리고, 잎맥 귀걸이를 받아 이슬빛 샘터로 향한다.",
    "bookLine": "속삭이는 잎사귀 숲에서 나뭇잎들이 파랑을 숨겨 준 사연을 헤아렸다.",
    "grantFlag": "v27_thousand_sea_colors",
    "grantFlags": [
     "v27_thousand_sea_colors"
    ]
   },
   {
    "gate": 3,
    "id": "v27_g03_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "수천 가지 바다색 선물",
    "summary": "파랑이 혼자 만들어 온 수천 가지 바다색 기억을 선물로 받는다!",
    "bookLine": "파랑이 간직해 온 수천 가지 바다색 기억을 선물로 받았다.",
    "grantFlag": "v27_thousand_sea_color_gift",
    "grantFlags": [
     "v27_thousand_sea_colors",
     "v27_thousand_sea_color_gift"
    ]
   },
   {
    "gate": 3,
    "id": "v27_g03_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "리프와 나뭇잎 속삭임",
    "summary": "낙엽 더미 속에서 리프와 재채기 대결을 벌이며 나뭇잎들의 속삭임 놀이를 즐겼다!",
    "bookLine": "낙엽 더미 속에서 리프와 나뭇잎들의 속삭임 놀이를 즐겼다.",
    "grantFlag": "v27_leaf_whispers_with_fox",
    "grantFlags": [
     "v27_thousand_sea_colors",
     "v27_leaf_whispers_with_fox"
    ]
   },
   {
    "gate": 3,
    "id": "v27_g03_special",
    "tier": "special",
    "label": "특별",
    "title": "쉼을 지켜 주는 숲 친구",
    "summary": "반딧불 유리등으로 바다색 기억을 비춰 파랑 곁을 지켜 주며, '쉼을 지켜 주는 숲 친구' 자리를 얻는다!",
    "bookLine": "쉬고 싶은 파랑 곁을 지켜 주며 숲의 신뢰를 얻었다.",
    "grantFlag": "v27_rest_guardian_forest",
    "grantFlags": [
     "v27_thousand_sea_colors",
     "v27_thousand_sea_color_gift",
     "v27_rest_guardian_forest"
    ]
   },
   {
    "gate": 4,
    "id": "v27_g04_normal",
    "tier": "normal",
    "label": "일반",
    "title": "도망치는 이슬 구슬",
    "summary": "도망가는 이슬 구슬이 안개바람의 두려움 조각임을 알아내고, 달아나는 이슬 구슬을 받아 무지개 안개 다리로 향한다.",
    "bookLine": "이슬빛 샘터에서 자꾸 도망가는 이슬 구슬의 정체를 알아냈다.",
    "grantFlag": "v27_rested_dew",
    "grantFlags": [
     "v27_rested_dew"
    ]
   },
   {
    "gate": 4,
    "id": "v27_g04_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "손바닥 위의 안심",
    "summary": "기다림 끝에 이슬 구슬을 손바닥 위에 편안히 내려앉혀 별빛으로 바꾼다!",
    "bookLine": "기다림 끝에 이슬 구슬을 손바닥 위에 편안히 내려앉혔다.",
    "grantFlag": "v27_palm_peace",
    "grantFlags": [
     "v27_rested_dew",
     "v27_palm_peace"
    ]
   },
   {
    "gate": 4,
    "id": "v27_g04_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "그림자에 번진 파란 잉크",
    "summary": "물장난 끝에 그림자가 파란 잉크로 번져 스프링과 샘터를 웃음바다로 만들었다!",
    "bookLine": "물장난 끝에 파란 잉크 그림자를 얻어 샘터를 웃음바다로 만들었다.",
    "grantFlag": "v27_blue_ink_shadow",
    "grantFlags": [
     "v27_rested_dew",
     "v27_blue_ink_shadow"
    ]
   },
   {
    "gate": 4,
    "id": "v27_g04_special",
    "tier": "special",
    "label": "특별",
    "title": "샘터의 맑은 거울",
    "summary": "기억의 온기로 이슬 구슬을 모두 달래, '샘터의 맑은 거울' 자리를 얻는다!",
    "bookLine": "샘터의 이슬 구슬을 모두 달래 맑은 거울 같은 샘물을 되찾았다.",
    "grantFlag": "v27_spring_clear_mirror",
    "grantFlags": [
     "v27_rested_dew",
     "v27_palm_peace",
     "v27_spring_clear_mirror"
    ]
   },
   {
    "gate": 5,
    "id": "v27_g05_normal",
    "tier": "normal",
    "label": "일반",
    "title": "여섯 줄 무지개 다리",
    "summary": "빠진 파란 줄 대신 여섯 색으로 빈자리를 감싸 다리를 잇고, 여섯 빛 스카프를 받아 별빛 고목 아래로 향한다.",
    "bookLine": "무지개 안개 다리에서 가출한 파란 줄의 빈자리를 여섯 빛으로 다독였다.",
    "grantFlag": "v27_mistwind_confession",
    "grantFlags": [
     "v27_mistwind_confession"
    ]
   },
   {
    "gate": 5,
    "id": "v27_g05_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "안개바람의 첫 목소리",
    "summary": "안개 사이로 '나도 잊히기 싫었어…'라는 안개바람의 첫 목소리를 듣는다!",
    "bookLine": "무지개 다리 위 안개 속에서 안개바람의 첫 목소리를 들었다.",
    "grantFlag": "v27_mistwind_first_voice",
    "grantFlags": [
     "v27_mistwind_confession",
     "v27_mistwind_first_voice"
    ]
   },
   {
    "gate": 5,
    "id": "v27_g05_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "프리즘 색깔 바꿔 입기",
    "summary": "엉킨 무지개 줄 사이에서 프리즘과 색깔 변신 쇼를 벌이며 안개를 웃음으로 물들였다!",
    "bookLine": "엉킨 무지개 줄 사이에서 프리즘과 색깔 변신 놀이를 했다.",
    "grantFlag": "v27_prism_color_costume",
    "grantFlags": [
     "v27_mistwind_confession",
     "v27_prism_color_costume"
    ]
   },
   {
    "gate": 5,
    "id": "v27_g05_special",
    "tier": "special",
    "label": "특별",
    "title": "무지개의 화해 예술가",
    "summary": "이슬 구슬로 안개바람의 첫 마음을 듣고 빈자리를 안아, '무지개의 화해 예술가' 칭호를 얻는다!",
    "bookLine": "빈자리를 안아 무지개 다리를 잇고 안개바람의 첫 마음을 들었다.",
    "grantFlag": "v27_rainbow_reconcile_artist",
    "grantFlags": [
     "v27_mistwind_confession",
     "v27_mistwind_first_voice",
     "v27_rainbow_reconcile_artist"
    ]
   },
   {
    "gate": 6,
    "id": "v27_g06_normal",
    "tier": "normal",
    "label": "일반",
    "title": "물방울로 진 파란 별",
    "summary": "파란 별이 물방울로 변한 비밀을 살피고, 고목 별단추를 받아 노랫소리 폭포로 향한다.",
    "bookLine": "별빛 고목 아래에서 물방울로 변한 파란 별의 비밀을 들여다보았다.",
    "grantFlag": "v27_mistwind_true_name",
    "grantFlags": [
     "v27_mistwind_true_name"
    ]
   },
   {
    "gate": 6,
    "id": "v27_g06_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "안개바람의 원래 이름",
    "summary": "첫 번째 여행자의 기록에서 안개바람의 원래 이름 '아침 이슬을 부르는 산들바람'을 되찾는다!",
    "bookLine": "고목의 별단추 아래에서 안개바람의 원래 이름을 되찾았다.",
    "grantFlag": "v27_mistwind_true_name_found",
    "grantFlags": [
     "v27_mistwind_true_name",
     "v27_mistwind_true_name_found"
    ]
   },
   {
    "gate": 6,
    "id": "v27_g06_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "오울과 별단추 수집",
    "summary": "별단추 모자가 된 오울과 떨어진 파란 별단추를 주우며 고목 아래에서 웃었다!",
    "bookLine": "오울과 함께 떨어진 파란 별단추를 주우며 고목 아래에서 놀았다.",
    "grantFlag": "v27_owl_star_button_collect",
    "grantFlags": [
     "v27_mistwind_true_name",
     "v27_owl_star_button_collect"
    ]
   },
   {
    "gate": 6,
    "id": "v27_g06_special",
    "tier": "special",
    "label": "특별",
    "title": "잊힌 이름의 발견자",
    "summary": "여섯 빛 스카프로 원래 이름을 속삭여 안개를 풀어 내어, '잊힌 이름의 발견자' 자리를 얻는다!",
    "bookLine": "잊힌 안개바람의 원래 이름을 찾아 고목에 되살렸다.",
    "grantFlag": "v27_forgotten_name_finder",
    "grantFlags": [
     "v27_mistwind_true_name",
     "v27_mistwind_true_name_found",
     "v27_forgotten_name_finder"
    ]
   },
   {
    "gate": 7,
    "id": "v27_g07_normal",
    "tier": "normal",
    "label": "일반",
    "title": "쉬어 가는 폭포 노래",
    "summary": "파랑의 독창에 쉼표를 넣어 폭포 노래를 되살리고, 폭포 오르골을 받아 빛의 나비 제단으로 향한다.",
    "bookLine": "노랫소리 폭포에서 파랑의 노래에 쉼표를 넣어 맑은 물소리를 되찾았다.",
    "grantFlag": "v27_spirit_clear_chord",
    "grantFlags": [
     "v27_spirit_clear_chord"
    ]
   },
   {
    "gate": 7,
    "id": "v27_g07_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "쉼표가 만든 맑은 곡",
    "summary": "오르골과 함께 쉼표를 넣은 노래를 완성해 음악 왕국의 마흔 화음을 예감한다!",
    "bookLine": "쉼표가 들어간 폭포 노래를 완성해 음악 왕국의 마흔 화음을 예감했다.",
    "grantFlag": "v27_clear_song_made_in_rest",
    "grantFlags": [
     "v27_spirit_clear_chord",
     "v27_clear_song_made_in_rest"
    ]
   },
   {
    "gate": 7,
    "id": "v27_g07_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "트릴과 물보라 합창",
    "summary": "물보라 속에서 트릴과 흠뻑 젖은 채 신나는 물보라 합창을 즐겼다!",
    "bookLine": "물보라 속에서 트릴과 합창하며 폭포의 신나는 리듬을 즐겼다.",
    "grantFlag": "v27_kingfisher_splash_choir",
    "grantFlags": [
     "v27_spirit_clear_chord",
     "v27_kingfisher_splash_choir"
    ]
   },
   {
    "gate": 7,
    "id": "v27_g07_special",
    "tier": "special",
    "label": "특별",
    "title": "폭포의 작은 지휘자",
    "summary": "고목 별단추로 파랑과 바람의 멜로디를 맞춰, '폭포의 작은 지휘자' 자리를 얻는다!",
    "bookLine": "폭포의 물줄기를 지휘해 쉼표가 있는 맑은 화음을 완성했다.",
    "grantFlag": "v27_falls_little_conductor",
    "grantFlags": [
     "v27_spirit_clear_chord",
     "v27_clear_song_made_in_rest",
     "v27_falls_little_conductor"
    ]
   },
   {
    "gate": 8,
    "id": "v27_g08_normal",
    "tier": "normal",
    "label": "일반",
    "title": "흔들리는 먹구름 자루",
    "summary": "먹구름 자루의 바람 매듭을 풀어 환한 빛으로 바꾸고, 빛의 나비 브로치를 받아 포근한 이끼 쉼터로 향한다.",
    "bookLine": "빛의 나비 제단에서 비를 머금은 먹구름 자루의 매듭을 풀어 냈다.",
    "grantFlag": "v27_cleared_sky_sack",
    "grantFlags": [
     "v27_cleared_sky_sack"
    ]
   },
   {
    "gate": 8,
    "id": "v27_g08_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "하늘의 파란 물미끄럼틀",
    "summary": "바람 매듭을 풀어 먹구름을 파란 물미끄럼틀로 바꿔 신전을 향해 비상한다!",
    "bookLine": "먹구름 자루를 파란 물미끄럼틀로 바꿔 하늘 너머 신전으로 향했다.",
    "grantFlag": "v27_blue_waterslide_sky",
    "grantFlags": [
     "v27_cleared_sky_sack",
     "v27_blue_waterslide_sky"
    ]
   },
   {
    "gate": 8,
    "id": "v27_g08_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "파란 비눗방울 대소동",
    "summary": "빗줄기 속 파란 비눗방울 대소동으로 무지개가 펼쳐지며 모두가 웃었다!",
    "bookLine": "쏟아진 빗줄기 속에서 파란 비눗방울 대소동을 벌이며 웃었다.",
    "grantFlag": "v27_blue_bubble_chaos",
    "grantFlags": [
     "v27_cleared_sky_sack",
     "v27_blue_bubble_chaos"
    ]
   },
   {
    "gate": 8,
    "id": "v27_g08_special",
    "tier": "special",
    "label": "특별",
    "title": "나비 제단의 하늘 기수",
    "summary": "폭포 오르골로 가장 큰 파란 거품을 띄워 하늘을 가로질러, '나비 제단의 하늘 기수' 자리를 얻는다!",
    "bookLine": "빛의 나비 루시아와 하늘을 날아 대정령의 신전으로 향했다.",
    "grantFlag": "v27_butterfly_altar_sky_rider",
    "grantFlags": [
     "v27_cleared_sky_sack",
     "v27_blue_waterslide_sky",
     "v27_butterfly_altar_sky_rider"
    ]
   },
   {
    "gate": 9,
    "id": "v27_g09_normal",
    "tier": "normal",
    "label": "일반",
    "title": "파란 꿈이 젖은 이불",
    "summary": "이끼 이불에 남은 파란 꿈의 흔적을 헤아리고, 이끼 낮잠 베개를 받아 대정령의 빛나는 신전으로 향한다.",
    "bookLine": "포근한 이끼 쉼터에서 파란 꿈에 젖은 이끼 이불의 사연을 헤아렸다.",
    "grantFlag": "v27_morning_mist",
    "grantFlags": [
     "v27_morning_mist"
    ]
   },
   {
    "gate": 9,
    "id": "v27_g09_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "아침 안개로 바뀐 바람",
    "summary": "'이제 잊지 않을게'라는 약속으로 안개바람이 포근한 아침 안개로 바뀐다!",
    "bookLine": "잊지 않겠다는 약속으로 안개바람이 포근한 아침 안개로 변했다.",
    "grantFlag": "v27_mist_became_morning",
    "grantFlags": [
     "v27_morning_mist",
     "v27_mist_became_morning"
    ]
   },
   {
    "gate": 9,
    "id": "v27_g09_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "모시와 낮잠 1분 챌린지",
    "summary": "초록 수염이 된 채 모시와 낮잠 1분 챌린지를 벌이다 둘 다 먼저 잠들어 한참 웃었다!",
    "bookLine": "모시와 이끼 이불 속 낮잠 챌린지에서 깊은 쉼을 즐겼다.",
    "grantFlag": "v27_moss_nap_one_minute",
    "grantFlags": [
     "v27_morning_mist",
     "v27_moss_nap_one_minute"
    ]
   },
   {
    "gate": 9,
    "id": "v27_g09_special",
    "tier": "special",
    "label": "특별",
    "title": "바람의 마음을 안은 벗",
    "summary": "세 단서를 베개에 올려 안개바람의 외로움을 안아 주며, '바람의 마음을 안은 벗'이 된다!",
    "bookLine": "이끼 쉼터에서 안개바람의 외로움을 안아 주며 마음의 벗이 되었다.",
    "grantFlag": "v27_wind_heart_friend",
    "grantFlags": [
     "v27_morning_mist",
     "v27_mist_became_morning",
     "v27_wind_heart_friend"
    ]
   },
   {
    "gate": 10,
    "id": "v27_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "열린 작은 빛의 창문",
    "summary": "신전 유리창을 열어 안개바람과 화해하고, 작은 빛의 창문과 대륙 열쇠 31 맑아진 아침 안개병을 받는다!",
    "bookLine": "대정령의 신전에서 작은 빛의 창문을 열고 안개바람과 화해했다.",
    "grantFlag": "v27_reconciled_mist",
    "grantFlags": [
     "v27_reconciled_mist"
    ]
   },
   {
    "gate": 10,
    "id": "v27_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[핵심 돌파] 맑아진 여덟 대륙",
    "summary": "(진 엔딩): \"산들바람아, 이제 잊지 않을게\" 외치자 안개가 환하게 걷히며 여덟 대륙 전체가 맑은 아침 빛으로 반짝인다!",
    "bookLine": "안개바람의 이름을 불러 여덟 대륙을 맑은 아침으로 되돌렸다.",
    "grantFlag": "v27_eight_continent_cleared",
    "grantFlags": [
     "v27_reconciled_mist",
     "v27_eight_continent_cleared"
    ]
   },
   {
    "gate": 10,
    "id": "v27_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "파란비 물놀이장 개장",
    "summary": "걷힌 안개가 파란 비가 되어 쏟아지자 신전 앞마당이 물놀이장으로 변해 실바와 한참 웃었다!",
    "bookLine": "걷힌 안개가 내려 준 파란 비로 실바와 신전 앞마당에서 물놀이를 했다.",
    "grantFlag": "v27_blue_rain_playground",
    "grantFlags": [
     "v27_reconciled_mist",
     "v27_blue_rain_playground"
    ]
   },
   {
    "gate": 10,
    "id": "v27_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[39장 연결] 마흔 악기의 초대장",
    "summary": "안개바람을 따뜻하게 안아 맑은 아침 안개로 바꾸자, 걷힌 안개 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 치며 너를 불렀다!\n드디어 마흔 화음을 완성하는 무대—8성좌 4번 테마 39 음악 왕국의 문이 활짝 열린다!",
    "bookLine": "안개바람과 완전히 화해하고 맑아진 아침 안개병을 얻어 음악 왕국으로 향했다.",
    "grantFlag": "v27_forty_instrument_invite",
    "grantFlags": [
     "v27_reconciled_mist",
     "v27_eight_continent_cleared",
     "v27_forty_instrument_invite"
    ]
   }
  ],
  "themeEndings": [
   {
    "id": "v27_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "열린 작은 빛의 창문",
    "summary": "신전 유리창을 열어 안개바람과 화해하고, 작은 빛의 창문과 대륙 열쇠 31 맑아진 아침 안개병을 받는다!",
    "bookLine": "대정령의 신전에서 작은 빛의 창문을 열고 안개바람과 화해했다.",
    "grantFlag": "v27_reconciled_mist"
   },
   {
    "id": "v27_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "[핵심 돌파] 맑아진 여덟 대륙",
    "summary": "(진 엔딩): \"산들바람아, 이제 잊지 않을게\" 외치자 안개가 환하게 걷히며 여덟 대륙 전체가 맑은 아침 빛으로 반짝인다!",
    "bookLine": "안개바람의 이름을 불러 여덟 대륙을 맑은 아침으로 되돌렸다.",
    "grantFlag": "v27_eight_continent_cleared"
   },
   {
    "id": "v27_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "파란비 물놀이장 개장",
    "summary": "걷힌 안개가 파란 비가 되어 쏟아지자 신전 앞마당이 물놀이장으로 변해 실바와 한참 웃었다!",
    "bookLine": "걷힌 안개가 내려 준 파란 비로 실바와 신전 앞마당에서 물놀이를 했다.",
    "grantFlag": "v27_blue_rain_playground"
   },
   {
    "id": "v27_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "[39장 연결] 마흔 악기의 초대장",
    "summary": "안개바람을 따뜻하게 안아 맑은 아침 안개로 바꾸자, 걷힌 안개 너머 음악 왕국 대음악당에서 마흔 개의 악기가 첫 박자를 치며 너를 불렀다!\n드디어 마흔 화음을 완성하는 무대—8성좌 4번 테마 39 음악 왕국의 문이 활짝 열린다!",
    "bookLine": "안개바람과 완전히 화해하고 맑아진 아침 안개병을 얻어 음악 왕국으로 향했다.",
    "grantFlag": "v27_forty_instrument_invite"
   }
  ],
  "titles": [
   {
    "key": "friend",
    "label": "정령의 세계 친구들의 단짝",
    "cond": "신뢰 4 이상 · 위험·비밀 거점 2곳 이상 성공",
    "line": "발광 버섯 길목부터 대정령의 빛나는 신전까지, 정령의 세계 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "guide",
    "label": "정령의 세계 지도꾼",
    "cond": "위험·비밀 거점 4곳 이상 성공",
    "line": "반딧불이 연못 아래 반딧불 보관 항아리부터 빛의 나비 제단 옆 나비 날개 창고까지, 정령의 세계 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "silly",
    "label": "파란 물방울 폭소 대장",
    "cond": "엉뚱 엔딩 3개 이상 · 해프닝 다수",
    "line": "소매에 번진 작은 집부터 프리즘 색깔 바꿔 입기·파란 비눗방울 대소동까지, 온 정령의 세계를 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "맑아진 아침 안개병을 받은 정령 친구",
    "cond": "기본 완주",
    "line": "대정령의 빛나는 신전에서 안개바람과 화해하고 대륙 열쇠 31 맑아진 아침 안개병을 받아, 제8성좌 〈거울의 별〉 세 번째 별을 밝혀낸 정령의 세계 친구."
   }
  ],
  "wounds": [
   {
    "key": "mushroom_spore_itch",
    "name": "버섯 포자 간질",
    "line": "발광 버섯 포자가 코끝을 간질여 재채기가 터졌다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "dew_slip",
    "name": "이슬 미끄럼",
    "line": "이슬에 발이 미끄러져 데굴 굴렀다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "bubble_pop",
    "name": "비눗방울 팡",
    "line": "터진 파란 비눗방울 물이 눈에 들어와 깜짝 놀랐다. 다음 주사위마다 보정 −1."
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
    "place": "발광 버섯 길목",
    "x": 150,
    "y": 640,
    "marker": "isle_glowing_mushroom_path.webp"
   },
   {
    "no": 2,
    "place": "반딧불이 연못",
    "x": 1180,
    "y": 770,
    "marker": "isle_firefly_pond.webp"
   },
   {
    "no": 3,
    "place": "속삭이는 잎사귀 숲",
    "x": 1490,
    "y": 330,
    "marker": "isle_whispering_leaf_forest.webp"
   },
   {
    "no": 4,
    "place": "이슬빛 샘터",
    "x": 650,
    "y": 640,
    "marker": "isle_dewlight_spring.webp"
   },
   {
    "no": 5,
    "place": "무지개 안개 다리",
    "x": 1040,
    "y": 430,
    "marker": "isle_rainbow_mist_bridge.webp"
   },
   {
    "no": 6,
    "place": "별빛 고목 아래",
    "x": 170,
    "y": 250,
    "marker": "isle_starlight_old_tree.webp"
   },
   {
    "no": 7,
    "place": "노랫소리 폭포",
    "x": 400,
    "y": 230,
    "marker": "isle_singing_waterfall.webp"
   },
   {
    "no": 8,
    "place": "빛의 나비 제단",
    "x": 570,
    "y": 385,
    "marker": "isle_light_butterfly_altar.webp"
   },
   {
    "no": 9,
    "place": "포근한 이끼 쉼터",
    "x": 860,
    "y": 570,
    "marker": "isle_cozy_moss_shelter.webp"
   },
   {
    "no": 10,
    "place": "대정령의 빛나는 신전",
    "x": 730,
    "y": 240,
    "marker": "isle_great_spirit_temple.webp"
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
    "name": "반딧불이 연못 아래 반딧불 보관 항아리",
    "kind": "secret",
    "icon": "❓",
    "x": 400,
    "y": 830,
    "needText": "동료 핍과 함께",
    "intro": "핍이 반딧불 유리등을 살랑 흔들며 연못가 갈대 사이의 작은 항아리를 가리킨다. \"여기 봐요! 내가 아끼는 반딧불과 옛 쪽지를 담아 둔 항아리예요. 내가 불빛으로 길을 밝혀 줄 테니, 같이 열어 봐요!\"",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "항아리 밑에서 반딧불 향이 밴 쪽지를 꺼냈다. 「속삭이는 잎사귀 숲의 나뭇잎마다 푸른 이슬이 맺혀 있다. 잎맥이 한 방향으로 모이는 곳에 파랑이 숨어 있다. 나뭇잎에 대고 쉬어도 된다고 속삭이면 숨은 길이 열린다」고 적혀 있다!",
     "clue": "firefly_pond_note",
     "clueLabel": "반딧불이 연못 아래 반딧불 보관 항아리의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "항아리 속 반딧불들이 한꺼번에 튀어 올라 핍과 함께 노란 불꽃 수염이 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 2,
     "why": "동료 핍과 함께해야 열려요 (27-02에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b2",
    "after": 3,
    "name": "속삭이는 잎사귀 숲 뒤편 낙엽 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 1380,
    "y": 130,
    "needText": "잎맥 귀걸이 또는 등불 1",
    "intro": "속삭이는 잎사귀 숲 뒤편, 낙엽과 잎맥 귀걸이가 쌓인 작은 창고가 숨어 있다. 잎맥 귀걸이를 귀에 걸고 나뭇잎들의 속삭임을 들으면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "잎맥 귀걸이",
    "bonusIf": {
     "item": "adv_27_03_leaf_vein_earring",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 이슬 향이 밴 쪽지를 찾았다. 「이슬빛 샘터의 이슬 구슬은 안개바람이 흘린 두려움 조각이다. 잡으려 하면 도망가고, 기다려 주면 스스로 손바닥에 내려앉는다」고 적혀 있다!",
     "clue": "leaf_forest_note",
     "clueLabel": "속삭이는 잎사귀 숲 뒤편 낙엽 보관 창고의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "쌓인 낙엽 더미가 와르르 무너져 머리를 톡 부딪혔다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_27_03_leaf_vein_earring"
      },
      {
       "lantern": 1
      }
     ],
     "why": "잎맥 귀걸이 또는 등불 1이 필요해요"
    }
   },
   {
    "id": "b3",
    "after": 4,
    "name": "이슬빛 샘터 옆 이슬 항아리 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 430,
    "y": 560,
    "needText": "등불 1을 태워 입장",
    "intro": "이슬빛 샘터 옆, 이슬 항아리와 오래된 돌판이 쌓인 작은 창고. 안쪽이 캄캄하다. 등불을 기울이며 들어간다.",
    "target": 5,
    "bonus": 1,
    "bonusFrom": "등불의 온기",
    "costLantern": 1,
    "success": {
     "text": "창고 구석에서 안개 향이 나는 쪽지를 찾았다. 「무지개 안개 다리는 파란 줄이 빠진 빈자리를 여섯 색이 돌아가며 감싸 안으면 다시 단단해진다. 안개가 하는 말을 가만히 들으면 그 속에 안개바람의 첫 마음이 담겨 있다」고 적혀 있다!",
     "clue": "dew_spring_note",
     "clueLabel": "이슬빛 샘터 옆 이슬 항아리 창고의 쪽지",
     "lantern": 1
    },
    "fail": {
     "text": "항아리가 넘어지며 이슬이 온몸에 쏟아져 발이 미끄러졌다.",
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
    "name": "무지개 안개 다리 아래 안개 그늘 쉼터",
    "kind": "rest",
    "icon": "♨",
    "x": 1250,
    "y": 560,
    "needText": "언제든",
    "intro": "무지개 안개 다리 옆, 안개가 부드러운 그늘을 드리운 아늑한 쉼터. 무지개나방 프리즘의 날개가 일렁이며 \"여기 앉아 숨을 고르세요! 별빛 고목까지는 안개 다리가 한참 이어진답니다—\" 하고 자리를 권한다.",
    "rest": {
     "text": "안개 그늘에 걸터앉으니 다리 위로 여섯 빛깔 산들바람이 잔잔히 불어와 지친 숨이 편안해진다. 등불이 다시 환해졌다.",
     "lantern": 1,
     "hp": 1,
     "label": "무지개 안개 다리 아래 안개 그늘 쉼터에서 한숨 (등불 +1 · 체력 +1)"
    },
    "need": {}
   },
   {
    "id": "b5",
    "after": 6,
    "name": "별빛 고목 아래 별단추 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 300,
    "y": 90,
    "needText": "동료 오울과 함께",
    "intro": "오울이 고목 별단추를 날개로 살짝 밀며 나무뿌리 틈의 작은 상자를 가리킨다. \"여기 봐요! 내가 모아 둔 반짝이는 별단추와 옛 쪽지가 든 상자예요. 내가 가지를 흔들어 줄 테니, 같이 살펴봐요!\"",
    "target": 4,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 별빛 향이 밴 쪽지를 꺼냈다. 「노랫소리 폭포는 파랑의 독창 차례마다 뚝 멈춘다. 숨이 찬 노래에는 작은 쉼표가 필요하다. 쉼표를 넣어 주면 더 맑고 예쁜 노래가 완성된다」고 적혀 있다!",
     "clue": "old_tree_note",
     "clueLabel": "별빛 고목 아래 별단추 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자가 기울며 별단추가 와르르 쏟아져 오울과 함께 별 모자 수염이 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 6,
     "why": "동료 오울과 함께해야 열려요 (27-06에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b6",
    "after": 8,
    "name": "빛의 나비 제단 옆 나비 날개 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 900,
    "y": 180,
    "needText": "빛의 나비 브로치 또는 등불 1",
    "intro": "빛의 나비 제단 옆, 반짝이는 나비 날개와 옛 두루마리가 쌓인 작은 창고가 숨어 있다. 빛의 나비 브로치를 비추면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "빛의 나비 브로치",
    "bonusIf": {
     "item": "adv_27_08_light_butterfly_brooch",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 아침 안개 향이 밴 두루마리를 찾았다. 「대정령의 빛나는 신전에서 안개바람의 이름을 불러 주면, 여덟 대륙을 덮었던 안개가 맑은 아침 안개로 걷히며 작은 빛의 창문이 열린다. 그 너머에서 마흔 개의 악기가 첫 박자를 친다」고 적혀 있다!",
     "clue": "butterfly_altar_note",
     "clueLabel": "빛의 나비 제단 옆 나비 날개 창고의 두루마리",
     "trust": 1
    },
    "fail": {
     "text": "나비 날개 뭉치가 와르르 쏟아져 머리를 톡 부딪혔다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_27_08_light_butterfly_brooch"
      },
      {
       "lantern": 1
      }
     ],
     "why": "빛의 나비 브로치 또는 등불 1이 필요해요"
    }
   }
  ],
  "mapshop": null,
  "titleRules": [
   {
    "key": "guide",
    "label": "정령의 세계 지도꾼",
    "check": {
     "branchSuccess": 4
    },
    "line": "반딧불이 연못 아래 반딧불 보관 항아리부터 빛의 나비 제단 옆 나비 날개 창고까지, 정령의 세계 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "friend",
    "label": "정령의 세계 친구들의 단짝",
    "check": {
     "trust": 4,
     "branchSuccess": 2
    },
    "line": "발광 버섯 길목부터 대정령의 빛나는 신전까지, 정령의 세계 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "silly",
    "label": "파란 물방울 폭소 대장",
    "check": {
     "quirkyEndings": 3
    },
    "line": "소매에 번진 작은 집부터 프리즘 색깔 바꿔 입기·파란 비눗방울 대소동까지, 온 정령의 세계를 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "맑아진 아침 안개병을 받은 정령 친구",
    "check": {},
    "line": "대정령의 빛나는 신전에서 안개바람과 화해하고 대륙 열쇠 31 맑아진 아침 안개병을 받아, 제8성좌 〈거울의 별〉 세 번째 별을 밝혀낸 정령의 세계 친구."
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
    "7": 4,
    "8": 5,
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
   "saveKey": "angae_theme38_v1",
   "mapshopKey": null,
   "rareClues": [
    "firefly_pond_note",
    "leaf_forest_note",
    "dew_spring_note",
    "old_tree_note",
    "butterfly_altar_note"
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
  "base": "themes/38/img/",
  "have": [
   "climax_27_10.webp",
   "cover.webp",
   "isle_cozy_moss_shelter.webp",
   "isle_dewlight_spring.webp",
   "isle_firefly_pond.webp",
   "isle_glowing_mushroom_path.webp",
   "isle_great_spirit_temple.webp",
   "isle_light_butterfly_altar.webp",
   "isle_rainbow_mist_bridge.webp",
   "isle_singing_waterfall.webp",
   "isle_starlight_old_tree.webp",
   "isle_whispering_leaf_forest.webp",
   "keeper_27_01.webp",
   "keeper_27_02.webp",
   "keeper_27_03.webp",
   "keeper_27_04.webp",
   "keeper_27_05.webp",
   "keeper_27_06.webp",
   "keeper_27_07.webp",
   "keeper_27_08.webp",
   "keeper_27_09.webp",
   "keeper_27_10.webp",
   "souv_27_01.webp",
   "souv_27_02.webp",
   "souv_27_03.webp",
   "souv_27_04.webp",
   "souv_27_05.webp",
   "souv_27_06.webp",
   "souv_27_07.webp",
   "souv_27_08.webp",
   "souv_27_09.webp",
   "souv_27_10.webp"
  ],
  "slots": {
   "cover": "cover.webp",
   "keeper": [
    "keeper_27_01.webp",
    "keeper_27_02.webp",
    "keeper_27_03.webp",
    "keeper_27_04.webp",
    "keeper_27_05.webp",
    "keeper_27_06.webp",
    "keeper_27_07.webp",
    "keeper_27_08.webp",
    "keeper_27_09.webp",
    "keeper_27_10.webp"
   ],
   "item": [
    "souv_27_01.webp",
    "souv_27_02.webp",
    "souv_27_03.webp",
    "souv_27_04.webp",
    "souv_27_05.webp",
    "souv_27_06.webp",
    "souv_27_07.webp",
    "souv_27_08.webp",
    "souv_27_09.webp",
    "souv_27_10.webp"
   ],
   "marker": [
    "isle_glowing_mushroom_path.webp",
    "isle_firefly_pond.webp",
    "isle_whispering_leaf_forest.webp",
    "isle_dewlight_spring.webp",
    "isle_rainbow_mist_bridge.webp",
    "isle_starlight_old_tree.webp",
    "isle_singing_waterfall.webp",
    "isle_light_butterfly_altar.webp",
    "isle_cozy_moss_shelter.webp",
    "isle_great_spirit_temple.webp"
   ],
   "climax": "climax_27_10.webp",
   "mapshopBg": null,
   "npc": [],
   "pieces": []
  }
 }
};
