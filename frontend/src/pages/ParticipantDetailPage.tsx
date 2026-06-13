import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { deleteParticipant, fetchParticipant, fetchParticipantEvents } from '../api/participantsApi';
import { getApiErrorMessage } from '../api/client';
import type { Event, Participant } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { GlassModal } from '../components/GlassModal';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { RoleGate } from '../components/RoleGate';
import { useToast } from '../components/ToastProvider';
import { formatEventDateTime } from '../utils/formatEventDateTime';
import './DetailPage.css';

export function ParticipantDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const participantId = Number(id);
    Promise.all([fetchParticipant(participantId), fetchParticipantEvents(participantId)])
      .then(([participantData, eventsData]) => {
        setParticipant(participantData);
        setEvents(eventsData);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!participant) return;
    setDeleting(true);
    try {
      await deleteParticipant(participant.id);
      showToast(t('participants.deletedSuccess'));
      navigate('/participants');
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) return <GlassLayout><LoadingSkeleton rows={3} /></GlassLayout>;
  if (!participant) return <GlassLayout><EmptyState message={t('participants.notFound')} /></GlassLayout>;

  return (
    <GlassLayout>
      <PageHeader
        title={participant.name}
        subtitle={participant.email}
        actions={
          <RoleGate role="ADMIN">
            <Link to={`/participants/${participant.id}/edit`}>
              <GlassButton>{t('common.edit')}</GlassButton>
            </Link>
            <GlassButton variant="danger" onClick={() => setDeleteOpen(true)}>{t('common.delete')}</GlassButton>
          </RoleGate>
        }
      />

      <GlassCard className="detail-card">
        <h3 className="detail-card__heading">{t('participants.registeredEvents')}</h3>
        {events.length === 0 ? (
          <p className="detail-card__text">{t('participants.noEventsRegistered')}</p>
        ) : (
          <ul className="detail-list">
            {events.map((event) => (
              <li key={event.id}>
                <Link to={`/events/${event.id}`} className="detail-list__link">
                  <span>{event.name}</span>
                  <span className="detail-list__meta">{formatEventDateTime(event.eventDate, event.eventTime)} · {event.location}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassModal
        isOpen={deleteOpen}
        title={t('participants.deleteTitle')}
        message={t('participants.deleteMessage')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        loading={deleting}
      />
    </GlassLayout>
  );
}
