import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, AlertTriangle, Settings } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getActiveTabFromPath } from '@/lib/tabs';
import { useActiveCampusEvents } from '@/hooks/useTransportData';
import { usePreferences } from '@/hooks/usePreferences';

import BottomNav from '../components/common/BottomNav';
import EventBanner from '../components/events/EventBanner';
import NotificationCenter from '../components/notifications/NotificationCenter';
import AppStatusBanner from '../components/common/AppStatusBanner';
import { LoadingState } from '../components/common/DataState';

const ParkingTab = lazy(() => import('../components/tabs/ParkingTab'));
const BusTab = lazy(() => import('../components/tabs/BusTab'));
const EventsTab = lazy(() => import('../components/tabs/EventsTab'));
const ProfileTab = lazy(() => import('../components/tabs/ProfileTab'));
const ProfileSettings = lazy(() => import('../components/profile/ProfileSettings'));

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [eventBannerExpanded, setEventBannerExpanded] = useState(false);
  const [dismissedEventId, setDismissedEventId] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const notificationTriggerRef = useRef(null);
  const activeTab = getActiveTabFromPath(location.pathname);
  const isProfile = activeTab === 'profile';
  const isSettings = location.pathname.replace(/\/$/, '') === '/profile/settings';
  const viewKey = isSettings ? 'settings' : activeTab;
  const openSettings = () => {
    setNotifOpen(false);
    if (!isSettings) navigate('/profile/settings');
  };

  useEffect(() => {
    setNotifOpen(false);
  }, [location.pathname]);

  const { data: events = [] } = useActiveCampusEvents();

  const activeEvent = events[0];
  const eventMode = !!activeEvent;

  const preferencesState = usePreferences();
  const tabProps = {
    eventMode,
    activeEvent,
    ...preferencesState,
  };
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'bus':
        return <BusTab {...tabProps} />;
      case 'events':
        return <EventsTab {...tabProps} />;
      case 'profile':
        return isSettings ? (
          <ProfileSettings {...tabProps} />
        ) : (
          <ProfileTab {...tabProps} onOpenSettings={openSettings} />
        );
      case 'parking':
      default:
        return <ParkingTab {...tabProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-[1100] bg-card/90 backdrop-blur-xl border-b border-border"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {isSettings && (
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Back to Profile"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
              <h1 className="truncate text-xl font-bold text-foreground">
                {isSettings ? 'Settings' : 'Boiler Transport'}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {eventMode && activeTab === 'parking' && (
                <Badge className="bg-[#CEB888] text-neutral-900 hover:bg-[#B8A06E]">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Event Mode
                </Badge>
              )}
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Notifications, ${unreadNotifCount} unread`}
                ref={notificationTriggerRef}
                aria-expanded={notifOpen}
              >
                <Bell className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {unreadNotifCount}
                  </span>
                )}
              </button>
              <AnimatePresence initial={false}>
                {isProfile && (
                  <motion.button
                    key="profile-settings"
                    type="button"
                    onClick={openSettings}
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 44, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                    className={`flex h-11 shrink-0 items-center justify-center overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSettings
                        ? 'bg-[#CEB888]/15 text-foreground'
                        : 'text-muted-foreground hover:bg-muted'
                    }`}
                    aria-label="Settings"
                    aria-current={isSettings ? 'page' : undefined}
                  >
                    <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ paddingTop: 'calc(72px + env(safe-area-inset-top))' }} className="app-main">
        {!isProfile && (
          <div className="max-h-[40%] shrink-0 overflow-y-auto">
            <AppStatusBanner tab={activeTab} />
            {/* Event Banner */}
            {activeEvent && activeEvent.id !== dismissedEventId && activeTab === 'parking' && (
              <div className="px-4 py-3">
                <EventBanner
                  event={activeEvent}
                  isExpanded={eventBannerExpanded}
                  onToggle={() => setEventBannerExpanded(!eventBannerExpanded)}
                  onDismiss={() => setDismissedEventId(activeEvent.id)}
                />
              </div>
            )}
          </div>
        )}

        {/* Active Tab */}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            className="min-h-0 flex-1 overflow-y-auto"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -10 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <Suspense fallback={<LoadingState message="Loading section…" />}>
              {renderActiveTab()}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Notification Center */}
      <NotificationCenter
        triggerRef={notificationTriggerRef}
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        onUnreadCountChange={setUnreadNotifCount}
        activeEvent={activeEvent}
        eventAlertsEnabled={
          preferencesState.preferences?.notifications_enabled !== false &&
          preferencesState.preferences?.event_alerts !== false
        }
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
