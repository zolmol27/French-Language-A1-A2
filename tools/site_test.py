"""
Feature test: one small case for each thing the site does, on a sample chapter.

    python3 tools/site_test.py                all features, in about half a minute
    python3 tools/site_test.py night          only the day and night switch
    python3 tools/site_test.py "problem log" roadmap     several
    python3 tools/site_test.py --list         what there is

Changed or added a feature? Add a case here; it needs no clicking through a whole
chapter, because "seed" starts it with saved data. How a case is written, and all
options, are at the top of tools/testkit.py.
"""
import glob, json, os, re
from testkit import ROOT, Suite

suite = Suite('site', at_once=5, device='mac-chrome')
case = suite.case
A1, C1 = 'chapters/ch01.html', 'chapters/ch46.html'      # a first chapter, and one with every tab
BUILT = sorted(os.path.basename(f)[:4] for f in glob.glob(os.path.join(ROOT, 'chapters', 'ch[0-9][0-9].js')))
TABS = {'story': [2, 2], 'grammar': [10, 20], 'words': [40, 40]}
done = lambda n, of=100: {'d': n, 'n': of, 'tabs': TABS, 'at': 1}      # what a chapter page saves for the roadmap
msg = lambda row: f'[data-row="{row}"] .msg'


# ---------- the roadmap ----------
@case('roadmap: five lines, 50 chapters, every chapter file is found')
async def _(p):
    p.check(await p.count('.lineCard') == 5 and await p.count('.st') == 50, 'not five lines with 50 chapters')
    ready = await p.js("[...document.querySelectorAll('.st:not(.todo) [data-st]')].map(b=>b.dataset.st)")
    p.check(ready == BUILT, f'shown as built, or missing: {sorted(set(ready) ^ set(BUILT))}')
    p.check('Start with chapter 1' in await p.text('.hero .btn'), 'no start button')

@case('roadmap: goes on where the learner was', seed={'last': 'ch03', 's:ch03:en': done(40)})
async def _(p):
    p.check('Continue with chapter 3' in await p.text('.hero .btn'), 'the button does not continue')
    p.check(await p.text('[data-st=ch03] .tag') == '40% done', 'the progress is not shown')
    await p.click('[data-st=ch03]')
    box = await p.text('#d-ch03'); p.check('10/20' in box and 'Open chapter 3' in box, 'the open chapter shows no progress for each tab')

@case('roadmap: a goal is ticked when its chapters are finished', seed={f's:{c}:en': done(90) for c in BUILT[:10]})
async def _(p):
    p.check(await p.count('#line-A1 .cando li') == await p.count('#line-A1 .cando li.yes') > 0, 'a goal of A1 is not ticked')
    p.check(await p.count('#line-B1 .cando li.yes') == 0, 'a goal of B1 is ticked')

@case('roadmap: the prompt for a chapter takes the wishes')
async def _(p):
    await p.click('[data-st=ch47]'); await p.click('[data-ask=ch47]')
    await p.pg.fill('#wishes-ch47', 'more jokes'); text = await p.pg.input_value('#out-ch47')
    p.check('DALF C1' in text and 'more jokes' in text, 'the exam or the wish is missing in the prompt')

@case('roadmap: in Hungarian, remembered in a chapter')
async def _(p):
    await p.click('[data-lang=hu]'); p.check('Szókincs' in await p.text('.views'), 'the menu is not in Hungarian')
    await p.open(A1); p.check(await p.text('#t-story') == 'Történet', 'the chapter forgot the language')

@case('roadmap: grammar by level')
async def _(p):
    await p.click('[data-view=grammar]')
    p.check(await p.count('.lvCard') == 5, 'not five levels'); p.check(await p.count('.lvCard a.chch') > 10, 'chapter links are missing')

