# Y 아케이드 공용 CC0 사운드 팩 · 헬퍼 규격서 V1

> 대상: **알파** (GAME 01·03·허브 `/games/index.html`) · **감마** (GAME 02·04·05)
> 목표: **3분 안에 갖다 붙이기**. 의존성 0, 설정 0, 콘솔 에러 0.
> 위치: `games/_shared/sfx/` (로컬 정본 `/workspace/work/ysys_arcade_sfx/dist/games/_shared/sfx/`)

---

## 1. 폴더 구성

```
games/_shared/sfx/
├── arcade_sound.js              ← 헬퍼 본체 (이 파일 하나만 <script>로)
├── MANIFEST.json                ← 25개 슬롯: 파일명·원본 팩/파일명·길이ms·용량·출처(CC0)
├── YSYS_ARCADE_SOUND_SPEC_V1.md ← 이 문서
├── ui_click.mp3 … game_end.mp3  ← SFX 22개 (합계 107.9KB)
└── bgm_calm.mp3, bgm_adventure.mp3, bgm_fever.mp3  ← BGM 3곡 (합계 2,377.3KB)
```

- 전 파일 **MP3 · mono · 44.1kHz** (SFX 64kbps / BGM 96kbps). iOS Safari·Android Chrome 호환.
- 전 음원 **CC0 1.0 (퍼블릭 도메인)** — 저작자 표기 선택. 출처는 `MANIFEST.json`의 `slots[key].source`.
- 총 25파일 **2,485.3KB** (SFX 107.9KB ≤ 1.5MB / BGM 2,377.3KB ≤ 3MB).

---

## 2. 3분 부착 (딱 3줄)

게임 `games/<게임>/index.html` 안에:

```html
<script src="../_shared/sfx/arcade_sound.js"></script>
<script>
  YSYSArcadeSound.init();                       // 기본: 효과음 ON · BGM OFF · vol 0.7
  // 끝. 이제 아무 데서나:
  // YSYSArcadeSound.play('ui_click');
</script>
```

- **허브**(`games/index.html`)는 `./_shared/sfx/arcade_sound.js` (한 단계 위가 아님).
- `baseUrl`은 따로 안 줘도 됩니다 — 헬퍼가 **자기 스크립트가 있는 폴더**를 기준으로 mp3를 찾습니다.
- `init()` 전에 `YSYSArcadeSound.play(...)`를 불러도 동작합니다(내부 기본값 사용).

### 30초 체크리스트
1. `<script src=".../arcade_sound.js">` 한 줄 넣었나?
2. `YSYSArcadeSound.init()` 했나?
3. 버튼/이벤트에 `play('키')` 넣었나? (아래 슬롯 표)
4. 효과음/BGM 스위치를 만들었다면 `toggleSfx()` / `toggleBgm()` + `subscribe()`로 라벨 갱신

---

## 3. 슬롯 표 (SFX 22 + BGM 3)

### UI (4)
| 키 | 용도 | 길이 | 용량 | 원본 (팩 / 파일) |
|---|---|---:|---:|---|
| `ui_click` | 버튼 클릭 (기본 버튼음) | 97ms | 1,252B | kenney_interface-sounds / click_001.ogg |
| `ui_toggle` | 토글·스위치 | 136ms | 1,670B | kenney_interface-sounds / toggle_002.ogg |
| `ui_open` | 패널·모달 열기 | 315ms | 3,133B | kenney_interface-sounds / open_002.ogg |
| `ui_error` | 오류·취소·잠김 | 104ms | 1,252B | kenney_interface-sounds / error_004.ogg |

### 퀴즈 / 보상 (5)
| 키 | 용도 | 길이 | 용량 | 원본 |
|---|---|---:|---:|---|
| `quiz_correct` | 정답 (상승 60→70 피치카토) | 956ms | 8,149B | kenney_music-jingles / Pizzicato jingles/jingles_PIZZI02.ogg |
| `quiz_wrong` | 오답 (하강 로우톤) | 781ms | 6,686B | kenney_digital-audio / lowDown.ogg |
| `reward_pop` | 보상 아이콘 팝 | 162ms | 1,879B | kenney_interface-sounds / pluck_002.ogg |
| `reward_jackpot` | 잭팟·대박 보상 팡파르 | 1,758ms | 14,627B | kenney_music-jingles / 8-Bit jingles/jingles_NES00.ogg |
| `coin` | 코인 획득 | 846ms | 7,313B | kenney_rpg-audio / handleCoins.ogg |

