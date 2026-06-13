import client from './client';
import type { Event, EventFormData, Participant } from '../types';

export async function fetchEvents(): Promise<Event[]> {
  const response = await client.get<Event[]>('/eventos');
  return response.data;
}

export async function fetchEvent(id: number): Promise<Event> {
  const response = await client.get<Event>(`/eventos/${id}`);
  return response.data;
}

export async function createEvent(data: EventFormData): Promise<Event> {
  const response = await client.post<Event>('/eventos', data);
  return response.data;
}

export async function updateEvent(id: number, data: EventFormData): Promise<Event> {
  const response = await client.put<Event>(`/eventos/${id}`, data);
  return response.data;
}

export async function deleteEvent(id: number): Promise<void> {
  await client.delete(`/eventos/${id}`);
}

export async function fetchEventParticipants(id: number): Promise<Participant[]> {
  const response = await client.get<Participant[]>(`/eventos/${id}/participantes`);
  return response.data;
}
