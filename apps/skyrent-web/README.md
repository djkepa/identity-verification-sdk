# @skyrent/web — Demo App

A drone rental demo application built with React, Vite, and Zustand. Integrates the `@skyrent/identity-sdk` to demonstrate a full identity verification flow.

---

## Prerequisites

- Node 18+
- pnpm

---

## Quick Start

From the **monorepo root**:

```bash
pnpm install       # install all workspace dependencies
pnpm dev           # start SDK watch build + Vite dev server in parallel
```

Or from this directory only:

```bash
pnpm dev           # Vite dev server at http://localhost:5173
pnpm build         # production build → dist/
pnpm test          # run tests (Vitest)
pnpm typecheck     # TypeScript check without emitting
```

> The SDK must be built before the app starts. Running `pnpm dev` from the root handles this automatically via `pnpm --parallel -r run dev`.

---

## App Flow

| Route | Page | Description |
|---|---|---|
| `/` | **Browse** | Filter drones by category (Filming / Cargo), select rental duration, add to cart |
| `/cart` | **Cart** | Review items, adjust rental duration, see total |
| `/verification` | **Verification** | Selfie → phone → address → score-based result |
| `/checkout` | **Checkout** | Verified identity + rental summary, complete rental |
| `/confirmation` | **Confirmation** | Rental confirmed |

> Accessing `/verification` with an empty cart redirects to `/cart`.
> Accessing `/checkout` without a passed verification redirects to `/verification`.

---

## Key Dependencies

| Package | Purpose |
|---|---|
| `react` + `react-dom` | UI framework |
| `react-router-dom` | Client-side routing |
| `zustand` | Cart state (localStorage) |
| `@skyrent/identity-sdk` | Selfie, phone, address, scoring |
| `lucide-react` | Icons |
| `vite` + `@vitejs/plugin-react` | Dev server and bundler |

---

## State & Persistence

- **Cart** (`cartStore.ts`) — persisted to `localStorage` via Zustand `persist` middleware. Survives page refreshes.
- **Verification result** (`verificationSession`) — stored in `sessionStorage`. Tab-scoped; cleared on rental completion.

---

## Notes

- Camera access requires HTTPS or `localhost`.
- The identity scoring is simulated — `score ≥ 50 → verified`, `score < 50 → failed`.
- Checkout is blocked unless verification passes with `status: 'verified'`.
