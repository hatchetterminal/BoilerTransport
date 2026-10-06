import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Car, Bus, Calendar, User } from 'lucide-react';
import { getActiveTabFromPath } from '@/lib/tabs';

// Global ref map for tab scroll containers
export const tabScrollRefs = {};

const tabs = [
  { id: 'parking', icon: Car, label: 'Parking' },
  { id: 'bus', icon: Bus, label: 'Bus' },
  { id: 'events', icon: Calendar, label: 'Events' },
  { id: 'profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = getActiveTabFromPath(location.pathname);
  const reducedMotion = useReducedMotion();

  return (
    <div className="bottom-nav-shell">
      <nav className="bottom-nav-glass" aria-label="Main navigation">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => {
                if (activeTab === tab.id) {
                  if (tab.id === 'profile' && location.pathname.startsWith('/profile/')) {
                    navigate('/profile');
                    return;
                  }
                  // scroll to top if already on this tab
                  const ref = tabScrollRefs[tab.id];
                  if (ref?.current) {
                    ref.current.scrollTo({
                      top: 0,
                      behavior: reducedMotion ? 'instant' : 'smooth',
                    });
                  }
                } else {
                  navigate(`/${tab.id}`);
                }
              }}
              className="bottom-nav-tab"
              data-active={isActive}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`${tab.label}${isActive ? ', current section' : ''}`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="bottom-nav-selection"
                  aria-hidden="true"
                  initial={false}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                />
              )}
              <Icon className="bottom-nav-icon" aria-hidden="true" />
              <span className="bottom-nav-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
