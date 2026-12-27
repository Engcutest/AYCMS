import type {
  ApiClient,
  ApiResult,
  AttendeeSummary,
  LoginResponse,
  PaymentSummary,
  RegistrationInput,
  ParticipationPlanId,
  SummitOverview,
} from './index';

const apiRoot = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const apiBase = `${apiRoot}/api`;
const registrationKey = 'aycms.registrationId';
const registrationPhoneKey = 'aycms.registrationPhone';
const identifierKey = 'aycms.identifier';
const tokenKey = 'aycms.accessToken';

class ApiError extends Error {}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'error' in payload
      ? String((payload as { error?: { message?: string } }).error?.message ?? response.statusText)
      : response.statusText;
    throw new ApiError(message || `Request failed (${response.status})`);
  }
  if (payload === null) {
    throw new ApiError('Summit services are temporarily unavailable. Please try again.');
  }
  return payload as T;
}

async function result<T>(load: () => Promise<T>): Promise<ApiResult<T>> {
  try {
    return { status: 'data', data: await load() };
  } catch (error) {
    return { status: 'error', message: error instanceof Error ? error.message : 'Request failed' };
  }
}

export const liveClient: ApiClient = {
  getOverview: () => result(() => request<SummitOverview>('/summit/overview')),

  getPayment: () => result(async () => {
    const id = localStorage.getItem(registrationKey);
    if (!id) throw new ApiError('No registration is available to check yet.');
    const registration = await request<{
      id: number;
      paymentStatus: string;
      amount: number;
      currency: string;
      participationPlanName: string;
    }>(`/registrations/${encodeURIComponent(id)}`);
    const payment: PaymentSummary = {
      reference: `AYCMS-2027-${String(registration.id).padStart(4, '0')}`,
      plan: registration.participationPlanName,
      amount: `Shs. ${registration.amount.toLocaleString('en-US')}/=`,
      phone: localStorage.getItem(registrationPhoneKey) ?? '',
      status: registration.paymentStatus,
    };
    return payment;
  }),

  getAttendee: () => result(async () => {
    const token = localStorage.getItem(tokenKey);
    if (!token) throw new ApiError('Sign in to view your attendee details.');
    const attendee = await request<{
      firstName: string;
      lastName: string;
      email: string | null;
      nationality: string;
      registrationId: number;
      paymentStatus: string;
      summitStatus: string;
    }>('/attendee/me', { headers: { Authorization: `Bearer ${token}` } });
    const summary: AttendeeSummary = {
      name: `${attendee.firstName} ${attendee.lastName}`,
      email: attendee.email ?? '',
      country: attendee.nationality,
      registrationId: attendee.registrationId,
      paymentStatus: attendee.paymentStatus,
      summitStatus: attendee.summitStatus,
    };
    return summary;
  }),

  register: (input: RegistrationInput) => result(async () => {
    const response = await request<{ id: number; amount: number; currency: string; participationPlan: ParticipationPlanId }>('/registrations', {
      method: 'POST',
      body: JSON.stringify({ ...input, email: input.email || null }),
    });
    localStorage.setItem(registrationKey, String(response.id));
    localStorage.setItem(registrationPhoneKey, input.phone);
    return response;
  }),

  login: (identifier: string, password: string) => result(async () => {
    const cleanIdentifier = identifier.trim();
    localStorage.setItem(identifierKey, cleanIdentifier);
    const response = await request<{
      status: LoginResponse['status'];
      accessToken?: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: cleanIdentifier, password }),
    });
    if (response.accessToken) localStorage.setItem(tokenKey, response.accessToken);
    else localStorage.removeItem(tokenKey);
    return { status: response.status };
  }),

  requestOneTime: (identifier: string) => result(async () => {
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) throw new ApiError('Enter your email address or phone number first.');
    return request<{ message: string }>('/auth/one-time/request', {
      method: 'POST',
      body: JSON.stringify({ identifier: cleanIdentifier }),
    });
  }),

  changePassword: (currentPassword: string, newPassword: string, identifierOverride?: string) => result(async () => {
    const identifier = (identifierOverride ?? localStorage.getItem(identifierKey) ?? '').trim();
    if (!identifier) throw new ApiError('Enter your account email or phone number.');
    localStorage.setItem(identifierKey, identifier);
    await request('/auth/password/change', {
      method: 'POST',
      body: JSON.stringify({ identifier, currentPassword, newPassword }),
    });
    const login = await request<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password: newPassword }),
    });
    localStorage.setItem(tokenKey, login.accessToken);
    return { changed: true };
  }),

  getSavedIdentifier: () => localStorage.getItem(identifierKey) ?? '',

  signOut: () => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(identifierKey);
  },
};
