#!/usr/bin/env python3
"""Y 아케이드 1/1 트로피 스프라이트 빌더 (베타 · 2층 진열실)

입력: 감마 시안 원본 시트 `0-trophies_5_sheet.png` (1344×756, 남색 배경 5종 도트)
출력: assets/trophies/sil_<game>.png            — 48×64 투명 실루엣(바닥선 정렬)
      assets/trophies/tro_<game>_<material>.png — 48×64 재질 9종 팔레트 스왑 스프라이트
      assets/icons/ic_zone_arcade.png           — 24×32 탭 아이콘(금)

사용: python3 tools/build_trophies.py
"""
import os
from collections import deque

from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET = os.path.join(ROOT, '..', '..', 'memory', 'clones',
                     'd1053632-songyeongyun5', 'pickle', '2026-12-30-2113',
                     'received', '0-trophies_5_sheet.png')
OUT = os.path.join(ROOT, 'assets', 'trophies')
ICONS = os.path.join(ROOT, 'assets', 'icons')
os.makedirs(OUT, exist_ok=True)
os.makedirs(ICONS, exist_ok=True)

GAMES = ['survivor', 'slime', 'fishing', 'crypto', 'siege']
# 원본 시트에서 5종이 놓인 가로 구간(x0, x1) — 실측
SEGS = [(84, 251), (341, 498), (581, 760), (851, 996), (1081, 1270)]
Y0, Y1 = 251, 503

# ARCADE_TROPHY_SPEC_V1 재질 9종 팔레트 (하이라이트 → 기본 → 그늘 → 깊은 테두리)
MATERIALS = {
    'mat_gold':     ['#fff7b8', '#f0c040', '#c07020', '#5a2e10'],
    'mat_rose_gold': ['#ffe0d2', '#e8907a', '#a04a3c', '#4a1d17'],
    'mat_silver':   ['#ffffff', '#cfd8e3', '#8894a3', '#3c4652'],
    'mat_bronze':   ['#ffe2b8', '#c98a4e', '#8a5226', '#3e2210'],
    'mat_sapphire': ['#cfe6ff', '#5b8fe8', '#2a4fa8', '#12224e'],
    'mat_emerald':  ['#d6ffe6', '#4fc283', '#1f7a4b', '#0c3520'],
    'mat_amethyst': ['#efe0ff', '#a678e8', '#6438a8', '#2c1650'],
    'mat_crystal':  ['#ffffff', '#e6f6ff', '#9cc7dc', '#4a6b7c'],
    'mat_opal':     ['#ffd1dc', '#c8f7e4', '#c7d8ff', '#4a5a70'],
}
SIL_COLOR = (200, 214, 226)


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(rgb):
    r, g, b = rgb
    return 0.299 * r + 0.587 * g + 0.114 * b


def crop_sprite(sheet_rgb, x0, x1):
    a = sheet_rgb.astype(int)
    px0, px1, py0, py1 = x0 - 6, x1 + 6, Y0 - 6, Y1 + 6
    c = a[py0:py1 + 1, px0:px1 + 1]
    h, w, _ = c.shape
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.abs(c - bg).max(axis=2)
    visited = np.zeros((h, w), bool)
    dq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if dist[y, x] < 16 and not visited[y, x]:
                visited[y, x] = True
                dq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if dist[y, x] < 16 and not visited[y, x]:
                visited[y, x] = True
                dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and dist[ny, nx] < 16:
                visited[ny, nx] = True
                dq.append((ny, nx))
    alpha = np.where(visited, 0, 255).astype(np.uint8)
    rgba = np.dstack([c.astype(np.uint8), alpha])
    img = Image.fromarray(rgba, 'RGBA')
    return img.crop(img.getbbox())


