import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, Eye, EyeOff, LogOut } from 'lucide-react';
import { IMAGES } from '../config/images';
import './AccountPage.css';

const CUSTOMER_STORAGE_KEY = 'agamagil_customer_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordChecks(pwd) {
  return [
    { key: 'len', label: '8-25 characters only', met: pwd.length >= 8 && pwd.length <= 25 },
    { key: 'num', label: '1 number', met: /\d/.test(pwd) },
    { key: 'upper', label: '1 uppercase', met: /[A-Z]/.test(pwd) },
    { key: 'lower', label: '1 lowercase', met: /[a-z]/.test(pwd) },
    { key: 'spaces', label: 'No spaces', met: pwd.length > 0 ? !/\s/.test(pwd) : true },
  ];
}

export default function AccountPage() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dob, setDob] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetError, setResetError] = useState('');

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const trimmedEmail = email.trim();
  const isEmailValid = EMAIL_REGEX.test(trimmedEmail);
  const showEmailError = (touched.email || submittedAttempt) && !isEmailValid;
  const showEmailValid = trimmedEmail.length > 0 && isEmailValid;

  const isNameValid = name.trim().length > 0;
  const showNameError = mode === 'register' && (touched.name || submittedAttempt) && !isNameValid;

  const passwordChecks = getPasswordChecks(password);
  const isPasswordValid = passwordChecks.every((c) => c.met) && password.length >= 8;
  const showPasswordRules = mode !== 'forgot' && (touched.password || submittedAttempt || password.length > 0);
  const showPasswordErrorBorder = mode !== 'forgot' && (touched.password || submittedAttempt) && !isPasswordValid;
  const showPasswordValidBorder = mode !== 'forgot' && password.length > 0 && isPasswordValid;

  const isConfirmValid = confirmPassword.length > 0 && confirmPassword === password;
  const showConfirmError =
    mode === 'register' && (touched.confirmPassword || submittedAttempt) && !isConfirmValid;
  const showConfirmValid = mode === 'register' && isConfirmValid;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setTouched({ name: false, email: false, password: false, confirmPassword: false });
    setSubmittedAttempt(false);
    setStatusMessage('');
    setResetError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmittedAttempt(true);
    setStatusMessage('');
    setResetError('');

    if (mode === 'register' && !isNameValid) return;
    if (!isEmailValid) return;
    if (mode !== 'forgot' && !isPasswordValid) return;
    if (mode === 'register' && !isConfirmValid) return;

    if (mode === 'login' || mode === 'register') {
      const userData = {
        email: trimmedEmail,
        name: name.trim() || trimmedEmail.split('@')[0],
        dob: mode === 'register' ? dob || '' : '',
      };
      try {
        localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(userData));
      } catch {
        // ignore
      }
      setCustomer(userData);
      navigate('/', { replace: true });
    } else {
      setSendingReset(true);
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmedEmail }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setResetError(
            data.error ||
              'SMTP mail server is not configured yet. Add SMTP_USER and SMTP_PASS (Gmail App Password) in .env.local to send real reset emails.'
          );
        } else {
          setStatusMessage(
            `Password reset link sent to ${trimmedEmail}. Please check your Inbox or Spam folder.`
          );
        }
      } catch {
        setResetError(
          'Could not reach the backend mail server. Make sure `node server/index.js` is running with SMTP credentials in .env.local.'
        );
      } finally {
        setSendingReset(false);
      }
    }
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    } catch {
      // ignore
    }
    setCustomer(null);
    setEmail('');
    setPassword('');
    setTouched({ name: false, email: false, password: false });
    setSubmittedAttempt(false);
  };

  if (customer) {
    return (
      <div className="page-enter">
        <section className="section account-page">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span className="breadcrumb-sep" aria-hidden="true">/</span>
              <span className="breadcrumb-current">Account</span>
            </nav>

            <div className="account-split">
            <div className="account-split__media" aria-hidden="true">
              <img
                src={IMAGES.hero.main}
                alt=""
                className="account-split__img"
              />
              <div className="account-split__overlay">
                <span className="account-split__eyebrow">இயற்கையின் உண்மை சுவை</span>
                <p className="account-split__tagline">
                  Pure staples for <span>every kitchen</span>
                </p>
              </div>
            </div>

            <div className="account-card">
              <span className="eyebrow">Signed In</span>
              <h1 className="account-card__title">Welcome, {customer.name}</h1>
              <p className="account-card__subtitle">{customer.email}</p>

              <div className="account-form">
                <Link to="/shop" className="btn btn-primary btn-full account-form__submit">
                  Continue Shopping
                </Link>
                <Link to="/cart" className="btn btn-secondary btn-full account-form__submit">
                  View Shopping Cart
                </Link>
                <Link to="/wishlist" className="btn btn-secondary btn-full account-form__submit">
                  Saved Wishlist
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-full account-form__submit"
                  onClick={handleSignOut}
                >
                  <LogOut size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <section className="section account-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Account</span>
          </nav>

          <div className="account-split">
            <div className="account-split__media" aria-hidden="true">
              <img
                src={IMAGES.hero.main}
                alt=""
                className="account-split__img"
              />
              <div className="account-split__overlay">
                <span className="account-split__eyebrow">இயற்கையின் உண்மை சுவை</span>
                <p className="account-split__tagline">
                  Pure staples for <span>every kitchen</span>
                </p>
              </div>
            </div>

            <div className="account-card">
            <span className="eyebrow">Customer Account</span>

            {mode === 'login' && (
              <>
                <h1 className="account-card__title">Sign In</h1>
                <p className="account-card__subtitle">
                  Access your Agamagil account to manage orders and saved preferences.
                </p>
              </>
            )}

            {mode === 'register' && (
              <>
                <h1 className="account-card__title">Create Account</h1>
                <p className="account-card__subtitle">
                  Register with your email address for a smoother shopping experience.
                </p>
              </>
            )}

            {mode === 'forgot' && (
              <>
                <h1 className="account-card__title">Reset Password</h1>
                <p className="account-card__subtitle">
                  Enter the email address associated with your account to request a
                  password reset link.
                </p>
              </>
            )}

            <form className="account-form" onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <div className="form-field">
                  <label htmlFor="account-name" className="form-label">
                    Full Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="account-name"
                    type="text"
                    className={`form-input account-form__input ${
                      showNameError ? 'is-invalid' : ''
                    }`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                  {showNameError && (
                    <p className="field-alert field-alert--error" role="alert">
                      <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Please enter your full name.</span>
                    </p>
                  )}
                </div>
              )}

              {/* Email Field with Green Valid State & Red Inline Error */}
              <div className="form-field">
                <label htmlFor="account-email" className="form-label">
                  Email <span className="form-required">*</span>
                </label>
                <div className="account-input-wrap">
                  <input
                    id="account-email"
                    type="email"
                    className={`form-input account-form__input ${
                      showEmailError ? 'is-invalid' : showEmailValid ? 'is-valid' : ''
                    }`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                    placeholder="you@example.com"
                    autoComplete="email"
                    aria-invalid={showEmailError}
                    required
                  />
                  {showEmailValid && (
                    <span className="account-input-check" aria-hidden="true">
                      <Check size={16} strokeWidth={2.2} />
                    </span>
                  )}
                </div>
                {showEmailError && (
                  <p className="field-alert field-alert--error" role="alert">
                    <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
                    <span>
                      {trimmedEmail.length === 0
                        ? 'Please enter your email address.'
                        : 'Please enter a valid email address.'}
                    </span>
                  </p>
                )}
              </div>

              {/* Password Field with Red/Green Border & Inline Rule Checklist */}
              {mode !== 'forgot' && (
                <div className="form-field">
                  <div className="account-form__label-row">
                    <label htmlFor="account-password" className="form-label">
                      {mode === 'register' ? 'Create a password' : 'Password'}{' '}
                      <span className="form-required">*</span>
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        className="account-form__inline-link"
                        onClick={() => switchMode('forgot')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  <div className="account-password-wrap">
                    <input
                      id="account-password"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-input account-form__input account-password-wrap__input ${
                        showPasswordErrorBorder
                          ? 'is-invalid'
                          : showPasswordValidBorder
                            ? 'is-valid'
                            : ''
                      }`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                      placeholder="Enter your password"
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      aria-invalid={showPasswordErrorBorder}
                      required
                    />
                    <button
                      type="button"
                      className="account-password-wrap__toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff size={17} strokeWidth={1.6} aria-hidden="true" />
                      ) : (
                        <Eye size={17} strokeWidth={1.6} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {showPasswordRules && (
                    <ul className="password-rules" aria-live="polite">
                      {passwordChecks.map((rule) => (
                        <li
                          key={rule.key}
                          className={`password-rule ${rule.met ? 'is-met' : 'is-unmet'}`}
                        >
                          {rule.met ? (
                            <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                          ) : (
                            <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
                          )}
                          <span>{rule.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Confirm Password Field (Sign Up Only) */}
              {mode === 'register' && (
                <div className="form-field">
                  <label htmlFor="account-confirm-password" className="form-label">
                    Confirm password <span className="form-required">*</span>
                  </label>
                  <div className="account-password-wrap">
                    <input
                      id="account-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={`form-input account-form__input account-password-wrap__input ${
                        showConfirmError ? 'is-invalid' : showConfirmValid ? 'is-valid' : ''
                      }`}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onBlur={() => setTouched((p) => ({ ...p, confirmPassword: true }))}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      aria-invalid={showConfirmError}
                      required
                    />
                    <button
                      type="button"
                      className="account-password-wrap__toggle"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} strokeWidth={1.6} aria-hidden="true" />
                      ) : (
                        <Eye size={17} strokeWidth={1.6} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {showConfirmError && (
                    <p className="field-alert field-alert--error" role="alert">
                      <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
                      <span>
                        {confirmPassword.length === 0
                          ? 'Please confirm your password.'
                          : 'Passwords do not match.'}
                      </span>
                    </p>
                  )}
                </div>
              )}

              {/* Optional Date of Birth Calendar Field (Sign Up Only — Removed from Sign In) */}
              {mode === 'register' && (
                <div className="form-field">
                  <label htmlFor="account-dob" className="form-label">
                    Date of birth <span className="account-form__optional">(optional)</span>
                  </label>
                  <input
                    id="account-dob"
                    type="date"
                    className="form-input account-form__input"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
              )}

              {resetError && (
                <p className="field-alert field-alert--error" role="alert">
                  <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
                  <span>{resetError}</span>
                </p>
              )}

              {statusMessage && (
                <p className="form-notice" role="status">
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-full account-form__submit"
                disabled={sendingReset}
              >
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Account'}
                {mode === 'forgot' && (sendingReset ? 'Sending...' : 'Send Reset Link')}
              </button>
            </form>

            <div className="account-card__footer">
              {mode === 'login' && (
                <p>
                  New to Agamagil?{' '}
                  <button
                    type="button"
                    className="account-form__switch"
                    onClick={() => switchMode('register')}
                  >
                    Create an account
                  </button>
                </p>
              )}

              {mode === 'register' && (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="account-form__switch"
                    onClick={() => switchMode('login')}
                  >
                    Sign in
                  </button>
                </p>
              )}

              {mode === 'forgot' && (
                <p>
                  Remembered your password?{' '}
                  <button
                    type="button"
                    className="account-form__switch"
                    onClick={() => switchMode('login')}
                  >
                    Back to Sign In
                  </button>
                </p>
              )}
            </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
