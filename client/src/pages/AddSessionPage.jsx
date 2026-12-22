import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sessionApi } from '../services/api';
import { ArrowLeftIcon } from '../components/Icons';
import SessionForm from '../components/SessionForm';

export default function AddSessionPage() {
  useDocumentTitle('Add Study Session');
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  async function handleCreate(payload) {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors(null);

    try {
      await sessionApi.create(payload);
      navigate('/dashboard', {
        replace: true,
        state: {
          toast: {
            message: `Study session "${payload.topic}" scheduled successfully.`,
            type: 'success',
          },
        },
      });
    } catch (err) {
      setServerError(err.message || 'Could not create study session. Please try again.');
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
          <h1>Add Study Session</h1>
          <p className="page-subtitle">
            Schedule a focused study block with a local date, duration, and in-app reminder time.
          </p>
        </div>
      </header>

      <SessionForm
        submitLabel="Create Study Session"
        cancelTo="/sessions"
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
      />
    </>
  );
}
