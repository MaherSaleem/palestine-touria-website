"""Validate the Pages sitemap locally, or probe its public delivery with --live."""
import argparse
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
import gzip

BASE = 'https://mahersaleem.github.io/palestine-touria-website/'
NS = {'s':'http://www.sitemaps.org/schemas/sitemap/0.9',
      'i':'http://www.google.com/schemas/sitemap-image/1.1'}


def validate(content):
    assert 0 < len(content) <= 50 * 1024**2
    root = ET.fromstring(content.decode('utf-8'))
    assert root.tag == '{%s}urlset' % NS['s']
    assert 0 < len(root) <= 50000
    pages, images = set(), set()
    for entry in root:
        assert entry.tag == '{%s}url' % NS['s']
        assert len(entry.findall('s:loc', NS)) == 1
        loc = entry.findtext('s:loc', namespaces=NS)
        assert loc not in pages and loc.endswith(('/', '/Theory.pdf')), loc
        pages.add(loc)
        refs = entry.findall('i:image', NS)
        assert len(refs) <= 1000
        for image in refs:
            assert len(image.findall('i:loc', NS)) == 1
            src = image.findtext('i:loc', namespaces=NS)
            assert src.startswith(BASE+'images/') and src.endswith('.png'), src
            images.add(src)
    for url in pages | images:
        parsed = urlsplit(url)
        assert url.startswith(BASE) and len(url)<2048 and not parsed.fragment and not parsed.query, url
        assert not {'.','..'}.intersection(parsed.path.split('/')), url
    assert BASE in pages and BASE+'Theory.pdf' in pages
    print(len(pages), 'locations and',len(images),'distinct image URLs')
    return pages, images


def probe():
    url = BASE+'sitemap.xml'
    for encoding in ('identity','gzip'):
        with urlopen(Request(url,headers={'Accept-Encoding':encoding}),timeout=20) as r:
            assert r.geturl()==url and r.status==200 and r.headers.get_content_type() in ('application/xml','text/xml')
            body = r.read()
            if r.headers.get('Content-Encoding')=='gzip':
                body = gzip.decompress(body)
            print(encoding, r.status, len(body), 'decoded bytes', r.headers.get('X-Robots-Tag'))
            validate(body)
            if encoding=='identity':
                first=body
            else:
                assert body==first, 'Different sitemap versions returned. Check CDN caches.'
            etag=r.headers.get('ETag')
    with urlopen(Request(url,method='HEAD'),timeout=20) as r:
        print('HEAD',r.status,r.headers.get_content_type())
    if etag:
        try:
            with urlopen(Request(url,headers={'If-None-Match':etag,'Accept-Encoding':'gzip'}),timeout=20) as r:
                print('Conditional GET',r.status)
        except HTTPError as e:
            if e.code!=304:
                raise
            print('Conditional GET',e.code)
    try:
        with urlopen('https://mahersaleem.github.io/robots.txt',timeout=20) as r:
            print('Inspect host-level rules', r.status, r.read(3000).decode(errors='replace'))
    except HTTPError as e:
        if e.code!=404:
            raise
        print('No host robots.txt (404)')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--live',action='store_true')
    if parser.parse_args().live:
        probe()
    else:
        validate(Path('_site/sitemap.xml').read_bytes())
