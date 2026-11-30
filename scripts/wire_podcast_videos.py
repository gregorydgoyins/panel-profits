#!/usr/bin/env python3
"""Point app/podcasts/page.tsx at the Supabase videos listed in scripts/podcast_video_manifest.json and fill real runtimes."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
man = json.load(open(os.path.join(ROOT, "scripts", "podcast_video_manifest.json")))
p = os.path.join(ROOT, "app", "podcasts", "page.tsx"); s = open(p, encoding="utf8").read()
n = 0
for key, v in sorted(man.items()):
    ep = f"ep-{key}"
    m = re.search(r'(id: "%s",.*?)(\n    driveFileId: "[^"]+",)' % ep, s, re.S)
    if not m or "videoFile:" in s[m.start():m.end() + 200]:
        continue
    s = s[:m.end()] + f'\n    videoFile: podcastVideoUrl("s1-ep{key}.mp4"),' + s[m.end():]
    n += 1
    if v.get("duration"):   # fill runtime where it is empty
        blk_start = s.rfind(f'id: "{ep}"', 0, m.end())
        s = re.sub(r'(id: "%s",.*?duration: )""' % ep, r'\g<1>"%s"' % v["duration"], s, count=1, flags=re.S)
open(p, "w", encoding="utf8").write(s)
print("wired", n, "episodes")
