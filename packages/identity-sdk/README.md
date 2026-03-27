# @skyrent/identity-sdk

A lightweight React SDK for building identity verification flows, including selfie capture, phone validation, and address collection.

Provides three components — `SelfieCapture`, `PhoneInput`, `AddressForm` — and a `getIdentityData` function. Each component ships as a ready-to-use UI component and as a headless hook for full UI control.

---

## Installation

This package is consumed via the pnpm workspace. From the repo root:

```bash
pnpm install
```

To use in your own project (if published):

```bash
pnpm add @skyrent/identity-sdk
```

React 18+ is required as a peer dependency.

The package bundles styles into `dist/index.css`. Import it once in your app entry point — styles are not auto-injected:

```ts
import '@skyrent/identity-sdk/dist/index.css';
```

---

## Usage

```tsx
import { useState } from 'react';
import { SelfieCapture, PhoneInput, AddressForm, getIdentityData } from '@skyrent/identity-sdk';
import type { Address, CameraError } from '@skyrent/identity-sdk';

function VerificationFlow() {
  const [selfie, setSelfie] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState<Address | null>(null);

  const handleSubmit = async () => {
    if (!selfie || !phone || !address) return;
    const result = await getIdentityData({ selfie, phone, address });
    console.log(result.status, result.score); // 'verified' | 'failed'
  };

  return (
    <>
      <SelfieCapture
        onCapture={setSelfie}
        onError={(err: CameraError) => console.error(err.type)}
      />
      <PhoneInput onChange={setPhone} defaultCountry="US" />
      <AddressForm onSubmit={setAddress} />
      <button onClick={handleSubmit}>Submit</button>
    </>
  );
}
```

---

## Components

### SelfieCapture

Manages camera permission, stream lifecycle, capture via canvas, and error reporting. The camera does not start automatically — the user initiates it. This is intentional, as browsers block camera access without a user gesture.

| Prop             | Type                         | Required | Description                                                                |
| ---------------- | ---------------------------- | :------: | -------------------------------------------------------------------------- |
| `onCapture`      | `(base64: string) => void`   |   yes    | Called with base64 JPEG on capture                                         |
| `onError`        | `(err: CameraError) => void` |    —     | Called on any camera error                                                 |
| `facingMode`     | `'user' \| 'environment'`    |    —     | Default: `'user'`                                                          |
| `mirrored`       | `boolean`                    |    —     | Mirror the live video preview — captured image is always stored unmirrored |
| `initialCapture` | `string`                     |    —     | Pre-fill with existing base64 image                                        |
| `className`      | `string`                     |    —     | Extra class on root element                                                |

### PhoneInput

Normalizes input to E.164 format using `libphonenumber-js`.

| Prop                 | Type                           | Required | Description                                                  |
| -------------------- | ------------------------------ | :------: | ------------------------------------------------------------ |
| `onChange`           | `(normalized: string) => void` |    —     | E.164 value, or `''` if invalid                              |
| `onValidationChange` | `(isValid: boolean) => void`   |    —     | Fires when validity changes                                  |
| `onRawChange`        | `(raw: string) => void`        |    —     | Fires on every raw keystroke — useful for controlled restore |
| `onCountryChange`    | `(country: CountryCode) => void` |  —     | Fires when the country selector changes — use to persist selection across remounts |
| `defaultCountry`     | `CountryCode`                  |    —     | Default: `'US'`                                              |
| `defaultRawInput`    | `string`                       |    —     | Pre-fill the input                                           |
| `className`          | `string`                       |    —     | Extra class on root element                                  |

### AddressForm

Five-field address form with per-field validation and touch tracking.

| Prop            | Type                         | Required | Description                 |
| --------------- | ---------------------------- | :------: | --------------------------- |
| `onSubmit`      | `(address: Address) => void` |   yes    | Called on valid submission  |
| `defaultValues` | `Partial<Address>`           |    —     | Pre-fill field values       |
| `className`     | `string`                     |    —     | Extra class on root element |

### getIdentityData

```ts
getIdentityData({
  selfie: string;   // base64 JPEG
  phone: string;    // E.164 normalized
  address: Address;
}): Promise<IdentityData>
```

