import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Settings2, Shield, UserRound } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { tabScrollRefs } from '../common/BottomNav';
import ProfileFavorites from '../profile/ProfileFavorites';

const PERMIT_TYPES = ['A', 'B', 'C', 'Student Garage', 'Residence Hall', 'Visitor/Paid', 'Value'];

export default function ProfileTab({
  preferences,
  isSavingPreferences,
  updatePreferences,
  toggleFavorite,
  onOpenSettings,
}) {
  const scrollRef = useRef(null);
  const defaultPermit = preferences.default_permit || '';
  const hasCurrentPermit = PERMIT_TYPES.includes(defaultPermit);

  useEffect(() => {
    tabScrollRefs.profile = scrollRef;
    return () => {
      if (tabScrollRefs.profile === scrollRef) delete tabScrollRefs.profile;
    };
  }, []);

  return (
    <div
      ref={scrollRef}
      className="h-full overflow-y-auto px-4 pt-3 pb-6"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <div className="mb-5 flex items-center gap-3">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#CEB888]/20 ring-1 ring-[#CEB888]/30"
          aria-hidden="true"
        >
          <UserRound className="h-6 w-6 text-foreground" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-foreground">Your Profile</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Your campus, your shortcuts.</p>
        </div>
      </div>

      <div className="space-y-4">
        <section aria-labelledby="profile-permit-label">
          <Card className="overflow-hidden border-[#CEB888]/30">
            <div className="p-4">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CEB888]/15">
                  <Shield className="h-5 w-5 text-foreground" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="profile-permit-label" className="font-semibold text-foreground">
                    Your Parking Permit
                  </h3>
                  <p id="profile-permit-help" className="text-xs text-muted-foreground">
                    Your default parking filter
                  </p>
                </div>
              </div>

              <Select
                value={defaultPermit || 'none'}
                onValueChange={(value) =>
                  updatePreferences({ default_permit: value === 'none' ? '' : value })
                }
                disabled={isSavingPreferences}
              >
                <SelectTrigger
                  className="h-11 w-full"
                  aria-label="Default parking permit"
                  aria-describedby="profile-permit-help"
                >
                  <SelectValue placeholder="Select a permit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No default</SelectItem>
                  {defaultPermit && !hasCurrentPermit && (
                    <SelectItem value={defaultPermit}>{defaultPermit} (saved)</SelectItem>
                  )}
                  {PERMIT_TYPES.map((permit) => (
                    <SelectItem key={permit} value={permit}>
                      {permit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Link
              to={
                hasCurrentPermit
                  ? `/parking?permit=${encodeURIComponent(defaultPermit)}&view=list`
                  : '/parking?view=list&permit=all'
              }
              className="flex min-h-11 items-center justify-between gap-3 border-t border-[#CEB888]/20 bg-[#CEB888]/10 px-4 py-3 text-sm font-medium text-foreground hover:bg-[#CEB888]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              {hasCurrentPermit ? 'Find parking for my permit' : 'Browse parking'}
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </Card>
        </section>

        <ProfileFavorites
          preferences={preferences}
          isSavingPreferences={isSavingPreferences}
          toggleFavorite={toggleFavorite}
        />

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left text-sm text-muted-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">App Settings</span>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-3 px-1 text-center text-xs leading-relaxed text-muted-foreground">
        Your permit and favorites stay on this device.
      </p>
    </div>
  );
}
