import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { createEvent, fetchEvent, updateEvent } from '../api/eventsApi';
import { getApiErrorMessage } from '../api/client';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassInput } from '../components/GlassInput';
import { GlassTextarea } from '../components/GlassTextarea';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/ToastProvider';
import './FormPage.css';

import { normalizeEventTime } from '../utils/eventSchedule';

const createEventSchema = (t: TFunction) => z.object({
  name: z.string().min(1, t('validation.nameRequired')),
  description: z.string(),
  eventDate: z.string().min(1, t('validation.dateRequired')),
  eventTime: z.string(),
  location: z.string(),
  capacity: z.number().min(1, t('validation.capacityMin')),
});

type EventForm = z.infer<ReturnType<typeof createEventSchema>>;

export function EventFormPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const eventSchema = useMemo(() => createEventSchema(t), [t]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EventForm>({
    resolver: zodResolver(eventSchema),
    defaultValues: { name: '', description: '', eventDate: '', eventTime: '', location: '', capacity: 1 },
  });

  useEffect(() => {
    if (isEdit && id) {
      fetchEvent(Number(id)).then((event) => {
        reset({
          name: event.name,
          description: event.description ?? '',
          eventDate: event.eventDate,
          eventTime: normalizeEventTime(event.eventTime) ?? '',
          location: event.location ?? '',
          capacity: event.capacity,
        });
      });
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data: EventForm) => {
    const payload = {
      ...data,
      eventTime: data.eventTime.trim() ? data.eventTime.trim() : null,
    };

    try {
      if (isEdit && id) {
        await updateEvent(Number(id), payload);
        showToast(t('events.updatedSuccess'));
      } else {
        await createEvent(payload);
        showToast(t('events.createdSuccess'));
      }
      navigate('/events');
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    }
  };

  return (
    <GlassLayout>
      <PageHeader
        title={isEdit ? t('events.editEvent') : t('events.newEvent')}
        subtitle={isEdit ? t('events.updateEvent') : t('events.createEvent')}
      />

      <GlassCard className="form-page">
        <form className="form-page__form" onSubmit={handleSubmit(onSubmit)}>
          <GlassInput label={t('common.name')} {...register('name')} error={errors.name?.message} />
          <GlassTextarea label={t('common.description')} {...register('description')} error={errors.description?.message} />
          <div className="form-page__row">
            <GlassInput label={t('common.date')} type="date" {...register('eventDate')} error={errors.eventDate?.message} />
            <GlassInput label={t('common.time')} type="time" {...register('eventTime')} error={errors.eventTime?.message} />
          </div>
          <GlassInput label={t('common.location')} {...register('location')} error={errors.location?.message} />
          <GlassInput label={t('common.capacity')} type="number" min={1} {...register('capacity', { valueAsNumber: true })} error={errors.capacity?.message} />

          <div className="form-page__actions">
            <GlassButton type="button" onClick={() => navigate('/events')}>{t('common.cancel')}</GlassButton>
            <GlassButton type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? t('common.saving') : isEdit ? t('common.update') : t('common.create')}
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </GlassLayout>
  );
}
