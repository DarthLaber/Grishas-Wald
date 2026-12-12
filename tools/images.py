"""EIGENE BILDER einbinden.
Legt man PNG-Dateien in den Ordner img/ (siehe img/LIESMICH.md), schreibt dieses Skript die Liste
js/data/images.js neu. Danach kennt das Spiel die Bilder und der Offline-Speicher lädt sie mit.

Aufruf im Projektordner:
  python3 tools/images.py               Liste neu schreiben + Bilder prüfen
  python3 tools/images.py --verkleinern zu große Bilder auf die Höchstgröße verkleinern (braucht Pillow)
  python3 tools/images.py --freistellen weißen Hintergrund bei Figuren/Symbolen durchsichtig machen
                                        und leeren Rand abschneiden (braucht Pillow)
  python3 tools/images.py --namen       alle erlaubten Dateinamen mit empfohlener Größe zeigen
  python3 tools/images.py --pruefen     nur prüfen, ob images.js aktuell ist (für check_files.py)
"""
import os, re, sys, unicodedata

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(root, 'img')
OUT = os.path.join(root, 'js', 'data', 'images.js')
R = 2  # Empfehlung: doppelte Auflösung der Grundgröße (wie die gezeichneten Figuren)


def sprite_sizes():
    """Name -> (Breite, Höhe) in Grundpixeln, aus js/gfx/sprites.js gelesen."""
    s = open(os.path.join(root, 'js', 'gfx', 'sprites.js'), encoding='utf-8').read()
    s = s[s.index('const SPRITES='):]
    sizes = {k: (int(w), int(h)) for k, w, h in re.findall(r'(\w+):\{W:(\d+),H:(\d+)', s)}
    sizes.update({k: (32, 32) for k in re.findall(r'(\w+):flameS\(', s)})
    sizes.update({k: (16, 16) for k in re.findall(r'(\w+):(?:gemS|heartS)\(', s)})
    for k, base in re.findall(r"(\w+):recol\('(\w+)'", s):
        if base in sizes:
            sizes[k] = sizes[base]
    return sizes


def enemy_sizes(sizes):
    """Gegnername -> Größe der Ersatzfigur. Eigene Gegnerbilder heißen wie der Gegner, z. B. „Kleiner Drache.png“."""
    s = open(os.path.join(root, 'js', 'data', 'enemies.js'), encoding='utf-8').read()
    out = {}
    for name, spr in re.findall(r"n: '([^']+)'[^\n]*?spr: '(\w+)'", s):
        if spr in sizes:
            out[name] = sizes[spr]
    return out


nfc = lambda t: unicodedata.normalize('NFC', t)  # Umlaute vom Mac (zerlegt) wie normale behandeln


def card_ids():
    s = open(os.path.join(root, 'js', 'data', 'cards.js'), encoding='utf-8').read()
    s = s[s.index('const CARDS'):s.index('const MODS')]
    return set(re.findall(r'^\s+(\w+):\s*\{\s*n:', s, re.M))


def target(kind, name, sizes):
    """Empfohlene Größe und Höchstgröße (Breite, Höhe) in Pixeln."""
    if kind == 'karten':
        return (144, 72), (288, 144)
    if kind == 'hintergrund':
        return (600, 1300), (1200, 2600)
    w, h = sizes.get(name, (32, 32))
    return (w * R, h * R), (w * 4, h * 4)


def scan():
    """Findet alle Bilder. Ergebnis: Liste (art, name, pfad)."""
    found = []
    for kind in ('figuren', 'symbole', 'karten'):
        d = os.path.join(IMG, kind)
        if os.path.isdir(d):
            for f in sorted(os.listdir(d)):
                if f.lower().endswith('.png'):
                    found.append((kind, nfc(f[:-4]), f'img/{kind}/{f}'))
    if os.path.isfile(os.path.join(IMG, 'hintergrund.png')):
        found.append(('hintergrund', 'hintergrund', 'img/hintergrund.png'))
    return found


