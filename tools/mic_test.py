"""
Microphone test: presses Speak in chapter 1 with fake recognisers that behave
like real browsers on a bad day (shared/mic.js, shared/log.js).

    python3 tools/mic_test.py           add --chrome /path/to/chrome if needed

Each case is one browser behaviour. Exit code 0 means every case passed.
A fake can't prove a real device works: also try Speak three times in a row on
the iPad and look at the problem log at the bottom of the roadmap.
"""
import asyncio, json, sys
from browser_test import URL, find_chrome

# PLAN holds what the browser does at each start(): 'ok', 'refuse' (a person
# closes the question), 'flake' (an instant refusal), 'slow' (a slow Allow),
# 'network', 'silence', or 'stuck' (never reports an end, even after abort).
FAKE = '''(()=>{window.PLAN=[];window.SAY=[];window.MADE=0;window.STARTS=0;
navigator.permissions.query=async()=>({state:window.STORED||'prompt'});
class SR{constructor(){MADE++;this.busy=false}
 end(){if(!this.busy)return;this.busy=false;clearTimeout(this.a);clearTimeout(this.b);if(!this.stuck)setTimeout(()=>this.onend&&this.onend(),10)}
 fail(code){this.onerror&&this.onerror({error:code});this.end()}
 start(){if(this.busy||this.stuck)throw new DOMException('already started','InvalidStateError');
  this.busy=true;STARTS++;const how=PLAN.shift()||'ok';
  if(how==='refuse')return this.a=setTimeout(()=>this.fail('not-allowed'),600);
  if(how==='flake')return this.a=setTimeout(()=>this.fail('not-allowed'),20);
  if(how==='network')return this.a=setTimeout(()=>this.fail('network'),50);
  if(how==='stuck')this.stuck=true;
  this.a=setTimeout(()=>{this.onstart&&this.onstart();if(how==='silence')return this.b=setTimeout(()=>this.fail('no-speech'),50);
   const said=[{transcript:SAY.shift()||''}];this.b=setTimeout(()=>this.onresult&&this.onresult({results:[said]}),50)},how==='slow'?1500:30)}
 stop(){this.end()} abort(){this.end()}}
window.SpeechRecognition=window.webkitSpeechRecognition=SR})()'''


async def main():
    from playwright.async_api import async_playwright
    fails = []

    async with async_playwright() as p:
        chrome = find_chrome(sys.argv)
        browser = await (p.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else p.chromium.launch())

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
            await pg.evaluate(f"PLAN={json.dumps(plan)};STORED='{stored}';Object.assign(FR.mic.LIMITS,{{quiet:300,close:200,talk:1000}})")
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

        await case('one recogniser serves every answer', ['ok'] * 4, ['ok'] * 4, made=1)
        await case('a closed question does not end speaking', ['ok', 'refuse', 'ok'], ['ok', 'choose Allow', 'ok'], made=1, logged='"error":"not-allowed"')
        await case('refused first, allowed later', ['refuse', 'ok'], ['choose Allow', 'ok'])
        await case('blocked in the settings', ['refuse', 'refuse'], ['is blocked', 'is blocked'], stored='denied', logged='"permission":"denied"')
        await case('an instant refusal after it worked is tried again', ['ok', 'flake', 'ok', 'ok'], ['ok', 'ok', 'ok'], logged='"again":true')
        await case('a slow Allow does not use up the speaking time', ['slow', 'ok'], ['ok', 'ok'])
        await case('a recogniser that never ends is replaced', ['stuck', 'stuck', 'ok'], ['ok', 'ok', 'ok'], made=3, logged='mic-replaced')
        await case('silence', ['silence', 'ok'], ['did not hear', 'ok'], logged='nothing heard')
        await case('no internet', ['network', 'ok'], ['internet', 'ok'], logged='"error":"network"')
        await browser.close()
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    asyncio.run(main())
