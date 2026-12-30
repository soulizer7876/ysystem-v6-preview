# 🎣 보물 낚시왕 v2.0.1 — 3인칭 도트 부두 → 1인칭 도트 낚시 (Y 아케이드 3호)

`https://soulizer7876.github.io/ysystem-v6-preview/games/fishing/`

> **실시간 방 규격 `YSYS_ARCADE_ROOM_V1` 연동** — `partyTransport: null` 자리를 공용 방 어댑터 모듈 `ysys_arcade_room_v1.js`(v1.0.0)로 교체했습니다. ① QR 입장 → ② 부두 대기실(실시간 명단) → ③ 교사 `[🚀 게임 시작]`(`host_start` · `endAt` ms 단위) → ④ 실시간 순위 현황판(잡기·보물상자 뺏기·교체) → ⑤ 종료·결과 + 새로고침 재접속 복구(`snapshot_sync`). 자세한 내용은 §4.

v1.0(CSS 도형 게임)을 버리고 **무료 픽셀아트 에셋 + `our_v2` 아바타 + 0072 중앙 문항 은행(`arcade-bank-v1`)** 으로 처음부터 다시 만든 도트 낚시 게임입니다.
모든 화면은 `image-rendering: pixelated` / `ctx.imageSmoothingEnabled = false` 로 또렷하게 그리며, UI 글자만 `Pretendard` 로 읽기 쉽게 얹었습니다.

---

## 1. 세 가지 역할 (타이틀 화면)

| 역할 | 흐름 |
|---|---|
| **혼자 도감** | 3인칭 부두 탐험 → (부두 끝 낚시 자리 / `🎣 낚시 시작`) → 1인칭 낚시(시간 제한 없음) → 48종 도감 수집 · 연습 |
| **학생 입장 (우리 반)** | `?mode=student&room=XXXX` (QR) 또는 방 코드 입력 → **3인칭 부두 대기실** (규칙 읽으며 대기, `선생님이 시작하면 1인칭 낚시가 열려요!` 배너 + `[지금 혼자 연습 시작]`) → 교사 전광판이 시작하면 1인칭 대결. 코드 없이 `AI 반 친구 6명과 연습`도 가능(로컬 7인 대결) |
| **교사 전광판 (호스트)** | `?mode=host&room=XXXX` → **오프라인 QR + 4자리 방 코드** + 살아 움직이는 **3인칭 부두 대기실** + `입장 인원 N명` + 규칙 칩 + `🚀 게임 시작` / `🤖 AI 학생 6명 입장 시뮬레이션 (미리보기)` → 게임 중 **큰 화면 실시간 순위판(순위·아바타·이름·점수·최대 cm·연속·방패·버프) + 실시간 이벤트 티커** → 우승 포디움 결과 |

### Phase A — 3인칭 픽셀 부두
- Eklirik Fishing Harbor v2.0 의 Tiled 맵(`fishing_harbor.tmx`)을 그대로 패킹해 16×16 타일 28×17(448×272 논리 해상도)로 렌더. 물결 반짝임·살랑이는 배·물가 물고기까지 애니메이션.
- 플레이어: `our_v2` 아바타(`av_me`/`av_f1~f7`, `?avatar=`·`localStorage`·기본 `av_me` 브리지). **방향키/WASD · 화면 탭(목적지 이동) · 모바일 D-pad(터치 기기 자동 표시)**.
- 상호작용 NPC/표지판 3곳 (다가가서 **탭/E**, 말풍선 대화):
  1. **안내원 바다** — 조작·출제 과목/학년·근성 2회·현재 교사 설정·물때/등급×크기 안내
  2. **규칙 게시판**(`our_v2 board`) — 찌/입질/근성 2회·점수 공식·등급 기본점·등급별 확률 안내
  3. **보물상자**(`our_v2 chest`) — 출현 약 12%·연속 불가·8마리 보장·3택 랜덤·10종·이벤트 강도 안내
