"""V10.97 · Synthetic media for the Memory Studio tests (no real photos).

Usage: python3 tests/memory-fixtures.py OUT_DIR PLAN
  PLAN is JSON: {"photos": [["2026-11-23T09:10:00", "landscape"|"portrait"|"square"|null-time], ...],
                 "videos": [["2026-11-24T10:00:00", "portrait"], ...], "undated": n}
Writes photo-NNN.jpg (EXIF DateTimeOriginal when a time is given; colours and
sizes vary) and video-N.mp4 (VP9, 2 s, creation_time in the mp4 header with the
moov box at the end, like a phone recording). Prints the file list as JSON.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SIZES = {"landscape": (480, 320), "portrait": (300, 450), "square": (360, 360)}


def photo(path, when, shape, n):
    w, h = SIZES.get(shape or "landscape", SIZES["landscape"])
    hue = (n * 47) % 360
    img = Image.new("RGB", (w, h), f"hsl({hue}, 55%, 60%)")
    d = ImageDraw.Draw(img)
    d.rectangle([w * 0.2, h * 0.25, w * 0.8, h * 0.75], fill=f"hsl({(hue + 160) % 360}, 45%, 45%)")
    d.text((10, 10), f"#{n}", fill="white")
    exif = Image.Exif()
    if when:
        stamp = when.replace("-", ":").replace("T", " ")[:19]
        exif[0x8769] = {0x9003: stamp, 0x9004: stamp}  # DateTimeOriginal, DateTimeDigitized
    img.save(path, "JPEG", quality=80, exif=exif.tobytes())


def video(path, when, shape):
    if not shutil.which("ffmpeg"):
        return False
    size = "180x320" if shape == "portrait" else "320x180"
    args = ["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"testsrc=size={size}:rate=12:duration=2",
            "-c:v", "libvpx-vp9", "-b:v", "200k", "-pix_fmt", "yuv420p"]
    if when:
        args += ["-metadata", f"creation_time={when}Z"]
    subprocess.run(args + [str(path)], check=True)
    return True


def main():
    out = Path(sys.argv[1])
    plan = json.loads(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    files = []
    for n, (when, shape) in enumerate(plan.get("photos", []), start=1):
        p = out / f"photo-{n:03d}.jpg"
        photo(p, when, shape, n)
        files.append(str(p))
    for n, (when, shape) in enumerate(plan.get("videos", []), start=1):
        p = out / f"video-{n}.mp4"
        if video(p, when, shape):
            files.append(str(p))
    print(json.dumps(files))


if __name__ == "__main__":
    main()
