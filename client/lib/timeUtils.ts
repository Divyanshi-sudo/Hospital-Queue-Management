/**
 * Format current time in IST (Indian Standard Time)
 */
export function getCurrentISTTime(): string {
  const now = new Date();
  return now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

/**
 * Get current date in IST
 */
export function getCurrentISTDate(): string {
  const now = new Date();
  return now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

/**
 * Format elapsed time from timestamp to now in IST
 * @param timestamp - milliseconds since epoch
 * @returns human-readable elapsed time (e.g., "2m 30s", "1h 5m")
 */
export function getElapsedTime(timestamp: number): string {
  const now = Date.now();
  const elapsedMs = now - timestamp;
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  if (elapsedSeconds < 60) {
    return `${elapsedSeconds}s`;
  }

  const minutes = Math.floor(elapsedSeconds / 60);
  if (minutes < 60) {
    const seconds = elapsedSeconds % 60;
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

/**
 * Format full timestamp with elapsed time
 * @param timestamp - milliseconds since epoch
 * @returns string with both absolute and relative time
 */
export function formatPatientArrivalTime(timestamp: number): {
  absoluteTime: string;
  elapsedTime: string;
} {
  const date = new Date(timestamp);
  const absoluteTime = date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const elapsedTime = getElapsedTime(timestamp);

  return { absoluteTime, elapsedTime };
}
