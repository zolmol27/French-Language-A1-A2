/* ==========================================================================
   Is there an internet connection? FR.net. Speech recognition needs one;
   everything else on the site works without.

     FR.net.offline()    true when the browser is sure there is none (immediate)
     FR.net.check()      asks the website itself; gives 'online', 'offline' or,
                         when the pages come from this computer, 'unknown'
     FR.net.onchange(f)  calls f when the connection comes or goes
   ========================================================================== */
FR.net = (function () {
'use strict';
const HERE = document.currentScript && document.currentScript.src;
const WEB = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const LIMITS = { answer: 5000 };   // milliseconds to wait for the website
const offline = () => navigator.onLine === false;

async function check() {
  if (offline()) return 'offline';
  if (!WEB || !HERE) return 'unknown';
  const gone = new Promise(resolve => setTimeout(resolve, LIMITS.answer, 'offline'));
  const asked = fetch(HERE + '?check=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(() => 'online', () => 'offline');
  return Promise.race([asked, gone]);
}
return { LIMITS, offline, check, onchange(f) { addEventListener('online', f); addEventListener('offline', f); } };
})();
