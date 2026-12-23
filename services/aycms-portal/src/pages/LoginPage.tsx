import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Field, Input, MessageBar, MessageBarBody } from '@fluentui/react-components';
import { ArrowRight20Regular, LockClosed20Regular, Person20Regular } from '@fluentui/react-icons';
import { api } from '../api';

export function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(() => api.getSavedIdentifier());
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    const result = await api.login(identifier, password);
    setBusy(false);
    if (result.status === 'data') navigate(result.data.status === 'password_change_required' ? '/attendee/password/change' : '/attendee/dashboard');
    else if (result.status === 'error') setError(result.message || 'We couldn’t sign you in. Check your details and try again.');
    else setError('We couldn’t sign you in. Check your details and try again.');
  }
  async function resendOtp() {
    setError(''); setNotice('');
    if (!identifier.trim()) {
      setError('Enter your email address or phone number first to request a one-time password.');
      return;
    }
    setSendingOtp(true);
    const result = await api.requestOneTime(identifier);
    setSendingOtp(false);
    if (result.status === 'data') setNotice(result.data.message);
    else if (result.status === 'error') setError(result.message || 'Could not request a one-time password right now.');
  }
  return (
    <div className="auth-page content-width">
      <div className="auth-aside"><span className="auth-mark">AY<span>27</span></span><p className="eyebrow">YOUR SUMMIT. YOUR COMMUNITY.</p><h1>Welcome back,<br />changemaker.</h1><p>Your people are here. Sign in to pick up where you left off.</p><div className="auth-quote">“The future belongs to those who believe in the beauty of their dreams.”<small>— Eleanor Roosevelt</small></div></div>
      <Card className="auth-card">
        <div className="auth-card-head"><span className="auth-icon"><Person20Regular /></span><p className="eyebrow">ATTENDEE PORTAL</p><h2>Sign in</h2><p>Enter your email address or phone number to continue.</p></div>
        {error && <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>}
        {notice && <MessageBar intent="info"><MessageBarBody>{notice}</MessageBarBody></MessageBar>}
        <form className="form-fields" onSubmit={submit}>
          <Field label="Email address or phone number" required><Input required type="text" autoComplete="username" placeholder="you@example.org or +256 700 000 000" value={identifier} onChange={(event) => setIdentifier(event.target.value)} contentBefore={<Person20Regular />} /></Field>
          <Field label="Password" required><Input required type="password" autoComplete="current-password" placeholder="Enter your password or OTP" value={password} onChange={(event) => setPassword(event.target.value)} contentBefore={<LockClosed20Regular />} /></Field>
          <div className="auth-links">
            <Button type="button" appearance="transparent" size="small" disabled={sendingOtp} onClick={() => void resendOtp()}>{sendingOtp ? 'Sending OTP…' : 'Resend one-time password'}</Button>
            <Link className="forgot-link" to="/attendee/password/change">Set or change your password</Link>
          </div>
          <Button type="submit" appearance="primary" size="large" disabled={busy} icon={<ArrowRight20Regular />} iconPosition="after">{busy ? 'Signing in…' : 'Sign in to your account'}</Button>
        </form>
        <p className="auth-create">Not registered yet? <Link to="/register">Create account</Link></p>
      </Card>
    </div>
  );
}
