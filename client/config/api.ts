/**
 * API Configuration
 * Set the API URL based on environment
 *
 * Default behavior:
 * - Development: Use relative URLs (Vite proxy to Node.js backend on :8080)
 * - Production: Set VITE_API_URL environment variable
 * - C++ Backend: Set VITE_API_URL=http://localhost:3001 when running C++ backend
 */

export const API_URL = import.meta.env.VITE_API_URL || '';

if (import.meta.env.DEV) {
  console.log(`[API Config] Using relative URLs (Vite proxy)`);
} else {
  console.log(`[API Config] API URL: ${API_URL || 'relative (production)'}`);
}
