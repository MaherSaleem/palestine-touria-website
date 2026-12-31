from pathlib import Path
import argparse

parser=argparse.ArgumentParser(description="Package the site and book for a static host")
parser.add_argument("--output",type=Path,default=Path("dist"))
dest=parser.parse_args().output
dest.mkdir(parents=True,exist_ok=True)
html=Path('Theory.html').read_text()
assert '<html lang="ar"' in html and 'dir="rtl"' in html
download = """<a class="bookDownload" href="Theory.pdf" download="Theory.pdf">
<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>
<span>نزّل كتاب الدراسة PDF</span></a>"""
preview = '<a class="primary wide" href="Theory.pdf" target="_blank" rel="noopener">افتح نسخة الطباعة PDF</a>'
assert html.count('<!--downloadbook-->') == html.count('<!--printlink-->') == 1
html = html.replace('<!--downloadbook-->', download).replace('<!--printlink-->', preview + download)
(dest/'index.html').write_text(html)
(dest/'Theory.pdf').write_bytes(Path('Theory.pdf').read_bytes())
