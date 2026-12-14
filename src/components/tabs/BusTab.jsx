import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { campusDate } from '@/lib/event-utils';
import { useBusRoutes } from '@/hooks/useTransportData';
import { transitMetadata } from '@/data/campusTransitData';
import { tabScrollRefs } from '../common/BottomNav';
import SearchBar from '../common/SearchBar';
import ExternalResourceLink from '../common/ExternalResourceLink';

export default function BusTab({ preferences, toggleFavorite, isSavingPreferences }) {
  const { data: routes = [] } = useBusRoutes();
  const today = campusDate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const favorites = preferences.favorite_routes || [];
  const [favoritesOnly, setFavoritesOnly] = useState(params.get('favorites') === '1');
  const scrollRef = useRef(null);
  const selectedRouteId = params.get('route');
  useEffect(() => {
    tabScrollRefs.bus = scrollRef;
    return () => {
      delete tabScrollRefs.bus;
    };
  }, []);
  useEffect(() => {
    setFavoritesOnly(params.get('favorites') === '1');
  }, [params]);
  useEffect(() => {
    if (selectedRouteId)
      document.getElementById(selectedRouteId)?.scrollIntoView({ block: 'nearest' });
  }, [selectedRouteId]);
  const filtered = routes.filter(
    (route) =>
      `${route.name} ${route.stops.join(' ')}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!favoritesOnly || favorites.includes(route.id)),
  );

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto px-4 pt-3 pb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Campus routes</h2>
        <ExternalResourceLink
          href={transitMetadata.tracking_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-[#CEB888] px-3 py-2 text-sm font-semibold text-neutral-900"
        >
          Track in Flexigo <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </ExternalResourceLink>
      </div>

      {today >= '2026-12-03' && today <= '2027-01-10' && (
        <ExternalResourceLink
          className="block rounded-xl bg-[#CEB888]/20 p-3 text-sm"
          href={transitMetadata.winter_notice_url}
        >
          <strong className="flex items-center gap-2">
            Winter break <ExternalLink className="size-4" />
          </strong>
          Fixed routes pause Dec 19–Jan 10. On-demand rides resume Jan 10.
        </ExternalResourceLink>
      )}
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search routes or selected stops"
      />
      <button
        type="button"
        aria-pressed={favoritesOnly}
        onClick={() => setFavoritesOnly(!favoritesOnly)}
        className="flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 text-sm"
      >
        <Star
          className={`h-4 w-4 ${favoritesOnly ? 'fill-amber-400 text-amber-500' : ''}`}
          aria-hidden="true"
        />{' '}
        Saved routes only
      </button>
      <p className="text-xs text-muted-foreground">
        Fall and spring weekdays · Eastern time. Check Flexigo for holiday service and reservations.
      </p>
      {filtered.map((route) => (
        <Card
          key={route.id}
          id={route.id}
          className={`p-4 ${selectedRouteId === route.id ? 'ring-2 ring-[#CEB888]' : ''}`}
        >
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{route.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{route.service_hours}</p>
            </div>
            <button
              type="button"
              disabled={isSavingPreferences}
              aria-pressed={favorites.includes(route.id)}
              aria-label={`${favorites.includes(route.id) ? 'Remove' : 'Save'} ${route.name}${favorites.includes(route.id) ? ' from favorites' : ' to favorites'}`}
              onClick={() => toggleFavorite('favorite_routes', route.id)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-muted disabled:opacity-50"
            >
              <Star
                className={`h-5 w-5 ${favorites.includes(route.id) ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`}
                aria-hidden="true"
              />
            </button>
          </div>
          <p className="mt-3 text-xs font-semibold text-muted-foreground">Selected stops</p>
          <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground space-y-1">
            {route.stops.map((stop) => (
              <li key={stop}>{stop}</li>
            ))}
          </ul>
        </Card>
      ))}
      {filtered.length === 0 && (
        <p role="status" className="py-6 text-center text-sm text-muted-foreground">
          No routes match. Try another search or turn off Saved routes only.
        </p>
      )}
      <ExternalResourceLink
        href={transitMetadata.source_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-2"
      >
        Official routes and service notices <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </ExternalResourceLink>
      <Card className="p-4">
        <h3 className="font-semibold">Travel beyond campus</h3>
        <ExternalResourceLink
          href={transitMetadata.citybus_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-2"
        >
          Get the MyCityBus app <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </ExternalResourceLink>
      </Card>
      <p className="text-xs text-muted-foreground">
        Route reference checked{' '}
        <time dateTime={transitMetadata.verified_on}>{transitMetadata.verified_on}</time>. No live
        feed is connected to Boiler Transport.
      </p>
    </div>
  );
}
