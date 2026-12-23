"""
Speech test: presses Speak in chapter 1 with fake recognisers that behave like
real browsers, on eight kinds of device, on good days and bad days. It tests
shared/mic.js, recorder.js, speaking.js, speech_check.js, net.js and log.js.

    python3 tools/speech_test.py        every case
    python3 tools/speech_test.py ipad   only the cases with "ipad" in their name

The devices and the options of the command line are in tools/testkit.py, the
pretend recogniser and voice in tools/fake_speech.js. They copy what real devices
are known or reported to do, but they can't prove that a real one works: the
microphone test on the roadmap page does that, on the device itself.
"""
import json, os
from testkit import DEVICES, FAST, ROOT, SOUND, Page, Suite

SILENT = "navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),d=c.createMediaStreamDestination();return d.stream};"
NO_SR = 'window.SpeechRecognition=window.webkitSpeechRecognition=undefined;'


class P(Page):
    """A page with a pretend device, and short ways to speak to it."""
    async def said(self, i): return await self.js(f"Workbook._test.state().S.translate[{i}].fr.replace(/[.!?,]/g,'').replace(/ +/g,' ').trim()")
    async def say(self, *texts): await self.js(f'window.SAY={json.dumps(texts)}')
    async def press(self, i=0): await self.pg.click(f'[data-mic="translate-{i}"]')
    async def msg(self, i=0): return await self.pg.inner_text(f'[data-row="translate-{i}"] .msg')
    async def right(self, i=0): return await self.pg.get_attribute(f'[data-row="translate-{i}"]', 'class') == 'ok'
    async def busy(self): return await self.js('Workbook._test.state().rec')
    async def until(self, code, text, s=4): await super().until(code, f'{text} (message: "{await self.msg() if await self.pg.locator("[data-mic]").count() else ""}")', s)
    async def ok(self, i=0, s=4): await self.until(f"document.querySelector('[data-row=\"translate-{i}\"]').className==='ok'", f'sentence {i + 1} was not accepted', s)
    async def told(self, part, i=0, s=4):
        await self.until(f"document.querySelector('[data-row=\"translate-{i}\"] .msg').textContent.includes({json.dumps(part)})", f'the message does not say "{part}"', s)
        self.check(await self.pg.is_visible(f'[data-mic="translate-{i}"]'), 'the button is gone')
    async def speak(self, i=0, s=4):
        await self.say(await self.said(i)); await self.press(i); await self.ok(i, s)


async def setup(p): await p.js(p.options['fast'] + f";PLAN={json.dumps(p.options['plan'])};0")
suite = Suite('speech', page=P, setup=setup, args=SOUND, at_once=6)

def case(name, device='mac-chrome', setup='', plan=None, page='chapters/ch01.html#translate', fast=FAST):
    return suite.case(name, device=device, init=setup, plan=plan or [], start=page, fast=fast)


# ---------- every device, with its own quirks ----------
for device in DEVICES:
    @case(f'{device}: four answers', device)
    async def _(p):
        for i in range(4): await p.speak(i)
        if not await p.js("QUIRKS.includes('noEnd')"): p.check(await p.js('MADE') == 1, f"{await p.js('MADE')} recognisers were made, not 1")

    @case(f'{device}: speak after the page has read aloud', device, fast=FAST + 'FR.mic.LIMITS.renew=9000;')   # without the second safety net
    async def _(p):
        for i in range(3):
            await p.speak(i)
            await p.pg.click(f'[data-row="translate-{i}"] .say'); await p.wait(.05 if i else .3)   # also while it is still reading

    @case(f'{device}: time to think, and pauses in the sentence', device)
    async def _(p):
        words = (await p.said(1)).split(' ')
        await p.js("PLAN=['think']"); await p.say(' '.join(words[:2]))
        await p.press(1); await p.wait(.7)
        p.check(await p.busy(), 'it did not wait'); p.check(not await p.msg(1), 'a message while listening')
        await p.until(f"document.querySelector('#translate-1').value==={json.dumps(' '.join(words[:2]))}", 'the first words do not show')
        await p.wait(.3); p.check(await p.busy(), 'it did not wait after the first words')
        await p.js(f"SAY=[{json.dumps(' '.join(words[2:]))}];PLAN=[];SpeechRecognition.last.end()")
        await p.ok(1)

    @case(f'{device}: nothing said, then an answer', device, plan=['think', 'think', 'think'])
    async def _(p):
        await p.press(); await p.wait(.5); await p.press()
        await p.told('No words arrived'); p.check('interrupted' not in await p.msg(), 'silence is called an interruption')
        await p.js('PLAN=[]'); await p.speak()

    @case(f'{device}: no internet, then connected again', device)
    async def _(p):
        await p.pg.context.set_offline(True); await p.wait(.1)
        p.check('offline' in await p.pg.inner_text('#micNote'), 'the note does not say it is offline')
        await p.press(); await p.told('no internet connection')
        p.check(await p.js('STARTS') == 0, 'the recogniser was started without internet')
        p.check(await p.pg.locator('[data-rec="translate-0"]').count() == 1, 'recording is not offered')
        await p.pg.context.set_offline(False); await p.wait(.1)
        p.check('needs the internet' in await p.pg.inner_text('#micNote'), 'the note does not change back')
        await p.speak()


