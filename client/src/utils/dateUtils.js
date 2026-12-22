const DATE_KEY_REGEX = /^(\d{4})-(\d{2})-(\d{2})/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function pad(num) {
  return String(num).padStart(2, '0');
}

/**
 * Returns today's calendar date in the user's LOCAL time zone as "YYYY-MM-DD".
 */
export function getLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Extracts a location-agnostic "YYYY-MM-DD" calendar date key from a session object
 * or date string without triggering UTC-to-local day shifts.
 */
export function getSessionDateKey(sessionOrDate) {
  if (!sessionOrDate) {
    return '';
  }

  if (typeof sessionOrDate === 'object' && typeof sessionOrDate.dateKey === 'string') {
    if (DATE_KEY_REGEX.test(sessionOrDate.dateKey)) {
      return sessionOrDate.dateKey.slice(0, 10);
    }
  }

  const raw =
    typeof sessionOrDate === 'object' ? sessionOrDate.studyDate || '' : String(sessionOrDate);

  const match = String(raw).match(DATE_KEY_REGEX);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
}

/**
 * Creates a LOCAL Date object from a "YYYY-MM-DD" string (and optional "HH:mm").
 * Never relies on Date.parse("YYYY-MM-DD") which interprets dates as UTC midnight.
 */
export function buildLocalDate(dateKey, timeStr = '00:00') {
  const match = String(dateKey || '').match(DATE_KEY_REGEX);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  let hour = 0;
  let minute = 0;
  if (typeof timeStr === 'string' && TIME_REGEX.test(timeStr.trim())) {
    const [h, m] = timeStr.trim().split(':').map(Number);
    hour = h;
    minute = m;
  }

  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

/**
 * Formats "YYYY-MM-DD" into a readable local date, e.g., "Tuesday, Dec 22, 2026".
 */
export function formatDisplayDate(dateKey, options = {}) {
  const localDate = buildLocalDate(dateKey);
  if (!localDate) {
    return 'Invalid date';
  }
  return localDate.toLocaleDateString(undefined, {
    weekday: options.weekday ?? 'short',
    year: 'numeric',
    month: options.month ?? 'short',
    day: 'numeric',
  });
}

/**
 * Formats 24-hour "HH:mm" into a clear local 12-hour string, e.g., "06:30 PM".
 */
export function formatTime12Hour(timeStr) {
  if (typeof timeStr !== 'string' || !TIME_REGEX.test(timeStr.trim())) {
    return timeStr || '--:--';
  }
  const [hour, minute] = timeStr.trim().split(':').map(Number);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${pad(minute)} ${suffix}`;
}

export function formatMinutes(totalMinutes) {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  if (mins < 60) {
    return `${mins} min`;
  }
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return remaining === 0 ? `${hours}h` : `${hours}h ${remaining}m`;
}

/**
 * Returns the current local time as "HH:mm" (useful as form default).
 */
export function getLocalTimeValue(date = new Date(), offsetMinutes = 0) {
  const shifted = new Date(date.getTime() + offsetMinutes * 60000);
  return `${pad(shifted.getHours())}:${pad(shifted.getMinutes())}`;
}

/**
 * Classifies a study session's in-app reminder status using consistent LOCAL date/time.
 *
 * Rules:
 * - COMPLETED: Session status is "Completed".
 * - OVERDUE:   Session is Pending and scheduled date is before today, OR scheduled today
 *              and reminder start + session duration window has passed.
 * - DUE NOW:   Session is Pending, scheduled today, and current local time is within
 *              [reminderTime, reminderTime + max(duration, 1) minutes).
 * - UPCOMING:  Session is Pending and reminder time has not arrived yet.
 */
export function classifyReminder(session, now = new Date()) {
  if (session?.status === 'Completed') {
    return {
      key: 'COMPLETED',
      label: 'Completed',
      variant: 'completed',
      description: 'Session marked as completed.',
    };
  }

  const sessionDateKey = getSessionDateKey(session);
  const todayKey = getLocalDateKey(now);

  if (!sessionDateKey) {
    return {
      key: 'UPCOMING',
      label: 'Upcoming',
      variant: 'upcoming',
      description: 'Reminder scheduled.',
    };
  }

  if (sessionDateKey < todayKey) {
    return {
      key: 'OVERDUE',
      label: 'Overdue',
      variant: 'overdue',
      description: `Scheduled on ${formatDisplayDate(sessionDateKey)}.`,
    };
  }

  if (sessionDateKey > todayKey) {
    return {
      key: 'UPCOMING',
      label: 'Upcoming',
      variant: 'upcoming',
      description: `Scheduled for ${formatDisplayDate(sessionDateKey)}.`,
    };
  }

  // Same calendar day (local time): compare minutes since local midnight.
  const timeStr = typeof session?.reminderTime === 'string' ? session.reminderTime.trim() : '';
  if (!TIME_REGEX.test(timeStr)) {
    return {
      key: 'UPCOMING',
      label: 'Upcoming',
      variant: 'upcoming',
      description: 'Scheduled today.',
    };
  }

  const [remHour, remMin] = timeStr.split(':').map(Number);
  const reminderMinutes = remHour * 60 + remMin;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const durationMinutes = Math.max(1, Number(session?.duration) || 30);
  const windowEndMinutes = reminderMinutes + durationMinutes;

  if (nowMinutes < reminderMinutes) {
    const minsLeft = reminderMinutes - nowMinutes;
    return {
      key: 'UPCOMING',
      label: 'Upcoming',
      variant: 'upcoming',
      description: `Starts in ${formatMinutes(minsLeft)}.`,
    };
  }

  if (nowMinutes >= reminderMinutes && nowMinutes < windowEndMinutes) {
    return {
      key: 'DUE_NOW',
      label: 'Due Now',
      variant: 'due-now',
      description: 'Reminder time has arrived — time to study.',
    };
  }

  return {
    key: 'OVERDUE',
    label: 'Overdue',
    variant: 'overdue',
    description: `Reminder time (${formatTime12Hour(timeStr)}) has passed.`,
  };
}

/**
 * Calculates daily progress stats safely (handles 0 sessions without NaN/division by zero).
 */
export function calculateDailyProgress(sessions = []) {
  const totalSessions = sessions.length;
  let completedSessions = 0;
  let totalCompletedMinutes = 0;
  let totalScheduledMinutes = 0;

  for (const session of sessions) {
    const duration = Number(session.duration) || 0;
    totalScheduledMinutes += duration;
    if (session.status === 'Completed') {
      completedSessions += 1;
      totalCompletedMinutes += duration;
    }
  }

  const pendingSessions = totalSessions - completedSessions;
  const completionPercentage =
    totalSessions === 0 ? 0 : Math.round((completedSessions / totalSessions) * 1000) / 10;

  return {
    totalSessions,
    completedSessions,
    pendingSessions,
    totalCompletedMinutes,
    totalScheduledMinutes,
    completionPercentage,
  };
}
