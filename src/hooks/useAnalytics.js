import { useCallback } from 'react';

export default function useAnalytics(onEvent) {
  return useCallback(
    (type, payload = {}) => {
      const event = {
        type,
        payload,
        timestamp: Date.now()
      };
      if (onEvent) onEvent(event);
    },
    [onEvent]
  );
}
