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
  const [selectedProvider, setSelectedProvider] = useState<'MTN' | 'Airtel' | null>(null);

  return (
    <div className="payment-page content-width">
      <div className="page-eyebrow"><span className="eyebrow">YOUR AYCMS 2027 REGISTRATION</span><span className="step-label">Step 2 of 3</span></div>
      <h1>Payment and confirmation</h1>
      <p className="page-lead">{isPaid ? 'Your payment is confirmed. Your attendee account is ready.' : isFailed ? 'Your payment could not be confirmed. Please contact the summit team.' : 'Choose MTN, Airtel or bank transfer to complete your registration.'}</p>
      <StatusView result={result} onRetry={() => void load()}>{(payment) => (
        <Card className="payment-card">
          <div className="payment-status-head"><span className="pending-icon">{isPaid ? <CheckmarkCircle20Regular /> : <Clock20Regular />}</span><div><Badge appearance="tint" color={isPaid ? 'success' : isFailed ? 'danger' : 'warning'}>{isPaid ? 'Payment confirmed' : isFailed ? 'Payment needs attention' : 'Payment pending'}</Badge><h2>{isPaid ? 'Your summit place is confirmed.' : isFailed ? 'Payment needs attention.' : 'Choose a payment method.'}</h2><p>{isPaid ? 'You will receive your attendance confirmation.' : isFailed ? 'Please contact the summit team for help completing payment.' : 'Your payment and attendance status will be confirmed after verification.'}</p></div></div>
          <div className="payment-info">
            <div><small>Registration reference</small><strong>{payment.reference}</strong></div>
            <div><small>Participation plan</small><strong>{payment.amount}</strong></div>
            <div><small>Application route</small><strong>{payment.provider}</strong></div>
          </div>
          <div className="payment-options">
            <div className="payment-option"><small>MTN Mobile Money</small><strong>Instant prompt</strong><p>Pay Now sends a payment prompt to the phone number you provided.</p><Button appearance="primary" onClick={() => setSelectedProvider('MTN')}>Pay Now with MTN</Button></div>
            <div className="payment-option"><small>Airtel Money</small><strong>Prompt or merchant code</strong><p>Pay Now sends a prompt to your phone. Merchant code: <b>7319374</b></p><Button appearance="secondary" onClick={() => setSelectedProvider('Airtel')}>Pay Now with Airtel</Button></div>
            <div className="payment-option"><small>Bank transfer</small><strong>STANBIC BANK</strong><p>Account: <b>9030028440382</b><br />Name: <b>JOSHIE GROUP CO. LIMITED</b></p></div>
          </div>
          {selectedProvider && <div className="provider-message"><ShieldLock20Regular /><span>{selectedProvider} is ready for payment. Enter your mobile-money PIN only inside the secure provider prompt. Keep the confirmation message for attendance verification.</span></div>}
          <Divider />
          <div className="payment-timeline"><span className="timeline-check"><CheckmarkCircle20Regular /></span><div><strong>Registration received</strong><small>Your attendee details are safely saved.</small></div><i /><span className={isPaid ? 'timeline-check' : 'timeline-pending'}>{isPaid ? <CheckmarkCircle20Regular /> : <Clock20Regular />}</span><div><strong>{isPaid ? 'Payment received' : isFailed ? 'Payment not confirmed' : 'Provider confirmation'}</strong><small>{isPaid ? 'Your place is confirmed.' : isFailed ? 'Contact support to continue.' : 'Confirm the prompt and retain the message.'}</small></div></div>
          <div className="payment-footer"><span><ShieldLock20Regular /> We never ask for your mobile money PIN.</span><Button appearance="secondary" icon={<ArrowSync20Regular />} onClick={() => void load()}>Check status</Button></div>
        </Card>
      )}</StatusView>
      <div className="payment-next"><div><strong>Already paid?</strong><span>Your account will be ready as soon as the provider confirms.</span></div><Button as="a" href="/attendee/login" onClick={go('/attendee/login')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Attendee sign in</Button></div>
      <p className="payment-help">Need a hand? <a href="mailto:support@iayl.org">Contact our support team</a></p>
    </div>
  );
}
