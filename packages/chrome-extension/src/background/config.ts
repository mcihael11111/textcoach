// ─── Environment config (sourced from shared package) ────────────
import { environments, type Environment } from '@textcoach/shared';

// Toggle via VITE_ENV at build time, defaults to production
const ENVIRONMENT: Environment =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_ENV) || 'production';

export const config = environments[ENVIRONMENT];
export { ENVIRONMENT };
