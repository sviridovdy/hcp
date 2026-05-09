/**
 * @param {{ customerId: number, desiredQty: number, bid: number, timestamp: number }[]} orders
 * @param {number} inventory
 * @returns {number[]} customer IDs that received 0 items
 */
function processOrders(orders, inventory) {
  orders.sort((a, b) => b.bid - a.bid || a.timestamp - b.timestamp);

  const satisfiedIds = new Set();
  let i = 0;
  while (inventory > 0 && i < orders.length) {
    let j = 0;
    // find how many orders have same bid and form a tie
    while (i + j < orders.length && orders[i].bid === orders[i + j].bid) {
      j++;
    }

    const tie = orders.slice(i, i + j);
    const demand = tie.reduce((p, c) => p + c.desiredQty, 0);
    if (demand <= inventory) {
      inventory -= demand;
      i += j;
      tie.forEach((o) => satisfiedIds.add(o.customerId));
      continue;
    }

    tie.slice(0, inventory).forEach((o) => satisfiedIds.add(o.customerId));
    break;
  }

  const allIds = new Set(orders.map(({ customerId }) => customerId));
  satisfiedIds.forEach((v) => allIds.delete(v));
  return [...allIds.values()];
}

module.exports = { processOrders };
