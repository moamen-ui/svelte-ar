"""Translation kit. A page is named by its place below apps/svelte.dev/content, without .md, "$" and "/index"
(docs/svelte/02-runes/02-state, tutorial/01-svelte/04-logic/01-if-blocks, blog/2023-09-20-runes).
python3 tools/translate.py prep            work/<page>.en.md: the English page without front matter and code blocks (⟦CODE n⟧) and,
                                           on API pages, without the part made from source code (⟦API⟧)
python3 tools/translate.py check [page …]  compares work/<page>.ar.md with the English page;
                                           'hint' lines (named pages only): a first use in a section that may lack its brackets
python3 tools/translate.py join [page …]   writes the checked pages, with code and the English heading ids, into apps/svelte.dev/content
python3 tools/translate.py titles          writes the titles of tools/titles.json into the pages that have only a title
The English pages come from the git commit in .baseline. Titles of docs and tutorial pages are in tools/titles.json, not in the page files."""
import re, os, sys, json, subprocess, collections, functools
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = R + '/work/'; C = 'apps/svelte.dev/content/'
rd = lambda p: open(p, encoding='utf8').read()
def wr(p, t):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf8').write(t)
def git(*a): return subprocess.run(['git', '-C', R, *a], check=True, capture_output=True, text=True).stdout
BASE = rd(R + '/.baseline').strip()
TITLES = json.load(open(R + '/tools/titles.json', encoding='utf8'))
@functools.lru_cache(None)
def files():
    """page name -> file; pages that have only front matter are in files()[1]."""
    full, bare_ = {}, {}
    names = [x for x in git('ls-tree', '-r', '--name-only', '-z', BASE, C).split('\0') if x.endswith('.md') and '+assets' not in x]
    for f in names:
        p = re.sub(r'(?<=.)/index$', '', f[len(C):-3]).replace('$', '')
        (full if front(source(f))[1].strip() else bare_)[p] = f
    return full, bare_
def pages(): return sorted(files()[0])
@functools.lru_cache(None)
def sources():
    names = [x for x in git('ls-tree', '-r', '--name-only', '-z', BASE, C).split('\0') if x.endswith('.md')]
    out = subprocess.run(['git', '-C', R, 'cat-file', '--batch'], input=''.join(f'{BASE}:{n}\n' for n in names).encode(), check=True, capture_output=True).stdout
    found, i = {}, 0
    for n in names:
        j = out.index(b'\n', i); size = int(out[i:j].split()[-1])
        found[n] = out[j + 1:j + 1 + size].decode().replace('\r\n', '\n'); i = j + 1 + size + 1
    return found
def source(f): return (sources()[f] if f in sources() else git('show', f'{BASE}:{f}')).lstrip('\ufeff')
PATCH = {}   # places that differ from svelte.dev on purpose, after join: page -> [(English text, ours)]
API = re.compile(r'(?m)^```js\n// @noErrors\nimport .*', re.S)   # from here on made from the source code by sync-docs

def split(p):
    """The page's front matter lines, its text without code, the code blocks, and the generated API part."""
    f, t = front(source(files()[0][p])); api = ''
    if '98-reference' in p and (m := API.search(t)): t, api = t[:m.start()] + '⟦API⟧\n', t[m.start():]
    out, code, end, block = [], [], None, []
    for l in t.split('\n'):
        if end is None:
            m = re.match(r'[ \t>]*(`{3,}|~{3,})', l)
            if m: end, block = r'[ \t>]*' + m[1] + r'+[ \t]*$', [l]
            else: out.append(l)
        else:
            block.append(l)
            if re.match(end, l):
                code.append('\n'.join(block)); out.append(re.match(r'[ \t>]*', block[0])[0] + f'⟦CODE {len(code)}⟧'); end = None
    if end: raise SystemExit('open code block in ' + p)
    return f, '\n'.join(out).strip() + '\n', code, api

def front(t):
    m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    return (m[1].split('\n'), t[m.end():]) if m else ([], t)
BLOG = r'(title|description):'
def blog_head(f): return '---\n' + '\n'.join(l for l in f if re.match(BLOG, l)) + '\n---\n'