- **부두 끝(남쪽 T자 끝)에 걸어 들어가면 자동으로 1인칭 낚시 시작** (또는 `🎣 낚시 시작` 버튼)
- 우상단 슬림 **`⚙ 교사 설정`**: 제한 시간(1·2·3·5·7·10분 + 1~30분 직접 입력) · 피버(끄기/15/30/60초, ×1.5/×2/×3) · 이벤트 강도(순함/보통(권장)/짜릿함) · 점수 뺏기 ON/OFF·최대 비율(15/25/35%)·수호 방패 · 모드(혼자 도감/우리 반 대결) · 출제 과목(수학/과학/사회/영어)·학년(3~6). **`localStorage['ysys.fishing.v1.settings']`** 에 즉시 저장.

### Phase B — 1인칭 픽셀 낚시
- 하늘·구름(흐름)·먼 산·먼 섬과 등대·돛배·반짝이는 바다(물 타일 질감 + 물결/햇빛 반짝임)·살랑이는 나무 부두가 있는 1인칭 시점(320×180 논리 해상도 → 선명 확대).
- **낚싯대**(오른쪽 아래)가 픽셀 곡선으로 실제로 휘고 떨리고 당겨집니다. **찌 던지기 → 찌 부유 → 물고기 그림자 접근 → `입질!!`(물보라·찌 잠김·소리) → 탭/스페이스로 낚아채기 → 문제 풀기 → 인양 → 캐치 공개**.
- 문제: **모든 실시간 출제·채점이 0072 중앙 문항 은행 API** (`/api/arcade/questions` → `/api/arcade/check`, 객관식·OX·단답형). 정답 → 캐치, **첫 오답 → `근성 2회 도전!`(같은 문제 한 번 더, 해설 표시)**, 두 번째 오답 → 물고기 도망 + 정답·해설·격려.
- **캐치 공개**: 실제 픽셀 물고기(4프레임 유영) 확대 + 등급 배지(일반/고급/희귀/영웅/전설, 등급별 빛무리) + 이름 + cm + `NEW 도감 등록!`/`최대 기록!`/`🌊 월척!` + **점수 분해**(등급 기본점 × 크기 배수 + 월척 보너스 × 피버 × 버프 = 획득 점수).
- HUD: 점수·마리 수·연속·남은 시간(대결)·**물때 단계**(`🌊 초반 물때 · 일반~고급` → `중반 물때 · 희귀 출현!` → `후반 피크 · 전설 출현!`)·피버 배지·버프 칩(다음 ×2, ×3 남은 초, 다음 희귀↑, 수호 방패)·`도감`·`← 부두로`.
- 대결 모드에서는 상단 **7인 순위 스트립** + 오른쪽 **실시간 이벤트 피드**.

---

## 2. 핵심 밸런스 (사용자 지시 반영)

### 2-1. 점수 = 등급 기본점 × 크기 (낚시 자체가 주인공)
```
크기 비율 ratio = (cm − minCm) / (maxCm − minCm)      (0~1, Math.pow(random,1.5) 분포 → 월척 ≈ 10%)
크기 배수 = 0.8 + 0.8 × ratio                          (0.80 ~ 1.60배)
기본점    = round(등급 기본점 × 크기 배수)
월척 보너스 = ratio ≥ 0.85 이면 + round(기본점 × 0.25)   (🌊 월척!)
최종 점수 = round((기본점 + 월척 보너스) × 피버 배수 × (다음 ×2 버프 2) × (×3 버프 3))
```
| 등급 | 기본점 | 색 |
|---|---|---|
| 일반 | 10 | 회색 |
| 고급 | 25 | 초록 |
| 희귀 | 60 | 파랑 |
| 영웅 | 180 | 보라 |
| 전설 | 450 | 금 |

예) 영웅 기본 180 × 크기 1.45배 = **261점** · 전설 450 × 1.52(=684) + 월척(+171) = 855, 피버 ×2 → **1,710점**.

### 2-2. 시간 경과에 따른 희귀도 상승 (물때 곡선)
`progress = elapsed / totalTime` (대결) · `min(1, catches / 20)` (혼자 도감). 피버 타임에는 후반 곡선 적용.

