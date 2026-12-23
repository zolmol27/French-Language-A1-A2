"""
Browser test: plays a chapter page for real, the way a learner would.

    python3 tools/browser_test.py ch02          one chapter
    python3 tools/browser_test.py all           every chapter in the folder

Needs Python with Playwright (pip install playwright) and Chrome or Chromium.
Pass --chrome /path/to/chrome if it isn't found on its own. Screenshots go to
tools/out/. Exit code 0 means every check passed. tools/speech_test.py
tests speaking on many devices (refusals, slow answers, no internet).

What it checks, for each chapter:
  1. The page loads without script errors.
  2. Every story word has a translation, in English and in Hungarian.
  3. Printed, each story page fills most of an A4 sheet and doesn't overflow.
  4. Every tab can be finished with the right answers, and reaches full marks:
     grammar, words, games (sort, memory, dialogue, spot, true/false), gaps,
     build, connect, translate, listening, talk, crossword, write.
  5. A wrong answer gets a helpful message, not a crash.
  6. In Hungarian, every exercise prompt and tab label is Hungarian.
  7. On a phone-sized screen no tab is wider than the screen.
  8. Speaking works for several sentences in a row with an iPad-like
     recogniser that never reports when it has stopped.
  9. The answer checker's rules (accents, variants, sound-alikes) hold.
 10. The roadmap page finds the chapter and shows its progress.
 11. Once, with chapter 1: the roadmap's views, the problem log, day and night.
"""
import asyncio, json, os, re, sys, glob, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'out')
URL = 'file://' + ROOT.replace(' ', '%20') + '/'

# A recogniser that behaves like iPad Safari: a second one can't start while
# the first is alive, and stop() never reports an end. SAY holds what is "heard".
IPAD = '''(()=>{const LIST=a=>{const o={length:a.length,item:i=>a[i]};a.forEach((x,i)=>{o[i]=x});return o};let alive=null;window.SAY=[];window.SRlog=[];
class SR{start(){if(alive&&alive!==this)throw new DOMException('busy','InvalidStateError');alive=this;SRlog.push('start');
  setTimeout(()=>{this.onstart&&this.onstart();const said=SAY.shift()||'';const R=(t,f)=>{const x=LIST([{transcript:t}]);x.isFinal=f;return x};
  const w=said.split(' ');setTimeout(()=>this.onresult&&this.onresult({results:LIST([R(w.slice(0,2).join(' '),false)])}),60);
  setTimeout(()=>this.onresult&&this.onresult({results:LIST([R(said,false)])}),160)},30)}
 stop(){SRlog.push('stop')} abort(){SRlog.push('abort');if(alive===this)alive=null}}
window.SpeechRecognition=window.webkitSpeechRecognition=SR;
// Text to speech with two French voices; each utterance "plays" for 15 ms. SPOKEN logs what was said.
window.SPOKEN=[];const V=[{name:'Amélie',lang:'fr-FR'},{name:'Thomas',lang:'fr-FR'}];let q=[],busy=false;
const next=()=>{const u=q.shift();if(!u){busy=false;return}busy=true;SPOKEN.push({text:u.text,voice:u.voice&&u.voice.name,pitch:u.pitch});
  u.onstart&&u.onstart();setTimeout(()=>{u.onend&&u.onend();next()},15)};
window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;this.pitch=1;this.rate=1}};
Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>V,speak:u=>{q.push(u);if(!busy)next()},cancel:()=>{q=[]},onvoiceschanged:null}})})()'''


class Report:
    def __init__(self, name):
        self.name, self.fails, self.passes = name, [], 0

    def ok(self, cond, what):
        if cond:
            self.passes += 1
        else:
            self.fails.append(what)
        return cond


def find_chrome(argv):
    if '--chrome' in argv:
        return argv[argv.index('--chrome') + 1]
    for p in ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
              '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe']:
        if os.path.exists(p):
            return p
    return None  # Playwright's own Chromium


async def score(pg, tab):
    a, b = await pg.evaluate(f"(()=>{{const t=document.querySelector('#t-{tab}').getAttribute('aria-label').match(/(\\d+)\\D+(\\d+)/);return [+t[1],+t[2]]}})()")
    return a, b


