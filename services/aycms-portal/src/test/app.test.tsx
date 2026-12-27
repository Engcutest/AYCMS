import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(payload: unknown): Response {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    json: async () => payload,
  } as Response;
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith('/api/summit/overview')) {
      return jsonResponse({
        name: 'African Youth Changemakers Summit',
        location: 'Kenya',
        year: '2027',
        status: 'Registration open',
        description: 'A four-day African youth leadership summit.',
        dates: 'April 26-30, 2027',
        registrationDeadline: 'February 15, 2027',
        participationPlans: [
          { id: 'fully_funded', name: 'Fully Funded', amount: 35000, currency: 'UGX', slots: 37, guaranteedPlace: false },
          { id: 'partially_funded', name: 'Partially Funded', amount: 80000, currency: 'UGX', slots: 88, guaranteedPlace: true },
          { id: 'self_funded', name: 'Self Funded', amount: 350000, currency: 'UGX', slots: null, guaranteedPlace: true },
        ],
        forum: { name: 'Self-Funded', location: 'Kenya', year: '2027', status: 'Confirmed slot' },
      });
    }
    if (url.endsWith('/api/attendee/me')) {
      return jsonResponse({
        firstName: 'Test',
        lastName: 'Attendee',
        email: 'attendee@example.org',
        nationality: 'Ugandan',
        registrationId: 14,
        paymentStatus: 'paid',
        summitStatus: 'confirmed',
      });
    }
    return jsonResponse({});
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('AYCMS portal routes', () => {
  it('renders the summit overview and a visible create-account action', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /young people/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /create account/i }).length).toBeGreaterThan(0);
    expect(await screen.findByRole('heading', { name: 'Self Funded' })).toBeInTheDocument();
  });

  it('keeps the homepage visible when the API path serves the portal HTML', async () => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<!doctype html><html></html>')));
    render(<App />);
    expect(await screen.findByText(/summit services are temporarily unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /young people/i })).toBeInTheDocument();
  });

  it('shows the signed-in attendee dashboard from the API', async () => {
    localStorage.setItem('aycms.accessToken', 'test-token');
    window.history.pushState({}, '', '/attendee/dashboard');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /test attendee/i })).toBeInTheDocument();
    expect(screen.getByText('Ugandan')).toBeInTheDocument();
    expect(screen.getByText('paid')).toBeInTheDocument();
  });

  it('provides a registration form route', async () => {
    window.history.pushState({}, '', '/register?plan=partially_funded');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /let’s get to know you/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Participation plan' })).toHaveValue('partially_funded');
    expect(screen.getByRole('button', { name: /continue to payment/i })).toBeInTheDocument();
  });

  it('supports email or phone sign-in and OTP resend', async () => {
    window.history.pushState({}, '', '/attendee/login');
    render(<App />);
    expect(await screen.findByLabelText(/email address or phone number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /resend one-time password/i })).toBeInTheDocument();
  });

  it('includes an identifier field on the password change page', async () => {
    window.history.pushState({}, '', '/attendee/password/change');
    render(<App />);
    expect(await screen.findByLabelText(/email address or phone number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update password/i })).toBeInTheDocument();
  });
});