| 구간 | 일반 | 고급 | 희귀 | 영웅 | 전설 | HUD 표시 |
|---|---|---|---|---|---|---|
| 초반 `0 ~ 30%` | **65%** | **30%** | **5%** | 0% | 0% | `🌊 초반 물때 · 일반~고급` |
| 중반 `30 ~ 65%` | **30%** | **38%** | **22%** | **8%** | **2%** | `🌊 중반 물때 · 희귀 출현!` |
| 후반·피버 `65 ~ 100%` | **10%** | **22%** | **30%** | **24%** | **14%** | `🌊 후반 피크 · 전설 출현!` |

### 2-3. 보물상자 — 보너스 이벤트(100%), 뺏기·교체는 가끔(스파이스)
- **출현**: 낚시 성공의 **약 12%** · **연속 불가(쿨다운 ≥ 2마리)** · **8마리 동안 안 나오면 1회 보장** · `보너스 열쇠`가 나오면 다음 낚시 1회 확정.
- 상자 **3개 중 하나를 고르지만 결과는 완전 랜덤**. `혼자 도감`은 보상 이벤트만(뺏기·교체 제외).
- **교사 `이벤트 강도`**: `순함`(뺏기·교체 OFF, 보상만) / **`보통(권장)`(아래 18%)** / `짜릿함`(뺏기 20% + 교체 10% = 30%).
- **`점수 뺏기`** 한 번에 상대 점수의 **10~15%**(짜릿함 12~20%) — 교사 설정 `최대 비율`(15/25/35%) 상한, 대상이 `수호 방패`를 가지고 있으면 1개 소모하고 막힘.

| 결과 | 아이콘(비율) | 보통(권장) | 순함 | 짜릿함 | 효과 |
|---|---|---|---|---|---|
| 점수 2배 | ✨ | **20%** | 24% | 17% | 다음 물고기 2마리 점수 ×2 |
| 폭풍 그물 | 🕸 | **15%** | 18% | 13% | 즉시 +50점 |
| 보물 지도 | 🗺 | **12%** | 15% | 10% | 다음 물고기 희귀 등급 이상 확정 |
| 점수 3배 | 🌟 | **10%** | 12% | 8% | 15초 동안 모든 점수 ×3 |
| 수호 방패 | 🛡 | **8%** | 10% | 7% | 뺏기·교체 1회 방어 (+1) |
| 보너스 열쇠 | 🗝 | **7%** | 9% | 6% | 즉시 +30점 · 다음 낚시 상자 확정 |
| 전설 월척 | 🐉 | **5%** | 6% | 5% | 즉시 +150점 (피버 배수 적용) |
| 꽝 | 🥾 | **5%** | 6% | 4% | 빈 장화… 아무 일 없음 |
| **점수 뺏기** | ⚡ | **12%** | 0% | 20% | 다른 친구 점수의 10~15% 흡수 |
| **점수 교체** | 🔄 | **6%** | 0% | 10% | 다른 친구와 점수 통째로 교체 |
| **경쟁 스파이스 합계** | | **18%** | **0%** | **30%** | |

### 2-4. 피버 타임
- 대결: 남은 시간 **마지막 N초**(피버 설정 15/30/60초, 최대 전체 시간의 절반) 동안 모든 점수 **×1.5/×2/×3** + 황금빛 물결·HUD 배지·`🔥 피버 타임!` 팝.
- 혼자 도감: **3연속 첫 정답**이면 설정한 N초 동안 피버 발동.
- 끄기(0초) 가능.

---

## 3. 문항·채점 — 0072 중앙 문항 은행 (`arcade-bank-v1`)
- `arcade_client.js` (정본 API 클라이언트)를 `games/fishing/` 에 포함해 사용:
  - `POST https://ysystem-eight.vercel.app/api/arcade/questions` `{subject, grade, count, excludeIds}` → 정답 없이 문항만(객관식·OX·단답형)
  - `POST https://ysystem-eight.vercel.app/api/arcade/check` `{questionId, answer, sessionId, attemptToken, maxAttempts: 2}`
