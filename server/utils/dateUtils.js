const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function pad(num) {
  return String(num).padStart(2, '0');
}

function getLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function isValidCalendarDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const test = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return (
    test.getUTCFullYear() === year &&
    test.getUTCMonth() === month - 1 &&
    test.getUTCDate() === day
  );
}

/**
 * Parses a calendar date string ("YYYY-MM-DD") or ISO date string safely
 * and stores it at 12:00:00 UTC so timezone offsets never shift the day.
 */
function parseStudyDate(input) {
  if (!input) {
    return null;
  }

  const raw = typeof input === 'string' ? input.trim() : input instanceof Date ? input.toISOString() : '';
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!isValidCalendarDate(year, month, day)) {
    return null;
  }

  // If caller provided a plain YYYY-MM-DD string, ensure nothing invalid trails it.
  if (raw.length === 10 && !DATE_KEY_REGEX.test(raw)) {
    return null;
  }

  return {
    dateKey: `${match[1]}-${match[2]}-${match[3]}`,
    date: new Date(Date.UTC(year, month - 1, day, 12, 0, 0)),
  };
}

function formatDateKeyFromStored(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function getUtcDayBounds(dateKey) {
  const parsed = parseStudyDate(dateKey);
  if (!parsed) {
    return null;
  }
  const [year, month, day] = parsed.dateKey.split('-').map(Number);
  return {
    dateKey: parsed.dateKey,
    start: new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0)),
    end: new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999)),
  };
}

function isValidReminderTime(value) {
  return typeof value === 'string' && TIME_REGEX.test(value.trim());
}

function calculateDailySummary(sessions, dateKey) {
  const totalSessions = sessions.length;
  let completedSessions = 0;
  let totalCompletedMinutes = 0;
  let totalScheduledMinutes = 0;

  for (const session of sessions) {
    const minutes = Number(session.duration) || 0;
    totalScheduledMinutes += minutes;
    if (session.status === 'Completed') {
      completedSessions += 1;
      totalCompletedMinutes += minutes;
    }
  }

  const pendingSessions = totalSessions - completedSessions;
  const completionPercentage =
    totalSessions === 0 ? 0 : Math.round((completedSessions / totalSessions) * 1000) / 10;

  return {
    date: dateKey,
    totalSessions,
    completedSessions,
    pendingSessions,
    totalCompletedMinutes,
    totalScheduledMinutes,
    completionPercentage,
  };
}

module.exports = {
  DATE_KEY_REGEX,
  TIME_REGEX,
  getLocalDateKey,
  parseStudyDate,
  formatDateKeyFromStored,
  getUtcDayBounds,
  isValidReminderTime,
  calculateDailySummary,
};