### 액션 / 타격 (8)
| 키 | 용도 | 길이 | 용량 | 원본 |
|---|---|---:|---:|---|
| `block_wood` | 나무 블록 타격 | 330ms | 3,133B | kenney_impact-sounds / impactWood_medium_002.ogg |
| `block_stone` | 돌 블록 타격 | 830ms | 7,104B | kenney_impact-sounds / impactMining_004.ogg |
| `block_gold` | 금/금속 블록 타격 | 373ms | 3,551B | kenney_impact-sounds / impactMetal_light_000.ogg |
| `impact_hit` | 일반 타격·피격 | 431ms | 3,969B | kenney_impact-sounds / impactPunch_medium_000.ogg |
| `impact_break` | 블록 파괴·유리 깨짐 | 429ms | 3,969B | kenney_impact-sounds / impactGlass_heavy_001.ogg |
| `explosion` | 폭발 | 777ms | 6,686B | kenney_sci-fi-sounds / explosionCrunch_000.ogg |
| `repair` | 수리·보수 (철 걸쇠) | 262ms | 2,715B | kenney_rpg-audio / metalLatch.ogg |
| `upgrade` | 업그레이드 (상승 톤) | 546ms | 4,805B | kenney_digital-audio / powerUp4.ogg |

### 게임 상태 (5)
| 키 | 용도 | 길이 | 용량 | 원본 |
|---|---|---:|---:|---|
| `countdown_tick` | 카운트다운 틱 | 55ms | 1,043B | kenney_interface-sounds / tick_004.ogg |
| `phase_start` | 라운드/공성 시작 나팔 (상승 74→79 색소폰) | 639ms | 5,641B | kenney_music-jingles / Sax jingles/jingles_SAX10.ogg |
| `fever_start` | 피버/급가속 시작 (상승 톤) | 859ms | 7,313B | kenney_digital-audio / powerUp12.ogg |
| `game_win` | 승리 (상승 72→82 색소폰) | 870ms | 7,522B | kenney_music-jingles / Sax jingles/jingles_SAX02.ogg |
| `game_end` | 게임 종료·패배 (하강 70→60 8비트) | 835ms | 7,104B | kenney_music-jingles / 8-Bit jingles/jingles_NES11.ogg |

### BGM (선택 3곡, 기본 OFF)
| 키 | 느낌 / 추천 | 길이 | 용량 | 원본 (CC0) |
|---|---|---:|---:|---|
| `bgm_calm` | 평화·수업·집중 (Snowfall, Kistol) | 49.5s | 594,651B | opengameart_classroom-bgm-loops / 01_snowfall-loop.ogg |
| `bgm_adventure` | 공성·탐험·중세 (Medieval: The Old Tower Inn, RandomMind) | 105.5s | 1,266,416B | 06_old-tower-inn.mp3 |
| `bgm_fever` | 피버·긴장·메뉴 (Menu Music, mrpoly) | 47.7s | 573,335B | 11_menu-music.ogg |

> 전체 상세(출처 URL·라이선스·게인)는 같은 폴더 **`MANIFEST.json`** 참고.

### 게임별 권장 매핑 (참고)
- **GAME 01 별빛 서바이벌**: `ui_click`·`countdown_tick`·`upgrade`·`fever_start`·`impact_hit`·`coin`·`game_win`/`game_end` + `bgm_fever`/`bgm_adventure`
- **GAME 02 슬라임 진화 머지**: `ui_click`·`ui_toggle`·`reward_pop`·`reward_jackpot`·`quiz_correct`·`quiz_wrong`·`explosion`·`game_win` + `bgm_calm`
- **GAME 03 보물 낚시왕**: `ui_click`·`impact_hit`·`reward_pop`·`coin`·`reward_jackpot`·`fever_start`·`game_win` + `bgm_adventure`
- **GAME 04 암호를 지켜라**: `ui_click`·`quiz_correct`·`quiz_wrong`·`ui_error`·`countdown_tick`·`phase_start`·`game_win` + `bgm_fever`
- **GAME 05 뚝딱 공성전**: `block_wood`·`block_stone`·`block_gold`·`impact_hit`·`impact_break`·`explosion`·`repair`·`upgrade`·`phase_start`·`fever_start`·`game_win` + `bgm_adventure`
- **허브**: `ui_toggle` (효과음 토글만; BGM은 원하면 `bgm_calm`)

