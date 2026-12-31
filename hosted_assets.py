"""Package only the hosted app. Never edit the portable release in dist/."""
from hashlib import sha256
from pathlib import Path
import base64
import json


def asset(root, name, text):
    data = text.encode('utf-8')
    (root/name).write_bytes(data)
    # Stable paths also resolve for visitors holding a cached homepage.
    return name+'?v='+sha256(data).hexdigest()[:16]


def split_bundle(html, root, images):
    # Split only the outer document. Some SVG templates contain their own styles.
    head, style, rest = html.partition('<style>')
    css, end_style, body = rest.partition('</style>')
    body, script, rest = body.partition('<script>')
    js, end_script, tail = rest.rpartition('</script>')
    assert style and end_style and script and end_script and tail.strip() == '</body></html>'
    for weight in (400,700):
        file = Path('assets')/f'{weight}.ttf'
        embedded = 'data:font/ttf;base64,'+base64.b64encode(file.read_bytes()).decode()
        assert css.count(embedded)==1
        css = css.replace(embedded, file.name)
    prefix, marker, table = js.partition(',pics=')
    assert marker
    pics, end = json.JSONDecoder().raw_decode(table)
    assert len(pics)==145
    for k in range(1,len(pics)):
        # draw.js uses the original priority signs inside two diagrams.
        if k not in (63,64) and images[f'sign-{k}']['src'].startswith('data:image/svg+xml'):
            pics[k]=''
    js = prefix+marker+json.dumps(pics)+table[end:]
    assert body.startswith('</head><body>')
    stylesheet = asset(root,'course.css',css)
    bundle = asset(root,'course.js',js)
    return (head+f'<link rel="stylesheet" href="{stylesheet}">'
            +f'<script defer src="{bundle}"></script>'+body+tail)
