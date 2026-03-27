import { useId } from 'react';
import { useAddressForm } from '../../hooks/useAddressForm';
import type { AddressFormProps } from '../../core/types';
import styles from './AddressForm.module.css';
import { ADDRESS_FIELDS } from './fields';

export function AddressForm({ onSubmit, defaultValues, className }: AddressFormProps) {
  const formId = useId();
  const { values, errors, touched, setField, blurField, submitSync } = useAddressForm({
    defaultValues,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = submitSync();
    if (result.isValid) {
      onSubmit(result.values);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`${styles.form} ${className ?? ''}`}>
      {ADDRESS_FIELDS.map(({ name, label, placeholder, type, autoComplete }) => {
        const hasError = Boolean(touched[name] && errors[name]);
        const errorId = hasError ? `${formId}-${name}-error` : undefined;
        return (
          <div key={name} className={styles.fieldGroup}>
            <label htmlFor={`${formId}-${name}`} className={styles.label}>
              {label}
            </label>
            <input
              id={`${formId}-${name}`}
              type={type}
              value={values[name]}
              onChange={(e) => setField(name, e.target.value)}
              onBlur={() => blurField(name)}
              placeholder={placeholder}
              autoComplete={autoComplete}
              className={`sdk-input ${styles.input}`}
              aria-invalid={hasError}
              aria-describedby={errorId}
            />
            {hasError && (
              <span id={errorId} className="sdk-errorText" role="alert">
                {errors[name]}
              </span>
            )}
          </div>
        );
      })}
      <button type="submit" className="sdk-button">
        Submit Address
      </button>
    </form>
  );
}
