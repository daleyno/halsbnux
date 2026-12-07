"""Builds data/guide.js from the Figma extraction (data/findings.json, data/sheets.json).
Run: python3 _build/build.py  (from the guide folder)
"""
import json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = json.load(open(os.path.join(ROOT, 'data/findings.json')))
SHEETS = json.load(open(os.path.join(ROOT, 'data/sheets.json')))['out']

# image sizes come from the exported sheets (2x), keyed by node id
SIZE = {}
for k, v in SHEETS.items():
    for id_, x, y, w, h in v['items']:
        SIZE[id_] = (w, h)

def iid(node):
    return node.replace(':', '-')

AREAS = [
    ('02', 'brand', 'Brand Expression'),
    ('03', 'navigation', 'Navigation & Discovery'),
    ('04', 'content', 'Content & Storytelling'),
    ('05', 'booking', 'Booking Flow'),
    ('06', 'account', 'Account & Loyalty'),
    ('07', 'staterooms', 'Staterooms & Ships'),
    ('08', 'tours', '3D Tours'),
]

AREA_SUMMARY = {
    '02': 'How brands carry one identity across every surface: graphic devices, signature shapes, illustration and sub-brands that stay related without looking the same.',
    '03': 'Menus, pickers and filters that let people browse visually and narrow a big catalog without losing their place.',
    '04': 'Page structures for telling a destination or product story: scroll-led chapters, color pulled from photography, cards that expand in place and editorial pacing.',
    '05': 'Booking and checkout patterns that put price, inclusions and choices up front, one step at a time, with a summary that stays in view.',
    '06': "Dashboards and rewards that lead with a member's next action, status and benefits, and make the account feel like the brand.",
    '07': 'Room and suite pages that sell the space as a place: atmosphere first, then layout, comparison and a booking path close at hand.',
    '08': 'Ways to explore a space before arriving: guided 3D tours, spatial floor plans and views that pair a room with its details.',
}

AREA_SHORT = {
    '02': 'One identity carried across every surface through devices, shapes and illustration.',
    '03': 'Visual browsing and filters that narrow a big catalog without losing your place.',
    '04': 'Scroll-led chapters, expanding cards and editorial pacing for destination stories.',
    '05': 'Price, inclusions and choices up front, one step at a time.',
    '06': "Dashboards that lead with a member's next action, status and benefits.",
    '07': 'Selling the room as a place: atmosphere first, then layout and booking.',
    '08': 'Guided 3D tours and spatial floor plans paired with room details.',
}

TAGS = {
 '02.1': ['identity system', 'consistency', 'tone of voice'], '02.2': ['graphic device', 'heritage', 'livery'],
 '02.3': ['signature shape', 'brand mark', 'loyalty card'], '02.4': ['illustration', 'footer', 'mood'],
 '02.5': ['sub-brands', 'editorial', 'typography', 'venues'],
 '03.1': ['mega menu', 'global nav', 'imagery'], '03.2': ['destination picker', 'cards'],
 '03.3': ['filters', 'sticky chips', 'product grid'], '03.4': ['product grid', 'editorial tile'],
 '03.5': ['dropdown', 'photo cards', 'menu'], '03.6': ['sticky CTA', 'reserve'],
 '03.7': ['filters', 'map', 'results list'], '03.8': ['sticky bar', 'comparison', 'offers'],
 '04.1': ['scroll', 'product story', 'modes'], '04.2': ['color', 'photography', 'sections'],
 '04.3': ['story cards', 'expand in place', 'progressive disclosure'], '04.4': ['topic chips', 'carousel', 'cards'],
 '04.5': ['destination story', 'people', 'photography'], '04.6': ['layout', 'pacing', 'modules'],
 '05.1': ['pricing', 'steps', 'transparency'], '05.2': ['price card', 'inclusions'],
 '05.3': ['trip summary', 'running total'], '05.4': ['add-ons', 'upsell', 'skip'],
 '05.5': ['guest details', 'form', 'summary'], '05.6': ['from-price', 'cabin'],
 '05.7': ['booking overlay', 'focus'], '05.8': ['calendar', 'date pricing'],
 '05.9': ['reservation summary', 'running total'], '05.10': ['inclusions', 'booking panel'],
 '05.11': ['cart', 'delivery'], '05.12': ['upsell', 'skip'], '05.13': ['cart', 'inclusions'],
 '06.1': ['dashboard', 'reminders', 'next action'], '06.2': ['dashboard', 'tasks'],
 '06.3': ['loyalty', 'status', 'dashboard'], '06.4': ['recommendations', 'personalization'],
 '06.5': ['rewards', 'points', 'progress'], '06.6': ['account', 'order history', 'brand'],
 '07.1': ['suite', 'atmosphere', 'photography'], '07.2': ['configurator', 'toggles', 'comparison'],
 '07.3': ['room story', 'sticky booking'], '07.4': ['suite tiers', 'hierarchy'],
 '07.5': ['rooms', 'venues', 'gallery'],
 '08.1': ['3D', 'room planner', 'product details'], '08.2': ['3D tour', 'Matterport', 'guided tour'],
 '08.3': ['floor plan', '3D model'],
}

