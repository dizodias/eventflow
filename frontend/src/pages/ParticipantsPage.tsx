import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchParticipants } from '../api/participantsApi';
import type { Participant } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { RoleGate } from '../components/RoleGate';
import './ParticipantsPage.css';

export function ParticipantsPage() {
  const { t } = useTranslation();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParticipants()
      .then(setParticipants)
      .finally(() => setLoading(false));
  }, []);

  return (
    <GlassLayout>
      <PageHeader
        title={t('participants.title')}
        subtitle={t('participants.subtitle')}
        actions={
          <RoleGate role="ADMIN">
            <Link to="/participants/new">
              <GlassButton variant="primary">{t('participants.newParticipant')}</GlassButton>
            </Link>
          </RoleGate>
        }
      />

      {loading && <LoadingSkeleton rows={4} />}

      {!loading && participants.length === 0 && (
        <EmptyState message={t('participants.noParticipants')} />
      )}

      {!loading && participants.length > 0 && (
        <GlassCard className="participants-table glass-panel">
          <div className="participants-table__header">
            <span>{t('common.name')}</span>
            <span>{t('common.email')}</span>
          </div>
          {participants.map((participant) => (
            <Link
              key={participant.id}
              to={`/participants/${participant.id}`}
              className="participants-table__row glass-panel-hover"
            >
              <span>{participant.name}</span>
              <span className="participants-table__email">{participant.email}</span>
            </Link>
          ))}
        </GlassCard>
      )}
    </GlassLayout>
  );
}
