#!/usr/bin/env python3
"""Packs scripture sources into compact, lazy-loaded gzip JSON chunks + a catalog."""
import json, gzip, os, re, glob, collections, shutil, sys

OUT = '/home/claude/app/data'
SRC = '/tmp'
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT + '/c')

def nat(s):
    return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', s)]

def dump(cid, obj):
    raw = json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()
    with open(f'{OUT}/c/{cid}.json.gz', 'wb') as f:
        f.write(gzip.compress(raw, 9, mtime=0))
    return len(raw)

def clean(s):
    return re.sub(r'[ \t]+', ' ', (s or '').replace('\xa0', ' ')).strip()

catalog = {'collections': [], 'index': []}   # index: [collection, section, unit, title, kind]
stats = collections.OrderedDict()

def add_collection(c):
    catalog['collections'].append(c)

# ---------------------------------------------------------------- Rigveda
rv = json.load(open(f'{SRC}/DharmaPragya/raw_data/rigveda/griffith_translations.json'))
by = collections.OrderedDict()
for x in rv:
    by.setdefault(x['mandala'], collections.OrderedDict()).setdefault(x['sukta'], []).append(x)
sections = []
for m in sorted(by):
    units = []
    for s in sorted(by[m]):
        vs = sorted(by[m][s], key=lambda v: v['mantra'])
        units.append({'id': f'{m}.{s}', 'title': f'Sūkta {m}.{s}',
                      'lines': [{'n': v['mantra'], 'o': clean(v['sanskrit']), 'e': clean(v['translation'])} for v in vs]})
    cid = f'rv{m}'
    dump(cid, {'units': units})
    sections.append({'id': cid, 'title': f'Maṇḍala {m}', 'titleNe': f'मण्डल {m}', 'count': len(units), 'unitLabel': 'sūktas'})
    for u in units:
        catalog['index'].append(['rigveda', cid, u['id'], u['title'], 'rv'])
add_collection({'id': 'rigveda', 'group': 'vedas', 'name': 'Ṛgveda', 'ne': 'ऋग्वेद',
                'desc': '10 maṇḍalas · 1,028 hymns · 10,552 verses', 'sanskrit': 'ऋग्वेद', 'color': 'orange',
                'enName': 'Griffith (1896)', 'sections': sections, 'ref': 'RV'})
stats['rigveda'] = len(rv)

# ---------------------------------------------------------------- Yajurveda (White, Vājasaneyi)
yv = json.load(open(f'{SRC}/DharmaPragya/raw_data/yajurveda/griffith_translations.json'))
by = collections.OrderedDict()
for x in yv:
    by.setdefault(x['adhyaya'], []).append(x)
units = []
for a in sorted(by):
    vs = sorted(by[a], key=lambda v: v['verse'])
    units.append({'id': str(a), 'title': f'Adhyāya {a}',
                  'lines': [{'n': v['verse'], 'o': clean(v['sanskrit']), 'e': clean(v['translation'])} for v in vs]})
    catalog['index'].append(['yajurveda', 'yv', str(a), f'Adhyāya {a}', 'yv'])
dump('yv', {'units': units})
add_collection({'id': 'yajurveda', 'group': 'vedas', 'name': 'Yajurveda', 'ne': 'यजुर्वेद',
                'desc': 'White Yajurveda · 40 adhyāyas · 1,948 verses', 'sanskrit': 'यजुर्वेद', 'color': 'red',
                'enName': 'Griffith (1899)',
                'sections': [{'id': 'yv', 'title': 'Vājasaneyi Saṃhitā', 'titleNe': 'वाजसनेयि संहिता', 'count': 40, 'unitLabel': 'adhyāyas'}],
                'ref': 'YV'})
stats['yajurveda'] = len(yv)