PROBLEMS = [
    ('self-service', 'Self-service', 'Limited post-booking autonomy', 'Fragmented self-service capabilities prevent guests from independently managing their journey.'),
    ('brand', 'Brand', 'Undifferentiated digital experiences', 'HAL and Seabourn lack distinct, cohesive brand expressions beyond initial entry points.'),
    ('findability', 'Findability', 'Fragmented information architecture', 'Disconnected navigation and content structures undermine discoverability and comprehension.'),
    ('choosing', 'Choosing', 'Insufficient decision support', 'Limited visualization and comparison tools make it difficult for guests to evaluate options confidently.'),
    ('booking', 'Booking', 'Low booking transparency', 'Critical pricing, inclusions, and decisions surface too late, creating friction and uncertainty.'),
    ('loyalty', 'Loyalty', 'Underutilized guest recognition', 'Loyalty status and known preferences are not consistently reflected in the digital experience.'),
]
PRINCIPLES = [
    ('cognitive-load', 'Reduce Cognitive Load', 'Use clear hierarchy, focused content, and visual restraint to simplify complex experiences.'),
    ('distinction', 'Scale with Distinction', 'Build on shared design foundations while allowing each brand its own visual language, expression, and interactions.'),
    ('clarity', 'Prioritize Visual Clarity', 'Use imagery, spatial context, and comparisons to make options easier to understand and evaluate.'),
    ('disclosure', 'Apply Progressive Disclosure', 'Present essential information first, revealing greater detail as guests need it.'),
    ('context', 'Maintain Context and Visibility', 'Keep progress, status, and next steps visible so guests always understand where they stand and what happens next.'),
    ('personalize', 'Personalize Around Guest Needs', 'Use guest preferences, booking details, and journey stage to prioritize relevant content, recommendations, and actions.'),
]
P_BY_TITLE = {p[2]: p[0] for p in PROBLEMS}
PR_BY_TITLE = {p[1]: p[0] for p in PRINCIPLES}

BRANDS = {
    'IKEA · Kreativ': ['IKEA'],
    'Virgin Hotels · Matterport': ['Virgin Hotels'],
    'Barclay ADU · AI-built model': ['Barclay ADU'],
    'Layout treatments': [],
    'Hotel Bardo · Saint Bibiana · Bar Bibi': ['Hotel Bardo'],
    'Volvo Cars': ['Volvo'],
    'Starbucks Rewards': ['Starbucks'],
    'Atmos Rewards · IHG One Rewards · Marriott Bonvoy': ['Atmos Rewards', 'IHG One Rewards', 'Marriott Bonvoy'],
    'SLS Hotels · Atmos Rewards': ['SLS Hotels', 'Atmos Rewards'],
}
BRAND_LABEL = {'Layout treatments': 'Layout study'}

# Links the board carries that point at the wrong page: keep the label, drop the URL
BAD_LINKS = set()

def slugify(s):
    s = s.lower().replace("'", '').replace('’', '')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def split_coda(text):
    """Separate the closing Seabourn sentence(s) from the HAL application."""
    sents = re.split(r'(?<=[.!?])\s+(?=[A-Z“"(])', text.strip())
    coda = []
    while len(sents) > 1 and re.match(r'(For |Across )?(Seabourn|SBN)\b', sents[-1]):
        coda.insert(0, sents.pop())
    return ' '.join(sents), ' '.join(coda)