@case('roadmap: vocabulary, search and hearing a word', seed={'p:ch01:en': {'words': {'0': {'ok': 1}, '1': {'ok': 1}}}})
async def _(p):
    await p.click('[data-view=words]')
    n = [int(x) for x in await p.js("[...document.querySelectorAll('.wc b')].map(b=>b.textContent)")]
    p.check(n[0] >= 36 * len(BUILT) and n[-1] == 2, f'the counters are wrong: {n}')
    await p.pg.fill('#wq', 'gateau'); shown = await p.count('.wl li:not([hidden])'); p.check(1 <= shown <= 3, f'the search "gateau" shows {shown} words')
    await p.click('.wl li:not([hidden]) .wfr'); p.check('gâteau' in (await p.js('SPOKEN'))[0]['text'], 'the word is not read aloud')
    await p.pg.fill('#wq', 'xyzxyz'); p.check(await p.pg.is_visible('.vw .none'), 'no message when nothing is found')

@case('roadmap: the microphone test has room and four steps')
async def _(p):
    await p.click('[data-view=speech]'); p.check(await p.count('.chkStep') == 4, 'not four steps')
    gap = await p.js("document.querySelector('#speechCheck').getBoundingClientRect().top-document.querySelector('.views').getBoundingClientRect().bottom")
    p.check(gap >= 16, f'only {gap}px under the menu buttons')

for size in [('a phone', 390), ('a tablet', 820)]:
    @case(f'roadmap: every view fits {size[0]}', width=size[1])
    async def _(p, name=size[0]):
        for lang in ['en', 'hu']:
            await p.click(f'[data-lang={lang}]')
            for view in ['map', 'grammar', 'words', 'speech']: await p.click(f'[data-view={view}]'); await p.fits(f'{name}, {lang}: the view {view}')

@case('problem log: says in words what counts')
async def _(p):
    await p.js("FR.log('test',{note:'<b>'})"); await p.reload(); await p.click('.logbox summary')
    p.check('"note":"<b>"' in await p.text('.logbox pre'), 'an event is not shown as it is')
    # a note, an old line and a real problem: only the last one counts
    await p.js("""FR.log('mic-replaced',{why:'x'});FR.log('mic-answer',{result:'service'});
      FR.store.set('log',[{at:'2026-12-22T17:33:56.369Z',page:'ch02.html',event:'mic-error',error:'aborted'},...FR.log.all()])""")
    await p.reload(); box = await p.text('.logbox summary'); await p.click('.logbox summary'); inside = await p.text('.logbox')
    p.check('1 to look at' in box and 'did not answer' in inside and 'earlier version of this site: 1' in inside, f'not explained: {box}')
    await p.js("FR.log('mic-answer',{result:'words'})"); await p.reload(); await p.click('.logbox summary')
    p.check('It has worked again' in await p.text('.logbox'), 'a solved problem is not marked')
    await p.click('[data-log=clear]'); p.check(await p.count('.logbox pre') == 0, 'not cleared')


# ---------- day and night ----------
GROUND, DAY, NIGHT = 'getComputedStyle(document.body).backgroundColor', 'rgb(255, 205, 46)', 'rgb(26, 33, 68)'

@case('night: the sun and the moon, remembered on every page', phone=True)
async def _(p):
    p.check(await p.js(GROUND) == DAY, 'does not follow the device (day)')
    await p.click('[data-set-theme=dark]'); p.check(await p.js(GROUND) == NIGHT, 'the switch does nothing')
    for page in ['index.html', A1, C1]:
        await p.open(page); p.check(await p.js(GROUND) == NIGHT, f'forgotten on {page}')
        p.check([await p.attr(f'[data-set-theme={x}]', 'aria-pressed') for x in ['light', 'dark']] == ['false', 'true'], f'{page} presses the wrong button')
        await p.fits(page)
    await p.click('[data-lang=hu]'); p.check(await p.attr('[data-set-theme=dark]', 'aria-label') == 'Éjszaka', 'not in Hungarian')

@case('night: a dark device, day by choice, and following the device again', dark=True)
async def _(p):
    p.check(await p.js(GROUND) == NIGHT, 'does not follow the device (night)')
    await p.click('[data-set-theme=light]'); p.check(await p.js(GROUND) == DAY, 'day cannot be chosen')
    await p.click('[data-set-theme=dark]'); p.check(await p.js("FR.store.get('theme')") is None, 'the choice is not forgotten')
    await p.pg.emulate_media(color_scheme='light'); await p.until(f"{GROUND}==='{DAY}'&&document.querySelector('[data-set-theme=light][aria-pressed=true]')", 'does not follow the device in the morning')

