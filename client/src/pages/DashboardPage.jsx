import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCurrentTime } from '../hooks/useCurrentTime';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sessionApi } from '../services/api';
import {
  calculateDailyProgress,
  classifyReminder,
  formatDisplayDate,
  formatMinutes,
  getLocalDateKey,
} from '../utils/dateUtils';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  AlertCircleIcon,
  BellIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  GoldenSnitchIcon,
  HourglassIcon,
  ListChecksIcon,
  PlusIcon,
} from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import ProgressRing from '../components/ProgressRing';
import SessionCard from '../components/SessionCard';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const { showToast } = useOutletContext();
  const now = useCurrentTime(30000);
  const todayKey = getLocalDateKey(now);

  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTodaySessions = useCallback(async (signal) => {
    setError('');
    try {
      const data = await sessionApi.getToday(todayKey, signal);
      setSessions(data.sessions || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || "Failed to load today's study sessions.");
    } finally {
      setIsLoading(false);
    }
  }, [todayKey]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    loadTodaySessions(controller.signal);
    return () => controller.abort();
  }, [loadTodaySessions]);

  const progress = calculateDailyProgress(sessions);

  // Live local-time reminder tallies for today's schedule.
  const reminderCounts = { DUE_NOW: 0, OVERDUE: 0, UPCOMING: 0, COMPLETED: 0 };
  for (const session of sessions) {
    const cls = classifyReminder(session, now);
    if (reminderCounts[cls.key] !== undefined) {
      reminderCounts[cls.key] += 1;
    }
  }

  async function handleToggleStatus(session, nextStatus) {
    setUpdatingId(session.id);
    try {
      const data = await sessionApi.updateStatus(session.id, nextStatus);
      setSessions((prev) => prev.map((item) => (item.id === session.id ? data.session : item)));
      showToast(`"${session.topic}" marked as ${nextStatus}.`);
    } catch (err) {
      showToast(err.message || 'Unable to update session status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!sessionToDelete) return;
    setIsDeleting(true);
    try {
      await sessionApi.remove(sessionToDelete.id);
      setSessions((prev) => prev.filter((item) => item.id !== sessionToDelete.id));
      showToast(`Deleted "${sessionToDelete.topic}".`);
      setSessionToDelete(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete session.', 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : 'Student';
  const greetingHour = now.getHours();
  const greeting =
    greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <header className="page-header">
        <div className="page-header-copy">
          <span className="page-date-pill">
            <CalendarIcon size={14} />
            <span>{formatDisplayDate(todayKey, { weekday: 'long', month: 'long' })}</span>
          </span>
          <h1>
            {greeting}, {firstName}
          </h1>
          <p className="page-subtitle">
            Today&apos;s scheduled study ledger, local reminder status, and completion progress.
          </p>
        </div>

        <div className="page-actions">
          <Link to="/sessions" className="btn btn--secondary">
            View All Sessions
          </Link>
          <Link to="/sessions/new" className="btn btn--primary">
            <PlusIcon size={17} />
            <span>Add Session</span>
          </Link>
        </div>
      </header>

      {error ? (
        <div className="alert alert--error" role="alert">
          <AlertCircleIcon size={18} />
          <span>{error}</span>
          <button
            type="button"
            className="btn btn--sm btn--secondary"
            style={{ marginInlineStart: 'auto' }}
            onClick={() => {
              setIsLoading(true);
              loadTodaySessions();
            }}
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Summary KPI Cards */}
      <section aria-label="Today's summary metrics" className="stats-grid">
        <StatCard
          label="Total Sessions Today"
          value={progress.totalSessions}
          meta={`${formatMinutes(progress.totalScheduledMinutes)} scheduled`}
          icon={<ListChecksIcon size={18} />}
        />
        <StatCard
          label="Completed Sessions"
          value={progress.completedSessions}
          meta={
            progress.totalSessions === 0
              ? 'No sessions scheduled yet'
              : `${progress.completionPercentage}% of today's plan`
          }
          icon={<CheckCircleIcon size={18} />}
          variant="completed"
        />
        <StatCard
          label="Pending Sessions"
          value={progress.pendingSessions}
          meta={
            reminderCounts.DUE_NOW > 0
              ? `${reminderCounts.DUE_NOW} due now`
              : reminderCounts.OVERDUE > 0
                ? `${reminderCounts.OVERDUE} overdue`
                : 'On schedule'
          }
          icon={<ClockIcon size={18} />}
          variant="pending"
        />
        <StatCard
          label="Completed Minutes"
          value={`${progress.totalCompletedMinutes}m`}
          meta={formatMinutes(progress.totalCompletedMinutes)}
          icon={<HourglassIcon size={18} />}
          variant="minutes"
        />
      </section>

      {/* Daily Progress Tracker + Reminder Status Overview */}
      <section className="dashboard-grid" aria-label="Daily progress and reminders">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Daily Progress Tracker</h2>
              <p className="card-caption">Live completion status for today&apos;s sessions</p>
            </div>
            <span className="badge badge--upcoming mono-num" style={{ gap: '0.45rem' }}>
              <GoldenSnitchIcon size={18} />
              <span>{progress.completedSessions} / {progress.totalSessions} Done</span>
            </span>
          </div>

          <div className="progress-tracker-body">
            <ProgressRing value={progress.completionPercentage} label="Today" size={140} />

            <div className="progress-details">
              <div>
                <div className="progress-metric-row" style={{ marginBottom: '0.35rem' }}>
                  <span>Completion rate</span>
                  <strong>{progress.completionPercentage}%</strong>
                </div>
                <ProgressBar
                  value={progress.completionPercentage}
                  max={100}
                  label={`Today's study session completion: ${progress.completionPercentage}%`}
                />
              </div>

              <div>
                <div className="progress-metric-row" style={{ marginBottom: '0.35rem' }}>
                  <span>Study minutes completed</span>
                  <strong>
                    {progress.totalCompletedMinutes} / {progress.totalScheduledMinutes} min
                  </strong>
                </div>
                <ProgressBar
                  value={progress.totalCompletedMinutes}
                  max={progress.totalScheduledMinutes || 1}
                  variant="success"
                  label={`Completed study minutes: ${progress.totalCompletedMinutes} of ${progress.totalScheduledMinutes}`}
                />
              </div>

              <p className="progress-formula-note">
                Formula: ({progress.completedSessions} ÷ {progress.totalSessions || 0}) × 100 ={' '}
                <strong className="mono-num">{progress.completionPercentage}%</strong>
                {progress.totalSessions === 0 ? ' (0% safely returned when no sessions exist)' : ''}
              </p>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">In-App Reminder Status</h2>
              <p className="card-caption">Classified using your local date and time</p>
            </div>
          </div>

          <ul className="reminder-summary-list">
            <li className="reminder-summary-row">
              <span className="badge badge--due-now">
                <span className="pulse-dot" aria-hidden="true" />
                <span>Due Now</span>
              </span>
              <span className="reminder-summary-count">{reminderCounts.DUE_NOW}</span>
            </li>
            <li className="reminder-summary-row">
              <span className="badge badge--overdue">
                <AlertCircleIcon size={13} />
                <span>Overdue</span>
              </span>
              <span className="reminder-summary-count">{reminderCounts.OVERDUE}</span>
            </li>
            <li className="reminder-summary-row">
              <span className="badge badge--upcoming">
                <BellIcon size={13} />
                <span>Upcoming</span>
              </span>
              <span className="reminder-summary-count">{reminderCounts.UPCOMING}</span>
            </li>
            <li className="reminder-summary-row">
              <span className="badge badge--completed">
                <CheckCircleIcon size={13} />
                <span>Completed</span>
              </span>
              <span className="reminder-summary-count">{reminderCounts.COMPLETED}</span>
            </li>
          </ul>

          <p className="reminder-clock-note">
            <ClockIcon size={14} />
            <span className="tabular">
              Local clock: {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} —
              updates automatically.
            </span>
          </p>
        </article>
      </section>

      {/* Today's Study Schedule */}
      <section className="card" aria-labelledby="today-schedule-heading">
        <div className="card-header">
          <div>
            <h2 id="today-schedule-heading" className="card-title">
              Today&apos;s Study Schedule
            </h2>
            <p className="card-caption">
              Sessions scheduled for {formatDisplayDate(todayKey)} sorted by reminder time
            </p>
          </div>
          <Link to="/sessions/new" className="btn btn--sm btn--primary">
            <PlusIcon size={15} />
            <span>Quick Add</span>
          </Link>
        </div>

        {isLoading ? (
          <div style={{ padding: '2.5rem 0', textAlign: 'center' }}>
            <LoadingSpinner label="Loading today's study sessions…" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">
              <CalendarIcon size={26} />
            </span>
            <h3>No study sessions scheduled for today</h3>
            <p>
              Begin today&apos;s study ledger by adding a session with a subject, target duration,
              and local reminder time.
            </p>
            <Link to="/sessions/new" className="btn btn--primary" style={{ marginTop: '0.5rem' }}>
              <PlusIcon size={17} />
              <span>Add Your First Session</span>
            </Link>
          </div>
        ) : (
          <ul className="session-list">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                now={now}
                showDate={false}
                isUpdating={updatingId === session.id}
                onToggleStatus={handleToggleStatus}
                onRequestDelete={setSessionToDelete}
              />
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(sessionToDelete)}
        title="Delete study session?"
        message={
          sessionToDelete
            ? `Are you sure you want to permanently delete "${sessionToDelete.topic}" (${sessionToDelete.subject})? This action cannot be undone.`
            : ''
        }
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setSessionToDelete(null);
        }}
      />
    </>
  );
}