def build_finding(r, area_code, idx):
    fid = r['id']
    f = r['F']
    brand_raw = f.get('Brand', '')
    imgs = []
    for node, name, step, x, y, w, h in r['I']:
        W, H = SIZE.get(node, (w * 2, h * 2))
        imgs.append({'id': iid(node), 'x': x, 'y': y, 'w': w, 'h': h, 'W': W, 'H': H,
                     'kind': 'mobile' if w < 450 and h > w else ('desktop' if w >= 450 else 'detail'),
                     'label': ''})
    T = sorted(r['T'], key=lambda t: (t[2], t[1]))
    used = set()

    # caption groups: eyebrow (17, caps) -> title (24) -> line (20)
    groups = []
    for i, (txt, x, y, fs) in enumerate(T):
        if fs == 17 and txt.upper() == txt:
            g = {'eyebrow': txt, 'title': '', 'line': '', 'x': x, 'y': y, 'yend': y + 30}
            used.add(i)
            for j, (t2, x2, y2, fs2) in enumerate(T):
                if j in used: continue
                if fs2 == 24 and abs(x2 - x) < 20 and 0 < y2 - y < 50:
                    g['title'] = t2; used.add(j); g['yend'] = y2 + 30
                    for k, (t3, x3, y3, fs3) in enumerate(T):
                        if k in used: continue
                        if fs3 == 20 and abs(x3 - x) < 20 and 0 < y3 - y2 < 60:
                            g['line'] = t3; used.add(k); g['yend'] = y3 + 50
            groups.append(g)
    # column captions (several eyebrows on the same line) attach to images instead
    col = [g for g in groups if sum(1 for o in groups if abs(o['y'] - g['y']) < 10) > 1]
    for g in col:
        for im in imgs:
            if im['x'] - 20 <= g['x'] < im['x'] + im['w']:
                im['cap'] = {'eyebrow': g['eyebrow'], 'title': g['title'], 'line': g['line']}
                break
    groups = [g for g in groups if g not in col]

    # callout descriptions (account pages): 18px texts, one per callout
    descs = [t for i, t in enumerate(T) if i not in used and t[3] == 18]
    callouts = []
    for n, label, node, px, py in r['C']:
        callouts.append({'n': n, 'label': label, 'img': iid(node) if node else None, 'x': px, 'y': py, 'desc': ''})
    callouts.sort(key=lambda c: (c['n'] is None, c['n'] or 0))
    # de-dupe identical number+label pairs (a callout with two dots keeps both dots, one legend line)
    if descs and len(descs) == len({c['n'] for c in callouts}):
        for c, d in zip(sorted({c['n'] for c in callouts}), descs):
            for cc in callouts:
                if cc['n'] == c: cc['desc'] = d[0]
        for i, t in enumerate(T):
            if t in descs: used.add(i)

    # image labels: small text just above or just below an image
    for i, (txt, x, y, fs) in enumerate(T):
        if i in used or fs not in (15, 16, 20): continue
        if fs == 15 and txt.upper() == txt:
            # subhead such as LAYOUT BONES: attach to first image below it
            below = [im for im in imgs if 0 < im['y'] - y < 60]
            if below:
                below.sort(key=lambda im: im['x'])
                below[0]['sub'] = txt
                used.add(i)
            continue
        for im in imgs:
            if im['x'] - 10 <= x < im['x'] + im['w']:
                if 0 < im['y'] - y < 70 and txt not in ('Desktop', 'Mobile'):
                    im['label'] = txt; used.add(i); break
                if 0 <= y - (im['y'] + im['h']) < 50:
                    im['label'] = txt; used.add(i); break

    # order images and assign to groups by vertical position
    imgs.sort(key=lambda im: (im['y'], im['x']))
    out_groups = []
    if groups:
        groups.sort(key=lambda g: g['y'])
        for gi, g in enumerate(groups):
            nxt = groups[gi + 1]['y'] if gi + 1 < len(groups) else 10 ** 9
            members = [im for im in imgs if g['y'] <= im['y'] < nxt]
            out_groups.append({'eyebrow': g['eyebrow'], 'title': g['title'], 'line': g['line'], 'imgs': members})
        orphans = [im for im in imgs if im['y'] < groups[0]['y']]
        if orphans:
            out_groups[0]['imgs'] = orphans + out_groups[0]['imgs']
    else:
        out_groups.append({'eyebrow': '', 'title': '', 'line': '', 'imgs': imgs})

    # rows: images whose tops sit on the same line
    for g in out_groups:
        rows = []
        for im in g['imgs']:
            if rows and abs(rows[-1][0]['y'] - im['y']) < 40:
                rows[-1].append(im)
            else:
                rows.append([im])
        g['rows'] = [[{k: im[k] for k in ('id', 'W', 'H', 'w', 'h', 'kind', 'label') if k in im} |
                      ({'cap': im['cap']} if 'cap' in im else {}) | ({'sub': im['sub']} if 'sub' in im else {})
                      for im in row] for row in rows]
        g['span'] = max(sum(im['w'] for im in row) + 32 * (len(row) - 1) for row in rows) if rows else 0
        del g['imgs']
    span = max([g['span'] for g in out_groups] + [1])
    for g in out_groups:
        for row in g['rows']:
            row_w = sum(im['w'] for im in row) + 32 * (len(row) - 1)
            for im in row:
                im['rw'] = round(min(1, row_w / span), 4)
        del g['span']

    app = f.get('HAL', '').replace(' (JL-SS01)', '').strip()
    hal, sbn = split_coda(app)
    links = [[lab, None if (fid, lab) in BAD_LINKS else url] for lab, url in r['L']]

    return {
        'id': fid, 'slug': slugify(f.get('Title', r['name'])), 'area': area_code,
        'num': f'{area_code}.{idx}', 'brand': BRAND_LABEL.get(brand_raw, brand_raw),
        'brands': BRANDS.get(brand_raw, [brand_raw] if brand_raw else []),
        'title': f.get('Title', r['name']),
        'problem': P_BY_TITLE.get(f.get('The guest problem it answers.')),
        'principle': PR_BY_TITLE.get(f.get('Theme name')),
        'why': f.get('Why', ''), 'hal': hal, 'sbn': sbn,
        'links': links, 'groups': out_groups,
        'callouts': [c for c in callouts if c['img']],
        'legend': sorted({(c['n'], c['label'], c['desc']) for c in callouts if c['n'] is not None}),
    }

