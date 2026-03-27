import type { CountryCode } from 'libphonenumber-js';

export type { CountryCode };

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export const ADDRESS_FIELD_NAMES = [
  'street',
  'city',
  'state',
  'country',
  'postalCode',
] as const satisfies ReadonlyArray<keyof Address>;

export type AddressField = (typeof ADDRESS_FIELD_NAMES)[number];

export type VerificationStatus = 'verified' | 'failed';

export interface IdentityData {
  selfieUrl: string;
  phone: string;
  address: Address;
  score: number;
  status: VerificationStatus;
}

export interface SelfieCaptureProps {
  onCapture: (base64: string) => void;
  onError?: (error: CameraError) => void;
  facingMode?: 'user' | 'environment';
  className?: string;
  mirrored?: boolean;
  initialCapture?: string;
}

export interface PhoneInputProps {
  onChange?: (normalized: string) => void;
  onValidationChange?: (isValid: boolean) => void;
  onRawChange?: (raw: string) => void;
  onCountryChange?: (country: CountryCode) => void;
  defaultCountry?: CountryCode;
  defaultRawInput?: string;
  className?: string;
}

export interface AddressFormProps {
  onSubmit: (address: Address) => void;
  defaultValues?: Partial<Address>;
  className?: string;
}

export type CameraError =
  | { type: 'permission_denied'; message: string }
  | { type: 'not_supported'; message: string }
  | { type: 'not_found'; message: string }
  | { type: 'not_readable'; message: string }
  | { type: 'overconstrained'; message: string }
  | { type: 'stream_error'; message: string }
  | { type: 'unknown'; message: string };
