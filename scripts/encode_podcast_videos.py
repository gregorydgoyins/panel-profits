#!/usr/bin/env python3
"""Serial pipeline: Drive master -> 720p fast-start MP4 -> Supabase Storage (bucket `podcasts`, path video/s1-epNN.mp4).

Usage: python3 scripts/encode_podcast_videos.py 1            # one episode
       python3 scripts/encode_podcast_videos.py 1-23         # a range, one at a time
Needs: `gdrive` (signed in), ffmpeg on PATH, panel-profits/.env.local. Disk: ~1.3 GB per episode (deleted after upload).
Resumable: episodes already in scripts/podcast_video_manifest.json are skipped.
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "scripts", "podcast_video_manifest.json")
FOLDER = "14y4jmA9A3caHIWPoRBX0sbtJ0GUGV-fR"
WORK = "/tmp/pp_video"
env = {}
for ln in open(os.path.join(ROOT, ".env.local"), encoding="utf8"):
    if "=" in ln and not ln.lstrip().startswith("#"):
        k, v = ln.rstrip("\n").split("=", 1); env[k.strip()] = v.strip().strip('"').strip("'")
URL, KEY = env["NEXT_PUBLIC_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]

def drive_ids():
    out = subprocess.run(["gdrive", "readonly", "ls", FOLDER, "--max", "200", "--json"], capture_output=True, text=True).stdout
    d = json.loads(out); items = d if isinstance(d, list) else d.get("files", [])
    ids = {}
    for f in items:
        m = re.search(r"S1_Ep(\d\d)_", f.get("name", ""))
        if m: ids.setdefault(int(m.group(1)), f["id"])   # first copy wins (Ep02 has a duplicate)
    return ids

def load(): return json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
def save(m): json.dump(m, open(MANIFEST, "w"), indent=1)

def duration(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"Duration: (\d+):(\d+):(\d+)", r)
    if not m: return None
    h, mi, s = map(int, m.groups()); return h * 3600 + mi * 60 + s

def human(sec):
    h, r = divmod(sec, 3600); m, s = divmod(r, 60)
    return f"{h}h {m:02d}m {s:02d}s" if h else f"{m}m {s:02d}s"

def upload(path, obj):
    size = os.path.getsize(path)
    with open(path, "rb") as fh:
        req = urllib.request.Request(f"{URL}/storage/v1/object/podcasts/{obj}", data=fh, method="POST",
            headers={"Authorization": f"Bearer {KEY}", "apikey": KEY, "Content-Type": "video/mp4", "x-upsert": "true",
                     "Cache-Control": "max-age=31536000", "Content-Length": str(size)})
        with urllib.request.urlopen(req, timeout=3600) as r:
            return r.status

def run(n, ids, man):
    key = f"{n:02d}"
    if key in man: print(f"ep{key}: already done", flush=True); return
    os.makedirs(WORK, exist_ok=True)
    src, out = f"{WORK}/ep{key}_src.mp4", f"{WORK}/s1-ep{key}.mp4"
    t0 = time.time()
    subprocess.run(["gdrive", "readonly", "download", ids[n], "--out", src], check=True, capture_output=True)
    sec = duration(src); t1 = time.time()
    print(f"ep{key}: downloaded {os.path.getsize(src)/1e6:.0f} MB, runtime {human(sec) if sec else '?'} ({t1-t0:.0f}s)", flush=True)
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", src, "-vf", "scale=-2:720", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
                    "-movflags", "+faststart", out], check=True)
    t2 = time.time(); size = os.path.getsize(out)
    print(f"ep{key}: encoded {size/1e6:.0f} MB ({t2-t1:.0f}s)", flush=True)
    status = upload(out, f"video/s1-ep{key}.mp4")
    man[key] = {"object": f"video/s1-ep{key}.mp4", "bytes": size, "seconds": sec, "duration": human(sec) if sec else None, "http": status}
    save(man)
    for p in (src, out):
        try: os.remove(p)
        except OSError: pass
    print(f"ep{key}: uploaded http {status} (total {time.time()-t0:.0f}s)", flush=True)

if __name__ == "__main__":
    a = sys.argv[1]
    lo, hi = (map(int, a.split("-")) if "-" in a else (int(a), int(a)))
    ids, man = drive_ids(), load()
    for n in range(lo, hi + 1):
        try: run(n, ids, man)
        except Exception as e: print(f"ep{n:02d}: FAILED {type(e).__name__}: {e}", flush=True)
    print("done", sorted(man), flush=True)
