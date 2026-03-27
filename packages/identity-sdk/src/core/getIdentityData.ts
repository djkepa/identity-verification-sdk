import { generateVerificationScore } from './scoring';
import { ADDRESS_FIELD_NAMES } from './types';
import { validateE164Phone } from '../utils/phoneUtils';
import type { IdentityData, Address, VerificationStatus } from './types';

interface GetIdentityDataParams {
  selfie: string | null;
  phone: string;
  address: Address | null;
}

interface GetIdentityDataOptions {
  simulateDelayMs?: number;
}

/**
 * Assembles and validates identity data, then returns a scored verification result.
 *
 * Validates that:
 * - selfie is a valid image data URL
 * - phone is a valid E.164 number
 * - all address fields are non-empty
 *
 * Simulates a backend round-trip with an optional delay.
 *
 * @param params - The three identity fields (selfie, phone, address).
 * @param options - Optional settings (e.g. simulateDelayMs).
 * @returns Resolved IdentityData with a random score and derived status.
 * @throws If any field is missing or fails validation.
 */
export async function getIdentityData(
  params: GetIdentityDataParams,
  options: GetIdentityDataOptions = {},
): Promise<IdentityData> {
  const { selfie, phone, address } = params;
  const { simulateDelayMs = 1500 } = options;

  if (!selfie || !phone || !address) {
    throw new Error('All identity fields are required');
  }

  if (!selfie.startsWith('data:image/')) {
    throw new Error('selfie must be a valid image data URL');
  }

  if (!validateE164Phone(phone)) {
    throw new Error('phone must be a valid E.164 number (e.g. +12025551234)');
  }

  for (const field of ADDRESS_FIELD_NAMES) {
    if (!address[field].trim()) {
      throw new Error(`address.${field} is required`);
    }
  }

  await new Promise((resolve) => setTimeout(resolve, simulateDelayMs));

  const score = generateVerificationScore();
  const status: VerificationStatus = score >= 50 ? 'verified' : 'failed';

  return {
    selfieUrl: selfie,
    phone,
    address,
    score,
    status,
  };
}