# ---------------------------------------------------------------- Samaveda
sv = json.load(open(f'{SRC}/DharmaPragya/raw_data/samaveda/griffith_translations.json'))
sec = collections.OrderedDict()
for x in sv:
    m = re.match(r'(.+?), Prapathaka (\d+), (Dashati|Sukta) (\d+), Mantra (\d+)', x['coordinate'])
    arch, pr, kind, no, mn = m.group(1), int(m.group(2)), m.group(3), int(m.group(4)), int(m.group(5))
    key = (0 if 'पूर्व' in arch else 1, pr)
    sec.setdefault(key, collections.OrderedDict()).setdefault((kind, no), []).append(
        {'n': mn, 'o': clean(x['sanskrit']), 'e': clean(x['translation'])})
sections = []
for (a, pr), us in sorted(sec.items()):
    cid = f'sv{a}{pr}'
    units = []
    for (kind, no), lines in us.items():
        units.append({'id': f'{kind[0]}{no}', 'title': f'{kind} {no}'.replace('Dashati', 'Daśati'), 'lines': lines})
    dump(cid, {'units': units})
    part = 'Pūrvārcika' if a == 0 else 'Uttarārcika'
    sections.append({'id': cid, 'title': f'Prapāṭhaka {pr}', 'titleNe': f'प्रपाठक {pr}',
                     'group': part, 'groupNe': 'पूर्वार्चिक' if a == 0 else 'उत्तरार्चिक',
                     'count': len(units), 'unitLabel': 'hymns'})
    for u in units:
        catalog['index'].append(['samaveda', cid, u['id'], f'{part} · Prapāṭhaka {pr} · {u["title"]}', 'sv'])
add_collection({'id': 'samaveda', 'group': 'vedas', 'name': 'Sāmaveda', 'ne': 'सामवेद',
                'desc': 'Pūrvārcika & Uttarārcika · 1,778 verses', 'sanskrit': 'सामवेद', 'color': 'yellow',
                'enName': 'Griffith (1895)', 'sections': sections, 'ref': 'SV'})
stats['samaveda'] = len(sv)

# ---------------------------------------------------------------- Atharvaveda
av_sk = {}
for p in glob.glob(f'{SRC}/dd/AtharvaVeda/atharvaveda_kaanda_*.json'):
    for x in json.load(open(p)):
        av_sk[(x['kaanda'], x['sukta'])] = x['text']
# Bloomfield (SBE 42) English: selected hymns
av_en = {}
for p in sorted(glob.glob(f'{SRC}/dv/atharvaveda/*.txt')):
    t = open(p, encoding='utf8').read()
    parts = re.split(r'\{(\d{5})\}', t)
    for i in range(1, len(parts), 2):
        k, body = int(parts[i][:2]), int(parts[i][2:])
        txt = parts[i + 1]
        txt = re.sub(r'={5,}.*?={5,}', '', txt, flags=re.S)
        av_en[(k, body)] = txt.strip()
def split_en(txt):
    txt = txt.strip('\n ')
    lines = txt.split('\n')
    head = []
    while lines and not re.match(r'\s*1\.\s', lines[0]):
        head.append(lines.pop(0))
    body = '\n'.join(lines)
    vs = [clean(re.sub(r'\s+', ' ', v)) for v in re.split(r'\n\s*\n(?=\d+\.\s)', body) if v.strip()]
    vs = [re.sub(r'^\d+\.\s*', '', v) for v in vs]
    notes = clean(' '.join(h.strip() for h in head if h.strip()))
    return notes, vs
def split_sa(txt):
    txt = txt.strip()
    ls = txt.split('\n'); hd = []
    while ls and not re.search('[\u0951\u0952]', ls[0]) and len(ls) > 1:
        hd.append(ls.pop(0))
    txt = '\n'.join(ls); split_sa.hd = clean(' '.join(hd))
    parts = re.split(r'(॥\s*[०-९0-9]+\s*॥)', txt)
    vs, buf = [], ''
    for i in range(0, len(parts) - 1, 2):
        vs.append(clean((parts[i] + parts[i + 1]).replace('\n', ' ')))
    tail = clean(parts[-1].replace('\n', ' ')) if len(parts) % 2 == 1 else ''
    return vs, tail
