# 별빛 서바이벌 (학습 서바이벌) v2.0 — 대개편

Y-SYSTEM 학생 아바타가 직접 뛰며 자동 사냥하는 **자동 공격 생존 액션 학습 서바이벌** 독립 HTML 게임.

- 라이브: https://soulizer7876.github.io/ysystem-v6-preview/games/survivor/
- 허브: https://soulizer7876.github.io/ysystem-v6-preview/games/
- 파일: `index.html` (단일 파일 · 외부 런타임 의존 없음) + `assets/title_keyart.webp` (타이틀 키아트)
- 폰트: `../../assets/fonts/PretendardVariable.woff2`, `SUITE-Variable.woff2` 상대 경로 로드(실패 시 시스템 폰트 fallback)
- 기존 본체 파일(`index.html`, `teacher.html`, `parent.html`, 다른 게임)은 전혀 수정하지 않음

## V2 대개편 한눈에 (v1.0 → v2.0)

| 구분 | v1.0 | v2.0 |
|---|---|---|
| 몬스터 | 4종 (슬라임·박쥐·고서·골렘) | **13종** — 슬라임 · 박쥐 · 고서 요괴 · 바위 골렘 · **돌진 장수풍뎅이**(예고선 돌진) · **분열 버섯**(→포자 2) · **자폭 불꽃**(심지 폭발) · **달빛 사제**(주변 치유·가속) · **유령 여우**(순간이동) · **황금 슬라임**(도망·보물) · **별불꽃**(3갈래 탄) · **그림자 도깨비**(소환) · **포자** + 금테 **엘리트** 변종 |
| 보스 | 3종 (1·2·3분 반복) | **5종 순환 · 강화 변형** — 왕슬라임(도약 찍기·소환) → 책의 수호자(원형 탄막·조준·순간이동) → 별빛 골렘(별빛 낙하·돌진·탄막) → **서리 여왕**(회전 빙결 광선·부채꼴 서리탄·눈보라) → **은하룡 아스트라**(나선 탄막·메테오 브레스·유성·돌진). 5종을 다 만난 뒤엔 `· 강화`로 체력·공격력 상승 |
| 무기 | 6종 | **12종** (별화살 · 회전 수호별 · 벼락 지팡이 · 불꽃 파동 · 서리 부채 · 부메랑 책 · **별빛 광선** · **추적 별똥별** · **서리 오라** · **별똥 낙하** · **튕기는 별구슬** · **별 소용돌이**) |
| 패시브 | 8종 | **12종** (+ 별빛 장갑 · 지혜의 서 · 행운 클로버 · 흡혈 송곳니) |
| 진화 | 4종 | **12종** — 모든 무기 ★3 + 지정 패시브 Lv.1 이상 → 전용 진화(유성우 폭풍·태양 고리·천둥 폭풍·폭풍 회오리·빙하 왕관·혜성 회오리·성운 창·별의 세례·별빛 성역·초신성 폭격·블랙홀 구슬·은하 소용돌이) |
| 웨이브 | 시간 비례 스폰 + 6개 단순 무리 | **10분 아크 웨이브 디렉터**(도입 → 포위·돌진 → 원거리/엘리트 → 고밀도 러시 → 은하 결전) + **특수 이벤트 6종**(포위 링 · 돌진 예고선 무리 · 폭풍 러시 · 엘리트 출현 · 황금 슬라임 · 팩) |
| 드랍템 | 회복·자석·코인·짧은 폭탄 4종 | **9종** — 회복 음식(소 사과/중 닭다리) · 별빛 폭탄(화면 정리) · 빙결 시계(4.5초 정지) · 가속 부츠(8초 질주) · 코인 주머니 · **행운의 보물상자**(×1/×3/×5 룰렛) · 전체 흡수 자석 · 코인 |
| 전체 흡수 자석 | 상자 파괴 시 20% 확률 | **95초 쿨타임 + 필드 동시 1개** · 처치 0.55%/상자 3%의 희귀 드랍(10분에 3~6회), 말굽 자석으로 리디자인 |
| 연출 | 기본 타격 | **히트스톱 · 피격 플래시 · 데미지 색 구분(일반/치명/진화/화상) · 보스 경고 적색 비네트 + 배너 · 보물상자 룰렛 · 자석 전량 흡수 링/궤적 · 가속 잔상** |
| 배경 시간대 | 4단계 | **5단계** (황혼 들판 → 안개 숲 → 별빛 폭풍 → 유성 지대 → 은하 결전) |

### 10분 실측(디버그 고속 시뮬레이션, 무한 모드 · 12,000스텝)
- 등장 몬스터 **13종 전부**, 등장 보스 **5종 × 2회 = 10전**, 드랍템 **9종 전부**
- 자석 드랍 **5회** (103.6s · 218.2s · 340.7s · 461.6s · 581.7s → 간격 114~122초)
- 진화 3종 자동 발동(무작위 빌드) · 12종 전부는 진화 강제 테스트로 동작 확인
- 시뮬레이션 600초 계산 1.3~2.2초, 실브라우저 60fps 유지 (390×844 / 1280×800)