> **2027-01-02 Y 피드백 — 이동 효과음(`ui_open` 스윕) 제거**: 허브의 카드·뒤로가기 이동, 암호를 지켜라의 패널 열기에서 `ui_open`(open_002 · 650→5850Hz 상승 스윕, "뷰잉")을 빼고 `ui_click`(암호 패널) 또는 무음(허브 이동)으로 바꿨다. `ui_open`은 이제 보물 낚시왕의 찌 던지기(`cast`)에만 남는다. 정답·오답·획득·타격 등 게임 핵심 효과음은 그대로다.

---

## 4. API 한눈표 (`window.YSYSArcadeSound`)

| 메서드 | 하는 일 | 반환 |
|---|---|---|
| `init(opts?)` | 초기화·저장 상태 복원·첫 제스처 unlock 리스너 설치. 여러 번 불러도 안전 | `state` |
| `play(key, {volume?, rate?})` | SFX 재생. `sfx` OFF면 무시. `rate`로 피치/속도 조절, `volume`은 0~1 배수 | `boolean` (요청 접수) |
| `playBgm(key)` | BGM 요청. **`bgm` OFF면 기억만** 하고 `false` → 사용자가 켜면 그 곡이 재생 | `boolean` |
| `stopBgm()` | BGM 정지·기억 해제 | `true` |
| `setSfx(bool)` / `toggleSfx()` | 효과음 ON/OFF (수동 설정으로 기록) | 새 `boolean` |
| `setBgm(bool)` / `toggleBgm()` | BGM ON/OFF (수동 설정으로 기록) | 새 `boolean` |
| `setVol(v)` | 마스터 음량 0~1 | 새 `number` |
| `getState()` | `{ sfx, bgm, vol, bgmKey, bgmPlaying, unlocked }` 복사본 | `object` |
| `subscribe(fn)` | 상태 변경마다 `fn(state)` 호출. **구독 즉시 현재 상태로 1회 호출**. 반환값은 해지 함수 | `() => void` |
| `attachButton(el, kind)` | 요소 `pointerdown`에 사운드 1회 부착(중복 부착 무시). `kind`는 별칭 또는 슬롯 키 | `el` |
| `applyDefaultFromRoom({sfx?, bgm?, vol?})` | 교실/교사 기본값 적용. **사용자가 직접 토글한 항목(manual)은 덮지 않음** | `state` |
| `preload(keys[])` | 지정 SFX 미리 디코드(첫 제스처 뒤엔 단골 13개는 자동) | `void` |
| `unlock()` | 수동 unlock(보통 불필요) | `void` |
| `getDebug()` | 검증·현장 점검용 내부 스냅샷 | `object` |
| `keys()` / `slots` | 사용 가능한 슬롯 목록 | `string[]` / `object` |

### `init(opts)` 옵션
```js
YSYSArcadeSound.init({
  baseUrl: '../_shared/sfx/',       // 선택. 기본=스크립트 폴더
  sfx: true,                        // 첫 방문 기본값 (기본 true)
  bgm: false,                       // 첫 방문 기본값 (기본 false)
  vol: 0.7,                         // 첫 방문 기본 음량 (기본 0.7)
  roomDefaults: { sfx: true, bgm: false }, // 교사룸 기본값(수동 설정 안 한 항목에만)
  preload: ['phase_start','game_win']      // 추가 미리 디코드
});
```

### `attachButton` `kind` 별칭
`'click'`(기본)·`'toggle'`·`'open'`·`'error'`·`'correct'`·`'wrong'`·`'pop'`·`'jackpot'`·`'coin'`·`'wood'`·`'stone'`·`'gold'`·`'hit'`·`'break'`·`'explosion'`·`'repair'`·`'upgrade'`·`'tick'`·`'start'`·`'fever'`·`'win'`·`'end'` — 또는 SFX 슬롯 키를 그대로.

---

## 5. 저장·동기화 규격

- 공용 키: **`localStorage['ysys.arcade.sound']`** = `{"sfx":true,"bgm":false,"vol":0.7}` (정확히 이 3필드)
- 보조 키: `localStorage['ysys.arcade.sound.manual']` = 사용자가 직접 건드린 항목 표시(교사 기본값 우선순위 판정용)
- **크로스탭**: `storage` 이벤트로 한 탭(게임/허브)에서 끄면 열려 있는 다른 탭도 즉시 음소거·BGM 정지·구독자 알림.
- **우선순위**: 첫 방문 기본값 → 교사 기본값(`applyDefaultFromRoom`, 수동 안 한 항목) → 사용자 수동 토글(항상 최우선, 이후 교사 기본값이 덮지 않음).

