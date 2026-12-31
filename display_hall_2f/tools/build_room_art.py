#!/usr/bin/env python3
"""2층 진열실 v2 — 2층 픽셀 방 배경(모바일·PC) 생성기.

1층 아바타룸(라이브)의 캔버스 그리기 규칙·팔레트를 그대로 옮겨 그린다.
  · 벽지  #c3d799 + 꽃무늬 #869d69 / #fffade   (1층 walls[0] '새싹 정원')
  · 걸레받이·바닥  #cc8d50 / #8c4c35 / #ebae63 / #703c2e
  · 천장 목재  #a35b34 / #ebae63 / #503038
  · 창  #fff3c5 테두리 · #a05e40 외곽 · 하늘 #8ee0f2~ · 전구줄 #663b28 / #d5852d / #fffdb3
  · 방 프레임  #3b2118 / #a35b34 / #ebae63

논리 픽셀 해상도로 그린 뒤 ×4 NEAREST 로 키워 PNG 로 저장한다(브라우저에서는
image-rendering: pixelated 로 다시 줄여 그리므로 1층과 같은 픽셀 밀도가 된다).

출력:
  assets/room/room_m_hall2f.png   240×452 논리 → 960×1808
  assets/room/room_pc_hall2f.png  320×228 논리 → 1280×912
"""
import math
import os
import random
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'assets', 'room')
SCALE = 4

# ── 1층 실측 팔레트 ─────────────────────────────────────────────
WALL_BG = (0xc3, 0xd7, 0x99)
WALL_FL = (0x86, 0x9d, 0x69)
WALL_HI = (0xff, 0xfa, 0xde)
WOOD = (0xa3, 0x5b, 0x34)
WOOD_HI = (0xeb, 0xae, 0x63)
WOOD_MID = (0xcc, 0x8d, 0x50)
WOOD_LO = (0x8c, 0x4c, 0x35)
WOOD_DK = (0x70, 0x3c, 0x2e)
FRAME_DK = (0x3b, 0x21, 0x18)
BEAM_DK = (0x50, 0x30, 0x38)
WIN_OUT = (0xa0, 0x5e, 0x40)
WIN_IN = (0xff, 0xf3, 0xc5)
WIN_CURT = (0xff, 0xf2, 0xd0)
WIN_CURT_S = (0xe9, 0xbc, 0x88)


class Art:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()

    # ── 기본 ──
    def rect(self, x, y, w, h, c, a=255):
        if w <= 0 or h <= 0:
            return
        col = (c[0], c[1], c[2], a)
        if a == 255:
            for yy in range(max(0, y), min(self.h, y + h)):
                for xx in range(max(0, x), min(self.w, x + w)):
                    self.px[xx, yy] = col
        else:
            for yy in range(max(0, y), min(self.h, y + h)):
                for xx in range(max(0, x), min(self.w, x + w)):
                    base = self.px[xx, yy]
                    ba = base[3] / 255.0
                    na = a / 255.0
                    oa = na + ba * (1 - na)
                    if oa <= 0:
                        continue
                    r = (c[0] * na + base[0] * ba * (1 - na)) / oa
                    g = (c[1] * na + base[1] * ba * (1 - na)) / oa
                    b = (c[2] * na + base[2] * ba * (1 - na)) / oa
                    self.px[xx, yy] = (int(r), int(g), int(b), int(oa * 255))

    def dot(self, x, y, c, a=255):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = (c[0], c[1], c[2], a)

    def hline(self, x0, x1, y, c, a=255):
        self.rect(min(x0, x1), y, abs(x1 - x0) + 1, 1, c, a)

    def vline(self, x, y0, y1, c, a=255):
        self.rect(x, min(y0, y1), 1, abs(y1 - y0) + 1, c, a)

    def ellipse(self, cx, cy, rx, ry, c, a=255):
        for yy in range(int(cy - ry), int(cy + ry) + 1):
            for xx in range(int(cx - rx), int(cx + rx) + 1):
                dx = (xx - cx) / max(rx, 0.01)
                dy = (yy - cy) / max(ry, 0.01)
                if dx * dx + dy * dy <= 1.0:
                    if 0 <= xx < self.w and 0 <= yy < self.h:
                        if a == 255:
                            self.px[xx, yy] = (c[0], c[1], c[2], 255)
                        else:
                            self.rect(xx, yy, 1, 1, c, a)

    def poly(self, pts, c, a=255):
        """논리 격자 위 알파 폴리곤(사선 빛줄기 등)."""
        ox, oy = self.w * 4, self.h * 4   # 4× 슈퍼샘플 마스크
        m = Image.new('L', (ox, oy), 0)
        d = ImageDraw.Draw(m)
        d.polygon([(x * 4, y * 4) for x, y in pts], fill=255)
        m = m.resize((self.w, self.h), Image.BOX)
        mp = m.load()
        for yy in range(self.h):
            for xx in range(self.w):
                k = mp[xx, yy]
                if k:
                    base = self.px[xx, yy]
                    ba = base[3] / 255.0
                    na = (a / 255.0) * (k / 255.0)
                    oa = na + ba * (1 - na)
                    if oa <= 0:
                        continue
                    r = (c[0] * na + base[0] * ba * (1 - na)) / oa
                    g = (c[1] * na + base[1] * ba * (1 - na)) / oa
                    b = (c[2] * na + base[2] * ba * (1 - na)) / oa
                    self.px[xx, yy] = (int(r), int(g), int(b), int(oa * 255))

    def save(self, path):
        big = self.im.resize((self.w * SCALE, self.h * SCALE), Image.NEAREST)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        big.save(path)
        return big.size


