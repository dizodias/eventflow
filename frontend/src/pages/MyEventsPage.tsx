import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchMyEvents } from '../api/meApi';
import type { Event } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { formatEventDateTime } from '../utils/formatEventDateTime';
import './EventsPage.css';

export function MyEventsPage() {
  const { t } = useTranslation();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyEvents()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  return (
    <GlassLayout>
      <PageHeader
        title={t('myEvents.title')}
        subtitle={t('myEvents.subtitle')}
      />

      {loading && <LoadingSkeleton rows={3} />}

      {!loading && events.length === 0 && (
        <EmptyState message={t('myEvents.empty')} />
      )}

      {!loading && events.length > 0 && (
        <div className="events-grid">
          {events.map((event) => (
            <Link key={event.id} to={`/events/${event.id}`}>
              <GlassCard hover className="event-card">
                <div className="event-card__header">
                  <h2 className="event-card__title">{event.name}</h2>
                  <span className="badge badge-success">{t('common.registered')}</span>
                </div>
                <p className="event-card__meta">{formatEventDateTime(event.eventDate, event.eventTime)} · {event.location}</p>
                <p className="event-card__desc">{event.description}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </GlassLayout>
  );
}
