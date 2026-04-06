import { describe, it, expect, vi } from 'vitest';

// Mock env config before anything imports it
vi.mock('../config/env.js', () => ({
  env: {
    PORT: 3000,
    OPENAI_API_KEY: 'test-key',
    SUPABASE_URL: 'https://test.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
    STRIPE_SECRET_KEY: '',
    STRIPE_WEBHOOK_SECRET: '',
    STRIPE_PRO_MONTHLY_PRICE_ID: '',
    STRIPE_PRO_YEARLY_PRICE_ID: '',
    STRIPE_STARTER_PRICE_ID: '',
  },
}));

// Mock Supabase before importing app — needs to return thenables for fire-and-forget calls
const mockChain = () => {
  const chain: any = {
    select: () => chain,
    eq: () => chain,
    single: () => Promise.resolve({ data: null, error: null }),
    insert: () => Object.assign(Promise.resolve({ data: null, error: null }), { select: () => chain }),
    update: () => Object.assign(Promise.resolve({ data: null, error: null }), { eq: () => chain }),
    delete: () => Object.assign(Promise.resolve({ data: null, error: null }), { eq: () => chain }),
  };
  return chain;
};

vi.mock('../services/supabase.js', () => ({
  supabase: {
    from: () => mockChain(),
  },
}));

// Mock Stripe
vi.mock('../services/stripe.js', () => ({
  stripe: null,
}));

import { createApp } from '../app.js';
import request from 'supertest';

const app = createApp();

describe('GET /health', () => {
  it('returns status ok with version', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.version).toBe('2.0.0');
    expect(res.body.uptime).toBeTypeOf('number');
  });
});

describe('Missing routes', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/nonexistent');
    expect(res.status).toBe(404);
  });
});

describe('Legacy route registration', () => {
  it('/quickImprove is registered (returns 400 without body, not 404)', async () => {
    const res = await request(app).post('/quickImprove');
    // Should be 400 (missing userId) not 404 (route not found)
    expect(res.status).not.toBe(404);
  });

  it('/guidedRefinement is registered (returns 400 without body, not 404)', async () => {
    const res = await request(app).post('/guidedRefinement');
    expect(res.status).not.toBe(404);
  });

  it('/get-plan is registered (returns 400 without userId, not 404)', async () => {
    const res = await request(app).get('/get-plan');
    expect(res.status).not.toBe(404);
  });
});
