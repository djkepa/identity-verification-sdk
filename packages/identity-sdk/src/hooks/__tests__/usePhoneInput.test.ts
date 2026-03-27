import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePhoneInput } from '../usePhoneInput';

describe('usePhoneInput', () => {
  it('initialises with empty input, US country, and isValid=false', () => {
    const { result } = renderHook(() => usePhoneInput());
    expect(result.current.rawInput).toBe('');
    expect(result.current.country).toBe('US');
    expect(result.current.isValid).toBe(false);
  });

  it('pre-populates raw input from defaultRawInput option', () => {
    const { result } = renderHook(() => usePhoneInput({ defaultRawInput: '2025550100' }));
    expect(result.current.rawInput).toBe('2025550100');
  });

  it('computes isValid=true for a valid US number', () => {
    const { result } = renderHook(() => usePhoneInput({ defaultCountry: 'US' }));
    act(() => {
      result.current.handleInputChange('2025550100');
    });
    expect(result.current.isValid).toBe(true);
    expect(result.current.normalized).toMatch(/^\+1\d{10}$/);
  });

  it('isValid immediately becomes false when input is cleared (derived not stale)', () => {
    const { result } = renderHook(() => usePhoneInput({ defaultCountry: 'US' }));
    act(() => {
      result.current.handleInputChange('2025550100');
    });
    expect(result.current.isValid).toBe(true);

    // With useMemo (derived), clearing input must immediately produce false.
    // An old separate-state implementation could leave isValid=true here.
    act(() => {
      result.current.handleInputChange('');
    });
    expect(result.current.isValid).toBe(false);
  });

  it('normalises valid input to E.164 format', () => {
    const { result } = renderHook(() => usePhoneInput({ defaultCountry: 'GB' }));
    act(() => {
      result.current.handleInputChange('07911123456');
    });
    expect(result.current.normalized).toMatch(/^\+44/);
  });

  it('reset() restores to initial values and clears touched state', () => {
    const { result } = renderHook(() =>
      usePhoneInput({ defaultCountry: 'GB', defaultRawInput: '07911123456' }),
    );

    act(() => {
      result.current.handleInputChange('2025550100');
    });
    expect(result.current.rawInput).toBe('2025550100');
    expect(result.current.isTouched).toBe(true);

    act(() => {
      result.current.reset();
    });
    expect(result.current.rawInput).toBe('07911123456');
    expect(result.current.country).toBe('GB');
    expect(result.current.isTouched).toBe(false);
  });
});
