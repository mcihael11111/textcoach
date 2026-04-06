import { environments, type Environment } from '@textcoach/shared';

// For Expo: toggle via EXPO_PUBLIC_ENV, or __DEV__ flag
const ENVIRONMENT: Environment = __DEV__ ? 'development' : 'production';

export const config = environments[ENVIRONMENT];
export { ENVIRONMENT };
