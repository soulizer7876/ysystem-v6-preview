# 별빛 서바이벌 (뱀서 학습 서바이벌) v1.0

Y-SYSTEM 학생 아바타가 직접 뛰며 자동 사냥하는 **뱀파이어 서바이버즈 스타일 학습 서바이벌** 독립 HTML 게임.

- 라이브: https://soulizer7876.github.io/ysystem-v6-preview/games/survivor/
- 허브: https://soulizer7876.github.io/ysystem-v6-preview/games/
- 파일: `index.html` (단일 파일 · 외부 의존 없음) + `assets/title_keyart.webp` (타이틀 키아트)
- 폰트: `../../assets/fonts/PretendardVariable.woff2`, `SUITE-Variable.woff2` 상대 경로 로드(실패 시 시스템 폰트 fallback)
- 기존 본체 파일(`index.html`, `teacher.html`, `tower_v251_v63.html`, `assets/*`)은 전혀 수정하지 않음

## 게임 내용 (v1.0)

| 구분 | 내용 |
|---|---|
| 직업 3종 | 별궁수(`별화살`·고속 이동) · 불꽃마법사(`불꽃 파동`·광역/넉백) · 방패기사(`회전 수호별`·높은 체력/방어) |
| 액티브 무기 6종 | 별화살 · 회전 수호별 · 벼락 지팡이 · 불꽃 파동 · 서리 부채 · 부메랑 책 (Lv.1~5) |
| 패시브 8종 | 바람 장화 · 번개 손놀림 · 생명 열매 · 자석 목걸이 · 매의 눈 · 강철 방패 · 빛의 샘 · 확대 렌즈 (Lv.1~5) |
| 진화 4종 | 별화살 Lv3 + 번개 손놀림 → **유성우 폭풍** / 회전 수호별 Lv3 + 생명 열매 → **태양 고리** / 벼락 지팡이 Lv3 + 확대 렌즈 → **천둥 폭풍** / 서리 부채 또는 불꽃 파동 Lv3 + 바람 장화 → **폭풍 회오리** |
| 몬스터 4종 | 풀 슬라임(연두 젤리·통통) · 보라 박쥐(넓은 날개·지그재그) · 고서 요괴(크림/붉은 책·원거리 예고탄) · 바위 골렘(갈색 중장갑·느림/튼튼) |
| 보스 3종 | 1분 **왕슬라임**(점프 돌진 예고 원·소환) · 2분 **책의 수호자**(원형 마법탄·조준탄·소환·순간이동) · 3분 **별빛 골렘**(별빛 낙하·돌진·탄막·소환·격노). 격파 시 황금 보물상자 → 진화/대량 보상 |
| 무한 맵 | 512px 청크 심리스 무한 스크롤, 4생태(이끼 들판·고대 돌유적·등불 공터·꽃 고리) + 굽이 오솔길, 랜드마크(돌기둥·등불·꽃 고리·회복 샘), 부술 수 있는 나무 상자/등불(회복 열매·전체 XP 자석·보너스 코인·짧은 폭탄) |
| 시간대 변화 | 황혼 들판(0~) → 밤숲(60~) → 별빛 폭풍(120~) → 보스 결전(179~) |
| 문제 80문항 | 수학·영어·과학·사회 × 3~6학년 × 각 5문항 내장 (`QUESTION_BANK`) |
| 문제 흐름 | 레벨업 → 슬로우→프리즈 문제 모달 → 정답 시 파워업 3장 → Level Up 이펙트 + 무적 1.5초 / 오답 시 1줄 해설 + 「한 번 더 도전(근성)」 → 다시 맞히면 정상 파워업 · 2연속 오답 시 기본 회복(22%) + 작은 선물로 복귀 |
| 조작 | 모바일: 화면 어디든 터치 드래그 가상 조이스틱 / 데스크톱: WASD·방향키, Esc·P 일시정지. 공격은 자동 |
| 화면 가장자리 화살표 | 보스 · 황금 보물상자 · (체력 78% 미만 시) 회복 샘 방향 + 거리(m) |

## Y-SYSTEM 아바타 연동 규격

아바타는 **투명 배경 전신 픽셀 PNG(dataURL)** — 본체 `roomModule.contentWindow.fullAvatar(64)` / `YSYS_V63.towerFullAvatar()`가 돌려주는 64×64 dataURL과 같은 규격입니다.

