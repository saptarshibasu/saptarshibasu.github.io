/* the example table used on every page */
const columns = ['order_id', 'city', 'amount'];
const orders = [
  [1, 'Berlin', 30], [2, 'Paris', 10], [3, 'Berlin', 50], [4, 'Rome', 25],
  [5, 'Paris', 40], [6, 'Rome', 15], [7, 'Berlin', 20], [8, 'Paris', 35]
];
const query = `SELECT city, sum(amount) AS total
FROM orders
WHERE amount > 20
GROUP BY city
ORDER BY total DESC;`;

// One order as a cell. mark is a class of the cell, such as ' on'.
function orderCell(box, [id, city, amount], mark) {
  el('div', {className: 'cell' + mark, innerHTML: `<b>${city}</b> ${amount}<small>order ${id}</small>`}, box);
}

// Draws columns side by side, each as a stack of values. Options: hi(row, col) and dim(row, col).
function grid(box, names, rows, {hi = () => false, dim = () => false} = {}) {
  box.innerHTML = '';
  const t = el('table', {className: 'compact'}, box);
  const head = el('tr', {}, t);
  names.forEach(n => el('th', {textContent: n}, head));
  rows.forEach((r, i) => {
    const tr = el('tr', {}, t);
    r.forEach((v, j) => {
      const td = el('td', {textContent: v}, tr);
      if (hi(i, j)) td.style.background = 'var(--hi)';
      if (dim(i, j)) td.style.opacity = .4;
    });
  });
}
