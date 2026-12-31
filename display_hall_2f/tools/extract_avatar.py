#!/usr/bin/env python3
"""1층 라이브 캡처(_ref_1f_live_390.png)에서 내 아바타 픽셀 스프라이트를 추출한다.

1층 아바타룸 라이브 캡처는 방 캔버스(240 논리 px 폭)를 화면 배율로 그린 것이라
아바타도 같은 논리 픽셀 격자 위에 있다. 방 안쪽 경계(96..686px = 240 논리 px)와
천장 띠(-69..-60)로 격자를 복원해 20×31 논리 픽셀 스프라이트로 다시 뽑는다.

출력: assets/room/av_me_live.png  (RGBA · 논리 픽셀 1:1)
"""
import os
from collections import Counter
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'shots', '_ref_1f_live_390.png')
OUT = os.path.join(ROOT, 'assets', 'room', 'av_me_live.png')

# 방 안쪽 좌우 경계(스크린 px) — 천장 띠(#503038)가 시작/끝나는 열
X0, X1 = 96.0, 686.0
S = (X1 - X0) / 240.0            # 화면 px / 논리 px  (≈2.458)
CEIL_TOP = 208.0                  # 논리 -69 에 해당하는 스크린 y
FLOOR = CEIL_TOP + 69 * S         # 논리 0(바닥 시작)


def is_bg(col):
    r, g, b = col[:3]
    return ((abs(r - 230) < 14 and abs(g - 217) < 14 and abs(b - 190) < 16) or   # 러그 크림
            (abs(r - 205) < 14 and abs(g - 190) < 14 and abs(b - 160) < 16))     # 러그 그림자 띠


def is_shadow(col):
    r, g, b = col[:3]
    return ((abs(r - 173) < 10 and abs(g - 151) < 10 and abs(b - 130) < 10) or
            (abs(r - 192) < 10 and abs(g - 172) < 10 and abs(b - 153) < 10) or
            (abs(r - 184) < 10 and abs(g - 165) < 10 and abs(b - 141) < 10))


def cell_box(cx, cy):
    xa = X0 + cx * S; xb = X0 + (cx + 1) * S
    ya = FLOOR + cy * S; yb = FLOOR + (cy + 1) * S
    return int(round(xa)), int(round(ya)), int(round(xb)), int(round(yb))


def main():
    im = Image.open(SRC).convert('RGB')
    W, H = im.size

    def cell(cx, cy):
        xa, ya, xb, yb = cell_box(cx, cy)
        c = Counter()
        for yy in range(ya, max(yb, ya + 1)):
            for xx in range(xa, max(xb, xa + 1)):
                if 0 <= xx < W and 0 <= yy < H:
                    c[im.getpixel((xx, yy))] += 1
        return c

    # 아바타가 차지한 논리 격자 창 (라이브 캡처 실측: x 110..129 · y 67..95)
    X0C, X1C, Y0C, Y1C = 110, 129, 67, 95
    w, h = X1C - X0C + 1, Y1C - Y0C + 1
    spr = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for cy in range(Y0C, Y1C + 1):
        for cx in range(X0C, X1C + 1):
            c = cell(cx, cy)
            tot = sum(c.values())
            nb = {col: n for col, n in c.items() if not is_bg(col) and not is_shadow(col)}
            if tot and sum(nb.values()) / tot > 0.45:
                col = max(nb.items(), key=lambda kv: kv[1])[0]
                spr.putpixel((cx - X0C, cy - Y0C), col + (255,))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    spr.save(OUT)
    print('avatar sprite', spr.size, '→', os.path.relpath(OUT, ROOT))
    spr.resize((w * 10, h * 10), Image.NEAREST).save(os.path.join(ROOT, 'shots', '_av_sprite_preview_x10.png'))


if __name__ == '__main__':
    main()
