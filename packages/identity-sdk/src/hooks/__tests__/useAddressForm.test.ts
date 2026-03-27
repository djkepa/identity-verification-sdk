import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAddressForm } from '../useAddressForm';

const FULL_ADDRESS = {
  street: '123 Main St',
  city: 'Springfield',
  state: 'IL',
  country: 'US',
  postalCode: '62701',
};

describe('useAddressForm', () => {
  it('initialises with empty values and no errors', () => {
    const { result } = renderHook(() => useAddressForm());
    expect(result.current.values.street).toBe('');
    expect(result.current.isValid).toBe(false);
    expect(Object.values(result.current.errors).every((e) => !e)).toBe(true);
  });

  it('pre-fills values from defaultValues', () => {
    const { result } = renderHook(() => useAddressForm({ defaultValues: FULL_ADDRESS }));
    expect(result.current.values.city).toBe('Springfield');
    expect(result.current.isValid).toBe(true);
  });

  it('validateSync returns true when all fields are filled', () => {
    const { result } = renderHook(() => useAddressForm({ defaultValues: FULL_ADDRESS }));
    let valid = false;
    act(() => {
      valid = result.current.validateSync();
    });
    expect(valid).toBe(true);
  });

  it('validateSync returns false and populates errors when fields are empty', () => {
    const { result } = renderHook(() => useAddressForm());
    let valid = true;
    act(() => {
      valid = result.current.validateSync();
    });
    expect(valid).toBe(false);
    expect(result.current.errors.street).toBeTruthy();
    expect(result.current.errors.city).toBeTruthy();
  });

  it('touchAll marks every field as touched', () => {
    const { result } = renderHook(() => useAddressForm());
    act(() => {
      result.current.touchAll();
    });
    const fields = ['street', 'city', 'state', 'country', 'postalCode'] as const;
    fields.forEach((f) => expect(result.current.touched[f]).toBe(true));
  });

  it('setField clears error once the value becomes valid', () => {
    const { result } = renderHook(() => useAddressForm());
    act(() => {
      result.current.validateSync();
    });
    act(() => {
      result.current.setField('street', '456 New Rd');
    });
    expect(result.current.values.street).toBe('456 New Rd');
    expect(result.current.errors.street).toBeUndefined();
  });

  it('reset() restores to defaultValues, clears errors and touched', () => {
    const { result } = renderHook(() => useAddressForm({ defaultValues: FULL_ADDRESS }));

    act(() => {
      result.current.setField('city', '');
    });
    act(() => {
      result.current.touchAll();
      result.current.validateSync();
    });
    expect(result.current.errors.city).toBeTruthy();

    act(() => {
      result.current.reset();
    });
    expect(result.current.values).toEqual(FULL_ADDRESS);
    expect(Object.values(result.current.errors).every((e) => !e)).toBe(true);
    expect(Object.values(result.current.touched).every((t) => !t)).toBe(true);
  });

  it('reset(nextValues) resets to explicitly provided values', () => {
    const { result } = renderHook(() => useAddressForm({ defaultValues: FULL_ADDRESS }));
    const override = { ...FULL_ADDRESS, city: 'Chicago', postalCode: '60601' };
    act(() => {
      result.current.reset(override);
    });
    expect(result.current.values.city).toBe('Chicago');
    expect(result.current.values.postalCode).toBe('60601');
    expect(result.current.isValid).toBe(true);
  });

  it('blurField trims the value, marks field touched, and sets error when empty', () => {
    const { result } = renderHook(() => useAddressForm());
    act(() => {
      result.current.setField('street', '  ');
      result.current.blurField('street');
    });
    expect(result.current.values.street).toBe('');
    expect(result.current.touched.street).toBe(true);
    expect(result.current.errors.street).toBeTruthy();
  });

  it('blurField trims the value and clears error when field has content', () => {
    const { result } = renderHook(() => useAddressForm());
    act(() => {
      result.current.setField('street', '  Main St  ');
      result.current.blurField('street');
    });
    expect(result.current.values.street).toBe('Main St');
    expect(result.current.touched.street).toBe(true);
    expect(result.current.errors.street).toBeUndefined();
  });

  it('isValid reflects current values independently of error display state', () => {
    const { result } = renderHook(() => useAddressForm());
    expect(result.current.errors).toEqual({});
    expect(result.current.isValid).toBe(false);

    act(() => {
      Object.entries(FULL_ADDRESS).forEach(([field, value]) =>
        result.current.setField(field as keyof typeof FULL_ADDRESS, value),
      );
    });
    expect(result.current.isValid).toBe(true);

    act(() => {
      result.current.setField('city', '');
    });
    expect(result.current.isValid).toBe(false);
  });

  it('validateSync stores errors in one pass and returns the correct boolean', () => {
    const { result } = renderHook(() => useAddressForm());
    let valid = true;
    act(() => {
      valid = result.current.validateSync();
    });
    expect(valid).toBe(false);
    const fields = ['street', 'city', 'state', 'country', 'postalCode'] as const;
    fields.forEach((f) => expect(result.current.errors[f]).toBeTruthy());
  });

  it('getValues returns trimmed values', () => {
    const { result } = renderHook(() => useAddressForm());
    act(() => {
      result.current.setField('street', '  123 Main St  ');
      result.current.setField('city', ' Springfield ');
      result.current.setField('state', 'IL');
      result.current.setField('country', 'US');
      result.current.setField('postalCode', ' 62701 ');
    });
    const values = result.current.getValues();
    expect(values.street).toBe('123 Main St');
    expect(values.city).toBe('Springfield');
    expect(values.postalCode).toBe('62701');
  });

  it('submitSync touches all fields, stores errors, and returns isValid false when form is empty', () => {
    const { result } = renderHook(() => useAddressForm());
    let output!: ReturnType<typeof result.current.submitSync>;
    act(() => {
      output = result.current.submitSync();
    });
    expect(output.isValid).toBe(false);
    const fields = ['street', 'city', 'state', 'country', 'postalCode'] as const;
    fields.forEach((f) => {
      expect(result.current.touched[f]).toBe(true);
      expect(result.current.errors[f]).toBeTruthy();
    });
  });

  it('submitSync returns isValid true with trimmed values when form is complete', () => {
    const { result } = renderHook(() => useAddressForm({ defaultValues: FULL_ADDRESS }));
    let output!: ReturnType<typeof result.current.submitSync>;
    act(() => {
      output = result.current.submitSync();
    });
    expect(output.isValid).toBe(true);
    expect(output.values).toEqual(FULL_ADDRESS);
  });
});
