import { parsePhoneNumberWithError } from 'libphonenumber-js';
import type { CountryCode } from 'libphonenumber-js';

/**
 * Parses `raw` once and returns both the E.164 form and validity flag.
 * Use this when you need both values to avoid double-parsing.
 */
export function parsePhone(
  raw: string,
  country: CountryCode,
): { normalized: string; isValid: boolean } {
  try {
    const parsed = parsePhoneNumberWithError(raw, country);
    return { normalized: parsed.format('E.164'), isValid: parsed.isValid() };
  } catch {
    return { normalized: '', isValid: false };
  }
}
/**
 * Validates an already-normalized E.164 phone number.
 *
 * This is intended for SDK boundary validation, for example inside
 * getIdentityData(), where the function receives a final phone string
 * rather than raw user input plus country.
 */
export function validateE164Phone(phone: string): boolean {
  try {
    const parsed = parsePhoneNumberWithError(phone);
    return parsed.isValid();
  } catch {
    return false;
  }
}
