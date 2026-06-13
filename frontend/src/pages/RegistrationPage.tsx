import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { fetchEvents } from '../api/eventsApi';
import { fetchParticipants } from '../api/participantsApi';
import { createRegistration } from '../api/registrationsApi';
import { getApiErrorMessage } from '../api/client';
import type { Event, Participant } from '../types';
import { isEventOpenForRegistration } from '../utils/isEventOpenForRegistration';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassSelect } from '../components/GlassSelect';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { useToast } from '../components/ToastProvider';
import './FormPage.css';
import './RegistrationPage.css';

const createRegistrationSchema = (t: TFunction) => z.object({
  eventId: z.number().min(1, t('validation.eventRequired')),
  participantId: z.number().min(1, t('validation.participantRequired')),
});

type RegistrationForm = z.infer<ReturnType<typeof createRegistrationSchema>>;

export function RegistrationPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  const registrationSchema = useMemo(() => createRegistrationSchema(t), [t]);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
  });

  const selectedEventId = watch('eventId');
  const openEvents = events.filter((event) => isEventOpenForRegistration(event.eventDate, event.eventTime));
  const selectedEvent = openEvents.find((e) => e.id === Number(selectedEventId));
  const isSelectedEventEnded = selectedEventId && !selectedEvent;

  useEffect(() => {
    Promise.all([fetchEvents(), fetchParticipants()])
      .then(([eventsData, participantsData]) => {
        setEvents(eventsData);
        setParticipants(participantsData);
      })
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (data: RegistrationForm) => {
    try {
      await createRegistration(data);
      showToast(t('registrations.success'));
      const updatedEvents = await fetchEvents();
      setEvents(updatedEvents);
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    }
  };

  if (loading) return <GlassLayout><LoadingSkeleton rows={2} /></GlassLayout>;

  return (
    <GlassLayout>
      <PageHeader
        title={t('registrations.title')}
        subtitle={t('registrations.subtitle')}
      />

      <GlassCard className="form-page">
        <form className="form-page__form" onSubmit={handleSubmit(onSubmit)}>
          <GlassSelect
            label={t('registrations.event')}
            placeholder={t('common.select')}
            options={openEvents.map((e) => ({
              value: e.id,
              label: t('registrations.eventOption', { name: e.name, slots: e.availableSlots }),
            }))}
            {...register('eventId', { valueAsNumber: true })}
            error={errors.eventId?.message}
          />

          {selectedEvent && (
            <div className="registration-info glass-panel">
              <span>{t('registrations.enrolledSummary', { enrolled: selectedEvent.enrolledCount, capacity: selectedEvent.capacity })}</span>
              <span className={selectedEvent.availableSlots > 0 ? 'badge badge-success' : 'badge badge-warning'}>
                {t('registrations.availableSlots', { count: selectedEvent.availableSlots })}
              </span>
            </div>
          )}

          <GlassSelect
            label={t('registrations.participant')}
            placeholder={t('common.select')}
            options={participants.map((p) => ({
              value: p.id,
              label: t('registrations.participantOption', { name: p.name, email: p.email }),
            }))}
            {...register('participantId', { valueAsNumber: true })}
            error={errors.participantId?.message}
          />

          <div className="form-page__actions">
            <GlassButton type="submit" variant="primary" disabled={isSubmitting || isSelectedEventEnded || openEvents.length === 0}>
              {isSubmitting ? t('registrations.registering') : t('registrations.register')}
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </GlassLayout>
  );
}
