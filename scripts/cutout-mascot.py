#!/usr/bin/env python3
"""把生成图抠成透明背景的 WebP：纯色底从边缘泛洪抠掉，边缘羽化。

用法：python3 scripts/cutout-mascot.py <源图> <输出.webp>
"""
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC, DST = sys.argv[1], sys.argv[2]

im = Image.open(SRC).convert("RGB")
arr = np.asarray(im).astype(np.float32)

# 背景色取四角中位数
h, w, _ = arr.shape
patch = 24
corners = np.concatenate(
    [
        arr[:patch, :patch].reshape(-1, 3),
        arr[:patch, -patch:].reshape(-1, 3),
        arr[-patch:, :patch].reshape(-1, 3),
        arr[-patch:, -patch:].reshape(-1, 3),
    ]
)
bg = np.median(corners, axis=0)
print("背景色:", bg.astype(int).tolist())

# 和背景色的距离
dist = np.linalg.norm(arr - bg, axis=2)
candidate = dist < 34  # 算"像背景"的像素

# 只保留和图像边界连通的背景（狗身内部的浅色毛发不会被掏空）
labels, count = ndimage.label(candidate)
border_labels = set(labels[0, :]) | set(labels[-1, :]) | set(labels[:, 0]) | set(labels[:, -1])
border_labels.discard(0)
mask_bg = np.isin(labels, list(border_labels))
print(f"背景连通块 {len(border_labels)} 个，占 {mask_bg.mean() * 100:.1f}%")

alpha = np.where(mask_bg, 0.0, 1.0).astype(np.float32)
alpha = ndimage.gaussian_filter(alpha, sigma=0.9)  # 毛边羽化
alpha = np.clip((alpha - 0.35) / 0.4, 0, 1)

rgba = np.dstack([arr, alpha * 255]).astype(np.uint8)
out = Image.fromarray(rgba, "RGBA")

# 裁到内容边界，四周留一点呼吸
box = out.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
pad = 8
box = (
    max(box[0] - pad, 0),
    max(box[1] - pad, 0),
    min(box[2] + pad, out.width),
    min(box[3] + pad, out.height),
)
out = out.crop(box)
print("裁切后尺寸:", out.size)

# 显示宽度约 124px，出 3 倍图给高分屏
target_w = 420
out = out.resize((target_w, round(out.height * target_w / out.width)), Image.LANCZOS)
out = out.quantize(colors=255, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)
out.save(DST, "WEBP", quality=86, method=6, exact=True)
print("已写入", DST, out.size)
