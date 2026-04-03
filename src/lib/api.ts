// We check multiple possible environment variable names
const rawApiUrl = process.env.VITE_API_URL || (import.meta as any).env.VITE_API_URL || 'http://localhost:3000';

// Strip trailing slash if present
export const API_URL = rawApiUrl.replace(/\/$/, '');

console.log("Configured API_URL:", API_URL);
if (API_URL === 'http://localhost:3000') {
  console.warn("API_URL is defaulting to localhost:3000. If your backend is hosted elsewhere, please ensure the VITE_API_URL secret is set correctly.");
}
