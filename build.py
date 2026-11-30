"""Build a single self-contained HTML file from index.html + css/ + js/.

    python build.py            -> dist/antikat-market.html

The single file opens by double-click and can be sent as one attachment.

When releasing, bump the ?v= stamp on every link in index.html (and CACHE in sw.js)
so browsers and the GitHub Pages cache never mix old and new files.
"""
import os, re

ROOT = os.path.dirname(os.path.abspath(__file__))


def read(rel):
    rel = rel.split('?')[0]  # links carry a ?v= release stamp
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()


def main():
    html = read('index.html')
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + read(m.group(1)) + '</style>', html)
    scripts = re.findall(r'<script src="([^"]+)"></script>', html)
    bundle = '\n'.join(read(src) for src in scripts)
    first = True

    def repl(m):
        nonlocal first
        if first:
            first = False
            return '<script>\n' + bundle + '</script>'
        return ''

    html = re.sub(r'<script src="[^"]+"></script>\n?', repl, html)
    os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
    out = os.path.join(ROOT, 'dist', 'antikat-market.html')
    with open(out, 'w', encoding='utf-8', newline='') as f:
        f.write(html)
    print(f'{out}  ({len(html.encode("utf-8")) // 1024} KB, {len(scripts)} scripts)')


if __name__ == '__main__':
    main()