# ── 1층 그리기 규칙 그대로 ──────────────────────────────────────
def wallpaper(art, x, y, w, h):
    art.rect(x, y, w, h, WALL_BG)
    for j in range(0, h, 12):
        for i in range(0, w, 12):
            xx = x + i + (3 if (j % 24) else 9)
            yy = y + j + 4
            if xx + 2 >= x + w or yy + 3 >= y + h:
                continue
            art.vline(xx, yy, yy + 2, WALL_FL)
            art.hline(xx - 1, xx + 1, yy + 1, WALL_HI)
            art.dot(xx, yy + 1, WALL_FL)


def wainscot(art, x, y, w, h):
    art.rect(x, y, w, 2, WOOD_HI)                      # 윗 트림 하이라이트
    art.rect(x, y + 2, w, 2, WOOD_LO)                  # 트림 그림자
    body_y = y + 4
    body_h = h - 4 - 4
    art.rect(x, body_y, w, body_h, WOOD_MID)
    for i in range(x, x + w, 16):
        art.vline(i, body_y, body_y + body_h - 1, WOOD_LO)
        art.vline(i + 1, body_y + 1, body_y + body_h - 2, WOOD_HI)
        art.rect(i + 2, body_y + 1, 13, 1, (0xd9, 0x9d, 0x5c))
    art.rect(x, body_y + body_h, w, 4, WOOD_DK)
    art.rect(x, body_y + body_h, w, 1, WOOD_HI)


