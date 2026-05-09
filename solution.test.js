const { processOrders } = require('./solution');

// Order doesn't matter for the returned IDs — sort both sides before comparing.
const s = (arr) => [...arr].sort((a, b) => a - b);

describe('processOrders', () => {

  // ─── inventory edge cases ───────────────────────────────────────────────────

  test('01 inventory = 0 — nobody receives anything', () => {
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 1, bid: 30, timestamp: 2 },
    ];
    expect(s(processOrders(orders, 0))).toEqual([1, 2]);
  });

  test('02 inventory exactly equals total demand — everyone satisfied', () => {
    // C1 needs 3, C2 needs 2; inventory = 5. No leftovers, no shortfalls.
    const orders = [
      { customerId: 1, desiredQty: 3, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 30, timestamp: 1 },
    ];
    expect(processOrders(orders, 5)).toEqual([]);
  });

  test('03 inventory = 1 — single item goes to highest bidder, all others get nothing', () => {
    const orders = [
      { customerId: 1, desiredQty: 3, bid: 100, timestamp: 1 },
      { customerId: 2, desiredQty: 3, bid:  50, timestamp: 1 },
    ];
    // C1 gets 1 item (not zero, so not in result); C2 gets nothing.
    expect(processOrders(orders, 1)).toEqual([2]);
  });

  // ─── single customer ────────────────────────────────────────────────────────

  test('04 single customer — enough inventory', () => {
    const orders = [{ customerId: 1, desiredQty: 3, bid: 50, timestamp: 1 }];
    expect(processOrders(orders, 10)).toEqual([]);
  });

  test('05 single customer — inventory = 0', () => {
    const orders = [{ customerId: 1, desiredQty: 3, bid: 50, timestamp: 1 }];
    expect(processOrders(orders, 0)).toEqual([1]);
  });

  test('06 single customer — partially served counts as served (got > 0 items)', () => {
    // Gets 2 of the 5 they wanted; still received something so not in result.
    const orders = [{ customerId: 1, desiredQty: 5, bid: 50, timestamp: 1 }];
    expect(processOrders(orders, 2)).toEqual([]);
  });

  // ─── no ties — sequential bid groups ────────────────────────────────────────

  test('07 all bid groups fully served — returns empty array', () => {
    // bid order: C2(20) → C3(15) → C1(10), total demand 7, inventory 10
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 10, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 20, timestamp: 2 },
      { customerId: 3, desiredQty: 3, bid: 15, timestamp: 3 },
    ];
    expect(processOrders(orders, 10)).toEqual([]);
  });

  test('08 higher bid groups drain inventory before lower bids are served', () => {
    // C1(bid=30) gets 1, C2(bid=20) gets 1, inventory gone. C3(bid=10) gets nothing.
    const orders = [
      { customerId: 1, desiredQty: 1, bid: 30, timestamp: 1 },
      { customerId: 2, desiredQty: 1, bid: 20, timestamp: 2 },
      { customerId: 3, desiredQty: 3, bid: 10, timestamp: 3 },
    ];
    expect(processOrders(orders, 2)).toEqual([3]);
  });

  test('09 top bidder takes all inventory — multiple lower-bid customers get nothing', () => {
    // C1 wants exactly 5 and inventory is 5; C2, C3, C4 are never reached.
    const orders = [
      { customerId: 1, desiredQty: 5, bid: 100, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid:  50, timestamp: 1 },
      { customerId: 3, desiredQty: 2, bid:  30, timestamp: 1 },
      { customerId: 4, desiredQty: 2, bid:  10, timestamp: 1 },
    ];
    expect(s(processOrders(orders, 5))).toEqual([2, 3, 4]);
  });

  test('10 inventory exhausted exactly at a bid group boundary', () => {
    // C1 consumes all 3 units; C2's group is never reached.
    const orders = [
      { customerId: 1, desiredQty: 3, bid: 100, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid:  50, timestamp: 1 },
    ];
    expect(processOrders(orders, 3)).toEqual([2]);
  });

  // ─── round-robin within a tie group ─────────────────────────────────────────

  test('11 round-robin applies only within a tie group — lower bid group gets nothing', () => {
    // C1 and C2 share bid=50; round-robin uses both inventory slots. C3(bid=30) never reached.
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 2, bid: 30, timestamp: 3 },
    ];
    expect(processOrders(orders, 2)).toEqual([3]);
  });

  test('12 all same bid — round-robin runs out before reaching last customer', () => {
    // One big tie group. inventory=2: C1+1, C2+1, done. C3 receives nothing.
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 2, bid: 50, timestamp: 3 },
    ];
    expect(processOrders(orders, 2)).toEqual([3]);
  });

  test('13 all same bid, inventory = 0 — everyone gets nothing', () => {
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 50, timestamp: 2 },
    ];
    expect(s(processOrders(orders, 0))).toEqual([1, 2]);
  });

  test('14 all same bid, inventory exactly satisfies all — returns empty array', () => {
    // 3 customers × 2 desired = 6 total; 3 round-robin passes of 3 uses all 6.
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 2, bid: 50, timestamp: 3 },
    ];
    expect(processOrders(orders, 6)).toEqual([]);
  });

  test('15 timestamp ordering beats customer ID ordering within a tie', () => {
    // C3 (customerId=3) has earlier timestamp than C1 (customerId=1).
    // Correct sort: C3 first → C3 gets the single item, C1 gets nothing.
    // A bug that sorts by ID instead would give C1 the item and exclude C3.
    const orders = [
      { customerId: 3, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 3 },
    ];
    expect(processOrders(orders, 1)).toEqual([1]);
  });

  test('16 varying desired quantities in tie group — some satisfied mid round-robin', () => {
    // C1 wants 1 (satisfied after pass 1), C3 wants 1 (satisfied after pass 1),
    // C2 wants 3. Pass 2 gives C2 its second item, then inventory gone.
    // C2 got 2 (not zero). C4(bid=20) never reached.
    const orders = [
      { customerId: 1, desiredQty: 1, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 3, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 1, bid: 50, timestamp: 3 },
      { customerId: 4, desiredQty: 2, bid: 20, timestamp: 1 },
    ];
    // pass 1: C1+1(sat,inv=3), C2+1(inv=2), C3+1(sat,inv=1)
    // pass 2: C2+1(inv=0)  → C2 got 2, C4 got 0
    expect(processOrders(orders, 4)).toEqual([4]);
  });

  // ─── multi-level and complex scenarios ──────────────────────────────────────

  test('17 two tie groups — upper group satisfied, entire lower group gets nothing', () => {
    // bid=100 tie: C1+1,C2+1,C1+1(sat),C2+1(sat) → uses all 4. bid=50 group: nothing.
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 100, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 100, timestamp: 2 },
      { customerId: 3, desiredQty: 2, bid:  50, timestamp: 1 },
      { customerId: 4, desiredQty: 2, bid:  50, timestamp: 2 },
    ];
    expect(s(processOrders(orders, 4))).toEqual([3, 4]);
  });

  test('18 multiple complete passes in tie group — all satisfied', () => {
    // 3 customers × 3 desired = 9. 3 passes consume exactly 9 units.
    const orders = [
      { customerId: 1, desiredQty: 3, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 3, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 3, bid: 50, timestamp: 3 },
    ];
    expect(processOrders(orders, 9)).toEqual([]);
  });

  test('19 three bid tiers — top satisfied, middle partially served, bottom gets nothing', () => {
    // bid=100: C1+1,C2+1,C1+1(sat),C2+1(sat) → inv=2 remaining
    // bid=50: C3+1(inv=1),C4+1(inv=0)  → C3 and C4 got 1 each (not zero)
    // bid=10: C5 never reached → gets nothing
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 100, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 100, timestamp: 2 },
      { customerId: 3, desiredQty: 5, bid:  50, timestamp: 1 },
      { customerId: 4, desiredQty: 5, bid:  50, timestamp: 2 },
      { customerId: 5, desiredQty: 3, bid:  10, timestamp: 1 },
    ];
    expect(processOrders(orders, 6)).toEqual([5]);
  });

  test('20 large tie group with inventory = 1 — only earliest timestamp is served', () => {
    // One item, four customers in the same bid group. C1 (t=1) gets it; C2, C3, C4 get nothing.
    const orders = [
      { customerId: 1, desiredQty: 2, bid: 50, timestamp: 1 },
      { customerId: 2, desiredQty: 2, bid: 50, timestamp: 2 },
      { customerId: 3, desiredQty: 2, bid: 50, timestamp: 3 },
      { customerId: 4, desiredQty: 2, bid: 50, timestamp: 4 },
    ];
    expect(s(processOrders(orders, 1))).toEqual([2, 3, 4]);
  });

});