## 게임 내용 (v2.0)

| 구분 | 내용 |
|---|---|
| 직업 3종 | 별궁수(`별화살`·고속 이동) · 불꽃마법사(`불꽃 파동`·광역/넉백) · 방패기사(`회전 수호별`·높은 체력/방어) |
| 액티브 무기 12종 (Lv.1~5) | 별화살 · 회전 수호별 · 벼락 지팡이 · 불꽃 파동 · 서리 부채 · 부메랑 책 · 별빛 광선 · 추적 별똥별 · 서리 오라 · 별똥 낙하 · 튕기는 별구슬 · 별 소용돌이 (동시 보유 최대 6) |
| 패시브 12종 (Lv.1~5) | 바람 장화 · 번개 손놀림 · 생명 열매 · 자석 목걸이 · 매의 눈 · 강철 방패 · 빛의 샘 · 확대 렌즈 · 별빛 장갑 · 지혜의 서 · 행운 클로버 · 흡혈 송곳니 (동시 보유 최대 6) |
| 진화 12종 | 무기 ★3 + 지정 패시브 Lv.1 이상일 때 레벨업/보물상자 카드에 `✨ 진화` 등장. 파워업 카드·일시정지 화면에 `무기★3 + 패시브 → 진화` 아이콘 배지를 표시 |
| 몬스터 13종 | 위 표 참조. 시간(arc)에 따라 상위 종이 합류하고 체력·공격력이 오르며, 3분 이후 금테 엘리트(보물상자 12% 또는 희귀 드랍 확정)가 섞여 나와요 |
| 보스 5종 | 1분 단위 순환(1분 모드 1마리 · 3분 모드 3마리 · 5분 모드 5마리 · 무한 모드 58초 간격). 등장 3.2초 전 경고 배너 + 붉은 경계, 격파 시 황금 보물상자(진화/다중 보상) + 대량 XP |
| 웨이브 디렉터 | 황혼 들판(도입) → 안개 숲(포위·돌진) → 별빛 폭풍(원거리·엘리트) → 유성 지대(고밀도 러시) → 은하 결전(대군) + 이벤트(포위 링 · 돌진 무리 · 폭풍 러시 · 엘리트 · 황금 슬라임). 유한 모드는 스테이지 시간에 맞춰 0~600 아크로 압축 |
| 드랍 9종 | 회복 음식(소 +15% / 중 +32%) · 별빛 폭탄(화면 일반 몹 일괄 정리, 엘리트 240·보스 150 피해) · 빙결 시계(4.5초 정지) · 가속 부츠(8초 이속 +45%·공속 +32%) · 코인 주머니 · 행운의 보물상자(룰렛 ×1/×3/×5, ×5는 파워업 1장 더!) · 전체 흡수 자석(95초 쿨타임, 필드 1개, 흡수 시 1.6초 전량 흡입) · 코인 · (상자: 코인) |
| 무한 맵 | 512px 청크 심리스 무한 스크롤, 4생태(이끼 들판·고대 돌유적·등불 공터·꽃 고리) + 굽이 오솔길, 랜드마크(돌기둥·등불·꽃 고리·회복 샘), 부술 수 있는 나무 상자/등불 |
| 문제 80문항 | 수학·영어·과학·사회 × 3~6학년 × 각 5문항 내장 (`QUESTION_BANK`) + 중앙 문항 은행(arcade-bank-v1) 연동 |
| 문제 흐름 | 레벨업 → 슬로우→프리즈 문제 모달 → 정답 시 파워업 3장 → Level Up 이펙트 + 무적 1.5초 / 오답 시 1줄 해설 + 「한 번 더 도전(근성)」 → 2연속 오답 시 기본 회복(22%) + 작은 선물 |
| 생존 시간 | 1분 / 3분 / 5분 / 무한 (스테이지 클리어 → `다음 스테이지`로 보스 순환 계속, 적 체력 +16%·스폰 +12%·보상 +25%) |
| 조작 | 모바일: 화면 어디든 터치 드래그 가상 조이스틱 / 데스크톱: WASD·방향키, Esc·P 일시정지. 공격은 자동 |
| 화면 가장자리 화살표 | 보스 · 황금 보물상자 · (체력 78% 미만 시) 회복 샘 방향 + 거리(m) |

## Y-SYSTEM 아바타 연동 규격

아바타는 **투명 배경 전신 픽셀 PNG(dataURL)** — 본체 `roomModule.contentWindow.fullAvatar(64)` / `YSYS_V63.towerFullAvatar()`가 돌려주는 64×64 dataURL과 같은 규격입니다.