sections = []
kandas = sorted({k for k, _ in av_sk})
nen = 0
for k in kandas:
    units = []
    for s in sorted(x for kk, x in av_sk if kk == k):
        sa = av_sk[(k, s)]
        e = av_en.get((k, s))
        lines = []
        title = f'Sūkta {k}.{s}'
        intro = ''
        sav, tail = split_sa(sa)
        hdr = split_sa.hd
        if e:
            notes, ev = split_en(e)
            if notes:
                title_en = notes
            if sav and len(sav) == len(ev):
                lines = [{'n': i + 1, 'o': a, 'e': b} for i, (a, b) in enumerate(zip(sav, ev))]
            else:
                lines = [{'n': 0, 'o': clean(sa.replace('\n', ' ')) if not sav else ' '.join(sav), 'e': ' '.join(f'({i + 1}) {v}' for i, v in enumerate(ev))}]
            nen += 1
            intro = notes
        else:
            lines = [{'n': i + 1, 'o': a} for i, a in enumerate(sav)] if sav else [{'n': 0, 'o': clean(sa)}]
        u = {'id': f'{k}.{s}', 'title': title, 'lines': lines}
        if hdr:
            u['hdr'] = hdr
        if intro:
            u['intro'] = intro
        units.append(u)
        catalog['index'].append(['atharvaveda', f'av{k}', u['id'], title, 'av'])
    cid = f'av{k}'
    dump(cid, {'units': units})
    sections.append({'id': cid, 'title': f'Kāṇḍa {k}', 'titleNe': f'काण्ड {k}', 'count': len(units), 'unitLabel': 'sūktas'})
add_collection({'id': 'atharvaveda', 'group': 'vedas', 'name': 'Atharvaveda', 'ne': 'अथर्ववेद',
                'desc': '20 kāṇḍas · 731 hymns · English for ~%d selected hymns' % nen, 'sanskrit': 'अथर्ववेद', 'color': 'green',
                'enName': 'Bloomfield (SBE 42, 1897) — selected hymns only', 'sections': sections, 'ref': 'AV',
                'partialEnglish': True})
stats['atharvaveda'] = sum(1 for _ in av_sk)
stats['atharva_en'] = nen

# ---------------------------------------------------------------- Bhagavad Gita
G = f'{SRC}/DharmaPragya/raw_data/gita'
verses = json.load(open(f'{G}/verse.json'))
trans = json.load(open(f'{G}/translation.json'))
chap = {c['chapter_number']: c for c in json.load(open(f'{G}/chapters.json'))}
tr = collections.defaultdict(dict)
for t in trans:
    if t['lang'] == 'english':
        tr[t['verse_id']][t['authorName']] = t['description']
def trim_en(s):
    s = clean(s)
    s = re.sub(r'^[\d\.\s।]*', '', s)
    return s
byc = collections.OrderedDict()
for v in verses:
    byc.setdefault(v['chapter_number'], []).append(v)
GITA_NAMES = {1: 'Arjuna Viṣāda Yoga', 2: 'Sāṅkhya Yoga', 3: 'Karma Yoga', 4: 'Jñāna Karma Sannyāsa Yoga', 5: 'Karma Sannyāsa Yoga',
              6: 'Dhyāna Yoga', 7: 'Jñāna Vijñāna Yoga', 8: 'Akṣara Brahma Yoga', 9: 'Rāja Vidyā Rāja Guhya Yoga', 10: 'Vibhūti Yoga',
              11: 'Viśvarūpa Darśana Yoga', 12: 'Bhakti Yoga', 13: 'Kṣetra Kṣetrajña Vibhāga Yoga', 14: 'Guṇatraya Vibhāga Yoga',
              15: 'Puruṣottama Yoga', 16: 'Daivāsura Sampad Vibhāga Yoga', 17: 'Śraddhātraya Vibhāga Yoga', 18: 'Mokṣa Sannyāsa Yoga'}
