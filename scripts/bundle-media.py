"""Fetch the licensed demo collection and build web-sized assets."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
import subprocess
import tempfile
import re
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public" / "media"
# Pexels photo IDs. The same source URLs are recorded in MEDIA-CREDITS.md.
PHOTOS = [
    12206327, 312418, 417074, 1170986, 3762466, 196644, 466685, 931177,
    167698, 302899, 416160, 2533266, 15616259, 210182, 1366919, 4503751,
    1855214, 1056251, 3373746, 373965, 1271619, 1083822, 290595, 255379,
]
AVATARS = [774909, 614810, 1239291, 2379004, 415829, 1043474, 733872, 220453, 1036623, 1212984]
CLIPS = [
    ("city", 1),
    ("coffee", 10),
    ("trail", 9),
]

def download(url):
    req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(req, timeout=35) as response:
        return response.read()

def encode(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)

def photo(job):
    name, id_, size = job
    url = f"https://images.pexels.com/photos/{id_}/pexels-photo-{id_}.jpeg?auto=compress&cs=tinysrgb&w={size}"
    with tempfile.TemporaryDirectory() as temp:
        src = Path(temp) / "photo.jpg"
        try:
            raw = download(url)
        except HTTPError as error:
            print(f"{name}: {url} returned {error.code}", flush=True)
            return (name, id_, size)
        src.write_bytes(raw)
        encode("-i", src, "-frames:v", 1, "-c:v", "libwebp", "-quality", 84, MEDIA / f"{name}.webp")

def clip(name, photo_index):
    """Build a short motion edit from a still in the collection."""
    source = MEDIA / f"photo-{photo_index}.webp"
    filters = ("scale=960:1280:force_original_aspect_ratio=increase,crop=960:1280,"
               "zoompan=z='min(zoom+0.001,1.18)':x='iw/2-iw/zoom/2':"
               "y='ih/2-ih/zoom/2':d=144:s=480x640:fps=24")
    encode("-i", source, "-vf", filters, "-t", "6", "-c:v", "libx264", "-pix_fmt", "yuv420p",
           "-movflags", "+faststart", "-crf", "24", MEDIA / f"{name}.mp4")

def fonts():
    header = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"}
    for family, filename in [("Inter", "inter"), ("Bricolage+Grotesque", "bricolage")]:
        url = f"https://fonts.googleapis.com/css2?family={family}:wght@400..800&display=swap"
        with urlopen(Request(url, headers=header), timeout=35) as response:
            css = response.read().decode()
        src = re.search(r"/\* latin \*/.*?url\(([^)]+)\)", css, re.S)
        if not src:
            raise ValueError(f"No Latin webfont found in {family} stylesheet")
        (MEDIA / f"{filename}.woff2").write_bytes(download(src[1]))
        family_path = family.lower().replace("+", "")
        license_url = f"https://raw.githubusercontent.com/google/fonts/main/ofl/{family_path}/OFL.txt"
        (MEDIA / f"{filename}-OFL.txt").write_bytes(download(license_url))

def main():
    MEDIA.mkdir(parents=True, exist_ok=True)
    jobs = [(f"photo-{index}", id_, 1080) for index, id_ in enumerate(PHOTOS, 1)]
    jobs += [(f"avatar-{index}", id_, 184) for index, id_ in enumerate(AVATARS, 1)]
    with ThreadPoolExecutor(max_workers=6) as pool:
        failed = [job for job in pool.map(photo, jobs) if job]
        if failed:
            raise RuntimeError(f"Unavailable Pexels assets: {failed}")
    for entry in CLIPS:
        clip(*entry)
    fonts()

if __name__ == "__main__":
    main()

