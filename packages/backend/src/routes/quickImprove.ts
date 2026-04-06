/**
 * Legacy /quickImprove endpoint for the Prompt GPT Chrome extension.
 */
import { Router } from 'express';
import { aiLimiter } from '../config/rateLimit.js';
import { checkUserAccess } from '../middleware/auth.js';
import { callModelWithSchema } from '../services/openai.js';
import { trackUsage } from '../services/usageTracker.js';
import { SYSTEM_PROMPT_QUICK_IMPROVE } from '../prompts/promptGpt.js';
import { QUICK_IMPROVE_RESPONSE_SCHEMA } from '../schemas/promptGptResponse.js';

const router = Router();

router.post('/', aiLimiter, checkUserAccess(true), async (req, res) => {
  try {
    const { prompt, userId } = req.body;
    if (!prompt) return res.status(400).json({ error: "Missing 'prompt'" });
    if (!userId) return res.status(400).json({ error: "Missing 'userId'" });

    const remainingPrompts = await trackUsage(userId);

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT_QUICK_IMPROVE },
      { role: 'user', content: `Original prompt: ${prompt}` },
    ];

    const parsed = await callModelWithSchema({ messages, schema: QUICK_IMPROVE_RESPONSE_SCHEMA });

    res.json({
      type: 'improvedPrompt',
      content: {
        improvedPrompt: parsed.improvedPrompt,
      },
      remainingPrompts,
    });
  } catch (err: any) {
    console.error('Error /quickImprove:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
