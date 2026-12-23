"""
Speech test: presses Speak in chapter 1 with fake recognisers that behave like
real browsers, on eight kinds of device, on good days and bad days. It tests
shared/mic.js, recorder.js, speaking.js, speech_check.js, net.js and log.js.

    python3 tools/speech_test.py        add --chrome /path/to/chrome if needed
    python3 tools/speech_test.py ipad   only the cases with "ipad" in their name

Exit code 0 means every case passed. The fakes copy what real devices are known
or reported to do, but they can't prove that a real one works: the microphone
test on the roadmap page does that, on the device itself.
"""
import asyncio, json, os, sys
from browser_test import ROOT, URL, find_chrome

# The devices: user agent, touch points, and how their recogniser misbehaves
KIT = 'AppleWebKit/605.1.15 (KHTML, like Gecko) '
BLINK = 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 '
MAC, WIN, DROID = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ', 'Mozilla/5.0 (Linux; Android 16; K) '
APPLE = ['deafAfterSound', 'abortsOnStop']
DEVICES = {
    'ipad-safari': (MAC + KIT + 'Version/27.2 Safari/605.1.15', 5, APPLE + ['noContinuous', 'repeats']),
    'ipad-chrome': ('Mozilla/5.0 (iPad; CPU OS 27_2_1 like Mac OS X) ' + KIT + 'CriOS/160.0.8195.43 Mobile/15E148 Safari/604.1', 5, APPLE + ['noContinuous', 'noEnd']),
    'iphone': ('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) ' + KIT + 'Version/27.2 Mobile/15E148 Safari/604.1', 5, APPLE + ['repeats', 'noEnd']),
    'mac-safari': (MAC + KIT + 'Version/27.2 Safari/605.1.15', 0, APPLE),
    'mac-chrome': (MAC + BLINK + 'Safari/537.36', 0, []),
    'windows-edge': (WIN + BLINK + 'Safari/537.36 Edg/160.0.0.0', 0, []),
    'android-chrome': (DROID + BLINK + 'Mobile Safari/537.36', 5, ['repeats', 'short']),
    'samsung': (DROID + 'AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', 5, ['repeats', 'short']),
}
# QUIRKS  deafAfterSound: no events at all once the page has read aloud (until a new recogniser is made)
#         noContinuous: never any words in continuous mode; noOnce: never any in the other mode
#         abortsOnStop: stop() before any word gives the error "aborted"
#         noEnd: never reports an end after abort(); short: ends after 0.5 s of silence
#         repeats: every result repeats the words before it
# PLAN    what happens at each start(): 'ok' (or nothing) says the next text of SAY; 'think' is silence;
#         'refuse' (a person closes the question), 'flake' (an instant refusal), 'slow' (a slow Allow),
#         'flop' (ends at once), 'empty' (a result without words), 'never' (start() does nothing),
#         or an error code of the browser: 'network', 'audio-capture', 'language-not-supported' ...
FAKE = '''(()=>{const LIST=a=>{const o={length:a.length,item:i=>a[i]};a.forEach((x,i)=>{o[i]=x});return o};   /* not iterable */
Object.assign(window,{PLAN:[],SAY:[],MADE:0,STARTS:0,LIVE:0,PEAK:0,SPOKE:0,QUIRKS:__QUIRKS__,STORED:'prompt'});
Object.defineProperty(navigator,'maxTouchPoints',{get:()=>__TOUCH__});
navigator.permissions.query=async()=>({state:STORED});
const is=q=>QUIRKS.includes(q);
class SR{constructor(){MADE++;this.born=SPOKE;this.busy=false;SR.last=this}
 at(ms,f){this.timers.push(setTimeout(()=>{if(this.busy)f()},ms))}
 fire(name,e){if(this['on'+name])this['on'+name](e||{})}
 end(report=true){if(!this.busy)return;this.busy=false;LIVE--;this.timers.forEach(clearTimeout);if(report)setTimeout(()=>this.fire('end'),10)}
 fail(code){this.fire('error',{error:code,message:'fake '+code});this.end()}
 start(){if(this.busy)throw new DOMException('already started','InvalidStateError');
  this.busy=true;this.timers=[];STARTS++;LIVE++;PEAK=Math.max(PEAK,LIVE);this.said='';
  const how=PLAN.shift()||'ok';
  if(how==='never'||is('deafAfterSound')&&this.born!==SPOKE&&how==='ok')return how==='never'?0:this.at(20,()=>{this.fire('start');this.fire('audiostart')});
  if(how==='refuse')return this.at(500,()=>this.fail('not-allowed'));
  if(how==='flake')return this.at(20,()=>this.fail('not-allowed'));
  if(how==='flop')return this.at(10,()=>{this.fire('start');this.end()});
  if(/-|^network$|^aborted$/.test(how)&&how!=='no-speech'){if(how==='language-not-supported'&&this.lang==='fr')return this.talk();return this.at(40,()=>this.fail(how))}
  this.at(how==='slow'?1200:20,()=>{this.fire('start');this.fire('audiostart');
   if(how==='no-speech')return this.at(60,()=>this.fail('no-speech'));
   if(how==='empty')return this.fire('result',{results:LIST([LIST([{transcript:''}])])});
   if(how==='think'||how==='slow'&&!SAY.length)return is('short')&&this.at(500,()=>this.end());
   this.talk()})}
 talk(){if(this.continuous?is('noContinuous'):is('noOnce'))return;const words=(SAY.shift()||'').split(' ').filter(Boolean);let parts=[];
  words.forEach((w,i)=>this.at(30+i*15,()=>{this.fire('speechstart');parts=is('repeats')?[...parts,words.slice(0,i+1).join(' ')]:[words.slice(0,i+1).join(' ')];
   this.fire('result',{results:LIST(parts.map(x=>LIST([{transcript:x}])))});if(i===words.length-1&&!this.continuous)this.at(60,()=>this.end())}))}
 stop(){if(!this.busy)return;if(is('abortsOnStop')&&!this.said)return this.fail('aborted');this.end()}
 abort(){this.end(!is('noEnd'))}}
window.SpeechRecognition=window.webkitSpeechRecognition=SR;
window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
Object.defineProperty(window,'speechSynthesis',{value:{speaking:false,getVoices:()=>[{name:'A',lang:'fr-FR'}],
 speak(u){SPOKE++;this.speaking=true;this.u=u;setTimeout(()=>{if(this.u===u){this.speaking=false;SPOKE++;u.onend&&u.onend()}},120)},cancel(){this.speaking=false;const u=this.u;this.u=null;if(u&&u.onerror)setTimeout(()=>u.onerror({error:'canceled'}),5)}}})})();'''
