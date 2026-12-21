import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Field, Input, MessageBar, MessageBarBody } from '@fluentui/react-components';
import { ArrowRight20Regular, LockClosed20Regular, Person20Regular } from '@fluentui/react-icons';
import { api } from '../api';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    const result = await api.login(email, password);
    setBusy(false);
    if (result.status === 'data') navigate(result.data.status === 'password_change_required' ? '/attendee/password/change' : '/attendee/dashboard');
    else setError('We couldn’t sign you in. Check your details and try again.');
  }
  return (
    <div className="auth-page content-width">
      <div className="auth-aside"><span className="auth-mark">AY<span>27</span></span><p className="eyebrow">YOUR SUMMIT. YOUR COMMUNITY.</p><h1>Welcome back,<br />changemaker.</h1><p>Your people are here. Sign in to pick up where you left off.</p><div className="auth-quote">“The future belongs to those who believe in the beauty of their dreams.”<small>— Eleanor Roosevelt</small></div></div>
      <Card className="auth-card">
        <div className="auth-card-head"><span className="auth-icon"><Person20Regular /></span><p className="eyebrow">ATTENDEE PORTAL</p><h2>Sign in</h2><p>Enter your account details to continue.</p></div>
        {error && <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>}
        <form className="form-fields" onSubmit={submit}>
          <Field label="Email address" required><Input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} contentBefore={<Person20Regular />} /></Field>
          <Field label="Password" required><Input required type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} contentBefore={<LockClosed20Regular />} /></Field>
          <Link className="forgot-link" to="/attendee/password/change">Set or change your password</Link>
          <Button type="submit" appearance="primary" size="large" disabled={busy} icon={<ArrowRight20Regular />} iconPosition="after">{busy ? 'Signing in…' : 'Sign in to your account'}</Button>
        </form>
        <p className="auth-create">Not registered yet? <Link to="/register">Create account</Link></p>
      </Card>
    </div>
  );
}
