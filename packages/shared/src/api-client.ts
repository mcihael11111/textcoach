/**
 * Shared API client for all TextCoach frontends.
 *
 * Usage:
 *   import { createApiClient } from '@textcoach/shared';
 *   const api = createApiClient({ baseUrl: config.API_URL, source: 'mobile' });
 *   const result = await api.quickSuggest({ conversation, userId });
 */
import type {
  QuickSuggestRequest,
  QuickSuggestApiResponse,
  CoachRequest,
  CoachStartApiResponse,
  AnswerRequest,
  CoachAnswerApiResponse,
  UndoAnswerRequest,
  RemainingApiResponse,
  PlanApiResponse,
} from './types/api.js';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  source: string; // e.g. 'mobile', 'chrome-extension', 'vscode'
  getAuthHeader?: () => string | undefined; // Optional Bearer token
}

export function createApiClient(config: ApiClientConfig) {
  async function apiFetch<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-TextCoach-Source': config.source,
    };

    const authHeader = config.getAuthHeader?.();
    if (authHeader) {
      headers['Authorization'] = authHeader;
    }

    const response = await fetch(`${config.baseUrl}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body != null ? JSON.stringify(options.body) : undefined,
    });

    const data = await response.json().catch(() => ({ error: 'Request failed' }));

    if (!response.ok) {
      throw new ApiError(
        data.error || `HTTP ${response.status}`,
        response.status,
        data,
      );
    }

    return data as T;
  }

  return {
    quickSuggest(req: QuickSuggestRequest) {
      return apiFetch<QuickSuggestApiResponse>('/quick-suggest', {
        method: 'POST',
        body: req,
      });
    },

    startCoach(req: CoachRequest) {
      return apiFetch<CoachStartApiResponse>('/coach', {
        method: 'POST',
        body: req,
      });
    },

    submitAnswer(req: AnswerRequest) {
      return apiFetch<CoachAnswerApiResponse>('/answer', {
        method: 'POST',
        body: req,
      });
    },

    undoAnswer(req: UndoAnswerRequest) {
      return apiFetch<CoachAnswerApiResponse>('/undo-answer', {
        method: 'POST',
        body: req,
      });
    },

    getRemaining(userId: string) {
      return apiFetch<RemainingApiResponse>(`/remaining-prompts?userId=${userId}`);
    },

    getPlan(userId: string) {
      return apiFetch<PlanApiResponse>(`/remaining-prompts/plan?userId=${userId}`);
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