GITA_EN = {1: "Arjuna's Despair", 2: 'The Yoga of Knowledge', 3: 'The Yoga of Action', 4: 'Knowledge & Renunciation of Action',
           5: 'Renunciation of Action', 6: 'The Yoga of Meditation', 7: 'Knowledge & Realization', 8: 'The Imperishable Brahman',
           9: 'The Royal Secret', 10: 'Divine Glories', 11: 'The Universal Form', 12: 'The Yoga of Devotion', 13: 'Field & Knower of the Field',
           14: 'The Three Guṇas', 15: 'The Supreme Person', 16: 'Divine & Demonic Natures', 17: 'The Three Kinds of Faith', 18: 'Liberation through Renunciation'}
units = []
for c in sorted(byc):
    lines = []
    for v in sorted(byc[c], key=lambda z: z['verse_order']):
        t = tr.get(v['id'], {})
        o = re.sub(r'\n\s*\n', '\n', v['text']).strip()
        o = re.sub(r'\s*।।\s*\d+\.\d+\s*।।', '\u00a0॥', o)
        l = {'n': v['verse_number'], 'o': o, 't': v['transliteration'].strip(),
             'e': trim_en(t.get('Swami Sivananda', '')), 'p': trim_en(t.get('Shri Purohit Swami', ''))}
        if not l['p']:
            del l['p']
        lines.append(l)
    summ = clean(chap[c]['chapter_summary']) if c in chap else ''
    units.append({'id': str(c), 'title': f'Chapter {c} · {GITA_EN[c]}', 'sub': GITA_NAMES[c], 'intro': summ, 'lines': lines})
    catalog['index'].append(['gita', 'gita', str(c), f'Chapter {c} · {GITA_EN[c]}', 'gita'])
dump('gita', {'units': units})
add_collection({'id': 'gita', 'group': 'gita', 'name': 'Bhagavad Gītā', 'ne': 'श्रीमद्भगवद्गीता',
                'desc': '18 chapters · 700 verses', 'sanskrit': 'भगवद्गीता', 'color': 'blue',
                'enName': 'Swami Sivananda · Shri Purohit Swami', 'ref': 'BG',
                'sections': [{'id': 'gita', 'title': 'The 18 Chapters', 'titleNe': 'अठार अध्याय', 'count': 18, 'unitLabel': 'chapters', 'ne': True}]})
stats['gita'] = len(verses)
# Nepali overlay (AI-drafted from the English), one array per chapter, index = line index
os.makedirs(f'{OUT}/ne', exist_ok=True)
ov = {}
for c in range(1, 19):
    arr = json.load(open(f'{os.path.dirname(os.path.abspath(__file__))}/ne/gita_{c}.json', encoding='utf8'))
    assert len(arr) == len(units[c-1]['lines']), (c, len(arr), len(units[c-1]['lines']))
    ov[str(c)] = arr
raw = json.dumps(ov, ensure_ascii=False, separators=(',', ':')).encode()
open(f'{OUT}/ne/gita.json.gz', 'wb').write(gzip.compress(raw, 9, mtime=0))

# ---------------------------------------------------------------- Tipiṭaka
B = f'{SRC}/bilara'
names = {}
for f in glob.glob(f'{B}/translation/en/sujato/name/sutta/*.json'):
    d = json.load(open(f))
    for k, v in d.items():
        m = re.match(r'.*?:\d+\.(.+)$', k)
        if m and v.strip():
            names[m.group(1)] = clean(v)

def english_for(rel):
    """rel: path under root/pli/ms -> English translation path candidates"""
    stem = os.path.basename(rel).replace('_root-pli-ms.json', '')
    sub = os.path.dirname(rel)
    for tr_, au in (('sujato', 'sutta'), ('kelly', 'sutta'), ('brahmali', 'vinaya')):
        if not sub.startswith(au):
            continue
        p = f'{B}/translation/en/{tr_}/{sub}/{stem}_translation-en-{tr_}.json'
        if os.path.exists(p):
            return p, tr_
    return None, None

def is_head(k):
    tail = k.split(':', 1)[1] if ':' in k else k
    parts = tail.split('.')
    try:
        return parts[0] == '0' or parts[-1] == '0'
    except Exception:
        return False

