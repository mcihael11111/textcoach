import { createApiClient } from '@textcoach/shared';
import { config } from '../config';

export { ApiError } from '@textcoach/shared';

export const api = createApiClient({
  baseUrl: config.API_URL,
  source: 'mobile',
});