@case('night: paper stays white', start=A1, seed={'theme': 'dark'})
async def _(p):
    await p.pg.emulate_media(media='print')
    p.check(await p.js("getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()") == '#1a2350', 'prints in night colours')

# Every text of every tab against its background (WCAG: 4.5, large text 3)
CONTRAST = '''(()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const lum=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const bad=new Map();for(const e of document.querySelectorAll('body *')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||e.closest('svg,.sr')||!e.getClientRects().length)continue;
const s=getComputedStyle(e);if(s.visibility==='hidden')continue;const chain=[];let fade=1;for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);if(c.backgroundImage!=='none')fade=0;fade*=+c.opacity;chain.unshift(rgba(c.backgroundColor))}
if(fade<1)continue;const bg=chain.reduce((b,c)=>over(c,b),[255,255,255,1]),fg=over(rgba(s.color),bg),[a,b]=[lum(fg),lum(bg)].sort((x,y)=>y-x),r=(a+.05)/(b+.05);
const size=parseFloat(s.fontSize),large=size>=24||size>=18.6&&+s.fontWeight>=700;if(r<(large?3:4.5)){const k=(e.className&&e.className.baseVal==null?e.tagName.toLowerCase()+'.'+e.className:e.tagName.toLowerCase());if(!bad.has(k))bad.set(k,`${k} "${e.textContent.trim().slice(0,30)}" ${r.toFixed(1)}`)}}return[...bad.values()]})()'''
for look in ['light', 'dark']:
    @case(f'night: every text can be read, {look}', start=C1, seed={'theme': look})
    async def _(p, look=look):
        S = await p.js('Workbook._test.state().S')
        await p.click('#t-games'); await p.click(f'[data-tf="0"][data-v="{str(S["truefalse"][0]["ok"]).lower()}"]'); await p.click(f'[data-tf="1"][data-v="{str(not S["truefalse"][1]["ok"]).lower()}"]'); await p.click('[data-si="0"]')
        await p.click('#t-translate'); await p.answer('translate-0', S['translate'][0]['fr']); await p.answer('translate-1', 'je xyz')
        await p.click('#t-connect'); await p.click(f'[data-ch="0"][data-o="{S["choose"][0]["a"]}"]'); await p.click(f'[data-ch="1"][data-o="{(S["choose"][1]["a"] + 1) % 4}"]')
        await p.click('#t-listen'); await p.js('READ=1'); await p.click('[data-play="0"]'); await p.pg.wait_for_selector('[data-lq="0-0"]:not([disabled])')
        for j in [0, 1]: await p.click(f'[data-lq="0-{j}"][data-o="{(S["listening"][0]["questions"][j]["a"] + j) % 3}"]')
        await p.click('#t-write'); await p.pg.fill('#write-0', S['write'][0]['model'])
        for tab in await p.js("[...document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab)"):
            await p.click(f'#t-{tab}'); bad = await p.js(CONTRAST); p.check(not bad, f'{tab}: {"; ".join(bad[:4])}')
        await p.open('index.html')
        for view in ['map', 'grammar', 'words', 'speech']:
            await p.click(f'[data-view={view}]'); bad = await p.js(CONTRAST); p.check(not bad, f'roadmap, {view}: {"; ".join(bad[:4])}')

for page in ['index.html', A1]:
    @case(f'update: an old {page.split("/")[-1]} kept by the browser fetches itself again', start=None)
    async def _(p, page=page):
        first = [True]
        async def serve(route):
            f = route.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0]; path = os.path.join(ROOT, f)
            if not os.path.exists(path): return await route.fulfill(status=404, body='')
            body = open(path, 'rb').read()
            if f == page and first[0]: first[0] = False; body = re.sub(r'\?v=[^"]*|<script src="[^"]*theme.js[^>]*></script>', '', body.decode()).encode()   # the page before version 6
            kind = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html'}.get(os.path.splitext(f)[1], 'application/octet-stream')
            await route.fulfill(body=body, content_type=kind)
        await p.pg.route('http://kept.test/**', serve); await p.pg.goto('http://kept.test/' + page, wait_until='commit')
        await p.until("document.querySelector('[data-set-theme]')", 'it stays at "Loading"', 8)


