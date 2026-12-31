/* Loaded in <head>, before the page is drawn: the color theme. The colors are in style.css.
   Each visit and each reload has the next theme. It stays while the reader goes from page to page.
   If the reader chose a theme, it always stays. */
const saved = name => { try { return localStorage.getItem(name); } catch { return null; } };
const save = (name, value) => { try { localStorage.setItem(name, value); } catch {} };
const THEMES = {harbor: 'Harbor', meadow: 'Meadow', clay: 'Clay', dusk: 'Dusk (dark)'};
const chosenTheme = () => Object.hasOwn(THEMES, saved('theme')) ? saved('theme') : '';
{
  const names = Object.keys(THEMES), last = saved('theme-last');
  let visit = null;
  try { visit = sessionStorage.getItem('visit'); sessionStorage.setItem('visit', 'yes'); } catch {}
  const stays = visit && names.includes(last) && performance.getEntriesByType('navigation')[0]?.type !== 'reload';
  const next = names.includes(last) ? names[(names.indexOf(last) + 1) % names.length] : names[Math.floor(Math.random() * names.length)];
  const theme = chosenTheme() || (stays ? last : next);
  document.documentElement.dataset.theme = theme;
  save('theme-last', theme);
  // the text font, early: otherwise the text can move when the font arrives
  if (location.protocol.startsWith('http')) document.head.append(Object.assign(document.createElement('link'),
    {rel: 'preload', as: 'font', type: 'font/woff2', crossOrigin: '', href: new URL('fonts/ibm-plex-sans.woff2', document.currentScript.src)}));
}
