import axios, { AxiosError } from 'axios';
import type { TFunction } from 'i18next';
import type { ApiError } from '../types';

const client = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('login');
      localStorage.removeItem('displayName');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const API_ERROR_KEYS: Record<string, string> = {
  'No available slots for this event': 'errors.noVacancy',
  'Participant is already registered for this event': 'errors.duplicateRegistration',
  'Cannot delete event with active registrations': 'errors.cannotDeleteEventWithRegistrations',
  'Cannot delete participant with active registrations': 'errors.cannotDeleteParticipantWithRegistrations',
  'Validation failed': 'errors.validationFailed',
  'Access denied': 'errors.accessDenied',
  'Invalid login or password': 'errors.invalidCredentials',
  'Complete your profile before registering for events': 'errors.completeProfileBeforeRegister',
  'Event has already ended': 'errors.eventAlreadyEnded',
  'Current password is incorrect': 'errors.currentPasswordIncorrect',
  'Invalid profile picture format': 'errors.invalidProfilePictureFormat',
  'Profile picture exceeds maximum size': 'errors.profilePictureTooLarge',
  'An unexpected error occurred': 'errors.unexpected',
};

function resolveApiMessage(message: string, t: TFunction): string {
  if (API_ERROR_KEYS[message]) {
    return t(API_ERROR_KEYS[message]);
  }
  if (message.startsWith('Email already registered')) {
    return t('errors.emailAlreadyRegistered');
  }
  if (message.includes('not found')) {
    return t('errors.notFound');
  }
  return message;
}

export function getApiErrorMessage(error: unknown, t?: TFunction): string {
  const translate = t ?? ((key: string) => key);

  if (axios.isAxiosError<ApiError>(error)) {
    const data = error.response?.data;
    if (data?.fieldErrors?.length) {
      return data.fieldErrors.map((f) => f.message).join(', ');
    }
    if (data?.message) {
      return resolveApiMessage(data.message, translate as TFunction);
    }
    return translate('errors.unexpected');
  }
  return translate('errors.unexpected');
}

export default client;
