import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CalendarDays,
  ChevronRight,
  FileText,
  HelpCircle,
  Info,
  Moon,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { APP_CONFIG } from '@/lib/app-config';

const APPEARANCE_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Follow Device', icon: Smartphone },
];

export default function ProfileSettings({
  preferences,
  isSavingPreferences,
  updatePreferences,
  removePreferences,
}) {
  const handleRemoveData = async () => {
    try {
      await removePreferences();
    } catch {
      toast.error('Saved app data could not be removed');
    }
  };

  return (
    <div
      className="h-full overflow-y-auto px-4 pt-3 pb-6"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
        Customize Boiler Transport to fit your day. Your settings stay on this device.
      </p>

      <div className="space-y-6">
        <section aria-labelledby="appearance-label">
          <h2 className="mb-3 font-semibold text-foreground" id="appearance-label">
            Appearance
          </h2>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">
              Choose a comfortable background. Status icons adjust automatically.
            </p>
            <div
              className="grid grid-cols-3 gap-2 mt-4"
              role="group"
              aria-labelledby="appearance-label"
            >
              {APPEARANCE_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  disabled={isSavingPreferences}
                  aria-pressed={preferences.appearance === value}
                  onClick={() => updatePreferences({ appearance: value }, 'Appearance saved')}
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-3 text-xs font-medium min-h-20 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    preferences.appearance === value
                      ? 'border-[#CEB888] bg-[#CEB888]/15 text-foreground'
                      : 'border-border bg-background text-muted-foreground hover:bg-accent'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </Card>
        </section>

        <section aria-labelledby="notifications-label">
          <h2 className="mb-3 font-semibold text-foreground" id="notifications-label">
            Notifications & Alerts
          </h2>
          <Card className="divide-y overflow-hidden">
            <SettingToggle
              icon={Bell}
              iconClassName="bg-muted text-muted-foreground"
              title="Notifications"
              description="Show in-app alerts and updates"
              checked={preferences.notifications_enabled}
              disabled={isSavingPreferences}
              onCheckedChange={(value) => updatePreferences({ notifications_enabled: value })}
            />
            <SettingToggle
              icon={CalendarDays}
              iconClassName="bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300"
              title="Event Alerts"
              description="Show parking changes for active events"
              checked={preferences.event_alerts}
              disabled={isSavingPreferences || !preferences.notifications_enabled}
              onCheckedChange={(value) => updatePreferences({ event_alerts: value })}
            />
            <SettingToggle
              icon={BellOff}
              iconClassName="bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-300"
              title="Bus Delay Alerts"
              description="Highlight delayed buses in the app"
              checked={preferences.bus_delay_alerts}
              disabled={isSavingPreferences || !preferences.notifications_enabled}
              onCheckedChange={(value) => updatePreferences({ bus_delay_alerts: value })}
            />
          </Card>
          {!preferences.notifications_enabled && (
            <p className="mt-2 px-1 text-xs text-muted-foreground">
              Turn on Notifications to use event and bus delay alerts.
            </p>
          )}
        </section>

        <section aria-labelledby="information-label">
          <h2 className="mb-3 font-semibold text-foreground" id="information-label">
            Help & Information
          </h2>
          <Card className="divide-y overflow-hidden">
            <MenuLink to="/support" icon={HelpCircle} label="Help & Support" />
            <MenuLink to="/privacy" icon={FileText} label="Privacy Policy" />
            <MenuLink to="/about" icon={Info} label="About & Data Sources" />
          </Card>
        </section>

        <section aria-labelledby="data-label">
          <h2 className="mb-3 font-semibold text-foreground" id="data-label">
            Saved Data
          </h2>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground mb-4">
              Favorites, appearance, permit, and alert preferences are saved on this device.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  disabled={isSavingPreferences}
                  className="w-full h-11 text-red-600 dark:text-red-300 hover:text-red-700 dark:hover:text-red-200 hover:bg-red-50 dark:hover:bg-red-950/50"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Remove Saved App Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove Boiler Transport Data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the favorites, appearance, permit, and alert preferences saved by
                    Boiler Transport on this device.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-600 hover:bg-red-700 text-white"
                    onClick={handleRemoveData}
                  >
                    Remove App Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </Card>
        </section>
      </div>

      <div className="mt-8 text-center">
        <div className="text-xs text-muted-foreground">Boiler Transport v{APP_CONFIG.version}</div>
        <div className="text-xs text-muted-foreground mt-1">
          {APP_CONFIG.universityAffiliated
            ? 'Campus transportation companion'
            : 'Independent campus transportation companion'}
        </div>
      </div>
    </div>
  );
}

function MenuLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex min-h-14 w-full items-center justify-between gap-3 p-4 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="font-medium text-foreground">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

function SettingToggle({
  icon: Icon,
  iconClassName,
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}) {
  return (
    <div className="flex min-h-20 items-center justify-between gap-3 p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${iconClassName}`}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="font-medium text-foreground">{title}</div>
          <div className="text-sm text-muted-foreground">{description}</div>
        </div>
      </div>
      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-label={title}
        className="relative shrink-0 before:absolute before:left-1/2 before:top-1/2 before:h-11 before:w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']"
      />
    </div>
  );
}
