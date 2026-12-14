import { parkingPermitTypes as allPermits } from '@/data/purdueParkingData';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CircleParking, List, LocateFixed, Map, SlidersHorizontal, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import ParkingMap from '../parking/ParkingMap';
import ParkingListItem from '../parking/ParkingListItem';
import LotDetailSheet from '../parking/LotDetailSheet';
import SavedParking from '../parking/SavedParking';
import SearchBar from '../common/SearchBar';
import { tabScrollRefs } from '../common/BottomNav';
import { ErrorState, LoadingState } from '../common/DataState';
import { useParkingLots } from '@/hooks/useTransportData';
import { decorateLotsForEvent, normalizeErrorMessage } from '@/lib/transport-utils';
import {
  PARKING_CATEGORY_OPTIONS,
  PARKING_SORT_OPTIONS,
  filterParkingLots,
  sortParkingLots,
} from '@/lib/parking-utils';
import { getCurrentCoordinates } from '@/lib/native-platform';

function ParkingSelect({ label, value, onChange, options }) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      <select
        className="h-11 w-full rounded-xl border bg-background px-3 text-base"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function ParkingTab({
  eventMode,
  activeEvent,
  preferences,
  toggleFavorite,
  updatePreferences,
  isSavingPreferences,
}) {
  const [viewMode, setViewMode] = useState('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [permitFilter, setPermitFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef(null);
  const appliedDefaultPermit = useRef(false);
  const appliedPermitShortcut = useRef(null);

  useEffect(() => {
    tabScrollRefs.parking = scrollRef;
    return () => {
      if (tabScrollRefs.parking === scrollRef) delete tabScrollRefs.parking;
    };
  }, []);

  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const selectedLotId = params.get('lot');
  const favoritesShortcut = params.get('favorites');
  const viewShortcut = params.get('view');
  const permitShortcut = params.get('permit');
  const { data: lots = [], isLoading, isError, error, refetch } = useParkingLots();

  const lotsWithEventStatus = useMemo(
    () => decorateLotsForEvent(lots, eventMode ? activeEvent : null),
    [activeEvent, eventMode, lots],
  );
  const selectedLot = lotsWithEventStatus.find((lot) => lot.id === selectedLotId) || null;
  const favoriteIds = useMemo(() => preferences?.favorite_lots || [], [preferences?.favorite_lots]);

  useEffect(() => {
    if (favoritesShortcut === '1' || favoritesShortcut === '0') {
      setFavoritesOnly(favoritesShortcut === '1');
    }
  }, [favoritesShortcut]);

  useEffect(() => {
    if (viewShortcut === 'list' || viewShortcut === 'map') setViewMode(viewShortcut);
  }, [viewShortcut]);

  useEffect(() => {
    if (permitShortcut !== null) {
      // Wait for the inventory before validating a permit from a Profile shortcut.
      if (permitShortcut !== 'all' && isLoading) return;
      if (permitShortcut === 'all' || allPermits.includes(permitShortcut)) {
        if (appliedPermitShortcut.current !== permitShortcut) setPermitFilter(permitShortcut);
        appliedPermitShortcut.current = permitShortcut;
        appliedDefaultPermit.current = true;
        return;
      }
    }
    appliedPermitShortcut.current = null;
    if (
      !appliedDefaultPermit.current &&
      preferences?.default_permit &&
      allPermits.includes(preferences.default_permit)
    ) {
      setPermitFilter(preferences.default_permit);
      appliedDefaultPermit.current = true;
    }
  }, [isLoading, permitShortcut, preferences?.default_permit]);

  const visibleLots = useMemo(() => {
    const matching = filterParkingLots(lotsWithEventStatus, {
      query: searchQuery,
      category: categoryFilter,
      permit: permitFilter,
      favoritesOnly,
      favoriteIds,
    });
    return sortParkingLots(matching, {
      sortBy,
      favoriteIds,
      userLocation,
    });
  }, [
    categoryFilter,
    favoriteIds,
    favoritesOnly,
    lotsWithEventStatus,
    permitFilter,
    searchQuery,
    sortBy,
    userLocation,
  ]);

  const setSelectedLot = useCallback(
    (lot, { replace = false } = {}) => {
      const nextParams = new URLSearchParams(location.search);
      if (lot) nextParams.set('lot', lot.id);
      else nextParams.delete('lot');
      const nextSearch = nextParams.toString();
      navigate(`/parking${nextSearch ? `?${nextSearch}` : ''}`, { replace });
    },
    [location.search, navigate],
  );

  useEffect(() => {
    if (!isLoading && !isError && selectedLotId && !selectedLot) {
      setSelectedLot(null, { replace: true });
    }
  }, [isError, isLoading, selectedLot, selectedLotId, setSelectedLot]);

  const toggleLotFavorite = (lotId) => toggleFavorite('favorite_lots', lotId);

  const findNearbyParking = async () => {
    setIsLocating(true);
    try {
      const coordinates = await getCurrentCoordinates();
      setUserLocation(coordinates);
      setSortBy('distance');
      setViewMode('list');
      toast.success('Showing the nearest parking first');
    } catch (locationError) {
      toast.error(locationError?.message || 'Your location could not be determined');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSortChange = (value) => {
    if (value === 'distance' && !userLocation) {
      void findNearbyParking();
      return;
    }
    setSortBy(value);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setPermitFilter('all');
    setFavoritesOnly(false);
    setUserLocation(null);
    setSortBy('recommended');
  };

  const activeFilters = [
    categoryFilter !== 'all' &&
      PARKING_CATEGORY_OPTIONS.find((o) => o.value === categoryFilter)?.label,
    permitFilter !== 'all' && permitFilter,
    favoritesOnly && 'Favorites',
    sortBy !== 'recommended' && PARKING_SORT_OPTIONS.find((o) => o.value === sortBy)?.label,
  ].filter(Boolean);
  const filtered = Boolean(searchQuery.trim() || activeFilters.length);
  const count = visibleLots.length + (visibleLots.length === 1 ? ' area' : ' areas');

  return (
    <div className="flex h-full flex-col">
      <SavedParking
        saved={preferences.parked_lot}
        lots={lotsWithEventStatus}
        onSelect={setSelectedLot}
        onClear={() => updatePreferences({ parked_lot: null }, 'Saved parking area cleared')}
        disabled={isSavingPreferences}
      />
      <section className="space-y-2 px-4 py-2" aria-label="Parking search and filters">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search parking" />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant={activeFilters.length ? 'default' : 'outline'}
                className="h-12 rounded-2xl px-3"
              >
                <SlidersHorizontal aria-hidden="true" /> Filters
                {activeFilters.length ? ' (' + activeFilters.length + ')' : ''}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              aria-describedby={undefined}
              className="z-[2100] max-h-[90dvh] space-y-4 overflow-y-auto rounded-t-3xl bg-card p-5 pb-[calc(env(safe-area-inset-bottom)+20px)]"
            >
              <SheetTitle>Parking filters</SheetTitle>
              <ParkingSelect
                label="Parking type"
                value={categoryFilter}
                onChange={setCategoryFilter}
                options={PARKING_CATEGORY_OPTIONS}
              />
              <ParkingSelect
                label="Permit"
                value={permitFilter}
                onChange={setPermitFilter}
                options={[
                  { value: 'all', label: 'Any permit' },
                  ...allPermits.map((value) => ({ value, label: value })),
                ]}
              />
              <ParkingSelect
                label="List order"
                value={sortBy}
                onChange={handleSortChange}
                options={PARKING_SORT_OPTIONS}
              />
              <Button
                variant="outline"
                className="h-11 w-full justify-start rounded-xl"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly(!favoritesOnly)}
              >
                <Star className={favoritesOnly ? 'fill-amber-400 text-amber-600' : ''} /> Favorites
                only
              </Button>
              <div className="flex gap-3">
                <Button variant="ghost" className="h-12" onClick={clearFilters}>
                  Reset
                </Button>
                <SheetClose asChild>
                  <Button className="h-12 flex-1 rounded-xl">Show {count}</Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Tabs value={viewMode} onValueChange={setViewMode}>
            <TabsList className="h-11 rounded-xl p-1">
              <TabsTrigger value="map" className="h-9 gap-1.5 rounded-lg px-3 text-xs">
                <Map className="h-4 w-4" aria-hidden="true" /> Map
              </TabsTrigger>
              <TabsTrigger value="list" className="h-9 gap-1.5 rounded-lg px-3 text-xs">
                <List className="h-4 w-4" aria-hidden="true" /> List
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="ghost"
            className="h-11 rounded-xl px-2 text-sm"
            onClick={findNearbyParking}
            disabled={isLocating}
          >
            <LocateFixed className={isLocating ? 'animate-pulse' : ''} aria-hidden="true" />
            Near me
          </Button>
        </div>
        {filtered && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span>{[count, ...activeFilters].join(' · ')}</span>
            <button className="p-2 font-semibold underline" onClick={clearFilters}>
              Clear
            </button>
          </div>
        )}
      </section>
      <div className="min-h-[200px] flex-1 px-4 pb-2">
        {isLoading ? (
          <LoadingState message="Loading parking data…" />
        ) : isError ? (
          <ErrorState
            message={normalizeErrorMessage(error, 'Unable to load parking data')}
            onRetry={refetch}
          />
        ) : visibleLots.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-8 text-center">
            <CircleParking className="mb-3 h-9 w-9 text-muted-foreground/60" aria-hidden="true" />
            <h2 className="font-semibold text-foreground">No parking matches those filters</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another parking type or clear your permit and search filters.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-xl"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          </div>
        ) : viewMode === 'map' ? (
          <ParkingMap
            campusView={visibleLots.length === lotsWithEventStatus.length && !userLocation}
            lots={visibleLots}
            selectedLot={selectedLot}
            onSelectLot={setSelectedLot}
            eventMode={eventMode}
            favoriteIds={favoriteIds}
            userLocation={userLocation}
          />
        ) : (
          <div
            ref={scrollRef}
            className="h-full space-y-2.5 overflow-y-auto pb-3"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <p className="pb-1 text-xs text-muted-foreground">
              {!filtered && count + ' · '}No live space counts
            </p>
            {visibleLots.map((lot) => (
              <ParkingListItem
                key={lot.id}
                lot={lot}
                isFavorite={favoriteIds.includes(lot.id)}
                onSelect={() => setSelectedLot(lot)}
                onToggleFavorite={() => toggleLotFavorite(lot.id)}
                eventMode={eventMode}
              />
            ))}
          </div>
        )}
      </div>

      <LotDetailSheet
        lot={selectedLot}
        isOpen={Boolean(selectedLot)}
        onClose={() => setSelectedLot(null)}
        isFavorite={favoriteIds.includes(selectedLot?.id)}
        onToggleFavorite={toggleLotFavorite}
        isSavingPreferences={isSavingPreferences}
        isParkedHere={preferences.parked_lot?.lot_id === selectedLot?.id}
        onParkHere={() =>
          updatePreferences(
            { parked_lot: { lot_id: selectedLot.id, saved_at: new Date().toISOString() } },
            'Parking area saved on this device',
          )
        }
        eventMode={eventMode}
      />
    </div>
  );
}
