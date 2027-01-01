# Y 아케이드 (`/games/`) v0.1

Y-SYSTEM 게임 모음 허브. https://soulizer7876.github.io/ysystem-v6-preview/games/

- `index.html` — 허브 첫 페이지(단일 파일 · Pretendard + 남색/금색/크림 톤)
- `survivor/` — 1호 게임 **별빛 서바이벌(뱀서 학습 서바이벌)** → `./survivor/`
- 빈 카드 2개: 다음 게임이 들어올 `준비 중` 슬롯 (모듈형 카드 그리드)

## 카드 추가 방법
- 지금은 `games/index.html`의 `#gameGrid`에 카드(`article.gcard`)를 복사해 넣고 `GAMES` 배열에 `{ id, title, href }`를 추가
- 런타임 등록 슬롯: `window.YSYS_ARCADE_ADAPTERS.registerGame({ id, title, href })`

## QR · 연동 링크
`/games/?pupil=1&student=학번&name=이름&grade=5&class=5-2`
- 상단 프로필 뱃지에 이름·학년·반(+아바타 이미지) 표시, 세션에 유지
- 카드 링크에 쿼리를 그대로 붙여 게임으로 전달, 게임의 「← Y 아케이드로」도 쿼리 유지
- 아바타: `YSYS_ARCADE_HOST.avatar`, postMessage(`*avatar*`), `localStorage['ysys.survivor.avatar']` 등에서 읽음

## 어댑터 자리 (`window.YSYS_ARCADE_ADAPTERS`)
```js
getProfile()                 // { pupil, student, name, grade, classId, linked }
getLaunchConfig(gameId)      // { gameId, subject, grade, classId, pupil, student, name }
onGameFinish(gameId, summary) // 기록 저장(로컬) + 토스트 · 본 DB/교사실 연결 슬롯
registerGame({id,title,href}) // 게임 카드 등록 슬롯
setProfile(p) / setAvatar(dataURL)
```
- 게임 → 허브 결과 전달: `postMessage({type:'ysys:arcade:finish', gameId, summary})` 또는 `localStorage['ysys.survivor.lastFinish']`(별빛 서바이벌이 종료 시 기록)
- 지금은 최고 기록을 `localStorage['ysys.arcade.record.survivor']`에 저장하고 1호 카드에 표시. 나중에 본 DB `arcade_results`·교사실과 연결하면 그대로 쓸 수 있음

## 학습 기록 sync — `_shared/ysys_arcade_sync.js` v2.0.0
계약 정본: `soulizer7876/ysystem` `docs/3room_phase2_contract.md` §3 (0077).
- 판이 끝나면 5개 게임 각각이 **이벤트 1건**을 만들어 `POST https://ysystem-eight.vercel.app/api/arcade/sync` 로 **딱 1회** 보낸다.
  봉투 `{ schema:'ysys.arcade.sync.batch.v1', device_token, events:[…1~100건] }` · 이벤트 `{ client_event_id, module:'arcade', game, subject?, unit_id?, correct_cnt, total_cnt, duration_sec, occurred_at, payload? }`
- **`device_token`(학생 기기 토큰)은 학생 로그인(0077)이 `localStorage['ysys.student.device_token.v1']` 에 저장**한다. 별칭 키(`ysys.student.device_token` 등)도 읽는다.
- 토큰이 없는 손님/데모 상태에서는 **네트워크를 부르지 않고** `localStorage['ysys.sync.queue.v1']` 대기큐에만 쌓는다(콘솔 400/401 오류 0).
- 토큰이 생기면 다음 판 시작·`online` 복귀·허브 로드(`flush()`) 때 배치로 재전송한다(같은 `client_event_id` → 서버 멱등 `duplicate`).
- 401/403(기기 토큰 문제)·400(봉투 문제)은 같은 토큰으로 재시도하지 않고 조용히 멈춘다(토큰이 바뀌면 자동 해제). 503·네트워크 오류만 백오프 재시도.
- endpoint override: `YSYSArcadeSync.configure({ endpoint })` → `window.YSYS_ARCADE_SYNC_ENDPOINT` → `localStorage['ysys.arcade.sync.endpoint']` → `?sync_endpoint=` → 기본값. `?sync=off`·`localStorage['ysys.arcade.sync.enabled']='0'`·`configure({ endpoint: null })` 이면 전송하지 않는다.
- 허브(`index.html`)는 판 종료 이벤트를 중복 적재하지 않는다 — 각 게임 페이지가 직접 보낸다.