HEAD = r'(?m)^(#{1,6}) +(.+?)[ \t]*$'
A = '\u0600-\u06ff'
P = rf'(?<![{A}])(?:و|ف)?(?:ال|لل|بال|كال|ب|ل)?'
# TERMS.md: these stay in English, so their Arabic translations must not appear.
WRONG = [(P + ar + rf'(?![{A}])', en) for ar, en in (
    ('(?:إضافات برمجية|ملحقات|مكوّن إضافي|مكونات إضافية)', 'plugins'), ('(?:مُ?كو[ّ]?نات|مُ?كو[ّ]?ن)', 'component'), ('(?:حزمة|حزم|حُزم|تحزيم|يحزم)', 'package / bundle / bundling'), ('مُ?حز[ّ]?م', 'bundler'),
    ('(?:اعتمادية|اعتماديات|تبعية|تبعيات)', 'dependency'), ('خادم (?:ال)?(?:تطوير|مطوّ?رين)', 'dev server'), ('(?:خط[ّ]?اف|خطافات)', 'hook'), ('(?:ترحيل|ترحيلات)', 'migration'), ('تقسيم الشيفرة', 'code splitting'),
    ('تم(?:ّ?ت)? (?=ال)', 'a verb instead of «تم»; not a word that stays'), ('(?:مخزن|مخازن)(?! (?:ال)?بيانات)', 'store'), ('(?:مقتطف|مقتطفات)(?! (?:ال)?(?:شيفرة|من))', 'snippet'),
    ('(?:تأثير|تأثيرات) (?:ال)?جانبي(?:ة)?', 'side effect'), ('(?:مُ?حو[ّ]?ل|مُ?حولات)(?= (?:ال)?(?:النشر|SvelteKit|Node))', 'adapter'), ('(?:مُ?هيّئ|مهايئ|مهايئات)', 'adapter'), ('التصيير المسبق|العرض المسبق', 'prerendering'), ('(?:الترطيب|ترطيب|الإماهة)', 'hydration'),
    ('(?:خرائط|خريطة) (?:ال)?(?:مصدر|شيفرة|مصادر)', 'source map'), ('وسيط برمجي|برمجيات? وسيطة', 'middleware'), ('(?:وكيل|بروكسي)', 'proxy / agent'), ('(?:وحدات|وحدة|وحدتين|وحدتان)(?! (?:ال)?(?:تحكم|زمنية|زمن|معالجة|قياس|تخزين))', 'module'),
    ('(?:هزّ? الشجرة)', 'tree-shaking'), ('التخزين المؤقت|ذاكرة التخزين المؤقت|الذاكرة المؤقتة', 'cache'), ('(?:عامل|عمّال|عمال) (?:ال)?(?:ويب|خدمة)', 'worker'), ('نقطة (?:ال)?نهاية|نقاط (?:ال)?نهاية', 'endpoint'), ('(?:ربط|ارتباط) ثنائي(?: الاتجاه)?', 'two-way binding'))]
ONLY = rf'[{A}] \((?:components?|props?|snippets?|slots?|stores?|runes?|effects?|derived|signals?|bindings?|actions?|attachments?|transitions?|animations?|context|adapters?|prerender(?:ing)?|hydration|load functions?|form actions?|routes?|routing|layouts?|endpoints?|plugins?|packages?|bundles?|bundlers?|bundling|chunks?|modules?|dependency|dependencies|hooks?|dev server|middleware|proxy|assets?|migration|cache|minify|source maps?|polyfills?|HMR|SSR|CSR|SSG|SPA|template|reactivity)\)'
def bare(a): return re.sub(r'`[^`\n]*`|<[^>]*>|\]\([^)]*\)|⟦[^⟧]*⟧|\{\{.*?\}\}', '', a)
def terms(a):
    a, w = bare(front(a)[1]), []
    for rx, en in WRONG:
        for m in re.finditer(rx, a): w.append(f'"{a[max(0, m.start() - 12):m.end() + 12]}": write {en} in English'.replace('\n', ' '))
    m = re.search(ONLY, a)
    if m: w.append(f'"{m[0]}": English only, without Arabic and brackets')
    m = re.search(rf'(?:ال|لل)ـ?[A-Za-z]|(?:ال|لل)ـ(?=[A-Za-z`])', a)
    if m: w.append(f'"{a[m.start():m.end() + 10]}": a space between «الـ» and the English word')
    for part in re.split(r'(?m)^#{1,6} ', a):
        twice = [k for k, n in collections.Counter(x.lower() for x in re.findall(rf'[{A}] \(([A-Za-z][a-z -]+)\)', part)).items() if n > 1]
        if twice: w.append(f'brackets twice in the section "{part.strip()[:30]}": {twice[:4]}')
    for m in re.finditer(HEAD, a):
        if re.search(rf'[{A}] \((?:function|object|property|class|method|argument|parameter|array|option|type|environment|framework|runtime)\)', m[2]): w.append(f'brackets in the heading "{m[2][:40]}"')
    return w

