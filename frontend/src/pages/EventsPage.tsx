import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchEvents } from '../api/eventsApi';
import type { Event } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton, EmptyState } from '../components/LoadingSkeleton';
import { RoleGate } from '../components/RoleGate';
import { formatEventDateTime } from '../utils/formatEventDateTime';
import { getEventDateLabel } from '../utils/getEventDateLabel';
import { filterEventsByStatus, type EventStatusFilter } from '../utils/eventStatusFilter';
import { sortEvents, type EventSortOption } from '../utils/sortEvents';
import './EventsPage.css';

export function EventsPage() {
  const { t } = useTranslation();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<EventSortOption>('dateAsc');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<EventStatusFilter>('active');

  const sortOptions = useMemo<{ value: EventSortOption; label: string }[]>(() => [
    { value: 'dateAsc', label: t('events.sort.dateAsc') },
    { value: 'dateDesc', label: t('events.sort.dateDesc') },
    { value: 'nameAsc', label: t('events.sort.nameAsc') },
    { value: 'nameDesc', label: t('events.sort.nameDesc') },
    { value: 'availabilityDesc', label: t('events.sort.availabilityDesc') },
    { value: 'availabilityAsc', label: t('events.sort.availabilityAsc') },
    { value: 'capacityDesc', label: t('events.sort.capacityDesc') },
    { value: 'enrolledDesc', label: t('events.sort.enrolledDesc') },
  ], [t]);

  const statusOptions = useMemo<{ value: EventStatusFilter; label: string }[]>(() => [
    { value: 'active', label: t('events.filter.active') },
    { value: 'ended', label: t('events.filter.ended') },
    { value: 'all', label: t('events.filter.all') },
  ], [t]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const statusMatched = filterEventsByStatus(events, statusFilter);
    const matchedEvents = query
      ? statusMatched.filter((event) => event.name.toLowerCase().includes(query))
      : statusMatched;

    return sortEvents(matchedEvents, sortBy);
  }, [events, searchQuery, sortBy, statusFilter]);

  const emptyFilteredMessage = searchQuery.trim()
    ? t('events.search.noResults')
    : t('events.filter.noResults');

  useEffect(() => {
    fetchEvents()
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  return (
    <GlassLayout>
      <PageHeader
        title={t('events.title')}
        subtitle={t('events.subtitle')}
        actions={
          <RoleGate role="ADMIN">
            <Link to="/events/new">
              <GlassButton variant="primary">{t('events.newEvent')}</GlassButton>
            </Link>
          </RoleGate>
        }
      />

      {!loading && events.length > 0 && (
        <div className="events-toolbar glass-panel">
          <input
            id="events-search"
            type="search"
            className="glass-input events-toolbar__search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t('events.search.placeholder')}
            aria-label={t('events.search.label')}
          />

          <div className="events-toolbar__controls">
            <div className="events-toolbar__field">
              <label htmlFor="events-status" className="events-toolbar__label">
                {t('events.filter.label')}
              </label>
              <select
                id="events-status"
                className="glass-select events-toolbar__select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as EventStatusFilter)}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="events-toolbar__field">
              <label htmlFor="events-sort" className="events-toolbar__label">
                {t('events.sort.label')}
              </label>
              <select
                id="events-sort"
                className="glass-select events-toolbar__select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as EventSortOption)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {loading && <LoadingSkeleton rows={4} />}

      {!loading && events.length === 0 && (
        <EmptyState message={t('events.noEvents')} />
      )}

      {!loading && events.length > 0 && filteredEvents.length === 0 && (
        <EmptyState message={emptyFilteredMessage} />
      )}

      {!loading && filteredEvents.length > 0 && (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const dateLabel = getEventDateLabel(event.eventDate, event.eventTime);
            const dateLabelClass = dateLabel ? `badge badge-date badge-date--${dateLabel}` : '';

            return (
            <Link key={event.id} to={`/events/${event.id}`}>
              <GlassCard hover className="event-card">
                <div className="event-card__header">
                  <h2 className="event-card__title">{event.name}</h2>
                  <div className="event-card__badges">
                    {dateLabel && (
                      <span className={dateLabelClass}>
                        {t(`events.labels.${dateLabel}`)}
                      </span>
                    )}
                    <span className={event.availableSlots > 0 ? 'badge badge-success' : 'badge badge-warning'}>
                      {t('events.slotsLeft', { count: event.availableSlots })}
                    </span>
                  </div>
                </div>
                <p className="event-card__meta">{formatEventDateTime(event.eventDate, event.eventTime)} · {event.location}</p>
                <p className="event-card__desc">{event.description}</p>
                <p className="event-card__capacity">
                  {t('events.enrolledCount', { enrolled: event.enrolledCount, capacity: event.capacity })}
                </p>
              </GlassCard>
            </Link>
            );
          })}
        </div>
      )}
    </GlassLayout>
  );
}
