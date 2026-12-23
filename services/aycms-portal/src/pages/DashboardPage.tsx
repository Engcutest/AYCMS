import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, Badge, Button, Card, Divider } from '@fluentui/react-components';
import { ArrowRight20Regular, CalendarLtr20Regular, CheckmarkCircle20Regular, Location20Regular, SignOut20Regular, TicketDiagonal20Regular } from '@fluentui/react-icons';
import { api, type ApiResult } from '../api';
import { StatusView } from '../components/StatusView';

type Attendee = { name: string; email: string; country: string; registrationId: number; paymentStatus: string; summitStatus: string };

export function DashboardPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<ApiResult<Attendee> | null>(null);
  const load = useCallback(async () => setResult(await api.getAttendee() as ApiResult<Attendee>), []);
  useEffect(() => { void load(); }, [load]);

  return (
    <div className="dashboard-page content-width">
      <div className="dashboard-greeting"><div><p className="eyebrow">ATTENDEE PORTAL <span className="portal-dot">•</span> 2027</p><h1>Your summit, <span>your story.</span></h1><p>Everything you need for your time at AYCMS, all in one place.</p></div><Button appearance="subtle" icon={<SignOut20Regular />} onClick={() => { api.signOut(); navigate('/attendee/login'); }}>Sign out</Button></div>
      <StatusView result={result} onRetry={() => void load()}>{(attendee) => (
        <>
          <section className="dashboard-welcome">
            <div className="welcome-person"><Avatar name={attendee.name} color="brand" size={64} /><div><span className="welcome-label">WELCOME BACK</span><h2>{attendee.name}</h2><p>{attendee.email}</p></div></div>
            <div className="welcome-location"><Location20Regular /><span>{attendee.country}<small>Attendee</small></span></div>
            <Badge appearance="tint" color={attendee.summitStatus === 'confirmed' ? 'success' : 'warning'} icon={<CheckmarkCircle20Regular />}>{attendee.summitStatus === 'confirmed' ? 'Registration confirmed' : 'Payment pending'}</Badge>
          </section>
          <div className="dashboard-columns">
            <section className="dashboard-main">
              <Card className="ticket-card">
                <div className="ticket-heading"><div><p className="eyebrow">YOUR ATTENDEE PASS</p><h2>You're on the list.</h2></div><span className="ticket-icon"><TicketDiagonal20Regular /></span></div>
                <div className="ticket-details"><div><small>Summit</small><strong>African Youth Changemakers Summit</strong></div><div><small>Payment status</small><strong>{attendee.paymentStatus}</strong></div><div><small>Registration ID</small><strong>{attendee.registrationId}</strong></div></div>
                <Divider />
                <div className="ticket-bottom"><span><CalendarLtr20Regular /> August 18–21, 2027</span><span><Location20Regular /> Kampala, Uganda</span></div>
              </Card>
              <Card className="next-card"><div className="next-icon"><CalendarLtr20Regular /></div><div><Badge appearance="tint" color="informative">UP NEXT</Badge><h3>Save the dates</h3><p>Four days of connection, learning and action are waiting for you.</p></div><Button appearance="subtle" icon={<ArrowRight20Regular />} aria-label="View summit details" onClick={() => navigate('/')} /></Card>
            </section>
            <aside className="dashboard-sidebar">
              <Card className="checklist-card"><p className="eyebrow">YOUR CHECKLIST</p><h3>{attendee.summitStatus === 'confirmed' ? 'All set for now.' : 'One step remains.'}</h3><div className="check-item"><span className="check-circle"><CheckmarkCircle20Regular /></span><div><strong>Registration complete</strong><small>Your details are saved.</small></div></div><Divider /><div className="check-item"><span className="check-circle">02</span><div><strong>Payment {attendee.paymentStatus}</strong><small>UGX 30,000 registration fee</small></div></div><Divider /><div className="check-item upcoming"><span className="check-circle">03</span><div><strong>Get event updates</strong><small>We’ll share updates as plans unfold.</small></div></div></Card>
              <Card className="help-card"><span className="help-sparkle">✳</span><h3>We’re here to help.</h3><p>Questions about your registration or the summit? We’d love to hear from you.</p><a href="mailto:support@iayl.org">Talk to our team <ArrowRight20Regular /></a></Card>
            </aside>
          </div>
          <div className="dashboard-actions"><Link to="/attendee/password/change">Change your password</Link><Link to="/payment/status">View payment details</Link></div>
        </>
      )}</StatusView>
    </div>
  );
}
