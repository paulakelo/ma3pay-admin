const viteEnv = (import.meta as ImportMeta & {
  readonly env: {
    readonly DEV: boolean;
    readonly VITE_API_URL?: string;
    readonly API_URL?: string;
    readonly BACKEND_URL?: string;
    readonly VITE_DEMO_MODE?: string;
  };
}).env;

const rawApiUrl =
  viteEnv.VITE_API_URL || viteEnv.API_URL || viteEnv.BACKEND_URL || 'http://localhost:3000';
export const API_URL = rawApiUrl.replace(/\/$/, '');
export const DEMO_MODE = viteEnv.DEV && viteEnv.VITE_DEMO_MODE === 'true';

console.log("Configured API_URL:", API_URL);
if (API_URL === 'http://localhost:3000') {
  console.warn("API_URL is defaulting to localhost:3000. If your backend is hosted elsewhere, please ensure the VITE_API_URL secret is set correctly.");
}
