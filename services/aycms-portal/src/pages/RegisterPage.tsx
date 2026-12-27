import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Checkbox, Field, Input, MessageBar, MessageBarBody, Select, Textarea } from '@fluentui/react-components';
import { ArrowLeft20Regular, ArrowRight20Regular, CheckmarkCircle20Regular, ShieldLock20Regular } from '@fluentui/react-icons';
import { api, type ParticipationPlanId } from '../api';

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedPlan = searchParams.get('plan');
  const initialPlan: ParticipationPlanId = requestedPlan === 'partially_funded' || requestedPlan === 'self_funded' ? requestedPlan : 'fully_funded';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', gender: '', dateOfBirth: '', email: '', country: '', phone: '', reason: '', participationPlan: initialPlan, termsAccepted: false });
  const update = (key: keyof typeof form) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((value) => ({ ...value, [key]: event.target.value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!form.gender || !form.dateOfBirth) { setError('Please complete your gender and date of birth.'); return; }
    if (!form.termsAccepted) { setError('Please accept the registration terms to continue.'); return; }
    if (form.reason.trim().length < 20) { setError('Tell us a little more about your motivation (at least 20 characters).'); return; }
    setBusy(true);
    const result = await api.register({
      firstName: form.firstName,
      lastName: form.lastName,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      email: form.email,
      nationality: form.country,
      phone: form.phone,
      motivation: form.reason,
      participationPlan: form.participationPlan,
      termsAccepted: true,
    });
    setBusy(false);
    if (result.status === 'data') navigate('/payment/status');
    else if (result.status === 'error') setError(result.message || 'We could not start your registration. Please try again.');
    else setError('We could not start your registration. Please try again.');
  }

  return (
    <div className="form-page content-width">
      <div className="form-intro">
        <Link className="back-link" to="/"><ArrowLeft20Regular /> Back to summit overview</Link>
        <p className="eyebrow">Your future starts here</p>
        <h1>Let’s get to know you.</h1>
        <p>Tell us a little about yourself and why you’re ready to make a difference. Your registration takes just a few minutes.</p>
        <div className="form-assurance"><span><CheckmarkCircle20Regular /></span><div><strong>AYCMS 2027 registration</strong><small>Kenya · April 26–30, 2027 · Fully funded deadline: February 15</small></div></div>
      </div>
      <Card className="form-card">
        <div className="form-progress"><span className="progress-active">01 <small>Your details</small></span><i /><span>02 <small>Payment</small></span><i /><span>03 <small>You're in</small></span></div>
        <h2>About you</h2><p className="form-card-subtitle">A few details to help us welcome you.</p>
        {error && <MessageBar intent="error"><MessageBarBody>{error}</MessageBarBody></MessageBar>}
        <form onSubmit={submit} className="form-fields">
          <Field label="Participation plan" required>
            <Select required value={form.participationPlan} onChange={update('participationPlan')}>
              <option value="fully_funded">Fully Funded · 37 slots · Shs. 35,000/=</option>
              <option value="partially_funded">Partially Funded · 88 slots · Shs. 80,000/= · Guaranteed place</option>
              <option value="self_funded">Self Funded · Shs. 350,000/= · Guaranteed place</option>
            </Select>
          </Field>
          <div className="form-row">
            <Field label="First name" required><Input required autoComplete="given-name" value={form.firstName} onChange={update('firstName')} /></Field>
            <Field label="Last name" required><Input required autoComplete="family-name" value={form.lastName} onChange={update('lastName')} /></Field>
          </div>
          <div className="form-row">
            <Field label="Gender" required><Select required value={form.gender} onChange={update('gender')}><option value="">Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></Select></Field>
            <Field label="Date of birth" required><Input required type="date" autoComplete="bday" value={form.dateOfBirth} onChange={update('dateOfBirth')} /></Field>
          </div>
          <Field label="Email address" hint="Optional, but recommended for summit updates and account delivery.">
            <Input type="email" autoComplete="email" placeholder="you@example.org" value={form.email} onChange={update('email')} />
          </Field>
          <div className="form-row">
            <Field label="Country" required><Select required value={form.country} onChange={update('country')}><option value="">Select country</option><option>Afghanistan</option><option>Germany</option><option>Kenya</option><option>Nigeria</option><option>Uganda</option><option>United Kingdom</option><option>United States</option><option>Other</option></Select></Field>
            <Field label="Mobile number" required hint="Include your country code."><Input required type="tel" autoComplete="tel" placeholder="+256 700 000 000" value={form.phone} onChange={update('phone')} /></Field>
          </div>
          <Field label="What brings you to the summit?" required hint="At least 20 characters. Tell us about your work or the change you want to make.">
            <Textarea required minLength={20} rows={4} placeholder="I’m passionate about…" value={form.reason} onChange={update('reason')} />
          </Field>
          <Checkbox required checked={form.termsAccepted} onChange={(_, data) => setForm((value) => ({ ...value, termsAccepted: data.checked === true }))} label="I accept the registration terms and confirm my information is accurate." />
          <div className="secure-note"><ShieldLock20Regular /><span>Your information is private and will only be used to support your summit registration.</span></div>
          <Button type="submit" appearance="primary" size="large" disabled={busy} icon={<ArrowRight20Regular />} iconPosition="after">{busy ? 'Saving your details…' : 'Continue to payment'}</Button>
          <p className="form-signin">Already registered? <Link to="/attendee/login">Sign in to your account</Link></p>
        </form>
      </Card>
    </div>
  );
}
