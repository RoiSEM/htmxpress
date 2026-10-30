"""Rebuild the pinned Anime.js runtime. Developer-only; installation needs no build.

Requires esbuild 0.25.12 installed outside the theme. Downloads only the pinned npm
archive, verifies its SHA-512, and bundles animate/stagger into a browser global.
"""
import argparse
import base64
import hashlib
import io
from pathlib import Path
import subprocess
import tarfile
import tempfile
import urllib.request

VERSION = '4.5.0'
INTEGRITY = 'NQimYX+lz8WaXonGS9zVVoviCIAjONeJayxacUditaivYLqyXgGjFKjuyl0aUUhFKm5MriX9ty1TGovNzoJQWA=='
ROOT = Path(__file__).resolve().parent.parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--esbuild', required=True, type=Path)
    parser.add_argument('--scratch', required=True, type=Path)
    args = parser.parse_args()
    version = subprocess.check_output([str(args.esbuild), '--version'], text=True).strip()
    if version != '0.25.12':
        parser.error('Use esbuild 0.25.12 for reproducible output')
    url = f'https://registry.npmjs.org/animejs/-/animejs-{VERSION}.tgz'
    data = urllib.request.urlopen(url, timeout=30).read()
    if base64.b64encode(hashlib.sha512(data).digest()).decode() != INTEGRITY:
        raise RuntimeError('Anime.js archive integrity mismatch')
    destination = ROOT / 'assets/vendor/animejs'
    destination.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.scratch) as directory:
        work = Path(directory)
        with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as archive:
            for member in archive.getmembers():
                target = work / member.name
                if not target.resolve().is_relative_to(work.resolve()) or not member.isfile():
                    if member.isdir():
                        continue
                    raise RuntimeError('Unsafe archive member')
                target.parent.mkdir(parents=True, exist_ok=True)
                stream = archive.extractfile(member)
                if stream is None:
                    raise RuntimeError('Archive file has no data')
                target.write_bytes(stream.read())
        entry = work / 'entry.js'
        entry.write_text("export { animate } from './package/dist/modules/animation/index.js';\nexport { stagger } from './package/dist/modules/utils/stagger.js';\n")
        banner = f'/*! Anime.js {VERSION} | Copyright (c) 2025 Julian Garnier | MIT | See LICENSE.md */'
        for suffix, options in [('.js', []), ('.min.js', ['--minify'])]:
            subprocess.run([str(args.esbuild), 'entry.js', '--bundle', '--format=iife', '--global-name=HTMXPressAnime', '--target=es2020', '--legal-comments=inline', '--banner:js=' + banner, '--outfile=' + str(destination / ('anime-core' + suffix)), *options], check=True, cwd=work)
        (destination / 'LICENSE.md').write_bytes((work / 'package/LICENSE.md').read_bytes())
    print('Verified npm SHA-512; built Anime.js ' + VERSION)


if __name__ == '__main__':
    main()
