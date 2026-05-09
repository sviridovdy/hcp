const readline = require('readline');
const { processOrders } = require('./solution');

const rl = readline.createInterface({ input: process.stdin, terminal: false });
const lines = [];

rl.on('line', (line) => lines.push(line.trim()));

rl.on('close', () => {
  let idx = 0;
  const n = parseInt(lines[idx++], 10);

  const orders = [];
  for (let i = 0; i < n; i++) {
    const [customerId, desiredQty, bid, timestamp] = lines[idx++].split(/\s+/).map(Number);
    orders.push({ customerId, desiredQty, bid, timestamp });
  }

  const inventory = parseInt(lines[idx++], 10);

  const result = processOrders(orders, inventory);
  console.log(result.join(' '));
});