def load_text(path, en_path, keep=False):
    root = json.load(open(path))
    en = json.load(open(en_path)) if en_path else {}
    lines = []
    title_p = title_e = ''
    for k, v in root.items():
        v = v.strip()
        e = (en.get(k) or '').strip()
        if not v and not e:
            continue
        tail = k.split(':', 1)[1] if ':' in k else k
        if tail == '0.2' or (tail == '0.1' and not title_p):
            title_p = v; title_e = e or title_e
        l = [v]
        if e or is_head(k):
            l.append(e)
        if is_head(k):
            l.append(1)
        elif keep:
            l.append(0)
        if keep:
            l.append(k.split(':', 1)[0])
        lines.append(l)
    return title_p, title_e, lines

def group_key(rel):
    parts = rel.split('/')
    if parts[0] == 'sutta':
        if parts[1] in ('dn', 'mn'): return parts[1]
        if parts[1] in ('sn', 'an'): return parts[2]            # sn1.. an1..
        return parts[2]                                      # kn/<book>
    if parts[0] == 'vinaya':
        return re.sub(r'_root-pli-ms\.json$', '', parts[1]) if parts[1].endswith('.json') else parts[1]
    if parts[0] == 'abhidhamma':
        return parts[1]
    return parts[1]

root_dir = f'{B}/root/pli/ms'
files = [os.path.relpath(p, root_dir) for p in glob.glob(f'{root_dir}/**/*_root-pli-ms.json', recursive=True)]
groups = collections.defaultdict(list)
for rel in files:
    groups[(rel.split('/')[0], group_key(rel))].append(rel)

KN = {'kp': ('Khuddakapāṭha', 'Short Passages'), 'dhp': ('Dhammapada', 'The Path of Dhamma'), 'ud': ('Udāna', 'Inspired Utterances'),
      'iti': ('Itivuttaka', 'As It Was Said'), 'snp': ('Suttanipāta', 'The Group of Discourses'), 'vv': ('Vimānavatthu', 'Stories of Heavenly Mansions'),
      'pv': ('Petavatthu', 'Stories of Ghosts'), 'thag': ('Theragāthā', 'Verses of the Senior Monks'), 'thig': ('Therīgāthā', 'Verses of the Senior Nuns'),
      'tha-ap': ('Therāpadāna', 'Stories of the Senior Monks'), 'thi-ap': ('Therīapadāna', 'Stories of the Senior Nuns'),
      'bv': ('Buddhavaṃsa', 'Chronicle of the Buddhas'), 'cp': ('Cariyāpiṭaka', 'Basket of Conduct'), 'ja': ('Jātaka', 'Birth Stories'),
      'mnd': ('Mahāniddesa', 'The Great Exposition'), 'cnd': ('Cūḷaniddesa', 'The Lesser Exposition'), 'ps': ('Paṭisambhidāmagga', 'The Path of Discrimination'),
      'ne': ('Nettippakaraṇa', 'The Guide'), 'pe': ('Peṭakopadesa', 'Pitaka Disclosure'), 'mil': ('Milindapañha', 'Questions of King Milinda')}
AB = {'ds': ('Dhammasaṅgaṇī', 'Enumeration of Phenomena'), 'vb': ('Vibhaṅga', 'The Book of Analysis'), 'dt': ('Dhātukathā', 'Discourse on Elements'),
      'pp': ('Puggalapaññatti', 'Description of Individuals'), 'kv': ('Kathāvatthu', 'Points of Controversy'), 'ya': ('Yamaka', 'The Book of Pairs'),
      'patthana': ('Paṭṭhāna', 'The Book of Conditional Relations')}
