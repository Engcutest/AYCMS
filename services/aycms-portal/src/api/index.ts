export type ApiResult<T> =
  | { status: 'data'; data: T }
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string };

export type ParticipationPlanId = 'fully_funded' | 'partially_funded' | 'self_funded';

export interface ParticipationPlan {
  id: ParticipationPlanId;
  name: string;
  amount: number;
  currency: string;
  slots: number | null;
  guaranteedPlace: boolean;
}

export interface SummitOverview {
  name: string;
  location: string;
  year: string;
  status: string;
  description: string;
  dates: string;
  registrationDeadline: string;
  participationPlans: ParticipationPlan[];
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
  participationPlan: ParticipationPlanId;
  termsAccepted: true;
}

export interface PaymentSummary {
  reference: string;
  plan: string;
  amount: string;
  phone: string;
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
  register(input: RegistrationInput): Promise<ApiResult<{ id: number; amount: number; currency: string; participationPlan: ParticipationPlanId }>>;
  login(identifier: string, password: string): Promise<ApiResult<LoginResponse>>;
  requestOneTime(identifier: string): Promise<ApiResult<{ message: string }>>;
  changePassword(currentPassword: string, newPassword: string, identifier?: string): Promise<ApiResult<{ changed: true }>>;
  getSavedIdentifier(): string;
  signOut(): void;
}

export { liveClient as api } from './client';
