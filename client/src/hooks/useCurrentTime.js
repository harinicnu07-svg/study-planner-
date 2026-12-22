import { useEffect, useState } from 'react';

/**
 * Keeps local Date updated on an interval so in-app reminder badges
 * (UPCOMING -> DUE NOW -> OVERDUE) refresh automatically as time advances.
 */
export function useCurrentTime(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);
    return () => window.clearInterval(timerId);
  }, [intervalMs]);

  return now;
}
