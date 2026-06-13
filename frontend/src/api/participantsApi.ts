import client from './client';
import type { Event, Participant, ParticipantFormData } from '../types';

export async function fetchParticipants(): Promise<Participant[]> {
  const response = await client.get<Participant[]>('/participantes');
  return response.data;
}

export async function fetchParticipant(id: number): Promise<Participant> {
  const response = await client.get<Participant>(`/participantes/${id}`);
  return response.data;
}

export async function createParticipant(data: ParticipantFormData): Promise<Participant> {
  const response = await client.post<Participant>('/participantes', data);
  return response.data;
}

export async function updateParticipant(id: number, data: ParticipantFormData): Promise<Participant> {
  const response = await client.put<Participant>(`/participantes/${id}`, data);
  return response.data;
}

export async function deleteParticipant(id: number): Promise<void> {
  await client.delete(`/participantes/${id}`);
}

export async function fetchParticipantEvents(id: number): Promise<Event[]> {
  const response = await client.get<Event[]>(`/participantes/${id}/eventos`);
  return response.data;
}
