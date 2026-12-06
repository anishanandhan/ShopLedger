# ShopLedger

Wholesale & retail billing, HSN-based GST invoicing, inventory reservation, and customer **Khata** (credit) ledger for small shops.

> **Sample Data Notice:** `data/db.json` contains synthetic, fictional demo data only (fictional shop address, dummy GSTIN `27AAAAA0000A1Z5`, and synthetic sample customers/orders). No real customer data or credentials are stored in this repository.

## Features

- **POS Billing & Cart Preview** (`/api/pricing/preview`, `/api/orders`): HSN-slab GST calculation (`5%`, `12%`, `18%`) split into CGST + SGST, proportional cart-level coupon apportionment (`SAVE10`, `FLAT50`, `WELCOME`, `WHOLESALE15`), and automatic sellable stock checks.
- **Inventory Reservation & Cancellation** (`lib/inventory.js`, `lib/orders.js`): Reserves stock on order placement and restores stock (and reverses Khata debits) exactly once on cancellation.
- **Customer Khata Credit Ledger** (`lib/ledger.js`): Enforces per-customer credit limits, records UPI/cash/NEFT settlements with input validation, and tracks real-time receivable balances.
- **Printable Tax Invoices & GST Reconciliation** (`/orders/:id/invoice`, `/api/reports/gst-reconciliation`): Generates print-ready HTML GST invoices and reconciles stored order totals against invoice computations.

## Architecture

See [docs/architecture.svg](docs/architecture.svg) and [AGENTS.md](AGENTS.md) for module boundaries and conventions.

## Prerequisites

- **Node.js** 18+ (tested on Node 20 / 22 / 26)
- **npm**

## Setup & Running Locally

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/anishanandhan/ShopLedger.git
   cd ShopLedger
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables (optional; copy `.env.example` if enabling admin export):

   ```bash
   cp .env.example .env
   export PORT=3000
   # Optional: set a secret key to enable GET /api/admin/export
   # export SHOPLEDGER_ADMIN_KEY=your-local-secret
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open the app in your browser:

   - POS & Ledger Dashboard: `http://localhost:3000`
   - Printable Tax Invoice example: `http://localhost:3000/orders/1001/invoice`

## Running with Docker

```bash
docker build -t shopledger .
docker run --rm -p 3000:3000 -e SHOPLEDGER_ADMIN_KEY=change-me shopledger
```

## Running Tests

The unit and regression test suite uses Node's built-in `assert` and `node:test` modules:

```bash
npm test
```

Test coverage includes:
- `test/orders.test.js` — order cancellation stock restoration and legacy `productId` release
- `test/invoice.test.js` — invoice/checkout reconciliation across all seeded orders and capped coupons
- `test/ledger.test.js` — Khata credit limit enforcement, cancellation debit reversal, and numeric settlement validation
- `test/pricing.test.js` — capped coupon discount apportionment and GST slab calculations
- `test/dates.test.js` — cross-year chronological sorting and date-range filtering
- `test/inventory.test.js` — sellable stock checks and idempotent cancellation restoration

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List catalog items with sellable stock and GST slab |
| `GET` | `/api/coupons` | List active promotional coupons |
| `POST` | `/api/pricing/preview` | Preview subtotal, coupon discount, and CGST/SGST |
| `GET` | `/api/orders` | Filter orders by `status`, `search`, `from`, `to` |
| `POST` | `/api/orders` | Create an order and reserve inventory |
| `POST` | `/api/orders/:id/cancel` | Cancel an order, restore stock, reverse Khata debit |
| `GET` | `/orders/:id/invoice` | Render printable HTML tax invoice |
| `GET` | `/api/customers` | List Khata customers and recent settlements |
| `POST` | `/api/customers/:id/settle` | Record a Khata settlement payment |
| `GET` | `/api/reports/dashboard` | KPI summary and recent audit log |
| `GET` | `/api/reports/gst-reconciliation` | Ledger vs. invoice GST reconciliation report |
| `GET` | `/api/admin/export` | Export JSON store (requires `SHOPLEDGER_ADMIN_KEY` via `x-admin-key` header or `?key=`) |

## Publishing & Creating a Release

```bash
# 1. Push to your public GitHub repository
git remote add origin https://github.com/anishanandhan/ShopLedger.git
git push -u origin main

# 2. Tag and create a runnable GitHub release
git tag v0.8.7
git push origin v0.8.7
```

## Deploying a Live URL (Render Blueprint)

This repository includes [render.yaml](render.yaml) and a `GET /health` check endpoint. In Render, choose **New → Blueprint** and connect `https://github.com/anishanandhan/ShopLedger` to deploy a live public URL with zero manual configuration.
