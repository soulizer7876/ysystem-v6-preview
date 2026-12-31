# display_hall_2f — 2층 진열실 (v2.0.0) · 본체 통합본

베타(`@songyeongyun7`)가 만든 **2층 진열실 v2.0.0**(실제 2층 픽셀 방 + 벽면 유리 진열장 4곳)을 `ysystem-v6-preview` 본체에 넣은 폴더입니다.

## 파일

| 파일 | 역할 |
|---|---|
| `display_hall_2f.js` / `.css` | 모듈 본체 (`.dh2f-` 네임스페이스 격리 · `window.DISPLAY_HALL_2F`) |
| `room2f_layout_adapter.js` | 0073 트로피 계약 정규화 · 0074 `student_room_2f_layout` 저장 어댑터(미리보기는 localStorage 폴백) |
| `sample_data.js` | 운영 Supabase 미연동 미리보기용 4구역 샘플(0073 `arcade_trophy_case` 응답 그대로) |
| `assets/` | 방 배경·트로피 50장·구역 아이콘·기념품·황금 나무·도장 등 71개 |
| `tools/` | 베타 원본 생성기(`build_room_art.py` · `build_trophies.py` · `extract_avatar.py`) — 재현용 |

## 본체 연결 (`index.html` · `assets/embedded/room.html`)

- `index.html` 맨 끝 `<script id="ysysV611Dh2f">` — 2층을 **처음 열 때만** CSS·JS·샘플을 지연 로드하고 `#dh2fHost`(position:fixed; z-index:20001)에 마운트한다. 첫 화면 전송량 0 추가.
- 1층 아바타룸(`assets/embedded/room.html`)의 금색 **`2층 진열실 ›`** 버튼 → `parent.postMessage({type:'ysys:dh2f-open'})` → `window.YSYS_DH2F.open()`.
- 2층의 **`‹ 1층`**·**`‹ 1층 계단`** → `onBack` → `hide()` → 1층 아바타룸으로 복귀.
- 아바타룸을 떠나면(홈 등) 2층도 함께 닫힌다 (`bootRoom` 의 `if(!visible) root.YSYS_DH2F.hide()`).
- 0069 1층 6칸(`shelf·chest·desk·pot·plant·stool`)·`angae/**`·`tower_v251_v63.html`·`teacher.html` 무수정.

## 데이터 계약

- **트로피**: `arcade_trophy_case` 응답 그대로 — `slots[5]` = 트로피 객체 자체(또는 null, `survivor→slime→fishing→crypto→siege`), `counts.by_game` 5게임 키 고정.
- **2층 자유 가구**: 0074 정본 **`student_room_2f_layout`** (정규화 `x/y 0~1` · 최대 24개 · 8KB · `get_room_2f_layout` / `save_room_2f_layout`).
  미리보기에서는 `localStorage['ysys.room2f.layout.v1:<studentId>']` 폴백만 쓰고 서버·실제 저장은 건드리지 않는다. 옛 이름(`floor2_items` · `student_display_floor2_deco` · 20×8 정수 칸)은 읽을 때 흡수.

## v2.0.0 대비 시각 보정 (Y님 검토 메모)

1. **등급 배지 대비** — `희귀·고급·전설` 등의 `.dh2f-rarity` 칩: 어두운 유리 진열칸(`.dh2f-slot__rare`·`.dh2f-stage__badge`) 위를 채운 바탕 + 흰 글자로 바꿔 대비 6.1~6.5:1(AA 4.5:1 이상), 밝은 종이 위 칩도 글자를 더 진하게(6.5:1 이상).
2. **`우리` 진열장 도장 아이콘** — 11×11 `ic_stamp.png` 를 정수 배율(모바일 4×=44px · ≤359px 3×=33px · PC 5×=55px)로 그리고 칸 가운데 정렬(`.dh2f-fig--stamp`). 모달 칸도 55px(5×).
3. **통합 보정** — `<button>` UA 기본 `align-items:flex-start` 때문에 유리 진열칸 격자가 진열장 폭의 절반으로 줄던 문제를 `.dh2f-cab{align-items:stretch}` 로 고쳐 칸이 진열장을 꽉 채우게 했다.
