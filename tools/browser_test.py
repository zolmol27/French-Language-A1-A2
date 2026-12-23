"""
Chapter test: plays a chapter for real, the way a learner would.

    python3 tools/browser_test.py ch02          one chapter
    python3 tools/browser_test.py ch02 ch46     several
    python3 tools/browser_test.py               every chapter in the folder

With --shots every tab is saved as a picture in tools/out/, and the story as a
PDF. The other options are in tools/testkit.py. What the site does in every chapter (buttons, messages, the
night switch, saving ...) is tested once, in tools/site_test.py; speaking on
many devices in tools/speech_test.py.

What it checks, for each chapter:
  1. The page loads without script errors.
  2. Every story word has a translation, in English and in Hungarian.
  3. Printed, each story page fills most of an A4 sheet and doesn't overflow.
  4. Every tab can be finished with the right answers, and reaches full marks:
     grammar, words, games (sort, memory, dialogue, spot, true/false), gaps,
     build, connect, translate, listening, talk, crossword, write.
  5. Three sentences can be spoken one after the other, with an iPad-like
     recogniser that never reports when it has stopped.
  6. In Hungarian, every exercise prompt and tab label is Hungarian.
  7. On a phone-sized screen no tab is wider than the screen.
"""
import glob, json, os, re
from testkit import FAST, OUT, ROOT, Suite

suite = Suite('chapters', at_once=min(5, (os.cpu_count() or 1) + 1), limit=110, device='ipad-chrome')
QUICK = FAST + 'PACE=1;READ=5;QUIRKS=QUIRKS.filter(q=>q!=="deafAfterSound");0'   # that quirk has its own cases in speech_test.py
bare = lambda s: re.sub(r'[.,!?;:«»]', '', s).strip()


async def score(p, tab):
    return await p.js("tab=>(a=>[+a[1],+a[2]])(document.querySelector('#t-'+tab).getAttribute('aria-label').match(/(\\d+)\\D+(\\d+)/))", tab)

async def full(p, tab):
    a, b = await score(p, tab)
    p.check(b > 0 and a == b, f'{tab}: {a} of {b} after answering everything correctly')

async def presses(p, selectors):
    """Presses many buttons in a row inside the page. The first press of each kind is a real click, elsewhere."""
    missing = await p.js("list=>list.filter(s=>{const e=document.querySelector(s);if(e)e.click();return !e})", selectors)
    p.check(not missing, f'buttons that are not there: {missing[:3]}')

async def typed(p, bank, answers, skip=()):
    for i, a in enumerate(answers):
        if i not in skip: await p.answer(f'{bank}-{i}', a)


async def story(p, S):
    for lang in ['en', 'hu']:
        if lang == 'hu': await p.click('[data-lang=hu]')
        missing = await p.js("[...document.querySelectorAll('#pages .w')].filter(w=>!w.dataset.g).map(w=>w.textContent)")
        p.check(not missing, f'{lang}: words without a translation: {missing[:8]}')
    labels = await p.js("[...document.querySelectorAll('#rope span')].map(s=>s.textContent)")
    p.check(labels[0] == 'Történet' and labels[-1] == 'Írás', f'Hungarian tab labels: {labels}')
    english = await p.js("""(()=>{const S=Workbook._test.state().S;return [...S.drills,...S.pairs,...S.gaps,...S.build,...S.translate,...S.fromStory,...S.choose,...S.connect,...S.phrases.flatMap(g=>g.items)].filter(q=>!q.hu).map(q=>q.en)})()""")
    p.check(not english, f'items without Hungarian: {english[:5]}')
    await p.click('[data-lang=en]')
    under = await p.count('.w.k'); p.check(under >= 40, f'only {under} words underlined')
    await p.shot(f'{S["id"]}-story')
    await p.click('[data-read="0"]'); await p.click('[data-read="1"]')
    await full(p, 'story')

async def printed(p, S):
    await p.pg.set_viewport_size({'width': 794, 'height': 1123}); await p.pg.emulate_media(media='print')   # an A4 sheet at 96 dpi
    pages = await p.js("""[...document.querySelectorAll('.page')].map(p=>{const ps=[...p.querySelectorAll('p')];const last=ps[ps.length-1].getBoundingClientRect(),box=p.getBoundingClientRect();
      const cs=getComputedStyle(p),inner=box.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);return {over:p.scrollHeight>p.clientHeight+2,fill:(last.bottom-box.top-parseFloat(cs.paddingTop))/inner}})""")
    for i, f in enumerate(pages):
        p.check(not f['over'], f'printed page {i + 1} overflows its A4 sheet')
        p.check(f['fill'] >= 0.78, f'printed page {i + 1} is only {f["fill"]:.0%} full (story too short)')
    if p.shots: await p.pg.pdf(path=os.path.join(OUT, f'{S["id"]}-story.pdf'), prefer_css_page_size=True)
    await p.pg.emulate_media(media='screen'); await p.pg.set_viewport_size({'width': 1280, 'height': 900})

