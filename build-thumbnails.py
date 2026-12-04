from pathlib import Path
import json, re, hashlib, sys
try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit('Install Pillow first: python -m pip install Pillow')
root = Path(__file__).resolve().parent
rows = json.loads((root/'画/gallery.json').read_text(encoding='utf-8-sig'))
paths = {r['src'] for r in rows if 'src' in r}
paths.update(re.findall(r'data-original="(汉/[^\"]+)"', (root/'index.html').read_text(encoding='utf-8-sig')))
mapping = {}; original_bytes = preview_bytes = 0; failures = []
for rel in sorted(paths):
    try:
        source = (root/rel).resolve()
        if not source.is_relative_to(root): raise ValueError('invalid path')
        key = hashlib.sha256(rel.encode('utf-8')).hexdigest()[:24]
        target = root/'thumbnails'/f'{key}.webp'; target.parent.mkdir(exist_ok=True)
        with Image.open(source) as im:
            im = ImageOps.exif_transpose(im)
            im.thumbnail((640, 800), Image.Resampling.LANCZOS)
            im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
            im.save(target, 'WEBP', quality=83, method=5)
        if target.stat().st_size < source.stat().st_size:
            mapping[rel] = target.relative_to(root).as_posix()
            original_bytes += source.stat().st_size; preview_bytes += target.stat().st_size
        else: target.unlink()
    except Exception as e:
        failures.append(rel); print(f'Skipped: {rel}: {e}')
(root/'js/thumbnail-map.js').write_text('window.PICOFFEE_THUMBNAILS = '+json.dumps(mapping,ensure_ascii=True,indent=2)+';\n', encoding='utf-8')
print(f'Optimized: {len(mapping)}/{len(paths)}; original: {original_bytes/1024/1024:.2f} MB; previews: {preview_bytes/1024/1024:.2f} MB')
print('Missing or failed:',len(failures))
