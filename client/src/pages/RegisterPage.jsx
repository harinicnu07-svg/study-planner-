import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  AlertCircleIcon,
  BellIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  HogwartsCrestIcon,
  ShieldCheckIcon,
  WandIcon,
} from '../components/Icons';
import LoadingSpinner from '../components/LoadingSpinner';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function RegisterPage() {
  useDocumentTitle('Create Account');
  const { register, isAuthenticated, isInitializing } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef(null);

  if (isInitializing) {
    return (
      <div className="full-page-loader">
        <LoadingSpinner label="Checking session…" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function validate(v = values) {
    const errors = {};
    if (!v.name.trim()) {
      errors.name = 'Please enter your full name.';
    } else if (v.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long.';
    } else if (v.name.trim().length > 100) {
      errors.name = 'Name cannot exceed 100 characters.';
    }

    if (!v.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(v.email.trim())) {
      errors.email = 'Enter an email address in the format you@example.com.';
    }

    if (!v.password) {
      errors.password = 'Please create a password.';
    } else if (v.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    if (!v.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (v.confirmPassword !== v.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    return errors;
  }

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const next = validate();
    setFieldErrors((prev) => {
      const updated = { ...prev };
      if (next[field]) updated[field] = next[field];
      else delete updated[field];
      return updated;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    const errors = validate();
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setFieldErrors(errors);

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate('/dashboard', {
        replace: true,
        state: {
          toast: { message: 'Account created! Welcome to Smart Study Planner.', type: 'success' },
        },
      });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please review your details.');
      if (err.errors) {
        setFieldErrors((prev) => ({ ...prev, ...err.errors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isInvalid = (field) => Boolean(touched[field] && fieldErrors[field]);

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="Smart Study Planner benefits">
        <div className="auth-brand-mark">
          <span className="auth-brand-mark-icon" aria-hidden="true">
            <HogwartsCrestIcon size={21} />
          </span>
          <span>Smart Study Planner</span>
        </div>

        <div className="auth-hero">
          <span className="auth-eyebrow">
            <WandIcon size={13} />
            <span>Scholar Enrollment</span>
          </span>
          <h2>Turn term deadlines into a disciplined daily record.</h2>
          <p>
            Establish your private study archive to schedule focused blocks, monitor local-time
            reminders, and review measurable completion progress every day.
          </p>

          <ul className="auth-feature-list">
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <CheckCircleIcon size={16} />
              </span>
              <span>Track total, completed, and pending sessions automatically</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <BellIcon size={16} />
              </span>
              <span>Instant in-app reminder badges synced with your local clock</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheckIcon size={16} />
              </span>
              <span>Passwords hashed securely with bcrypt; zero plaintext storage</span>
            </li>
          </ul>
        </div>

        <div className="auth-preview-strip" aria-hidden="true">
          <div className="auth-preview-stat">
            <strong>100%</strong>
            <span>In-app reminders</span>
          </div>
          <div className="auth-preview-stat">
            <strong>Private</strong>
            <span>Per-user workspace</span>
          </div>
          <div className="auth-preview-stat">
            <strong>CSS-Only</strong>
            <span>Progress rings</span>
          </div>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark-icon" aria-hidden="true">
              <HogwartsCrestIcon size={19} />
            </span>
            <span>Smart Study Planner</span>
          </div>

          <header className="auth-card-header">
            <h1>Create Account</h1>
            <p>Register your private study ledger to begin planning this term.</p>
          </header>

          {serverError ? (
            <div className="alert alert--error" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertCircleIcon size={18} />
              <span>{serverError}</span>
            </div>
          ) : null}

          <form ref={formRef} className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-name" className="field-label">
                Full name <span className="field-required" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                className={`field-input ${isInvalid('name') ? 'is-invalid' : ''}`}
                value={values.name}
                onChange={(e) => handleChange('name', e.target.value)}
                onBlur={() => handleBlur('name')}
                placeholder="Priya Sharma"
                maxLength={100}
                required
                aria-invalid={isInvalid('name') ? 'true' : 'false'}
                aria-describedby={isInvalid('name') ? 'reg-name-error' : undefined}
              />
              {isInvalid('name') ? (
                <span id="reg-name-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.name}</span>
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reg-email" className="field-label">
                Email address <span className="field-required" aria-hidden="true">*</span>
              </label>
              <span id="reg-email-hint" className="field-hint">
                Format: you@example.com
              </span>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
                className={`field-input ${isInvalid('email') ? 'is-invalid' : ''}`}
                value={values.email}
                onChange={(e) => handleChange('email', e.target.value)}
                onBlur={() => handleBlur('email')}
                placeholder="priya@university.edu"
                required
                aria-invalid={isInvalid('email') ? 'true' : 'false'}
                aria-describedby={
                  isInvalid('email') ? 'reg-email-hint reg-email-error' : 'reg-email-hint'
                }
              />
              {isInvalid('email') ? (
                <span id="reg-email-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.email}</span>
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reg-password" className="field-label">
                Password <span className="field-required" aria-hidden="true">*</span>
              </label>
              <span id="reg-password-hint" className="field-hint">
                At least 6 characters.
              </span>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  minLength={6}
                  className={`field-input ${isInvalid('password') ? 'is-invalid' : ''}`}
                  value={values.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                  placeholder="Create a password"
                  required
                  aria-invalid={isInvalid('password') ? 'true' : 'false'}
                  aria-describedby={
                    isInvalid('password')
                      ? 'reg-password-hint reg-password-error'
                      : 'reg-password-hint'
                  }
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
              {isInvalid('password') ? (
                <span id="reg-password-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.password}</span>
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="reg-confirm" className="field-label">
                Confirm password <span className="field-required" aria-hidden="true">*</span>
              </label>
              <div className="password-wrap">
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  className={`field-input ${isInvalid('confirmPassword') ? 'is-invalid' : ''}`}
                  value={values.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                  placeholder="Re-enter your password"
                  required
                  aria-invalid={isInvalid('confirmPassword') ? 'true' : 'false'}
                  aria-describedby={isInvalid('confirmPassword') ? 'reg-confirm-error' : undefined}
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirm}
                  onClick={() => setShowConfirm((prev) => !prev)}
                >
                  {showConfirm ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                </button>
              </div>
              {isInvalid('confirmPassword') ? (
                <span id="reg-confirm-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.confirmPassword}</span>
                </span>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg btn--block"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" light label="Creating account…" />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <footer className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
