/* ==========================================================================
   Which browser and device is this, and how does its speech service behave:
   FR.platform. The one place that knows about browsers; nothing else reads
   navigator.userAgent.

     browser     'Safari', 'Chrome', 'Edge', 'Firefox', 'Opera', 'Samsung Internet' or 'other'
     device      'iPad', 'iPhone', 'Mac', 'Windows', 'Android', 'ChromeOS', 'Linux' or 'other'
     apple       Apple's speech service: Safari, and EVERY browser on iPad and iPhone
     maker       who runs the speech service: 'Apple', 'Google', 'Microsoft' or ''
     continuous  the way of listening to try first (see mic.js)
     cumulative  later results may repeat the words of earlier ones
     detect(userAgent, touchPoints)   the same for any browser, for the tests
   ========================================================================== */
FR.platform = (function () {
'use strict';
function detect(ua, touch) {
  const has = re => re.test(ua);
  // Safari on an iPad calls itself a Mac; only the touch screen gives it away
  const device = has(/iPhone|iPod/) ? 'iPhone' : has(/iPad/) || has(/Macintosh/) && touch > 1 ? 'iPad' : has(/Macintosh/) ? 'Mac'
    : has(/Android/) ? 'Android' : has(/CrOS/) ? 'ChromeOS' : has(/Windows/) ? 'Windows' : has(/Linux/) ? 'Linux' : 'other';
  const browser = has(/Edg(e|A|iOS)?\//) ? 'Edge' : has(/OPR\/|OPiOS|OPT\//) ? 'Opera' : has(/SamsungBrowser/) ? 'Samsung Internet'
    : has(/Firefox|FxiOS/) ? 'Firefox' : has(/Chrome\/|CriOS|HeadlessChrome/) ? 'Chrome' : has(/Safari\//) ? 'Safari' : 'other';
  const apple = device === 'iPad' || device === 'iPhone' || browser === 'Safari' && device === 'Mac';
  const phone = apple || device === 'Android';
  return {
    browser, device, apple,
    maker: apple ? 'Apple' : browser === 'Edge' ? 'Microsoft' : /Chrome|Opera|Samsung/.test(browser) ? 'Google' : '',
    continuous: !phone,   // on phones and tablets "continuous" may never give any words, or repeat them
    cumulative: phone
  };
}
return Object.assign(detect(navigator.userAgent, navigator.maxTouchPoints || 0), { detect });
})();
