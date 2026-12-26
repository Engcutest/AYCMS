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
        name: 'Global Youth Convention 2027',
        location: 'Berlin, Germany',
        year: '2027',
        status: 'Applications open',
        description: 'An international youth leadership convention.',
        dates: 'June 1-4, 2027',
        registrationDeadline: 'March 10, 2027',
        forum: { name: 'Fully Funded Scholarship', location: 'Berlin, Germany', year: '2027', status: '70 seats' },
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

describe('GYC portal routes', () => {
  it('renders the summit overview and a visible create-account action', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /youth voices/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /create account/i }).length).toBeGreaterThan(0);
    expect(await screen.findByText('Fully Funded Scholarship')).toBeInTheDocument();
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
    window.history.pushState({}, '', '/register');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /let’s get to know you/i })).toBeInTheDocument();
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