---

## 6. 화면에 효과음/BGM 스위치 붙이기 (복붙용)

```html
<button id="btnSfx">🔊 효과음</button>
<button id="btnBgm">🎵 배경음</button>
<script src="../_shared/sfx/arcade_sound.js"></script>
<script>
  YSYSArcadeSound.init();
  var bS = document.getElementById('btnSfx'), bB = document.getElementById('btnBgm');
  YSYSArcadeSound.subscribe(function (s) {
    bS.textContent = (s.sfx ? '🔊' : '🔇') + ' 효과음';
    bB.textContent = (s.bgm ? '🎵' : '🔕') + ' 배경음';
    bS.setAttribute('aria-pressed', s.sfx);
    bB.setAttribute('aria-pressed', s.bgm);
  });
  bS.addEventListener('click', function () { YSYSArcadeSound.toggleSfx(); YSYSArcadeSound.play('ui_toggle'); });
  bB.addEventListener('click', function () { YSYSArcadeSound.toggleBgm(); });
</script>
```

> 스위치 버튼 자체는 `attachButton`이 아니라 `click`→`toggleSfx()`로 직접 연결하세요(토글 소리가 상태 변경 뒤에 울리도록).

---

## 7. 게임에 바로 쓰는 패턴

```js
// 정답/오답
if (ok) YSYSArcadeSound.play('quiz_correct'); else YSYSArcadeSound.play('quiz_wrong');
// 연타 타격: 살짝 피치 흔들기
YSYSArcadeSound.play('block_wood', { rate: 0.94 + Math.random() * 0.12 });
// 공성전 라운드 시작
YSYSArcadeSound.play('phase_start');
YSYSArcadeSound.playBgm('bgm_adventure');   // BGM OFF면 기억만 → 사용자가 켜면 재생
// 승리
YSYSArcadeSound.play('game_win'); YSYSArcadeSound.stopBgm();
// 허브: 교사 기본값 받아 적용
window.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'ysys:arcade:soundDefault') YSYSArcadeSound.applyDefaultFromRoom(e.data);
});
```

---

## 8. iOS / Android / 오프라인 안전 규칙

- 첫 `pointerdown` / `keydown` / `touchstart`(capture·passive)에서 `AudioContext.resume()` + 1샘플 무음 버퍼 unlock → 그 뒤 단골 SFX 13개 자동 디코드.
- **실제 MP3 우선**: Web Audio로 디코드·재생. 로드/디코드 실패 또는 `navigator.onLine === false`면 **조용히 경량 신스 폴백**(오실레이터 블립), AudioContext 미지원이면 `<audio>` 폴백. 어느 경우에도 예외·콘솔 에러 없음.
- 없는 키·잘못된 타입으로 `play()`해도 `false`만 반환(경고 없음).
- `play()`는 버퍼 로드 전에도 `true`를 돌려주고 로드가 끝나는 대로 재생합니다.

---

## 9. 검증 결과 (2026-12-31)

- **정적 검증 10/10 PASS** (`test/verify_report.json`): 25파일 존재·mp3/mono/44.1kHz/비트레이트·길이·용량·디코드·무클리핑·매니페스트 1:1·헬퍼 슬롯 1:1·API 12종·예산.
- **Playwright 26/26 PASS** (`test/test_report.json`): 기본 상태·unlock·22 SFX 전부 디코드/재생·BGM 3곡 디코드/루프/정지·localStorage 규격·setSfx/toggleSfx/setBgm/toggleBgm·subscribe·attachButton(중복 무시)·교사 기본값 우선순위·재방문 복원·크로스탭 3종·오프라인/404 폴백·콘솔 에러 0.
- 재현: `python3 test/verify_audio.py`, `LD_LIBRARY_PATH=$HOME/.pwtool/libs/usr/lib/x86_64-linux-gnu python3 test/run_sound_tests.py`

---

## 10. 파일 추가·변경 시

- 새 슬롯이 필요하면 `tools/build_sfx.py`의 `SFX` / `BGM` 목록에 원본(CC0)을 추가 → 빌드(재인코딩·정규화·MANIFEST 갱신) → `arcade_sound.js`의 `SLOTS`·`KIND_MAP`·`SYNTH`에 키 추가 → 두 검증 재실행.
- 파일명·키는 바꾸지 말 것(다른 게임이 이미 참조). 새 키는 뒤에 추가.
