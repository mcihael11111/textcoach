// ─── API hook — wraps shared API client with Chrome extension auth ──
import { useCallback, useRef, useEffect } from 'react';
import { createApiClient, ApiError, type ApiClient } from '@textcoach/shared';

export type { ApiError };

function sendMessage<T = unknown>(
  type: string,
  payload?: Record<string, unknown>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, ...payload }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(response as T);
      }
    });
  });
}

export function useApi() {
  const clientRef = useRef<ApiClient | null>(null);

  useEffect(() => {
    sendMessage<{ apiUrl: string }>('getConfig')
      .then(({ apiUrl }) => {
        clientRef.current = createApiClient({
          baseUrl: apiUrl,
          source: 'chrome-extension',
        });
      })
      .catch(() => {});
  }, []);

  const getClient = useCallback((): ApiClient => {
    if (!clientRef.current) throw new Error('API not initialized');
    return clientRef.current;
  }, []);

  const getUserId = useCallback(async (): Promise<string> => {
    const result = await sendMessage<{ userId: string | null }>('getUserId');
    if (!result.userId) throw new Error('Not authenticated');
    return result.userId;
  }, []);

  // ── Quick Suggest ───────────────────────────────────────────────
  const quickSuggest = useCallback(
    async (conversation: string, platform?: string) => {
      const userId = await getUserId();
      return getClient().quickSuggest({ conversation, userId, platform });
    },
    [getUserId, getClient],
  );

  // ── Coach Mode: start ──────────────────────────────────────────
  const startCoach = useCallback(
    async (conversation: string, platform?: string) => {
      const userId = await getUserId();
      return getClient().startCoach({ conversation, userId, platform });
    },
    [getUserId, getClient],
  );

  // ── Coach Mode: submit answer ──────────────────────────────────
  const submitAnswer = useCallback(
    async (conversationId: string, answer: string) => {
      const userId = await getUserId();
      return getClient().submitAnswer({ conversationId, answer, userId });
    },
    [getUserId, getClient],
  );

  // ── Coach Mode: undo answer ────────────────────────────────────
  const undoAnswer = useCallback(
    async (conversationId: string) => {
      return getClient().undoAnswer({ conversationId });
    },
    [getClient],
  );

  // ── Remaining suggestions ─────────────────────────────────────
  const getRemaining = useCallback(async (): Promise<number> => {
    const userId = await getUserId();
    const res = await getClient().getRemaining(userId);
    return res.remaining ?? 0;
  }, [getUserId, getClient]);

  // ── Current plan ───────────────────────────────────────────────
  const getPlan = useCallback(async () => {
    const userId = await getUserId();
    return getClient().getPlan(userId);
  }, [getUserId, getClient]);

  return {
    quickSuggest,
    startCoach,
    submitAnswer,
    undoAnswer,
    getRemaining,
    getPlan,
  };
}
