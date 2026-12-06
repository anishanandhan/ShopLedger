# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node/Express application. `server.js` configures Express and mounts API routers. Keep endpoint handlers in `routes/` (`orders.js`, `customers.js`, `products.js`, `reports.js`) and business logic in `lib/`. Shared configuration lives in `config.js`; the JSON-backed application data lives in `data/db.json`. Browser assets are in `public/`, and focused Node assertion tests are in `test/`. Architecture documentation belongs in `docs/`.

## Build, Test, and Development Commands

- `npm start` starts the local Express server (default port is configured in `config.js`, or set `PORT`).
- `npm test` runs `test/orders.test.js`, `test/invoice.test.js`, `test/ledger.test.js`, `test/pricing.test.js`, `test/dates.test.js`, and `test/inventory.test.js` using Node's built-in `assert` and `node:test` modules.

There is no build step, linter, formatter, or test framework dependency configured. Do not add one for a small change unless the task explicitly requires it.

## Coding Style & Naming Conventions

Use the existing CommonJS style: `var` declarations and `require(...)` imports. Indent with two spaces, use single quotes, and terminate statements with semicolons. Keep module APIs as `exports.functionName = function (...) { ... };`; use lower camel case for variables and functions. Route files should stay thin: validate the request, delegate to `lib/`, persist through `store.write`, and return JSON.

## Testing Guidelines

Add a focused regression test in `test/<area>.test.js` for every behavior change. Tests should construct a small in-memory database where possible, use `assert`, and avoid changing `data/db.json`. Add the new test to the `test` script when needed. Cover both the intended result and an edge case, such as a capped coupon, invalid settlement, or repeated cancellation.

## Data, Security, and Configuration

`data/db.json` is the live persistence mechanism; do not edit it incidentally while testing. Validate and normalize request inputs before calculations or writes. Treat `config.js` values—especially `SHOPLEDGER_ADMIN_KEY` (`config.adminKey`)—as sensitive deployment configuration; never hardcode secrets or expose them in client code.

## Commit & Pull Request Guidelines

Use concise imperative commit subjects, for example `Fix cancelled-order stock restoration`. Pull requests should describe the user-visible effect, list tests run, link the relevant ticket, and include UI screenshots only when the browser output changed.
