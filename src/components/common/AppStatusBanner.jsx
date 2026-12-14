import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { transitMetadata } from '@/data/campusTransitData';
import { eventsMetadata, parkingRulesVerifiedOn } from '@/data/purdueEventsData';
import { parkingInventoryMetadata } from '@/data/purdueParkingData';
import { snapshotAgeDays, RELEASE_DATA_MAX_AGE_DAYS } from '@/lib/data-freshness';

export default function AppStatusBanner({ tab }) {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  const dates = {
    parking: [parkingInventoryMetadata.verified_on, parkingRulesVerifiedOn],
    events: [eventsMetadata.verified_on, parkingRulesVerifiedOn],
    bus: [transitMetadata.verified_on],
  };
  const stale = dates[tab]?.some((date) => {
    const age = snapshotAgeDays(date);
    return age < 0 || age > RELEASE_DATA_MAX_AGE_DAYS;
  });
  if (!offline && !stale) return null;
  const warnings = {
    parking: 'Parking rules may have changed. Check posted signs.',
    events: 'Check times and parking with Purdue before leaving.',
    bus: 'Check the operator for current service hours.',
  };
  return (
    <div
      className="mx-4 mb-2 rounded-xl px-3 py-2 flex items-start gap-2 text-xs border bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300"
      role="status"
    >
      <Info className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
      <span>
        {offline && 'Offline. Maps and external links need a connection. '}
        {stale && warnings[tab]}
      </span>
    </div>
  );
}