우선순위대로 자동 감지:
1. `window.YSYS_SURVIVOR_HOST = { avatar: dataURL | {dataURL, img}, renderFullAvatar(size) → dataURL, avatarResolver(size), name }`
2. 같은 출처 부모(Y-SYSTEM 본체 안 iframe으로 열린 경우): `parent.YSYS_SURVIVOR_HOST` → `parent.YSYS_V63.towerFullAvatar()` → `parent.fullAvatar(64)` → `parent.YHome.getAvatar()`
3. `postMessage`: 부모가 `{ type: 'ysys:survivor:avatar', dataURL | img | avatar, name }` 전송 (게임은 로드·400ms 간격 15회 `ysys:survivor:ready` / `ysys:survivor:avatar-request`를 부모로 보냄)
4. `localStorage`: `ysys.survivor.avatar`(게임이 저장), `ysys.avatar.full`, `ysysV63.avatar`, 키 이름에 `avatar`가 들어간 dataURL 값

타이틀의 「내 아바타 불러오기」(이미지 파일 선택·드래그) · 「본체 아바타 찾기」 · 「아바타 사용 중/안 함」 토글로 수동 제어도 가능. 게임 안에서는 황금 원형 오라 + 흰 테두리 실루엣과 함께 **항상 몬스터 위 레이어**에 그려집니다.

## 어댑터 경계 (문항·결과)

```js
window.YSYS_SURVIVOR_ADAPTERS.setQuestionProvider(ctx => ({ id, subject, grade, q, choices: [..], a: 0, ex: '한 줄 해설' }));
window.YSYS_SURVIVOR_ADAPTERS.setFinishHandler(summary => { ... });
window.addEventListener('ysys:survivor:finish', e => e.detail);
```

`onFinish(summary)` 요약은 `version: '2.0.0'`, `gameId: 'survivor'`, `victory`, `subject`, `grade`, `classId`, `stage`, `stageClears`, `durationKey`, `timeSec`, `kills`, `level`, `bossesDefeated`, `bonusCoins`, `evolutions[]`, `quiz{...}`, `weapons[]`, `passives[]`, `ts`를 담아 `localStorage['ysys.survivor.lastFinish']`와 부모 `postMessage({type:'ysys:arcade:finish'})`, `/api/arcade/sync`(ARCADE_SYNC.finish)로 전달합니다.

## 디버그 API (검증·데모용)

`window.YSYS_SURVIVOR_DEBUG`
- 상태/조작: `state()`, `start(subject, grade, cls)`, `setDuration(k)`, `clearStage()`, `nextStage()`, `endRun(v)`, `title()`, `root()`, `playerPos()`
- 전투: `addXp(n)`, `grant(id, lv)`, `setTime(t)`, `spawnBoss(id)`, `forceNextBoss()`, `placeBoss(dx, dy)`, `hurtBoss(dmg)`, `killBoss()`, `killAll()`, `spawnNear([kinds])`, `spawnKind(kind, x, y, elite)`, `drop(kind, dx, dy)`, `collectAll()`
- 문제/파워업: `currentQuiz()`, `answer(i)`, `answerText(t)`, `choices()`, `pick(i)`, `rouletteDone()`
- 진화/목록: `catalog()`, `prepEvolve(id)`, `evolveNow(id)`, `telemetry()`, `resetLog()`
- 고속 검증: `sim(seconds, { invincible=true, auto=true, dt=0.05 })` — 실제 `update()` 루프를 그대로 돌리며 레벨업/보물상자/진화를 자동 선택, `seen`(몬스터·보스·드랍·진화)·`magnetLog`·`bossLog` 집계
- 아바타: `avatar()`, `setAvatar(dataURL, name)`

## 에셋 · 라이선스

- **신규/개편 아트 전부 이 파일 안에서 절차적으로 그립니다(외부 에셋 다운로드·핫링크 없음).** 몬스터 13종·보스 5종 스프라이트는 16×16~36×32 논리픽셀을 캔버스에 3~4배로 구워 사용하고, 드랍템 9종은 48px 벡터 아이콘을 2배 캔버스에 굽는 방식입니다.
- 타이틀 키아트 `assets/title_keyart.webp`, 폰트(`../../assets/fonts/*`), 공용 사운드·아바타·문항 은행 모듈(`../_shared/*`)은 기존 저장소 자산을 그대로 사용합니다.
- 사운드: 공용 `ysys_shared/sfx/arcade_sound.js`(CC0/자체 제작 매니페스트) 우선, 미로드 시 WebAudio 합성 폴백.

## 회귀 유지 항목 (v1.0 이후 고정)

- 공통 진입 게이트(`ysys_arcade_entry.js`) · QR `time=`(1/3/5/inf) · `← Y 시스템` / `← 아케이드` 복귀 버튼(쿼리 유지) · 스테이지 클리어 → `▶ 다음 스테이지` · 비선형 XP 곡선(`xpNeedFor`) · `pupil=1` 학생 모드 · `/api/arcade/sync` · 콘솔/페이지 에러 0 · 가로 넘침 0 · **화면·제목·코드 주석 밖 UI 텍스트에 `뱀서` 문구 미노출**
