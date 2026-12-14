import { normalizeAppearance } from './appearance.js';

export const STORAGE_KEY = 'boiler_transport_preferences';
const LEGACY_KEYS = [
  'boiler_transport_preferences:demo:demo-user',
  'boiler_transport_preferences:live:guest-user',
];

/**
 * @typedef {{ lot_id: string, saved_at: string }} ParkedLot
 * @typedef {Object} UserPreferences
 * @property {string[]} favorite_routes
 * @property {string[]} favorite_lots
 * @property {boolean} notifications_enabled
 * @property {boolean} event_alerts
 * @property {string} default_permit
 * @property {string} appearance
 * @property {ParkedLot | null} parked_lot
 */

const strings = (value) =>
  Array.isArray(value)
    ? [...new Set(value.filter((item) => typeof item === 'string' && item.trim()))]
    : [];

// Purdue combined the two ADM sections in the December 2026 inventory.
const currentLotId = (id) => (id === 'purdue-parking-268' ? 'purdue-parking-234' : id);

/** @param {unknown} value @returns {UserPreferences} */
export function normalizePreferences(value) {
  const saved = /** @type {Partial<UserPreferences>} */ (
    value && typeof value === 'object' ? value : {}
  );
  const parked = saved.parked_lot;
  return {
    favorite_routes: strings(saved.favorite_routes),
    favorite_lots: [...new Set(strings(saved.favorite_lots).map(currentLotId))],
    notifications_enabled: saved.notifications_enabled !== false,
    event_alerts: saved.event_alerts !== false,
    default_permit: typeof saved.default_permit === 'string' ? saved.default_permit : '',
    appearance: normalizeAppearance(saved.appearance),
    parked_lot:
      typeof parked?.lot_id === 'string' &&
      parked.lot_id.trim() &&
      typeof parked.saved_at === 'string' &&
      Number.isFinite(Date.parse(parked.saved_at))
        ? { lot_id: currentLotId(parked.lot_id), saved_at: parked.saved_at }
        : null,
  };
}

function removeLegacyStorage(storage) {
  const keys = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key === 'token' || key?.startsWith('base44_') || key?.startsWith('boiler_transport_cache:'))
      keys.push(key);
  }
  keys.forEach((key) => storage.removeItem(key));
}

export function readPreferences(storage) {
  try {
    removeLegacyStorage(storage);
    const current = storage.getItem(STORAGE_KEY);
    const legacyKey = current ? null : LEGACY_KEYS.find((key) => storage.getItem(key));
    const raw = current || (legacyKey ? storage.getItem(legacyKey) : null);
    const preferences = normalizePreferences(raw ? JSON.parse(raw) : null);
    if (legacyKey) storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    LEGACY_KEYS.forEach((key) => storage.removeItem(key));
    return preferences;
  } catch {
    return normalizePreferences(null);
  }
}

// Apply queued operations to persisted state so rapid changes cannot overwrite each other.
export function applyPreferenceChange(storage, change) {
  if (change.remove) {
    storage.removeItem(STORAGE_KEY);
    LEGACY_KEYS.forEach((key) => storage.removeItem(key));
    removeLegacyStorage(storage);
    return normalizePreferences(null);
  }
  const current = readPreferences(storage);
  let patch = change.patch || {};
  if (change.toggle) {
    const { field, itemId } = change.toggle;
    if (!['favorite_lots', 'favorite_routes'].includes(field))
      throw new Error('Invalid favorite type');
    patch = {
      [field]: current[field].includes(itemId)
        ? current[field].filter((id) => id !== itemId)
        : [...current[field], itemId],
    };
  }
  const next = normalizePreferences({ ...current, ...patch });
  storage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
