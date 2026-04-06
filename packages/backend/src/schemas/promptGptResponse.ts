/**
 * Legacy Prompt GPT response schemas.
 * These serve the original Chrome extension (prompt engineering product).
 */

export const GUIDED_REFINEMENT_RESPONSE_SCHEMA = {
  name: 'promptClarification',
  schema: {
    type: 'object',
    properties: {
      type: {
        type: 'string',
        enum: ['question', 'improvedPrompt'],
      },
      content: {
        type: 'object',
      },
    },
    required: ['type', 'content'],
    additionalProperties: false,
  },
};

export const QUICK_IMPROVE_RESPONSE_SCHEMA = {
  name: 'quickImprovePrompt',
  schema: {
    type: 'object',
    properties: {
      improvedPrompt: { type: 'string' },
    },
    required: ['improvedPrompt'],
    additionalProperties: false,
  },
};
