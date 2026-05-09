# Inventory Distribution

## Problem

Fulfillment center is processing a batch of customer orders for a limited-stock item. Because demand exceeds supply, orders must be prioritized and fulfilled fairly according to the following rules.

## Input

```
<number of orders n>
<customerId> <desiredQty> <bid> <timestamp>   ← repeated n times
<total inventory>
```

- **customerId** — unique integer identifying the customer
- **desiredQty** — number of units the customer wants
- **bid** — amount the customer is willing to pay per unit
- **timestamp** — time the order was placed (lower = earlier)
- **total inventory** — total units available to distribute

## Distribution Rules

1. **Priority order** — customers are ranked by bid (highest first). Ties are broken by timestamp (earliest first). Customer ID is never used as a tiebreaker.
2. **Full allocation by bid** — a higher-bid customer receives their entire desired quantity before any lower-bid customer receives anything.
3. **Round-robin within a tie group** — when multiple customers share the same bid, they receive one unit at a time in timestamp order, cycling until each has their full desired quantity or inventory runs out.

## Output

Print the customer IDs (space-separated) of customers who received **zero** units.
Print nothing (empty line) if every customer received at least one unit.

## Example

**Input**
```
3
1 3 100 1
2 2 50 1
3 2 50 2
4
```

**Walkthrough**
- Bid groups in order: C1 (bid=100) → tie group C2, C3 (bid=50)
- C1 takes all 3 desired units → inventory = 1
- Tie group round-robin: C2 +1 (t=1) → inventory = 0, distribution stops
- C1 received 3 (satisfied), C2 received 1, C3 received 0

**Output**
```
3
```

## Running

```bash
node main.js < input.txt   # run against an input file
npm test                   # run test suite
npm run test:watch         # watch mode while implementing
```