# ---------- the recogniser's bad days ----------
@case('ipad: only the unusual mode gives words', 'ipad-safari', "QUIRKS=['noOnce','abortsOnStop'];")
async def _(p):
    await p.speak(0, 6)                       # found within the first answer
    p.check('"continuous":true' in await p.js("localStorage.getItem('frA:speech')||''"), 'the working mode is not remembered')
    await p.pg.reload(); await p.js(FAST); await p.speak(1, 1)

@case('ipad: silent answers do not spoil the mode that works', 'ipad-safari')
async def _(p):
    await p.speak(0)
    for _ in range(2):
        await p.js("PLAN=['think']"); await p.press(1); await p.wait(.4); await p.press(1); await p.told('No words arrived' if not _ else 'Again no words', 1)
    await p.js('PLAN=[]'); await p.speak(1, 1)

@case('ipad: deaf without a reason, a new recogniser helps', 'ipad-safari')
async def _(p):
    await p.speak(0)
    await p.js('SpeechRecognition.last.born=-1')
    await p.speak(1, 5)
    p.check('no words for a while' in await p.log(), 'the replacement is not in the log')

@case('ipad: another browser that may not listen', 'ipad-chrome', plan=['service-not-allowed'])
async def _(p): await p.press(); await p.told('Open this page in Safari')

@case('ipad: Dictation is off', 'ipad-safari', plan=['service-not-allowed'])
async def _(p): await p.press(); await p.told('needs Dictation')

@case('two answers without words offer the microphone test')
async def _(p):
    for want in ['no hurry', 'test your microphone']:
        await p.js("PLAN=['think']"); await p.press(); await p.wait(.4); await p.press(); await p.told(want)
    p.check(await p.pg.locator('[data-row="translate-0"] a[href="../index.html#speech"]').count() == 1, 'no link to the test')

@case('a wrong answer waits for the button')
async def _(p):
    await p.say('je ne sais pas'); await p.press(); await p.wait(1.2)
    p.check(await p.busy() and not await p.msg(), 'it ended by itself')
    await p.press(); await p.told('I heard')

@case('results without words are ignored', plan=['empty'])
async def _(p): await p.press(); await p.wait(.5); p.check(await p.busy(), 'it ended'); await p.press(); await p.told('No words arrived')

@case('a refusal, then Allow', plan=['refuse'])
async def _(p): await p.press(); await p.told('choose Allow'); await p.speak()

@case('blocked in the settings', setup="STORED='denied';", plan=['refuse', 'flake'])
async def _(p):
    for _ in range(2): await p.press(); await p.wait(.7); await p.told('is blocked for this website')
    p.check('"permission":"denied"' in await p.log(), 'the log does not say so')

@case('an instant refusal after it worked is tried again', plan=['ok', 'flake'])
async def _(p): await p.speak(0); await p.speak(1)

@case('a slow Allow does not use up the time', plan=['slow'], fast=FAST + 'FR.mic.LIMITS.patience=600;')
async def _(p): await p.speak()

@case('the question about the microphone is mentioned', plan=['never'])
async def _(p): await p.press(); await p.until("document.querySelector('[data-mic=\"translate-0\"]').textContent.includes('choose Allow')", 'no hint')

@case('start() that does nothing is replaced', plan=['ok', 'never'])
async def _(p): await p.speak(0); await p.speak(1, 5)

@case('a short drop-out is not noticed', plan=['network', 'ok', 'aborted', 'ok', 'network', 'audio-capture', 'ok'])
async def _(p):
    for i in range(3): await p.speak(i)

@case('the service does not answer', plan=['network'] * 3)
async def _(p):
    await p.press(); await p.told('speech service did not answer'); p.check('"error":"network"' in await p.log(), 'not in the log'); await p.speak()

@case('no microphone', plan=['audio-capture'] * 3)
async def _(p): await p.press(); await p.told('No microphone was found')

@case('a service that only knows "fr"', plan=['language-not-supported'] * 2)
async def _(p): await p.speak()

@case('a service without French', plan=['language-not-supported', 'bad-lang', 'bad-lang', 'bad-lang'])
async def _(p):
    await p.js("(()=>{const s=SpeechRecognition.prototype.start;SpeechRecognition.prototype.start=function(){PLAN=[];Object.defineProperty(this,'lang',{get:()=>'x',set(){},configurable:true});PLAN=['language-not-supported'];s.call(this)}})()")
    await p.press(); await p.told('does not know French')

