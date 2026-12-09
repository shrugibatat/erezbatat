#!/usr/bin/env python3
"""Short-address stubs (e.g. /smbrec/) redirect to a real page. WhatsApp reads the
STUB's preview tags, so each stub's description/og/twitter tags must match its
target page. This copies every tag's content from the target (first occurrence).
Runs automatically from the git pre-commit hook. Usage: sync_stub_meta.py [--check]"""
import re, sys, pathlib, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
TAG = re.compile(r'<meta (name|property)="([^"]+)" content="([^"]*)"')
changed = []
for stub in root.glob('*/index.html'):
    s = stub.read_text(encoding='utf-8')
    m = re.search(r'http-equiv="refresh" content="0; url=(/[^"]*)"', s)
    if not m: continue
    tgt = root / m.group(1).strip('/') / 'index.html'
    if not tgt.exists(): continue
    first = {}
    for k, key, val in TAG.findall(tgt.read_text(encoding='utf-8')):
        if key != "robots": first.setdefault(key, val)
    new = TAG.sub(lambda x: f'<meta {x.group(1)}="{x.group(2)}" content="{first.get(x.group(2), x.group(3))}"', s)
    if new != s:
        stub.write_text(new, encoding='utf-8'); changed.append(str(stub.relative_to(root)))
for c in changed: print('synced', c)
if '--check' not in sys.argv and changed:
    subprocess.run(['git', '-C', str(root), 'add', *changed])
