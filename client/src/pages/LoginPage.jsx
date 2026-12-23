import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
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

export default function LoginPage() {
  useDocumentTitle('Sign In');
  const { login, isAuthenticated, isInitializing, authNotice, dismissNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  function validate(nextEmail = email, nextPassword = password) {
    const errors = {};
    if (!nextEmail.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(nextEmail.trim())) {
      errors.email = 'Enter an email address in the format you@example.com.';
    }

    if (!nextPassword) {
      errors.password = 'Please enter your password.';
    }
    return errors;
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
    dismissNotice();

    const errors = validate();
    setTouched({ email: true, password: true });
    setFieldErrors(errors);

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const emailInvalid = Boolean(touched.email && fieldErrors.email);
  const passwordInvalid = Boolean(touched.password && fieldErrors.password);

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="Smart Study Planner overview">
        <div className="auth-brand-mark">
          <span className="auth-brand-mark-icon" aria-hidden="true">
            <HogwartsCrestIcon size={21} />
          </span>
          <span>Smart Study Planner</span>
        </div>

        <div className="auth-hero">
          <span className="auth-eyebrow">
            <WandIcon size={13} />
            <span>Hogwarts Archive Edition</span>
          </span>
          <h2>Structure every study term with quiet academic mastery.</h2>
          <p>
            Organize coursework inside a serene, candlelit study ledger. Track local-time
            reminders across all four house indicators and measure daily completion with precision.
          </p>

          <ul className="auth-feature-list">
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <BellIcon size={16} />
              </span>
              <span>Real-time local reminder alerts: Upcoming, Due Now, Overdue, Completed</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <CheckCircleIcon size={16} />
              </span>
              <span>Daily completion tracker with completed minutes and goal percentages</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheckIcon size={16} />
              </span>
              <span>Private study plans protected by JWT and bcrypt password hashing</span>
            </li>
          </ul>
        </div>

        <div className="auth-preview-strip" aria-hidden="true">
          <div className="auth-preview-stat">
            <strong>Local-Time</strong>
            <span>Zero UTC drift</span>
          </div>
          <div className="auth-preview-stat">
            <strong>REST API</strong>
            <span>MongoDB + Express</span>
          </div>
          <div className="auth-preview-stat">
            <strong>JWT Auth</strong>
            <span>Owner-scoped data</span>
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
            <h1>Scholar Sign In</h1>
            <p>Enter your credentials to open your personal study ledger.</p>
          </header>

          {authNotice ? (
            <div className="alert alert--warning" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertCircleIcon size={18} />
              <span>{authNotice}</span>
            </div>
          ) : null}

          {serverError ? (
            <div className="alert alert--error" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertCircleIcon size={18} />
              <span>{serverError}</span>
            </div>
          ) : null}

          <form ref={formRef} className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email" className="field-label">
                Email address <span className="field-required" aria-hidden="true">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
                className={`field-input ${emailInvalid ? 'is-invalid' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.email;
                      return next;
                    });
                  }
                }}
                onBlur={() => handleBlur('email')}
                placeholder="you@university.edu"
                required
                aria-invalid={emailInvalid ? 'true' : 'false'}
                aria-describedby={emailInvalid ? 'login-email-error' : undefined}
              />
              {emailInvalid ? (
                <span id="login-email-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.email}</span>
                </span>
              ) : null}
            </div>

            <div className="field">
              <label htmlFor="login-password" className="field-label">
                Password <span className="field-required" aria-hidden="true">*</span>
              </label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  className={`field-input ${passwordInvalid ? 'is-invalid' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.password;
                        return next;
                      });
                    }
                  }}
                  onBlur={() => handleBlur('password')}
                  placeholder="Enter your password"
                  required
                  aria-invalid={passwordInvalid ? 'true' : 'false'}
                  aria-describedby={passwordInvalid ? 'login-password-error' : undefined}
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
              {passwordInvalid ? (
                <span id="login-password-error" className="field-error">
                  <AlertCircleIcon size={15} />
                  <span>{fieldErrors.password}</span>
                </span>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg btn--block"
              disabled={isSubmitting}
            >
              {isSubmitting ? <LoadingSpinner size="sm" light label="Signing in…" /> : 'Sign In'}
            </button>
          </form>

          <footer className="auth-footer">
            New to Smart Study Planner? <Link to="/register">Create an account</Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
