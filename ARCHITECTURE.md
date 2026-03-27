# Architecture

Technical decisions and tradeoffs for the SkyRent identity verification SDK and demo application.

---

## Why a Monorepo

The assignment has two distinct outputs: a reusable SDK and a demo app that consumes it. A monorepo with pnpm workspaces gives:

- **One `pnpm install`** — no juggling separate repos or manual `npm link`
- **Source-level SDK import in dev** — Vite aliases `@skyrent/identity-sdk` directly to `packages/identity-sdk/src/index.ts`, so SDK changes are hot-reloaded without a rebuild step
- **Shared TypeScript config** — `tsconfig.base.json` at root; packages extend it and add only what they need
- **Single CI surface** — one `pnpm test` and one `pnpm typecheck` covers every package

The tradeoff is that the web app depends on the monorepo structure at dev time. In production the SDK would be published to a registry and the app would consume a versioned package.

---

## SDK Design

### Headless hooks + default components

Each feature ships at two levels:

| Level                                                 | What it is                      | When to use                                        |
| ----------------------------------------------------- | ------------------------------- | -------------------------------------------------- |
| `SelfieCapture`, `PhoneInput`, `AddressForm`          | Styled, ready-to-use components | Quick integration, standard UI                     |
| `useSelfieCapture`, `usePhoneInput`, `useAddressForm` | Logic-only hooks                | Custom UI, design systems, existing form libraries |

The components are thin wrappers over the hooks. If a host app outgrows the default UI, it can drop down to hooks without changing any calling code.

### Zero global state

The SDK holds no global state. All components manage their own internal state and communicate exclusively via callbacks (`onChange`, `onSubmit`, `onCapture`). This means:

- Safe to mount multiple SDK components on the same page
- No store setup required in the host app
- No hidden coupling between SDK instances

### Business logic lives outside React

`scoring.ts` and `getIdentityData.ts` are pure async functions with no React dependency. They can be unit-tested with plain Vitest — no rendering, no JSDOM. This is the right boundary: React handles side effects and rendering; the core stays portable.

### Camera errors are values, not exceptions

`startStream()` returns `MediaStream | CameraError` — a discriminated union. Errors never throw. The `isCameraError()` type guard lets TypeScript narrow the type at the call site. Every error type has a documented `message` string that is safe to render directly.

### CSS custom property bridge

The SDK ships its own design tokens in `tokens.css`, but each token reads from the host app first:

```css
--sdk-color-primary: var(--color-primary, #2563eb);
```

A host app that already defines `--color-primary` gets automatic visual consistency with zero configuration. A host that defines nothing gets the SDK's hardcoded defaults. `font-family: inherit` on all SDK inputs ensures typography also comes from the host.

---

## Demo App Design

### Route guards keep the flow honest

Each page in the checkout flow guards itself:

| Page            | Guard                                                                         |
| --------------- | ----------------------------------------------------------------------------- |
| `/verification` | Redirects to `/cart` if cart is empty                                         |
| `/checkout`     | Redirects to `/verification` if no verified result in state or sessionStorage |
| `/confirmation` | Redirects to `/` if no `rentalComplete` flag in route state                   |

This means no page can be reached in an invalid state by typing a URL directly. It also means the guards document the invariants of each page — readable as specification.

### Persistence is scoped to its lifetime

| State               | Storage          | Cleared when                                                   |
| ------------------- | ---------------- | -------------------------------------------------------------- |
| Cart items          | `localStorage`   | Rental completed                                               |
| Verification result | `sessionStorage` | Rental completed or tab closed                                 |
| Confirmation        | Route state only | Page refresh is intentional — confirmation is a one-time event |

Cart uses `localStorage` because it survives browser restarts — a returning user should not lose their selection. Verification uses `sessionStorage` because it is tab-scoped and security-sensitive; it should not persist across sessions. Confirmation is ephemeral by design: if it disappears on refresh, the rental has still been processed.

### Zustand with `persist` middleware

The cart store uses Zustand's built-in `persist` middleware with `partialize` to store only `items` — not computed methods like `totalPrice`. This avoids serializing functions to localStorage and keeps the hydrated state clean.

### `VerificationFlow` is one component by choice

All three data-collection steps share state that is assembled when `getIdentityData` is called. Splitting into sub-components would require either lifting state to a parent or adding a Context. At this scope neither adds value — they add indirection. Keeping the flow in one component keeps orchestration local, avoids unnecessary prop drilling, and is still straightforward to follow linearly.

### `RENTAL_DURATION_OPTIONS` is a single exported constant

```ts
// data/drones.ts
export const RENTAL_DURATION_OPTIONS = [1, 2, 3, 5, 7, 14, 30] as const;
```

Both `DroneCard` (select on add-to-cart) and `CartSummary` (select on duration change) import this. One change, consistent everywhere.

---

## Why No Backend

The assignment explicitly states no backend is required. The mocked `getIdentityData` simulates a realistic async operation — it validates the assembled input, applies a simulated async delay, generates a randomly weighted verification score following the assignment's 70/30 probability distribution, and returns a typed result. The pattern is identical to what a real API call would look like from the caller's perspective. Replacing the mock with a real HTTP call is a one-line change in `getIdentityData.ts`.

---

## What Would Be Different in Production

| Concern              | Demo approach              | Production approach                                                  |
| -------------------- | -------------------------- | -------------------------------------------------------------------- |
| Verification backend | Simulated score in browser | Server-side ML pipeline, result signed as JWT                        |
| Verification state   | `sessionStorage`           | Server-side session or short-lived signed token                      |
| Selfie storage       | Base64 in memory           | `canvas.toBlob()` → presigned S3 upload (removes ~33% size overhead) |
| Cart persistence     | `localStorage`             | User account + database                                              |
| Phone country list   | 20 curated countries       | Full ISO 3166-1 dataset                                              |
| Address input        | Free-text fields           | Place autocomplete (Google Maps / Mapbox)                            |
| Liveness check       | None                       | Frame analysis to distinguish live face from printed photo           |
| Error monitoring     | Console only               | Structured logging + error tracking (Sentry, Datadog)                |

---

## Test Strategy

Tests are focused on behaviour, not implementation:

| Layer                | What's tested                                | Why                                        |
| -------------------- | -------------------------------------------- | ------------------------------------------ |
| `scoring.ts`         | Score range, threshold split, weighted random output | Pure function — maximally testable   |
| `getIdentityData.ts` | Input → output contract                      | Boundary function; most critical path      |
| `useAddressForm`     | Validation, touch tracking, submit lifecycle | Complex stateful logic                     |
| `usePhoneInput`      | Normalization, country switching, validation | Wraps third-party lib; needs contract test |
| `useSelfieCapture`   | Camera state machine, error handling         | Complex async lifecycle                    |
| `cartStore`          | Add, remove, update, total, dedup            | Core business logic of the demo            |

UI component tests are intentionally minimal — the SDK components are thin wrappers; the logic is fully covered by hook tests.
