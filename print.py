from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright
from pathlib import Path
import fitz
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 p=b.new_page()
 p.route('http://localhost/**',lambda route:route.fulfill(path='Theory.html',content_type='text/html'))
 p.goto('http://localhost/')
 p.add_style_tag(content=""".paperPics{display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:14px;line-height:1.5;margin-bottom:20px}.paperPics svg{display:block;width:100%;height:178px;margin-bottom:8px}.paperPics b{font-size:16px;color:#006153}.roadPairs svg{height:93px}@page{size:A4;margin:12mm 13mm 15mm;@bottom-center{content:counter(page);font:12px Readex;color:#276353}}body{background:white;font-size:16px;line-height:1.6;-webkit-print-color-adjust:exact}section{break-before:page}section:first-of-type{break-before:auto}section>.row{color:#076554;border-bottom:2px solid #076554;padding-bottom:7px}h1{font-size:29px;margin:12px 0 16px}article{display:grid;grid-template-columns:170px 1fr;gap:18px;align-items:center;padding:10px 0;border-top:1px solid #ceddd8;min-height:119px}.cue{padding:0;border:0;font-size:14px;line-height:1.45}.cue b{font-size:14px}.compare td,.compare th{height:auto;padding:5px;font-size:15px}.compare{margin:8px 0;padding:8px 14px}.difference{font-size:15px;padding:10px 13px}.links a{font-size:15px!important;margin:0!important;padding:8px 0!important}article b,h3{color:#006153;font-size:18px}aside{margin-top:17px;background:#fcf2d7;padding:14px;border-radius:12px}.stage{min-height:0;height:94px;margin:0;border-radius:12px}.stage img,.stage svg,.stage svg.scene{height:94px;width:100%;object-fit:contain}.tiny svg,.tiny img{max-height:51px}.card{margin:0;padding:14px;font-size:15px}.grid{gap:11px}article.card{display:block;min-height:0;padding:9px 14px;font-size:15px;line-height:1.52}article.card h3{font-size:16px;margin:0 0 3px}.card h3{margin:0 0 5px}.card svg{margin:12px 0}.links a{border-bottom:1px solid #cfdfd9;padding:13px 0}td{height:82px;font-size:16px}""")
 p.add_style_tag(content="""article,.difference,.grid>.card{break-inside:avoid}.printIdea{font-size:15px;line-height:1.55}section .sourceHint{font-size:13px}""")
 p.add_style_tag(content="""
 .toc h1{display:inline-block;margin:8px 0 8px 26px;font-size:26px}
 .toc a,.backIndex{color:#006153;text-decoration:underline;text-underline-offset:4px}
 .toc h3{margin:7px 0 2px;background:#e9f4ec;color:#123e38;font-size:17px;line-height:34px;padding:0 10px}
 .toc a.tocRow{display:flex;align-items:center;gap:10px;text-decoration:none;color:#123e38;font-size:16px;height:32px;padding:0 10px}
 .tocRow i{flex:1;border-bottom:1px dotted #99b5a8}
 .tocRow b{color:#006153}
 .printIdea .stage:has(.slopeParking),.printIdea .stage svg.slopeParking{height:161px;max-height:161px}
 """)
 p.evaluate("document.fonts.ready")
 p.evaluate('()=>{' +Path('print.js').read_text()+'}')
 p.evaluate("document.fonts.ready")
 expected=p.evaluate("document.querySelectorAll('section').length")
 print('sheets',expected)
 outline=p.evaluate("bookOutline")
 pdf=p.pdf(print_background=True,prefer_css_page_size=True)
d=fitz.open(stream=pdf,filetype='pdf')
assert len(d)==expected, 'A sheet overflowed. Reflow before publishing the index.'
d.set_toc(outline)
# Validate the native PDF link destinations, not just the source anchors.
targets=[link['page']+1 for page in [d[0],d[1]] for link in page.get_links()[1:]]
assert targets==[page for _,title,page in outline[1:] if not title.startswith('الفصل ')]
assert all(any(link.get('page') in [0,1] for link in page.get_links()) for page in d)
assert len([title for level,title,_ in outline if level==2])==36
d.save('Theory.pdf',garbage=3,deflate=True)
print('pages',len(d),[i+1 for i,p in enumerate(d) if len(p.get_text())<160])
for i in [0,1,2,3,9,12,27,28,29,35]:d[i].get_pixmap(matrix=fitz.Matrix(.70,.70)).save(str(ARTIFACTS / f'v{i}.png'))