async def games(p, S):
    await p.click('#t-games')
    await p.click('.sortbox[data-g="0"] [data-si="0"]'); await p.click(f'.sortbox[data-g="0"] [data-bi="{S["sort"][0]["items"][0][1]}"]')
    await presses(p, [x for g, box in enumerate(S['sort']) for i, (_, b) in enumerate(box['items']) if (g, i) != (0, 0)
                      for x in (f'.sortbox[data-g="{g}"] [data-si="{i}"]', f'.sortbox[data-g="{g}"] [data-bi="{b}"]')])
    cards = await p.js('Workbook._test.cards()')   # the page tells where each pair lies
    await presses(p, [f'[data-card="{i}"]' for w in sorted({c['w'] for c in cards}) for i, c in enumerate(cards) if c['w'] == w])
    p.check(await p.count('.card.got') == len(cards), 'memory: not every pair could be found')
    await presses(p, [f'.dlg[data-d="{i}"] [data-line="{j}"]' for i, d in enumerate(S['dialogues']) for j in range(len(d['lines']))])
    spot = []
    for i, q in enumerate(S['spot']):
        ws = re.sub(r' ([?!:;»])', '\u00a0\\1', q['fr']).split(' ')
        spot.append(f'[data-sp="{i}"][data-j="{[bare(x).lower() for x in ws].index(bare(q["bad"]).lower())}"]')
    await presses(p, spot)
    await presses(p, [f'[data-tf="{i}"][data-v="{str(q["ok"]).lower()}"]' for i, q in enumerate(S['truefalse'])])
    await full(p, 'games'); await p.shot(f'{S["id"]}-games')

async def build(p, S):
    await p.click('#t-build')
    for _ in S['build'][0]['fr'].split():   # the first sentence with real clicks
        left = p.pg.locator('[data-b="0"] .tiles:not(.put) button')
        if await left.count(): await p.click(f'[data-b="0"] .tiles:not(.put) [data-t="{min(await left.evaluate_all("b=>b.map(x=>+x.dataset.t)"))}"]')
    await presses(p, [f'[data-b="{i}"] .tiles:not(.put) [data-t="{t}"]' for i, q in enumerate(S['build']) if i for t in range(len(re.sub(r'[.,!?;:«»]', '', q['fr']).split()))])
    await full(p, 'build')

async def connect(p, S):
    await p.click('#t-connect'); await presses(p, [f'[data-ch="{i}"][data-o="{q["a"]}"]' for i, q in enumerate(S['choose'])])
    await typed(p, 'connect', [q['fr'] for q in S['connect']])
    await p.shot(f'{S["id"]}-connect'); await full(p, 'connect')

async def talk(p, S):
    """Three rounds; the 15 seconds a round needs to count are lowered."""
    await p.click('#t-talk'); await p.shot(f'{S["id"]}-talk'); await p.js('FR.talk.LIMITS.count=1')
    p.check(await p.count('.phrase') == sum(len(x['say']) for x in S['talk']['steps']), 'talk: round 1 does not show every phrase')
    await p.js(f'SAY=[{json.dumps(S["talk"]["model"])}];0')
    await p.click('[data-go]'); await p.until("document.querySelector('.phrase.y')", 'talk: no phrase turns green although it was said')
    await p.wait(1.1); await p.click('[data-go]'); await p.until("document.querySelector('.after')", 'talk: nothing after the round')
    after = await p.text('.after'); p.check('words per minute' in after and 'Connectors you used' in after, 'talk: no speed or no linking words after the round')
    await p.pg.check('[name=talkmode][value=clock]')
    for i in range(2):
        await p.click('[data-go]'); await p.wait(1.1)
        p.check(await p.count('.help .phrase') == (len(S['talk']['words']) if i == 0 else 0), f'talk: round {i + 2} shows the wrong help')
        await p.click('[data-go]'); await p.wait(.1)
    await full(p, 'talk')