def to_48x64(img):
    """48×64 캔버스에 비율 유지·바닥선 정렬로 다운스케일."""
    w, h = img.size
    scale = min(48 / w, 64 / h)
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    # premultiplied 다운스케일로 가장자리 남색 끼임 방지
    arr = np.asarray(img).astype(np.float32)
    a = arr[..., 3:4] / 255.0
    pm = np.dstack([arr[..., :3] * a, arr[..., 3:4]])
    chans = []
    for i in range(4):
        ch = Image.fromarray(pm[..., i].astype(np.uint8)).resize((nw, nh), Image.LANCZOS)
        chans.append(np.asarray(ch).astype(np.float32))
    out = np.dstack(chans)
    alpha = out[..., 3:4]
    rgb = np.where(alpha > 8, out[..., :3] / np.maximum(alpha / 255.0, 1e-3), 0)
    rgba = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    small = Image.fromarray(rgba, 'RGBA')
    canvas = Image.new('RGBA', (48, 64), (0, 0, 0, 0))
    canvas.alpha_composite(small, ((48 - nw) // 2, 64 - nh))
    return canvas


GOLD_RAMP = [hex2rgb(c) for c in MATERIALS['mat_gold']]
GOLD_ANCHORS = [0.0] + [lum(c) / 255.0 for c in GOLD_RAMP] + [1.0]


def recolor(sprite, material):
    arr = np.asarray(sprite).astype(np.float32)
    rgb = arr[..., :3]
    alpha = arr[..., 3]
    L = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    h, w = L.shape
    if material == 'mat_opal':
        # 오팔: 파스텔 3색 흐름(핑크→민트→블루) × 명도, 테두리는 외곽 #4a5a70
        c1, c2, c3, edge = [np.array(hex2rgb(c), np.float32) for c in MATERIALS['mat_opal']]
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        t = np.clip((xx / max(w - 1, 1)) * 0.65 + (yy / max(h - 1, 1)) * 0.35, 0, 1)
        col = np.where(t[..., None] < 0.5,
                       c1 + (c2 - c1) * (t[..., None] / 0.5),
                       c2 + (c3 - c2) * ((t[..., None] - 0.5) / 0.5))
        shade = np.clip(L / 0.72, 0.28, 1.25)
        out = np.clip(col * shade[..., None], 0, 255)
        dark = L < 0.30
        k = np.clip((0.30 - L) / 0.18, 0, 1)[..., None]
        out = out * (1 - k) + edge * k
        res = np.dstack([out, alpha]).astype(np.uint8)
        return Image.fromarray(res, 'RGBA')
    ramp = [np.array(hex2rgb(c), np.float32) for c in MATERIALS[material]]
    # 앵커: 0 · 금 팔레트 4색 명도 · 1
    xs = np.array(GOLD_ANCHORS, np.float32)
    ys = np.array([ramp[3] * 0.55] + ramp + [ramp[0]], np.float32)
    out = np.zeros((h, w, 3), np.float32)
    for ch in range(3):
        out[..., ch] = np.interp(L, xs, ys[:, ch])
    res = np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8)
    return Image.fromarray(res, 'RGBA')


def silhouette(sprite, color=SIL_COLOR):
    arr = np.asarray(sprite).astype(np.float32)
    a = arr[..., 3]
    out = np.zeros_like(arr)
    out[..., 0], out[..., 1], out[..., 2] = color
    out[..., 3] = a
    # 내부 밝기 미세 음영(실루엣이지만 볼륨감 유지)
    L = (0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]) / 255.0
    out[..., :3] = (np.clip(0.62 + L * 0.55, 0, 1.05)[..., None] * np.array(color, np.float32)).clip(0, 255)
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def main():
    sheet = Image.open(SHEET).convert('RGB')
    sheet_rgb = np.asarray(sheet)
    for game, (x0, x1) in zip(GAMES, SEGS):
        big = crop_sprite(sheet_rgb, x0, x1)
        spr = to_48x64(big)
        spr.save(os.path.join(OUT, 'tro_%s_mat_gold.png' % game))
        silhouette(spr).save(os.path.join(OUT, 'sil_%s.png' % game))
        for mat in MATERIALS:
            if mat == 'mat_gold':
                continue
            recolor(spr, mat).save(os.path.join(OUT, 'tro_%s_%s.png' % (game, mat)))
        if game == 'siege':
            spr.resize((24, 32), Image.LANCZOS).save(os.path.join(ICONS, 'ic_zone_arcade.png'))
        print('done', game, 'big', big.size)

    # 검수용 프리뷰(4× 정수 배율, 남색 바탕) — shots/ 내부 자료
    prev = Image.new('RGB', (len(MATERIALS) * 200, len(GAMES) * 264), (21, 36, 48))
    for ci, mat in enumerate(MATERIALS):
        for ri, game in enumerate(GAMES):
            im = Image.open(os.path.join(OUT, 'tro_%s_%s.png' % (game, mat))).resize((192, 256), Image.NEAREST)
            prev.paste(im, (ci * 200 + 4, ri * 264 + 4), im)
    prev.save(os.path.join(ROOT, 'shots', '_trophy_sprite_preview_grid.png'))
    print('materials:', len(MATERIALS), 'files:', len(os.listdir(OUT)))


if __name__ == '__main__':
    main()
