/**
 * Legacy /guidedRefinement endpoint for the Prompt GPT Chrome extension.
 */
import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { aiLimiter } from '../config/rateLimit.js';
import { checkUserAccess } from '../middleware/auth.js';
import { callModelWithSchema } from '../services/openai.js';
import { createConversation } from '../services/conversationStore.js';
import { SYSTEM_PROMPT_GUIDED_REFINEMENT } from '../prompts/promptGpt.js';
import { GUIDED_REFINEMENT_RESPONSE_SCHEMA } from '../schemas/promptGptResponse.js';

const router = Router();

router.post('/', aiLimiter, checkUserAccess(true), async (req, res) => {
  try {
    const { prompt, userId } = req.body;
    if (!prompt) return res.status(400).json({ error: "Missing 'prompt'" });
    if (!userId) return res.status(400).json({ error: "Missing 'userId'" });

    const conversationId = uuidv4();

    const messages: { role: string; content: string }[] = [
      { role: 'system', content: SYSTEM_PROMPT_GUIDED_REFINEMENT },
      { role: 'user', content: `Original prompt: ${prompt}` },
    ];

    const parsed = await callModelWithSchema({ messages, schema: GUIDED_REFINEMENT_RESPONSE_SCHEMA });

    await createConversation(conversationId, {
      originalConversation: prompt,
      messages: [...messages, { role: 'assistant', content: JSON.stringify(parsed) }] as any,
      questionsAsked: 1,
      freeTextUsed: 0,
      userId,
    });

    res.json({
      conversationId,
      ...parsed,
    });
  } catch (err: any) {
    console.error('Error /guidedRefinement:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
