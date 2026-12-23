"""
What all browser tests share: start Chromium, open a page, run named cases side
by side, report. A test file makes a Suite and adds cases:

    from testkit import Suite
    suite = Suite('site')

    @suite.case('night: the switch turns the page dark', dark=False)
    async def _(p):
        await p.click('[data-set-theme=dark]')
        p.check(await p.js('FR.theme.now()') == 'dark', 'it is still day')

    if __name__ == '__main__': suite.main()

p is a Page (below): a real browser page with short ways to use it. Options of a case:
    start   the page to open; default index.html, None opens nothing
    seed    saved data to begin with, e.g. {'lang': 'hu'}, so a test need not click its way there
    device  one of DEVICES; without it a plain computer
    phone, dark, width, height   the screen
    init    JavaScript that runs before the page
    limit   seconds before the case counts as stuck
Any other option is kept in p.options for the suite's own use.

Every script error on the page fails its case, and a failed case leaves a picture
of the page in tools/out/. On the command line:
    python3 tools/site_test.py                all cases
    python3 tools/site_test.py night log      cases with one of these words in the name
    ... --list                                only the names
    ... --log                                 with the page's problem log when a case fails
    ... --shots                               with pictures of the pages, in tools/out/
    ... --chrome /path/to/chrome              if the browser isn't found on its own
Needs Python with Playwright (pip install playwright) and Chrome or Chromium.
Exit code 0: every case passed.
"""
import argparse, asyncio, json, os, re, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'out')            # screenshots, never committed
URL = 'file://' + ROOT.replace(' ', '%20') + '/'
READY = '.views, #rope [data-tab]'                  # the roadmap or a chapter has been drawn

# ---------- pretend devices: user agent, touch points, and how their recogniser misbehaves ----------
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
# Shorter waits in shared/mic.js, or every speaking test would take as long as a real answer
FAST = 'Object.assign(FR.mic.LIMITS,{last:200,late:350,settle:100,calm:80,pause:60,soon:300,begin:900,unheard:250,renew:900});'
SOUND = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--no-proxy-server']   # a microphone that beeps


def fake_speech(device):
    """The JavaScript that turns the page's browser into this device (tools/fake_speech.js)."""
    _, touch, quirks = DEVICES[device]
    with open(os.path.join(ROOT, 'tools', 'fake_speech.js'), encoding='utf8') as f:
        return f.read().replace('__QUIRKS__', json.dumps(quirks)).replace('__TOUCH__', str(touch))


def find_chrome():
    places = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/pw-browsers/chromium',
              '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe']
    return next((p for p in places if os.path.exists(p)), None)   # None: Playwright's own Chromium


class Page:
    """A page under test. check() notes what is wrong and goes on, so one run shows every problem."""
    def __init__(self, pg, options):
        self.pg, self.options, self.bad, self.passed = pg, options, [], 0
        self.expect_errors, self.shots = False, False   # a case that provokes script errors sets the first
        pg.on('pageerror', lambda e: self.expect_errors or self.bad.append(f'script error: {e}'))

    def check(self, ok, text):
        if ok: self.passed += 1
        else: self.bad.append(text)
        return ok

    async def open(self, path):
        await self.pg.goto(URL + path); await self.pg.wait_for_selector(READY, timeout=15000)
    async def reload(self):
        await self.pg.reload(); await self.pg.wait_for_selector(READY, timeout=15000)
    async def js(self, code, value=None): return await self.pg.evaluate(code, value)
    async def click(self, sel): await self.pg.click(sel)
    async def text(self, sel): return await self.pg.inner_text(sel)
    async def attr(self, sel, name): return await self.pg.get_attribute(sel, name)
    async def count(self, sel): return await self.pg.locator(sel).count()
    async def answer(self, field, text): await self.pg.fill('#' + field, text); await self.pg.press('#' + field, 'Enter')
    async def wait(self, s): await self.pg.wait_for_timeout(int(s * 1000))
    async def until(self, code, text, s=4):
        """Waits until the JavaScript is true; faster and safer than a fixed pause."""
        try: await self.pg.wait_for_function(code, timeout=s * 1000)
        except Exception: self.check(False, text)
        else: self.passed += 1
    async def fits(self, where):
        over = await self.js('document.documentElement.scrollWidth-innerWidth')
        self.check(over <= 0, f'{where} is {over}px wider than the screen')
    async def shot(self, name, full=True, always=False):
        if not (self.shots or always): return
        os.makedirs(OUT, exist_ok=True); await self.pg.screenshot(path=os.path.join(OUT, name + '.png'), full_page=full)
    async def log(self): return await self.js('FR.log.text()')


