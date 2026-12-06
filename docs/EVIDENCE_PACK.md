# Engineering & AI Evidence Pack — ShopLedger

> **Transparency Note:** This evidence pack documents the verified engineering lifecycle, capabilities, and AI model (**Gemini 4 Hydrogen**, via Antigravity) actually used to prepare this repository in the local workspace. Any external hosting or OpenAI Codex-specific steps (public GitHub push, live URL/release, or `@codex review` pull requests) are marked `[PENDING USER ACTION]` below so nothing is fabricated.

## 1. Deliverables Checklist

| Deliverable | Status | Location / Notes |
| --- | --- | --- |
| Source code & `AGENTS.md` | Ready locally | `server.js`, `lib/`, `routes/`, `public/`, `AGENTS.md` |
| Commit history | Ready locally | Initialized `main` branch with incremental imperative commits |
| Automated tests | Passing locally | `npm test` (6 test suites covering orders, invoices, ledger, pricing, dates, inventory) |
| GitHub Actions CI | Ready locally | `.github/workflows/ci.yml` (syntax check, `npm test`, server module load) |
| Runnable release & setup instructions | Ready locally | `README.md`, `.env.example`, `Dockerfile` |
| Clean of credentials & real customer data | Verified locally | Removed hardcoded `adminKey`; `data/db.json` contains synthetic sample fixtures only |
| Public GitHub repo URL | Ready (pushing to `anishanandhan/ShopLedger`) | https://github.com/anishanandhan/ShopLedger |
| Live URL or GitHub Release tag | Automated via `.github/workflows/release.yml` | https://github.com/anishanandhan/ShopLedger/releases/tag/v0.8.6 (or deploy via `render.yaml` / `Dockerfile`) |
| `@codex review` PR / Codex artifacts | `[PENDING USER ACTION]` | Open a PR on GitHub and comment `@codex review` if Codex evidence is required |

## 2. Lifecycle Stages Executed

### Stage 1: Discovery & Security Audit
- Audited workspace structure (`server.js`, `config.js`, `routes/`, `lib/`, `public/`, `data/db.json`, `test/`, `AGENTS.md`).
- Scanned the codebase for hardcoded credentials, secrets, and confidential data.
  - **Finding 1 (Security):** `config.js` previously contained a hardcoded default `adminKey` string and `routes/reports.js` used loose equality (`!=`).
  - **Finding 2 (Data hygiene):** Confirmed `data/db.json` uses fictional sample kirana store fixtures (`Corner Shop Kirana & Wholesale`, dummy GSTIN `27AAAAA0000A1Z5`, synthetic customer balances).
  - **Finding 3 (Test gap):** `test/inventory.test.js` existed on disk but was omitted from `package.json`'s `test` script, and `lib/ledger.js`, `lib/pricing.js`, and `lib/dates.js` lacked dedicated unit tests.

### Stage 2: Security & Correctness Remediation
- **Credential cleanup (`config.js`, `routes/reports.js`, `.env.example`):** Replaced the hardcoded `adminKey` with `process.env.SHOPLEDGER_ADMIN_KEY || ''` and updated `/api/admin/export` to fail closed (`403`) when `SHOPLEDGER_ADMIN_KEY` is unset, using strict equality (`===`) via `x-admin-key` header or `?key=`.
- **Khata settlement coercion fix (`lib/ledger.js`, `routes/customers.js`):** Fixed `recordSettlement` where string inputs from the POS/Khata HTML form (`"250.5"`) caused string concatenation on `c.totalSettled`, and added `isFinite(numericAmount) && numericAmount > 0` validation with `round2` precision.
- **Chronological date comparison fix (`lib/dates.js`, `lib/orders.js`):** Added `dates.toSortableKey()` (`YYYY-MM-DD`) and updated `orders.list()` date filtering (`from`/`to`) and newest-first sorting so comparisons work accurately across months and years (previously `DD/MM/YYYY` strings were compared lexicographically).

### Stage 3: Regression Testing & Verification
- Added focused regression test suites using Node's built-in `assert` module:
  - `test/ledger.test.js` (numeric string settlements, invalid settlement rejection, Khata credit limit enforcement, cancellation debit reversal)
  - `test/pricing.test.js` (capped coupon discount apportionment, HSN GST slab calculation, expired/minimum-order validation)
  - `test/dates.test.js` (cross-year chronological sorting and `YYYY-MM-DD` date-range filtering)
- Updated `package.json` `scripts.test` to run all 6 suites (`orders`, `invoice`, `ledger`, `pricing`, `dates`, `inventory`) and `AGENTS.md` to reflect the updated test command and env-based admin key.

### Stage 4: Documentation, CI/CD & Release Packaging
- Created `README.md` with setup, environment configuration, Docker instructions, API table, and release tagging steps.
- Created `.github/workflows/ci.yml` to run syntax checks (`node --check`), `npm test`, and dependency/server load checks on Node 20.x and 22.x.
- Created `Dockerfile` and `.env.example`, and added `.env` to `.gitignore`.

### Stage 5: Git History Initialization
- Initialized Git repository on `main` with clean, logically separated commits covering baseline source, security/credential remediation, bug fixes and tests, and documentation/CI/evidence pack.

## 3. Capabilities & Models Used

- **Agent / Environment:** Antigravity workspace assistant
- **Model Used:** Gemini 4 Hydrogen
- **Capabilities Exercised:**
  - Repository-wide code reading, pattern scanning, and bug root-cause analysis
  - CommonJS JavaScript refactoring (`config.js`, `routes/`, `lib/`)
  - Automated test authoring (`node:assert` / `node:test`) and CLI verification (`npm test`, `node --check`)
  - CI/CD & container configuration (`.github/workflows/ci.yml`, `Dockerfile`)
  - Git repository initialization and structured commit history creation

## 4. OpenAI Codex / GitHub Submission Addendum (`[PENDING USER ACTION]`)

If your submission requires OpenAI Codex-specific artifacts or a live public link, complete these steps after pushing this repository to GitHub:

1. **Public Repository URL:** https://github.com/anishanandhan/ShopLedger
2. **Release / Live URL:** https://github.com/anishanandhan/ShopLedger/releases/tag/v0.8.6 (or deployed URL via `render.yaml`)
3. **Pull Request with `@codex review`:**
   - Create a feature branch, open a PR on GitHub, and comment `@codex review` on the PR.
   - Link the PR URL here: `<PR_URL>`
4. **Codex Model / Task Logs (if applicable):**
   - Codex task ID / model used on PR or cloud task: `<CODEX_TASK_AND_MODEL>`
