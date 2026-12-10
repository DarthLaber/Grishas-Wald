"""Prüft, ob alle Spieldateien im Offline-Speicher (sw.js → FILES) stehen und in index.html eingebunden sind.
Aufruf im Projektordner:  python3 tools/check_files.py"""
import os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sw = open(os.path.join(root, 'sw.js'), encoding='utf-8').read()
idx = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
listed = set(f[2:] for f in re.findall(r"'(\./[^']+)'", sw) if f != './')
# Eigene Bilder stehen nicht direkt in sw.js, sondern in js/data/images.js (IMAGE_FILES)
imgjs = open(os.path.join(root, 'js', 'data', 'images.js'), encoding='utf-8').read()
listed |= set(f[2:] for f in re.findall(r"'(\./img/[^']+)'", imgjs))
on_disk = set()
for d in ['js', 'css', 'icons', 'img']:
    for base, _, files in os.walk(os.path.join(root, d)):
        for f in files:
            if d == 'img' and not f.lower().endswith('.png'):
                continue  # z. B. LIESMICH.md
            on_disk.add(os.path.relpath(os.path.join(base, f), root).replace(os.sep, '/'))
on_disk |= {'index.html', 'manifest.webmanifest'}
ok = True
if subprocess.run([sys.executable, os.path.join(root, 'tools', 'images.py'), '--pruefen']).returncode:
    ok = False
for f in sorted(on_disk - listed):
    print('FEHLT in sw.js FILES:', f); ok = False
for f in sorted(listed - on_disk):
    print('In sw.js, aber nicht vorhanden:', f); ok = False
scripts = re.findall(r'<script src="([^"]+)"', idx)
for f in sorted(x for x in on_disk if x.endswith('.js') and x not in scripts):
    print('Nicht in index.html eingebunden:', f); ok = False
print('Alles in Ordnung.' if ok else 'Bitte korrigieren.'); sys.exit(0 if ok else 1)