# ---------- a chapter: the frame ----------
@case('chapter: a word shows its translation, with the mouse', start=A1)
async def _(p):
    await p.pg.hover('.w.k >> nth=2'); p.check(await p.pg.is_visible('#tip') and len(await p.text('#tip')) > 1, 'no translation')
    await p.pg.hover('#title'); p.check(not await p.pg.is_visible('#tip'), 'it does not go away')
    await p.click('#showKeys'); p.check('keys-on' not in await p.attr('#pages', 'class'), 'the underlining cannot be turned off')

@case('chapter: a word shows its translation, with a finger', start=A1, phone=True)
async def _(p):
    await p.pg.tap('.w.k >> nth=2'); p.check(await p.pg.is_visible('#tip'), 'no translation')
    await p.pg.tap('#sub'); p.check(not await p.pg.is_visible('#tip'), 'it does not go away')

@case('chapter: tabs by keyboard, by link and by the next button', start=A1 + '#words')
async def _(p):
    p.check(await p.attr('#t-words', 'aria-selected') == 'true', 'the link does not open the tab')
    await p.pg.focus('#t-words'); await p.pg.keyboard.press('ArrowRight'); p.check(await p.attr('#t-games', 'aria-selected') == 'true', 'the arrow key does not move')
    await p.pg.wait_for_selector('#next:not([hidden])'); await p.click('#next'); await p.pg.wait_for_url('**/ch02.html*'); p.passed += 1

@case('chapter: the names of the tabs never touch', start=C1)
async def _(p):
    # The free space between neighbours, measured on the letters. The rope has 12 tabs in B2 and C1.
    close = """(()=>{const r=document.createRange(),b=[...document.querySelectorAll('.rope button span')].map(s=>(r.selectNodeContents(s),{t:s.textContent,...r.getBoundingClientRect().toJSON()}));
      return b.slice(1).filter((x,i)=>x.left-b[i].right<6).map((x,i)=>x.t+' '+Math.round(x.left))})()"""
    for width in [375, 768, 1000, 1280]:
        await p.pg.set_viewport_size({'width': width, 'height': 900})
        for lang in ['hu', 'en']:
            await p.click(f'[data-lang={lang}]'); bad = await p.js(close); p.check(not bad, f'{width} wide, {lang}: too close to the one before: {bad}')

@case('chapter: answers are saved, for each language', start=A1)
async def _(p):
    a = await p.js("Workbook._test.state().S.drills[0].a")
    await p.click('#t-grammar'); await p.answer('drill-0', a); await p.reload()
    p.check(await p.js("Workbook._test.state().P.drill[0].ok") == 1, 'lost after a reload')
    await p.click('[data-lang=hu]'); p.check(not await p.js("(Workbook._test.state().P.drill[0]||{}).ok"), 'the Hungarian answers are not separate')
    await p.click('[data-lang=en]'); p.check(await p.js("Workbook._test.state().P.drill[0].ok") == 1, 'lost after changing the language')

@case('chapter: progress reaches the roadmap', start=A1)
async def _(p):
    await p.click('[data-read="0"]'); await p.click('[data-read="1"]'); await p.click('.crumb'); await p.pg.wait_for_selector('.views')
    p.check('Continue with chapter 1' in await p.text('.hero .btn'), 'the roadmap does not know the chapter')
    await p.click('[data-st=ch01]'); p.check('2/2' in await p.text('#d-ch01'), 'the two pages that were read are not counted')

@case('chapter: works when nothing can be saved', start=A1, init="Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}});")
async def _(p):
    await p.click('#t-grammar'); await p.answer('drill-0', await p.js("Workbook._test.state().S.drills[0].a"))
    p.check(await p.attr('[data-row="drill-0"]', 'class') == 'ok', 'the answer does not count')
    p.check('can’t be saved' in await p.text('body'), 'it does not say so')

@case('chapter: a broken chapter file says what is wrong', start=None)
async def _(p):
    async def serve(route): await route.fulfill(body='Workbook.chapter({id:"ch01",n:1,title:"x"})', content_type='text/javascript')
    await p.pg.route('**/chapters/ch01.js*', serve); await p.pg.goto('file://' + ROOT.replace(' ', '%20') + '/' + A1)
    await p.until("document.querySelector('#banner li')", 'no list of problems')

