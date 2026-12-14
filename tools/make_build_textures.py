"""Rebuild the textures used by the opening 3D build (public/assets/build/).

The 3D mandapam is textured with crops of the hero photograph so that it dissolves cleanly into
that photo. Run from the project root after replacing the hero photo:

    python tools/make_build_textures.py path/to/hero-photo.jpg path/to/canopy-cutout.png

Needs Pillow, numpy and opencv-python. Coordinates are in the 1920 x 1080 hero photo.
The canopy cut-out (transparent PNG of the teak canopy, same 1920 x 1080 frame) supplies the
kalasam and corner finial; skip the second argument to keep the existing ones.
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

OUT = os.path.join('public', 'assets', 'build')
CROPS = {  # name: (left, top, right, bottom) in the 1920 x 1080 hero photo
    'tex-pillar': (938, 445, 1000, 948),   # carved granite pillar shaft
    'tex-frieze': (1110, 282, 1510, 340),  # teak frieze under the canopy
    'tex-roof': (1130, 190, 1490, 262),    # tiled roof
    'tex-om': (1140, 430, 1496, 860),      # back panel with the Om and Ganesha
}
CUTOUTS = {'kalasam': (1190, 48, 1420, 150), 'finial': (930, 148, 1040, 250)}


def stone(base, var, name, speck=0.06, blur=1.2, size=256):
    """Procedural granite / marble tile for the plinth."""
    rng = np.random.default_rng(3)
    n = cv2.GaussianBlur(rng.normal(0, 1, (size, size)).astype(np.float32), (0, 0), blur) * var
    big = cv2.GaussianBlur(rng.normal(0, 1, (size, size)).astype(np.float32), (0, 0), 18) * var * 2
    img = np.clip(np.array(base, np.float32)[None, None, :] + (n + big)[..., None], 0, 255)
    m = rng.random((size, size)) < speck
    img[m] = img[m] * 0.55
    Image.fromarray(cv2.GaussianBlur(img, (0, 0), 0.6).astype(np.uint8)).save(
        os.path.join(OUT, name), quality=85)


def main():
    photo = Image.open(sys.argv[1]).convert('RGB').resize((1920, 1080))
    os.makedirs(OUT, exist_ok=True)
    for name, box in CROPS.items():
        photo.crop(box).save(os.path.join(OUT, name + '.jpg'), quality=82)
    stone((58, 58, 62), 14, 'tex-granite.jpg')
    stone((222, 216, 206), 7, 'tex-marble.jpg', speck=0.01, blur=2)
    if len(sys.argv) > 2:
        cut = Image.open(sys.argv[2]).convert('RGBA')
        for name, box in CUTOUTS.items():
            cut.crop(box).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=85, alpha_quality=90)
    print('textures written to', OUT)


if __name__ == '__main__':
    main()