def render(found):
    fig = {n: p for k, n, p in found if k in ('figuren', 'symbole')}
    cards = {n: p for k, n, p in found if k == 'karten'}
    bg = next((p for k, n, p in found if k == 'hintergrund'), None)
    js = lambda d: '{' + ', '.join(f"'{n}': '{p}'" for n, p in sorted(d.items())) + '}'
    files = ', '.join(f"'./{p}'" for _, _, p in found)
    return ('/* EIGENE BILDER. Diese Datei wird von tools/images.py geschrieben – nicht von Hand ändern.\n'
            '   Anleitung: img/LIESMICH.md */\n'
            f'var IMAGES = {{\n  figuren: {js(fig)},\n  karten: {js(cards)},\n'
            f"  hintergrund: {repr(bg) if bg else 'null'}\n}};\n"
            '/* Für den Offline-Speicher (sw.js) */\n'
            f'var IMAGE_FILES = [{files}];\n')


def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return int.from_bytes(head[16:20], 'big'), int.from_bytes(head[20:24], 'big')


def freistellen(full):
    """Macht zusammenhängendes Weiß vom Bildrand aus durchsichtig und schneidet leeren Rand ab.
    Helle Stellen mitten in der Figur bleiben erhalten. True, wenn etwas geändert wurde."""
    from PIL import Image, ImageDraw
    im = Image.open(full).convert('RGBA')
    w, h = im.size
    changed = False
    for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        r, g, b, a = im.getpixel(xy)
        if a > 200 and min(r, g, b) > 225:  # Ecke ist (fast) weiß und undurchsichtig
            ImageDraw.floodfill(im, xy, (0, 0, 0, 0), thresh=40)
            changed = True
    box = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    if box and box != (0, 0, w, h):
        im = im.crop(box)
        changed = True
    if changed:
        im.save(full, optimize=True)
    return changed


def main():
    args = sys.argv[1:]
    sizes, cards = sprite_sizes(), card_ids()
    sizes.update(enemy_sizes(sizes))
    if '--namen' in args:
        print('Figuren und Symbole (img/figuren/ bzw. img/symbole/), empfohlene Größe:')
        for n, (w, h) in sorted(sizes.items(), key=lambda x: (-x[1][0], x[0])):
            print(f'  {n}.png  {w * R}×{h * R}')
        print('Karten (img/karten/), empfohlen 144×72:')
        print('  ' + ', '.join(f'{c}.png' for c in sorted(cards)))
        print('Hintergrund: img/hintergrund.png, empfohlen 600×1300')
        return 0
    found = scan()
    text = render(found)
    if '--pruefen' in args:
        cur = open(OUT, encoding='utf-8').read() if os.path.isfile(OUT) else ''
        if cur != text:
            print('js/data/images.js ist nicht aktuell: bitte  python3 tools/images.py  ausführen.')
            return 1
        return 0
    ok = True
    for kind, name, path in found:
        full = os.path.join(root, path)
        if kind in ('figuren', 'symbole') and name not in sizes:
            print(f'Unbekannter Name: {path} (erlaubte Namen: python3 tools/images.py --namen)'); ok = False
        if kind == 'karten' and name not in cards:
            print(f'Unbekannte Karte: {path} (Dateiname = Karten-ID aus js/data/cards.js)'); ok = False
        if '--freistellen' in args and kind in ('figuren', 'symbole'):
            try:
                if freistellen(full):
                    print(f'Freigestellt: {path}')
            except ImportError:
                print('Zum Freistellen fehlt Pillow:  pip install pillow'); return 1
        size = png_size(full)
        if not size:
            print(f'Keine echte PNG-Datei: {path}'); ok = False; continue
        rec, mx = target(kind, name, sizes)
        kb = os.path.getsize(full) // 1024
        if size[0] > mx[0] or size[1] > mx[1]:
            if '--verkleinern' in args:
                try:
                    from PIL import Image
                except ImportError:
                    print('Zum Verkleinern fehlt Pillow:  pip install pillow'); return 1
                im = Image.open(full)
                im.thumbnail(mx, Image.LANCZOS)
                im.save(full, optimize=True)
                print(f'Verkleinert: {path} {size[0]}×{size[1]} → {im.size[0]}×{im.size[1]}')
            else:
                print(f'Sehr groß: {path} ist {size[0]}×{size[1]} (empfohlen {rec[0]}×{rec[1]}). '
                      'Verkleinern mit:  python3 tools/images.py --verkleinern')
        elif kb > 300:
            print(f'Hinweis: {path} hat {kb} KB – das verlangsamt das erste Laden.')
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(text)
    print(f'{len(found)} eigene Bilder eingetragen in js/data/images.js.')
    if not ok:
        print('Bitte die Dateinamen oben korrigieren.')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
