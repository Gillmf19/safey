/**
 * Base URL of the Express API (no trailing slash).
 * Set EXPO_PUBLIC_API_URL in `.env` (see `.env.example`).
 * Physical device: use your PC LAN IP, e.g. http://192.168.1.10:3000
 * Android emulator: http://10.0.2.2:3000
 */
export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

export const apiUrl = (path: string) =>
  `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
