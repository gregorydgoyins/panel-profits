#!/usr/bin/env python3
"""Upload tracked audio/video from panel-profits/public to Supabase Storage (public buckets).
Usage: python3 scripts/upload_media_to_supabase.py   (reads .env.local; never prints keys)
Mapping: public/audio/podcasts/<f> -> bucket 'podcasts' / <f>
         public/media/<f>          -> bucket 'video-reels' / site/<f>
"""
import os, subprocess, sys, json, mimetypes, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env = {}
for ln in open(os.path.join(ROOT, ".env.local"), encoding="utf8"):
    if "=" in ln and not ln.lstrip().startswith("#"):
        k, v = ln.rstrip("\n").split("=", 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
URL, KEY = env["NEXT_PUBLIC_SUPABASE_URL"], env["SUPABASE_SERVICE_ROLE_KEY"]
EXT = (".m4a", ".mp3", ".mp4", ".webm", ".wav")
files = subprocess.run(["git", "ls-files", "public/audio/podcasts", "public/media"], cwd=ROOT, capture_output=True, text=True).stdout.split("\n")
results = {}
for f in [x for x in files if x.lower().endswith(EXT)]:
    if f.startswith("public/audio/podcasts/"):
        bucket, obj = "podcasts", f[len("public/audio/podcasts/"):]
    else:
        bucket, obj = "video-reels", "site/" + f[len("public/media/"):]
    path = os.path.join(ROOT, f)
    size = os.path.getsize(path)
    ctype = {".m4a": "audio/mp4", ".mp4": "video/mp4"}.get(os.path.splitext(f)[1].lower()) or mimetypes.guess_type(f)[0] or "application/octet-stream"
    req = urllib.request.Request(f"{URL}/storage/v1/object/{bucket}/{obj}", data=open(path, "rb"), method="POST",
                                 headers={"Authorization": f"Bearer {KEY}", "apikey": KEY, "Content-Type": ctype, "x-upsert": "true",
                                          "Cache-Control": "max-age=31536000", "Content-Length": str(size)})
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            results[f] = ("ok", bucket, obj, size)
    except urllib.error.HTTPError as e:
        results[f] = ("fail", e.code, e.read()[:160].decode("utf8", "ignore"), size)
    print(results[f][0], f, size, flush=True)
json.dump(results, open(os.path.join(ROOT, "scripts", "media_upload_result.json"), "w"), indent=1)
print("done", sum(1 for v in results.values() if v[0] == "ok"), "ok", sum(1 for v in results.values() if v[0] != "ok"), "failed")
