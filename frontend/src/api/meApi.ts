import client from './client';
import type { Event, PasswordUpdateData, Profile, ProfileUpdateData } from '../types';

export async function cancelMyEventRegistration(eventId: number): Promise<void> {
  await client.delete(`/me/eventos/${eventId}`);
}

export async function registerForEvent(eventId: number): Promise<Event> {
  const response = await client.post<Event>(`/me/eventos/${eventId}`);
  return response.data;
}

export async function fetchMyEvents(): Promise<Event[]> {
  const response = await client.get<Event[]>('/me/eventos');
  return response.data;
}

export async function fetchProfile(): Promise<Profile> {
  const response = await client.get<Profile>('/me/profile');
  return response.data;
}

export async function updateProfile(data: ProfileUpdateData): Promise<Profile> {
  const response = await client.put<Profile>('/me/profile', data);
  return response.data;
}

export async function updatePassword(data: PasswordUpdateData): Promise<void> {
  await client.put('/me/password', data);
}

export async function updateProfilePicture(profilePicture: string | null): Promise<Profile> {
  const response = await client.put<Profile>('/me/profile-picture', { profilePicture });
  return response.data;
}
