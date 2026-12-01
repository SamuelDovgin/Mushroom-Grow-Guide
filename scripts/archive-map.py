# Regenerates the `archive` map in sources-page.js from research/catalog.json.
# Usage: node --input-type=module -e "import {sources} from './content.js'; console.log(JSON.stringify(sources))" > /tmp/s.json
#        python3 scripts/archive-map.py . /tmp/s.json   (then paste the output over `const archive = {…};` in sources-page.js)
import json, re, sys, urllib.parse
repo, srcfile = sys.argv[1], sys.argv[2]
sources = json.load(open(srcfile))
cat = json.load(open(f'{repo}/research/catalog.json'))
readme = open(f'{repo}/research/source_docs/README.md').read()
anchors = set(re.findall(r'<a id="([a-z0-9]+)"></a>', readme))
alias_id = {'straw': 'S16', 'ncat': 'S53', 'premadest': 'S56'}
alias_doi = {'degenerationWang': '10.1093/jambio/lxaf039', 'grainCryo2025': '10.1016/j.cryobiol.2025.105204', 'lcAge2026': '10.3390/jof12050310',
  'lowSterile2026': '10.3390/jof12060432', 'blueLight2026': '10.1007/s11130-026-01555-4', 'lightRegime2026': '10.3390/jof12060426',
  'spentReuse2025': '10.3390/biotech14020034', 'spentMetabolites2026': '10.1016/j.biortech.2025.133648',
  'uvReview': '10.1016/j.foodres.2025.118235', 'uvWinterTrial': '10.3390/foods15091572',
  'greenMoldReview': '10.1007/s13205-026-05013-5', 'brownBlotch': '10.3389/fmicb.2026.1881575'}
def norm_url(u):
    u = (u or '').strip().lower(); u = re.sub(r'^https?://', '', u); u = re.sub(r'^www\.', '', u)
    return u.split('#')[0].rstrip('/')
def doi_of(u):
    m = re.search(r'(10\.\d{4,9}/[^\s?#&]+)', urllib.parse.unquote(u or ''))
    return m.group(1).lower().rstrip('./') if m else ''
pm = lambda u, pat: (re.search(pat, u or '', re.I) or [None, ''])[1]
idx = {'doi': {}, 'url': {}, 'pmc': {}, 'pmid': {}}
for r in cat:
    for u in [r.get('url'), r.get('pdf'), (r.get('local') or {}).get('url')]:
        if not u: continue
        idx['url'].setdefault(norm_url(u), r['id'])
        if pm(u, r'(PMC\d+)'): idx['pmc'].setdefault(pm(u, r'(PMC\d+)').upper(), r['id'])
        if pm(u, r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)'): idx['pmid'].setdefault(pm(u, r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)'), r['id'])
    if r.get('doi'): idx['doi'].setdefault(r['doi'].lower().rstrip('/'), r['id'])
    if r.get('pmid'): idx['pmid'].setdefault(str(r['pmid']), r['id'])
    if r['id'].startswith('PMC'): idx['pmc'].setdefault(r['id'], r['id'])
byid = {r['id']: r for r in cat}
out = {}
for key, (label, url) in sources.items():
    d = alias_doi.get(key) or doi_of(url)
    hit = alias_id.get(key) or (idx['doi'].get(d) if d else None) or idx['pmc'].get(pm(url, r'(PMC\d+)').upper()) \
        or idx['pmid'].get(pm(url, r'pubmed\.ncbi\.nlm\.nih\.gov/(\d+)')) or idx['url'].get(norm_url(url))
    if hit and hit in byid:
        out[key] = [hit, hit.lower() if hit.lower() in anchors else '']
print('// Generated from research/catalog.json: [archive id, anchor in research/source_docs/README.md, or "" for a reading-queue record].')
print('const archive = {')
items = list(out.items())
for i in range(0, len(items), 4):
    print('  ' + ', '.join(f"{k}: ['{v[0]}', '{v[1]}']" for k, v in items[i:i+4]) + (',' if i + 4 < len(items) else ''))
print('};')
print(f'matched {len(out)} of {len(sources)}', file=sys.stderr)
