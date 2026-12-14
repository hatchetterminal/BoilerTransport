import { Car, Navigation, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { openDirections } from '@/lib/native-platform';
import { toast } from 'sonner';

export default function SavedParking({ saved, lots, onSelect, onClear, disabled }) {
  if (!saved) return null;
  const lot = lots.find((item) => item.id === saved.lot_id);
  return (
    <section
      aria-label="Saved parking area"
      className="mx-4 mb-3 rounded-2xl border border-[#CEB888]/50 bg-card p-3"
    >
      <div className="flex items-start gap-2">
        <Car className="h-5 w-5 shrink-0 mt-1 text-foreground" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">You parked here</h2>
          <p className="text-sm text-muted-foreground">
            {lot?.name || 'This area is no longer in the parking inventory'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Saved{' '}
            {new Date(saved.saved_at).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={onClear}
          aria-label="Clear saved parking area"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-muted disabled:opacity-50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {lot && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => onSelect(lot)}
          >
            View area
          </Button>
          <Button
            type="button"
            className="min-h-11 bg-[#CEB888] text-neutral-900 hover:bg-[#B8A06E]"
            onClick={() => {
              void openDirections(lot.latitude, lot.longitude, lot.name, 'walking').catch(() =>
                toast.error('Directions could not be opened'),
              );
            }}
          >
            <Navigation className="h-4 w-4 mr-2" aria-hidden="true" /> Walk back
          </Button>
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Saved area only. Directions do not locate your exact space or floor.
      </p>
    </section>
  );
}