async def play(pg, S, r, cid=''):
    """Answers every exercise correctly and checks each tab reaches full marks."""
    async def full(tab):
        a, b = await score(pg, tab)
        r.ok(b > 0 and a == b, f'{tab}: {a} of {b} after answering everything correctly')

    # story
    for i in range(len(S['pages'])):
        await pg.click(f'[data-read="{i}"]')
    await full('story')

    # grammar drills (one wrong first, to check the message)
    await pg.click('#t-grammar')
    drills = [q for g in S['grammar'] for q in g['drill']]
    await pg.fill('#drill-0', 'xyz');
    await pg.press('#drill-0', 'Enter')
    msg = await pg.inner_text('[data-row="drill-0"] .msg')
    r.ok(len(msg) > 5, 'a wrong answer shows a message')
    for i, q in enumerate(drills):
        await pg.fill(f'#drill-{i}', q['a'])
        await pg.press(f'#drill-{i}', 'Enter')
    await full('grammar')

    # words
    await pg.click('#t-words')
    await pg.click('[data-mode=test]')
    V = [w for g in S['vocab'] for w in g['words']]
    for i, w in enumerate(V):
        await pg.fill(f'#words-{i}', w['fr'])
        await pg.press(f'#words-{i}', 'Enter')
    phrases = [q for g in S.get('phrases', []) for q in g['items']]
    for i, q in enumerate(phrases):
        await pg.fill(f'#phrases-{i}', q['fr']); await pg.press(f'#phrases-{i}', 'Enter')
    if phrases:
        await pg.screenshot(path=os.path.join(OUT, f'{cid}-phrases.png'), full_page=True)
    await full('words')

    # games
    await pg.click('#t-games')
    for gi, g in enumerate(S['sort']):
        for ii, (w, b) in enumerate(g['items']):
            await pg.click(f'.sortbox[data-g="{gi}"] [data-si="{ii}"]')
            await pg.click(f'.sortbox[data-g="{gi}"] [data-bi="{b}"]')
    # memory: the engine tells the test where each pair lies
    cards = await pg.evaluate('Workbook._test.cards()')
    for w in sorted(set(c['w'] for c in cards)):
        a, b = [i for i, c in enumerate(cards) if c['w'] == w]
        await pg.click(f'[data-card="{a}"]'); await pg.click(f'[data-card="{b}"]')
    r.ok(await pg.locator('.card.got').count() == len(cards), 'memory: not every pair could be found')
    for i, d in enumerate(S['dialogues']):
        for j, line in enumerate(d['lines']):
            await pg.click(f'.dlg[data-d="{i}"] [data-line="{j}"]')
    for i, q in enumerate(S['spot']):
        ws = re.sub(r' ([?!:;»])', '\u00a0\\1', q['fr']).split(' ')
        bad = [j for j, x in enumerate(ws) if re.sub(r"[.,!?;:«»]", '', x).strip().lower() == re.sub(r"[.,!?;:«»]", '', q['bad']).strip().lower()][0]
        await pg.click(f'[data-sp="{i}"][data-j="{bad}"]')
    for i, q in enumerate(S['truefalse']):
        await pg.click(f'[data-tf="{i}"][data-v="{str(q["ok"]).lower()}"]')
    await full('games')

    # gaps: the word bank, then typing
    await pg.click('#t-gaps')
    for i in range(len(S['pairs'])):
        await pg.click(f'#bank [data-w="{i}"]')
    for i, q in enumerate(S['gaps']):
        await pg.fill(f'#gaps-{i}', q['a']); await pg.press(f'#gaps-{i}', 'Enter')
    await full('gaps')

    # build: tap the tiles in sentence order
    await pg.click('#t-build')
    for i, q in enumerate(S['build']):
        n = len(re.sub(r'[.,!?;:«»]', '', q['fr']).split())
        for _ in range(n):
            left = await pg.eval_on_selector_all(f'[data-b="{i}"] .tiles:not(.put) button', 'b=>b.map(x=>+x.dataset.t)')
            await pg.click(f'[data-b="{i}"] .tiles:not(.put) [data-t="{min(left)}"]')
    await full('build')

    # connect: pick the linking word (one wrong first), then join the sentences
    if S.get('connect'):
        await pg.click('#t-connect')
        await pg.click(f'[data-ch="0"][data-o="{(S["choose"][0]["a"] + 1) % 4}"]')
        r.ok('Not quite' in await pg.inner_text('[data-row="choose-0"] .msg'), 'connect: a wrong pick does not show the right answer')
        await pg.click('#p-connect [data-act=redo]')
        for i, q in enumerate(S['choose']):
            await pg.click(f'[data-ch="{i}"][data-o="{q["a"]}"]')
        for i, q in enumerate(S['connect']):
            await pg.fill(f'#connect-{i}', q['fr']); await pg.press(f'#connect-{i}', 'Enter')
        await pg.screenshot(path=os.path.join(OUT, f'{cid}-connect.png'), full_page=True)
        await full('connect')

    # talk: three rounds; the test lowers the 15 seconds a round needs to count
    if S.get('talk'):
        await pg.click('#t-talk')
        await pg.screenshot(path=os.path.join(OUT, f'{cid}-talk.png'), full_page=True)
        await pg.evaluate('FR.talk.LIMITS.count=1')
        r.ok(await pg.locator('.phrase').count() == sum(len(x['say']) for x in S['talk']['steps']), 'talk: round 1 does not show every phrase')
        await pg.evaluate(f'SAY.push({json.dumps(S["talk"]["model"])})')
        await pg.click('[data-go]'); await pg.wait_for_timeout(1200)
        r.ok(await pg.locator('.phrase.y').count() > 0, 'talk: no phrase turns green although it was said')
        await pg.click('[data-go]'); await pg.wait_for_selector('.after', timeout=6000)
        r.ok('words per minute' in await pg.inner_text('.after') and 'Connectors you used' in await pg.inner_text('.after'), 'talk: no speed or no linking words after the round')
        await pg.check('[name=talkmode][value=clock]')
        for i in range(2):
            await pg.click('[data-go]'); await pg.wait_for_timeout(700)
            r.ok(await pg.locator('.help .phrase').count() == (len(S['talk']['words']) if i == 0 else 0), f'talk: round {i + 2} shows the wrong help')
            await pg.click('[data-go]'); await pg.wait_for_timeout(200)
        await full('talk')

    # translate: type all but three; speak three in a row with the iPad-like recogniser
    await pg.click('#t-translate')
    spoken = [('translate', len(S['translate']) - 1), ('fromStory', 0), ('fromStory', len(S['fromStory']) - 1)]
    for k in ['translate', 'fromStory']:
        for i, q in enumerate(S[k]):
            if (k, i) in spoken: continue
            await pg.fill(f'#{k}-{i}', q['fr']); await pg.press(f'#{k}-{i}', 'Enter')
    texts = [re.sub(r"[.!?]", '', S[k][i]['fr']).replace("'", "'").strip() for k, i in spoken]
    await pg.evaluate(f'SAY.push(...{json.dumps(texts)})')
    for k, i in spoken:
        await pg.click(f'[data-mic="{k}-{i}"]')
        await pg.wait_for_timeout(3500)
        cls = await pg.get_attribute(f'[data-row="{k}-{i}"]', 'class')
        r.ok(cls == 'ok', f'speaking {k} {i + 1}: not accepted (heard "{await pg.input_value(f"#{k}-{i}")}")')
    await full('translate')

    # listening: locked until heard; each speaker keeps a voice; one wrong pick, redo, then all right
    if S.get('listening'):
        await pg.click('#t-listen')
        r.ok(await pg.locator('[data-lq="0-0"][disabled]').count() == 3, 'listening: the answers are open before the document is played')
        for i, d in enumerate(S['listening']):
            await pg.evaluate('SPOKEN.length=0')
            await pg.click(f'[data-play="{i}"]')
            await pg.wait_for_timeout(40 * len(d['lines']) + 300)
            said = await pg.evaluate('SPOKEN')
            r.ok(len(said) == len(d['lines']), f'listening {i + 1}: {len(said)} of {len(d["lines"])} lines were spoken')
            who = {}
            for l, x in zip(d['lines'], said):
                who.setdefault(l.get('who', ''), set()).add(x['voice'])
            r.ok(all(len(v) == 1 for v in who.values()), f'listening {i + 1}: a speaker changes voice')
            if len(who) > 1: r.ok(len(set().union(*who.values())) > 1, f'listening {i + 1}: two speakers share one voice')
        q0 = S['listening'][0]['questions'][0]
        await pg.click(f'[data-lq="0-0"][data-o="{(q0["a"] + 1) % 3}"]')
        r.ok('Not quite' in await pg.inner_text('[data-row="listen-0-0"] .msg'), 'listening: a wrong pick shows the right answer')
        await pg.click('#p-listen [data-act=redo]')
        for i, d in enumerate(S['listening']):
            for j, q in enumerate(d['questions']):
                await pg.click(f'[data-lq="{i}-{j}"][data-o="{q["a"]}"]')
            r.ok(await pg.locator(f'.doc[data-doc="{i}"] details:not([hidden])').count() == 1, f'listening {i + 1}: the transcript does not open after answering')
        for i, q in enumerate(S.get('dictation', [])):
            await pg.fill(f'#dictation-{i}', q['fr']); await pg.press(f'#dictation-{i}', 'Enter')
        await pg.screenshot(path=os.path.join(OUT, f'{cid}-listen.png'), full_page=True)
        await full('listen')

    # crossword: reveal every word
    await pg.click('#t-crossword')
    n = await pg.locator('[data-clue]').count()
    r.ok(n >= 10, f'crossword: only {n} words placed')
    for k in range(n):
        await pg.click(f'[data-clue="{k}"]'); await pg.click('#cwWord')
    await full('crossword')

    # write: the example answers use every word
    await pg.click('#t-write')
    for i, w in enumerate(S['write']):
        await pg.fill(f'#write-{i}', w['model'])
    await full('write')