# First uses that probably lack the English word in brackets: hints to look at, not problems.
FIRST = (('(?:دالة|دوال)(?! الصنف)', 'function'), ('(?:كائن|كائنات|كائنًا)', 'object'), ('(?:خاصية|خصائص|خاصيتين|خاصيتان)', 'property'), ('(?:حدث|أحداث|حدثًا)', 'event'),
    ('(?:واجهة|واجهات)(?! (?:ال)?(?:مستخدم|سطر|رسومية|ويب))', 'interface'), ('(?:صنف|أصناف|صنفًا)', 'class'), ('(?:مصفوفة|مصفوفات)', 'array'), ('(?:وسيط|وسائط|وسيطًا)', 'argument'),
    ('(?:معامل|معاملات|معاملًا)', 'parameter'), ('(?:نص برمجي|سلسلة نصية|سلاسل نصية)', 'string'), ('(?:إطار|أطر) (?:ال)?عمل', 'framework'),
    ('(?:بيئة|بيئات|وقت) (?:ال)?تشغيل', 'runtime'), ('(?:متغير|متغيرات)(?! (?:ال)?بيئة)', 'variable'), ('(?:سمة|سمات)', 'attribute'), ('(?:عنصر|عناصر)', 'element'), ('(?:توجيه|توجيهات)(?! (?:ال)?(?:صفحة|مستخدم))', 'directive'), ('(?:كتلة|كتل)', 'block'), ('(?:تعبير|تعبيرات)', 'expression'), ('(?:نموذج|نماذج)', 'form'), ('الحالة(?! (?:ال)?(?:ثانية|أولى|سابقة))', 'state'))
def hints(p):
    a, out = re.sub(r'<[^>]*>|\]\([^)]*\)|⟦[^⟧]*⟧|(?m:^[ \t]*\|.*$)', '', front(rd(f'{W}{p}.ar.md'))[1]), []
    for part in re.split(r'(?m)^#{1,6} ', a):
        head, _, body = part.partition('\n')
        for ar, en in FIRST:
            for m in re.finditer(P.replace('|ب|', '|ب|ك|') + ar + rf'(?![{A}])', body):
                if re.match(r'[^\n(.،]{0,30}\([A-Za-z]', body[m.end():]): break
                if body[m.end():].startswith(' `'): continue   # right before a name it may be left out
                if en == 'environment' and re.search(r'(?:متغير|متغيرات) $', body[:m.start()]): continue
                out.append(f'"{head.strip()[:25]}": {en}: …{body[max(0, m.start() - 15):m.end() + 20].strip()}…'.replace('\n', ' '))
                break
    return out

VISIBLE = r'\b(alt|title|text|aria-label)="[^"]*"'
def problems(p):
    e, a, w = rd(f'{W}{p}.en.md'), rd(f'{W}{p}.ar.md'), []
    (fe, be), (fa, ba) = front(e), front(a)
    if [l.split(':')[0] for l in fe] != [l.split(':')[0] for l in fa]: w.append(f'front matter {fe} -> {fa}')
    for n, rx in (('code marks', r'(?m)^.*⟦(?:CODE \d+|API)⟧.*$'), ('headings', r'(?m)^#{1,6}(?= )'), ('containers', r'(?m)^[ \t>]*\[![A-Z]+\]'), ('comments', r'<!--.*?-->'), ('$ or { in text', r'\{\{.*?\}\}')):
        x, y = re.findall(rx, be), re.findall(rx, ba)
        if n == 'containers': x, y = [z.replace(' ', '') for z in x], [z.replace(' ', '') for z in y]
        if x != y: w.append(f'{n} {len(x)}->{len(y)} {[z for z in x if z not in y][:3]}')
    rows = lambda t: [l.count('|') - l.count('\\|') for l in re.sub(r'`[^`\n]*`', '', t).split('\n') if l.lstrip().startswith('|')]
    if rows(be) != rows(ba): w.append(f'table rows {len(rows(be))}->{len(rows(ba))}')
    items = lambda t: re.findall(r'(?m)^[ \t>]*(?:[-*+]|\d+\.) ', t)
    if items(be) != items(ba): w.append(f'list items or their indentation {len(items(be))}->{len(items(ba))}')
    links = lambda t: sorted(re.findall(r'\]\(([^)\s]+)', t))
    if links(be) != links(ba): w.append('links ' + str(list((collections.Counter(links(be)) - collections.Counter(links(ba))) + (collections.Counter(links(ba)) - collections.Counter(links(be))))[:4]))
    tags = lambda t: sorted(re.sub(r'\s+', ' ', re.sub(VISIBLE, r'\1', x)) for x in re.findall(r'</?[A-Za-z][^<>]*>', re.sub(r'`[^`\n]*`', '', t)))
    if tags(be) != tags(ba): w.append('tags ' + str(list(set(tags(be)) ^ set(tags(ba)))[:4]))
    inline = lambda t: collections.Counter(re.findall(r'`[^`\n]+`', t))
    miss = inline(be) - inline(ba); more = [x for x in inline(ba) if x not in inline(be)]
    if sum(miss.values()) > max(1, .05 * sum(inline(be).values())): w.append(f'inline code missing {list(miss)[:4]}')
    if more: w.append(f'inline code not in the English page {more[:4]}')
    if re.search('[\u200e\u200f\u202a-\u202e\u2066-\u2069]', a): w.append('direction mark')
    if re.search('[٠-٩]', a): w.append('Arabic-Indic digit')
    if 'اً' in a: w.append('tanween اً (write ًا)')
    if re.search(rf'[{A}]\s*[,;?](?=\s|$)', ba): w.append('Latin , ; or ? after an Arabic word')
    if re.search(r'(?m)^#.*\[#[^\]]+\]$', ba): w.append('heading id (the kit adds them)')
    paragraphs = lambda t: len([x for x in re.split(r'\n\s*\n', t) if x.strip()])
    if paragraphs(be) != paragraphs(ba): w.append(f'paragraphs {paragraphs(be)}->{paragraphs(ba)}')
    left = [l.strip()[:60] for l in bare(ba).split('\n') if len(re.findall(r'[A-Za-z][A-Za-z-]+', l)) >= 6 and not re.search(f'[{A}]', l)
            and not re.match(r'(https?:|<|—|- <|\||#+ \S+$)', l.strip())]
    if left: w.append(f'English lines {left[:3]}')
    return w + terms(a)

