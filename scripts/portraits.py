"""Builds a private copy with your own portraits: python scripts/portraits.py <folder of pictures>

Each file is named after a person: "Naruto Uzumaki.png", or with an age in
brackets, "Naruto Uzumaki (Part I).png". Ages: Young, Part I, Shippuden, Adult.
The pictures are cropped and shrunk on the way; the originals aren't changed.
scripts/build.ts refuses to do this in the public repository.
"""
import re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

AGES = ("Young", "Part I", "Shippuden", "Adult")
WIDE = 0.8  # wider than this and the sides are cut away around the middle

if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
    sys.exit("Usage: bun run portraits <folder of pictures>")
with tempfile.TemporaryDirectory() as out:
    done = 0
    for f in sorted(Path(sys.argv[1]).iterdir()):
        if f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp", ".avif"):
            continue
        age = re.search(r" \(([^)]*)\)$", f.stem)
        if age and age[1] not in AGES:
            print(f"skipped {f.name}: the age has to be one of {', '.join(AGES)}")
            continue
        im = Image.open(f).convert("RGB")
        w, h = im.size
        if w > h * WIDE:
            cut = round((w - h * WIDE) / 2)
            im = im.crop((cut, 0, w - cut, h))
        im.thumbnail((300, 460), Image.LANCZOS)
        im.save(Path(out, f.stem + ".webp"), quality=82, method=6)
        done += 1
    if not done:
        sys.exit("No pictures in that folder.")
    print(done, "portraits", flush=True)
    sys.exit(subprocess.run(["bun", "scripts/build.ts", out], cwd=Path(__file__).parent.parent).returncode)