@case('chapter: with internet off, everything but speaking works', start=A1)
async def _(p):
    await p.pg.context.set_offline(True); await p.click('#t-translate'); await p.answer('translate-0', await p.js("Workbook._test.state().S.translate[0].fr"))
    p.check(await p.attr('[data-row="translate-0"]', 'class') == 'ok', 'typing does not work')


# ---------- a chapter: answers and help ----------
@case('answers: wrong, a letter, the solution, and once more', start=A1 + '#translate')
async def _(p):
    q = await p.js("Workbook._test.state().S.translate[0].fr")
    await p.pg.press('#translate-0', 'Enter'); p.check('Write your answer first' in await p.text(msg('translate-0')), 'no message for an empty answer')
    await p.answer('translate-0', 'xyz'); p.check('Not yet' in await p.text(msg('translate-0')), 'no message for a wrong answer')
    await p.answer('translate-0', q.split(' ')[0] + ' xyz'); p.check('missing or different' in await p.text(msg('translate-0')), 'it does not say what is missing')
    await p.click('[data-row="translate-0"] [data-act=hint]'); p.check(q[0].lower() in (await p.text(msg('translate-0'))).lower() and '_' in await p.text(msg('translate-0')), 'no first letter')
    await p.click('[data-row="translate-0"] [data-act=show]'); p.check(q.split(' ')[-1].rstrip('.!?') in await p.text(msg('translate-0')), 'the solution is not shown')
    await p.answer('translate-0', q); p.check(await p.attr('[data-row="translate-0"]', 'class') == 'ok', 'the right answer does not count')
    await p.click('#p-translate [data-act=redo]'); p.check(await p.pg.input_value('#translate-0') == '', 'the missed one cannot be done again')

@case('answers: accents and articles are explained', start=A1 + '#words')
async def _(p):
    await p.click('[data-mode=test]'); V = await p.js("Workbook._test.state().S.vocab.flatMap(g=>g.words).map(w=>w.fr)")
    i = next(i for i, w in enumerate(V) if re.search('[éèêç]', w)); await p.answer(f'words-{i}', V[i].translate(str.maketrans('éèêç', 'eeec')))
    p.check('Watch the accents' in await p.text(msg(f'words-{i}')), 'a missing accent is not mentioned')
    i = next(i for i, w in enumerate(V) if w.startswith('la ')); await p.answer(f'words-{i}', 'le ' + V[i][3:])
    p.check('Check the article' in await p.text(msg(f'words-{i}')), 'a wrong article is not mentioned')

@case('answers: the accent keys write into the field', start=A1 + '#translate')
async def _(p):
    await p.pg.fill('#translate-0', 'caf'); await p.pg.locator('#accents button', has_text='é').click()
    p.check(await p.pg.input_value('#translate-0') == 'café', 'the letter is not inserted')

@case('games: wrong tries are gentle, all can be repeated', start=A1 + '#games')
async def _(p):
    S = await p.js('Workbook._test.state().S'); w = S['sort'][0]['items'][0][1]; n = len(S['sort'][0]['buckets'])
    await p.click('.sortbox [data-bi="0"]'); p.check('Tap a word first' in await p.text('.sortbox .msg'), 'sort: no hint to pick a word')
    await p.click('.sortbox [data-si="0"]'); await p.click(f'.sortbox [data-bi="{(w + 1) % n}"]'); p.check('Not this box' in await p.text('.sortbox .msg'), 'sort: a wrong box is not mentioned')
    await p.click('.dlg [data-line="1"]'); p.check('Not this line' in await p.text('.dlg .msg'), 'dialogue: a wrong line is not mentioned')
    i, q = next((i, q) for i, q in enumerate(S['truefalse']) if not q['ok']); await p.click(f'[data-tf="{i}"][data-v="true"]')
    p.check(q['why']['en'].replace("'", '’')[:12] in (await p.text('#p-games')).replace("'", '’'), 'true or false: no reason')
    cards = await p.js('Workbook._test.cards()'); await p.click('#memNew'); p.check(await p.js('Workbook._test.cards()') != cards, 'memory: no new cards')

