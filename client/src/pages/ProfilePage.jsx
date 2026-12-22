import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sessionApi } from '../services/api';
import { calculateDailyProgress, formatMinutes } from '../utils/dateUtils';
import { LogOutIcon, ShieldCheckIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadSummary() {
      try {
        await refreshProfile();
        const data = await sessionApi.getAll({}, controller.signal);
        if (active) {
          setStats(calculateDailyProgress(data.sessions || []));
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSummary();
    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshProfile]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const joinedLabel = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <>
      <header className="page-header">
        <div className="page-header-copy">
          <h1>Profile</h1>
          <p className="page-subtitle">
            View your authenticated account details and overall study progress summary.
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn--danger-ghost" onClick={handleLogout}>
            <LogOutIcon size={17} />
            <span>Log out</span>
          </button>
        </div>
      </header>

      <div className="profile-grid">
        <section className="card profile-identity" aria-label="Account identity">
          <span className="avatar avatar--lg" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>{user?.name}</h2>
            <p className="page-subtitle">{user?.email}</p>
          </div>
          <span className="badge badge--completed" style={{ marginTop: '0.25rem' }}>
            <ShieldCheckIcon size={14} />
            <span>Authenticated via Wizarding Seal (JWT)</span>
          </span>
        </section>

        <section className="card" aria-label="Account details">
          <div className="card-header">
            <h2 className="card-title">Account Information</h2>
          </div>

          <dl className="profile-detail-list">
            <div className="profile-detail-row">
              <dt>Full Name</dt>
              <dd>{user?.name || '—'}</dd>
            </div>
            <div className="profile-detail-row">
              <dt>Email Address</dt>
              <dd>{user?.email || '—'}</dd>
            </div>
            <div className="profile-detail-row">
              <dt>Member Since</dt>
              <dd>{joinedLabel}</dd>
            </div>
            <div className="profile-detail-row">
              <dt>Account ID</dt>
              <dd className="mono-num" style={{ fontSize: '0.84rem' }}>
                {user?.id || '—'}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card" aria-label="All-time study statistics">
        <div className="card-header">
          <div>
            <h2 className="card-title">All-Time Study Summary</h2>
            <p className="card-caption">Calculated directly from your saved MongoDB sessions</p>
          </div>
        </div>

        {isLoading ? (
          <LoadingSpinner label="Loading study summary…" />
        ) : stats ? (
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Total Sessions</span>
              <p className="stat-value">{stats.totalSessions}</p>
              <span className="stat-meta">{formatMinutes(stats.totalScheduledMinutes)} planned</span>
            </div>
            <div className="stat-card stat-card--completed">
              <span className="stat-label">Completed</span>
              <p className="stat-value">{stats.completedSessions}</p>
              <span className="stat-meta">{stats.completionPercentage}% overall rate</span>
            </div>
            <div className="stat-card stat-card--pending">
              <span className="stat-label">Pending</span>
              <p className="stat-value">{stats.pendingSessions}</p>
              <span className="stat-meta">Still to complete</span>
            </div>
            <div className="stat-card stat-card--minutes">
              <span className="stat-label">Completed Minutes</span>
              <p className="stat-value">{stats.totalCompletedMinutes}m</p>
              <span className="stat-meta">{formatMinutes(stats.totalCompletedMinutes)} focused</span>
            </div>
          </div>
        ) : (
          <p className="page-subtitle">Unable to load session statistics right now.</p>
        )}
      </section>
    </>
  );
}