class Suite:
    """Named cases. setup(p) runs after the page is open and before the case."""
    def __init__(self, name, page=Page, setup=None, args=(), at_once=4, **defaults):
        self.name, self.page, self.setup, self.args, self.at_once, self.defaults, self.cases = name, page, setup, list(args), at_once, defaults, []

    def case(self, name, **options):
        def add(steps):
            self.cases.append((name, {**self.defaults, **options}, steps)); return steps
        return add

    async def run(self, browser, name, o, steps):
        device, phone = o.get('device'), o.get('phone')
        look = dict(viewport={'width': o.get('width', 390 if phone else 1280), 'height': o.get('height', 844 if phone else 900)}, color_scheme='dark' if o.get('dark') else 'light')
        if device: look['user_agent'] = DEVICES[device][0]
        if phone: look.update(has_touch=True, is_mobile=True)
        ctx = await browser.new_context(**look); ctx.set_default_timeout(8000)
        if o.get('seed'): await ctx.add_init_script(f"if(!sessionStorage.seeded){{sessionStorage.seeded=1;Object.entries({json.dumps(o['seed'])}).forEach(([k,v])=>localStorage.setItem('frA:'+k,JSON.stringify(v)))}}")
        if device or o.get('init'): await ctx.add_init_script((fake_speech(device) if device else '') + (o.get('init') or ''))
        p = self.page(await ctx.new_page(), o); p.shots = self.shots

        async def go():
            start = o.get('start', 'index.html')
            if start: await p.open(start)
            if self.setup: await self.setup(p)
            await steps(p)
        try: await asyncio.wait_for(go(), o.get('limit', 40))
        except asyncio.TimeoutError: p.bad.append('it was stuck and was stopped')
        except Exception as e: p.bad.append(' '.join(str(e).split('\n')[:2]))
        log = ''
        if p.bad:
            try: await p.shot('failed-' + re.sub(r'[^\w]+', '-', name)[:60], always=True); log = await p.log() if self.show_log else ''
            except Exception: pass                  # the page is gone
        await ctx.close()
        return p, log

    async def all(self, cases, chrome):
        from playwright.async_api import async_playwright
        gate, failed, checks, began = asyncio.Semaphore(self.at_once), 0, 0, time.time()
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(executable_path=chrome, args=['--no-sandbox'] + self.args)

            async def one(name, o, steps):
                nonlocal failed, checks
                async with gate:
                    t = time.time(); p, log = await self.run(browser, name, o, steps)
                failed += bool(p.bad); checks += p.passed
                print(f'{name}: ' + ('OK' if not p.bad else f'{len(p.bad)} problem(s)') + f' ({time.time() - t:.1f} s)', flush=True)
                for text in p.bad: print('  - ' + text, flush=True)
                if log: print(log, flush=True)
            await asyncio.gather(*[one(*c) for c in cases]); await browser.close()
        print(f'{self.name}: {len(cases) - failed} of {len(cases)} cases passed, {checks} checks, {time.time() - began:.0f} s')
        return failed

    def main(self):
        a = argparse.ArgumentParser(description=sys.modules['__main__'].__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
        a.add_argument('words', nargs='*'); a.add_argument('--chrome', default=find_chrome())
        a.add_argument('--list', action='store_true'); a.add_argument('--log', action='store_true'); a.add_argument('--shots', action='store_true')
        o = a.parse_args(); self.show_log, self.shots = o.log, o.shots
        words = [w.lower() for w in o.words if w != 'all']
        cases = [c for c in self.cases if not words or any(w in c[0].lower() for w in words)]
        if o.list: print('\n'.join(c[0] for c in cases)); sys.exit(0)
        if not cases: print(f'{self.name}: no case with {" or ".join(words)} in its name'); sys.exit(2)
        sys.exit(1 if asyncio.run(self.all(cases, o.chrome)) else 0)
