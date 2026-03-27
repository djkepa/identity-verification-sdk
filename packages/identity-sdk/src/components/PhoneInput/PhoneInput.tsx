import { useEffect, useId } from 'react';

import { usePhoneInput } from '../../hooks/usePhoneInput';
import { COUNTRIES } from '../../core/constants/countries';
import { useCallbackRef } from '../../utils/callbackRef';
import type { PhoneInputProps, CountryCode } from '../../core/types';
import styles from './PhoneInput.module.css';

export function PhoneInput({
  onChange,
  onValidationChange,
  onRawChange,
  onCountryChange,
  defaultCountry,
  defaultRawInput,
  className,
}: PhoneInputProps) {
  const id = useId();
  const countryId = `${id}-country`;
  const numberId = `${id}-number`;
  const errorId = `${id}-error`;

  const { country, setCountry, rawInput, normalized, isValid, isTouched, handleInputChange } =
    usePhoneInput({ defaultCountry, defaultRawInput });

  const onChangeRef = useCallbackRef(onChange);
  const onValidationChangeRef = useCallbackRef(onValidationChange);
  const onRawChangeRef = useCallbackRef(onRawChange);
  const onCountryChangeRef = useCallbackRef(onCountryChange);

  useEffect(() => {
    onChangeRef.current?.(normalized);
  }, [normalized, onChangeRef]);

  useEffect(() => {
    onValidationChangeRef.current?.(isValid);
  }, [isValid, onValidationChangeRef]);

  useEffect(() => {
    onRawChangeRef.current?.(rawInput);
  }, [rawInput, onRawChangeRef]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as CountryCode;
    setCountry(next);
    onCountryChangeRef.current?.(next);
  };

  const isInvalid = isTouched && rawInput.length > 0 && !isValid;

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      <label htmlFor={countryId} className={styles.label}>
        Country
      </label>
      <select
        id={countryId}
        value={country}
        onChange={handleCountryChange}
        className={`sdk-input ${styles.countrySelect}`}
        aria-label="Country code"
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.flag} {c.name} (+{c.dialCode})
          </option>
        ))}
      </select>
      <label htmlFor={numberId} className={styles.label}>
        Phone number
      </label>
      <input
        id={numberId}
        type="tel"
        value={rawInput}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder="Phone number"
        className={`sdk-input ${styles.input}`}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
      />
      {isInvalid && (
        <span id={errorId} className="sdk-errorText" role="alert">
          Invalid phone number
        </span>
      )}
    </div>
  );
}
