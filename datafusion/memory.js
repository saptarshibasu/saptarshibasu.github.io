/* memory pool simulator */
const size = 100, ask = 20;
const users = [['Sort', true], ['Group by', true], ['Hash join', false]];
let fair = false, held, spilled, failed;
function draw(text) {
  $('bars').innerHTML = '';
  users.forEach(([name, can], i) => {
    const lane = el('div', {className: 'lane'}, $('bars'));
    el('b', {textContent: name}, lane);
    const row = el('div', {className: 'row'}, lane);
    for (let n = 0; n < held[i]; n += ask) el('span', {className: 'box hi', textContent: `${ask} MB`}, row);
    if (!held[i]) el('span', {className: 'mute', textContent: 'nothing in memory'}, row);
    if (spilled[i]) el('span', {className: 'mute', textContent: `${spilled[i]} MB on disk`}, row);
  });
  const used = held.reduce((a, b) => a + b);
  $('poolText').textContent = `${text} Used: ${used} of ${size} MB.`;
  [...$('asks').children].forEach((b, i) => { b.disabled = failed && i < users.length; });
}
const room = i => {
  const used = held.reduce((a, b) => a + b), fixed = held[2];
  return fair && users[i][1] ? (size - fixed) / 2 - held[i] : size - used;
};
function grow(i) {
  const [name, can] = users[i];
  if (room(i) >= ask) { held[i] += ask; return draw(`Granted to ${name}.`); }
  const why = fair && can ? 'this is more than its equal share' : 'the pool is full';
  if (!can) { failed = true; return draw(`Refused: ${why}. ${name} cannot spill, so the query fails. Choose Reset to try again.`); }
  if (!held[i]) { failed = true; return draw(`Refused: ${why}. ${name} has no data to spill, so the query fails. Choose Reset to try again.`); }
  spilled[i] += held[i];
  held[i] = 0;
  // after the spill it asks again, and even that can be too much
  if (room(i) < ask) { failed = true; return draw(`Refused: ${why}. ${name} wrote its data to disk and asked again. Its share is now less than ${ask} MB, so the query fails. Choose Reset to try again.`); }
  held[i] = ask;
  draw(`Refused: ${why}. ${name} wrote its data to disk, freed the memory and asked again.`);
}
function reset() { held = [0, 0, 0]; spilled = [0, 0, 0]; failed = false; draw(fair ? 'Fair pool.' : 'Greedy pool.'); }
users.forEach(([name], i) => { el('button', {textContent: `${name} +${ask} MB`}, $('asks')).onclick = () => grow(i); });
el('button', {textContent: 'Reset'}, $('asks')).onclick = reset;
choices($('pools'), ['Greedy', 'Fair'], i => { fair = i === 1; reset(); });
