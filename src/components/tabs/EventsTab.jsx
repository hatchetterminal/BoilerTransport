import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Clock, ChevronRight, Car, Bus, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatEventDate, formatEventTime, groupCampusEvents } from '@/lib/event-utils';
import { useCampusEvents } from '@/hooks/useTransportData';
import { eventsMetadata, EVENT_PARKING_URL } from '@/data/purdueEventsData';
import { tabScrollRefs } from '../common/BottomNav';
import ExternalResourceLink from '../common/ExternalResourceLink';
import { normalizeErrorMessage } from '@/lib/transport-utils';
import { ErrorState, LoadingState } from '../common/DataState';

export default function EventsTab({ activeEvent }) {
  const [expandedEventId, setExpandedEventId] = useState(activeEvent?.id);

  const { data: events = [], isLoading, isError, error, refetch } = useCampusEvents();

  useEffect(() => {
    if (activeEvent?.id) setExpandedEventId(activeEvent.id);
  }, [activeEvent?.id]);

  const eventGroups = groupCampusEvents(events.filter((event) => event.id !== activeEvent?.id));

  const scrollRef = useRef(null);
  useEffect(() => {
    tabScrollRefs.events = scrollRef;
    return () => {
      delete tabScrollRefs.events;
    };
  }, []);

  const renderEventCard = (event) => {
    const isExpanded = expandedEventId === event.id;
    const isActive = event.id === activeEvent?.id;

    return (
      <motion.div
        key={event.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3"
      >
        <Card
          className={`
            overflow-hidden cursor-pointer transition-all
            ${isActive ? 'ring-2 ring-[#CEB888] ring-offset-2' : ''}
          `}
        >
          {/* Header */}
          <div className="relative p-4">
            <button
              type="button"
              onClick={() => setExpandedEventId(isExpanded ? null : event.id)}
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${event.title}, ${formatEventDate(event.date)}, ${formatEventTime(event)}, ${event.venue}`}
              className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="flex items-center gap-3">
              <time
                dateTime={event.date}
                className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-[#CEB888]/20 py-2 text-foreground"
              >
                <span className="text-xs font-semibold uppercase tracking-wide">
                  {formatEventDate(event.date, {
                    weekday: 'short',
                    month: undefined,
                    day: undefined,
                    year: undefined,
                  })}
                </span>
                <span className="text-2xl font-bold">{Number(event.date.slice(-2))}</span>
              </time>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground">
                  {isActive && <Badge>Today</Badge>}
                  {event.sport_label || event.event_type}
                </div>
                <h3 className="my-1 font-bold leading-tight">{event.title}</h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {formatEventTime(event)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {event.venue}
                  </span>
                </div>
              </div>
              <ChevronRight
                className={`size-4 shrink-0 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              />
            </div>
          </div>

          {/* Expanded Content */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-2 space-y-4 border-t border-border">
                  {event.description && (
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  )}
                  {/* Game-day parking */}
                  <div className="bg-background rounded-xl p-4">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Car className="w-4 h-4" />
                      Game-day parking
                    </h4>

                    <p className="text-sm font-medium text-foreground">{event.parking?.summary}</p>
                    <ul className="mt-2 space-y-2 text-sm text-muted-foreground list-disc pl-4">
                      {event.parking?.rules?.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                    {event.parking?.alternatives && (
                      <p className="mt-3 text-sm text-muted-foreground">
                        {event.parking.alternatives}
                      </p>
                    )}
                  </div>
                  {event.parking?.transit && (
                    <div className="bg-blue-50 dark:bg-blue-950/50 rounded-xl p-4">
                      <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                        <Bus className="w-4 h-4" /> Transit Changes
                      </h4>
                      <p className="text-sm text-muted-foreground">{event.parking.transit}</p>
                    </div>
                  )}
                  <div className="flex flex-col items-start">
                    <ExternalResourceLink
                      href={event.source_url}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-2"
                    >
                      Check official schedule{' '}
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </ExternalResourceLink>
                    <ExternalResourceLink
                      href={EVENT_PARKING_URL}
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-2"
                    >
                      Current parking guidance{' '}
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </ExternalResourceLink>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    );
  };

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto px-4 pt-3 pb-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-1">
        <h2 className="text-xl font-bold">Home games</h2>
        <span className="text-xs text-muted-foreground">
          Checked{' '}
          <time dateTime={eventsMetadata.verified_on}>
            {formatEventDate(eventsMetadata.verified_on, { weekday: undefined })}
          </time>
        </span>
      </div>
      {isLoading ? (
        <LoadingState message="Loading events…" />
      ) : isError ? (
        <ErrorState
          message={normalizeErrorMessage(error, 'Unable to load campus events')}
          onRetry={refetch}
        />
      ) : eventGroups.length === 0 && !activeEvent ? (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <Calendar className="w-12 h-12 text-muted-foreground/60 mb-3" />
          <h3 className="font-semibold text-foreground">No upcoming games listed</h3>
          <ExternalResourceLink
            href="https://purduesports.com/calendar"
            className="underline py-3 text-sm"
          >
            Purdue Athletics calendar
          </ExternalResourceLink>
        </div>
      ) : (
        <>
          {/* Active Event Alert */}
          {activeEvent && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Game Day
              </h2>
              {renderEventCard(activeEvent)}
            </div>
          )}

          {eventGroups.map((group) => (
            <div key={group.label} className="mb-6">
              <h2 className="text-lg font-bold text-foreground mb-3">{group.label}</h2>
              {group.events.map(renderEventCard)}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
