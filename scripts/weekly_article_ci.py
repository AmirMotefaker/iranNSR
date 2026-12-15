#!/usr/bin/env python3
"""نسخه CI: انتشار مقاله هفتگی — در GitHub Actions اجرا می‌شود.
مقاله‌های در صف (scripts/kb/aNN.js با pubDate آینده) را به ترتیب منتشر می‌کند:
pubDate = شنبه جاری، سپس ژنراتورها را اجرا می‌کند. کامیت/پوش را workflow انجام می‌دهد.
مقاله‌های جدید باید از قبل در مخزن باشند (صف topics_queue)."""
import sys, os, subprocess, re
from datetime import datetime, timedelta

ROOT = '/home/z/my-project/iranNSR'   # در CI: $GITHUB_WORKSPACE
if not os.path.isdir(os.path.join(ROOT, 'assets')):
    ROOT = os.environ.get('GITHUB_WORKSPACE', '.')
os.chdir(ROOT)

utc_now = datetime.utcnow()
tehran = utc_now + timedelta(hours=3, minutes=30)
days_to_sat = (5 - tehran.weekday()) % 7
sat = tehran + timedelta(days=days_to_sat)
sat_str = sat.strftime('%Y-%m-%d')
sat_fa = f"{sat.year-621}/{sat.month}/{sat.day}"
print(f"[weekly-ci] publication Saturday: {sat_str}")

kb_dir = os.path.join(ROOT, 'scripts', 'kb')
if not os.path.isdir(kb_dir):
    print("[weekly-ci] ERROR: scripts/kb not found"); sys.exit(1)

pending, live = [], []
for i in range(1, 40):
    p = os.path.join(kb_dir, f'a{i:02d}.js')
    if not os.path.exists(p):
        continue
    src = open(p).read()
    m = re.search(r'pubDate:\s*"(\d{4}-\d{2}-\d{2})"', src)
    if not m:
        continue
    (live if m.group(1) <= sat_str else pending).append((p, m.group(1)))

print(f"[weekly-ci] live: {len(live)} | pending: {len(pending)}")
if not pending:
    print("[weekly-ci] No pending article — nothing to publish this week.")
    sys.exit(0)

target, old_date = pending[0]
src = open(target).read()
src = re.sub(r'pubDate:\s*"\d{4}-\d{2}-\d{2}"', f'pubDate: "{sat_str}"', src)
src = re.sub(r'date:\s*"[^"]+"', f'date: "{sat_fa}"', src)
open(target, 'w').write(src)
print(f"[weekly-ci] published: {os.path.basename(target)} ({old_date} → {sat_str})")

for cmd in [
    ['node', 'scripts/gen_pages.js'],
    ['node', 'scripts/gen_kb.js'],
    ['node', 'scripts/gen_seo.js']
]:
    r = subprocess.run(cmd, capture_output=True, text=True)
    print('$', ' '.join(cmd), '→', r.returncode)
    if r.returncode != 0:
        print(r.stderr[:800]); sys.exit(1)
print("[weekly-ci] regeneration DONE")
