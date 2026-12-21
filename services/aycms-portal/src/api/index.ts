export type ApiResult<T> =
  | { status: 'data'; data: T }
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string };

export interface SummitOverview {
  name: string;
  location: string;
  year: string;
  status: string;
  description: string;
  dates: string;
  registrationDeadline: string;
  forum: { name: string; location: string; year: string; status: string };
}

export interface RegistrationInput {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  email: string;
  nationality: string;
  motivation: string;
  phone: string;
  termsAccepted: true;
}

export interface PaymentSummary {
  reference: string;
  amount: string;
  provider: string;
  status: string;
}

export interface AttendeeSummary {
  name: string;
  email: string;
  country: string;
  registrationId: number;
  paymentStatus: string;
  summitStatus: string;
}

export interface LoginResponse {
  status: 'authenticated' | 'password_change_required';
}

export interface ApiClient {
  getOverview(): Promise<ApiResult<SummitOverview>>;
  getPayment(): Promise<ApiResult<PaymentSummary>>;
  getAttendee(): Promise<ApiResult<AttendeeSummary>>;
  register(input: RegistrationInput): Promise<ApiResult<{ id: number }>>;
  login(email: string, password: string): Promise<ApiResult<LoginResponse>>;
  changePassword(currentPassword: string, newPassword: string): Promise<ApiResult<{ changed: true }>>;
}

export { liveClient as api } from './client';
