import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getIdentityData } from '../getIdentityData';

const mockAddress = {
  street: '123 Test Ave',
  city: 'Testville',
  state: 'CA',
  country: 'US',
  postalCode: '90001',
};

const OPTS = { simulateDelayMs: 0 };

describe('getIdentityData', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves with all fields from input', async () => {
    const promise = getIdentityData(
      { selfie: 'data:image/jpeg;base64,abc123', phone: '+12025550100', address: mockAddress },
      OPTS,
    );
    await vi.advanceTimersByTimeAsync(0);
    const result = await promise;

    expect(result.selfieUrl).toBe('data:image/jpeg;base64,abc123');
    expect(result.phone).toBe('+12025550100');
    expect(result.address).toEqual(mockAddress);
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it('throws when any required field is missing', async () => {
    await expect(
      getIdentityData({ selfie: null, phone: '+12025550100', address: mockAddress }, OPTS),
    ).rejects.toThrow('All identity fields are required');

    await expect(
      getIdentityData({ selfie: 'mock', phone: '', address: mockAddress }, OPTS),
    ).rejects.toThrow('All identity fields are required');

    await expect(
      getIdentityData({ selfie: 'mock', phone: '+12025550100', address: null }, OPTS),
    ).rejects.toThrow('All identity fields are required');
  });

  it('throws when selfie is not a valid data:image/ URL', async () => {
    await expect(
      getIdentityData(
        { selfie: 'not-a-data-url', phone: '+12025550100', address: mockAddress },
        OPTS,
      ),
    ).rejects.toThrow('selfie must be a valid image data URL');
  });

  it('throws when phone is not a valid E.164 number', async () => {
    await expect(
      getIdentityData(
        { selfie: 'data:image/jpeg;base64,abc', phone: '12025550100', address: mockAddress },
        OPTS,
      ),
    ).rejects.toThrow('phone must be a valid E.164 number (e.g. +12025551234)');
  });

  it('throws when an address field is blank', async () => {
    const badAddress = { ...mockAddress, city: '   ' };
    await expect(
      getIdentityData(
        { selfie: 'data:image/jpeg;base64,abc', phone: '+12025550100', address: badAddress },
        OPTS,
      ),
    ).rejects.toThrow('address.city is required');
  });

  it('status is consistent with score', async () => {
    const promise = getIdentityData(
      { selfie: 'data:image/jpeg;base64,xyz', phone: '+12025550100', address: mockAddress },
      OPTS,
    );
    await vi.advanceTimersByTimeAsync(0);
    const result = await promise;

    if (result.score >= 50) {
      expect(result.status).toBe('verified');
    } else {
      expect(result.status).toBe('failed');
    }
  });
});
