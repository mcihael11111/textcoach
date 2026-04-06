import cors from 'cors';

export const corsMiddleware = cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-TextCoach-Source', 'X-Prompt-GPT-Source', 'stripe-signature'],
});
