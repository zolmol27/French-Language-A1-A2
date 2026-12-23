/* ==========================================================================
   Day and night: FR.theme. Without a choice the page follows the device; the
   button in the header switches, and the choice is kept for every page.

     FR.theme.night()        is the page dark now?
     FR.theme.button(lang)   HTML of the button, 'en' or 'hu'
   The colours are in workbook.css, section 1 (data-theme on <html>).
   This file is loaded in <head>, so a page never flashes in the other colours.
   ========================================================================== */
FR.theme = (function () {
'use strict';
const root = document.documentElement, device = matchMedia('(prefers-color-scheme: dark)');
const TEXT = { en: { day: 'Day', night: 'Night', to: 'Switch to' }, hu: { day: 'Nappali', night: 'Éjszakai', to: 'Váltás erre:' } };
const ICON = {
  day: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  night: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/>'
};
const choice = () => { const c = FR.store.get('theme'); return c === 'dark' || c === 'light' ? c : ''; };
const night = () => (choice() || (device.matches ? 'dark' : 'light')) === 'dark';
function apply() { if (choice()) root.dataset.theme = choice(); else delete root.dataset.theme; }

/** The button names what a press switches to. */
function inside(lang) {
  const to = night() ? 'day' : 'night', w = TEXT[lang] || TEXT.en;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${ICON[to]}</svg><span class="sr">${w.to} </span><span>${w[to]}</span>`;
}
const button = lang => `<button type="button" class="alt themeBtn" data-theme-switch lang="${lang}">${inside(lang)}</button>`;
/** Draws the button again, after a switch or in the other language. */
function draw(lang) {
  document.querySelectorAll('[data-theme-switch]').forEach(b => { if (lang) b.lang = lang; b.innerHTML = inside(b.lang); });
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-theme-switch]')) return;
  FR.store.set('theme', night() ? 'light' : 'dark'); apply(); draw();
});
// The device switches by itself in the evening; another tab of the site may switch too
if (device.addEventListener) device.addEventListener('change', () => draw());
addEventListener('storage', e => { if (e.key === 'frA:theme') { apply(); draw(); } });
addEventListener('pageshow', e => { if (e.persisted) { apply(); draw(); } });
apply();
return { night, button, draw };
})();
