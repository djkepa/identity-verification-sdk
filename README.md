# SkyRent — Identity Verification SDK & Demo

A monorepo demonstrating a production-oriented identity verification SDK integrated into a drone rental demo application.

For architecture decisions and tradeoffs, see [ARCHITECTURE.md](ARCHITECTURE.md).

| Package                 | Description                                                                  |
| ----------------------- | ---------------------------------------------------------------------------- |
| `@skyrent/identity-sdk` | Reusable React SDK — selfie capture, phone validation, address form, scoring |
| `apps/skyrent-web`      | Demo app — SkyRent Drones rental flow using the SDK                          |

---

## Quick Start

**Prerequisites:** Node 18+, pnpm

```bash
pnpm install          # install all workspace dependencies
pnpm dev              # start SDK in watch mode + Vite dev server (parallel)
```

Navigate to `http://localhost:5173`.

---

## Demo App Flow

The demo walks through a complete rental journey:

1. **Browse** — filter drones by category (Filming / Cargo), select rental duration, add to cart
2. **Cart** — review items, adjust duration, see total price
3. **Identity Verification** — selfie → phone → address → score-based result
4. **Checkout** — view verified identity + rental summary, complete the rental
5. **Confirmation** — rental confirmed

> **Verification logic:** `score ≥ 50 → verified`, `score < 50 → failed`. Checkout is blocked unless verification passes. Attempting to access `/verification` with an empty cart redirects to `/cart`.

> **Persistence:** Cart state is persisted in `localStorage` and verification state in `sessionStorage` to ensure a stable flow across page refreshes, simulating real-world application behavior. Both are cleared on rental completion.

---

## Scripts

| Command          | Description                                   |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | SDK watch build + Vite dev server in parallel |
| `pnpm build`     | Production build for all packages             |
| `pnpm test`      | All tests across the monorepo   |
| `pnpm typecheck` | TypeScript check for all packages             |

### Per-package

```bash
# SDK
cd packages/identity-sdk
pnpm build        # outputs to dist/
pnpm test         # Vitest + @testing-library/react
```

```bash
# From apps/skyrent-web:
pnpm test         # Vitest + @testing-library/react
pnpm test:watch   # watch mode
pnpm typecheck    # TypeScript check without emitting

# Demo app
cd apps/skyrent-web
pnpm dev          # Vite dev server
pnpm build        # Vite production build
```

---

## Package Structure

```
skyrent-identity/
├── apps/
│   └── skyrent-web/                  # Demo app (React + Vite + Zustand)
│       └── src/
│           ├── components/           # Header, DroneCard, CartSummary, VerificationFlow
│           ├── pages/                # BrowsePage → CartPage → VerificationPage → CheckoutPage → ConfirmationPage
│           ├── store/                # cartStore (Zustand + localStorage persistence)
│           └── data/                 # drones.ts — real DJI/Wingtra data with RENTAL_DURATION_OPTIONS
│
├── packages/
│   └── identity-sdk/                 # @skyrent/identity-sdk
│       └── src/
│           ├── components/
│           │   ├── SelfieCapture/    # Camera capture component + hook + stream utils
│           │   ├── PhoneInput/       # Phone input with country picker + libphonenumber-js
│           │   └── AddressForm/      # Multi-field address form + validation hook
│           ├── core/
│           │   ├── types.ts          # Exported types (CameraError, Address, IdentityData, …)
│           │   ├── getIdentityData.ts# Async submission entry point
│           │   └── scoring.ts        # Weighted random verification scoring (pure — no React)
│           └── index.ts              # Public API barrel
│
├── pnpm-workspace.yaml
└── package.json
```

---

## SDK Integration

### Install

```bash
pnpm add @skyrent/identity-sdk
```

Then import the bundled styles once in your app entry point:

```ts
import '@skyrent/identity-sdk/dist/index.css';
```

> **Theming:** The SDK reads CSS custom properties from the host app (`--color-primary`, `--color-success`, etc.) with hardcoded fallbacks. Override them in your root stylesheet to match your brand — no additional configuration needed.

### Option A — Default Components (quickest path)

```tsx
import { SelfieCapture, PhoneInput, AddressForm, getIdentityData } from '@skyrent/identity-sdk';
import type { Address, CameraError } from '@skyrent/identity-sdk';

function VerificationFlow() {
  const [selfie, setSelfie] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState<Address | null>(null);

  const handleSubmit = async (addr: Address) => {
    const result = await getIdentityData({ selfie, phone, address: addr });
    // result.status: 'verified' | 'failed'
    // result.score:  0–100
  };

  return (
    <>
      <SelfieCapture
        onCapture={setSelfie}
        onError={(err: CameraError) => console.error(err.type, err.message)}
        mirrored
      />
      <PhoneInput onChange={setPhone} />
      <AddressForm onSubmit={handleSubmit} />
    </>
  );
}
```

### Option B — Headless Hooks (full UI control)

```tsx
import { useSelfieCapture, usePhoneInput, useAddressForm } from '@skyrent/identity-sdk';

// Camera
const { videoRef, canvasRef, isStreaming, error, startCamera, capture } = useSelfieCapture();

// Phone
const { rawInput, handleInputChange, normalized, isValid } = usePhoneInput({
  defaultCountry: 'RS',
});

// Address
const { values, errors, touched, isValid, setField, blurField, submitSync } = useAddressForm();
```