@case('a browser that keeps stopping at once', plan=['flop'] * 5)
async def _(p): await p.press(); await p.told('stopped listening'); await p.speak()

@case('no speech, again and again, is still waiting', plan=['no-speech'] * 3)
async def _(p): await p.speak()

@case('two minutes without a word turn the microphone off', plan=['think'], fast=FAST + 'FR.mic.LIMITS.patience=700;')
async def _(p): await p.press(); await p.told('No words arrived'); p.check(await p.js('LIVE') == 0, 'the microphone is still on')

@case('leaving turns the microphone off', plan=['think'])
async def _(p):
    await p.press(); await p.wait(.2); await p.pg.click('#t-story'); await p.wait(.2)
    p.check(not await p.busy() and await p.js('LIVE') == 0, 'it still listens on another tab')

@case('reading aloud stops the listening', plan=['ok', 'think'])
async def _(p):
    await p.speak(0); await p.press(1); await p.wait(.2); await p.pg.click('[data-row="translate-0"] .say'); await p.wait(.2)
    p.check(not await p.busy() and await p.js('LIVE') == 0, 'it listens to the page itself')

@case('another button while listening', plan=['think'], fast=FAST + 'FR.mic.LIMITS.renew=9000;')   # or a slow computer renews the first one, which then takes the words
async def _(p):
    await p.press(0); await p.wait(.2); await p.speak(1); p.check(await p.js('PEAK') == 1, 'two recognisers at once')

@case('many quick presses', plan=['think'] * 20)
async def _(p):
    for i in range(12): await p.press(i % 3)
    await p.js('PLAN=[]'); await p.wait(.5)
    if await p.busy(): await p.js('FR.speaking.cancel()')
    await p.speak(3); p.check(await p.js('PEAK') == 1, 'two recognisers at once')

@case('the log tells what happened, never what was said')
async def _(p):
    await p.speak(); await p.say('je ne sais pas'); await p.press(1); await p.wait(.4); await p.press(1); await p.wait(.4)
    log = await p.log()
    p.check('"result":"words"' in log and 'start 0.' in log and '"device":"Mac"' in log, 'something is missing: ' + log)
    p.check((await p.said(0)) not in log and 'sais' not in log, 'the log contains what was said')


# ---------- recording and comparing ----------
async def take(p, i):
    """Records a second, listens back and says it was right."""
    row = p.pg.locator(f'[data-row="translate-{i}"]')
    await p.until(f"document.querySelector('[data-mic=\"translate-{i}\"]').textContent.includes('Recording')", 'the button does not show it is recording')
    await p.wait(1.1); await p.press(i)
    try: await row.locator('[data-mine]').click(timeout=5000)
    except Exception: p.check(False, f'no recording to play: "{await p.msg(i)}"'); return
    await p.wait(.5)
    p.check(await p.js('FR.recorder.player.currentTime>0&&!FR.recorder.player.error'), 'the recording does not play')
    p.check(not await p.right(i), 'right before the learner said so')
    await row.locator('[data-right]').click(); p.check(await p.right(i), '"I said it right" does not count')

@case('recording is offered when recognition fails', plan=['network'] * 3)
async def _(p): await p.press(); await p.pg.click('[data-rec="translate-0"]', timeout=5000); await take(p, 0)

@case('recording by choice, remembered')
async def _(p):
    await p.pg.check('#record'); await p.pg.reload(); await p.wait(.3); await p.press(1); await take(p, 1)
    p.check(await p.js('STARTS') == 0, 'speech recognition was started')

@case('recording works without internet')
async def _(p): await p.pg.context.set_offline(True); await p.press(); await p.pg.click('[data-rec="translate-0"]'); await take(p, 0)

@case('a browser without speech recognition', 'windows-edge', NO_SR)
async def _(p):
    p.check('has no speech recognition' in await p.pg.inner_text('#micNote'), 'the note does not say so'); await p.press(); await take(p, 0)

@case('a recorder that gives nothing: the raw sound is used', setup=NO_SR + 'MediaRecorder.prototype.start=function(){this.x=1};MediaRecorder.prototype.stop=function(){this.onstop&&this.onstop()};')
async def _(p): await p.press(); await take(p, 0)

@case('no MediaRecorder at all', setup=NO_SR + 'window.MediaRecorder=undefined;')
async def _(p): await p.press(); await take(p, 0)

@case('a silent microphone is noticed', setup=NO_SR + SILENT)
async def _(p): await p.press(); await p.wait(1.6); await p.press(); await p.told('no sound arrives')

@case('recording refused', setup=NO_SR + "navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')};")
async def _(p): await p.press(); await p.told('choose Allow')

