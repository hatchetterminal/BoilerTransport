import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyPreferenceChange,
  normalizePreferences,
  readPreferences,
  STORAGE_KEY,
} from '../src/lib/preferences.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    get length() {
      return values.size;
    },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

test('legacy preferences migrate without keeping retired credentials or unrelated changes', () => {
  const storage = memoryStorage({
    'boiler_transport_preferences:demo:demo-user': JSON.stringify({
      favorite_lots: ['lot-one'],
      default_permit: 'C',
    }),
    base44_access_token: 'old-token',
    token: 'old-token',
    unrelated: 'keep',
  });
  const prefs = readPreferences(storage);
  assert.deepEqual(prefs.favorite_lots, ['lot-one']);
  assert.equal(prefs.default_permit, 'C');
  assert.equal(prefs.appearance, 'system');
  assert.equal(storage.getItem('base44_access_token'), null);
  assert.equal(storage.getItem('token'), null);
  assert.equal(storage.getItem('unrelated'), 'keep');
  assert.ok(storage.getItem(STORAGE_KEY));
});

test('sequential favorite toggles and setting changes preserve every operation', () => {
  const storage = memoryStorage();
  applyPreferenceChange(storage, { toggle: { field: 'favorite_lots', itemId: 'one' } });
  applyPreferenceChange(storage, { patch: { appearance: 'dark' } });
  applyPreferenceChange(storage, { toggle: { field: 'favorite_lots', itemId: 'two' } });
  applyPreferenceChange(storage, { toggle: { field: 'favorite_lots', itemId: 'one' } });
  const prefs = readPreferences(storage);
  assert.deepEqual(prefs.favorite_lots, ['two']);
  assert.equal(prefs.appearance, 'dark');
});

test('saved parking survives reopening without retaining supplied GPS coordinates', () => {
  const storage = memoryStorage();
  const parked = {
    lot_id: 'lot-one',
    saved_at: '2026-10-29T16:30:00Z',
    latitude: 40.4,
    longitude: -86.9,
  };
  applyPreferenceChange(storage, { patch: { parked_lot: parked } });
  assert.deepEqual(readPreferences(storage).parked_lot, {
    lot_id: parked.lot_id,
    saved_at: parked.saved_at,
  });
  assert.doesNotMatch(storage.getItem(STORAGE_KEY), /latitude|longitude/);
});

test('data removal clears saved parking and legacy data and cannot resurrect old preferences', () => {
  const storage = memoryStorage();
  applyPreferenceChange(storage, {
    patch: {
      favorite_lots: ['one'],
      parked_lot: { lot_id: 'one', saved_at: '2026-10-29T16:30:00Z' },
    },
  });
  const removed = applyPreferenceChange(storage, { remove: true });
  assert.equal(removed.parked_lot, null);
  assert.deepEqual(removed.favorite_lots, []);
  assert.equal(storage.getItem(STORAGE_KEY), null);
  applyPreferenceChange(storage, { patch: { appearance: 'dark' } });
  assert.deepEqual(readPreferences(storage).favorite_lots, []);
  assert.equal(readPreferences(storage).parked_lot, null);
});

test('corrupt preferences recover and unavailable storage does not claim writes succeeded', () => {
  assert.equal(readPreferences(memoryStorage({ [STORAGE_KEY]: '{broken' })).parked_lot, null);
  assert.equal(
    normalizePreferences({ parked_lot: { lot_id: 'one', saved_at: 'bad' } }).parked_lot,
    null,
  );
  const storage = memoryStorage();
  storage.setItem = () => {
    throw new Error('Storage full');
  };
  assert.throws(
    () => applyPreferenceChange(storage, { patch: { appearance: 'dark' } }),
    /Storage full/,
  );
});

test('the merged ADM lot keeps saved parking and deduplicates favorites', () => {
  const saved_at = '2026-12-13T20:00:00Z';
  const prefs = normalizePreferences({
    favorite_lots: ['purdue-parking-268', 'purdue-parking-234', 'purdue-parking-327'],
    parked_lot: { lot_id: 'purdue-parking-268', saved_at },
  });
  assert.deepEqual(prefs.favorite_lots, ['purdue-parking-234', 'purdue-parking-327']);
  assert.deepEqual(prefs.parked_lot, { lot_id: 'purdue-parking-234', saved_at });
});
