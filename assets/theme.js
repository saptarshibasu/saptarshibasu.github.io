/* Loaded in <head>, before the page is drawn: the theme and the reading mode that the reader chose.
   Without a choice, the theme follows the system and the mode is "Guided". */
const saved = name => { try { return localStorage.getItem(name); } catch { return null; } };
const save = (name, value) => { try { localStorage.setItem(name, value); } catch {} };
{
  const root = document.documentElement, theme = saved('theme');
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  if (saved('depth') === 'full') root.dataset.depth = 'full';
}
