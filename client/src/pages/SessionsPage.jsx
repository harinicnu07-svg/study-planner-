import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useCurrentTime } from '../hooks/useCurrentTime';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sessionApi } from '../services/api';
import { classifyReminder, formatMinutes } from '../utils/dateUtils';
import ConfirmDialog from '../components/ConfirmDialog';
import { AlertCircleIcon, CalendarIcon, PlusIcon, SearchIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import SessionCard from '../components/SessionCard';

const STATUS_FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Completed', label: 'Completed' },
  { key: 'DUE_NOW', label: 'Due Now' },
  { key: 'OVERDUE', label: 'Overdue' },
  { key: 'UPCOMING', label: 'Upcoming' },
];

export default function SessionsPage() {
  useDocumentTitle('My Study Sessions');
  const { showToast } = useOutletContext();
  const now = useCurrentTime(30000);

  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadSessions = useCallback(async (signal) => {
    setError('');
    try {
      const data = await sessionApi.getAll({}, signal);
      setSessions(data.sessions || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Unable to load your study sessions.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    loadSessions(controller.signal);
    return () => controller.abort();
  }, [loadSessions]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSessions = sessions.filter((session) => {
    if (normalizedQuery) {
      const haystack = `${session.subject} ${session.topic}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'Pending' || activeFilter === 'Completed') {
      return session.status === activeFilter;
    }

    const reminder = classifyReminder(session, now);
    return reminder.key === activeFilter;
  });

  const totalMinutes = filteredSessions.reduce((acc, s) => acc + (Number(s.duration) || 0), 0);

  async function handleToggleStatus(session, nextStatus) {
    setUpdatingId(session.id);
    try {
      const data = await sessionApi.updateStatus(session.id, nextStatus);
      setSessions((prev) => prev.map((item) => (item.id === session.id ? data.session : item)));
      showToast(`"${session.topic}" marked as ${nextStatus}.`);
    } catch (err) {
      showToast(err.message || 'Could not update completion status.', 'error');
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
      showToast(err.message || 'Could not delete study session.', 'error');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <header className="page-header">
        <div className="page-header-copy">
          <h1>My Study Sessions</h1>
          <p className="page-subtitle">
            Archive of all scheduled sessions — search, filter, update status, or revise entries.
          </p>
        </div>

        <div className="page-actions">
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
              loadSessions();
            }}
          >
            Retry
          </button>
        </div>
      ) : null}

      <section className="card" aria-label="Session filters and list">
        <div className="toolbar" style={{ marginBottom: '1.25rem' }}>
          <search className="toolbar-search">
            <label htmlFor="session-search" className="visually-hidden">
              Search sessions by subject or topic
            </label>
            <SearchIcon size={17} />
            <input
              id="session-search"
              type="search"
              className="field-input"
              placeholder="Search by subject or topic…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </search>

          <div className="filter-pills" role="group" aria-label="Filter sessions">
            {STATUS_FILTERS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className="filter-pill"
                aria-pressed={activeFilter === key}
                onClick={() => setActiveFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <p className="card-caption tabular">
            Showing <strong>{filteredSessions.length}</strong> of{' '}
            <strong>{sessions.length}</strong> session{sessions.length === 1 ? '' : 's'} (
            {formatMinutes(totalMinutes)} total)
          </p>
        </div>

        {isLoading ? (
          <div style={{ padding: '2.5rem 0', textAlign: 'center' }}>
            <LoadingSpinner label="Loading all study sessions…" />
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">
              <CalendarIcon size={26} />
            </span>
            {sessions.length === 0 ? (
              <>
                <h3>No study sessions yet</h3>
                <p>
                  Create your first study session to organize subjects, set reminder times, and
                  start tracking your progress.
                </p>
                <Link to="/sessions/new" className="btn btn--primary" style={{ marginTop: '0.5rem' }}>
                  <PlusIcon size={17} />
                  <span>Add Study Session</span>
                </Link>
              </>
            ) : (
              <>
                <h3>No matching sessions</h3>
                <p>Try clearing your search term or switching to a different status filter.</p>
                <button
                  type="button"
                  className="btn btn--secondary"
                  style={{ marginTop: '0.5rem' }}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('ALL');
                  }}
                >
                  Reset Filters
                </button>
              </>
            )}
          </div>
        ) : (
          <ul className="session-list">
            {filteredSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                now={now}
                showDate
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