- 켜 둘 때 미리 4~5문항을 프리페치하고, 문제마다 최대 2회(근성) 도전. 모든 채점은 서버 응답(정답/오답·해설·`canRetry`·`reveal`)을 그대로 사용합니다.
- **오프라인 임시 문항**: 네트워크 실패로 문항/채점 서버에 닿지 못했을 때만 내장 폴백 19문항(수학·과학·사회·영어 3~6학년)으로 진행하며, 퀴즈 모달에 **`⚠ 오프라인 임시 문항`** 주황 배지를 표시합니다(실서버 문항에는 `0072 중앙 문항 은행` 초록 배지). 절대 조용히 섞지 않습니다.
- 어댑터 자리: `window.YSYS_FISHING_ADAPTERS = { bank: { getQuestion, checkAnswer, prefetch, status, reset }, partyTransport: { spec:'YSYS_ARCADE_ROOM_V1', … } }`. `partyTransport` 는 이제 실제 공용 방 모듈(`ysys_arcade_room_v1.js`)을 감싼다.

---

## 4. 우리 반 대결 · 교사 전광판 · 새로고침 복구
- **로컬 우리 반 대결**: 나 + AI 친구 6명(하린·지호·서아·도윤·채원·준서, `our_v2 av_f1~f6`). AI도 같은 물때 곡선·점수식·상자 10종·방패 규칙으로 실시간 점수를 쌓고, 피드를 채웁니다. 종료 시 순위 결과 → `ysys.fishing.v1.state.bestParty`·`ysys.fishing.lastFinish`(허브 토스트/기록 카드 호환) 저장.
- **교사 전광판(호스트)**: `qrcode-generator`(MIT, 인라인)로 **오프라인 QR** 생성 — `…/games/fishing/?mode=student&room=XXXX`. 방은 `YSYSArcadeRoom.createRoom({game:'fishing', codeLength:4})` 로 만들고 **점유 확인(320ms)** 후 `handle.ready` 의 최종 4자리 코드를 QR·링크에 씁니다. 부두 대기실에 입장 학생·AI 아바타가 이름표를 달고 돌아다니며, `입장 인원 N명 (실제 X · AI Y)`·규칙 칩·`🚀 게임 시작`·`🤖 AI 학생 6명 입장 시뮬레이션(미리보기)` 을 제공합니다.
- **표준 실시간 방 (`YSYS_ARCADE_ROOM_V1` · game `fishing`)**: `ysys_arcade_room_v1.js` (v1.0.0 · 의존성 0) 를 `index.html` 에서 로드합니다.
  - 채널 `ysys.arcade.fishing.{4자리 방 코드}` · 엔벨로프 `{ type, room, from, ts, payload }` · 공통 이벤트 8종(`join` · `leave` · `host_settings` · `host_start` · `score_update` · `event` · `host_end` · `snapshot_sync`).
  - ① 학생은 `joinRoom({game:'fishing', roomCode, profile})` → `join { role:'player', profile }`. ② 대기실은 호스트 `snapshot_sync`(extra.roster) 로 입장 명단을 실시간 갱신(3인칭 부두 친구들 + AI 6명). ③ `[게임 시작]` → `host_settings`(시간·피버·이벤트 강도·과목) + `host_start { settings, cfg, startAt, endAt, totalSec, resetScores:true }` — `endAt = startAt + durationSec×1000`(3분=180000ms)로 전원 동시 출발·동시 종료. ④ 학생 잡기·보물상자 보상은 `event`, 상태는 `score_update`(모듈이 400ms 병합), 뺏기·교체는 `event { kind:'chest', action:'steal'|'swap' }` → 호스트가 대상·방패를 확정하고 `actorScore`·`targetScore` 패치를 이벤트로 브로드캐스트해 전광판·학생 순위표가 동시에 바뀝니다. ⑤ `host_end` → 전원 결과 화면 · 새로고침·재접속 시 `join` 재전송 → 호스트 `snapshot_sync`(extra: `phase`·`startAt`·`endAt`·`cfg`·`roster`)로 점수·남은 시간·피드까지 복구(탭 sessionStorage `clientKey` 로 호스트가 같은 학생의 기록을 이어받아 중복 입장 없음).
  - 호스트 가드: 학생 핸들의 `host_*` · `snapshot_sync` 전송은 `false`(전송 0). 학생은 첫 호스트 메시지에서 `hostId` 고정·`seq` 단조 검사. `hostToken` 은 브로드캐스트에 싣지 않습니다.
  - `snapshot_sync` 는 모듈이 ≥400ms 스로틀 병합(입장·변동 시) + 8초 주기 안전망. `event`·`host_*` 는 상태 변경 1회당 1회.
  - 전송 3단 폴백: **Supabase Realtime Broadcast → BroadcastChannel → simulation**. 지금은 설정이 없어 같은 기기 다른 탭은 `BroadcastChannel` 로 즉시 실시간 동기화되고, `window.YSYS_ARCADE_ROOM_CONFIG = { supabaseUrl, supabaseAnonKey }` (또는 `YSYSArcadeRoom.configure()`) 를 넣으면 다른 기기끼리도 이어집니다(anon key 만).
  - 새로고침 복구: 로컬 우리 반 대결(나 + AI 6명)은 `localStorage['ysys.fishing.v1.partySnapshot']` 스냅샷으로, 교사 전광판 대결은 위 `snapshot_sync` 로 복구합니다.

