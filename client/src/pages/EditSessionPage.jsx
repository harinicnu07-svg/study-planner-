import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sessionApi } from '../services/api';
import { getSessionDateKey } from '../utils/dateUtils';
import { AlertCircleIcon, ArrowLeftIcon } from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';
import SessionForm from '../components/SessionForm';

export default function EditSessionPage() {
  useDocumentTitle('Edit Study Session');
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchSession() {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await sessionApi.getById(id, controller.signal);
        if (active) {
          setSession(data.session);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) {
          setLoadError(err.message || 'Could not load this study session.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchSession();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  async function handleUpdate(payload) {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors(null);

    try {
      await sessionApi.update(id, payload);
      navigate('/sessions', {
        replace: true,
        state: {
          toast: {
            message: `Updated "${payload.topic}" successfully.`,
            type: 'success',
          },
        },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to save changes. Please try again.');
      if (err.errors) {
        setServerFieldErrors(err.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <header className="page-header">
        <div className="page-header-copy">
          <Link
            to="/sessions"
            className="btn btn--ghost btn--sm"
            style={{ alignSelf: 'flex-start', paddingInline: 0 }}
          >
            <ArrowLeftIcon size={16} />
            <span>Back to My Study Sessions</span>
          </Link>
          <h1>Edit Study Session</h1>
          <p className="page-subtitle">
            Revise the subject, topic, schedule, reminder time, or completion status.
          </p>
        </div>
      </header>

      {isLoading ? (
        <div className="card" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
          <LoadingSpinner label="Loading study session details…" />
        </div>
      ) : loadError ? (
        <div className="card">
          <div className="alert alert--error" role="alert">
            <AlertCircleIcon size={18} />
            <span>{loadError}</span>
          </div>
          <div style={{ marginTop: '1.25rem' }}>
            <Link to="/sessions" className="btn btn--secondary">
              Return to My Study Sessions
            </Link>
          </div>
        </div>
      ) : (
        <SessionForm
          initialValues={{
            subject: session.subject,
            topic: session.topic,
            studyDate: getSessionDateKey(session),
            duration: session.duration,
            reminderTime: session.reminderTime,
            status: session.status,
          }}
          submitLabel="Save Changes"
          cancelTo="/sessions"
          onSubmit={handleUpdate}
          isSubmitting={isSubmitting}
          serverError={serverError}
          serverFieldErrors={serverFieldErrors}
        />
      )}
    </>
  );
}