def floor(art, x, y, w, h, seed=7, row_h=10):
    rnd = random.Random(seed)
    rows = list(range(y, y + h, row_h))
    for ri, ry in enumerate(rows):
        rh = min(row_h, y + h - ry)
        base = (0xcd, 0x92, 0x56) if ri % 2 == 0 else (0xcb, 0x8f, 0x53)
        art.rect(x, ry, w, rh, base)
        art.rect(x, ry, w, 1, (0xb3, 0x74, 0x42))          # 이음 groove
        art.rect(x, ry + 1, w, 1, (0xdc, 0xa4, 0x64), 190)  # 윗면 하이라이트
        off = (ri * 29) % 58
        for k in range(off, w + 58, 58):
            jx = x + k
            if x + 1 < jx < x + w - 1:
                art.vline(jx, ry + 1, ry + rh - 1, (0xb8, 0x7a, 0x46))
        # 나뭇결 1px 점
        for _ in range(max(2, w // 26)):
            gx = x + rnd.randrange(0, w)
            gy = ry + rnd.randrange(2, max(3, rh))
            art.dot(gx, gy, (0xbd, 0x80, 0x4b) if ri % 2 == 0 else (0xbb, 0x7e, 0x49))
            if rnd.random() < .4:
                art.dot(gx + 1, gy, (0xd9, 0xa1, 0x62))


def string_lights(art, x0, x1, anchors, top_y, sag, bulb_step=22):
    """처마 전구줄 — anchors(절대 x 목록) 사이로 처진 전선 + 전구."""
    wire = (0x66, 0x3b, 0x28)
    bulb, bulb_hi, bulb_glow = (0xd5, 0x85, 0x2d), (0xff, 0xfd, 0xb3), (0xff, 0xf8, 0x6f)
    for a, b in zip(anchors[:-1], anchors[1:]):
        span = b - a
        prev = None
        pts = []
        for i in range(0, span + 1):
            t = i / span
            yy = top_y + int(round(sag * math.sin(math.pi * t)))
            pts.append((a + i, yy))
            if prev is not None and yy != prev[1]:
                art.vline(a + i, min(yy, prev[1]), max(yy, prev[1]), wire)
            else:
                art.dot(a + i, yy, wire)
            prev = (a + i, yy)
        # 전구 (같은 간격)
        k = 0
        for i in range(bulb_step // 2, span, bulb_step):
            bx, by = pts[i]
            art.rect(bx - 1, by + 1, 3, 3, bulb)
            art.dot(bx, by + 2, bulb_hi)
            art.rect(bx - 2, by + 1, 5, 4, bulb_glow, 42)
            art.rect(bx - 1, by + 1, 3, 3, bulb)
            art.dot(bx, by + 1, bulb_hi)
            art.dot(bx, by + 2, bulb_hi)
            k += 1


def leaf_cluster(art, cx, cy, rx, ry, seed=1):
    rnd = random.Random(seed)
    darks = [(0x2f, 0x5c, 0x3a), (0x3a, 0x6b, 0x3c)]
    mids = [(0x3f, 0x7a, 0x45), (0x4c, 0x8a, 0x4a), (0x5b, 0x9c, 0x53)]
    his = [(0x84, 0xbf, 0x60), (0x9a, 0xd0, 0x6c)]
    for _ in range(max(5, int(rx * ry / 14))):
        ang = rnd.random() * math.tau
        rad = rnd.random()
        x = cx + math.cos(ang) * rx * rad
        y = cy + math.sin(ang) * ry * rad
        r = rnd.choice([2, 2, 3, 3, 4])
        c = rnd.choice(darks if rad > .62 else (mids if rad > .25 else his))
        art.ellipse(x, y, r, r * 0.8, c)
    for _ in range(4):
        art.dot(int(cx + rnd.uniform(-rx, rx) * .7), int(cy + rnd.uniform(-ry, ry) * .7), rnd.choice(his))


def round_bush(art, cx, cy, rx, ry, seed=3):
    leaf_cluster(art, cx, cy, rx, ry, seed)
    rnd = random.Random(seed + 9)
    for _ in range(max(2, rx // 5)):
        fx = int(cx + rnd.uniform(-rx, rx) * .7)
        fy = int(cy + rnd.uniform(-ry, ry) * .7)
        col = rnd.choice([(0xf7, 0xe7, 0xb6), (0xf3, 0xa8, 0xb8), (0xff, 0xf4, 0xd6)])
        art.dot(fx, fy, col)
        art.dot(fx + 1, fy, col)
        art.dot(fx, fy + 1, (0xf5, 0xc8, 0x4e))


def arch_window(art, cx, top, w, h, night=False):
    """다락 아치 창 — 반원 아치 + 직사각 유리, 크림 프레임, 황혼 하늘."""
    r = w // 2
    arch_cy = top + r          # 반원 중심 y
    bot = top + h              # 유리 아래(창틀 선반 위치)
    # 1) 바깥 나무 프레임 (반원 + 사각, 두께 3)
    for yy in range(top - 3, bot + 1):
        for xx in range(cx - r - 3, cx + r + 4):
            if yy < arch_cy:
                ok = (xx - cx) ** 2 + (yy - arch_cy) ** 2 <= (r + 3) ** 2
            else:
                ok = abs(xx - cx) <= r + 3
            if ok:
                art.dot(xx, yy, WIN_OUT)
                if yy < arch_cy and (xx - cx) ** 2 + (yy - arch_cy) ** 2 >= (r + 1) ** 2:
                    art.dot(xx, yy, (0x84, 0x48, 0x30))
    # 2) 안쪽 크림 프레임 (두께 3)
    for yy in range(top, bot + 1):
        for xx in range(cx - r, cx + r + 1):
            if yy < arch_cy:
                dd = (xx - cx) ** 2 + (yy - arch_cy) ** 2
                inside = dd <= r ** 2
                glass = dd <= (r - 3) ** 2
            else:
                inside = abs(xx - cx) <= r
                glass = abs(xx - cx) <= r - 3
            if inside and not glass:
                art.dot(xx, yy, WIN_IN)
                if yy >= arch_cy and xx in (cx - r, cx + r):
                    art.dot(xx, yy, WIN_CURT_S)
    # 3) 유리 — 하늘 그라디언트
    if night:
        stops = [(0, (0x1d, 0x2a, 0x52)), (.55, (0x33, 0x40, 0x72)), (1, (0x5a, 0x4d, 0x7c))]
    else:
        stops = [(0, (0x6d, 0x8f, 0xc4)), (.40, (0xa3, 0x92, 0xbe)), (.70, (0xdd, 0x9d, 0x8f)), (1, (0xf8, 0xc8, 0x8e))]
    gl_top = top + 3
    gl_bot = bot - 1
    for yy in range(gl_top, gl_bot + 1):
        f = (yy - gl_top) / max(1, gl_bot - gl_top)
        c = stops[-1][1]
        for i in range(len(stops) - 1):
            a0, c0 = stops[i]; a1, c1 = stops[i + 1]
            if a0 <= f <= a1:
                t = (f - a0) / (a1 - a0)
                c = tuple(int(c0[k] + (c1[k] - c0[k]) * t) for k in range(3))
                break
        for xx in range(cx - r + 3, cx + r - 2):
            if yy < arch_cy and (xx - cx) ** 2 + (yy - arch_cy) ** 2 > (r - 4) ** 2:
                continue
            art.dot(xx, yy, c)
    # 4) 저녁 별 + 작은 초승달
    for sx, sy in [(cx + 6, top + 9), (cx + 9, top + 15), (cx - 6, top + 11), (cx + 2, top + 7), (cx - 10, top + 20)]:
        if top + 3 < sy < bot - 4:
            art.dot(sx, sy, (0xff, 0xf6, 0xd6))
            art.dot(sx + 1, sy, (0xff, 0xec, 0xb4), 150)
    mx, my = cx - 6, top + r - 4
    moon = ['.#.', '##.', '##.', '##.', '.#.', '..#']
    for i, row in enumerate(moon):
        for j, ch in enumerate(row):
            if ch == '#':
                art.dot(mx + j, my + i, (0xff, 0xf2, 0xc6))
    art.dot(mx + 1, my, (0xff, 0xfc, 0xe8))
    # 5) 구름 한 줄
    art.rect(cx + 1, bot - 14, 9, 1, (0xff, 0xf0, 0xda), 170)
    art.rect(cx + 3, bot - 15, 5, 1, (0xff, 0xf0, 0xda), 140)
    # 6) 언덕 실루엣
    hill = (0x33, 0x5c, 0x50) if night else (0x4a, 0x7a, 0x5c)
    for xx in range(cx - r + 3, cx + r - 2):
        t = (xx - (cx - r)) / max(1, 2 * r)
        hh = 4 + int(round(3 * math.sin(t * math.pi * 1.5 + 0.3)))
        for yy in range(bot - hh, bot):
            if yy < arch_cy and (xx - cx) ** 2 + (yy - arch_cy) ** 2 > (r - 4) ** 2:
                continue
            art.dot(xx, yy, hill)
        art.dot(xx, bot - hh - 1, (0x6c, 0x9b, 0x74) if not night else (0x48, 0x6b, 0x72))
    # 7) 창살 (세로 가운데 + 가로)
    for yy in range(top + 4, bot - 1):
        art.dot(cx, yy, WIN_IN)
    art.hline(cx - r + 3, cx + r - 3, arch_cy + 4, WIN_IN)
    art.hline(cx - r + 3, cx + r - 3, arch_cy + 5, WIN_CURT_S)
    # 8) 유리 사선 하이라이트 (옅게)
    for k in range(0, 5):
        for yy in range(top + r - 4 + k, min(bot - 4, top + r + 6 + k)):
            xx = cx - 8 + k
            if 0 <= yy and (yy < arch_cy and (xx - cx) ** 2 + (yy - arch_cy) ** 2 > (r - 5) ** 2):
                continue
            art.dot(xx, yy, (0xff, 0xfb, 0xea), 70)
    # 9) 양쪽 커튼 (드레이프 6px)
    for side in (-1, 1):
        for i in range(0, 6):
            xx = cx + side * (r - 2 - i)
            for yy in range(top + r - 2 + (i if i < 3 else 0), bot):
                if yy < arch_cy and (xx - cx) ** 2 + (yy - arch_cy) ** 2 > (r - 3) ** 2:
                    continue
                if yy < arch_cy:
                    continue
                c = WIN_CURT if (i % 2 == 0) else WIN_CURT_S
                art.dot(xx, yy, c)
        # 커튼 묶음 끈
        art.rect(cx + side * (r - 4) - 1, top + r + 4, 4, 1, (0xb7, 0x6a, 0x39))
    # 10) 창틀 선반
    art.rect(cx - r - 5, bot, 2 * r + 11, 3, (0x98, 0x54, 0x39))
    art.rect(cx - r - 5, bot, 2 * r + 11, 1, (0xff, 0xe4, 0xa5))
    art.rect(cx - r - 3, bot + 3, 2 * r + 7, 1, (0x6b, 0x3a, 0x28), 170)
    # 11) 쐐기돌
    art.rect(cx - 2, top - 5, 5, 4, WOOD)
    art.rect(cx - 2, top - 5, 5, 1, WOOD_HI)


def potted_plant(art, px, py, w, h, leaf_h):
    """화분 + 몬스테라 잎 (1층 화분 톤)."""
    # 잎 줄기
    stem_x = px + w // 2
    art.rect(stem_x - 1, py - leaf_h + 8, 2, leaf_h - 4, (0x3f, 0x6b, 0x3c))
    rnd = random.Random(11)
    leaves = [
        (-0.42, 0.20, 9, 6, (0x3f, 0x7a, 0x45)), (0.44, 0.26, 9, 6, (0x35, 0x6c, 0x3f)),
        (-0.12, -0.05, 11, 7, (0x4c, 0x8a, 0x4a)), (0.20, 0.02, 10, 7, (0x45, 0x80, 0x46)),
        (-0.34, 0.52, 8, 5, (0x5b, 0x9c, 0x53)), (0.34, 0.58, 8, 5, (0x4c, 0x8a, 0x4a)),
        (0.02, 0.40, 9, 6, (0x5b, 0x9c, 0x53)),
    ]
    for fx, fy, rx, ry, c in leaves:
        cx = stem_x + fx * w * 1.15
        cy = py - leaf_h + 10 + fy * (leaf_h - 12)
        art.ellipse(cx, cy, rx, ry, c)
        art.ellipse(cx - 1, cy - 1, rx * 0.55, ry * 0.5, tuple(min(255, v + 30) for v in c))
        art.hline(int(cx - rx * 0.6), int(cx + rx * 0.6), int(cy), tuple(min(255, v + 55) for v in c), 130)
    # 화분
    art.rect(px, py, w, 5, (0xb7, 0x6a, 0x39))
    art.rect(px, py, w, 1, (0xe4, 0xa4, 0x66))
    art.rect(px + 1, py + 5, w - 2, h - 5, (0x8c, 0x4c, 0x35))
    art.rect(px + 1, py + 5, 2, h - 5, (0xb7, 0x6a, 0x39))
    art.rect(px + w - 3, py + 5, 2, h - 5, (0x6b, 0x39, 0x28))
    art.rect(px + 1, py + h - 2, w - 2, 2, (0x63, 0x34, 0x24))


def stool(art, x, y, w, h):
    """작은 원목 스툴."""
    art.ellipse(x + w / 2, y + 3, w / 2, 3.2, (0xd9, 0xa0, 0x5f))
    art.ellipse(x + w / 2, y + 2.4, w / 2 - 2, 2.0, (0xf0, 0xc0, 0x7e))
    art.rect(x + 2, y + 4, w - 4, 3, WOOD)
    art.rect(x + 2, y + 4, w - 4, 1, WOOD_HI)
    for lx in (x + 4, x + w - 7):
        art.rect(lx, y + 6, 3, h - 6, WOOD_LO)
        art.vline(lx, y + 6, y + h - 1, WOOD_HI)
    art.rect(x + 5, y + h - 6, w - 10, 2, WOOD_LO)


def stairs_down(art, x, y, w, h):
    """1층으로 내려가는 계단 입구(위에서 내려다본 디딤판)."""
    art.rect(x - 2, y - 2, w + 4, h + 4, FRAME_DK)
    art.rect(x, y, w, h, (0x2c, 0x1a, 0x14))
    steps = 4
    sh = h // (steps + 1)
    for i in range(steps):
        sy = y + i * sh
        art.rect(x + 2, sy + 1, w - 4, sh, (0xb5, 0x76, 0x40) if i % 2 == 0 else (0xa3, 0x66, 0x38))
        art.rect(x + 2, sy + 1, w - 4, 2, (0xe2, 0xac, 0x6c))
        art.rect(x + 2, sy + sh - 1, w - 4, 1, (0x6b, 0x39, 0x28))
    # 아래쪽 어둠 + 화살표
    art.rect(x + 2, y + steps * sh, w - 4, h - steps * sh - 1, (0x1d, 0x11, 0x0e))
    ax = x + w // 2
    ay = y + steps * sh + 1
    art.rect(ax - 1, ay, 3, 3, (0xff, 0xd7, 0x8d))
    art.rect(ax - 2, ay + 2, 5, 1, (0xff, 0xd7, 0x8d))
    art.rect(ax, ay + 3, 1, 1, (0xff, 0xd7, 0x8d))
    # 양옆 난간
    art.rect(x - 2, y - 3, 3, h + 5, WOOD)
    art.vline(x - 2, y - 3, y + h + 1, WOOD_HI)
    art.rect(x + w - 1, y - 3, 3, h + 5, WOOD)
    art.vline(x + w, y - 3, y + h + 1, WOOD_HI)
    # 손잡이 기둥
    for pxx in (x - 4, x + w + 2):
        art.rect(pxx, y - 6, 3, 8, WOOD)
        art.rect(pxx, y - 6, 3, 2, WOOD_HI)
        art.rect(pxx - 1, y - 8, 5, 2, WOOD_HI)


def window_shaft(art, pts, alpha=16):
    art.poly(pts, (0xff, 0xf3, 0xc8), alpha)


def rug(art, cx, cy, rx, ry):
    art.ellipse(cx, cy + 1.5, rx, ry, (0x9b, 0x7c, 0x52), 70)         # 바닥 그림자
    art.ellipse(cx, cy, rx, ry, (0xd9, 0xc3, 0x9a))
    art.ellipse(cx, cy, rx - 2, ry - 1.4, (0xef, 0xe0, 0xc4))
    art.ellipse(cx, cy, rx * 0.72, ry * 0.68, (0xe3, 0xd1, 0xad))
    art.ellipse(cx, cy, rx * 0.66, ry * 0.60, (0xf6, 0xec, 0xd6))
    art.ellipse(cx, cy, rx * 0.30, ry * 0.26, (0xea, 0xda, 0xb8))
    # 술 장식 점
    for k in range(0, 360, 12):
        a = math.radians(k)
        art.dot(int(cx + math.cos(a) * (rx + 1)), int(cy + math.sin(a) * ry), (0xc8, 0xae, 0x82))


def room_frame(art, x0, y0, x1, y1, t=5):
    # 바깥 어두운 테두리 → 나무 → 하이라이트
    art.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, FRAME_DK)
    art.rect(x0 + 1, y0 + 1, x1 - x0 - 1, y1 - y0 - 1, WOOD)
    art.rect(x0 + 1, y0 + 1, x1 - x0 - 1, 1, WOOD_HI)
    art.rect(x0 + 1, y0 + 1, 1, y1 - y0 - 1, WOOD_HI)
    art.rect(x0 + 2, y1 - 2, x1 - x0 - 2, 1, (0x7a, 0x42, 0x27))
    art.rect(x1 - 2, y0 + 2, 1, y1 - y0 - 1, (0x7a, 0x42, 0x27))
    # 안쪽 테두리
    art.rect(x0 + 2, y0 + 2, x1 - x0 - 3, 1, (0x6b, 0x39, 0x28))
    art.rect(x0 + 2, y0 + 2, 1, y1 - y0 - 3, (0x6b, 0x39, 0x28))


def ceiling_band(art, x, y, w, h):
    art.rect(x, y, w, h, WOOD)
    art.rect(x, y, w, 2, (0x6b, 0x3a, 0x28))            # 맨 위 어두운 경계
    art.rect(x, y + 2, w, 2, WOOD_HI)
    art.rect(x, y + 2 + h - 5, w, 2, (0x85, 0x44, 0x2a))
    art.rect(x, y + h - 1, w, 1, BEAM_DK)
    for i in range(x + 10, x + w, 22):
        art.vline(i, y + 4, y + h - 4, (0x85, 0x44, 0x2a))
    # 아래쪽 벽지 경계 그림자
    art.rect(x, y + h, w, 2, BEAM_DK)


def backdrop(art, night=True):
    w, h = art.w, art.h
    top, mid, low = (0x14, 0x22, 0x3a), (0x22, 0x3f, 0x58), (0x2c, 0x55, 0x5f)
    for yy in range(h):
        f = yy / h
        if f < .55:
            t = f / .55
            c = tuple(int(top[k] + (mid[k] - top[k]) * t) for k in range(3))
        else:
            t = (f - .55) / .45
            c = tuple(int(mid[k] + (low[k] - mid[k]) * t) for k in range(3))
        art.rect(0, yy, w, 1, c)
    rnd = random.Random(5)
    for _ in range(int(w * h / 420)):
        x = rnd.randrange(w); y = rnd.randrange(int(h * .62))
        c = rnd.choice([(0xff, 0xec, 0xb0), (0xd7, 0xe7, 0xf2), (0xff, 0xf6, 0xda)])
        art.dot(x, y, c, rnd.choice([120, 170, 220, 255]))
        if rnd.random() < .18:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                art.dot(x + dx, y + dy, c, 90)


# ══════════════════════════════════════════════════════════════
#  모바일 방 — 논리 240×452
# ══════════════════════════════════════════════════════════════
def build_mobile(path):
    W, H = 240, 452
    art = Art(W, H)
    backdrop(art)

    FX0, FY0, FX1, FY1 = 8, 8, 231, 443        # 방 프레임 바깥
    IX0, IY0, IX1, IY1 = 12, 12, 228, 440      # 방 안쪽
    WALL_B = 276                                # 벽 끝 / 걸레받이 시작
    FLOOR_T = 294                               # 바닥 시작

    # 숲(정원 위쪽 나뭇가지) — 프레임 뒤 모서리
    leaf_cluster(art, 3, 30, 9, 16, 21)
    leaf_cluster(art, 237, 22, 9, 18, 22)
    leaf_cluster(art, 2, 420, 10, 22, 23)
    leaf_cluster(art, 238, 426, 10, 20, 24)

    room_frame(art, FX0, FY0, FX1, FY1, 5)

    # 벽지 + 걸레받이 + 바닥
    wallpaper(art, IX0, 30, IX1 - IX0 + 1, WALL_B - 30)
    wainscot(art, IX0, WALL_B, IX1 - IX0 + 1, FLOOR_T - WALL_B)
    floor(art, IX0, FLOOR_T, IX1 - IX0 + 1, IY1 - FLOOR_T + 1, seed=7, row_h=10)

    # 천장 띠 + 전구줄
    ceiling_band(art, IX0, IY0, IX1 - IX0 + 1, 17)
    # 벽 앞면 하단 그늘
    art.rect(IX0, WALL_B - 2, IX1 - IX0 + 1, 2, (0x9d, 0xb3, 0x7c), 140)
    # 천장-벽 경계 그림자
    art.rect(IX0, 29, IX1 - IX0 + 1, 3, (0x59, 0x6e, 0x49), 120)

    # 아치 다락 창 (가운데)
    arch_window(art, 120, 15, 44, 48, night=False)
    # 전구줄: 창 좌우로
    string_lights(art, IX0, IX1, [IX0, 90, 150, IX1], 23, 4, bulb_step=21)

    # 벽면 진열장 뒤 그림자(벽에 붙어 있는 느낌) — 진열장 로지컬 박스 기준
    cabs = [(18, 76, 96, 90), (126, 76, 96, 90), (18, 174, 96, 90), (126, 174, 96, 90)]
    for (cx, cy, cw, ch) in cabs:
        art.rect(cx + 2, cy + ch, cw - 1, 3, (0x7d, 0x94, 0x5f), 130)
        art.rect(cx + cw, cy + 3, 3, ch, (0x7d, 0x94, 0x5f), 110)

    # 창 빛줄기 → 바닥 가운데까지
    window_shaft(art, [(118, FLOOR_T), (176, FLOOR_T), (214, 440), (104, 440)], 22)
    window_shaft(art, [(136, FLOOR_T), (154, FLOOR_T), (176, 440), (124, 440)], 18)

    # 바닥 소품 — 러그·아바타 자리(중앙), 계단(왼아래), 스툴(왼), 받침대(오른), 화분(오른아래)
    rug(art, 114, 352, 52, 22)

    # 스툴 (러그 왼쪽)
    stool(art, 34, 344, 22, 22)
    # 계단 입구 (왼쪽 아래)
    stairs_down(art, 20, 392, 50, 42)

    # 오늘의 1픽 받침대 (황금 액자 + 받침) — 오른쪽 중단
    px0, py0, pw, ph = 178, 338, 26, 48
    art.rect(px0 + 3, py0 + ph - 2, pw - 6, 2, (0x7a, 0x62, 0x3a), 120)
    art.ellipse(px0 + pw / 2, py0 + ph - 2, pw / 2 - 1, 3, (0xa8, 0x8a, 0x55))
    art.rect(px0 + pw // 2 - 2, py0 + 30, 4, 16, (0x8a, 0x6a, 0x36))
    art.rect(px0 + pw // 2 - 2, py0 + 30, 1, 16, (0xd9, 0xb3, 0x62))
    # 황금 액자
    art.rect(px0, py0, pw, 32, (0x8a, 0x5c, 0x1c))
    art.rect(px0 + 1, py0 + 1, pw - 2, 30, (0xe0, 0xa8, 0x45))
    art.rect(px0 + 1, py0 + 1, pw - 2, 1, (0xff, 0xec, 0xb4))
    art.rect(px0 + 1, py0 + 1, 1, 30, (0xff, 0xec, 0xb4))
    art.rect(px0 + 4, py0 + 4, pw - 8, 24, (0x24, 0x35, 0x4c))
    art.rect(px0 + 4, py0 + 4, pw - 8, 1, (0x14, 0x22, 0x33))
    art.poly([(px0 + 5, py0 + 4), (px0 + 12, py0 + 4), (px0 + 8, py0 + 28), (px0 + 5, py0 + 28)], (0xff, 0xff, 0xff), 22)
    # 이름표 (금 명판)
    art.rect(px0 + 1, py0 + 30, pw - 2, 5, (0x7a, 0x56, 0x1c))
    art.rect(px0 + 2, py0 + 31, pw - 4, 3, (0xf2, 0xc6, 0x6b), 255)
    art.rect(px0 + 2, py0 + 31, pw - 4, 1, (0xff, 0xf0, 0xc0))

    # 화분 (오른쪽 아래)
    potted_plant(art, 204, 404, 24, 32, 40)
    # 바닥 앞쪽 밝은 틈
    art.rect(IX0, IY1 - 2, IX1 - IX0 + 1, 3, (0x6b, 0x39, 0x28), 150)

    size = art.save(path)
    return size, cabs


# ══════════════════════════════════════════════════════════════
#  PC 방 — 논리 320×228
# ══════════════════════════════════════════════════════════════
def build_pc(path):
    W, H = 320, 228
    art = Art(W, H)
    backdrop(art)

    FX0, FY0, FX1, FY1 = 6, 6, 313, 221
    IX0, IY0, IX1, IY1 = 10, 10, 309, 217
    WALL_B = 136
    FLOOR_T = 148

    leaf_cluster(art, 2, 20, 8, 12, 31)
    leaf_cluster(art, 318, 16, 8, 14, 32)
    leaf_cluster(art, 2, 210, 8, 14, 33)
    leaf_cluster(art, 318, 212, 8, 12, 34)

    room_frame(art, FX0, FY0, FX1, FY1, 5)

    wallpaper(art, IX0, 24, IX1 - IX0 + 1, WALL_B - 24)
    wainscot(art, IX0, WALL_B, IX1 - IX0 + 1, FLOOR_T - WALL_B)
    floor(art, IX0, FLOOR_T, IX1 - IX0 + 1, IY1 - FLOOR_T + 1, seed=13, row_h=12)

    ceiling_band(art, IX0, IY0, IX1 - IX0 + 1, 13)
    art.rect(IX0, WALL_B - 2, IX1 - IX0 + 1, 2, (0x9d, 0xb3, 0x7c), 140)
    art.rect(IX0, 23, IX1 - IX0 + 1, 2, (0x59, 0x6e, 0x49), 120)

    arch_window(art, 160, 11, 36, 32, night=False)
    string_lights(art, IX0, IX1, [IX0, 134, 186, IX1], 19, 3, bulb_step=18)

    cabs = [(15, 48, 68, 84), (89, 48, 68, 84), (163, 48, 68, 84), (237, 48, 68, 84)]
    for (cx, cy, cw, ch) in cabs:
        art.rect(cx + 2, cy + ch, cw - 1, 2, (0x7d, 0x94, 0x5f), 130)
        art.rect(cx + cw, cy + 3, 2, ch, (0x7d, 0x94, 0x5f), 110)

    window_shaft(art, [(160, FLOOR_T), (212, FLOOR_T), (244, 217), (150, 217)], 20)
    window_shaft(art, [(176, FLOOR_T), (192, FLOOR_T), (212, 217), (168, 217)], 16)

    rug(art, 160, 186, 44, 13)

    stool(art, 60, 178, 16, 15)
    stairs_down(art, 18, 190, 34, 24)

    px0, py0, pw, ph = 240, 166, 18, 36
    art.ellipse(px0 + pw / 2, py0 + ph - 2, pw / 2 - 1, 2.5, (0xa8, 0x8a, 0x55))
    art.rect(px0 + pw // 2 - 2, py0 + 23, 4, 11, (0x8a, 0x6a, 0x36))
    art.rect(px0 + pw // 2 - 2, py0 + 23, 1, 11, (0xd9, 0xb3, 0x62))
    art.rect(px0, py0, pw, 23, (0x8a, 0x5c, 0x1c))
    art.rect(px0 + 1, py0 + 1, pw - 2, 21, (0xe0, 0xa8, 0x45))
    art.rect(px0 + 1, py0 + 1, pw - 2, 1, (0xff, 0xec, 0xb4))
    art.rect(px0 + 1, py0 + 1, 1, 21, (0xff, 0xec, 0xb4))
    art.rect(px0 + 3, py0 + 3, pw - 6, 17, (0x24, 0x35, 0x4c))
    art.rect(px0 + 1, py0 + 21, pw - 2, 4, (0x7a, 0x56, 0x1c))
    art.rect(px0 + 2, py0 + 22, pw - 4, 2, (0xf2, 0xc6, 0x6b))

    potted_plant(art, 284, 192, 20, 24, 32)
    art.rect(IX0, IY1 - 2, IX1 - IX0 + 1, 3, (0x6b, 0x39, 0x28), 150)

    size = art.save(path)
    return size, cabs


def main():
    m = build_mobile(os.path.join(OUT_DIR, 'room_m_hall2f.png'))
    p = build_pc(os.path.join(OUT_DIR, 'room_pc_hall2f.png'))
    print('mobile', m[0], 'cabs', m[1])
    print('pc', p[0], 'cabs', p[1])


if __name__ == '__main__':
    main()