---

## 5. 무료 픽셀 에셋 구성 (전부 무료 · 사용 스프라이트만 패킹)

원본 ZIP은 저장소에 넣지 않았고, 게임이 실제로 쓰는 조각만 `games/fishing/assets/` 에 패킹했습니다(전체 `assets/` ≈ 0.13MB 실데이터 · 119파일).

| 출처 | 라이선스 | 사용한 것 |
|---|---|---|
| **Eklirik — Fishing Harbor v2.0** *(주력)* https://eklirik.itch.io/fishing-harbor-free-pixel-art | 무료(PWYW) · 상업/교육 OK · 표기 불필요 · **원본 재배포 금지** → 사용분만 패킹 | `harbor_tiles.png`(16×16 타일셋) · `harbor_objects.png`(맵 오브젝트 39종 아틀라스: 집·선술집·시장·등대·배·나무·소품) · **물고기 38종**(4프레임 유영 32×24, 일반 11·고급 10·희귀 8·영웅 5·전설 4) · NPC(`fisherwoman`·`fishmonger`·`harbor_kid`) · FX(찌·물결·물보라·반짝임·동전·물방울 등) · 보상 아이콘 11종 · 배경 패럴랙스(하늘·구름·산) · 도구 아이콘. **AI 고지**: 이미지 생성 AI 미사용 — 제너레이터 코드를 Claude 도움으로 작성·검수한 절차적 픽셀아트(공식 README 그대로) |
| **Slopbot — Pixel Quest Fishing Vol.18** https://shinebigbrightsales.itch.io/pixel-quest-fishing | 무료 · 상업/교육 OK · AI 미사용 | `fx/fish_shadow.png`(물고기 그림자 4f) · `fx/bite_splash.png`(입질 물보라 4f) · `fx/fish_leap.png`(점프 6f) |
| **Admurin's Fishing Items (free 27)** https://admurin.itch.io/admurins-fishing-items | 무료판 · 상업 OK · AI 미사용 | 32×32 해양 친구 5종 크롭: `fx/adm_octopus/ seahorse/ starfish/ urchin/ redfish.png`(1인칭 바다의 작은 문어·해마 장식) |
| **OGA Fish (DB32)** https://opengameart.org/content/fish-db32 | **CC0** | 도감 추가 10종(48종 맞춤): 황제관상어·깃대돔(희귀), 혹돔·미국매가오리·수염상어(영웅), 알프레드쥐가오리·검은지느러미상어·모래호랑이상어·악어가아·대서양타폰(전설) |
| **`assets/our_v2/`** (저장소 자체 에셋) | 자체 | 아바타 8명 `av_me`·`av_f1~f7`(idle/walk/face) · 보물상자 `chest_closed/open` · 게시판 `board` · 배 `boat_row`(Eklirik 4f 합성) |
| `qrcode-generator v1.4.4` (MIT) | MIT | `qrcode.js` — 교사 전광판 오프라인 QR (저장소 `teacher.html` 에서 그대로 추출) |
| `games/_shared/arcade_client.js` (정본) | 자체 | `arcade_client.js` — 0072 문항 은행 클라이언트 |
| 직접 절차 생성 | 자체 | `bg/fp_island.png`(먼 섬+등대 실루엣), 1인칭 낚싯대(캔버스 픽셀 곡선), 바다/부두 렌더 |

