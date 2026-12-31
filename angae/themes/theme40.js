/* 별빛 항해록 테마팩 · slot 40 · 정본 40 dream_world 「꿈속 세계」 《도망친 아침을 찾아서: 기억이 머무는 방》 (제8성좌 〈거울의 별〉 5/5장 · 400관문 대피날레) — 원문 무수정 · 규칙 층만 부가 */
/* schema angae.theme-pack/v1 · 빌드: work/beta_adventure_theme40_build/build_theme40.py · 검증: tools/validate_theme_pack.py */
(window.ANGAE_THEMES = window.ANGAE_THEMES || {})['40'] = {
 "schema": "angae.theme-pack/v1",
 "meta": {
  "schema": "angae.theme-pack/v1",
  "slot": "40",
  "themeNo": "40",
  "themeKey": "dream_world",
  "constellationId": "constellation_08_mirror",
  "constellationName": "제8성좌 〈거울의 별〉",
  "constellationOrder": 5,
  "chapterLabel": "제40장",
  "label": "꿈속 세계",
  "chapterTitle": "도망친 아침을 찾아서: 기억이 머무는 방",
  "hook": "4장 음악 왕국의 마흔 화음 대교향곡이 밤하늘을 울린 뒤, 은하수 징검다리 위로 잠옷 바람의 '어린 아침'이 펄쩍 뛰어올랐다. 그런데 깨우는 종이 울렸는데도 해가 뜨지 않는다! 별빛 나루터엔 별 대신 따뜻한 동전이 닿고, 구름 등대 섬에선 달이 구름 이불 속으로 숨어 버렸으며, 솜사탕 모래사장에선 모래가 한숨처럼 흩어진다. 어린 아침은 대체 왜 꿈 친구들이 사라질까 봐 두려워하며 달아난 걸까?",
  "hook51": "잠옷 바람이 스친 밤, 깨우는 종이 울렸는데도 해가 뜨지 않는다! 별 대신 동전이 내리는 별빛 나루터, 달이 이불 속에 숨은 구름 등대 섬—대체 아침은 어디로 간 걸까?",
  "worldKey": null,
  "worldKeyName": null,
  "derivedWorldKey": null,
  "constellationOnClear": "constellation_08_mirror",
  "prev": {
   "slot": "39",
   "themeNo": "39",
   "label": "음악 왕국",
   "chapterTitle": "한 박자짜리 도둑과 마흔 화음의 밤"
  },
  "next": null,
  "source": "P8_40_dream_world_master_full.md (332줄 · v1.1 12-23 병합 정본) · R02 40_dream_world.json 은 구본(미사용)",
  "saveKey": "angae_theme40_v1",
  "mapshopKey": null,
  "tone": {
   "accent": "#5a54a8",
   "glow": "#ffe7b0"
  },
  "copy": {
   "coverTitleHtml": "도망친 아침을 찾아서:<br>기억이 머무는 방",
   "finalPlace": "기억이 머무는 방",
   "titleWord": "꿈속 세계 칭호",
   "badTitles": {
    "lantern": "꺼져 가는 별빛 등불",
    "hp": "지친 꿈속 세계 여행자"
   },
   "companionHint": "동료가 함께할수록 주사위 성공 가능성이 높아져요 (최대 2명). 40-10 히든 대결말은 동료 4명 이상 · 위험 거점 성공 2회 이상 · 마음 거울 숨은 성향이 조건이에요.",
   "revoyageLabel": "재탐험 (꿈속 세계를 다시 걷기)",
   "voyageWord": "탐험"
  }
 },
 "gates": [
  {
   "no": 1,
   "id": "g01",
   "gateId": "dream_world/unit_01",
   "place": "별빛 나루터",
   "title": "별 대신 따뜻한 동전을 낸 막배 손님",
   "genre": "출발·추적 · 새벽 실밥 엮기",
   "link": "arc8_key_forty_harmony_baton 또는 adv_39_10_golden_footprint_light (4장 마흔 화음의 지휘봉 / 황금 발자국 조명)",
   "keeper": {
    "name": "별배수달 녹스",
    "short": "녹스",
    "img": "keeper_40_01.webp"
   },
   "souvenir": {
    "name": "햇살 나룻배",
    "id": "adv_40_01_sunlight_ferry",
    "img": "souv_40_01.webp"
   },
   "marker": "isle_starlight_ferry.webp",
   "map": [
    760,
    860
   ],
   "view": [
    43,
    58,
    1.9
   ],
   "narration": "별빛 나루터에 막배가 흔들린다. 별배수달 녹스가 콧수염을 움직이며 동전을 살펴본다. \"막배 손님이 별이 아니라 따뜻한 동전을 냈어요. 이상하지요?\"",
   "keeperLine": {
    "speaker": "녹스",
    "note": "",
    "text": "\"새벽 실밥이 풀려 밤하늘 실이 느슨해졌어요. 어두운 실과 밝은 잠옷 실밥을 감으며 밤하늘 한쪽을 주황빛으로 물들여 봐요!\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "나루터 바닥에 흩어진 새벽 실밥을 주워 빛깔과 방향을 살핀다",
     "result": "실밥이 밝은 주황빛과 어두운 남빛으로 나뉘어 있고, 주황빛 실밥이 수평선 한쪽을 가리킨다!",
     "marker": "(+1, 단서: d40_g1_thread_color)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "녹스에게 막배 손님이 언제부터 동전을 냈는지 다정히 넌지시 캔다",
     "result": "\"자정이 지나서요. 손님이 '아침이 오지 않아 걱정돼요'라고 하면서 동전을 놓고 갔어요.\" 녹스의 콧수염이 처진다.",
     "marker": "(+1, 단서: d40_g1_nox_tale)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "나룻배에 올라타 새벽 실밥을 양손으로 모아 크게 감아 본다",
     "result": "실밥을 감자 밤하늘 한쪽이 주황빛으로 물들기 시작한다!",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "햇살 나룻배의 돛을 살짝 펼쳐 밤하늘 어느 쪽이 밝아지는지 비춰 본다",
     "result": "돛에 비친 빛이 수평선 한쪽을 가리키며 아침이 숨어 있는 방향이 보인다!",
     "marker": "(+1, 단서: d40_g1_sail_glow)"
    }
   ],
   "memory": {
    "cond": "마흔 화음의 지휘봉 또는 39-10 기념품 「황금 발자국 조명」",
    "text": "4장의 마흔 화음의 지휘봉과 황금 발자국 조명으로 별빛 나루를 밝힌다! 지휘봉 끝에서 황금빛이 퍼지자 39개 세계의 불빛들이 물결 위에 별길처럼 늘어서 너를 배웅한다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "world",
        "id": "arc8_key_forty_harmony_baton"
       }
      },
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_39_10_golden_footprint_light"
       }
      }
     ],
     "why": "마흔 화음의 지휘봉 또는 39-10 기념품 「황금 발자국 조명」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 나루터 물결이 출렁이며 막배가 떠나려 한다. 녹스가 외친다. \"새벽 실밥이 느슨해져 밤하늘에서 아침이 길을 잃었어요! 나루터 등대 계기판의 세계·과학 상식 잠금을 풀어 실밥을 고정해 줘요!\"",
    "success": "실밥이 단단히 묶이며 수평선에 주황빛 새벽 길이 열렸고, 녹스가 신나게 노를 저었다! (주사위 +2)",
    "fail": "물결이 튀어 실밥이 엉켰지만, 녹스가 \"실뭉치가 멋진 왕관이 됐네요!\" 하며 웃자 둘 다 깔깔 웃었다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "새벽 실밥이 수평선 너머로 주황빛 길을 그리고, 그 끝에서 보송한 구름 길이 떠 있다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·짜기",
     "label": "녹스와 함께 어두운 실과 밝은 실밥을 번갈아 감아 새벽 길을 짠다 → 수평선에 반짝이는 실길이 놓인다!",
     "dice": false,
     "route": "r40_weave_threads",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "나룻배 노를 저어 주황빛 실길을 따라가 본다!",
     "dice": true,
     "route": "",
     "success": "노를 저을 때마다 물결이 반짝이며 배가 미끄러져 주황빛 끝자락에 사뿐 닿았다!",
     "fail": "노가 빙글 돌아 제자리를 맴돌았고, 녹스가 \"한 번 더 저으면 되죠!\" 하며 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·리듬",
     "label": "녹스와 함께 동전을 배 위에 올려 두고 맑은 소리를 리듬으로 삼는다 → 새벽 실밥이 한 땀씩 나아가며 밤하늘이 부드러워진다!",
     "dice": false,
     "route": "r40_coin_chime",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "녹스가 햇살 나룻배를 물가에 띄우며 묻는다. \"어두운 밤길을 떠나야 할 때, 무엇을 가장 챙기고 싶어?\"",
    "question": "어두운 밤길을 떠나야 할 때, 무엇을 가장 챙기고 싶어?",
    "hiddenTags": [
     "배려",
     "공감"
    ],
    "specialTags": [
     "용기",
     "근성"
    ],
    "replies": {
     "hidden": "그 마음이면 어두운 밤길도 따뜻한 새벽 실길로 바뀔 거예요.",
     "special": "노를 놓지 않는 그 마음, 첫 노를 젓는 탐험가 자리를 드릴게요!",
     "normal": "동전 소리를 잘 듣는 귀, 새벽 실밥도 기뻐하네요."
    }
   },
   "endings": [
    {
     "id": "v40_g01_normal",
     "tier": "normal",
     "label": "일반",
     "title": "주황빛 새벽 실길",
     "summary": "새벽 실밥을 감아 밤하늘 한쪽을 주황빛으로 밝히고, 햇살 나룻배를 받아 구름 등대 섬으로 향한다.",
     "bookLine": "",
     "grantFlag": "v40_dawn_thread_lit",
     "grantFlags": [
      "v40_dawn_thread_lit"
     ]
    },
    {
     "id": "v40_g01_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "별길 위의 배웅",
     "summary": "39개 세계의 불빛이 늘어서 배웅하는 가운데 주황빛 실길을 완성해 다음 섬으로 나아간다!",
     "bookLine": "",
     "grantFlag": "v40_starlight_sendoff",
     "grantFlags": [
      "v40_dawn_thread_lit",
      "v40_starlight_sendoff"
     ]
    },
    {
     "id": "v40_g01_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "실뭉치 새벽 왕관",
     "summary": "엉킨 실밥이 왕관이 된 채 녹스와 웃으며 나루터를 떠났다!",
     "bookLine": "",
     "grantFlag": "v40_dawn_thread_lit",
     "grantFlags": [
      "v40_dawn_thread_lit"
     ]
    },
    {
     "id": "v40_g01_special",
     "tier": "special",
     "label": "특별",
     "title": "첫 노를 젓는 탐험가",
     "summary": "마흔 화음의 지휘봉으로 별빛 나루를 밝혀, 녹스에게 '첫 노를 젓는 탐험가' 자리를 받는다!",
     "bookLine": "",
     "grantFlag": "v40_first_oar_explorer",
     "grantFlags": [
      "v40_dawn_thread_lit",
      "v40_starlight_sendoff",
      "v40_first_oar_explorer"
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
    "A": "실밥이 밝은 주황빛과 어두운 남빛으로 나뉘어 있고, 주황빛 실밥이 수평선 한쪽을 가리킨다!",
    "B": "\"자정이 지나서요. 손님이 '아침이 오지 않아 걱정돼요'라고 하면서 동전을 놓고 갔어요.\" 녹스의 콧수염이 처진다.",
    "C": "실밥을 감자 밤하늘 한쪽이 주황빛으로 물들기 시작한다!",
    "D": "돛에 비친 빛이 수평선 한쪽을 가리키며 아침이 숨어 있는 방향이 보인다!",
    "M": "4장의 마흔 화음의 지휘봉과 황금 발자국 조명으로 별빛 나루를 밝힌다! 지휘봉 끝에서 황금빛이 퍼지자 39개 세계의 불빛들이 물결 위에 별길처럼 늘어서 너를 배웅한다! (특별 엔딩 직결)",
    "F": "물결이 튀어 실밥이 엉켰지만, 녹스가 \"실뭉치가 멋진 왕관이 됐네요!\" 하며 웃자 둘 다 깔깔 웃었다."
   },
   "flagRaw": ""
  },
  {
   "no": 2,
   "id": "g02",
   "gateId": "dream_world/unit_02",
   "place": "구름 등대 섬",
   "title": "구름 이불 속에 숨은 달과 작은 한숨",
   "genre": "교감·관찰 · 등대 불빛 복원",
   "link": "adv_40_01_sunlight_ferry (40-01 햇살 나룻배)",
   "keeper": {
    "name": "등대양 루나",
    "short": "루나",
    "img": "keeper_40_02.webp"
   },
   "souvenir": {
    "name": "구름 등대 랜턴",
    "id": "adv_40_02_cloud_lighthouse_lantern",
    "img": "souv_40_02.webp"
   },
   "marker": "isle_cloud_lighthouse_island.webp",
   "map": [
    250,
    400
   ],
   "view": [
    0,
    38,
    1.9
   ],
   "narration": "구름이 등대처럼 솟은 '구름 등대 섬'. 등대양 루나가 구름 이불을 살짝 들추며 속삭인다. \"달이 아침을 피하려고 이불 속에 숨었어.\"",
   "keeperLine": {
    "speaker": "루나",
    "note": "",
    "text": "\"등대 불빛이 꺼지면 어린 아침이 길을 잃어요. 구름 이불 속 달의 작은 한숨을 달래 주자.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "등대 유리창에 맺힌 이슬과 달빛의 각도를 살핀다",
     "result": "달이 이불 끝자락에서 은은하게 빛나며 아침 쪽을 살피고 있다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "루나에게 달이 왜 숨었는지 묻는다",
     "result": "\"아침이 오면 꿈 친구들이 깨어날까 봐 걱정하는 거래요.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "구름 이불 가장자리에 손을 대고 \"괜찮아, 같이 가자\" 조용히 말을 건넨다",
     "result": "달이 살짝 고개를 내밀며 안심한다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "구름 등대 랜턴을 켜서 등대 거울에 새벽빛을 반사해 본다",
     "result": "부드러운 빛이 구름 위를 감싸며 길을 비춘다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "40-01 기념품 「햇살 나룻배」",
    "text": "40-01의 햇살 나룻배를 등대 난간에 띄워 주황빛 길을 잇는다! 나룻배의 빛이 달의 이불을 따뜻하게 감싸며 등대가 환하게 켜진다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_01_sunlight_ferry"
       }
      }
     ],
     "why": "40-01 기념품 「햇살 나룻배」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 구름 바람이 불어 등대 불빛이 꺼지려 한다. 루나가 등대 제어반의 천문·과학 상식 잠금을 가리킨다. \"불빛을 고정해야 아침이 길을 찾아!\"",
    "success": "등대 불빛이 환하게 켜지며 구름 위 길이 선명해졌다! (주사위 +2)",
    "fail": "빛이 구름 솜사탕에 번져 분홍 등대가 됐고, 루나가 \"오늘만 분홍 등대예요!\" 하며 웃었다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "달이 이불 밖으로 반쯤 나오며 솜사탕 모래사장 쪽을 가리킨다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·위로",
     "label": "루나와 함께 달의 이불을 다독이며 새벽빛을 건넨다.",
     "dice": false,
     "route": "r40_soothe_moon",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "등대 계단을 올라 랜턴을 높이 들어 본다!",
     "dice": true,
     "route": "",
     "success": "등대 꼭대기 계단에 올라 랜턴을 높이 들자, 구름 이불 사이로 새벽빛이 길게 뻗어 나간다!",
     "fail": "계단이 살짝 흔들려 랜턴이 폴짝 뛰었지만, 루나가 \"괜찮아요!\" 하며 웃어 주었다!"
    },
    {
     "idx": 2,
     "mark": "안전·합창",
     "label": "루나와 작은 자장가를 불러 달을 안심시킨다.",
     "dice": false,
     "route": "r40_moon_lullaby",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "루나가 구름 등대 랜턴을 건네며 묻는다. \"무언가가 두려워서 숨어 있을 때, 너는 어떤 빛을 비춰 주고 싶어?\"",
    "question": "무언가가 두려워서 숨어 있을 때, 너는 어떤 빛을 비춰 주고 싶어?",
    "hiddenTags": [
     "배려",
     "공감"
    ],
    "specialTags": [
     "용기",
     "근성"
    ],
    "replies": {
     "hidden": "두려움으로 숨어 있는 마음부터 비춰 주는 그 빛, 달이 안심하고 고개를 내밀 거예요.",
     "special": "흔들려도 불빛을 높이 드는 그 용기, 새벽을 비춘 등대지기의 불빛이 될 거예요!",
     "normal": "조용히 곁을 지켜 주는 다정함, 등대 불빛이 오래 환하게 빛나겠어요."
    }
   },
   "endings": [
    {
     "id": "v40_g02_normal",
     "tier": "normal",
     "label": "일반",
     "title": "이불 속의 작은 달",
     "summary": "달의 한숨을 달래 등대 불빛을 켜고, 구름 등대 랜턴을 받아 솜사탕 모래사장으로 향한다.",
     "bookLine": "",
     "grantFlag": "v40_moon_guided_dawn",
     "grantFlags": [
      "v40_moon_guided_dawn"
     ]
    },
    {
     "id": "v40_g02_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "등대 위의 새벽 약속",
     "summary": "달과 새벽의 약속을 확인한다!",
     "bookLine": "",
     "grantFlag": "v40_dawn_promise_kept",
     "grantFlags": [
      "v40_moon_guided_dawn",
      "v40_dawn_promise_kept"
     ]
    },
    {
     "id": "v40_g02_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "분홍 구름 등대",
     "summary": "분홍빛으로 물든 등대 아래서 루나와 웃음을 나눴다.",
     "bookLine": "",
     "grantFlag": "v40_moon_guided_dawn",
     "grantFlags": [
      "v40_moon_guided_dawn"
     ]
    },
    {
     "id": "v40_g02_special",
     "tier": "special",
     "label": "특별",
     "title": "새벽을 비춘 등대지기",
     "summary": "햇살 나룻배와 함께 등대를 밝혀, '새벽을 비춘 등대지기'가 된다!",
     "bookLine": "",
     "grantFlag": "v40_dawn_lighthouse_keeper",
     "grantFlags": [
      "v40_moon_guided_dawn",
      "v40_dawn_promise_kept",
      "v40_dawn_lighthouse_keeper"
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
    "A": "달이 이불 끝자락에서 은은하게 빛나며 아침 쪽을 살피고 있다!",
    "B": "\"아침이 오면 꿈 친구들이 깨어날까 봐 걱정하는 거래요.\"",
    "C": "달이 살짝 고개를 내밀며 안심한다!",
    "D": "부드러운 빛이 구름 위를 감싸며 길을 비춘다!",
    "M": "40-01의 햇살 나룻배를 등대 난간에 띄워 주황빛 길을 잇는다! 나룻배의 빛이 달의 이불을 따뜻하게 감싸며 등대가 환하게 켜진다! (특별 엔딩 직결)",
    "F": "빛이 구름 솜사탕에 번져 분홍 등대가 됐고, 루나가 \"오늘만 분홍 등대예요!\" 하며 웃었다."
   },
   "flagRaw": ""
  },
  {
   "no": 3,
   "id": "g03",
   "gateId": "dream_world/unit_03",
   "place": "솜사탕 모래사장",
   "title": "한숨처럼 흩어지는 모래와 기억의 문패",
   "genre": "탐색·수집 · 문패 복원",
   "link": "adv_40_02_cloud_lighthouse_lantern (40-02 구름 등대 랜턴)",
   "keeper": {
    "name": "모래가오리 레이",
    "short": "레이",
    "img": "keeper_40_03.webp"
   },
   "souvenir": {
    "name": "별모래 시계",
    "id": "adv_40_03_starsand_hourglass",
    "img": "souv_40_03.webp"
   },
   "marker": "isle_cotton_candy_beach.webp",
   "map": [
    170,
    760
   ],
   "view": [
    66,
    58,
    1.9
   ],
   "narration": "솜사탕처럼 보송한 '솜사탕 모래사장'. 모래가오리 레이가 날개를 펴며 모래 위 자국을 가리킨다.",
   "keeperLine": {
    "speaker": "레이",
    "note": "",
    "text": "\"모래가 한숨처럼 흩어져요. 그 안에 '기억이 머무는 방'의 작은 문패가 숨어 있어요.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "모래가 흩어지는 방향을 따라가며 자국의 끝을 찾는다",
     "result": "모래가 모인 자리에서 나무 문패 모서리가 반짝인다!",
     "marker": ""
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "레이에게 이 문패의 주인을 묻는다",
     "result": "\"첫 번째 여행자가 마지막으로 걸어 둔 문패예요.\"",
     "marker": ""
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "양손으로 모래를 조심스럽게 모아 문패를 꺼낸다",
     "result": "문패에 『기억이 머무는 방』 글자가 선명하다!",
     "marker": ""
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "별모래 시계를 모래 위에 대어 숨은 무늬를 띄운다",
     "result": "별빛과 함께 길 안내선이 나타난다!",
     "marker": ""
    }
   ],
   "memory": {
    "cond": "40-02 기념품 「구름 등대 랜턴」",
    "text": "랜턴 빛으로 모래사장을 비춰 문패의 금빛 테두리를 되살린다! (특별 엔딩 직결)",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_02_cloud_lighthouse_lantern"
       }
      }
     ],
     "why": "40-02 기념품 「구름 등대 랜턴」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "바람이 불어 모래가 문패를 다시 덮으려 한다. 레이가 자연·과학 상식 잠금을 가리킨다.",
    "success": "문패가 온전히 드러난다(+2).",
    "fail": "솜사탕 모래 눈사람이 만들어져 웃음이 터진다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "문패 뒷면에 별빛 도서관을 가리키는 작은 화살표가 새겨져 있다.",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·보관",
     "label": "문패를 닦아 품에 소중히 넣는다.",
     "dice": false,
     "route": "r40_keep_nameplate",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "레이의 날개를 타고 모래사장을 가로지른다.",
     "dice": true,
     "route": "",
     "success": "레이의 등에 올라 모래사장을 사뿐히 가로지르니, 문패가 가리킨 별빛 도서관 길이 또렷하게 보인다!",
     "fail": "솜사탕 같은 모래에 폭 빠졌지만, 레이가 날개를 펄럭이며 함께 웃었다!"
    },
    {
     "idx": 2,
     "mark": "안전·표식",
     "label": "모래 위에 별 모양을 그려 다음 길잡이로 삼는다.",
     "dice": false,
     "route": "r40_sand_star",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "레이가 별모래 시계를 건네며 묻는다. \"흩어지는 기억 속에서 꼭 지키고 싶은 한 가지는 뭐야?\"",
    "question": "흩어지는 기억 속에서 꼭 지키고 싶은 한 가지는 뭐야?",
    "hiddenTags": [
     "배려",
     "공감"
    ],
    "specialTags": [
     "용기",
     "근성"
    ],
    "replies": {
     "hidden": "흩어지는 기억 속에서도 소중한 것을 먼저 떠올리는 마음, 문패의 금빛이 되살아났어요.",
     "special": "모래바람에도 굽히지 않는 그 마음, 모래사장의 기록자로 남을 거예요!",
     "normal": "작은 흔적도 놓치지 않는 눈, 기억의 문패가 길을 가리키네요."
    }
   },
   "endings": [
    {
     "id": "v40_g03_normal",
     "tier": "normal",
     "label": "일반",
     "title": "모래 속 문패",
     "summary": "기억이 머무는 방의 문패를 찾고, 별모래 시계를 받아 별빛 도서관으로 향한다.",
     "bookLine": "",
     "grantFlag": "v40_memory_room_nameplate",
     "grantFlags": [
      "v40_memory_room_nameplate"
     ]
    },
    {
     "id": "v40_g03_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "금빛 문패의 안내",
     "summary": "문패 뒷면의 화살표를 따라 도서관 길을 연다.",
     "bookLine": "",
     "grantFlag": "v40_nameplate_arrow",
     "grantFlags": [
      "v40_memory_room_nameplate",
      "v40_nameplate_arrow"
     ]
    },
    {
     "id": "v40_g03_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "솜사탕 모래 눈사람",
     "summary": "모래 눈사람과 함께 웃음을 남겼다.",
     "bookLine": "",
     "grantFlag": "v40_memory_room_nameplate",
     "grantFlags": [
      "v40_memory_room_nameplate"
     ]
    },
    {
     "id": "v40_g03_special",
     "tier": "special",
     "label": "특별",
     "title": "모래사장의 기록자",
     "summary": "랜턴 빛으로 문패를 되살려, '모래사장의 기록자'가 된다.",
     "bookLine": "",
     "grantFlag": "v40_nameplate_arrow",
     "grantFlags": [
      "v40_memory_room_nameplate",
      "v40_nameplate_arrow"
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
    "A": "모래가 모인 자리에서 나무 문패 모서리가 반짝인다!",
    "B": "\"첫 번째 여행자가 마지막으로 걸어 둔 문패예요.\"",
    "C": "문패에 『기억이 머무는 방』 글자가 선명하다!",
    "D": "별빛과 함께 길 안내선이 나타난다!",
    "M": "랜턴 빛으로 모래사장을 비춰 문패의 금빛 테두리를 되살린다! (특별 엔딩 직결)",
    "F": "솜사탕 모래 눈사람이 만들어져 웃음이 터진다."
   },
   "flagRaw": ""
  },
  {
   "no": 4,
   "id": "g04",
   "gateId": "dream_world/unit_04",
   "place": "별빛 도서관",
   "title": "밤마다 펼쳐지는 책장과 '처음 길을 떠난 날'",
   "genre": "기억·독서 · 첫마음 문장 복원",
   "link": "adv_40_03_starsand_hourglass (40-03 별모래 시계)",
   "keeper": {
    "name": "책여우 소피",
    "short": "소피",
    "img": "keeper_40_04.webp"
   },
   "souvenir": {
    "name": "별빛 책갈피",
    "id": "adv_40_04_starlight_bookmark",
    "img": "souv_40_04.webp"
   },
   "marker": "isle_starlight_library.webp",
   "map": [
    560,
    210
   ],
   "view": [
    26,
    17,
    1.9
   ],
   "narration": "높다란 책장들이 별빛처럼 허공에 떠다니는 '별빛 도서관'. 페이지마다 39개 세계의 풍경이 반짝이다가 바람이 불면 조용히 접힌다. 책여우 소피가 꼬리로 두꺼운 책 한 권을 끌어내려 너 앞에 펼친다.",
   "keeperLine": {
    "speaker": "소피",
    "note": "",
    "text": "\"이 책의 마지막 장엔 '처음 길을 떠난 날의 내 마음'이 적혀 있어요. 바람이 페이지를 넘겨 버리기 전에 첫 줄을 붙잡아야 해요.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "책등에 새겨진 별자리 문양을 차례로 맞추며 마지막 장의 위치를 찾는다",
     "result": "여백 끝에 희미한 붓글씨 흔적이 이어지며, 첫 여행자가 남긴 페이지 번호가 또렷해진다.",
     "marker": "(+1, 단서: d40_g4_spine_stars)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "소피에게 첫 여행자가 이 책을 남긴 까닭을 묻는다",
     "result": "\"돌아올 길보다 떠나던 날의 떨림을 잊지 않으려 했대요. 그 마음이 남아 있어야 다음 장도 열린다고요.\"",
     "marker": "(+1, 단서: d40_g4_sophie_note)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "책장 징검다리를 건너 펼쳐진 페이지를 양손으로 붙잡는다",
     "result": "책장이 한 번 묵직하게 흔들리더니, 번져 있던 잉크가 맑게 가라앉으며 첫 문장이 드러난다.",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "별모래 시계를 여백 위에 대어 지워진 문장을 띄운다",
     "result": "금빛 모래가 글자 홈을 따라 흐르며 '처음 길을 떠난 날'의 고백이 선명하게 떠오른다.",
     "marker": "(+1, 단서: d40_g4_margin_glow)"
    }
   ],
   "memory": {
    "cond": "40-03 기념품 「별모래 시계」",
    "text": "별모래 시계와 별빛 책갈피를 책장 틈에 나란히 꽂는다. 1부 산호초 만의 편지부터 39개 세계 문지기들이 남긴 첫마음이 한 줄 빛으로 이어지며, 도서관 전체가 잔잔한 종소리처럼 울린다.",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_03_starsand_hourglass"
       }
      }
     ],
     "why": "40-03 기념품 「별모래 시계」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "그때 서가 중력이 흔들리며 책장이 쾅 닫히려 한다. 소피가 난간 옆 서가 중력 고정판을 가리키며 외친다. \"고정판을 풀어야 첫 문장이 지워지지 않아요!\"",
    "success": "책장이 반듯하게 멈춰 서며 첫마음 문장이 또렷하게 빛난다. (+2)",
    "fail": "책갈피가 날아올라 비행선처럼 선반을 한 바퀴 돌고, 소피가 \"비상 착륙!\" 하며 웃음을 터뜨린다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "첫마음 문장이 또렷하게 빛나며, 여백 끝에 꿈속 기차역으로 이어지는 은빛 선로가 떠오른다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·정독",
     "label": "첫마음 문장을 끝까지 소리 내어 읽는다 → 책장이 조용히 고개를 끄덕이며 다음 길목을 비춘다.",
     "dice": false,
     "route": "r40_read_first_heart",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "떠다니는 책장을 밟고 마지막 페이지에 닿는다.",
     "dice": true,
     "route": "",
     "success": "사뿐히 착지해 마지막 페이지를 지켜 내자 별빛이 책등 전체로 번진다.",
     "fail": "두꺼운 사전 위에 털썩 앉았지만, 소피가 꼬리로 책장을 받쳐 주며 웃음을 자아낸다."
    },
    {
     "idx": 2,
     "mark": "안전·표식",
     "label": "별빛 책갈피로 다음 장의 길잡이를 남긴다 → 책장 사이에 은빛 안내선이 뻗어 나간다.",
     "dice": false,
     "route": "r40_bookmark_glow",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "소피가 책갈피를 흔들며 묻는다. \"처음 모험을 시작했을 때의 마음은 지금과 어떻게 달라졌어?\"",
    "question": "처음 모험을 시작했을 때의 마음은 지금과 어떻게 달라졌어?",
    "hiddenTags": [
     "공감"
    ],
    "specialTags": [
     "용기"
    ],
    "replies": {
     "hidden": "그 마음이 이 책의 첫 줄을 살려 냈어요",
     "special": "그 시작이 참 늠름했지요",
     "normal": "꾸준함이 가장 단단한 기록이에요"
    }
   },
   "endings": [
    {
     "id": "v40_g04_normal",
     "tier": "normal",
     "label": "일반",
     "title": "첫 마음의 책장",
     "summary": "떠다니는 책장 사이에서 첫 여행자가 남긴 출발의 문장을 확인하고, 별빛 책갈피를 챙겨 꿈속 기차역으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g04_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "여백에 남은 출발선",
     "summary": "여백에 숨은 문장을 끝까지 읽어 내며 그 문장을 마음에 새기고, 처음 떠나던 날의 떨림을 현재의 걸음과 잇는다.",
     "bookLine": "",
     "grantFlag": "v40_first_heart_page",
     "grantFlags": [
      "v40_first_heart_page"
     ]
    },
    {
     "id": "v40_g04_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "날아다니는 책갈피",
     "summary": "서가 중력이 풀리며 솟구친 책갈피를 소피와 쫓아다니다 책장 위에서 한바탕 웃음꽃을 피운다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g04_special",
     "tier": "special",
     "label": "특별",
     "title": "도서관의 기억 사서",
     "summary": "별모래 시계와 책갈피로 39개 세계의 첫마음을 한 줄로 묶어, 소피에게 '도서관의 기억 사서' 호칭을 받는다.",
     "bookLine": "",
     "grantFlag": "v40_first_heart_page",
     "grantFlags": [
      "v40_first_heart_page"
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
    "A": "여백 끝에 희미한 붓글씨 흔적이 이어지며, 첫 여행자가 남긴 페이지 번호가 또렷해진다.",
    "B": "\"돌아올 길보다 떠나던 날의 떨림을 잊지 않으려 했대요. 그 마음이 남아 있어야 다음 장도 열린다고요.\"",
    "C": "책장이 한 번 묵직하게 흔들리더니, 번져 있던 잉크가 맑게 가라앉으며 첫 문장이 드러난다.",
    "D": "금빛 모래가 글자 홈을 따라 흐르며 '처음 길을 떠난 날'의 고백이 선명하게 떠오른다.",
    "M": "별모래 시계와 별빛 책갈피를 책장 틈에 나란히 꽂는다. 1부 산호초 만의 편지부터 39개 세계 문지기들이 남긴 첫마음이 한 줄 빛으로 이어지며, 도서관 전체가 잔잔한 종소리처럼 울린다.",
    "F": "책갈피가 날아올라 비행선처럼 선반을 한 바퀴 돌고, 소피가 \"비상 착륙!\" 하며 웃음을 터뜨린다."
   },
   "flagRaw": ""
  },
  {
   "no": 5,
   "id": "g05",
   "gateId": "dream_world/unit_05",
   "place": "꿈속 기차역",
   "title": "아직 오지 않은 새벽의 좌석",
   "genre": "기다림·환대 · 창가 좌석 준비",
   "link": "adv_40_04_starlight_bookmark (40-04 별빛 책갈피)",
   "keeper": {
    "name": "역토끼 미로",
    "short": "미로",
    "img": "keeper_40_05.webp"
   },
   "souvenir": {
    "name": "새벽 승차표",
    "id": "adv_40_05_dawn_ticket",
    "img": "souv_40_05.webp"
   },
   "marker": "isle_dream_train_station.webp",
   "map": [
    800,
    610
   ],
   "view": [
    33,
    58,
    1.9
   ],
   "narration": "은하수 선로가 뻗은 '꿈속 기차역'. 승객이 없는 승강장 한가운데 창가 좌석 하나만 환하게 비어 있다. 역토끼 미로가 하얀 장갑으로 좌석 팔걸이를 닦는다.",
   "keeperLine": {
    "speaker": "미로",
    "note": "",
    "text": "\"아직 오지 않은 '어린 아침'을 위해 이 자리를 비워 뒀어요. 늦어도 괜찮다는 표시를 남겨 둡시다.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "좌석 번호판과 펀치 자국을 대조한다",
     "result": "0번 열차·달빛 버스와 같은 톱니 무늬가 새겨져 있으며, 승차 시각 칸이 비어 있다.",
     "marker": "(+1, 단서: d40_g5_seat_punch)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "미로에게 막차 시간표의 뜻을 묻는다",
     "result": "\"새벽은 늦는 게 아니라, 마음이 준비될 때 정확히 도착한대요.\"",
     "marker": "(+1, 단서: d40_g5_miro_tale)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "창가 좌석에 꽃잎 방석을 정성껏 깐다",
     "result": "방석이 내려앉으며 은은한 향기가 승강장을 감싼다.",
     "marker": "(배려 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "새벽 승차표를 빛에 비춰 도착 시각을 맞춘다",
     "result": "창밖 선로 위로 새벽빛 안내선이 길게 이어진다.",
     "marker": "(+1, 단서: d40_g5_ticket_time)"
    }
   ],
   "memory": {
    "cond": "40-04 기념품 「별빛 책갈피」",
    "text": "별빛 책갈피로 창가 좌석에 새벽빛을 예약한다. 책갈피의 빛이 좌석 등받이에 스며들며 어린 아침이 돌아올 자리를 환하게 지킨다.",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_04_starlight_bookmark"
       }
      }
     ],
     "why": "40-04 기념품 「별빛 책갈피」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "신호등이 붉게 깜빡이며 승강장 안내판이 흔들린다. 미로가 제어판을 가리키며 외친다. \"선로 신호를 고정해야 새벽 열차가 길을 잃지 않아요!\"",
    "success": "정시 안내등이 켜지며 달빛 거울 정원으로 가는 길이 열린다. (+2)",
    "fail": "꽃잎 기차 꼬리잡기가 벌어져 승강장 전체가 웃음으로 가득 찬다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "정시 안내등이 환하게 켜지며, 선로 너머 달빛 거울 정원으로 가는 길이 열린다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·환대",
     "label": "꽃잎 방석을 고르고 좌석 표찰을 건다 → 좌석이 따뜻한 품처럼 정돈된다.",
     "dice": false,
     "route": "r40_lay_petal_seat",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "승강장을 달려 새벽 표지판에 닿는다.",
     "dice": true,
     "route": "",
     "success": "바람을 가르며 표지판에 닿자 안내등이 환하게 켜진다.",
     "fail": "꽃잎 방석에 미끄러졌지만, 미로가 귀로 방석을 잡아 주며 웃음을 터뜨린다."
    },
    {
     "idx": 2,
     "mark": "안전·각인",
     "label": "새벽 승차표에 첫 도착 도장을 찍는다 → 맑은 펀치 소리가 선로를 울린다.",
     "dice": false,
     "route": "r40_punch_dawn_ticket",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "미로가 승차표를 들어 보이며 묻는다. \"아직 오지 않은 누군가를 위해 자리를 미리 비워 두는 건 어떤 의미일까?\"",
    "question": "아직 오지 않은 누군가를 위해 자리를 미리 비워 두는 건 어떤 의미일까?",
    "hiddenTags": [
     "배려"
    ],
    "specialTags": [
     "책임"
    ],
    "replies": {
     "hidden": "그 한마디가 창가 좌석을 따뜻하게 만들어요",
     "special": "그 마음이 다음 열차를 불러요",
     "normal": "이 역의 시계도 그걸 알지요"
    }
   },
   "endings": [
    {
     "id": "v40_g05_normal",
     "tier": "normal",
     "label": "일반",
     "title": "비워 둔 창가 좌석",
     "summary": "승객 없는 승강장의 창가 좌석을 살피고, 새벽 승차표를 받아 달빛 거울 정원으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g05_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "새벽을 기다리는 꽃잎",
     "summary": "꽃잎 방석과 새벽빛 예약을 마쳐 창가 자리를 준비하고, 늦지 않은 도착을 약속한다.",
     "bookLine": "",
     "grantFlag": "v40_dawn_seat_ready",
     "grantFlags": [
      "v40_dawn_seat_ready"
     ]
    },
    {
     "id": "v40_g05_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "꽃잎 기차 꼬리잡기",
     "summary": "신호등이 깜빡이는 틈에 꽃잎 기차 꼬리잡기를 벌이며 승강장 전체가 웃음바다가 된다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g05_special",
     "tier": "special",
     "label": "특별",
     "title": "꿈속 역의 차장",
     "summary": "별빛 책갈피로 창가 좌석에 새벽빛을 밝혀, 미로에게 '꿈속 역의 차장' 견장을 받는다.",
     "bookLine": "",
     "grantFlag": "v40_dawn_seat_ready",
     "grantFlags": [
      "v40_dawn_seat_ready"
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
    "A": "0번 열차·달빛 버스와 같은 톱니 무늬가 새겨져 있으며, 승차 시각 칸이 비어 있다.",
    "B": "\"새벽은 늦는 게 아니라, 마음이 준비될 때 정확히 도착한대요.\"",
    "C": "방석이 내려앉으며 은은한 향기가 승강장을 감싼다.",
    "D": "창밖 선로 위로 새벽빛 안내선이 길게 이어진다.",
    "M": "별빛 책갈피로 창가 좌석에 새벽빛을 예약한다. 책갈피의 빛이 좌석 등받이에 스며들며 어린 아침이 돌아올 자리를 환하게 지킨다.",
    "F": "꽃잎 기차 꼬리잡기가 벌어져 승강장 전체가 웃음으로 가득 찬다."
   },
   "flagRaw": ""
  },
  {
   "no": 6,
   "id": "g06",
   "gateId": "dream_world/unit_06",
   "place": "달빛 거울 정원",
   "title": "39개 세계가 남긴 반짝이는 그림자",
   "genre": "연결·성찰 · 그림자 산책로 복원",
   "link": "adv_40_05_dawn_ticket (40-05 새벽 승차표)",
   "keeper": {
    "name": "거울부엉이 노바",
    "short": "노바",
    "img": "keeper_40_06.webp"
   },
   "souvenir": {
    "name": "거울 정원 조각",
    "id": "adv_40_06_mirror_garden_piece",
    "img": "souv_40_06.webp"
   },
   "marker": "isle_moonlit_mirror_garden.webp",
   "map": [
    700,
    420
   ],
   "view": [
    45,
    42,
    1.9
   ],
   "narration": "잔잔한 거울 수면마다 1~39번 세계 문지기들의 그림자가 은은히 비치는 '달빛 거울 정원'. 거울부엉이 노바가 날개를 접고 수면 위를 살핀다.",
   "keeperLine": {
    "speaker": "노바",
    "note": "",
    "text": "\"그림자 하나가 빠지면 정원이 기울어요. 지나온 길의 얼굴들을 한 줄로 이어 봅시다.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "거울 속 문양과 그림자 길이를 맞춰 본다",
     "result": "끊어진 선이 매끄러운 원형 산책로로 이어진다.",
     "marker": "(+1, 단서: d40_g6_mirror_arc)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "노바에게 그림자들이 전하는 안부를 듣는다",
     "result": "\"네가 멈추지 않고 걸어온 덕분에 여기까지 왔대요.\"",
     "marker": "(+1, 단서: d40_g6_nova_greeting)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "거울 징검다리를 건너 빈 그림자에 손을 내민다",
     "result": "수면이 잔잔히 빛나며 손끝에 화답한다.",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "새벽 승차표로 39개 그림자를 한 줄 원형 산책로로 잇는다",
     "result": "정원 중앙에 빛의 고리가 떠오른다.",
     "marker": "(+1, 단서: d40_g6_loop_path)"
    }
   ],
   "memory": {
    "cond": "40-05 기념품 「새벽 승차표」",
    "text": "새벽 승차표와 거울 정원 조각이 맞물린다. 5부 '창문에 비친 나의 방'과 8부 거울이 하나로 이어지며 정원 전체가 맑아진다.",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_05_dawn_ticket"
       }
      }
     ],
     "why": "40-05 기념품 「새벽 승차표」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "반사경 각도가 어긋나 그림자들이 흩어지려 한다. 노바가 조율판을 가리키며 외친다. \"각도를 맞춰야 정원의 고리가 유지돼요!\"",
    "success": "39개 그림자가 제자리를 찾으며 정원이 환하게 빛난다. (+2)",
    "fail": "거울 속 나비 떼가 쏟아져 정원 위를 빙글빙글 돈다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "빛의 고리가 완성되며, 정원 너머 무지개 잠자리 구름 쪽으로 산책로가 이어진다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·연결",
     "label": "빈 그림자 사이에 빛의 실을 건다 → 끊겼던 산책로가 온전해진다.",
     "dice": false,
     "route": "r40_link_shadows",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "거울 미로를 건너 중앙 고리에 닿는다.",
     "dice": true,
     "route": "",
     "success": "흔들림 없이 고리에 닿아 정원 전체에 빛을 돌린다.",
     "fail": "거울 징검다리에서 퐁당 튀었지만, 노바가 날개로 물결을 잡아 주며 웃음을 자아낸다."
    },
    {
     "idx": 2,
     "mark": "안전·반사",
     "label": "정원 수면으로 어린 아침의 구름을 비춘다 → 수면 위로 새벽빛이 번진다.",
     "dice": false,
     "route": "r40_garden_reflection",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "노바가 수면 위를 내려다보며 묻는다. \"함께 걸어온 사람들의 흔적이 내 곁에 남아 있다는 걸 느낄 때 어떤 기분이 들어?\"",
    "question": "함께 걸어온 사람들의 흔적이 내 곁에 남아 있다는 걸 느낄 때 어떤 기분이 들어?",
    "hiddenTags": [
     "공동체의식"
    ],
    "specialTags": [
     "협력"
    ],
    "replies": {
     "hidden": "거울이 그 고마움을 오래 비출 거예요",
     "special": "여덟 대륙이 그렇게 이어졌지요",
     "normal": "그 마음이 정원을 지탱해요"
    }
   },
   "endings": [
    {
     "id": "v40_g06_normal",
     "tier": "normal",
     "label": "일반",
     "title": "정원의 그림자 산책로",
     "summary": "거울 수면에 비친 39개 세계의 그림자를 확인하고, 거울 정원 조각을 챙겨 무지개 잠자리 구름으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g06_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "서른아홉 개의 등불",
     "summary": "끊어진 그림자 선을 원형 산책로로 이어 서른아홉 개의 그림자를 잇고 정원을 밝힌다.",
     "bookLine": "",
     "grantFlag": "v40_thirtynine_shadows_linked",
     "grantFlags": [
      "v40_thirtynine_shadows_linked"
     ]
    },
    {
     "id": "v40_g06_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "거울 나비 떼 소동",
     "summary": "반사경이 흔들리며 쏟아진 거울 나비 떼와 춤추다 정원 한가운데서 폭소한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g06_special",
     "tier": "special",
     "label": "특별",
     "title": "빛을 엮는 정원사",
     "summary": "새벽 승차표와 정원 조각을 맞물려 5부 '창문에 비친 나의 방'과 이어 내고, 노바의 인정을 받는다.",
     "bookLine": "",
     "grantFlag": "v40_thirtynine_shadows_linked",
     "grantFlags": [
      "v40_thirtynine_shadows_linked"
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
    "A": "끊어진 선이 매끄러운 원형 산책로로 이어진다.",
    "B": "\"네가 멈추지 않고 걸어온 덕분에 여기까지 왔대요.\"",
    "C": "수면이 잔잔히 빛나며 손끝에 화답한다.",
    "D": "정원 중앙에 빛의 고리가 떠오른다.",
    "M": "새벽 승차표와 거울 정원 조각이 맞물린다. 5부 '창문에 비친 나의 방'과 8부 거울이 하나로 이어지며 정원 전체가 맑아진다.",
    "F": "거울 속 나비 떼가 쏟아져 정원 위를 빙글빙글 돈다."
   },
   "flagRaw": "",
   "gift": {
    "lantern": 1,
    "label": "거울 정원 조각의 은은한 빛"
   }
  },
  {
   "no": 7,
   "id": "g07",
   "gateId": "dream_world/unit_07",
   "place": "무지개 잠자리 구름",
   "title": "꿈 친구들이 사라질까 봐 무서웠던 아침",
   "genre": "공감·동행 · 두려움 녹이기",
   "link": "adv_40_06_mirror_garden_piece (40-06 거울 정원 조각)",
   "keeper": {
    "name": "잠자리냥이 클라우드",
    "short": "클라우드",
    "img": "keeper_40_07.webp"
   },
   "souvenir": {
    "name": "무지개 잠옷 깃",
    "id": "adv_40_07_rainbow_pajama_feather",
    "img": "souv_40_07.webp"
   },
   "marker": "isle_rainbow_dragonfly_cloud.webp",
   "map": [
    860,
    115
   ],
   "view": [
    52,
    7,
    1.9
   ],
   "narration": "구름 끝에서 잠옷 바람의 '어린 아침'이 작은 손을 꼭 쥔 채 떨고 있다. 잠자리냥이 클라우드가 날개를 낮추며 다가온다.",
   "keeperLine": {
    "speaker": "클라우드",
    "note": "",
    "text": "\"아침이 오면 꿈 친구들이 사라질까 봐 무서워했어요. 깨어나도 기억은 남는다고 말해 주세요.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "구름 끝 이슬 자국과 잠옷 깃의 색을 살핀다",
     "result": "눈물 자국이 따뜻한 이슬로 번지며 깃 끝이 반짝인다.",
     "marker": "(+1, 단서: d40_g7_feather_hue)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "어린 아침이 두려워하는 까닭을 조용히 듣는다",
     "result": "\"함께 웃은 시간은 아침이 와도 지워지지 않으니까요.\"",
     "marker": "(+1, 단서: d40_g7_dawn_fear)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "손을 맞잡고 \"깨어나도 기억은 남아\"라고 다독인다",
     "result": "어린 아침의 숨이 고르게 가라앉는다.",
     "marker": "(공감 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "무지개 잠옷 깃으로 구름 그물을 엮어 발밑을 받친다",
     "result": "구름이 탄탄하게 흔들림을 막는다.",
     "marker": "(+1, 단서: d40_g7_cloud_net)"
    }
   ],
   "memory": {
    "cond": "40-06 기념품 「거울 정원 조각」",
    "text": "거울 정원 조각에 비친 39개 세계의 웃음을 보여 준다. 거울 속 친구들의 얼굴이 떠오르자 어린 아침의 두려움이 스르르 녹는다.",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_06_mirror_garden_piece"
       }
      }
     ],
     "why": "40-06 기념품 「거울 정원 조각」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "상승 기류가 흔들리며 구름 가장자리가 낮아진다. 클라우드가 조절판을 가리키며 외친다. \"부력을 맞춰야 어린 아침이 안전하게 올라와요!\"",
    "success": "부력이 안정되며 어린 아침이 구름 위로 올라선다. (+2)",
    "fail": "솜사탕 구름 미끄럼틀이 펼쳐져 모두가 웃으며 착지한다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "어린 아침의 두려움이 스르르 녹으며, 구름 너머 별자리 종탑의 종소리가 은은하게 들려온다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·동행",
     "label": "손을 놓지 않고 구름 중앙으로 함께 걷는다 → 두 걸음이 나란히 맞물린다.",
     "dice": false,
     "route": "r40_hold_dawn_hand",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 5",
     "label": "구름 끝을 건너 어린 아침을 품에 안는다.",
     "dice": true,
     "route": "",
     "success": "바람을 타고 단번에 건너 어린 아침을 환한 품에 안는다.",
     "fail": "솜사탕 구름에 폭 빠졌지만, 클라우드가 꼬리로 끌어올려 웃음을 자아낸다."
    },
    {
     "idx": 2,
     "mark": "안전·약속",
     "label": "잠옷 깃에 새벽 약속을 묶는다 → 무지개 매듭이 단단히 조여진다.",
     "dice": false,
     "route": "r40_pajama_promise",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "클라우드가 꼬리를 감으며 묻는다. \"소중한 것이 끝날까 봐 두려워하는 친구에게 어떤 약속을 해 주고 싶어?\"",
    "question": "소중한 것이 끝날까 봐 두려워하는 친구에게 어떤 약속을 해 주고 싶어?",
    "hiddenTags": [
     "공감"
    ],
    "specialTags": [
     "용기"
    ],
    "replies": {
     "hidden": "그 말이면 아침이 덜 무섭겠어요",
     "special": "참 늠름한 약속이네요",
     "normal": "그게 제일 믿음직해요"
    }
   },
   "endings": [
    {
     "id": "v40_g07_normal",
     "tier": "normal",
     "label": "일반",
     "title": "구름 끝의 손잡음",
     "summary": "구름 끝에 매달린 어린 아침의 손을 잡고 진정시킨 뒤, 무지개 잠옷 깃을 받아 별자리 종탑으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g07_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "사라지지 않는 기억",
     "summary": "39개 세계의 웃음을 보여 주며 어린 아침과 손을 잡고, 깨어나도 이어질 기억을 약속한다.",
     "bookLine": "",
     "grantFlag": "v40_dawn_hand_held",
     "grantFlags": [
      "v40_dawn_hand_held"
     ]
    },
    {
     "id": "v40_g07_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "솜사탕 구름 미끄럼",
     "summary": "부력 조절이 흔들리며 펼쳐진 솜사탕 구름 미끄럼틀에서 모두가 환하게 웃는다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g07_special",
     "tier": "special",
     "label": "특별",
     "title": "아침을 품은 벗",
     "summary": "거울 정원 조각의 빛으로 두려움을 녹여 내어, 클라우드에게 '아침을 품은 벗' 증표를 받는다.",
     "bookLine": "",
     "grantFlag": "v40_dawn_hand_held",
     "grantFlags": [
      "v40_dawn_hand_held"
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
    "A": "눈물 자국이 따뜻한 이슬로 번지며 깃 끝이 반짝인다.",
    "B": "\"함께 웃은 시간은 아침이 와도 지워지지 않으니까요.\"",
    "C": "어린 아침의 숨이 고르게 가라앉는다.",
    "D": "구름이 탄탄하게 흔들림을 막는다.",
    "M": "거울 정원 조각에 비친 39개 세계의 웃음을 보여 준다. 거울 속 친구들의 얼굴이 떠오르자 어린 아침의 두려움이 스르르 녹는다.",
    "F": "솜사탕 구름 미끄럼틀이 펼쳐져 모두가 웃으며 착지한다."
   },
   "flagRaw": ""
  },
  {
   "no": 8,
   "id": "g08",
   "gateId": "dream_world/unit_08",
   "place": "별자리 종탑",
   "title": "여덟 성좌가 모이는 새벽의 종",
   "genre": "조화·집중 · 여덟 성좌 공명",
   "link": "adv_40_07_rainbow_pajama_feather (40-07 무지개 잠옷 깃)",
   "keeper": {
    "name": "종지기용 스텔라",
    "short": "스텔라",
    "img": "keeper_40_08.webp"
   },
   "souvenir": {
    "name": "여덟 성좌 종추",
    "id": "adv_40_08_eight_star_bell_weight",
    "img": "souv_40_08.webp"
   },
   "marker": "isle_constellation_bell_tower.webp",
   "map": [
    1000,
    245
   ],
   "view": [
    64,
    21,
    1.9
   ],
   "narration": "나침반·씨앗·모래시계·열쇠·톱니·왕관·등불·거울 여덟 성좌의 빛이 종탑 추에 모여드는 '별자리 종탑'. 종지기용 스텔라가 밧줄을 쥔다.",
   "keeperLine": {
    "speaker": "스텔라",
    "note": "",
    "text": "\"여덟 성좌가 한 박자로 울릴 때 새벽의 종이 열립니다. 마지막 추를 걸어 봅시다.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "여덟 성좌의 고도와 별빛 간격을 맞춘다",
     "result": "추의 홈이 오차 없이 맞물린다.",
     "marker": "(+1, 단서: d40_g8_star_angle)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "종지기 스텔라와 새벽 종의 울림을 나눈다",
     "result": "\"급하게 치지 않아도, 마음이 모이면 소리는 멀리 가요.\"",
     "marker": "(+1, 단서: d40_g8_stella_chime)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "여덟 성좌 종추를 단단히 걸어 균형을 잡는다",
     "result": "종이 고요히 울릴 준비를 마친다.",
     "marker": "(책임 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "무지개 잠옷 깃으로 종소리 여운을 감싼다",
     "result": "날카로운 떨림이 맑은 잔향으로 바뀐다.",
     "marker": "(+1, 단서: d40_g8_echo_wrap)"
    }
   ],
   "memory": {
    "cond": "40-07 기념품 「무지개 잠옷 깃」",
    "text": "어린 아침과 함께 여덟 성좌의 공명을 확인한다. 여덟 빛이 한 줄로 이어지며 새벽 종을 울릴 채비가 끝난다.",
    "open": {
     "any": [
      {
       "has": {
        "scope": "souvenir",
        "id": "adv_40_07_rainbow_pajama_feather"
       }
      }
     ],
     "why": "40-07 기념품 「무지개 잠옷 깃」 중 하나가 있으면 열려요"
    }
   },
   "crisis": {
    "text": "별빛이 흔들리며 종추의 균형이 엇갈린다. 스텔라가 제어판을 가리키며 외친다. \"공명을 맞춰야 종이 갈라지지 않아요!\"",
    "success": "공명이 안정되며 종탑 전체가 은은히 빛난다. (+2)",
    "fail": "별가루 종소리 메아리가 사방으로 퍼지며 웃음이 번진다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "여덟 성좌의 빛이 한 줄로 이어지며, 종탑 아래 기억의 찻집으로 가는 길이 밝아진다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·결합",
     "label": "추를 고정하고 첫 울림을 확인한다 → 종탑이 잔잔히 숨을 고른다.",
     "dice": false,
     "route": "r40_hang_bell_weight",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "종탑 계단을 올라 종고리를 건다.",
     "dice": true,
     "route": "",
     "success": "흔들림 없이 고리에 닿아 맑은 여운을 남긴다.",
     "fail": "계단 끝에서 별가루를 맞았지만, 스텔라가 뿔로 받쳐 주며 웃음을 자아낸다."
    },
    {
     "idx": 2,
     "mark": "안전·공명",
     "label": "여덟 성좌의 이름을 차분히 부른다 → 밤하늘 끝까지 빛이 뻗어 나간다.",
     "dice": false,
     "route": "r40_star_resonance",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "스텔라가 밧줄을 쥔 채 묻는다. \"여럿이 모은 빛이 하나의 종소리가 될 때, 가장 필요한 건 무엇일까?\"",
    "question": "여럿이 모은 빛이 하나의 종소리가 될 때, 가장 필요한 건 무엇일까?",
    "hiddenTags": [
     "평화"
    ],
    "specialTags": [
     "책임"
    ],
    "replies": {
     "hidden": "그게 진짜 울림의 시작이지요",
     "special": "여덟 성좌가 그걸 증명했어요",
     "normal": "종탑의 박자가 딱 맞았어요"
    }
   },
   "endings": [
    {
     "id": "v40_g08_normal",
     "tier": "normal",
     "label": "일반",
     "title": "종탑의 여덟 별빛",
     "summary": "1~8성좌의 고도를 맞춰 종탑 추를 걸고, 여덟 성좌 종추를 받아 기억의 찻집으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g08_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "새벽을 부르는 공명",
     "summary": "여덟 성좌의 빛을 하나로 모아 공명을 완성하고 새벽 종의 울림을 준비한다.",
     "bookLine": "",
     "grantFlag": "v40_star_bell_ready",
     "grantFlags": [
      "v40_star_bell_ready"
     ]
    },
    {
     "id": "v40_g08_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "별가루 메아리 소동",
     "summary": "종추 균형이 흔들리며 퍼진 별가루 메아리 속에서 모두가 손뼉을 치며 웃는다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g08_special",
     "tier": "special",
     "label": "특별",
     "title": "성좌의 종지기",
     "summary": "어린 아침과 공명을 확인해 종탑을 안정시켜, 스텔라에게 '성좌의 종지기' 명패를 받는다.",
     "bookLine": "",
     "grantFlag": "v40_star_bell_ready",
     "grantFlags": [
      "v40_star_bell_ready"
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
    "A": "추의 홈이 오차 없이 맞물린다.",
    "B": "\"급하게 치지 않아도, 마음이 모이면 소리는 멀리 가요.\"",
    "C": "종이 고요히 울릴 준비를 마친다.",
    "D": "날카로운 떨림이 맑은 잔향으로 바뀐다.",
    "M": "어린 아침과 함께 여덟 성좌의 공명을 확인한다. 여덟 빛이 한 줄로 이어지며 새벽 종을 울릴 채비가 끝난다.",
    "F": "별가루 종소리 메아리가 사방으로 퍼지며 웃음이 번진다."
   },
   "flagRaw": ""
  },
  {
   "no": 9,
   "id": "g09",
   "gateId": "dream_world/unit_09",
   "place": "기억의 찻집",
   "title": "40개 세계의 인사가 담긴 한 잔의 차",
   "genre": "온기·나눔 · 40개 세계의 안부 차",
   "link": "v40_dawn_thread_lit + v40_moon_guided_dawn + v40_memory_room_nameplate",
   "keeper": {
    "name": "찻집고양이 렘",
    "short": "렘",
    "img": "keeper_40_09.webp"
   },
   "souvenir": {
    "name": "기억의 찻잔",
    "id": "adv_40_09_memory_teacup",
    "img": "souv_40_09.webp"
   },
   "marker": "isle_memory_teahouse.webp",
   "map": [
    1090,
    520
   ],
   "view": [
    72,
    38,
    1.9
   ],
   "narration": "01~08의 조각과 40개 세계의 인사가 한 잔의 차로 모이는 마지막 쉼터. 찻집고양이 렘이 주전자를 기울인다.",
   "keeperLine": {
    "speaker": "렘",
    "note": "",
    "text": "\"궁전으로 가기 전에 한 잔 마셔요. 오늘 만난 모든 얼굴이 이 김 속에 담겨 있어요.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "찻잎 색과 향이 섞이는 순서를 살핀다",
     "result": "여덟 대륙의 빛이 맑게 어우러진다.",
     "marker": "(+1, 단서: d40_g9_tea_layers)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "렘과 함께 문지기들의 안부를 나눈다",
     "result": "\"모두가 네가 무사히 도착하길 바랐대요.\"",
     "marker": "(+1, 단서: d40_g9_rem_notes)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "어린 아침과 마주 앉아 따뜻한 차를 나눈다",
     "result": "차가운 기운이 스르르 풀린다.",
     "marker": "(공감 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "기억의 찻잔 온도로 여백의 문장을 펼친다",
     "result": "다음 장으로 이어질 문구가 떠오른다.",
     "marker": "(+1, 단서: d40_g9_warm_script)"
    }
   ],
   "memory": {
    "cond": "40-01 결말 「주황빛 새벽 실길」 · 40-02 결말 「이불 속의 작은 달」 · 40-03 결말 「모래 속 문패」",
    "text": "세 단서를 찻잔 위에 올려 여덟 대륙의 새벽 풍경과 화해의 기억을 하나로 모은다. 찻김 위로 40개 세계의 문패가 잔잔히 스친다.",
    "open": {
     "all": [
      {
       "has": {
        "scope": "theme",
        "id": "v40_dawn_thread_lit"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v40_moon_guided_dawn"
       }
      },
      {
       "has": {
        "scope": "theme",
        "id": "v40_memory_room_nameplate"
       }
      }
     ],
     "why": "40-01 결말 「주황빛 새벽 실길」 · 40-02 결말 「이불 속의 작은 달」 · 40-03 결말 「모래 속 문패」 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "화덕 불씨가 약해지며 찻잔의 김이 잦아든다. 렘이 조절판을 가리키며 말한다. \"온기를 지켜야 마지막 인사가 식지 않아요!\"",
    "success": "온기가 유지되며 찻집 전체가 향기로 가득 찬다. (+2)",
    "fail": "찻거품 구름 파티가 열려 모두가 웃으며 잔을 든다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "찻김 위로 40개 세계의 문패가 스치고, 달빛 꿈의 궁전으로 향하는 마지막 길이 열린다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·정성",
     "label": "찻잎 비율을 맞춰 한 잔을 따른다 → 맑은 향이 찻집을 감싼다.",
     "dice": false,
     "route": "r40_brew_memory_tea",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 3",
     "label": "다과상을 건너 어린 아침과 건배한다.",
     "dice": true,
     "route": "",
     "success": "흔들림 없이 잔을 맞대며 따뜻한 미소를 나눈다.",
     "fail": "찻거품이 코끝에 묻었지만, 렘이 냅킨을 건네며 웃음을 자아낸다."
    },
    {
     "idx": 2,
     "mark": "안전·나눔",
     "label": "남은 온기를 찻집 문지기들과 나눈다 → 다음 여정의 힘이 차오른다.",
     "dice": false,
     "route": "r40_share_warmth",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "렘이 주전자를 내려놓으며 묻는다. \"긴 여행의 끝에서 가장 먼저 떠오르는 한 장면은 뭐야?\"",
    "question": "긴 여행의 끝에서 가장 먼저 떠오르는 한 장면은 뭐야?",
    "hiddenTags": [
     "나눔"
    ],
    "specialTags": [
     "근성"
    ],
    "replies": {
     "hidden": "그 온기가 이 찻집의 답이에요",
     "special": "그 다짐이면 충분해요",
     "normal": "언제든 다시 들러요"
    }
   },
   "endings": [
    {
     "id": "v40_g09_normal",
     "tier": "normal",
     "label": "일반",
     "title": "기억을 담은 한 잔",
     "summary": "40개 세계의 안부를 담은 차를 나누고, 기억의 찻잔을 챙겨 달빛 꿈의 궁전으로 향한다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g09_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "마흔 세계의 안부 차",
     "summary": "세 단서를 찻잔 위에 올려 마흔 세계의 안부 차를 완성하고 여덟 대륙의 새벽을 비춘다.",
     "bookLine": "",
     "grantFlag": "v40_memory_tea_shared",
     "grantFlags": [
      "v40_memory_tea_shared"
     ]
    },
    {
     "id": "v40_g09_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "찻거품 구름 파티",
     "summary": "화덕이 출렁이며 피어오른 찻거품 구름 속에서 문지기들과 유쾌한 건배를 나눈다.",
     "bookLine": "",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g09_special",
     "tier": "special",
     "label": "특별",
     "title": "찻집의 마지막 손님",
     "summary": "어린 아침과 따뜻한 차를 나누며 긴 여정의 숨을 골라, 렘에게 '찻집의 마지막 손님' 인사를 받는다.",
     "bookLine": "",
     "grantFlag": "v40_memory_tea_shared",
     "grantFlags": [
      "v40_memory_tea_shared"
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
    "A": "여덟 대륙의 빛이 맑게 어우러진다.",
    "B": "\"모두가 네가 무사히 도착하길 바랐대요.\"",
    "C": "차가운 기운이 스르르 풀린다.",
    "D": "다음 장으로 이어질 문구가 떠오른다.",
    "M": "세 단서를 찻잔 위에 올려 여덟 대륙의 새벽 풍경과 화해의 기억을 하나로 모은다. 찻김 위로 40개 세계의 문패가 잔잔히 스친다.",
    "F": "찻거품 구름 파티가 열려 모두가 웃으며 잔을 든다."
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
   "gateId": "dream_world/unit_10",
   "place": "달빛 꿈의 궁전",
   "title": "〈나의 학기말 모험책〉이 빛나는 아침",
   "genre": "완성·다짐 · 학기말 모험책 점등",
   "link": "min_flags: 4 + v40_memory_tea_shared + 8성좌 대륙 열쇠 결집",
   "keeper": {
    "name": "꿈의 수호자 오로라",
    "short": "오로라",
    "img": "keeper_40_10.webp"
   },
   "souvenir": {
    "name": "기억이 머무는 열쇠",
    "id": "adv_40_10_memory_room_key",
    "img": "souv_40_10.webp"
   },
   "marker": "isle_moonlit_dream_palace.webp",
   "map": [
    1185,
    165
   ],
   "view": [
    81,
    13,
    1.9
   ],
   "narration": "40개 세계 문지기들이 보내 온 노래와 빛이 달빛 꿈의 궁전에 모인다. 꿈의 수호자 오로라가 어린 아침의 손을 잡고 선다.",
   "keeperLine": {
    "speaker": "오로라",
    "note": "",
    "text": "\"첫 번째 여행자의 책은 여기서 역할을 마쳐요. 이제 당신이 걸어온 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛납니다.\""
   },
   "choices": [
    {
     "key": "A",
     "axis": "observe",
     "axisLabel": "관찰",
     "label": "궁전 책장의 여덟 성좌 장식과 빈 자리를 맞춘다",
     "result": "여덟 별빛이 책 표지를 감싼다.",
     "marker": "(+1, 단서: d40_g10_arch_slots)"
    },
    {
     "key": "B",
     "axis": "talk",
     "axisLabel": "대화",
     "label": "오로라와 함께 '방의 다음 주인'이 된 뜻을 나눈다",
     "result": "\"기억을 가두는 게 아니라, 내일의 누군가에게 건네는 거지요.\"",
     "marker": "(+1, 단서: d40_g10_aurora_vow)"
    },
    {
     "key": "C",
     "axis": "action",
     "axisLabel": "행동",
     "label": "어린 아침과 함께 〈나의 학기말 모험책〉을 펼친다",
     "result": "페이지마다 친구들의 이름이 빛난다.",
     "marker": "(용기 보너스)"
    },
    {
     "key": "D",
     "axis": "wit",
     "axisLabel": "기지",
     "label": "기억이 머무는 열쇠로 새벽 문을 연다",
     "result": "궁전 창문 너머로 환한 아침이 쏟아진다.",
     "marker": "(+1, 단서: d40_g10_key_dawn)"
    }
   ],
   "memory": {
    "cond": "앞 관문에서 모은 테마 플래그 4개 이상 · 40-09 숨은·특별 결말 「마흔 세계의 안부 차」 · 여덟 성좌의 대륙 열쇠를 성좌마다 1종 이상",
    "text": "여덟 대륙의 복선과 기억이 하나로 모인다. 안개바람은 맑은 아침 안개로 걷히고, 대서사시 진 엔딩이 점등된다.",
    "open": {
     "all": [
      {
       "minFlags": 4
      },
      {
       "has": {
        "scope": "theme",
        "id": "v40_memory_tea_shared"
       }
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 1
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 2
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 3
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 4
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 5
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 6
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 7
      },
      {
       "worldKeysAtLeast": 1,
       "worldKeyArc": 8
      }
     ],
     "why": "앞 관문에서 모은 테마 플래그 4개 이상 · 40-09 숨은·특별 결말 「마흔 세계의 안부 차」 · 여덟 성좌의 대륙 열쇠를 성좌마다 1종 이상 모두 갖추면 열려요"
    }
   },
   "crisis": {
    "text": "새벽빛이 돔에 닿는 찰나, 마지막 인장 잠금이 흔들린다. 오로라가 인장판을 가리키며 말한다. \"마지막 문답을 통과해야 새벽이 열려요!\"",
    "success": "아침 문이 활짝 열리며 400관문의 여정이 빛난다. (+2)",
    "fail": "잠옷 바람 새벽 축포가 터지며 모두가 환호한다.",
    "quizLabel": "비교과 상식 1문항 — WLD/SCI"
   },
   "twist": "안개바람은 맑은 아침 안개로 걷히고, 여덟 성좌가 모인 하늘 아래 〈나의 학기말 모험책〉이 환하게 펼쳐진다!",
   "quote": "",
   "fork": [
    {
     "idx": 0,
     "mark": "안전·완성",
     "label": "〈나의 학기말 모험책〉의 마지막 장을 정성껏 펼친다 → 새벽빛이 페이지 끝까지 번진다.",
     "dice": false,
     "route": "r40_finale_book_open",
     "success": "",
     "fail": ""
    },
    {
     "idx": 1,
     "mark": "주사위·목표 4",
     "label": "계단을 올라 새벽의 종을 힘차게 울린다.",
     "dice": true,
     "route": "",
     "success": "맑은 종소리가 여덟 대륙에 울려 퍼지며 모두가 손을 흔든다.",
     "fail": "계단에서 살짝 삐끗했지만, 어린 아침이 웃으며 종줄을 함께 당긴다."
    },
    {
     "idx": 2,
     "mark": "안전·인사",
     "label": "40개 세계 문지기들에게 감사를 전하며 다음 학기를 기약한다 → 궁전 전체가 따뜻한 박수로 채워진다.",
     "dice": false,
     "route": "r40_finale_farewell",
     "success": "",
     "fail": ""
    }
   ],
   "mirror": {
    "situation": "오로라가 어린 아침의 손을 잡고 묻는다. \"이 긴 모험을 끝내고 교실과 내 방으로 돌아갈 때, 너는 어떤 여행자로 남고 싶어?\"",
    "question": "이 긴 모험을 끝내고 교실과 내 방으로 돌아갈 때, 너는 어떤 여행자로 남고 싶어?",
    "hiddenTags": [
     "자기표현"
    ],
    "specialTags": [
     "용기"
    ],
    "replies": {
     "hidden": "이제 이 방의 진짜 주인이 됐어요",
     "special": "여덟 성좌가 그걸 기억할 거예요",
     "normal": "그게 가장 빛나는 결말이에요"
    }
   },
   "endings": [
    {
     "id": "v40_g10_normal",
     "tier": "normal",
     "label": "일반",
     "title": "맑아진 아침의 궁전",
     "summary": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리하고, 기억이 머무는 열쇠를 품어 교실로 돌아간다.",
     "bookLine": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리했다.",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g10_hidden",
     "tier": "hidden",
     "label": "히든",
     "title": "나의 학기말 모험책",
     "summary": "첫 번째 여행자의 책 대신 내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛나며 대서사시의 진 엔딩을 완성한다.",
     "bookLine": "내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛났다.",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g10_quirky",
     "tier": "quirky",
     "label": "엉뚱",
     "title": "잠옷 바람 새벽 퍼레이드",
     "summary": "잠옷 바람의 어린 아침과 40개 세계 문지기들이 함께한 새벽 퍼레이드가 궁전 회랑을 웃음으로 채운다.",
     "bookLine": "잠옷 바람 새벽 퍼레이드가 꿈의 궁전 회랑을 웃음으로 채웠다.",
     "grantFlag": "",
     "grantFlags": []
    },
    {
     "id": "v40_g10_special",
     "tier": "special",
     "label": "특별",
     "title": "기억이 머무는 방의 주인",
     "summary": "여덟 성좌의 대륙 열쇠와 기억을 하나로 엮어, '기억이 머무는 방의 주인'으로 우뚝 서며 다음 학기의 첫 장을 연다.",
     "bookLine": "여덟 성좌의 대륙 열쇠와 기억을 엮어 기억이 머무는 방의 주인이 되었다.",
     "grantFlag": "",
     "grantFlags": []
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
    "A": "여덟 별빛이 책 표지를 감싼다.",
    "B": "\"기억을 가두는 게 아니라, 내일의 누군가에게 건네는 거지요.\"",
    "C": "페이지마다 친구들의 이름이 빛난다.",
    "D": "궁전 창문 너머로 환한 아침이 쏟아진다.",
    "M": "여덟 대륙의 복선과 기억이 하나로 모인다. 안개바람은 맑은 아침 안개로 걷히고, 대서사시 진 엔딩이 점등된다.",
    "F": "잠옷 바람 새벽 축포가 터지며 모두가 환호한다."
   },
   "flagRaw": ""
  }
 ],
 "items": {
  "souvenirs": [
   {
    "no": 1,
    "gate": "g01",
    "name": "햇살 나룻배",
    "id": "adv_40_01_sunlight_ferry",
    "img": "souv_40_01.webp"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "구름 등대 랜턴",
    "id": "adv_40_02_cloud_lighthouse_lantern",
    "img": "souv_40_02.webp"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "별모래 시계",
    "id": "adv_40_03_starsand_hourglass",
    "img": "souv_40_03.webp"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "별빛 책갈피",
    "id": "adv_40_04_starlight_bookmark",
    "img": "souv_40_04.webp"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "새벽 승차표",
    "id": "adv_40_05_dawn_ticket",
    "img": "souv_40_05.webp"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "거울 정원 조각",
    "id": "adv_40_06_mirror_garden_piece",
    "img": "souv_40_06.webp"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "무지개 잠옷 깃",
    "id": "adv_40_07_rainbow_pajama_feather",
    "img": "souv_40_07.webp"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "여덟 성좌 종추",
    "id": "adv_40_08_eight_star_bell_weight",
    "img": "souv_40_08.webp"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "기억의 찻잔",
    "id": "adv_40_09_memory_teacup",
    "img": "souv_40_09.webp"
   },
   {
    "no": 10,
    "gate": "g10",
    "name": "기억이 머무는 열쇠",
    "id": "adv_40_10_memory_room_key",
    "img": "souv_40_10.webp"
   }
  ],
  "companions": [
   {
    "no": 1,
    "gate": "g01",
    "name": "녹스",
    "full": "별배수달 녹스",
    "img": "keeper_40_01.webp",
    "line": "별빛 나루터"
   },
   {
    "no": 2,
    "gate": "g02",
    "name": "루나",
    "full": "등대양 루나",
    "img": "keeper_40_02.webp",
    "line": "구름 등대 섬"
   },
   {
    "no": 3,
    "gate": "g03",
    "name": "레이",
    "full": "모래가오리 레이",
    "img": "keeper_40_03.webp",
    "line": "솜사탕 모래사장"
   },
   {
    "no": 4,
    "gate": "g04",
    "name": "소피",
    "full": "책여우 소피",
    "img": "keeper_40_04.webp",
    "line": "별빛 도서관"
   },
   {
    "no": 5,
    "gate": "g05",
    "name": "미로",
    "full": "역토끼 미로",
    "img": "keeper_40_05.webp",
    "line": "꿈속 기차역"
   },
   {
    "no": 6,
    "gate": "g06",
    "name": "노바",
    "full": "거울부엉이 노바",
    "img": "keeper_40_06.webp",
    "line": "달빛 거울 정원"
   },
   {
    "no": 7,
    "gate": "g07",
    "name": "클라우드",
    "full": "잠자리냥이 클라우드",
    "img": "keeper_40_07.webp",
    "line": "무지개 잠자리 구름"
   },
   {
    "no": 8,
    "gate": "g08",
    "name": "스텔라",
    "full": "종지기용 스텔라",
    "img": "keeper_40_08.webp",
    "line": "별자리 종탑"
   },
   {
    "no": 9,
    "gate": "g09",
    "name": "렘",
    "full": "찻집고양이 렘",
    "img": "keeper_40_09.webp",
    "line": "기억의 찻집"
   }
  ],
  "endings": [
   {
    "gate": 1,
    "id": "v40_g01_normal",
    "tier": "normal",
    "label": "일반",
    "title": "주황빛 새벽 실길",
    "summary": "새벽 실밥을 감아 밤하늘 한쪽을 주황빛으로 밝히고, 햇살 나룻배를 받아 구름 등대 섬으로 향한다.",
    "bookLine": "",
    "grantFlag": "v40_dawn_thread_lit",
    "grantFlags": [
     "v40_dawn_thread_lit"
    ]
   },
   {
    "gate": 1,
    "id": "v40_g01_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "별길 위의 배웅",
    "summary": "39개 세계의 불빛이 늘어서 배웅하는 가운데 주황빛 실길을 완성해 다음 섬으로 나아간다!",
    "bookLine": "",
    "grantFlag": "v40_starlight_sendoff",
    "grantFlags": [
     "v40_dawn_thread_lit",
     "v40_starlight_sendoff"
    ]
   },
   {
    "gate": 1,
    "id": "v40_g01_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "실뭉치 새벽 왕관",
    "summary": "엉킨 실밥이 왕관이 된 채 녹스와 웃으며 나루터를 떠났다!",
    "bookLine": "",
    "grantFlag": "v40_dawn_thread_lit",
    "grantFlags": [
     "v40_dawn_thread_lit"
    ]
   },
   {
    "gate": 1,
    "id": "v40_g01_special",
    "tier": "special",
    "label": "특별",
    "title": "첫 노를 젓는 탐험가",
    "summary": "마흔 화음의 지휘봉으로 별빛 나루를 밝혀, 녹스에게 '첫 노를 젓는 탐험가' 자리를 받는다!",
    "bookLine": "",
    "grantFlag": "v40_first_oar_explorer",
    "grantFlags": [
     "v40_dawn_thread_lit",
     "v40_starlight_sendoff",
     "v40_first_oar_explorer"
    ]
   },
   {
    "gate": 2,
    "id": "v40_g02_normal",
    "tier": "normal",
    "label": "일반",
    "title": "이불 속의 작은 달",
    "summary": "달의 한숨을 달래 등대 불빛을 켜고, 구름 등대 랜턴을 받아 솜사탕 모래사장으로 향한다.",
    "bookLine": "",
    "grantFlag": "v40_moon_guided_dawn",
    "grantFlags": [
     "v40_moon_guided_dawn"
    ]
   },
   {
    "gate": 2,
    "id": "v40_g02_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "등대 위의 새벽 약속",
    "summary": "달과 새벽의 약속을 확인한다!",
    "bookLine": "",
    "grantFlag": "v40_dawn_promise_kept",
    "grantFlags": [
     "v40_moon_guided_dawn",
     "v40_dawn_promise_kept"
    ]
   },
   {
    "gate": 2,
    "id": "v40_g02_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "분홍 구름 등대",
    "summary": "분홍빛으로 물든 등대 아래서 루나와 웃음을 나눴다.",
    "bookLine": "",
    "grantFlag": "v40_moon_guided_dawn",
    "grantFlags": [
     "v40_moon_guided_dawn"
    ]
   },
   {
    "gate": 2,
    "id": "v40_g02_special",
    "tier": "special",
    "label": "특별",
    "title": "새벽을 비춘 등대지기",
    "summary": "햇살 나룻배와 함께 등대를 밝혀, '새벽을 비춘 등대지기'가 된다!",
    "bookLine": "",
    "grantFlag": "v40_dawn_lighthouse_keeper",
    "grantFlags": [
     "v40_moon_guided_dawn",
     "v40_dawn_promise_kept",
     "v40_dawn_lighthouse_keeper"
    ]
   },
   {
    "gate": 3,
    "id": "v40_g03_normal",
    "tier": "normal",
    "label": "일반",
    "title": "모래 속 문패",
    "summary": "기억이 머무는 방의 문패를 찾고, 별모래 시계를 받아 별빛 도서관으로 향한다.",
    "bookLine": "",
    "grantFlag": "v40_memory_room_nameplate",
    "grantFlags": [
     "v40_memory_room_nameplate"
    ]
   },
   {
    "gate": 3,
    "id": "v40_g03_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "금빛 문패의 안내",
    "summary": "문패 뒷면의 화살표를 따라 도서관 길을 연다.",
    "bookLine": "",
    "grantFlag": "v40_nameplate_arrow",
    "grantFlags": [
     "v40_memory_room_nameplate",
     "v40_nameplate_arrow"
    ]
   },
   {
    "gate": 3,
    "id": "v40_g03_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "솜사탕 모래 눈사람",
    "summary": "모래 눈사람과 함께 웃음을 남겼다.",
    "bookLine": "",
    "grantFlag": "v40_memory_room_nameplate",
    "grantFlags": [
     "v40_memory_room_nameplate"
    ]
   },
   {
    "gate": 3,
    "id": "v40_g03_special",
    "tier": "special",
    "label": "특별",
    "title": "모래사장의 기록자",
    "summary": "랜턴 빛으로 문패를 되살려, '모래사장의 기록자'가 된다.",
    "bookLine": "",
    "grantFlag": "v40_nameplate_arrow",
    "grantFlags": [
     "v40_memory_room_nameplate",
     "v40_nameplate_arrow"
    ]
   },
   {
    "gate": 4,
    "id": "v40_g04_normal",
    "tier": "normal",
    "label": "일반",
    "title": "첫 마음의 책장",
    "summary": "떠다니는 책장 사이에서 첫 여행자가 남긴 출발의 문장을 확인하고, 별빛 책갈피를 챙겨 꿈속 기차역으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 4,
    "id": "v40_g04_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "여백에 남은 출발선",
    "summary": "여백에 숨은 문장을 끝까지 읽어 내며 그 문장을 마음에 새기고, 처음 떠나던 날의 떨림을 현재의 걸음과 잇는다.",
    "bookLine": "",
    "grantFlag": "v40_first_heart_page",
    "grantFlags": [
     "v40_first_heart_page"
    ]
   },
   {
    "gate": 4,
    "id": "v40_g04_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "날아다니는 책갈피",
    "summary": "서가 중력이 풀리며 솟구친 책갈피를 소피와 쫓아다니다 책장 위에서 한바탕 웃음꽃을 피운다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 4,
    "id": "v40_g04_special",
    "tier": "special",
    "label": "특별",
    "title": "도서관의 기억 사서",
    "summary": "별모래 시계와 책갈피로 39개 세계의 첫마음을 한 줄로 묶어, 소피에게 '도서관의 기억 사서' 호칭을 받는다.",
    "bookLine": "",
    "grantFlag": "v40_first_heart_page",
    "grantFlags": [
     "v40_first_heart_page"
    ]
   },
   {
    "gate": 5,
    "id": "v40_g05_normal",
    "tier": "normal",
    "label": "일반",
    "title": "비워 둔 창가 좌석",
    "summary": "승객 없는 승강장의 창가 좌석을 살피고, 새벽 승차표를 받아 달빛 거울 정원으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 5,
    "id": "v40_g05_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "새벽을 기다리는 꽃잎",
    "summary": "꽃잎 방석과 새벽빛 예약을 마쳐 창가 자리를 준비하고, 늦지 않은 도착을 약속한다.",
    "bookLine": "",
    "grantFlag": "v40_dawn_seat_ready",
    "grantFlags": [
     "v40_dawn_seat_ready"
    ]
   },
   {
    "gate": 5,
    "id": "v40_g05_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "꽃잎 기차 꼬리잡기",
    "summary": "신호등이 깜빡이는 틈에 꽃잎 기차 꼬리잡기를 벌이며 승강장 전체가 웃음바다가 된다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 5,
    "id": "v40_g05_special",
    "tier": "special",
    "label": "특별",
    "title": "꿈속 역의 차장",
    "summary": "별빛 책갈피로 창가 좌석에 새벽빛을 밝혀, 미로에게 '꿈속 역의 차장' 견장을 받는다.",
    "bookLine": "",
    "grantFlag": "v40_dawn_seat_ready",
    "grantFlags": [
     "v40_dawn_seat_ready"
    ]
   },
   {
    "gate": 6,
    "id": "v40_g06_normal",
    "tier": "normal",
    "label": "일반",
    "title": "정원의 그림자 산책로",
    "summary": "거울 수면에 비친 39개 세계의 그림자를 확인하고, 거울 정원 조각을 챙겨 무지개 잠자리 구름으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 6,
    "id": "v40_g06_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "서른아홉 개의 등불",
    "summary": "끊어진 그림자 선을 원형 산책로로 이어 서른아홉 개의 그림자를 잇고 정원을 밝힌다.",
    "bookLine": "",
    "grantFlag": "v40_thirtynine_shadows_linked",
    "grantFlags": [
     "v40_thirtynine_shadows_linked"
    ]
   },
   {
    "gate": 6,
    "id": "v40_g06_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "거울 나비 떼 소동",
    "summary": "반사경이 흔들리며 쏟아진 거울 나비 떼와 춤추다 정원 한가운데서 폭소한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 6,
    "id": "v40_g06_special",
    "tier": "special",
    "label": "특별",
    "title": "빛을 엮는 정원사",
    "summary": "새벽 승차표와 정원 조각을 맞물려 5부 '창문에 비친 나의 방'과 이어 내고, 노바의 인정을 받는다.",
    "bookLine": "",
    "grantFlag": "v40_thirtynine_shadows_linked",
    "grantFlags": [
     "v40_thirtynine_shadows_linked"
    ]
   },
   {
    "gate": 7,
    "id": "v40_g07_normal",
    "tier": "normal",
    "label": "일반",
    "title": "구름 끝의 손잡음",
    "summary": "구름 끝에 매달린 어린 아침의 손을 잡고 진정시킨 뒤, 무지개 잠옷 깃을 받아 별자리 종탑으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 7,
    "id": "v40_g07_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "사라지지 않는 기억",
    "summary": "39개 세계의 웃음을 보여 주며 어린 아침과 손을 잡고, 깨어나도 이어질 기억을 약속한다.",
    "bookLine": "",
    "grantFlag": "v40_dawn_hand_held",
    "grantFlags": [
     "v40_dawn_hand_held"
    ]
   },
   {
    "gate": 7,
    "id": "v40_g07_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "솜사탕 구름 미끄럼",
    "summary": "부력 조절이 흔들리며 펼쳐진 솜사탕 구름 미끄럼틀에서 모두가 환하게 웃는다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 7,
    "id": "v40_g07_special",
    "tier": "special",
    "label": "특별",
    "title": "아침을 품은 벗",
    "summary": "거울 정원 조각의 빛으로 두려움을 녹여 내어, 클라우드에게 '아침을 품은 벗' 증표를 받는다.",
    "bookLine": "",
    "grantFlag": "v40_dawn_hand_held",
    "grantFlags": [
     "v40_dawn_hand_held"
    ]
   },
   {
    "gate": 8,
    "id": "v40_g08_normal",
    "tier": "normal",
    "label": "일반",
    "title": "종탑의 여덟 별빛",
    "summary": "1~8성좌의 고도를 맞춰 종탑 추를 걸고, 여덟 성좌 종추를 받아 기억의 찻집으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 8,
    "id": "v40_g08_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "새벽을 부르는 공명",
    "summary": "여덟 성좌의 빛을 하나로 모아 공명을 완성하고 새벽 종의 울림을 준비한다.",
    "bookLine": "",
    "grantFlag": "v40_star_bell_ready",
    "grantFlags": [
     "v40_star_bell_ready"
    ]
   },
   {
    "gate": 8,
    "id": "v40_g08_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "별가루 메아리 소동",
    "summary": "종추 균형이 흔들리며 퍼진 별가루 메아리 속에서 모두가 손뼉을 치며 웃는다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 8,
    "id": "v40_g08_special",
    "tier": "special",
    "label": "특별",
    "title": "성좌의 종지기",
    "summary": "어린 아침과 공명을 확인해 종탑을 안정시켜, 스텔라에게 '성좌의 종지기' 명패를 받는다.",
    "bookLine": "",
    "grantFlag": "v40_star_bell_ready",
    "grantFlags": [
     "v40_star_bell_ready"
    ]
   },
   {
    "gate": 9,
    "id": "v40_g09_normal",
    "tier": "normal",
    "label": "일반",
    "title": "기억을 담은 한 잔",
    "summary": "40개 세계의 안부를 담은 차를 나누고, 기억의 찻잔을 챙겨 달빛 꿈의 궁전으로 향한다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 9,
    "id": "v40_g09_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "마흔 세계의 안부 차",
    "summary": "세 단서를 찻잔 위에 올려 마흔 세계의 안부 차를 완성하고 여덟 대륙의 새벽을 비춘다.",
    "bookLine": "",
    "grantFlag": "v40_memory_tea_shared",
    "grantFlags": [
     "v40_memory_tea_shared"
    ]
   },
   {
    "gate": 9,
    "id": "v40_g09_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "찻거품 구름 파티",
    "summary": "화덕이 출렁이며 피어오른 찻거품 구름 속에서 문지기들과 유쾌한 건배를 나눈다.",
    "bookLine": "",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 9,
    "id": "v40_g09_special",
    "tier": "special",
    "label": "특별",
    "title": "찻집의 마지막 손님",
    "summary": "어린 아침과 따뜻한 차를 나누며 긴 여정의 숨을 골라, 렘에게 '찻집의 마지막 손님' 인사를 받는다.",
    "bookLine": "",
    "grantFlag": "v40_memory_tea_shared",
    "grantFlags": [
     "v40_memory_tea_shared"
    ]
   },
   {
    "gate": 10,
    "id": "v40_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "맑아진 아침의 궁전",
    "summary": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리하고, 기억이 머무는 열쇠를 품어 교실로 돌아간다.",
    "bookLine": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리했다.",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 10,
    "id": "v40_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "나의 학기말 모험책",
    "summary": "첫 번째 여행자의 책 대신 내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛나며 대서사시의 진 엔딩을 완성한다.",
    "bookLine": "내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛났다.",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 10,
    "id": "v40_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "잠옷 바람 새벽 퍼레이드",
    "summary": "잠옷 바람의 어린 아침과 40개 세계 문지기들이 함께한 새벽 퍼레이드가 궁전 회랑을 웃음으로 채운다.",
    "bookLine": "잠옷 바람 새벽 퍼레이드가 꿈의 궁전 회랑을 웃음으로 채웠다.",
    "grantFlag": "",
    "grantFlags": []
   },
   {
    "gate": 10,
    "id": "v40_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "기억이 머무는 방의 주인",
    "summary": "여덟 성좌의 대륙 열쇠와 기억을 하나로 엮어, '기억이 머무는 방의 주인'으로 우뚝 서며 다음 학기의 첫 장을 연다.",
    "bookLine": "여덟 성좌의 대륙 열쇠와 기억을 엮어 기억이 머무는 방의 주인이 되었다.",
    "grantFlag": "",
    "grantFlags": []
   }
  ],
  "themeEndings": [
   {
    "id": "v40_g10_normal",
    "tier": "normal",
    "label": "일반",
    "title": "맑아진 아침의 궁전",
    "summary": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리하고, 기억이 머무는 열쇠를 품어 교실로 돌아간다.",
    "bookLine": "어린 아침과 함께 새벽 문을 열어 400관문의 여정을 마무리했다.",
    "grantFlag": ""
   },
   {
    "id": "v40_g10_hidden",
    "tier": "hidden",
    "label": "히든",
    "title": "나의 학기말 모험책",
    "summary": "첫 번째 여행자의 책 대신 내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛나며 대서사시의 진 엔딩을 완성한다.",
    "bookLine": "내가 직접 꾸민 〈나의 학기말 모험책〉이 여덟 대륙의 새 정본으로 빛났다.",
    "grantFlag": ""
   },
   {
    "id": "v40_g10_quirky",
    "tier": "quirky",
    "label": "엉뚱",
    "title": "잠옷 바람 새벽 퍼레이드",
    "summary": "잠옷 바람의 어린 아침과 40개 세계 문지기들이 함께한 새벽 퍼레이드가 궁전 회랑을 웃음으로 채운다.",
    "bookLine": "잠옷 바람 새벽 퍼레이드가 꿈의 궁전 회랑을 웃음으로 채웠다.",
    "grantFlag": ""
   },
   {
    "id": "v40_g10_special",
    "tier": "special",
    "label": "특별",
    "title": "기억이 머무는 방의 주인",
    "summary": "여덟 성좌의 대륙 열쇠와 기억을 하나로 엮어, '기억이 머무는 방의 주인'으로 우뚝 서며 다음 학기의 첫 장을 연다.",
    "bookLine": "여덟 성좌의 대륙 열쇠와 기억을 엮어 기억이 머무는 방의 주인이 되었다.",
    "grantFlag": ""
   }
  ],
  "titles": [
   {
    "key": "friend",
    "label": "꿈속 세계 친구들의 단짝",
    "cond": "신뢰 4 이상 · 위험·비밀 거점 2곳 이상 성공",
    "line": "별빛 나루터부터 달빛 꿈의 궁전까지, 꿈속 세계 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "guide",
    "label": "꿈속 세계 지도꾼",
    "cond": "위험·비밀 거점 4곳 이상 성공",
    "line": "구름 이불 보관 상자부터 별가루 보관 창고까지, 꿈속 세계 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "silly",
    "label": "잠옷 바람 폭소 대장",
    "cond": "엉뚱 엔딩 3개 이상 · 해프닝 다수",
    "line": "실뭉치 새벽 왕관부터 분홍 구름 등대·솜사탕 모래 눈사람·찻거품 구름 파티까지, 온 꿈속 세계를 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "기억이 머무는 방의 주인",
    "cond": "기본 완주",
    "line": "달빛 꿈의 궁전에서 〈나의 학기말 모험책〉을 완성해 기억이 머무는 열쇠를 받고, 제8성좌 〈거울의 별〉 다섯 번째 별을 밝혀낸 꿈속 세계의 친구."
   }
  ],
  "wounds": [
   {
    "key": "thread_tangle",
    "name": "새벽 실밥 감김",
    "line": "느슨한 새벽 실밥에 발목이 감겨 데굴 굴렀다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "page_flap",
    "name": "책장에 깜빡",
    "line": "바람에 넘어간 책장에 이마를 톡 부딪쳤다. 다음 주사위마다 보정 −1."
   },
   {
    "key": "stardust_puff",
    "name": "별가루 재채기",
    "line": "쏟아진 별가루가 코끝을 간질여 재채기가 터졌다. 다음 주사위마다 보정 −1."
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
    "place": "별빛 나루터",
    "x": 760,
    "y": 860,
    "marker": "isle_starlight_ferry.webp"
   },
   {
    "no": 2,
    "place": "구름 등대 섬",
    "x": 250,
    "y": 400,
    "marker": "isle_cloud_lighthouse_island.webp"
   },
   {
    "no": 3,
    "place": "솜사탕 모래사장",
    "x": 170,
    "y": 760,
    "marker": "isle_cotton_candy_beach.webp"
   },
   {
    "no": 4,
    "place": "별빛 도서관",
    "x": 560,
    "y": 210,
    "marker": "isle_starlight_library.webp"
   },
   {
    "no": 5,
    "place": "꿈속 기차역",
    "x": 800,
    "y": 610,
    "marker": "isle_dream_train_station.webp"
   },
   {
    "no": 6,
    "place": "달빛 거울 정원",
    "x": 700,
    "y": 420,
    "marker": "isle_moonlit_mirror_garden.webp"
   },
   {
    "no": 7,
    "place": "무지개 잠자리 구름",
    "x": 860,
    "y": 115,
    "marker": "isle_rainbow_dragonfly_cloud.webp"
   },
   {
    "no": 8,
    "place": "별자리 종탑",
    "x": 1000,
    "y": 245,
    "marker": "isle_constellation_bell_tower.webp"
   },
   {
    "no": 9,
    "place": "기억의 찻집",
    "x": 1090,
    "y": 520,
    "marker": "isle_memory_teahouse.webp"
   },
   {
    "no": 10,
    "place": "달빛 꿈의 궁전",
    "x": 1185,
    "y": 165,
    "marker": "isle_moonlit_dream_palace.webp"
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
    "name": "구름 이불 보관 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 60,
    "y": 560,
    "needText": "동료 루나와 함께",
    "intro": "루나가 구름 등대 랜턴을 살랑 흔들며 등대 아래 작은 상자를 가리킨다. \"여기 봐요! 내가 아끼는 달빛 등잔 조각과 옛 쪽지를 담아 둔 상자예요. 내가 구름 이불을 살짝 걷어 줄 테니, 같이 살펴봐요!\"",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 새벽 향이 밴 쪽지를 꺼냈다. 「솜사탕 모래사장의 모래는 한숨처럼 흩어지지만, 문패가 숨은 자리만은 바람이 한 번도 건드리지 못한다. 모래가 모인 자리의 반짝임을 따라가면 나무 문패 모서리가 보인다」고 적혀 있다!",
     "clue": "ferry_note",
     "clueLabel": "구름 이불 보관 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 달빛 등잔 조각이 와르르 쏟아져 루나와 함께 구름 솜털 수염이 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 2,
     "why": "동료 루나와 함께해야 열려요 (40-02에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b2",
    "after": 3,
    "name": "모래 구덩이 보관 항아리",
    "kind": "risk",
    "icon": "⚠",
    "x": 320,
    "y": 880,
    "needText": "별모래 시계 또는 등불 1",
    "intro": "솜사탕 모래사장 뒤편, 모래 구덩이 속에 오래된 항아리가 반쯤 묻혀 있다. 별모래 시계를 비추면 항아리 뚜껑이 반짝이며 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "별모래 시계",
    "bonusIf": {
     "item": "adv_40_03_starsand_hourglass",
     "bonus": 1
    },
    "success": {
     "text": "항아리 속에서 별빛이 밴 쪽지를 찾았다. 「별빛 도서관의 책등에는 별자리 문양이 차례로 새겨져 있고, 마지막 장은 여덟 번째 별 문양 뒤에 숨어 있다. 별모래 시계를 여백에 대면 지워진 문장이 금빛으로 떠오른다」고 적혀 있다!",
     "clue": "beach_note",
     "clueLabel": "모래 구덩이 보관 항아리의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "항아리를 꺼내다 모래가 와르르 쏟아져 눈과 코에 솜사탕 모래가 가득 찼다.",
     "hp": -1
    },
    "need": {
     "any": [
      {
       "item": "adv_40_03_starsand_hourglass"
      },
      {
       "lantern": 1
      }
     ],
     "why": "별모래 시계 또는 등불 1이 필요해요"
    }
   },
   {
    "id": "b3",
    "after": 4,
    "name": "서가 밑 책갈피 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 400,
    "y": 90,
    "needText": "등불 1을 태워 입장",
    "intro": "별빛 도서관 맨 아래 서가 밑, 떨어진 책과 오래된 책갈피가 쌓인 작은 창고. 안쪽이 캄캄하다. 등불을 기울이며 들어간다.",
    "target": 5,
    "bonus": 1,
    "bonusFrom": "등불의 온기",
    "costLantern": 1,
    "success": {
     "text": "창고 구석에서 은빛이 밴 쪽지를 찾았다. 「꿈속 기차역의 창가 좌석 번호판에는 0번 열차·달빛 버스와 같은 톱니 무늬가 새겨져 있고, 승차 시각 칸만 비어 있다. 꽃잎 방석을 깔고 기다리면 새벽은 늦지 않고 도착한다」고 적혀 있다!",
     "clue": "library_note",
     "clueLabel": "서가 밑 책갈피 창고의 쪽지",
     "lantern": 1
    },
    "fail": {
     "text": "떨어진 책 더미가 와르르 무너지며 머리를 톡 부딪혔다.",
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
    "name": "꽃잎 그늘 쉼터",
    "kind": "rest",
    "icon": "♨",
    "x": 930,
    "y": 760,
    "needText": "언제든",
    "intro": "꿈속 기차역 아래, 꽃잎 방석이 수북한 아늑한 그늘 쉼터. 역토끼 미로가 하얀 장갑으로 자리를 털며 \"여기 앉아 숨을 고르세요! 달빛 거울 정원까지는 선로가 한참 이어진답니다—\" 하고 자리를 권한다.",
    "rest": {
     "text": "꽃잎 방석에 걸터앉으니 승강장 너머로 은은한 꽃향기가 번져 지친 숨이 편안해진다. 등불이 다시 환해졌다.",
     "lantern": 1,
     "hp": 1,
     "label": "꿈속 기차역 아래 꽃잎 그늘 쉼터에서 한숨 (등불 +1 · 체력 +1)"
    },
    "need": {}
   },
   {
    "id": "b5",
    "after": 6,
    "name": "수면 아래 거울 조각 상자",
    "kind": "secret",
    "icon": "❓",
    "x": 560,
    "y": 600,
    "needText": "동료 노바와 함께",
    "intro": "노바가 날개로 수면을 살랑 건드리며 작은 상자를 가리킨다. \"여기 봐요! 내가 아끼는 거울 조각과 옛 쪽지를 담아 둔 상자예요. 내가 수면을 잠시 잔잔하게 해 줄 테니, 같이 살펴봐요!\"",
    "target": 4,
    "bonus": 0,
    "bonusFrom": "",
    "success": {
     "text": "상자 밑에서 달빛이 밴 쪽지를 꺼냈다. 「무지개 잠자리 구름 끝에서 잠옷 바람의 어린 아침이 손을 꼭 쥔 채 떨고 있다. 무지개 잠옷 깃으로 구름 그물을 엮어 발밑을 받쳐 주면, 깨어나도 기억은 남는다는 말이 닿는다」고 적혀 있다!",
     "clue": "garden_note",
     "clueLabel": "수면 아래 거울 조각 상자의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "상자 속 거울 조각이 팽팽 튀어 오르며 노바와 함께 반짝이 얼룩 날개가 됐다.",
     "lantern": -1
    },
    "need": {
     "companion": 6,
     "why": "동료 노바와 함께해야 열려요 (40-06에서 신뢰 4↑ 또는 특별 결말)"
    }
   },
   {
    "id": "b6",
    "after": 8,
    "name": "별가루 보관 창고",
    "kind": "risk",
    "icon": "⚠",
    "x": 1400,
    "y": 480,
    "needText": "여덟 성좌 종추 또는 등불 1",
    "intro": "별자리 종탑 옆, 별가루 주머니와 오래된 종줄이 쌓인 작은 창고가 숨어 있다. 여덟 성좌 종추를 비추면 문이 환하게 열리고, 어두우면 등불 1을 태워 안을 살핀다. (등불을 낸다면 등불 1을 태워 어둠을 밝힌다.)",
    "target": 5,
    "bonus": 0,
    "bonusFrom": "여덟 성좌 종추",
    "bonusIf": {
     "item": "adv_40_08_eight_star_bell_weight",
     "bonus": 1
    },
    "success": {
     "text": "창고 구석에서 찻향이 밴 쪽지를 찾았다. 「기억의 찻집에서 찻잔 온도로 여백의 문장을 펼치면, 다음 장으로 이어질 문구가 떠오른다. 세 단서를 찻잔 위에 올리면 여덟 대륙의 새벽이 한 잔의 차로 모인다」고 적혀 있다!",
     "clue": "station_note",
     "clueLabel": "별가루 보관 창고의 쪽지",
     "trust": 1
    },
    "fail": {
     "text": "별가루 주머니가 와르르 쏟아져 머리를 톡 부딪혔다.",
     "wound": 1
    },
    "need": {
     "any": [
      {
       "item": "adv_40_08_eight_star_bell_weight"
      },
      {
       "lantern": 1
      }
     ],
     "why": "여덟 성좌 종추 또는 등불 1이 필요해요"
    }
   }
  ],
  "mapshop": null,
  "titleRules": [
   {
    "key": "guide",
    "label": "꿈속 세계 지도꾼",
    "check": {
     "branchSuccess": 4
    },
    "line": "구름 이불 보관 상자부터 별가루 보관 창고까지, 꿈속 세계 숨은 길을 척척 찾아낸 지도꾼."
   },
   {
    "key": "friend",
    "label": "꿈속 세계 친구들의 단짝",
    "check": {
     "trust": 4,
     "branchSuccess": 2
    },
    "line": "별빛 나루터부터 달빛 꿈의 궁전까지, 꿈속 세계 친구 아홉의 손을 끝까지 놓지 않은 단짝."
   },
   {
    "key": "silly",
    "label": "잠옷 바람 폭소 대장",
    "check": {
     "quirkyEndings": 3
    },
    "line": "실뭉치 새벽 왕관부터 분홍 구름 등대·솜사탕 모래 눈사람·찻거품 구름 파티까지, 온 꿈속 세계를 웃음바다로 만든 해프닝 대장."
   },
   {
    "key": "sun",
    "label": "기억이 머무는 방의 주인",
    "check": {},
    "line": "달빛 꿈의 궁전에서 〈나의 학기말 모험책〉을 완성해 기억이 머무는 열쇠를 받고, 제8성좌 〈거울의 별〉 다섯 번째 별을 밝혀낸 꿈속 세계의 친구."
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
    "1": 4,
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
   "saveKey": "angae_theme40_v1",
   "mapshopKey": null,
   "rareClues": [
    "ferry_note",
    "beach_note",
    "library_note",
    "station_note",
    "garden_note"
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
  "base": "themes/40/img/",
  "have": [
   "climax_40_10.webp",
   "cover.webp",
   "isle_cloud_lighthouse_island.webp",
   "isle_constellation_bell_tower.webp",
   "isle_cotton_candy_beach.webp",
   "isle_dream_train_station.webp",
   "isle_memory_teahouse.webp",
   "isle_moonlit_dream_palace.webp",
   "isle_moonlit_mirror_garden.webp",
   "isle_rainbow_dragonfly_cloud.webp",
   "isle_starlight_ferry.webp",
   "isle_starlight_library.webp",
   "keeper_40_01.webp",
   "keeper_40_02.webp",
   "keeper_40_03.webp",
   "keeper_40_04.webp",
   "keeper_40_05.webp",
   "keeper_40_06.webp",
   "keeper_40_07.webp",
   "keeper_40_08.webp",
   "keeper_40_09.webp",
   "keeper_40_10.webp",
   "souv_40_01.webp",
   "souv_40_02.webp",
   "souv_40_03.webp",
   "souv_40_04.webp",
   "souv_40_05.webp",
   "souv_40_06.webp",
   "souv_40_07.webp",
   "souv_40_08.webp",
   "souv_40_09.webp",
   "souv_40_10.webp"
  ],
  "slots": {
   "cover": "cover.webp",
   "keeper": [
    "keeper_40_01.webp",
    "keeper_40_02.webp",
    "keeper_40_03.webp",
    "keeper_40_04.webp",
    "keeper_40_05.webp",
    "keeper_40_06.webp",
    "keeper_40_07.webp",
    "keeper_40_08.webp",
    "keeper_40_09.webp",
    "keeper_40_10.webp"
   ],
   "item": [
    "souv_40_01.webp",
    "souv_40_02.webp",
    "souv_40_03.webp",
    "souv_40_04.webp",
    "souv_40_05.webp",
    "souv_40_06.webp",
    "souv_40_07.webp",
    "souv_40_08.webp",
    "souv_40_09.webp",
    "souv_40_10.webp"
   ],
   "marker": [
    "isle_starlight_ferry.webp",
    "isle_cloud_lighthouse_island.webp",
    "isle_cotton_candy_beach.webp",
    "isle_starlight_library.webp",
    "isle_dream_train_station.webp",
    "isle_moonlit_mirror_garden.webp",
    "isle_rainbow_dragonfly_cloud.webp",
    "isle_constellation_bell_tower.webp",
    "isle_memory_teahouse.webp",
    "isle_moonlit_dream_palace.webp"
   ],
   "climax": "climax_40_10.webp",
   "mapshopBg": null,
   "npc": [],
   "pieces": []
  }
 }
};
