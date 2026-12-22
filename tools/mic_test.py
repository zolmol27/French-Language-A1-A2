"""
Microphone test: presses Speak in chapter 1 with fake recognisers that behave
like real browsers on a bad day (shared/mic.js, shared/log.js), and tests the fallback
(shared/recorder.js) with Chrome's own fake microphone.

    python3 tools/mic_test.py           add --chrome /path/to/chrome if needed

Each case is one browser behaviour. Exit code 0 means every case passed.
A fake can't prove a real device works: also try Speak three times in a row on
the iPad and look at the problem log at the bottom of the roadmap.
"""
import asyncio, json, os, sys
from browser_test import ROOT, URL, find_chrome

# PLAN holds what the browser does at each start(): 'ok', 'refuse' (a person
# closes the question), 'flake' (an instant refusal), 'slow' (a slow Allow),
# 'network', 'silence', 'think' (stops by itself after a while), 'flop' (stops at
# once), 'empty' (a result without words), or 'stuck' (never reports an end, even after abort).
# Results come as the strictest browser may give them: a list with a length that for…of refuses.
FAKE = '''(()=>{const LIST=a=>{const o={length:a.length,item:i=>a[i]};a.forEach((x,i)=>{o[i]=x});return o};window.PLAN=[];window.SAY=[];window.MADE=0;window.STARTS=0;
navigator.permissions.query=async()=>({state:window.STORED||'prompt'});
class SR{constructor(){MADE++;SR.last=this;this.busy=false}
 end(){if(!this.busy)return;this.busy=false;clearTimeout(this.a);clearTimeout(this.b);if(!this.stuck)setTimeout(()=>this.onend&&this.onend(),10)}
 fail(code){this.onerror&&this.onerror({error:code});this.end()}
 start(){if(this.busy||this.stuck)throw new DOMException('already started','InvalidStateError');
  this.busy=true;STARTS++;const how=PLAN.shift()||'ok';
  if(how==='refuse')return this.a=setTimeout(()=>this.fail('not-allowed'),600);
  if(how==='flake')return this.a=setTimeout(()=>this.fail('not-allowed'),20);
  if(how==='mute')return this.a=setTimeout(()=>{this.mute=true;this.onstart&&this.onstart()},30);
  if(how==='think')return this.a=setTimeout(()=>{this.onstart&&this.onstart();this.b=setTimeout(()=>this.end(),1600)},30);
  if(how==='flop')return this.a=setTimeout(()=>{this.onstart&&this.onstart();this.end()},10);
  if(how==='empty')return this.a=setTimeout(()=>{this.onstart&&this.onstart();this.onresult({results:LIST([LIST([{transcript:''}])])})},30);
  if(how==='abort')return this.a=setTimeout(()=>this.fail('aborted'),50);
  if(how==='network')return this.a=setTimeout(()=>this.fail('network'),50);
  if(how==='stuck')this.stuck=true;
  this.a=setTimeout(()=>{this.onstart&&this.onstart();if(how==='silence')return this.b=setTimeout(()=>this.fail('no-speech'),50);
   const said=LIST([{transcript:SAY.shift()||''}]);this.b=setTimeout(()=>this.onresult&&this.onresult({results:LIST([said])}),50)},how==='slow'?1500:30)}
 stop(){if(this.mute){this.mute=false;return this.fail('aborted')}this.end()}/* Safari: stopped before any words */ abort(){this.end()}}
window.SpeechRecognition=window.webkitSpeechRecognition=SR})()'''


SOUND = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']   # a microphone that beeps


