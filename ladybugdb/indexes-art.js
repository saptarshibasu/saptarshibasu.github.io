/* radix tree */
let words;
function drawArt() {
  const root = {kids: new Map()};
  words.forEach(w => {
    let n = root;
    for (const c of w) {
      if (!n.kids.has(c)) n.kids.set(c, {kids: new Map()});
      n = n.kids.get(c);
    }
    n.end = true;
  });
  const lines = [];
  const kind = n => n <= 4 ? 'Node4' : n <= 16 ? 'Node16' : n <= 48 ? 'Node48' : 'Node256';
  const walk = (n, depth, label) => {
    lines.push('  '.repeat(depth) + label + (n.end ? ' $' : '') + (n.kids.size ? `   [${kind(n.kids.size)}: ${n.kids.size}]` : ''));
    [...n.kids.keys()].sort().forEach(c => walk(n.kids.get(c), depth + 1, c));
  };
  walk(root, 0, 'root');
  $('art').textContent = lines.join('\n');
}
function resetArt() { words = ['car', 'cat', 'cow', 'dog']; drawArt(); }
$('artAdd').onclick = () => {
  const w = $('artKey').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (w && !words.includes(w)) words.push(w);
  $('artKey').value = '';
  drawArt();
};
$('artKey').onkeydown = e => { if (e.key === 'Enter') $('artAdd').click(); };
$('artReset').onclick = resetArt;
resetArt();
