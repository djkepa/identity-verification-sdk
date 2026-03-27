import { useState, useMemo, useCallback, useRef } from 'react';
import { parsePhone } from '../utils/phoneUtils';
import type { CountryCode } from 'libphonenumber-js';

/** Options for {@link usePhoneInput}. */
export interface UsePhoneInputOptions {
  /** Initial country code. Default: `'US'`. */
  defaultCountry?: CountryCode;
  /** Pre-fill the raw input value. */
  defaultRawInput?: string;
}

/**
 * Headless hook for phone number input — handles country selection, normalization, and validation.
 *
 * Normalization and validation are derived (via `useMemo`) and stay in sync automatically.
 *
 * @param options - Optional {@link UsePhoneInputOptions}.
 * @returns Country, raw/normalized values, validity flag, touch state, and a change handler.
 */
export function usePhoneInput({
  defaultCountry = 'US',
  defaultRawInput = '',
}: UsePhoneInputOptions = {}) {
  const initialCountryRef = useRef(defaultCountry);
  const initialRawInputRef = useRef(defaultRawInput);

  const [country, setCountry] = useState<CountryCode>(defaultCountry);
  const [rawInput, setRawInput] = useState(defaultRawInput);
  const [isTouched, setIsTouched] = useState(false);

  const { normalized, isValid } = useMemo(() => parsePhone(rawInput, country), [rawInput, country]);

  const handleInputChange = useCallback((value: string) => {
    setRawInput(value);
    setIsTouched(true);
  }, []);

  const reset = useCallback(() => {
    setRawInput(initialRawInputRef.current);
    setCountry(initialCountryRef.current);
    setIsTouched(false);
  }, []);

  return {
    country,
    setCountry,
    rawInput,
    normalized,
    isValid,
    isTouched,
    handleInputChange,
    reset,
  };
}