async def translate(p, S):
    """Speaks three sentences and types the others."""
    await p.click('#t-translate')
    spoken = [('translate', len(S['translate']) - 1), ('fromStory', 0), ('fromStory', len(S['fromStory']) - 1)]
    for k in ['translate', 'fromStory']: await typed(p, k, [q['fr'] for q in S[k]], [i for x, i in spoken if x == k])
    await p.js(f"SAY={json.dumps([re.sub(r'[.!?]', '', S[k][i]['fr']).strip() for k, i in spoken])};0")
    for k, i in spoken:
        await p.click(f'[data-mic="{k}-{i}"]')
        await p.until(f"document.querySelector('[data-row=\"{k}-{i}\"]').className==='ok'", f'speaking {k} {i + 1}: not accepted', 5)
    await full(p, 'translate')

async def listen(p, S):
    await p.click('#t-listen')
    for i, d in enumerate(S['listening']):
        await p.js('SPOKEN=[];0'); await p.click(f'[data-play="{i}"]')
        await p.until(f"!document.querySelector('[data-lq=\"{i}-0\"][disabled]')&&!speechSynthesis.speaking&&SPOKEN.length>={len(d['lines'])}", f'listening {i + 1}: not every line was spoken')
        said, who = await p.js('SPOKEN'), {}
        p.check(len(said) == len(d['lines']), f'listening {i + 1}: {len(said)} of {len(d["lines"])} lines were spoken')
        for l, x in zip(d['lines'], said): who.setdefault(l.get('who', ''), set()).add(x['voice'])
        p.check(all(len(v) == 1 for v in who.values()), f'listening {i + 1}: a speaker changes voice')
        if len(who) > 1: p.check(len(set().union(*who.values())) > 1, f'listening {i + 1}: two speakers share one voice')
    await presses(p, [f'[data-lq="{i}-{j}"][data-o="{q["a"]}"]' for i, d in enumerate(S['listening']) for j, q in enumerate(d['questions'])])
    await typed(p, 'dictation', [q['fr'] for q in S.get('dictation', [])])
    await p.shot(f'{S["id"]}-listen'); await full(p, 'listen')

async def crossword(p, S):
    await p.click('#t-crossword'); n = await p.count('[data-clue]')
    p.check(n >= 10, f'crossword: only {n} words placed')
    await presses(p, [x for k in range(n) for x in (f'[data-clue="{k}"]', '#cwWord')])
    await full(p, 'crossword')

async def write(p, S):   # the example answers use every word
    await p.click('#t-write')
    for i, w in enumerate(S['write']): await p.pg.fill(f'#write-{i}', w['model'])
    await full(p, 'write')

async def phone(p, S):
    await p.pg.set_viewport_size({'width': 390, 'height': 844})
    for k in await p.js("[...document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab)"):
        await p.js(f"document.querySelector('[data-tab={k}]').click()"); await p.fits(f'phone: the {k} tab')
    await p.shot(f'{S["id"]}-phone', full=False)


async def play(p):
    await p.js(QUICK)
    p.check(not await p.count('#banner'), 'the page shows a problem banner')
    S = await p.js('Workbook._test.state().S')
    await story(p, S); await printed(p, S)
    await p.click('#t-grammar'); await typed(p, 'drill', [q['a'] for g in S['grammar'] for q in g['drill']]); await full(p, 'grammar')
    await p.click('#t-words'); await p.click('[data-mode=test]'); await typed(p, 'words', [w['fr'] for g in S['vocab'] for w in g['words']])
    await typed(p, 'phrases', [q['fr'] for g in S.get('phrases', []) for q in g['items']]); await full(p, 'words')
    await games(p, S)
    await p.click('#t-gaps'); await presses(p, [f'#bank [data-w="{i}"]' for i in range(len(S['pairs']))])
    await typed(p, 'gaps', [q['a'] for q in S['gaps']]); await full(p, 'gaps')
    await build(p, S)
    if S.get('connect'): await connect(p, S)
    await translate(p, S)
    if S.get('listening'): await listen(p, S)
    if S.get('talk'): await talk(p, S)
    await crossword(p, S); await write(p, S); await phone(p, S)

for f in sorted(glob.glob(os.path.join(ROOT, 'chapters', 'ch[0-9][0-9].js'))):
    cid = os.path.basename(f)[:4]
    suite.case(cid, start=f'chapters/{cid}.html')(play)

if __name__ == '__main__': suite.main()
