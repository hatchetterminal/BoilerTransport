import { Link } from 'react-router-dom';
import { ArrowRight, BusFront, CircleParking, Loader2, Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBusRoutes, useParkingLots } from '@/hooks/useTransportData';
import { getParkingFacilityLabel } from '@/lib/parking-utils';

export default function ProfileFavorites({ preferences, isSavingPreferences, toggleFavorite }) {
  const parkingQuery = useParkingLots();
  const busQuery = useBusRoutes();
  const favoriteLots = (parkingQuery.data || []).filter((lot) =>
    preferences.favorite_lots?.includes(lot.id),
  );
  const favoriteRoutes = (busQuery.data || []).filter((route) =>
    preferences.favorite_routes?.includes(route.id),
  );

  return (
    <section aria-labelledby="profile-favorites-label">
      <Card className="overflow-hidden">
        <div className="px-4 pt-4 pb-3">
          <h3
            id="profile-favorites-label"
            className="flex items-center gap-2 font-semibold text-foreground"
          >
            <Star className="h-4 w-4 fill-[#CEB888] text-[#CEB888]" aria-hidden="true" />
            Saved Favorites
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">Keep your usual stops close.</p>
        </div>

        <Tabs defaultValue="parking">
          <div className="px-4">
            <TabsList
              className="grid h-12 w-full grid-cols-2 p-0.5"
              aria-label="Saved favorite type"
            >
              <TabsTrigger value="parking" className="h-11 gap-2 px-2">
                <CircleParking className="h-4 w-4 shrink-0" aria-hidden="true" />
                Parking
                <FavoriteCount query={parkingQuery} count={favoriteLots.length} />
              </TabsTrigger>
              <TabsTrigger value="bus" className="h-11 gap-2 px-2">
                <BusFront className="h-4 w-4 shrink-0" aria-hidden="true" />
                Bus
                <FavoriteCount query={busQuery} count={favoriteRoutes.length} />
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="parking" className="mt-3">
            <FavoritePanel
              kind="parking"
              query={parkingQuery}
              items={favoriteLots}
              isSavingPreferences={isSavingPreferences}
              onRemove={(id) => toggleFavorite('favorite_lots', id)}
            />
          </TabsContent>
          <TabsContent value="bus" className="mt-3">
            <FavoritePanel
              kind="bus"
              query={busQuery}
              items={favoriteRoutes}
              isSavingPreferences={isSavingPreferences}
              onRemove={(id) => toggleFavorite('favorite_routes', id)}
            />
          </TabsContent>
        </Tabs>
      </Card>
    </section>
  );
}

function FavoriteCount({ query, count }) {
  return (
    <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
      {query.isLoading || query.isError ? '—' : count}
    </span>
  );
}

function FavoritePanel({ kind, query, items, isSavingPreferences, onRemove }) {
  const isParking = kind === 'parking';
  const browsePath = isParking ? '/parking?view=list&permit=all' : '/bus';
  const favoritesPath = isParking
    ? '/parking?favorites=1&view=list&permit=all'
    : '/bus?favorites=1';
  const Icon = isParking ? CircleParking : BusFront;

  if (query.isLoading) {
    return (
      <div
        className="flex min-h-32 items-center justify-center gap-2 px-4 text-sm text-muted-foreground"
        role="status"
      >
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading saved {isParking ? 'parking' : 'routes'}…
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="px-4 pb-4 text-center">
        <p className="pt-3 text-sm text-muted-foreground" role="alert">
          Saved {isParking ? 'parking' : 'routes'} couldn’t be loaded.
        </p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-1 min-h-11 rounded-lg px-4 text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-4 pt-2 pb-4 text-center">
        <Icon className="mx-auto mb-2 h-6 w-6 text-muted-foreground/70" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">
          {isParking ? 'Your parking, one tap away' : 'Your routes, ready to go'}
        </p>
        <p className="mx-auto mt-1 max-w-64 text-xs leading-relaxed text-muted-foreground">
          {isParking
            ? 'Tap a star on a parking area to save it here.'
            : 'Tap a star on a bus route to save it here.'}
        </p>
        <Link
          to={browsePath}
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isParking ? 'Find parking' : 'Explore bus routes'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y px-4">
        {items.slice(0, 3).map((item) => (
          <li key={item.id} className="flex items-center gap-2 py-1">
            <Link
              to={
                isParking
                  ? `/parking?lot=${encodeURIComponent(item.id)}&permit=all&favorites=0`
                  : `/bus?route=${encodeURIComponent(item.id)}`
              }
              aria-label={`View ${item.name}${isParking ? '' : `, route ${item.short_name}`}`}
              className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-lg py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CEB888]/15 text-foreground">
                {isParking ? (
                  <CircleParking className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <span className="text-sm font-bold">{item.short_name}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {isParking
                    ? `${item.code || 'Parking'} · ${getParkingFacilityLabel(item)}`
                    : `Sample route${item.frequency_minutes ? ` · Every ${item.frequency_minutes} min` : ''}`}
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              disabled={isSavingPreferences}
              aria-label={`Remove ${item.name} from favorites`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-muted disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Star className="h-4 w-4 fill-[#CEB888] text-[#CEB888]" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <Link
        to={favoritesPath}
        className="mt-1 flex min-h-12 items-center justify-between gap-2 border-t px-4 py-3 text-sm font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span>
          View all saved {isParking ? 'parking' : 'routes'} ({items.length})
        </span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </>
  );
}
