#!/usr/bin/env python3
"""Export the approved VectorCraft app icon and its macOS eyes-only template."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'assets'
ICONS = ROOT / 'src-tauri' / 'icons'
SVG = 'http://www.w3.org/2000/svg'


def export(cli, source, outputs, scale=1):
    command = [cli, 'run', '--in', str(source), '--scale', str(scale)]
    for output in outputs:
        command.extend(['--export', str(output)])
    result = subprocess.run(command, check=True, capture_output=True, text=True)
    for line in result.stdout.splitlines():
        if (json.loads(line).get('result') or {}).get('warnings'):
            raise RuntimeError(line)


def tray_template():
    """Keep the approved eye contours, with transparent pupil cutouts."""
    source = ET.parse(ART / 'icon-refined.svg')
    ET.register_namespace('', SVG)

    def tag(name):
        return f'{{{SVG}}}{name}'

    tray = ET.Element(tag('svg'), {
        'width': '24', 'height': '18', 'viewBox': '160 176 704 528',
    })
    ET.SubElement(tray, tag('title')).text = 'Lurkn — approved eyes, macOS template'
    definitions = ET.SubElement(tray, tag('defs'))
    for side in ['left', 'right']:
        eye = source.find(f".//{tag('g')}[@id='{side}-eye']")
        if eye is None or len(eye) != 2:
            raise ValueError(f'Expected an eye outline and pupil in {side}-eye')
        outline, pupil = (path.attrib['d'] for path in eye)
        clip = ET.SubElement(definitions, tag('clipPath'), {'id': f'{side}-outline'})
        ET.SubElement(clip, tag('path'), {'d': outline})
        ET.SubElement(tray, tag('path'), {
            'd': f'{outline} {pupil}', 'fill': '#000000', 'fill-rule': 'evenodd',
            'clip-path': f'url(#{side}-outline)',
        })
    ET.indent(tray)
    ET.ElementTree(tray).write(ART / 'tray-template.svg', encoding='unicode')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--vectorcraft-cli', default='vectorcraft-cli')
    cli = parser.parse_args().vectorcraft_cli

    # The native file is authoritative; regenerating never rewrites manual edits.
    source = ART / 'icon-refined.vectorcraft'
    export(cli, source, [ART / 'icon-refined.svg', ART / 'icon-refined.png', ART / 'icon.png'])
    with tempfile.TemporaryDirectory(prefix='lurkn-icons-') as temporary:
        work = Path(temporary)
        subprocess.run([
            'node', str(ROOT / 'node_modules/@tauri-apps/cli/tauri.js'),
            'icon', str(ART / 'icon.png'), '--output', str(work),
        ], cwd=ROOT, check=True, capture_output=True, text=True)
        for name in ['32x32.png', '64x64.png', '128x128.png', '128x128@2x.png', 'icon.png', 'icon.ico', 'icon.icns']:
            shutil.copyfile(work / name, ICONS / name)
    for size in [16, 48]:
        export(cli, source, [ICONS / f'{size}x{size}.png'], size / 1024)
    shutil.copyfile(ICONS / '32x32.png', ROOT / 'public/icon.png')

    tray_template()
    export(cli, ART / 'tray-template.svg', [ART / 'tray-template.vectorcraft', ICONS / 'tray-template.png'], 2)
    print('Exported the approved app icon for all platforms and the macOS template.')


if __name__ == '__main__':
    main()
