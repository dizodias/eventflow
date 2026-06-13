import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { createParticipant, fetchParticipant, updateParticipant } from '../api/participantsApi';
import { getApiErrorMessage } from '../api/client';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassInput } from '../components/GlassInput';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/ToastProvider';
import './FormPage.css';

const createParticipantSchema = (t: TFunction) => z.object({
  name: z.string().min(1, t('validation.nameRequired')),
  email: z.string().min(1, t('validation.emailRequired')).email(t('validation.emailInvalid')),
});

type ParticipantForm = z.infer<ReturnType<typeof createParticipantSchema>>;

export function ParticipantFormPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const participantSchema = useMemo(() => createParticipantSchema(t), [t]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ParticipantForm>({
    resolver: zodResolver(participantSchema),
    defaultValues: { name: '', email: '' },
  });

  useEffect(() => {
    if (isEdit && id) {
      fetchParticipant(Number(id)).then((participant) => {
        reset({ name: participant.name, email: participant.email });
      });
    }
  }, [id, isEdit, reset]);

  const onSubmit = async (data: ParticipantForm) => {
    try {
      if (isEdit && id) {
        await updateParticipant(Number(id), data);
        showToast(t('participants.updatedSuccess'));
      } else {
        await createParticipant(data);
        showToast(t('participants.createdSuccess'));
      }
      navigate('/participants');
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    }
  };

  return (
    <GlassLayout>
      <PageHeader
        title={isEdit ? t('participants.editParticipant') : t('participants.newParticipant')}
        subtitle={isEdit ? t('participants.updateParticipant') : t('participants.createParticipant')}
      />

      <GlassCard className="form-page">
        <form className="form-page__form" onSubmit={handleSubmit(onSubmit)}>
          <GlassInput label={t('common.name')} {...register('name')} error={errors.name?.message} />
          <GlassInput label={t('common.email')} type="email" {...register('email')} error={errors.email?.message} />

          <div className="form-page__actions">
            <GlassButton type="button" onClick={() => navigate('/participants')}>{t('common.cancel')}</GlassButton>
            <GlassButton type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? t('common.saving') : isEdit ? t('common.update') : t('common.create')}
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </GlassLayout>
  );
}