async def test_chapter(p, chrome, cid):
    r = Report(cid)
    browser = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else await p.chromium.launch()
    ctx = await browser.new_context(viewport={'width': 1280, 'height': 900})
    await ctx.add_init_script(IPAD)
    pg = await ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    await pg.goto(URL + f'chapters/{cid}.html')
    await pg.wait_for_timeout(700)
    r.ok(await pg.locator('#banner').count() == 0, 'the page shows a problem banner: ' + (await pg.inner_text('#banner') if await pg.locator('#banner').count() else ''))
    S = await pg.evaluate('Workbook._test.state().S')

    # 2. translations on every word, both languages
    for lang in ['en', 'hu']:
        if lang == 'hu':
            await pg.click('[data-lang=hu]'); await pg.wait_for_timeout(150)
        missing = await pg.evaluate("[...document.querySelectorAll('#pages .w')].filter(w=>!w.dataset.g).map(w=>w.textContent)")
        r.ok(not missing, f'{lang}: words without a translation: {missing[:8]}')
    await pg.click('[data-lang=en]'); await pg.wait_for_timeout(150)
    under = await pg.locator('.w.k').count()
    r.ok(under >= 40, f'only {under} words underlined')
    await pg.screenshot(path=os.path.join(OUT, f'{cid}-story.png'), full_page=True)

    # 3. printing: each page fills an A4 sheet without overflowing
    await pg.set_viewport_size({'width': 794, 'height': 1123})   # an A4 sheet at 96 dpi
    await pg.emulate_media(media='print')
    fill = await pg.evaluate("""[...document.querySelectorAll('.page')].map(p=>{const ps=[...p.querySelectorAll('p')];const last=ps[ps.length-1].getBoundingClientRect(),box=p.getBoundingClientRect();
      const cs=getComputedStyle(p),inner=box.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);return {over:p.scrollHeight>p.clientHeight+2,fill:(last.bottom-box.top-parseFloat(cs.paddingTop))/inner}})""")
    for i, f in enumerate(fill):
        r.ok(not f['over'], f'printed page {i + 1} overflows its A4 sheet')
        r.ok(f['fill'] >= 0.78, f'printed page {i + 1} is only {f["fill"]:.0%} full (story too short)')
    await pg.pdf(path=os.path.join(OUT, f'{cid}-story.pdf'), prefer_css_page_size=True)
    await pg.emulate_media(media='screen')
    await pg.set_viewport_size({'width': 1280, 'height': 900})

    # 9. answer-checker rules
    unit = await pg.evaluate("""(()=>{const T=Workbook._test;const q={fr:"J'ai froid et faim.",ok:['On a [froid/faim]']};return [
      T.check("j'ai froid et faim",q).s==='ok', T.check("J’ai froid et faim !",q).s==='ok', T.check('on a faim',q).s==='ok',
      T.check('jai froid et faim',q).s!=='ok', T.check('fatigue',{fr:'fatigué'}).s==='accent',
      T.expand('a [b/c] (d)').length===4, T.sound('fatiguée')===T.sound('fatigués'), T.sound('il y a 4 étages')===T.sound('il y a quatre étages')]})()""")
    r.ok(all(unit), f'answer checker rules: {unit}')

    # 9b. write-tab word matching: phrases, elisions, verb stems, reflexive verbs
    words = await pg.evaluate("""(()=>{const M=Workbook._test.match, v=(fr,en,forms)=>({fr,en,forms});return [
      M(v("d'abord",'first'),"d'abord",'D’abord, je mange.'), !M(v("d'abord",'first'),"d'abord",'Je mange abord.'),
      M(v('se lever','to get up'),'se lever','Je me lève tôt.'), M(v("s'habiller",'to get dressed'),"s'habiller",'Nous nous habillons.'),
      M(v('se brosser les dents','to brush your teeth'),'se brosser les dents','Je me brosse les dents.'),
      M(v('tourner','to turn'),'tourner','Tournez à gauche.'), M(v("à l'heure",'on time'),"à l'heure","Il est à l'heure."),
      M(v('la fleur','the flower'),'la fleur','Des fleurs rouges.'), !M(v('être','to be'),'être','Toi et moi.'),
      M(v('aller','to go',['vais']),'aller','Je vais au marché.'), M(v('il y a','there is'),'il y a','Il y a un chat.')]})()""")
    r.ok(all(words), f'write-tab word matching: {words}')

    # 4–5. play every tab
    await play(pg, S, r, cid)
    await pg.click('#t-games'); await pg.screenshot(path=os.path.join(OUT, f'{cid}-games.png'), full_page=True)

    # 6. Hungarian prompts and labels
    await pg.click('[data-lang=hu]'); await pg.wait_for_timeout(150)
    labels = await pg.evaluate("[...document.querySelectorAll('#rope span')].map(s=>s.textContent)")
    r.ok(labels[0] == 'Történet' and labels[-1] == 'Írás', f'Hungarian tab labels: {labels}')
    en_left = await pg.evaluate("""(()=>{const S=Workbook._test.state().S;const items=[...S.drills,...S.pairs,...S.gaps,...S.build,...S.translate,...S.fromStory,...S.choose,...S.connect,...S.phrases.flatMap(g=>g.items)];
      const shown=[...document.querySelectorAll('.en')].map(e=>e.textContent);return items.filter(q=>!q.hu).map(q=>q.en)})()""")
    r.ok(not en_left, f'items without Hungarian: {en_left[:5]}')
    await pg.click('#t-grammar'); await pg.screenshot(path=os.path.join(OUT, f'{cid}-grammar-hu.png'), full_page=False)
    await pg.click('[data-lang=en]')

    # 1. no script errors
    r.ok(not errors, f'script errors: {errors[:3]}')
    await ctx.close()

    # 7. phone width
    ctx = await browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.goto(URL + f'chapters/{cid}.html'); await pg.wait_for_timeout(500)
    await pg.tap('.w.k >> nth=2'); await pg.wait_for_timeout(80)
    r.ok(await pg.is_visible('#tip'), 'tapping a word on a phone shows its translation')
    for k in ['story', 'grammar', 'words', 'games', 'gaps', 'build', 'translate'] + (['listen'] if S.get('listening') else []) + (['connect', 'talk'] if S.get('talk') else []) + ['crossword', 'write']:
        await pg.evaluate(f"location.hash='{k}'"); await pg.wait_for_timeout(80)
        over = await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        r.ok(over <= 0, f'phone: the {k} tab is {over}px wider than the screen')
    await pg.screenshot(path=os.path.join(OUT, f'{cid}-phone.png'))
    await ctx.close()

    # 10. the roadmap finds it
    ctx = await browser.new_context(viewport={'width': 1280, 'height': 900})
    pg = await ctx.new_page()
    await pg.goto(URL + 'index.html'); await pg.wait_for_timeout(900)
    r.ok(await pg.locator(f'.st:not(.todo) [data-st="{cid}"]').count() == 1, 'the roadmap does not show the chapter as built')
    if cid == 'ch01':   # the roadmap's other views, checked once
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        r.ok(await pg.locator('.lineCard').count() == 5 and await pg.locator('.st').count() == 50, 'roadmap: not five lines with 50 chapters')
        r.ok(await pg.evaluate("Prompts.chapter(47,{},{}).includes('DALF C1')"), 'roadmap: the prompt for a C1 chapter does not name its exam')
        await pg.evaluate("FR.log('test',{note:'<b>'})"); await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('.logbox summary')
        r.ok('"note":"<b>"' in await pg.inner_text('.logbox pre'), 'problem log: the event is not shown')
        # a note, an old line and a real problem: only the last one counts, and it is put into words
        await pg.evaluate("""FR.log('mic-replaced',{why:'x'});FR.log('mic-answer',{result:'service'});
          FR.store.set('log',[{at:'2026-12-22T17:33:56.369Z',page:'ch02.html',event:'mic-error',error:'aborted'},...FR.log.all()])""")
        await pg.reload(); await pg.wait_for_timeout(900)
        box = await pg.inner_text('.logbox summary'); await pg.click('.logbox summary'); inside = await pg.inner_text('.logbox')
        r.ok('1 to look at' in box and 'did not answer' in inside and 'earlier version of this site: 1' in inside, f'problem log: not explained: {box}')
        await pg.evaluate("FR.log('mic-answer',{result:'words'})"); await pg.reload(); await pg.wait_for_timeout(900); await pg.click('.logbox summary')
        r.ok('It has worked again' in await pg.inner_text('.logbox'), 'problem log: a solved problem is not marked')
        await pg.click('[data-log=clear]')
        r.ok(await pg.locator('.logbox pre').count() == 0, 'problem log: not cleared')
        await pg.click('[data-view=grammar]'); await pg.wait_for_timeout(200)
        r.ok(await pg.locator('.lvCard').count() == 5, 'grammar view: not five levels (A1 to C1)')
        r.ok(await pg.locator('.lvCard a.chch').count() > 10, 'grammar view: chapter links missing')
        await pg.click('[data-view=words]'); await pg.wait_for_timeout(200)
        n = int(await pg.inner_text('.wc p:first-child b'))
        r.ok(n >= 400, f'vocabulary view: only {n} words counted')
        await pg.fill('#wq', 'gateau'); await pg.wait_for_timeout(100)
        shown = await pg.locator('.wl li:not([hidden])').count()
        r.ok(1 <= shown <= 3, f'vocabulary search "gateau" shows {shown} words')
        await pg.screenshot(path=os.path.join(OUT, 'roadmap-words.png'))
        await pg.click('[data-view=speech]'); await pg.wait_for_timeout(200)
        r.ok(await pg.locator('.chkStep').count() == 4, 'microphone test: not four steps')
        gap = await pg.evaluate("document.querySelector('#speechCheck').getBoundingClientRect().top-document.querySelector('.views').getBoundingClientRect().bottom")
        r.ok(gap >= 16, f'microphone test: only {gap}px under the menu buttons')
        # 11. day and night: follows the device, the button switches, every page remembers
        ground = "getComputedStyle(document.body).backgroundColor"
        day = await pg.evaluate(ground)
        await pg.emulate_media(color_scheme='dark'); await pg.wait_for_timeout(100)
        dark = await pg.evaluate(ground)
        r.ok(day != dark and await pg.inner_text('[data-theme-switch] span:last-child') == 'Day', 'night: a dark device does not get a dark page with a Day button')
        await pg.click('[data-theme-switch]')
        r.ok(await pg.evaluate(ground) == day, 'the Day button does not switch to day')
        await pg.goto(URL + 'chapters/ch01.html'); await pg.wait_for_timeout(400)
        r.ok(await pg.evaluate(ground) == day, 'a chapter page forgets the choice of day')
        await pg.click('[data-lang=hu]')
        r.ok('Éjszakai' in await pg.inner_text('[data-theme-switch]'), 'the night button is not in Hungarian')
        await pg.click('[data-theme-switch]')
        r.ok(await pg.evaluate(ground) == dark, 'the Night button does not switch to night')
        r.ok(not errs, f'roadmap views: script errors {errs[:2]}')
    await ctx.close()
    await browser.close()
    return r


async def main():
    from playwright.async_api import async_playwright
    os.makedirs(OUT, exist_ok=True)
    arg = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else None
    if not arg:
        print(__doc__); sys.exit(1)
    ids = sorted(os.path.basename(f)[:4] for f in glob.glob(os.path.join(ROOT, 'chapters', 'ch[0-9][0-9].js'))) if arg == 'all' else [arg.replace('.js', '').split('/')[-1]]
    chrome = find_chrome(sys.argv)
    failed = 0
    async with async_playwright() as p:
        gate = asyncio.Semaphore(min(4, os.cpu_count() or 1))   # up to four chapters at a time

        async def one(cid):
            async with gate:
                return await test_chapter(p, chrome, cid)

        for task in [asyncio.create_task(one(cid)) for cid in ids]:
            r = await task
            cid = r.name
            if r.fails:
                failed += 1
                print(f'{cid}: {len(r.fails)} problem(s), {r.passes} checks passed')
                for f in r.fails: print('  - ' + f)
            else:
                print(f'{cid}: OK ({r.passes} checks passed)')
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    asyncio.run(main())