SOUND = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--no-proxy-server']   # a microphone that beeps
FAST = 'Object.assign(FR.mic.LIMITS,{last:200,late:350,settle:100,calm:80,pause:60,soon:300,begin:900,unheard:250,renew:900});'
SILENT = "navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),d=c.createMediaStreamDestination();return d.stream};"
NO_SR = 'window.SpeechRecognition=window.webkitSpeechRecognition=undefined;'
TESTS = []


def case(name, device='mac-chrome', setup='', plan=None, page='chapters/ch01.html#translate', fast=FAST):
    def add(f):
        TESTS.append((name, device, setup, plan or [], page, fast, f))
        return f
    return add


class P:
    """One page with the fakes, and short ways to use it."""
    def __init__(self, pg): self.pg, self.bad = pg, []
    async def js(self, code): return await self.pg.evaluate(code)
    async def wait(self, s): await self.pg.wait_for_timeout(int(s * 1000))
    async def said(self, i): return await self.js(f"Workbook._test.state().S.translate[{i}].fr.replace(/[.!?,]/g,'').replace(/ +/g,' ').trim()")
    async def say(self, *texts): await self.js(f'window.SAY={json.dumps(texts)}')
    async def press(self, i=0): await self.pg.click(f'[data-mic="translate-{i}"]')
    async def msg(self, i=0): return await self.pg.inner_text(f'[data-row="translate-{i}"] .msg')
    async def right(self, i=0): return await self.pg.get_attribute(f'[data-row="translate-{i}"]', 'class') == 'ok'
    async def busy(self): return await self.js('Workbook._test.state().rec')
    async def log(self): return await self.js('FR.log.text()')
    def check(self, ok, text):
        if not ok: self.bad.append(text)
    async def until(self, code, text, s=4):
        try: await self.pg.wait_for_function(code, timeout=s * 1000)
        except Exception: self.bad.append(f'{text} (message: "{await self.msg() if await self.pg.locator("[data-mic]").count() else ""}")')
    async def ok(self, i=0, s=4): await self.until(f"document.querySelector('[data-row=\"translate-{i}\"]').className==='ok'", f'sentence {i + 1} was not accepted', s)
    async def told(self, part, i=0, s=4):
        await self.until(f"document.querySelector('[data-row=\"translate-{i}\"] .msg').textContent.includes({json.dumps(part)})", f'the message does not say "{part}"', s)
        self.check(await self.pg.is_visible(f'[data-mic="translate-{i}"]'), 'the button is gone')
    async def speak(self, i=0, s=4):
        await self.say(await self.said(i)); await self.press(i); await self.ok(i, s)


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


async def main():
    from playwright.async_api import async_playwright
    words = [a for i, a in enumerate(sys.argv[1:]) if a != '--chrome' and sys.argv[i] != '--chrome']
    tests = [x for x in TESTS if all(w.lower() in x[0].lower() for w in words)]
    fails, gate = 0, asyncio.Semaphore(6)
    async with async_playwright() as pw:
        chrome = find_chrome(sys.argv)
        browser = await (pw.chromium.launch(executable_path=chrome, args=['--no-sandbox'] + SOUND) if chrome else pw.chromium.launch(args=SOUND))

        async def one(name, device, setup, plan, page, fast, steps):
            nonlocal fails
            async with gate:
                ua, touch, quirks = DEVICES[device]
                ctx = await browser.new_context(user_agent=ua)
                await ctx.add_init_script(FAKE.replace('__QUIRKS__', json.dumps(quirks)).replace('__TOUCH__', str(touch)) + setup)
                pg = await ctx.new_page(); errors = []
                pg.on('pageerror', lambda e: errors.append(str(e)))
                p = P(pg)
                try:
                    await pg.goto(URL + page); await pg.wait_for_function('window.FR&&document.querySelector("[data-mic],.sc h2")')
                    await p.js(fast + f';PLAN={json.dumps(plan)};0')
                    await steps(p)
                except Exception as e: p.bad.append(str(e).split('\n')[0])
                p.bad += [f'script error: {e}' for e in errors]
                if p.bad: fails += 1
                print(f'{name}: ' + ('OK' if not p.bad else '; '.join(p.bad)), flush=True)
                if p.bad and '--log' in sys.argv: print(await p.log())
                await ctx.close()
        await asyncio.gather(*[one(*x) for x in tests])
        await browser.close()
    print(f'{len(tests) - fails} of {len(tests)} cases passed')
    sys.exit(1 if fails or not tests else 0)

if __name__ == '__main__':
    asyncio.run(main())
