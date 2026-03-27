const FAILURE_THRESHOLD = 0.3;

/**
 * Generates a random verification score 0–100 with a weighted distribution:
 * 70 % chance of score >= 50 (verified), 30 % chance of score < 50 (failed).
 */
export function generateVerificationScore(): number {
  const random = Math.random();

  if (random < FAILURE_THRESHOLD) {
    // 30 % chance → fail range [0, 49]
    return Math.floor(Math.random() * 50);
  }
  // 70 % chance → success range [50, 100]
  return Math.floor(Math.random() * 51) + 50;
}