findings = []
by_area = {}
for code, slug, name in AREAS:
    items = [r for r in F if r['pg'] == code]
    by_area[code] = []
    for i, r in enumerate(items, 1):
        fd = build_finding(r, code, i)
        fd['legend'] = [{'n': n, 'label': l, 'desc': d} for n, l, d in fd['legend']]
        findings.append(fd)
        by_area[code].append(fd['slug'])

# ---- concepts ----------------------------------------------------------
def board(key, w, h, bg):
    v = SHEETS[key]
    return {'w': w, 'h': h, 'bg': bg, 'tiles': []}

BOARD_POS = {
 'hal': [("180:264","Img 5",80,80,2400,1238),("180:272","Img 8",80,1358,500,847),("180:276","Img 9",620,1358,1191,847),("183:260","Img 12",1851,1358,629,847),("180:286","Img 1",80,2245,606,935),("186:259","Img 13",726,2245,1754,935),("180:290","Img 11",80,3220,882,882),("180:294","Img 7",1002,3220,560,882),("180:268","Img 4",1602,3220,878,882)],
 'sbn': [("197:271","Hero",80,80,2400,880),("197:272","Voyages designed for discovery",80,1000,1190,700),("197:273","Brand collateral",1310,1000,1170,700),("197:274","Dining room",80,1740,947,823),("197:275","Voyage cards",1067,1740,1413,823),("197:279","Alaska",80,2603,417,601),("197:280","Caribbean",537,2603,413,601),("197:281","A closer look",990,2603,374,601),("197:282","Dining at sea",1404,2603,658,601),("197:283","Shield relief",2102,2603,378,601),("197:284","Three ways",80,3244,1697,858),("197:285","Wave texture",1817,3244,312,858),("197:286","Gold silk",2169,3244,311,858)],
}
def tiles(key):
    return [{'id': iid(i), 'name': n, 'x': round((x - 80) / 2400, 5), 'y': round((y - 80) / 4022, 5),
             'w': round(w / 2400, 5), 'h': round(h / 4022, 5)} for i, n, x, y, w, h in BOARD_POS[key]]

