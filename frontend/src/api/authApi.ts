import client from './client';
import type { LoginFormData, LoginResponse } from '../types';

export async function login(data: LoginFormData): Promise<LoginResponse> {
  const response = await client.post<LoginResponse>('/auth/login', data);
  return response.data;
}
