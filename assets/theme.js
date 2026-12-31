/* Loaded in <head>, before the page is drawn: the theme that the reader chose.
   Without a choice, the theme follows the system. */
const saved = name => { try { return localStorage.getItem(name); } catch { return null; } };
const save = (name, value) => { try { localStorage.setItem(name, value); } catch {} };
{
  const root = document.documentElement, theme = saved('theme');
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
}
