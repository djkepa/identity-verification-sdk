import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateVerificationScore } from '../scoring';

describe('generateVerificationScore', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('always returns an integer between 0 and 100', () => {
    for (let i = 0; i < 50; i++) {
      const score = generateVerificationScore();
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
      expect(Number.isInteger(score)).toBe(true);
    }
  });

  it('returns a verified score (>=50) when random >= 0.3', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    expect(generateVerificationScore()).toBeGreaterThanOrEqual(50);
  });

  it('returns a failed score (<50) when random < 0.3', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    expect(generateVerificationScore()).toBeLessThan(50);
  });

  it('returns a score in 50–100 range when Math.random puts it on the verified path', () => {
    // First call >= 0.3 → verified branch; second call scales the score within 50–100
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.5).mockReturnValueOnce(0.8);
    const score = generateVerificationScore();
    // Math.floor(0.8 * 51) + 50 = 40 + 50 = 90
    expect(score).toBe(90);
    expect(score).toBeGreaterThanOrEqual(50);
  });

  it('returns a score in 0–49 range when Math.random puts it on the failed path', () => {
    // First call < 0.3 → failed branch; second call scales the score within 0–49
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.2).mockReturnValueOnce(0.5);
    const score = generateVerificationScore();
    // Math.floor(0.5 * 50) = 25
    expect(score).toBe(25);
    expect(score).toBeLessThan(50);
  });
});
