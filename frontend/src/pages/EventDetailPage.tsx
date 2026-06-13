import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { deleteEvent, fetchEvent, fetchEventParticipants } from '../api/eventsApi';
import { cancelMyEventRegistration, fetchProfile, registerForEvent } from '../api/meApi';
import { getApiErrorMessage } from '../api/client';
import type { Event, Participant, Profile } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { GlassModal } from '../components/GlassModal';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { RoleGate } from '../components/RoleGate';
import { useToast } from '../components/ToastProvider';
import { formatEventDateTime } from '../utils/formatEventDateTime';
import { getEventDateLabel } from '../utils/getEventDateLabel';
import { isEventOpenForRegistration } from '../utils/isEventOpenForRegistration';
import './DetailPage.css';

export function EventDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [registering, setRegistering] = useState(false);

  const eventId = Number(id);

  const loadEventData = useCallback(async () => {
    const [eventData, participantsData, profileData] = await Promise.all([
      fetchEvent(eventId),
      fetchEventParticipants(eventId),
      fetchProfile().catch(() => null),
    ]);
    setEvent(eventData);
    setParticipants(participantsData);
    setProfile(profileData);
  }, [eventId]);

  useEffect(() => {
    loadEventData().finally(() => setLoading(false));
  }, [loadEventData]);

  const dateLabel = event ? getEventDateLabel(event.eventDate, event.eventTime) : null;
  const isEventOpen = event ? isEventOpenForRegistration(event.eventDate, event.eventTime) : false;

  const userParticipant = useMemo(() => {
    if (!profile?.email) {
      return null;
    }
    return participants.find((participant) => participant.email === profile.email);
  }, [participants, profile]);

  const isUserRegistered = Boolean(userParticipant);
  const hasCompleteProfile = Boolean(profile?.name?.trim() && profile?.email?.trim());
  const canRegister = !isUserRegistered && isEventOpen && (event?.availableSlots ?? 0) > 0;

  const handleRegister = async () => {
    if (!event) return;
    setRegistering(true);
    try {
      await registerForEvent(event.id);
      showToast(t('events.registerForEventSuccess'));
      await loadEventData();
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    } finally {
      setRegistering(false);
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    setDeleting(true);
    try {
      await deleteEvent(event.id);
      showToast(t('events.deletedSuccess'));
      navigate('/events');
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!event) return;
    setCanceling(true);
    try {
      await cancelMyEventRegistration(event.id);
      showToast(t('events.cancelRegistrationSuccess'));
      await loadEventData();
    } catch (err) {
      showToast(getApiErrorMessage(err, t), 'error');
    } finally {
      setCanceling(false);
      setCancelOpen(false);
    }
  };

  if (loading) return <GlassLayout><LoadingSkeleton rows={3} /></GlassLayout>;
  if (!event) return <GlassLayout><EmptyState message={t('events.notFound')} /></GlassLayout>;

  return (
    <GlassLayout>
      <PageHeader
        title={event.name}
        subtitle={`${formatEventDateTime(event.eventDate, event.eventTime)} · ${event.location}`}
        actions={
          <RoleGate role="ADMIN">
            <Link to={`/events/${event.id}/edit`}>
              <GlassButton>{t('common.edit')}</GlassButton>
            </Link>
            <GlassButton variant="danger" onClick={() => setDeleteOpen(true)}>
              {t('common.delete')}
            </GlassButton>
          </RoleGate>
        }
      />

      <div className="detail-grid">
        <GlassCard className="detail-card detail-card--summary">
          <div className="detail-badges">
            {dateLabel && (
              <span className={`badge badge-date badge-date--${dateLabel}`}>
                {t(`events.labels.${dateLabel}`)}
              </span>
            )}
            <span className={event.availableSlots > 0 ? 'badge badge-success' : 'badge badge-warning'}>
              {t('events.slotsLeft', { count: event.availableSlots })}
            </span>
            {isUserRegistered && (
              <span className="badge badge-success">{t('common.registered')}</span>
            )}
          </div>

          <div>
            <h3 className="detail-card__heading">{t('common.details')}</h3>
            <p className="detail-card__text">{event.description || t('events.noDescription')}</p>
          </div>

          <div className="detail-stats">
            <div className="detail-stat">
              <span className="detail-stat__label">{t('common.capacity')}</span>
              <span className="detail-stat__value">{event.capacity}</span>
            </div>
            <div className="detail-stat">
              <span className="detail-stat__label">{t('common.enrolled')}</span>
              <span className="detail-stat__value">{event.enrolledCount}</span>
            </div>
            <div className="detail-stat">
              <span className="detail-stat__label">{t('common.available')}</span>
              <span className="detail-stat__value">{event.availableSlots}</span>
            </div>
          </div>

          {isUserRegistered && isEventOpen && (
            <div className="detail-enrollment">
              <p className="detail-enrollment__status">
                <span className="badge badge-success">{t('common.registered')}</span>
                {t('events.youAreRegistered')}
              </p>
              <p className="detail-enrollment__hint">{t('events.cancelRegistrationHint')}</p>
              <GlassButton variant="danger" onClick={() => setCancelOpen(true)}>
                {t('events.cancelRegistration')}
              </GlassButton>
            </div>
          )}

          {!isUserRegistered && isEventOpen && (
            <div className="detail-enrollment">
              {!hasCompleteProfile ? (
                <p className="detail-enrollment__hint">
                  {t('events.completeProfileHint')}{' '}
                  <Link to="/profile" className="detail-enrollment__link">{t('nav.profile')}</Link>
                </p>
              ) : canRegister ? (
                <GlassButton variant="primary" onClick={handleRegister} disabled={registering}>
                  {t('events.registerForEvent')}
                </GlassButton>
              ) : (
                <p className="detail-enrollment__hint">{t('events.noSlotsAvailable')}</p>
              )}
            </div>
          )}
        </GlassCard>

        <GlassCard className="detail-card detail-card--participants">
          <div className="detail-card__heading-row">
            <h3 className="detail-card__heading">{t('events.registeredParticipants')}</h3>
            <span className="detail-card__count">{participants.length}</span>
          </div>

          {participants.length === 0 ? (
            <p className="detail-card__text">{t('events.noParticipantsRegistered')}</p>
          ) : (
            <div className="detail-list-scroll">
              <ul className="detail-list">
                {participants.map((participant) => {
                  const isCurrentUser = participant.email === profile?.email;

                  return (
                    <li key={participant.id}>
                      <Link
                        to={`/participants/${participant.id}`}
                        className={`detail-list__link${isCurrentUser ? ' detail-list__link--highlight' : ''}`}
                      >
                        <span>{participant.name}</span>
                        <span className="detail-list__meta">{participant.email}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </GlassCard>
      </div>

      <GlassModal
        isOpen={deleteOpen}
        title={t('events.deleteTitle')}
        message={t('events.deleteMessage')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        loading={deleting}
      />

      <GlassModal
        isOpen={cancelOpen}
        title={t('events.cancelRegistrationTitle')}
        message={t('events.cancelRegistrationMessage')}
        confirmLabel={t('events.cancelRegistration')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleCancelRegistration}
        onCancel={() => setCancelOpen(false)}
        loading={canceling}
      />
    </GlassLayout>
  );
}
