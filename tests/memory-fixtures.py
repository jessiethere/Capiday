"""V10.97 · Synthetic media for the Memory Studio tests (no real photos).

Usage: python3 tests/memory-fixtures.py OUT_DIR PLAN
  PLAN is JSON: {"photos": [["2026-11-23T09:10:00", "landscape"|"portrait"|"square"|null-time], ...],
                 "videos": [["2026-11-24T10:00:00", "portrait"], ...], "undated": n}
Writes photo-NNN.jpg (EXIF DateTimeOriginal when a time is given; colours and
sizes vary) and video-N.mp4 (VP9, 2 s, creation_time in the mp4 header with the
moov box at the end, like a phone recording). Prints the file list as JSON.
"""
import datetime
import json
import shutil
import struct
import subprocess
import sys
import tempfile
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


TOOL = Path(tempfile.gettempdir()) / "capiday-make-video"


def swift_video(path, when, shape, opts):
    """V2: no ffmpeg (macOS) → an H.264 .mov from tests/make-video.swift.
    opts: {"original": "2026-11-25T10:31:07-0700"} = the iPhone's own capture
    date; {"dark": 1} = the first second is black; `when` (if given) is written
    into the file's mvhd creation time (like a file exported days later)."""
    if sys.platform != "darwin" or not shutil.which("swiftc"):
        return False
    src = Path(__file__).with_name("make-video.swift")
    if not TOOL.exists() or TOOL.stat().st_mtime < src.stat().st_mtime:
        subprocess.run(["swiftc", "-O", str(src), "-o", str(TOOL)], check=True, capture_output=True)
    w, h = (180, 320) if shape == "portrait" else (320, 180)
    seconds = float(opts.get("seconds", 2.5))
    subprocess.run([str(TOOL), str(path), str(w), str(h), str(seconds), str(opts.get("dark", 0)), opts.get("original") or "-"], check=True, capture_output=True)
    if when:
        data = bytearray(path.read_bytes())
        at = data.find(b"mvhd")
        if at > 0:
            stamp = int((datetime.datetime.fromisoformat(when.replace("Z", "")).replace(tzinfo=datetime.timezone.utc) - datetime.datetime(1904, 1, 1, tzinfo=datetime.timezone.utc)).total_seconds())
            version = data[at + 4]
            if version == 0:
                struct.pack_into(">II", data, at + 8, stamp, stamp)
            path.write_bytes(bytes(data))
    return True


def video(path, when, shape, opts=None):
    opts = opts or {}
    if not shutil.which("ffmpeg"):
        return swift_video(path.with_suffix(".mov"), when, shape, opts) and path.with_suffix(".mov")
    size = "180x320" if shape == "portrait" else "320x180"
    args = ["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"testsrc=size={size}:rate=12:duration=2",
            "-c:v", "libvpx-vp9", "-b:v", "200k", "-pix_fmt", "yuv420p"]
    if when:
        args += ["-metadata", f"creation_time={when}Z"]
    subprocess.run(args + [str(path)], check=True)
    return path


def main():
    out = Path(sys.argv[1])
    plan = json.loads(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    files = []
    for n, (when, shape) in enumerate(plan.get("photos", []), start=1):
        p = out / f"photo-{n:03d}.jpg"
        photo(p, when, shape, n)
        files.append(str(p))
    for n, spec in enumerate(plan.get("videos", []), start=1):
        when, shape, opts = (list(spec) + [None])[:3]
        p = out / f"video-{n}.mp4"
        made = video(p, when, shape, opts)
        if made:
            files.append(str(made))
    print(json.dumps(files))


if __name__ == "__main__":
    main()
