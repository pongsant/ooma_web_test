#!/usr/bin/env python3
"""Copy the current MANEKO static site into this repo's GitHub Pages root."""
from pathlib import Path
import json
import hashlib
import re
from urllib.parse import urlsplit
import shutil

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'maneko-demo' / 'dist'
MANIFEST = ROOT / '.github-pages-export.json'


def prepare():
    if not (SOURCE / 'index.html').is_file():
        raise SystemExit('Missing maneko-demo/dist/index.html. Restore the local site source first.')
    files = sorted(p for p in SOURCE.rglob('*') if p.is_file())
    if any(p.is_symlink() or any(part.startswith('.') for part in p.relative_to(SOURCE).parts) for p in files):
        raise SystemExit('Unexpected hidden or symbolic-link source file. Export stopped.')
    current = {p.relative_to(SOURCE).as_posix() for p in files}
    previous = set(json.loads(MANIFEST.read_text())['files']) if MANIFEST.exists() else set()
    # Only remove files previously created by this exporter, never repository metadata.
    for name in previous - current:
        target = ROOT / name
        if target.resolve().is_relative_to(ROOT) and not any(part.startswith('.') for part in Path(name).parts):
            if target.is_file():
                target.unlink()
    for source in files:
        target = ROOT / source.relative_to(SOURCE)
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix == '.html':
            def version_asset(match):
                asset_path = match.group(2)
                asset = source.parent / asset_path
                if urlsplit(asset_path).scheme or not asset.is_file():
                    return match.group(0)
                digest = hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
                return match.group(1) + asset_path + '?v=' + digest + match.group(3)
            html = re.sub(r'((?:href|src)=")([^"?#]+\.(?:css|js))(?:\?[^">]*)?(")', version_asset, source.read_text())
            target.write_text(html)
        else:
            shutil.copy2(source, target)
    (ROOT / '.nojekyll').touch()
    MANIFEST.write_text(json.dumps({'source': 'maneko-demo/dist', 'files': sorted(current)}, indent=2) + '\n')
    print('Prepared {} website files for GitHub Pages at main / (root).'.format(len(files)))


if __name__ == '__main__':
    prepare()
