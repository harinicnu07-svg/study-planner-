import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLocalDateKey, getLocalTimeValue } from '../utils/dateUtils';
import { AlertCircleIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validateFields(values) {
  const errors = {};

  if (!values.subject.trim()) {
    errors.subject = 'Please enter a subject name (e.g., Data Structures).';
  } else if (values.subject.trim().length > 100) {
    errors.subject = 'Subject cannot exceed 100 characters.';
  }

  if (!values.topic.trim()) {
    errors.topic = 'Please enter the study topic you plan to cover.';
  } else if (values.topic.trim().length > 160) {
    errors.topic = 'Topic cannot exceed 160 characters.';
  }

  if (!DATE_REGEX.test(values.studyDate)) {
    errors.studyDate = 'Please select a valid study date.';
  }

  const durationNum = Number(values.duration);
  if (!values.duration || !Number.isFinite(durationNum) || durationNum <= 0) {
    errors.duration = 'Duration must be greater than 0 minutes.';
  } else if (durationNum > 1440) {
    errors.duration = 'Duration cannot exceed 1440 minutes (24 hours).';
  }

  if (!TIME_REGEX.test(values.reminderTime)) {
    errors.reminderTime = 'Please pick a valid 24-hour reminder time.';
  }

  if (values.status !== 'Pending' && values.status !== 'Completed') {
    errors.status = 'Status must be either Pending or Completed.';
  }

  return errors;
}

export default function SessionForm({
  initialValues,
  submitLabel = 'Save Session',
  cancelTo = '/sessions',
  onSubmit,
  isSubmitting = false,
  serverError = '',
  serverFieldErrors = null,
}) {
  const [values, setValues] = useState(() => ({
    subject: initialValues?.subject || '',
    topic: initialValues?.topic || '',
    studyDate: initialValues?.studyDate || getLocalDateKey(new Date()),
    duration: initialValues?.duration !== undefined ? String(initialValues.duration) : '60',
    reminderTime: initialValues?.reminderTime || getLocalTimeValue(new Date(), 30),
    status: initialValues?.status || 'Pending',
  }));

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  const mergedErrors = { ...(serverFieldErrors || {}), ...errors };

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validation = validateFields(values);
    setErrors((prev) => {
      const next = { ...prev };
      if (validation[field]) {
        next[field] = validation[field];
      } else {
        delete next[field];
      }
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validation = validateFields(values);
    setTouched({
      subject: true,
      topic: true,
      studyDate: true,
      duration: true,
      reminderTime: true,
      status: true,
    });
    setErrors(validation);

    const firstInvalidField = Object.keys(validation)[0];
    if (firstInvalidField) {
      const target = formRef.current?.querySelector(`[name="${firstInvalidField}"]`);
      target?.focus();
      return;
    }

    await onSubmit({
      subject: values.subject.trim(),
      topic: values.topic.trim(),
      studyDate: values.studyDate,
      duration: Math.round(Number(values.duration)),
      reminderTime: values.reminderTime,
      status: values.status,
    });
  }

  const showError = (field) => Boolean(mergedErrors[field] && (touched[field] || serverFieldErrors?.[field]));

  return (
    <form
      ref={formRef}
      className="card form-card"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="session-form-heading"
    >
      <h2 id="session-form-heading" className="visually-hidden">
        Study session details
      </h2>

      {serverError ? (
        <div className="alert alert--error" role="alert" style={{ marginBottom: '1.25rem' }}>
          <AlertCircleIcon size={18} />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="subject" className="field-label">
            Subject <span className="field-required" aria-hidden="true">*</span>
          </label>
          <span id="subject-hint" className="field-hint">
            Course or discipline (e.g., DBMS, Operating Systems).
          </span>
          <input
            id="subject"
            name="subject"
            type="text"
            className={`field-input ${showError('subject') ? 'is-invalid' : ''}`}
            value={values.subject}
            onChange={(e) => handleChange('subject', e.target.value)}
            onBlur={() => handleBlur('subject')}
            placeholder="e.g., Database Systems"
            maxLength={100}
            required
            aria-invalid={showError('subject') ? 'true' : 'false'}
            aria-describedby={showError('subject') ? 'subject-hint subject-error' : 'subject-hint'}
          />
          {showError('subject') ? (
            <span id="subject-error" className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.subject}</span>
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="duration" className="field-label">
            Duration (minutes) <span className="field-required" aria-hidden="true">*</span>
          </label>
          <span id="duration-hint" className="field-hint">
            Enter a positive number between 1 and 1440.
          </span>
          <input
            id="duration"
            name="duration"
            type="number"
            inputMode="numeric"
            min="1"
            max="1440"
            step="1"
            className={`field-input mono-num ${showError('duration') ? 'is-invalid' : ''}`}
            value={values.duration}
            onChange={(e) => handleChange('duration', e.target.value)}
            onBlur={() => handleBlur('duration')}
            placeholder="60"
            required
            aria-invalid={showError('duration') ? 'true' : 'false'}
            aria-describedby={showError('duration') ? 'duration-hint duration-error' : 'duration-hint'}
          />
          {showError('duration') ? (
            <span id="duration-error" className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.duration}</span>
            </span>
          ) : null}
        </div>

        <div className="field form-grid-full">
          <label htmlFor="topic" className="field-label">
            Topic <span className="field-required" aria-hidden="true">*</span>
          </label>
          <span id="topic-hint" className="field-hint">
            Specific chapter, concept, or practice task for this session.
          </span>
          <input
            id="topic"
            name="topic"
            type="text"
            className={`field-input ${showError('topic') ? 'is-invalid' : ''}`}
            value={values.topic}
            onChange={(e) => handleChange('topic', e.target.value)}
            onBlur={() => handleBlur('topic')}
            placeholder="e.g., Normalization (1NF, 2NF, 3NF, BCNF)"
            maxLength={160}
            required
            aria-invalid={showError('topic') ? 'true' : 'false'}
            aria-describedby={showError('topic') ? 'topic-hint topic-error' : 'topic-hint'}
          />
          {showError('topic') ? (
            <span id="topic-error" className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.topic}</span>
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="studyDate" className="field-label">
            Study date <span className="field-required" aria-hidden="true">*</span>
          </label>
          <span id="studyDate-hint" className="field-hint">
            Calendar date in your local time zone.
          </span>
          <input
            id="studyDate"
            name="studyDate"
            type="date"
            className={`field-input mono-num ${showError('studyDate') ? 'is-invalid' : ''}`}
            value={values.studyDate}
            onChange={(e) => handleChange('studyDate', e.target.value)}
            onBlur={() => handleBlur('studyDate')}
            required
            aria-invalid={showError('studyDate') ? 'true' : 'false'}
            aria-describedby={
              showError('studyDate') ? 'studyDate-hint studyDate-error' : 'studyDate-hint'
            }
          />
          {showError('studyDate') ? (
            <span id="studyDate-error" className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.studyDate}</span>
            </span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="reminderTime" className="field-label">
            Reminder time <span className="field-required" aria-hidden="true">*</span>
          </label>
          <span id="reminderTime-hint" className="field-hint">
            Local time when this session becomes Due Now.
          </span>
          <input
            id="reminderTime"
            name="reminderTime"
            type="time"
            className={`field-input mono-num ${showError('reminderTime') ? 'is-invalid' : ''}`}
            value={values.reminderTime}
            onChange={(e) => handleChange('reminderTime', e.target.value)}
            onBlur={() => handleBlur('reminderTime')}
            required
            aria-invalid={showError('reminderTime') ? 'true' : 'false'}
            aria-describedby={
              showError('reminderTime')
                ? 'reminderTime-hint reminderTime-error'
                : 'reminderTime-hint'
            }
          />
          {showError('reminderTime') ? (
            <span id="reminderTime-error" className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.reminderTime}</span>
            </span>
          ) : null}
        </div>

        <fieldset className="form-radio-group form-grid-full">
          <legend className="field-label">
            Completion status <span className="field-required" aria-hidden="true">*</span>
          </legend>
          <div className="form-radio-options">
            <label className="radio-tile">
              <input
                type="radio"
                name="status"
                value="Pending"
                checked={values.status === 'Pending'}
                onChange={(e) => handleChange('status', e.target.value)}
              />
              <span>Pending</span>
            </label>
            <label className="radio-tile">
              <input
                type="radio"
                name="status"
                value="Completed"
                checked={values.status === 'Completed'}
                onChange={(e) => handleChange('status', e.target.value)}
              />
              <span>Completed</span>
            </label>
          </div>
          {showError('status') ? (
            <span className="field-error">
              <AlertCircleIcon size={15} />
              <span>{mergedErrors.status}</span>
            </span>
          ) : null}
        </fieldset>
      </div>

      <div className="form-actions">
        <Link to={cancelTo} className="btn btn--secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? <LoadingSpinner size="sm" light label="Saving…" /> : submitLabel}
        </button>
      </div>
    </form>
  );
}