Returns:

```ts
{
  selfieUrl: string;
  phone: string;
  address: Address;
  score: number; // 0–100
  status: 'verified' | 'failed';
}
```

Scoring: score >= 50 → `'verified'` (70% probability), score < 50 → `'failed'` (30% probability).

---

## Headless Hooks

For full UI control, import the underlying hooks directly:

```ts
import { useSelfieCapture, usePhoneInput, useAddressForm } from '@skyrent/identity-sdk';
```

**`useSelfieCapture(options?)`** — returns `{ videoRef, canvasRef, capturedImage, isStreaming, error, startCamera, capture, retake }`

> **Important:** Keep `<video ref={videoRef} />` mounted at all times — use `hidden` to hide it rather than conditional rendering. If the element is unmounted while an error is shown, `videoRef.current` will be `null` when the user retries and `startCamera` will fail with a `stream_error` even after permission is granted.

**`usePhoneInput(options?)`** — returns `{ country, setCountry, rawInput, handleInputChange, normalized, isValid, isTouched }`

**`useAddressForm(options?)`** — returns `{ values, errors, touched, isValid, setField, blurField, touchAll, validateSync, submitSync, getValues, reset }`

Options:

| Option          | Type               | Default | Description           |
| --------------- | ------------------ | ------- | --------------------- |
| `defaultValues` | `Partial<Address>` | —       | Pre-fill field values |

> `default*` options set the **initial** value only — they do not sync on re-render. Call `reset(nextValues)` to update the form programmatically after mount.

Headless example:

```tsx
import { useAddressForm } from '@skyrent/identity-sdk';
import type { Address } from '@skyrent/identity-sdk';

function MyAddressForm({ onSubmit }: { onSubmit: (a: Address) => void }) {
  const { values, errors, touched, setField, blurField, submitSync } = useAddressForm();

  const handleSubmit = (e) => {
    e.preventDefault();
    const r = submitSync();
    if (r.isValid) onSubmit(r.values);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={values.street}
        onChange={(e) => setField('street', e.target.value)}
        onBlur={() => blurField('street')}
        aria-invalid={Boolean(touched.street && errors.street)}
      />
      {touched.street && errors.street && <span>{errors.street}</span>}
      {/* … other fields … */}
      <button type="submit">
        Submit
      </button>
    </form>
  );
}
```

---

## Error Handling

Camera errors are strongly typed and never thrown — they are returned as values for UI handling:

| `type`              |     Retryable      | Description                                        |
| ------------------- | :----------------: | -------------------------------------------------- |
| `permission_denied` | after settings fix | User denied the camera prompt                      |
| `not_supported`     |         no         | Browser or protocol does not expose `getUserMedia` |
| `not_found`         |        yes         | No camera detected on the device                   |
| `not_readable`      |        yes         | Camera in use by another application               |
| `overconstrained`   |        yes         | Device does not satisfy requested constraints      |
| `stream_error`      |        yes         | Internal stream setup failure                      |
| `unknown`           |        yes         | Unexpected `DOMException`                          |

Each error includes a `message: string` that is human-readable and safe to display directly.

---

## Architecture

The SDK follows a headless-first design. Components stay thin and delegate core behavior to hooks and pure utilities. This separation makes business logic testable without React.

```
components/   UI layer — rendering and event wiring
hooks/        Logic layer — state, validation, camera lifecycle
core/         Pure functions — scoring, getIdentityData, types
utils/        Helpers — cameraStream, phoneUtils
```

---

## Development

```bash
pnpm build        # production build → dist/
pnpm dev          # watch mode
pnpm test         # run tests (Vitest)
pnpm test:watch   # watch mode
pnpm typecheck    # TypeScript check without emitting
```

---

## Notes

- Camera requires HTTPS. `localhost` is exempt.
- iOS Safari requires `playsInline` on the video element — included in the default `SelfieCapture` component.
- Base64 images are used for simplicity. In production, prefer `canvas.toBlob()` with a presigned upload URL to avoid the ~33% size overhead.
