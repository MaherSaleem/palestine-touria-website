"""Publish a public path-scoped proof and notify only after successful deployment."""
from hashlib import sha256
import json
import os
import re
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

# Public protocol proof, served verbatim. Never substitute an account API key.
KEY = 'f43029a2aedfb48d1db2f45e308ab20a'
MANIFEST = 'page-digests.json'


def prepare(root, base, pages):
    (root / (KEY+'.txt')).write_text(KEY)
    hashes = {}
    for path, images in pages.items():
        digest = sha256((root/path/'index.html').read_bytes())
        for image in images:
            digest.update((root/'images'/(image+'.png')).read_bytes())
        hashes[path] = digest.hexdigest()
    (root/MANIFEST).write_text(json.dumps(hashes, sort_keys=True))
    if os.getenv('GITHUB_OUTPUT'):
        try:
            with urlopen(base+MANIFEST, timeout=15) as response:
                prior = json.load(response)
        except HTTPError as exc:
            if exc.code != 404:
                print('::warning::Unable to compare previous deployment. Skipping IndexNow.')
                return
            prior = {}
        except (OSError, ValueError):
            print('::warning::Unavailable manifest. Skipping IndexNow.')
            return
        changed = [p for p in hashes if hashes[p] != prior.get(p)]
        with open(os.environ['GITHUB_OUTPUT'], 'a') as out:
            print('changed='+json.dumps(changed), file=out)


def payload(base, paths):
    if not all(re.fullmatch(r'(?:[a-z0-9-]+/)*', p) for p in paths):
        raise ValueError('Invalid project path')
    return dict(host=urlsplit(base).hostname, key=KEY, keyLocation=base+KEY+'.txt',
                urlList=[base+p for p in paths])


def submit(base, paths):
    if not paths:
        print('No changed pages')
        return
    data = payload(base, paths)
    with urlopen(data['keyLocation'], timeout=15) as response:
        if response.read().decode() != KEY:
            raise ValueError('Published proof missing')
    req = Request('https://api.indexnow.org/indexnow', data=json.dumps(data).encode(),
                  headers={'Content-Type':'application/json'})
    with urlopen(req, timeout=30) as response:
        print('IndexNow HTTP', response.status, 'for', len(paths), 'URLs')


if __name__ == '__main__':
    submit(os.environ['SITE_BASE'], json.loads(os.environ['CHANGED']))
