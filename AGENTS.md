# ShopLedger

## Stack
- Node.js with Express 4 and body-parser; `server.js` serves `public/` and mounts the API routers.
- Browser UI is HTML, CSS, and JavaScript in `public/`.
- Application data is stored in `data/db.json` through `lib/store.js`.

## Module map
- `routes/customers.js` — reads customer/settlement data and records Khata settlements.
- `routes/orders.js` — lists, places, and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, lists, and calculates coupon discounts.
- `lib/dates.js` — formats today's date, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` — finds products, checks/reserves/releases stock, and summarizes inventory.
- `lib/invoice.js` — computes invoice figures and renders printable invoice HTML.
- `lib/ledger.js` — reads customer balances and updates Khata charges, reversals, and settlements.
- `lib/orders.js` — adds, finds, cancels, and filters orders.
- `lib/pricing.js` — computes order subtotal, discount, GST totals, and line breakdowns.
- `lib/reports.js` — computes dashboard summaries and compares saved totals with invoice figures.
- `lib/store.js` — reads and writes the JSON database and appends audit entries.
- `lib/tax.js` — resolves item GST rates and splits GST into CGST and SGST.

## Commands
- Start the app: `node server.js` (or `npm start`, as defined in `package.json`).
- Run tests: `node --test` (Node's built-in test runner; no test script is configured in `package.json`).

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