VIN = {'pli-tv-bu-pm': ('Bhikkhu Pātimokkha', "Monks' Code of Rules"), 'pli-tv-bi-pm': ('Bhikkhunī Pātimokkha', "Nuns' Code of Rules"),
       'pli-tv-bu-vb': ('Bhikkhu Vibhaṅga', "Monks' Analysis"), 'pli-tv-bi-vb': ('Bhikkhunī Vibhaṅga', "Nuns' Analysis"),
       'pli-tv-kd': ('Khandhaka', 'The Chapters'), 'pli-tv-pvr': ('Parivāra', 'The Compendium')}

collections_t = {'vinaya': [], 'sutta': [], 'abhidhamma': []}
en_counts = collections.Counter()
total_units = 0
order = {'dn': (0, 1), 'mn': (0, 2)}
def sec_sort(item):
    (pit, g), _ = item
    m = re.match(r'(sn|an)(\d+)$', g)
    if pit == 'sutta':
        if g == 'dn': return (0, 0, 0)
        if g == 'mn': return (0, 1, 0)
        if m and m.group(1) == 'sn': return (0, 2, int(m.group(2)))
        if m: return (0, 3, int(m.group(2)))
        return (0, 4, list(KN).index(g) if g in KN else 99)
    if pit == 'vinaya':
        return (1, list(VIN).index(g) if g in VIN else 99, 0)
    return (2, list(AB).index(g) if g in AB else 99, 0)

for (pit, g), rels in sorted(groups.items(), key=sec_sort):
    rels = sorted(rels, key=lambda r: nat(os.path.basename(r)))
    units = []
    has_en = 0
    for rel in rels:
        ep, au = english_for(rel)
        tp, te, lines = load_text(f'{root_dir}/{rel}', ep, keep=(g == 'dhp'))
        if not lines:
            continue
        uid = os.path.basename(rel).replace('_root-pli-ms.json', '')
        if ep: has_en += 1
        title = (te or tp or uid)
        u = {'id': uid, 'title': title, 'pali': tp, 'ref': uid, 'lines': lines}
        if te and tp:
            u['title'] = te
        units.append(u)
        collections_t[pit]
        catalog['index'].append(['tipitaka-' + pit, 'x_' + g, uid, f'{uid.upper()} · {te or tp}', 'tp', tp if te else ''])
    if not units:
        continue
    cid = 'x_' + g
    dump(cid, {'units': units})
    total_units += len(units)
    m = re.match(r'(sn|an)(\d+)$', g)
    if pit == 'sutta':
        if g in ('dn', 'mn'):
            title = {'dn': 'Dīgha Nikāya', 'mn': 'Majjhima Nikāya'}[g]; sub = {'dn': 'Long Discourses', 'mn': 'Middle Discourses'}[g]; grp = 'Nikāyas'
        elif m:
            nm = names.get(g, '')
            title = ('Saṃyutta ' if m.group(1) == 'sn' else 'Nipāta ') + m.group(2); sub = nm
            grp = 'Saṃyutta Nikāya · Linked Discourses' if m.group(1) == 'sn' else 'Aṅguttara Nikāya · Numbered Discourses'
        else:
            title, sub = KN.get(g, (g, '')); grp = 'Khuddaka Nikāya · Minor Collection'
    elif pit == 'vinaya':
        title, sub = VIN.get(g, (g, '')); grp = None
    else:
        title, sub = AB.get(g, (g, '')); grp = None
    s = {'id': cid, 'title': title, 'sub': sub, 'count': len(units), 'unitLabel': 'texts', 'hasEn': has_en > 0}
    if grp: s['group'] = grp
    collections_t[pit].append(s)
    en_counts[pit] += has_en