async def main():
    from playwright.async_api import async_playwright
    fails = []

    async with async_playwright() as p:
        chrome = find_chrome(sys.argv)
        browser = await (p.chromium.launch(executable_path=chrome, args=['--no-sandbox'] + SOUND) if chrome else p.chromium.launch(args=SOUND))

        async def case(name, plan, want, made=None, stored='prompt', logged=None):
            """Presses Speak once per item of want: 'ok', or part of the message expected instead."""
            ctx = await browser.new_context()
            await ctx.add_init_script(FAKE)
            pg = await ctx.new_page()
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            await pg.goto(URL + 'chapters/ch01.html#translate')
            await pg.wait_for_timeout(300)
            said = await pg.evaluate("Workbook._test.state().S.translate.map(q=>q.fr)")
            await pg.evaluate(f"PLAN={json.dumps(plan)};STORED='{stored}';Object.assign(FR.mic.LIMITS,{{close:200}})")
            bad = []
            for i, w in enumerate(want):
                await pg.evaluate(f'SAY=[{json.dumps(said[i])}]')
                button = pg.locator(f'[data-mic="translate-{i}"]')
                if not await button.is_visible():
                    bad.append(f'press {i + 1}: the Speak button is gone'); break
                await button.click()
                await pg.wait_for_timeout(2300)
                row = pg.locator(f'[data-row="translate-{i}"]')
                cls, msg = await row.get_attribute('class'), await row.locator('.msg').inner_text()
                if (cls != 'ok') if w == 'ok' else (w not in msg): bad.append(f'press {i + 1}: wanted "{w}", got {cls!r} "{msg}"')
            n = await pg.evaluate('MADE')
            if made and n != made: bad.append(f'{n} recognisers were made, not {made}')
            log = await pg.evaluate('FR.log.text()')
            if logged and logged not in log: bad.append(f'"{logged}" is not in the log')
            if any(s in log for s in said[:len(want)]): bad.append('the log contains what the learner said')
            bad += [f'script error: {e}' for e in errors]
            print(f'{name}: ' + ('OK' if not bad else '; '.join(bad)))
            fails.extend(bad)
            await ctx.close()

        async def record(name, setup, steps):
            """The fallback: record, listen back, decide. steps get the page and return a list of problems."""
            ctx = await browser.new_context()
            await ctx.add_init_script(FAKE + setup)
            pg = await ctx.new_page()
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            await pg.goto(URL + 'chapters/ch01.html#translate')
            await pg.wait_for_timeout(300)
            bad = await steps(pg) + [f'script error: {e}' for e in errors]
            print(f'{name}: ' + ('OK' if not bad else '; '.join(bad)))
            fails.extend(bad)
            await ctx.close()

        async def take(pg, i):
            """Records sentence i for a second, listens back and says it was right."""
            bad, row, mic = [], pg.locator(f'[data-row="translate-{i}"]'), pg.locator(f'[data-mic="translate-{i}"]')
            await pg.wait_for_timeout(1000)
            if 'Recording' not in await mic.inner_text(): bad.append('the button does not show it is recording')
            await mic.click()
            await row.locator('[data-mine]').click(timeout=5000)
            await pg.wait_for_timeout(500)
            if not await pg.evaluate('FR.recorder.player.currentTime>0&&!FR.recorder.player.error'): bad.append('the recording does not play')
            if await row.get_attribute('class') == 'ok': bad.append('right before the learner said so')
            await row.locator('[data-right]').click()
            if await row.get_attribute('class') != 'ok': bad.append('"I said it right" does not count')
            return bad

        async def offered(pg):
            await pg.evaluate("PLAN=['network','network']")
            await pg.click('[data-mic="translate-0"]')
            await pg.click('[data-rec="translate-0"]', timeout=5000)
            return await take(pg, 0)

        async def chosen(pg):
            await pg.check('#record')
            await pg.reload(); await pg.wait_for_timeout(300)
            await pg.click('[data-mic="translate-1"]')
            bad = await take(pg, 1)
            if await pg.evaluate('STARTS'): bad.append('speech recognition was started')
            return bad

        async def missing(pg):
            await pg.click('[data-mic="translate-0"]')
            return await take(pg, 0)

        async def refused(pg):
            await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(300)
            msg = await pg.inner_text('[data-row="translate-0"] .msg')
            return [] if 'choose Allow' in msg and await pg.is_visible('[data-mic="translate-0"]') else [f'message: "{msg}"']

        async def stopped(pg):
            await pg.evaluate("PLAN=['mute','mute']")
            bad = []
            for want in ['did not hear', 'did not hear']:
                await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(400)
                await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(700)
                msg = await pg.inner_text('[data-row="translate-0"] .msg')
                if want not in msg or 'interrupted' in msg: bad.append(f'wanted "{want}", got "{msg}"')
            if 'nothing heard twice' not in await pg.evaluate('FR.log.text()'): bad.append('the recogniser was not replaced')
            return bad

        async def thinking(pg):
            # Two silences in which the browser stops, half the sentence, another silence, the other half
            said = await pg.evaluate("Workbook._test.state().S.translate[1].fr.replace(/[.!?]/g,'').trim().split(' ')")
            await pg.evaluate(f"PLAN=['think','think','think'];SAY={json.dumps([' '.join(said[:2]), ' '.join(said[2:])])}")
            await pg.click('[data-mic="translate-1"]'); await pg.wait_for_timeout(4300)
            row, bad = pg.locator('[data-row="translate-1"]'), []
            if await pg.evaluate('!Workbook._test.state().rec') or await row.locator('.msg').inner_text(): bad.append('it did not wait')
            await pg.wait_for_timeout(1300)      # the first half is heard; now the browser stops again
            if await pg.input_value('#translate-1') != ' '.join(said[:2]): bad.append('the first half is not shown')
            await pg.evaluate("window.SpeechRecognition.last.end()"); await pg.wait_for_timeout(2500)
            if await row.get_attribute('class') != 'ok': bad.append(f"not accepted: {await pg.input_value('#translate-1')}")
            if await pg.evaluate('MADE') != 1: bad.append('more than one recogniser was made')
            return bad

        async def waits(pg):
            row, bad = pg.locator('[data-row="translate-0"]'), []
            for plan, says, want in [('empty', '', 'did not hear'), ('ok', 'je ne sais pas', 'I heard')]:
                await pg.evaluate(f"PLAN=['{plan}'];SAY=['{says}']")
                before = await row.locator('.msg').inner_text()
                await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(4000)
                if await pg.evaluate('!Workbook._test.state().rec') or await row.locator('.msg').inner_text() != before: bad.append(f'{plan}: ended by itself')
                await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(1500)
                if want not in await row.locator('.msg').inner_text(): bad.append(f'{plan}: wanted "{want}"')
            return bad

        async def silent(pg):
            await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(1500)
            await pg.click('[data-mic="translate-0"]'); await pg.wait_for_timeout(700)
            msg, log = await pg.inner_text('[data-row="translate-0"] .msg'), await pg.evaluate('FR.log.text()')
            return [] if 'no sound reaches' in msg and 'System Settings' in msg and '"peak":0' in log else [f'message "{msg}", log {log}']

        async def outside(pg):
            # On a web address: an extension's error stays quiet, the site's own error shows the banner
            async def serve(route):
                await route.fulfill(path=os.path.join(ROOT, *route.request.url.split('?')[0].split('#')[0].split('/')[3:]))
            await pg.context.route('https://workbook.test/**', serve)
            await pg.goto('https://workbook.test/chapters/ch01.html'); await pg.wait_for_timeout(500)
            throw = "for(const f of %s)dispatchEvent(new ErrorEvent('error',{message:'Script error.',filename:f}))"
            await pg.evaluate(throw % "['','','safari-web-extension://abc/x.js']")
            bad = ['the banner shows for an outside error'] if await pg.locator('#banner').count() else []
            if (await pg.evaluate('FR.log.text()')).count('outside-error') != 1: bad.append('outside errors are not logged exactly once')
            await pg.evaluate(throw % "['https://workbook.test/shared/workbook.js']")
            if not await pg.locator('#banner').count(): bad.append("the banner does not show for the site's own error")
            return bad

        SILENT = ";navigator.mediaDevices.getUserMedia=async()=>{const c=new AudioContext(),d=c.createMediaStreamDestination(),g=c.createGain();g.gain.value=0;const o=c.createOscillator();o.connect(g).connect(d);o.start();return d.stream};"
        NO_SR = ';window.SpeechRecognition=window.webkitSpeechRecognition=undefined;'
        tasks = [
            case('one recogniser serves every answer', ['ok'] * 4, ['ok'] * 4, made=1),
            case('a closed question does not end speaking', ['ok', 'refuse', 'ok'], ['ok', 'choose Allow', 'ok'], made=1, logged='"error":"not-allowed"'),
            case('refused first, allowed later', ['refuse', 'ok'], ['choose Allow', 'ok']),
            case('blocked in the settings', ['refuse', 'refuse'], ['is blocked', 'is blocked'], stored='denied', logged='"permission":"denied"'),
            case('an instant refusal after it worked is tried again', ['ok', 'flake', 'ok', 'ok'], ['ok', 'ok', 'ok'], logged='"again":true'),
            case('a slow Allow does not use up the speaking time', ['slow', 'ok'], ['ok', 'ok']),
            case('a recogniser that never ends is replaced', ['stuck', 'stuck', 'ok'], ['ok', 'ok', 'ok'], made=3, logged='mic-replaced'),
            case('silence does not end the answer', ['silence', 'silence', 'ok'], ['ok'], made=1),
            case('no internet', ['network', 'network', 'ok'], ['internet', 'ok'], logged='"error":"network"'),
            case('a short drop-out is tried again unseen', ['ok', 'network', 'ok', 'abort', 'ok'], ['ok', 'ok', 'ok'], logged='"again":true'),
            case('a browser that keeps stopping at once', ['flop'] * 4 + ['ok'], ['interrupted', 'ok'], logged='"resumed":4'),
            record('time to think, with pauses in the sentence', '', thinking),
            record('a wrong answer waits for the button', '', waits),
            record('fallback offered when recognition fails', '', offered),
            record('fallback chosen with the checkbox', '', chosen),
            record('fallback in a browser without recognition', NO_SR, missing),
            record('stopped before any words, twice', '', stopped),
            record('a silent microphone is noticed', NO_SR + SILENT, silent),
            record('errors from outside the site are ignored', '', outside),
            record('fallback: microphone refused', NO_SR + "navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')};", refused),
        ]
        gate = asyncio.Semaphore(4)   # four at a time

        async def one(task):
            async with gate:
                await task
        await asyncio.gather(*map(one, tasks))
        await browser.close()
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    asyncio.run(main())
