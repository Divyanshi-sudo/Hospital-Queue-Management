/**
 * Patient ID Generator
 * Format: DD/MM/YYYY/XXXX
 * Example: 12/04/2024/AAAA, 12/04/2024/AAAB, 12/04/2024/AAAC, etc.
 */

// Track the count of patients created on each date
const idCounters: { [dateKey: string]: number } = {};

/**
 * Convert number to 4-character alphabetic sequence
 * 0 = AAAA, 1 = AAAB, 2 = AAAC, ..., 25 = AAAZ, 26 = AABA, etc.
 */
function numberToAlphabetic(num: number): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";

  for (let i = 0; i < 4; i++) {
    result = letters[num % 26] + result;
    num = Math.floor(num / 26);
  }

  return result.padStart(4, "A");
}

/**
 * Generate a unique patient ID based on current date
 */
export function generatePatientId(): string {
  const now = new Date();

  // Format: DD/MM/YYYY
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const dateKey = `${day}/${month}/${year}`;

  // Get the counter for this date
  if (!idCounters[dateKey]) {
    idCounters[dateKey] = 0;
  }

  // Generate alphabetic part
  const alphabetic = numberToAlphabetic(idCounters[dateKey]);
  idCounters[dateKey]++;

  return `${dateKey}/${alphabetic}`;
}

/**
 * Reset counters (useful for testing or daily reset)
 */
export function resetCounters(): void {
  for (const key in idCounters) {
    delete idCounters[key];
  }
}