@case('neither recognition nor microphone', setup=NO_SR + "Object.defineProperty(navigator,'mediaDevices',{value:undefined});")
async def _(p):
    p.check('type your answers' in await p.pg.inner_text('#micNote'), 'the note does not say so'); p.check(not await p.pg.is_visible('[data-mic="translate-0"]'), 'a button that cannot work')


# ---------- the microphone test on the roadmap ----------
TEST = dict(page='index.html#speech', fast=FAST + 'Object.assign(FR.speechCheck.LIMITS,{record:900,words:900,quiet:150});')

async def run_test(p, end, words='bonjour je m’appelle Léo'):
    await p.pg.click('[data-sc=mic]'); await p.until("document.querySelector('#sc-3 .res').textContent&&!document.querySelector('[data-sc=mic]').disabled", 'the microphone step does not end', 6)
    await p.say(words); await p.pg.click('[data-sc=words]')
    await p.until(f"document.querySelector('.sc .end').textContent.includes({json.dumps(end)})", f'the result does not say "{end}": ' + await p.pg.inner_text('.sc'), 8)
    log = await p.log(); p.check('"event":"speech-check"' in log, 'the result is not in the log'); p.check('appelle' not in log, 'the log contains what was said')

@case('microphone test: everything works', 'ipad-safari', **TEST)
async def _(p): await run_test(p, 'Everything works'); p.check(await p.pg.locator('.chkStep.good').count() >= 3, 'the steps are not ticked')

@case('microphone test: words in the other mode only', 'ipad-safari', "QUIRKS=['noOnce','abortsOnStop'];", **{**TEST, 'fast': TEST['fast'] + 'FR.mic.LIMITS.renew=9000;'})
async def _(p): await run_test(p, 'Everything works')

@case('microphone test: the service gives no words', 'ipad-safari', "QUIRKS=['noOnce','noContinuous','abortsOnStop'];", **TEST)
async def _(p): await run_test(p, 'check that Dictation is on')

@case('microphone test: silent microphone', 'ipad-safari', SILENT, **{**TEST, 'fast': TEST['fast'] + 'FR.recorder.LIMITS.silent=500;'})
async def _(p):
    await p.pg.click('[data-sc=mic]'); await p.until("document.querySelector('#sc-3 .res').textContent.includes('no sound arrives')", 'it does not say so', 5)
    p.check(await p.pg.locator('#sc-3.bad').count() == 1, 'the step is not marked')

@case('microphone test: no internet', 'mac-safari', **TEST)
async def _(p): await p.pg.context.set_offline(True); await p.until("document.querySelector('#sc-2 .res').textContent.includes('offline')", 'it does not say so')

@case('microphone test in Hungarian, on a phone', 'iphone', page='index.html#speech', fast='')
async def _(p):
    await p.pg.set_viewport_size({'width': 375, 'height': 700}); await p.pg.click('[data-lang=hu]'); await p.wait(.2)
    p.check('Mikrofonteszt' in await p.pg.inner_text('.sc'), 'not in Hungarian'); p.check(await p.js('document.documentElement.scrollWidth<=innerWidth'), 'wider than the screen')


# ---------- on a web address ----------
WEB = 'https://workbook.test/'

async def on_web(p):
    async def serve(route): await route.fulfill(path=os.path.join(ROOT, *route.request.url.split('?')[0].split('#')[0].split('/')[3:]))
    await p.pg.context.route(WEB + '**', serve)
    await p.pg.goto(WEB + 'chapters/ch01.html#translate'); await p.js(FAST); await p.wait(.2)

@case('web: "no internet" is told from "the service is down"', setup='')
async def _(p):
    await on_web(p); p.check(await p.js('FR.net.check()') == 'online', 'the website is not found')
    await p.js("PLAN=['network','network','network']"); await p.press(); await p.told('speech service did not answer')
    await p.pg.context.unroute(WEB + '**'); await p.pg.context.route(WEB + '**', lambda r: r.abort())
    await p.js("PLAN=['network','network','network']"); await p.press(); await p.told('no internet connection')

@case('web: errors from outside the site are ignored')
async def _(p):
    await on_web(p)
    throw = "for(const f of %s)dispatchEvent(new ErrorEvent('error',{message:'Script error.',filename:f}))"
    await p.js(throw % "['','','safari-web-extension://abc/x.js']")
    p.check(not await p.pg.locator('#banner').count(), 'the banner shows for an outside error')
    p.check((await p.log()).count('outside-error') == 1, 'outside errors are not logged exactly once')
    await p.js(throw % f"['{WEB}shared/workbook.js']")
    p.check(await p.pg.locator('#banner').count(), "the banner does not show for the site's own error")


if __name__ == '__main__': suite.main()
