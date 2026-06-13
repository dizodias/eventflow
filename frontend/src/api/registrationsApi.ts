import client from './client';
import type { Registration, RegistrationFormData } from '../types';

export async function createRegistration(data: RegistrationFormData): Promise<Registration> {
  const response = await client.post<Registration>('/inscricoes', data);
  return response.data;
}