### 도감 48종 구성
일반 11 · 고급 10 · 희귀 10 · 영웅 8 · 전설 9 = **48종**. 미발견은 처음부터 **실루엣**으로 보여 목표가 보이고, 등급 필터(전체/일반/고급/희귀/영웅/전설)와 상세(설명·서식 크기·기본점·최대 기록)를 제공합니다.

---

## 6. 파일 구조
```
games/fishing/
  index.html           (단일 페이지 — CSS+JS 인라인)
  arcade_client.js     (0072 문항 은행 정본 클라이언트 · sha256-v1 즉시 채점 · 0ms 프리페치 큐 · formatMathHTML)
  ysys_arcade_room_v1.js (YSYS_ARCADE_ROOM_V1 공용 실시간 방 어댑터 v1.0.0 · 의존성 0)
  qrcode.js            (qrcode-generator v1.4.4 MIT · 오프라인 QR)
  assets/
    harbor_tiles.png · harbor_objects.png
    fish/<id>.png (48종)
    fx/ · ui/ · bg/ · our/ · npc/
  README.md
```
빌드 원본(작업용): `work/ysystem_fishing_v2/` (`src/01_style.css`, `02_data.js`, `03_assets.js`, `04_harbor.js`, `05_fp.js`, `06_bank.js`, `07_bus.js`, `08_ui.js`, `09_host.js`, `template.html`, `assets_build.py`, `build.py`).
로컬 저장소 키: `ysys.fishing.v1.state`(도감·코인·bestParty) · `ysys.fishing.v1.settings`(v2 스키마, v1 키도 자동 변환) · `ysys.fishing.v1.partySnapshot` · `ysys.fishing.lastFinish`. 허브(`games/index.html`) 기록 카드와 그대로 호환됩니다.

## 7. 검증
- **실시간 방 규격 연동 E2E** `work/ysystem_fishing_room_v1/tests/room_e2e.py` — **80/80 PASS** (모듈 상수·호스트 가드·스로틀 병합 · 자동 4자리 방 코드·점유 확인·오프라인 QR · 대기실 실시간 명단 2명→AI 6명 포함 8명 · `host_start` `endAt-startAt=180000ms`·설정 전달 · 잡기/뺏기/교체 전광판·학생 순위표 동기화 · 새로고침 재접속 복구 · 종료 결과 · 다시 하기 · 설정 변경 `host_settings` · `leave` · `?pupil=1` 교사 흔적 0 · 모바일 390×844 풀화면·검은 띠 0 · 콘솔/페이지/4xx·5xx 0). 스크린샷: `work/ysystem_fishing_room_v1/shots/`.
- 로컬 회귀 `work/ysystem_fishing_v2/tests/v201_test.py local` — **53/53 PASS** (v2.0.1 타이틀·부두·1인칭·캐치 카드·모바일 검은 띠 0). ※ 구 테스트의 `채점 대기: ….금빛 하이라이트` 1항목은 sha256 즉시 채점이 그 샘플보다 빨리 끝나면 간헐 실패(순정 main `a273b9c` 에서도 동일 재현 — 앱 회귀 아님).
- 라이브 스모크 `work/ysystem_fishing_room_v1/tests/live_room_smoke.py` — GitHub Pages 실주소 **10/10 PASS** (모듈 로드·자동 방 코드·QR·학생 입장·`host_start` 180000ms·캐치→전광판·새로고침 복구·종료 결과·콘솔 오류 0).

## 8. 크레딧
- Pixel art: **Eklirik** (Fishing Harbor v2.0, 절차적 픽셀아트 · 이미지 생성 AI 미사용) · **Slopbot** · **Admurin** · **ARoachIFoundOnMyPillow (OGA Fish DB32, CC0)**
- 아바타/보물상자/게시판: Y-SYSTEM `our_v2`
- 문항·채점: Y-SYSTEM **0072 아케이드 뱅크** (57,994문항, `arcade-bank-v1`)
- QR: Kazuhiko Arase, `qrcode-generator` (MIT)
