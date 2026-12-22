import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import './AccountPage.css';

export default function AccountPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setStatusMessage('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setStatusMessage('');

    const trimmedEmail = email.trim();
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode !== 'forgot' && password.length < 6) {
      setError('Please enter a password of at least 6 characters.');
      return;
    }

    if (mode === 'login') {
      setStatusMessage(
        'Sign-in form validated. Customer authentication is not yet connected to a live backend on this storefront preview.'
      );
    } else if (mode === 'register') {
      setStatusMessage(
        'Registration details validated. Account creation will become active once backend authentication is connected.'
      );
    } else {
      setStatusMessage(
        'Password reset request validated. Automated recovery emails will be enabled once backend authentication is connected.'
      );
    }
  };

  return (
    <div className="page-enter">
      <section className="section account-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Account</span>
          </nav>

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
                    className="form-input account-form__input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              <div className="form-field">
                <label htmlFor="account-email" className="form-label">
                  Email Address <span className="form-required">*</span>
                </label>
                <input
                  id="account-email"
                  type="email"
                  className="form-input account-form__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              {mode !== 'forgot' && (
                <div className="form-field">
                  <div className="account-form__label-row">
                    <label htmlFor="account-password" className="form-label">
                      Password <span className="form-required">*</span>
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
                      className="form-input account-form__input account-password-wrap__input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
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
                </div>
              )}

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              {statusMessage && (
                <p className="form-notice" role="status">
                  {statusMessage}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-full account-form__submit">
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Link'}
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
      </section>
    </div>
  );
}