MODULES = [  # (hal id, sbn id, kind, treatment, drawn from)
 ('426:2317', '426:2752', 'Hero', 'Color card, map and sampled section', ['352:193', '18:714']),
 ('426:2411', '426:2813', 'Itinerary', 'Giant name behind the carousel', ['18:661']),
 ('426:2465', '426:2862', 'Stories', 'Expandable card with live data', ['73:216']),
 ('426:2543', '426:2929', 'Onboard', 'Chip-filtered carousel', ['75:1097', '352:193']),
 ('426:2601', '426:2964', 'Pause', 'Photos tucked into the type', ['352:193']),
 ('426:2618', '426:2985', 'Included', 'Image-filled type and a two-tone statement', ['352:193', '35:310', '73:753']),
 ('426:2643', '426:3016', 'Hosts', 'Price follows the story', ['387:2209']),
 ('426:2239', '426:2683', 'Mobile', 'Full-screen story and hero', ['73:216', '387:2209']),
]
id2slug = {f['id']: f['slug'] for f in findings}
modules = []
for hal, sbn, kind, treat, src in MODULES:
    modules.append({'hal': iid(hal), 'sbn': iid(sbn), 'halW': SIZE[hal][0], 'halH': SIZE[hal][1],
                    'kind': kind, 'treatment': treat, 'from': [id2slug[s] for s in src]})
seen = {}
for m in modules:
    for s in m['from']:
        seen.setdefault(s, []).append({'kind': m['kind'], 'hal': m['hal'], 'sbn': m['sbn']})
BRAND_FROM = ['18:125', '18:175', '18:290', '18:378', '167:239']
for s in BRAND_FROM:
    seen.setdefault(id2slug[s], []).insert(0, {'kind': 'Brand applications', 'hal': '180-264', 'sbn': '197-271', 'board': True})
for f in findings:
    f['seen'] = seen.get(f['slug'], [])

# card image overrides, where the first capture reads poorly at thumbnail size
HERO = {'02.2': '18-279'}

# 02.2 step 1: the board's eagle render came through on black, and the Mexico 68 reference was missing
for f in findings:
    if f['num'] != '02.2':
        continue
    row = [
        {'id': 'am-eagle-1989', 'W': 1500, 'H': 843, 'w': 534, 'h': 300, 'kind': 'desktop', 'label': ''},
        {'id': 'mexico-68', 'W': 1200, 'H': 380, 'w': 947, 'h': 300, 'kind': 'desktop', 'label': 'Same line tradition: Mexico 68 Olympic identity, Lance Wyman'},
    ]
    for im in row:
        im['rw'] = 1
    f['groups'][0]['rows'] = [row]
    pos = {1: (0.4, 0.4), 2: (0.17, 0.8)}
    for c in f['callouts']:
        if c['n'] in pos:
            c['img'] = 'am-eagle-1989'
            c['x'], c['y'] = pos[c['n']]
from PIL import Image as _Im
def dims(i):
    with _Im.open(os.path.join(ROOT, 'img', i + '.jpg')) as im:
        return list(im.size)
for f in findings:
    f['tags'] = TAGS.get(f['num'], [])
    if f['num'] in HERO: f['hero'] = HERO[f['num']]
LOGO_DIR = os.path.join(ROOT, 'brand/logos')
brand_list = []
for b in sorted({b for f in findings for b in f['brands']}, key=str.lower):
    sl = slugify(b)
    logo = next((f'brand/logos/{sl}.{e}' for e in ('svg', 'png') if os.path.exists(os.path.join(LOGO_DIR, f'{sl}.{e}'))), None)
    brand_list.append({'name': b, 'slug': sl, 'logo': logo, 'findings': [f['slug'] for f in findings if b in f['brands']]})

data = {
    'areas': [{'code': c, 'slug': s, 'name': n, 'summary': AREA_SUMMARY[c], 'short': AREA_SHORT[c], 'findings': by_area[c]} for c, s, n in AREAS],
    'problems': [{'key': k, 'eyebrow': e, 'title': t, 'desc': d} for k, e, t, d in PROBLEMS],
    'principles': [{'key': k, 'title': t, 'desc': d} for k, t, d in PRINCIPLES],
    'findings': findings,
    'brands': brand_list,
    'concepts': {
        'brand': {'hal': tiles('hal'), 'sbn': tiles('sbn'), 'from': [id2slug[s] for s in BRAND_FROM]},
        'story': modules,
        'dims': {i: dims(i) for i in [t['id'] for k in ('hal', 'sbn') for t in tiles(k)] + [m[k] for m in modules for k in ('hal', 'sbn')]},
    },
}
with open(os.path.join(ROOT, 'data/guide.js'), 'w') as fh:
    fh.write('window.GUIDE = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')

brands = sorted({b for f in findings for b in f['brands']})
print(len(findings), 'findings', len(brands), 'brands', sum(len(f['callouts']) for f in findings), 'callout dots')
for f in findings:
    if not f['sbn']:
        print('  no Seabourn coda:', f['num'], f['title'])