TP = {
    'vinaya': ('tipitaka-vinaya', 'Vinaya Piṭaka', 'विनयपिटक', 'Monastic discipline · Pāli with English (Brahmali)', 'विनय', 'teal', 'Pāli (MS) · Bhikkhu Brahmali'),
    'sutta': ('tipitaka-sutta', 'Sutta Piṭaka', 'सुत्तपिटक', "The Buddha's discourses · Pāli with English (Sujato)", 'सुत्त', 'purple', 'Pāli (MS) · Bhikkhu Sujato / Kelly'),
    'abhidhamma': ('tipitaka-abhidhamma', 'Abhidhamma Piṭaka', 'अभिधम्मपिटक', 'Higher teachings · Pāli original (no open English yet)', 'अभिधम्म', 'pink', 'Pāli (Mahāsaṅgīti)'),
}
for pit, (cid, name, ne, desc, sk, color, en) in TP.items():
    add_collection({'id': cid, 'group': 'tipitaka', 'name': name, 'ne': ne, 'desc': desc, 'sanskrit': sk, 'color': color,
                    'enName': en, 'sections': collections_t[pit], 'pali': True, 'ref': pit[:2].upper(),
                    'noEnglish': pit == 'abhidhamma'})

# ---------------------------------------------------------------- Stutis, mantras, aartis & chants
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stuti_a, stuti_b
STUTI_SECS = [
    ('mantras', 'Vedic & Universal Mantras', 'वैदिक तथा सार्वभौम मन्त्र', stuti_a.MANTRAS),
    ('stotras', 'Stotras & Stutis', 'स्तोत्र तथा स्तुति', stuti_a.STOTRAS),
    ('chalisa', 'Hanumān Chālīsā', 'हनुमान चालीसा', stuti_b.CHALISA),
    ('aartis', 'Aartis & Bhajans', 'आरती तथा भजन', stuti_b.AARTIS),
    ('buddhist', 'Buddhist Chants', 'बौद्ध पाठ', stuti_b.BUDDHIST),
]
stuti_secs = []
for sid, st, stn, items in STUTI_SECS:
    us = []
    for (uid, title, sub, intro, rows) in items:
        lines = [{'n': str(i + 1), 'o': o, 'e': e, 'ne': ne} for i, (o, e, ne) in enumerate(rows)]
        us.append({'id': uid, 'title': title, 'sub': sub, 'intro': intro, 'lines': lines})
        catalog['index'].append(['stuti', 'st_' + sid, uid, title, 'stuti', sub])
    dump('st_' + sid, {'units': us})
    stuti_secs.append({'id': 'st_' + sid, 'title': st, 'titleNe': stn, 'count': len(us), 'unitLabel': 'texts'})
add_collection({'id': 'stuti', 'group': 'stuti', 'name': 'Stutis, Mantras & Aartis', 'ne': 'स्तुति, मन्त्र तथा आरती',
                'desc': 'Prayers, hymns and chants · English & Nepali meanings', 'sanskrit': 'स्तुति', 'color': 'orange',
                'enName': 'Traditional texts · meanings drafted by Claude', 'ref': 'ST', 'sections': stuti_secs})

catalog['groups'] = [
    {'id': 'vedas', 'title': 'The Four Vedas', 'ne': 'चार वेद'},
    {'id': 'gita', 'title': 'Bhagavad Gītā', 'ne': 'भगवद्गीता'},
    {'id': 'tipitaka', 'title': 'Tripiṭaka · Pāli Canon', 'ne': 'त्रिपिटक'},
    {'id': 'stuti', 'title': 'Stutis, Mantras & Aartis', 'ne': 'स्तुति, मन्त्र तथा आरती'},
]
catalog['built'] = '2026-12-01'
with open(f'{OUT}/catalog.json', 'w', encoding='utf8') as f:
    json.dump(catalog['collections'], f, ensure_ascii=False, separators=(',', ':'))
# search index: compact arrays, gz
idx = json.dumps(catalog['index'], ensure_ascii=False, separators=(',', ':')).encode()
open(f'{OUT}/index.json.gz', 'wb').write(gzip.compress(idx, 9, mtime=0))
open(f'{OUT}/groups.json', 'w', encoding='utf8').write(json.dumps(catalog['groups'], ensure_ascii=False))

tot = sum(os.path.getsize(p) for p in glob.glob(f'{OUT}/**/*', recursive=True) if os.path.isfile(p))
print('files', len(glob.glob(f'{OUT}/c/*')), 'total MB', round(tot / 1e6, 1), 'tipitaka units', total_units, dict(en_counts), stats)