def slug(names):
    """The English heading ids, made by svelte.dev's own function."""
    js = "import {slugify} from '%s/packages/site-kit/src/lib/markdown/utils.ts';console.log(JSON.stringify(JSON.parse(process.argv[1]).map((x)=>slugify(x))))" % R
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js, json.dumps(names)], check=True, capture_output=True, text=True).stdout)

def title(f):
    """Front matter with our title in place of the English one."""
    out = []
    for l in f:
        m = re.match(r'(title|label): *(.*)$', l)
        if l.startswith('NOTE:'): continue
        if m: x = m[2].strip('\'"'); l = f'{m[1]}: ' + (json.dumps(TITLES[x], ensure_ascii=False) if x in TITLES else m[2])
        out.append(l)
    return out

def join(p):
    f, en, code, api = split(p); fa, body = front(rd(f'{W}{p}.ar.md'))
    he, ha = re.findall(HEAD, en), re.findall(HEAD, body); names = iter(zip(slug([x[1] for x in he]), he))
    def head(m):
        i, (h, text) = next(names)
        return m[0] if text == m[2] else f'{m[1]} {m[2]} [#{i}]'
    body = re.sub(HEAD, head, body)
    if p.startswith('blog/'):
        ours = {l.split(':')[0]: l for l in fa}
        f = [ours.get(l.split(':')[0], l) if re.match(BLOG, l) else l for l in f]
    else: f = title(f)
    body = re.sub(r'[ \t>]*⟦CODE (\d+)⟧', lambda m: code[int(m[1]) - 1], body)
    if api: body = body.rstrip() + '\n'
    if api: body = body.replace('⟦API⟧\n', '<div class="from-source" dir="ltr" lang="en">\n\n' + api.strip() + '\n\n</div>\n')
    t = '---\n' + '\n'.join(f) + '\n---\n\n' + body.strip() + '\n'
    for x, y in PATCH.get(p, ()):
        if x not in t: raise SystemExit(f'{p}: patch does not fit: {x[:60]}')
        t = t.replace(x, y)
    wr(f'{R}/{files()[0][p]}', t)

if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else ''
    if c == 'prep':
        n = 0
        for p in pages():
            f, t, code, api = split(p)
            if p.startswith('blog/'): t = blog_head(f) + '\n' + t
            wr(f'{W}{p}.en.md', t); n += len(t)
            if t.strip() == '⟦API⟧': wr(f'{W}{p}.ar.md', t)   # nothing written by hand on this page
        print(len(pages()), 'pages', n, 'characters without code')
    elif c == 'titles':
        for p, f in files()[1].items(): wr(f'{R}/{f}', '---\n' + '\n'.join(title(front(source(f))[0])) + '\n---\n')
        print(len(files()[1]), 'title files')
    elif c in ('check', 'join'):
        todo = [re.sub(r'^(.*/)?work/|\.(ar|en)\.md$', '', x).replace('$', '') for x in sys.argv[2:]] or pages(); bad = 0; miss = []
        for p in todo:
            if p not in files()[0]: raise SystemExit('no such page: ' + p)
            if not os.path.exists(f'{W}{p}.ar.md'): miss.append(p); continue
            w = problems(p)
            if w: bad += 1; print(p, '|', ' ; '.join(w))
            elif c == 'join': join(p)
            if c == 'check' and len(sys.argv) > 2:
                for h in hints(p): print('hint', p, '|', h)
        print('pages', len(todo), 'missing', len(miss), miss[:5], 'with problems', bad)
        sys.exit(1 if bad or miss else 0)
    else: print(__doc__)
