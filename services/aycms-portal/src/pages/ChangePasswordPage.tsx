import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Field, Input, MessageBar, MessageBarBody } from '@fluentui/react-components';
import { ArrowLeft20Regular, ArrowRight20Regular, CheckmarkCircle20Regular, LockClosed20Regular } from '@fluentui/react-icons';
import { api } from '../api';

export function ChangePasswordPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(() => api.getSavedIdentifier());
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    if (!identifier.trim()) { setError('Enter your email address or phone number.'); return; }
    if (next.length < 12 || !/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/\d/.test(next) || !/[^A-Za-z0-9]/.test(next)) {
      setError('Choose a password with at least 12 characters, an uppercase and lowercase letter, a number and a symbol.'); return;
    }
    if (next !== confirm) { setError('Your new passwords do not match.'); return; }
    setBusy(true);
    const result = await api.changePassword(current, next, identifier);
    setBusy(false);
    if (result.status === 'data') setSaved(true);
    else if (result.status === 'error') setError(result.message || 'We could not update your password. Please try again.');
    else setError('We could not update your password. Please try again.');
  }
  return (
    <div className="change-page content-width">
      <div className="change-intro"><Link className="back-link" to="/attendee/login"><ArrowLeft20Regular /> Back to sign in</Link><span className="change-lock"><LockClosed20Regular /></span><p className="eyebrow">ACCOUNT SECURITY</p><h1>A fresh start, on your terms.</h1><p>Choose a password that’s uniquely yours. It keeps your attendee account safe and ready for what’s next.</p></div>
      <Card className="change-card">
        {saved ? <div className="password-success"><span><CheckmarkCircle20Regular /></span><h2>Password updated</h2><p>Your account is secure. You can now sign in with your new password.</p><Button appearance="primary" onClick={() => navigate('/attendee/dashboard')}>Continue to dashboard</Button></div> : <>
          <h2>Set your new password</h2><p className="form-card-subtitle">Use this page for your first sign-in or to update your password.</p>
          {error && <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>}
          <form onSubmit={submit} className="form-fields">
            <Field label="Email address or phone number" required><Input required type="text" autoComplete="username" placeholder="you@example.org or +256 700 000 000" value={identifier} onChange={(e) => setIdentifier(e.target.value)} /></Field>
            <Field label="Current or one-time password" required><Input required type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
            <Field label="New password" required><Input required type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></Field>
            <Field label="Confirm new password" required><Input required type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
            <div className="password-rules"><strong>Your password needs</strong><span>12+ characters</span><span>Upper and lower case letters</span><span>A number and a symbol</span></div>
            <Button type="submit" appearance="primary" size="large" disabled={busy} icon={<ArrowRight20Regular />} iconPosition="after">{busy ? 'Updating…' : 'Update password'}</Button>
          </form>
        </>}
      </Card>
    </div>
  );
}