---

## API Reference

### `getIdentityData(input)`

```ts
getIdentityData({
  selfie: string | null;   // base64 JPEG
  phone: string;           // E.164 normalized
  address: Address | null;
}): Promise<IdentityData>
```

`IdentityData` — `{ selfieUrl, phone, address, score: number, status: 'verified' | 'failed' }`

### `SelfieCapture` props

| Prop             | Type                         | Required | Description                                                         |
| ---------------- | ---------------------------- | :------: | ------------------------------------------------------------------- |
| `onCapture`      | `(base64: string) => void`   |    ✅    | Called with JPEG base64 on capture                                  |
| `onError`        | `(err: CameraError) => void` |    —     | Called on any camera error                                          |
| `facingMode`     | `'user' \| 'environment'`    |    —     | Default: `'user'`                                                   |
| `mirrored`       | `boolean`                    |    —     | Mirror the live video preview (captured image is always unmirrored) |
| `initialCapture` | `string`                     |    —     | Pre-fill with an existing base64 image                              |
| `className`      | `string`                     |    —     | Additional class on the root element                                |

### `PhoneInput` props

| Prop                 | Type                           | Required | Description                                                  |
| -------------------- | ------------------------------ | :------: | ------------------------------------------------------------ |
| `onChange`           | `(normalized: string) => void`   |    —     | E.164 value, or `''` if invalid                              |
| `onValidationChange` | `(isValid: boolean) => void`     |    —     | Fires when validity changes                                  |
| `onRawChange`        | `(raw: string) => void`          |    —     | Fires on every raw keystroke — useful for controlled restore |
| `onCountryChange`    | `(country: CountryCode) => void` |    —     | Fires when the country selector changes — use to persist selection across remounts |
| `defaultCountry`     | `CountryCode`                    |    —     | Default: `'US'`                                              |
| `defaultRawInput`    | `string`                         |    —     | Pre-fill the input value                                     |
| `className`          | `string`                         |    —     | Additional class on the root element                         |

### `AddressForm` props

| Prop            | Type                         | Required | Description                                       |
| --------------- | ---------------------------- | :------: | ------------------------------------------------- |
| `onSubmit`      | `(address: Address) => void` |    ✅    | Called on valid form submission with fresh values |
| `defaultValues` | `Partial<Address>`           |    —     | Pre-fill field values                             |
| `className`     | `string`                     |    —     | Additional class on the root element              |

### `CameraError` type

```ts
type CameraError = {
  type:
    | 'permission_denied'
    | 'not_supported'
    | 'not_found'
    | 'not_readable'
    | 'overconstrained'
    | 'stream_error'
    | 'unknown';
  message: string; // safe to display directly
};
```

---

## Architecture & Key Decisions

### SDK has zero global state

Every component owns its internal state; all data flows out via callbacks. Safe to mount multiple instances, compatible with any state management system, and trivially tree-shakeable.

### Camera errors are values, not exceptions

`startStream()` returns `MediaStream | CameraError` — a discriminated union. Errors never throw, so they're typed, predictable, and always visible to callers.

### Headless hooks + default components

Each feature ships both a styled component and an underlying hook. The host picks its level of control — no friction for quick integration, no lock-in for custom UIs.

### Cart persists in `localStorage`, verification in `sessionStorage`

Cart state survives full browser restarts; verification is intentionally tab-scoped. Both are cleared on rental completion, keeping the demo lifecycle clean.

### Verification state is route-ephemeral by design

In production, a verified identity would be backed by a signed server-side session or short-lived JWT. For this demo scope, `sessionStorage` provides refresh-safe state without introducing a backend dependency.

### `VerificationFlow` stays in one component

All step state (selfie, phone, address) must be available when `getIdentityData` is called. Splitting into sub-components would require lifting state or adding Context — adding indirection with no benefit at this scope.

### `RENTAL_DURATION_OPTIONS` is a single exported constant

Defined once in `data/drones.ts`, imported by both `DroneCard` and `CartSummary`. Changing rental durations requires editing one line.

---

## Future Improvements / Production Notes

This implementation is intentionally scoped for the assignment. In a production setup, I would likely extend the following areas depending on requirements:

- **Phone input:** replace the curated country list with a full dataset and a searchable country picker.
- **Phone validation:** keep frontend normalization for UX, but also enforce final validation on the backend.
- **Address form:** add country-aware validation, postal code rules, and value normalization.
- **Address UX:** potentially add address autocomplete / lookup if faster input is a product requirement.
- **Verification scoring:** move scoring and final verification result generation to a backend service instead of simulating it in the client.
- **Verification flow:** extract the current flow orchestration into a dedicated hook or small state machine if the flow grows.
- **Session handling:** replace client-only session persistence with TTL or server-backed verification session logic.
- **Camera flow:** add stronger browser/device fallback handling, better recovery states, and telemetry for failures.
- **Accessibility:** improve async status announcements, step feedback, and keyboard/screen reader support.
- **SDK release process:** add semantic versioning, changelog generation, CI publish pipeline, and release tagging.

---

## Important Notes

⚠️ **HTTPS required** for camera access (or `localhost` in development)
⚠️ **iOS Safari** — `playsInline` on `<video>` is required; included in default `SelfieCapture`
⚠️ **Base64 selfie** — suitable for demo; use Blob + presigned URL in production
