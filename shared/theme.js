/* ==========================================================================
   Day and night: FR.theme. The colours are in workbook.css, section 1.
   The same switch as in the German workbook: a sun and a moon side by side.

   Without a choice the page follows the device. The switch in the header
   overrules it, on every page and until it is changed. Choosing what the device
   shows anyway forgets the choice: then the page follows the device again.

   This file and core.js stand in the <head>, so a page opened at night is
   never yellow for a moment.

     FR.theme.now()           'light' or 'dark'
     FR.theme.set(theme)      choose one
     FR.theme.html(language)  the switch, to put into a page
   ========================================================================== */
FR.theme = (function () {
'use strict';
const root = document.documentElement, night = matchMedia('(prefers-color-scheme: dark)');
const NAMES = { en: ['Day', 'Night', 'Day or night'], hu: ['Nappal', 'Éjszaka', 'Nappal vagy éjszaka'] };
const ICONS = {
  light: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  dark: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'
};
const device = () => night.matches ? 'dark' : 'light';
const now = () => root.dataset.theme || device();

/** Puts the saved choice on the page and presses the right button. */
function apply() {
  const saved = FR.store.get('theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved; else delete root.dataset.theme;
  FR.$$('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setTheme === now()));
}
function set(theme) { FR.store.set('theme', theme === device() ? null : theme); apply(); }
function html(language) {
  const [day, dark, both] = NAMES[language] || NAMES.en;
  const button = (theme, name) => `<button type="button" data-set-theme="${theme}" aria-label="${name}" title="${name}" aria-pressed="${now() === theme}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[theme]}</svg></button>`;
  return `<div class="langs themes" role="group" aria-label="${both}">${button('light', day)}${button('dark', dark)}</div>`;
}

apply();
document.addEventListener('click', e => { const b = e.target.closest('[data-set-theme]'); if (b) set(b.dataset.setTheme); });
if (night.addEventListener) night.addEventListener('change', apply); else night.addListener(apply);   // older iPads
addEventListener('storage', apply);     // chosen in another tab
addEventListener('pageshow', e => { if (e.persisted) apply(); });   // chosen on the page we come back from
return { now, set, html, button: html, draw() {} };   // button, draw: for scripts of version 6.0 that a browser still keeps
})();