우선순위대로 자동 감지:
1. `window.YSYS_SURVIVOR_HOST = { avatar: dataURL | {dataURL, img}, renderFullAvatar(size) → dataURL, avatarResolver(size), name }`
2. 같은 출처 부모(Y-SYSTEM 본체 안 iframe으로 열린 경우): `parent.YSYS_SURVIVOR_HOST` → `parent.YSYS_V63.towerFullAvatar()` → `parent.fullAvatar(64)` → `parent.YHome.getAvatar()`
3. `postMessage`: 부모가 `{ type: 'ysys:survivor:avatar', dataURL | img | avatar, name }` 전송 (게임은 로드·400ms 간격 15회 `ysys:survivor:ready` / `ysys:survivor:avatar-request`를 부모로 보냄)
4. `localStorage`: `ysys.survivor.avatar`(게임이 저장), `ysys.avatar.full`, `ysysV63.avatar`, 키 이름에 `avatar`가 들어간 dataURL 값

타이틀의 「내 아바타 불러오기」(이미지 파일 선택·드래그) · 「Y-SYSTEM 아바타 찾기」 · 「내 아바타 사용」 토글로 수동 제어도 가능. 감지되면 `localStorage['ysys.survivor.avatar']`에 캐시됩니다.
게임 안에서는 황금 원형 오라 + 흰 테두리 실루엣과 함께 **항상 몬스터 위 레이어**에 그려져 무리 속에서도 즉시 식별됩니다.

## 어댑터 경계 (v3.2 정본 JSON · 본체 재화 연결용)

```js
// 문항 공급자 교체 (동기 또는 Promise 반환 가능)
window.YSYS_SURVIVOR_ADAPTERS.setQuestionProvider(ctx => ({
  id, subject, grade, q, choices: [..], a: 0, ex: '한 줄 해설'
}));
// ctx = { subject, grade, level, time, usedIds, gameId:'survivor' }
// 또는 window.YSYS_SURVIVOR_ADAPTERS.getQuestion = ctx => ... 로 직접 대체
// 내장 풀: window.YSYS_SURVIVOR_ADAPTERS.bank (80문항)

// 결과 훅 (요약 → 본체 XP/코인/별 적립 연결 슬롯)
window.YSYS_SURVIVOR_ADAPTERS.setFinishHandler(summary => { ... });
// 또는 window.addEventListener('ysys:survivor:finish', e => e.detail)
```

`onFinish(summary)` 요약 형식:
```json
{
  "version": "1.0.0", "gameId": "survivor", "victory": true,
  "subject": "수학", "grade": 5, "classId": "archer", "className": "별궁수",
  "timeSec": 183, "kills": 41, "level": 7, "bossesDefeated": 3, "bonusCoins": 0,
  "evolutions": ["유성우 폭풍"],
  "quiz": { "asked": 6, "firstTryCorrect": 4, "firstTryRate": 67, "gritRetries": 2, "gritSuccess": 1, "wrongTwice": 1 },
  "weapons": [{ "id": "starArrow", "lv": 5, "evolved": true }],
  "passives": [{ "id": "atkSpeed", "lv": 2 }],
  "ts": 1798580000000
}
```
결과는 `localStorage['ysys.survivor.lastFinish']`에도 저장되며, 같은 출처 부모(Y 아케이드 허브)로
`postMessage({ type:'ysys:arcade:finish', gameId:'survivor', summary })`를 보냅니다.

## 디버그 API (검증·데모용)

`window.YSYS_SURVIVOR_DEBUG` — `state()`, `start(subject, grade, cls)`, `addXp(n)`, `grant(id, lv)`, `setTime(t)`, `spawnBoss(id)`, `hurtBoss(dmg)`, `killBoss()`, `spawnNear([kinds])`, `currentQuiz()`, `answer(i)`, `choices()`, `pick(i)`, `avatar()`, `setAvatar(dataURL, name)`, `title()`.

## 후속(v1.1+) 후보

- 본체 `index.html`「배움 허브」에 Y 아케이드 진입 카드 + `YSYS_SURVIVOR_HOST` 아바타 주입(`towerFullAvatar()`), `onFinish` → 통합 별/코인 적립
- `v3.2` 정본 문항 JSON을 `setQuestionProvider`로 연결(단원·난이도 필터)
- 꼬마 선생님·무한의 탑처럼 교사실 02 콘텐츠 제어에서 과목·학년·난이도 배포
