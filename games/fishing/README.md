# 🎣 보물 낚시왕 v1.0 · Y 아케이드 3호

`games/fishing/index.html` 단일 파일 게임(이미지·폰트만 `assets/`·`../../assets/fonts/` 참조).

- **혼자 모드**: 4개 낚시터(봄 개울 → 산호 바다 → 밤빛 심해 → 별빛 연못) · 도감 48종(일반 5 · 희귀 4 · 영웅 2 · 전설 1 × 4곳) · 낚싯대 강화 3종(속도 · 희귀 확률 · 대어 크기). 도감 8/20/32종을 모으면 다음 낚시터가 자연 해금된다.
- **우리 반 대결**: AI 반 친구 6명(하린·지호·서아·도윤·채원·준서)과 실시간 순위표 + 이벤트 피드. 보물상자 3선택 → 10종 결과(점수 뺏기 · 교체 · 전설 월척 · 수호 방패 · ×2 · ×3 · 꽝 · 폭풍 그물 · 보너스 열쇠 · 보물 지도) 완전 랜덤.
- **교사 안심 스위치**(대결 시작 전): 제한 시간 1·2·3·5·7·10분 칩 + 직접 입력(1~30분), 피버 타임(끄기·15·30·60초, 경기 절반 이하로 자동 클램프), 피버 배수(×1.5·×2·×3), 과목·학년, 점수 뺏기·교체 ON/OFF, 최대 뺏기 비율(15/25/35%), 수호 방패 기본 지급. 최근 설정은 `localStorage`에 기억.
- **내장 문항**: 수학·영어·과학·사회 × 3~6학년 96문항.

## 저장 키 (localStorage)
| 키 | 내용 |
|---|---|
| `ysys.fishing.v1.state` | 코인 · 도감(개수·최대 cm) · 낚싯대 Lv · 최고 대결 기록 · 소리 설정 |
| `ysys.fishing.v1.settings` | 교사 설정(시간·피버·과목/학년·뺏기·방패) |
| `ysys.fishing.v1.partySnapshot` | 진행 중 대결 스냅샷(새로고침 시 「이어서 하기」) |
| `ysys.fishing.lastFinish` | 마지막 대결 요약(아케이드 허브 기록용) |

## 어댑터 경계 — `window.YSYS_FISHING_ADAPTERS`
```js
getQuestion(ctx, recent) → { q, c:[4], a, e, s, g }   // ctx: {subject, grade, mode} — v3.3 문항 풀(49,108)로 즉시 교체 가능
onFinish(summary)        → 결과 저장 · 부모 아케이드에 postMessage('ysys:arcade:finish')
partyTransport           → 실시간 멀티(Supabase Realtime) 연결 자리 (지금은 null = 로컬 AI 6명)
getState() / getSettings()
```
문항은 내부에서 항상 `window.YSYS_FISHING_ADAPTERS.getQuestion(...)`을 거쳐 가져오므로, 나중에 이 함수만 바꿔 끼우면 된다.

## 파일
- `index.html` — 게임 본체(빌드 산출물)
- `assets/keyart.webp` · `assets/arcade_thumbnail_16x9.webp` — 타이틀 키아트 · 허브 썸네일(1200×675)
- `assets/bg_spring.webp` · `bg_coral.webp` · `bg_deep.webp` · `bg_pond.webp` — 낚시터 배경(960×540)
