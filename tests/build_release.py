"""Build a clean theme ZIP using the release gate's explicit file set.

Developer tool only; no build step is required to install or use the theme.
"""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

from release_check import ROOT, release_paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    paths = release_paths()
    for path in paths:
        if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(ROOT):
            parser.error(f'Missing, symlinked, or external release input: {path.name}')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    manifest = []
    with zipfile.ZipFile(args.output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in paths:
            name = 'htmxpress/' + path.relative_to(ROOT).as_posix()
            data = path.read_bytes()
            info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, data)
            manifest.append({'path': name, 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
    with zipfile.ZipFile(args.output) as archive:
        if archive.testzip() is not None:
            raise RuntimeError('Built archive failed integrity verification')
    result = {'archive': str(args.output), 'sha256': hashlib.sha256(args.output.read_bytes()).hexdigest(), 'files': manifest}
    manifest_path = args.output.with_suffix('.manifest.json')
    manifest_path.write_text(json.dumps(result, indent=2) + '\n')
    print(json.dumps({'archive': str(args.output), 'sha256': result['sha256'], 'file_count': len(manifest), 'manifest': str(manifest_path)}, indent=2))


if __name__ == '__main__':
    main()
