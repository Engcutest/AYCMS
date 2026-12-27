import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Divider, Field, Input } from '@fluentui/react-components';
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
  const [promptProvider, setPromptProvider] = useState<'MTN' | 'Airtel' | null>(null);
  const [promptPhone, setPromptPhone] = useState('');
  const [promptNotice, setPromptNotice] = useState('');
  const openPromptDialog = (provider: 'MTN' | 'Airtel') => {
    setPromptPhone(result?.status === 'data' ? result.data.phone : '');
    setPromptNotice('');
    setPromptProvider(provider);
  };
  const confirmPromptNumber = () => {
    const cleanPhone = promptPhone.trim();
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (!/^\+?[0-9\s()-]+$/.test(cleanPhone) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      setPromptNotice('Enter a valid mobile number, including its country code.');
      return;
    }
    setPromptPhone(cleanPhone);
    setPromptNotice(`${promptProvider} payment prompts are not connected yet. No payment request was sent.`);
  };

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
            <div><small>Participation plan</small><strong>{payment.plan}</strong></div>
            <div><small>Participation amount</small><strong>{payment.amount}</strong></div>
          </div>
          <div className="payment-options">
            <div className="payment-option payment-option-mtn">
              <div className="provider-heading"><span className="provider-mark mtn-mark" aria-label="MTN">MTN</span><div><small>Mobile money prompt</small><strong>MTN Mobile Money</strong></div></div>
              <p>Choose the phone that should receive your payment prompt.</p>
              <Button appearance="primary" onClick={() => openPromptDialog('MTN')}>Pay Now</Button>
            </div>
            <div className="payment-option payment-option-airtel">
              <div className="provider-heading"><span className="provider-mark airtel-mark" aria-label="Airtel">A</span><div><small>Mobile money prompt</small><strong>Airtel Money</strong></div></div>
              <p>Choose the phone that should receive your payment prompt.</p>
              <Button appearance="secondary" onClick={() => openPromptDialog('Airtel')}>Pay Now</Button>
            </div>
            <div className="payment-option payment-option-merchant">
              <div className="provider-heading"><span className="provider-mark airtel-mark" aria-label="Airtel">A</span><div><small>Manual payment</small><strong>Airtel merchant code</strong></div></div>
              <p>Open Airtel Money, choose the merchant or pay-bill option, and enter:</p>
              <strong className="merchant-code">7319374</strong>
              <small>Confirm the amount in Airtel Money. Enter your PIN only in the provider menu.</small>
            </div>
            <div className="payment-option payment-option-bank">
              <div className="provider-heading"><span className="provider-mark bank-mark">BK</span><div><small>Manual payment</small><strong>Bank transfer</strong></div></div>
              <p><b>STANBIC BANK</b><br />Account: <b>9030028440382</b><br />Name: <b>JOSHIE GROUP CO. LIMITED</b></p>
            </div>
          </div>
          <div className="provider-message"><ShieldLock20Regular /><span>Never enter or share your mobile-money PIN on this website. Use it only in the official provider prompt or Airtel Money menu.</span></div>
          <Divider />
          <div className="payment-timeline"><span className="timeline-check"><CheckmarkCircle20Regular /></span><div><strong>Registration received</strong><small>Your attendee details are safely saved.</small></div><i /><span className={isPaid ? 'timeline-check' : 'timeline-pending'}>{isPaid ? <CheckmarkCircle20Regular /> : <Clock20Regular />}</span><div><strong>{isPaid ? 'Payment received' : isFailed ? 'Payment not confirmed' : 'Provider confirmation'}</strong><small>{isPaid ? 'Your place is confirmed.' : isFailed ? 'Contact support to continue.' : 'Confirm the prompt and retain the message.'}</small></div></div>
          <div className="payment-footer"><span><ShieldLock20Regular /> We never ask for your mobile money PIN.</span><Button appearance="secondary" icon={<ArrowSync20Regular />} onClick={() => void load()}>Check status</Button></div>
        </Card>
      )}</StatusView>
      <Dialog open={promptProvider !== null} onOpenChange={(_, data) => { if (!data.open) setPromptProvider(null); }}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{promptProvider ? `${promptProvider} payment number` : 'Payment number'}</DialogTitle>
            <DialogContent>
              <p className="prompt-dialog-copy">Confirm the phone number that should receive the {promptProvider ?? 'mobile-money'} prompt. You can change it if someone else is paying.</p>
              <Field label="Mobile money phone number" required>
                <Input type="tel" autoComplete="tel" value={promptPhone} onChange={(_, data) => setPromptPhone(data.value)} placeholder="+256 700 000 000" />
              </Field>
              {promptNotice && <p className="prompt-notice" role="status">{promptNotice}</p>}
              <p className="prompt-security"><ShieldLock20Regular /> Enter your PIN only in the secure {promptProvider ?? 'mobile-money'} provider prompt, never here.</p>
            </DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={() => setPromptProvider(null)}>Cancel</Button>
              <Button appearance="primary" onClick={confirmPromptNumber}>Confirm number</Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
      <div className="payment-next"><div><strong>Already paid?</strong><span>Your account will be ready as soon as the provider confirms.</span></div><Button as="a" href="/attendee/login" onClick={go('/attendee/login')} appearance="primary" icon={<ArrowRight20Regular />} iconPosition="after">Attendee sign in</Button></div>
      <p className="payment-help">Need a hand? <a href="mailto:support@iayl.org">Contact our support team</a></p>
    </div>
  );
}
