export type Role = 'ADMIN' | 'USER';

export interface Event {
  id: number;
  name: string;
  description: string;
  eventDate: string;
  eventTime?: string | null;
  location: string;
  capacity: number;
  enrolledCount: number;
  availableSlots: number;
}

export interface Participant {
  id: number;
  name: string;
  email: string;
}

export interface Registration {
  id: number;
  eventId: number;
  eventName: string;
  participantId: number;
  participantName: string;
  registeredAt: string;
}

export interface LoginResponse {
  token: string;
  login: string;
  role: Role;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: FieldError[];
}

export interface EventFormData {
  name: string;
  description: string;
  eventDate: string;
  eventTime?: string | null;
  location: string;
  capacity: number;
}

export interface ParticipantFormData {
  name: string;
  email: string;
}

export interface RegistrationFormData {
  eventId: number;
  participantId: number;
}

export interface LoginFormData {
  login: string;
  password: string;
}

export interface Profile {
  login: string;
  role: Role;
  name: string | null;
  email: string | null;
  profilePicture: string | null;
}

export interface ProfileUpdateData {
  name: string;
  email: string;
}

export interface PasswordUpdateData {
  currentPassword: string;
  newPassword: string;
}