@case('build: words in the wrong place are marked and can go back', start=A1 + '#build')
async def _(p):
    n = await p.count('[data-b="0"] .tiles:not(.put) button')
    for i in reversed(range(n)): await p.click(f'[data-b="0"] .tiles:not(.put) [data-t="{i}"]')
    p.check('wrong place' in await p.text('[data-b="0"]'), 'no message'); await p.click('[data-b="0"] .put button >> nth=0')
    p.check(await p.count('[data-b="0"] .tiles:not(.put) button') == 1, 'a word does not go back')

@case('gaps: a word from the box goes into the gap', start=A1 + '#gaps')
async def _(p):
    await p.click('#bank [data-w="0"]'); p.check(await p.attr('[data-row="pairs-0"]', 'class') == 'ok', 'it does not')

@case('connect: a wrong pick shows the right one and why', start=C1 + '#connect')
async def _(p):
    q = await p.js('Workbook._test.state().S.choose[0]'); await p.click(f'[data-ch="0"][data-o="{(q["a"] + 1) % 4}"]')
    text = await p.text('[data-row="choose-0"]'); p.check('Not quite' in text and q['why']['en'][:12] in text, 'no explanation')

@case('listening: closed until it was heard, then a transcript', start=C1 + '#listen')
async def _(p):
    await p.js('READ=5'); q = await p.js('Workbook._test.state().S.listening[0].questions')
    p.check(await p.count('[data-lq="0-0"][disabled]') == 3, 'the answers are open before the document is played')
    await p.click('[data-play="0"]'); await p.pg.wait_for_selector('[data-lq="0-0"]:not([disabled])')
    await p.click(f'[data-lq="0-0"][data-o="{(q[0]["a"] + 1) % 3}"]'); p.check('Not quite' in await p.text('[data-row="listen-0-0"] .msg'), 'a wrong pick shows no answer')
    p.check(await p.count('.doc[data-doc="0"] details:not([hidden])') == 0, 'the transcript is open too early')
    for j, x in list(enumerate(q))[1:]: await p.click(f'[data-lq="0-{j}"][data-o="{x["a"]}"]')
    p.check(await p.count('.doc[data-doc="0"] details:not([hidden])') == 1, 'no transcript after the answers')

@case('talk: the clock, the help and the result', start=C1 + '#talk')
async def _(p):
    await p.js('PACE=1;FR.talk.LIMITS.count=1;0'); S = await p.js('Workbook._test.state().S.talk')
    await p.js(f"SAY=[{json.dumps(S['words'][0] + ' donc je parle')}];0"); await p.click('[data-go]'); await p.wait(1.2); await p.click('[data-go]')
    await p.until("document.querySelector('.after')", 'no result'); p.check('words per minute' in await p.text('.after'), 'no speed')
    p.check((await p.js("Workbook._test.state().P.talk")) and '1 of 3' in await p.text('#p-talk .score'), 'the round does not count')

@case('crossword: a letter before a word was chosen, checking, a new one', start=A1 + '#crossword')
async def _(p):
    await p.js("(i=>{i.value='a';i.dispatchEvent(new Event('input',{bubbles:true}))})(document.querySelector('.cell input'))")
    p.check(await p.count('.cell.hl') > 1, 'the word of the letter is not marked')
    await p.click('[data-clue="0"]'); await p.pg.keyboard.type('zz'); await p.click('#cwCheck'); p.check(await p.count('.cell.bad') >= 1, 'a wrong letter is not marked')
    grid = await p.js("[...document.querySelectorAll('.cell')].map(c=>c.dataset.c).join()"); await p.click('#cwNew')
    p.check(await p.js("[...document.querySelectorAll('.cell')].map(c=>c.dataset.c).join()") != grid, 'no new crossword')

@case('write: used words turn green, an example opens', start=A1 + '#write')
async def _(p):
    w = await p.js('Workbook._test.state().S.write[0]'); await p.pg.fill('#write-0', w['model'])
    p.check('of 18 words used' in await p.text('#p-write .score') and (await p.text('#p-write .score')).startswith('6 '), 'the words are not counted')
    await p.click('[data-model="0"]'); p.check(await p.pg.is_visible('#model-0'), 'the example does not open')

if __name__ == '__main__': suite.main()
