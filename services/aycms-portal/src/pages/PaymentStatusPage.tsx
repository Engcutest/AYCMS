import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Divider } from '@fluentui/react-components';
import { ArrowRight20Regular, ArrowSync20Regular, CheckmarkCircle20Regular, Clock20Regular, ShieldLock20Regular } from '@fluentui/react-icons';
import { api, type ApiResult, type PaymentSummary } from '../api';
import { StatusView } from '../components/StatusView';

export function PaymentStatusPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState<ApiResult<PaymentSummary> | null>(null);
  const load = useCallback(async () => setResult(await api.getPayment()), []);
  useEffect(() => { void load(); }, [load]);
  const go = (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    navigate(to);
  };
  const paymentStatus = result?.status === 'data' ? result.data.status : 'pending';
  const isPaid = paymentStatus === 'paid';
  const isFailed = paymentStatus === 'failed';

  return (
    <div className="payment-page content-width">
      <div className="page-eyebrow"><span className="eyebrow">YOUR GYC 2027 APPLICATION</span><span className="step-label">Step 2 of 3</span></div>
      <h1>Application status</h1>
      <p className="page-lead">{isPaid ? 'Your application is confirmed. Your delegate account is ready.' : isFailed ? 'We could not confirm the application update. Please contact the GYC team.' : 'Your application is saved. Selection results are announced on March 25, 2027.'}</p>
      <StatusView result={result} onRetry={() => void load()}>{(payment) => (
        <Card className="payment-card">
          <div className="payment-status-head"><span className="pending-icon">{isPaid ? <CheckmarkCircle20Regular /> : <Clock20Regular />}</span><div><Badge appearance="tint" color={isPaid ? 'success' : isFailed ? 'danger' : 'warning'}>{isPaid ? 'Application confirmed' : isFailed ? 'Application needs attention' : 'Selection pending'}</Badge><h2>{isPaid ? 'Your Berlin place is confirmed.' : isFailed ? 'Application needs attention.' : 'Waiting for the GYC selection result.'}</h2><p>{isPaid ? 'Your delegate account is ready.' : isFailed ? 'Please contact the GYC team for help with your application.' : 'The selection committee will announce results on March 25, 2027.'}</p></div></div>
          <div className="payment-info">
            <div><small>Registration reference</small><strong>{payment.reference}</strong></div>
            <div><small>Participation plan</small><strong>{payment.amount}</strong></div>
            <div><small>Application route</small><strong>{payment.provider}</strong></div>
          </div>
          <Divider />
          <div className="payment-timeline"><span className="timeline-check"><CheckmarkCircle20Regular /></span><div><strong>Registration received</strong><small>Your attendee details are safely saved.</small></div><i /><span className={isPaid ? 'timeline-check' : 'timeline-pending'}>{isPaid ? <CheckmarkCircle20Regular /> : <Clock20Regular />}</span><div><strong>{isPaid ? 'Payment received' : isFailed ? 'Payment not confirmed' : 'Provider confirmation'}</strong><small>{isPaid ? 'Your place is confirmed.' : isFailed ? 'Contact support to continue.' : 'This may take a moment after you approve.'}</small></div></div>
          <div className="payment-footer"><span><ShieldLock20Regular /> We never ask for your mobile money PIN.</span><Button appearance="secondary" icon={<ArrowSync20Regular />} onClick={() => void load()}>Check status</Button></div>
        </Card>
      )}</StatusView>
      <div className="payment-next"><div><strong>Already paid?</strong><span>Your account will be ready as soon as the provider confirms.</span></div><Button as="a" href="/attendee/login" onClick={go('/attendee/login')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Attendee sign in</Button></div>
      <p className="payment-help">Need a hand? <a href="mailto:support@iayl.org">Contact our support team</a></p>
    </div>
  );
}
