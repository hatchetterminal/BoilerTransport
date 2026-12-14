import test from 'node:test';
import assert from 'node:assert/strict';
import { publicHttpsUrl, validateProductionEnvironment } from '../scripts/release-validation.mjs';
import { snapshotAgeDays } from '../src/lib/data-freshness.js';
import { directionsUrl, hasCoordinates } from '../src/lib/coordinates.js';

test('release URLs reject placeholders, invalid protocols, credentials and local addresses', () => {
  for (const value of [
    'https://example.com/privacy',
    'https://localhost/privacy',
    'http://boilertransport.app',
    'https://127.0.0.1',
    'https://10.1.2.3',
    'https://192.168.1.1',
    'https://user:secret@boilertransport.app',
    'https://',
    'javascript:alert(1)',
  ])
    assert.equal(publicHttpsUrl(value), false, value);
  assert.equal(publicHttpsUrl('https://boilertransport.app/privacy'), true);
  assert.ok(validateProductionEnvironment({}).length >= 7);
});

test('release data freshness rejects missing, invalid and future dates', () => {
  const now = new Date('2026-10-29T16:00:00Z');
  assert.equal(snapshotAgeDays('2026-09-06', now), 53);
  assert.equal(snapshotAgeDays('2026-10-29', now), 0);
  assert.equal(snapshotAgeDays('2026-10-30', now), -1);
  assert.equal(snapshotAgeDays('2026-02-30', now), Infinity);
  assert.equal(snapshotAgeDays(null, now), Infinity);
});

test('missing or invalid coordinates never become a destination at zero latitude', () => {
  for (const latitude of [null, '', ' ', undefined, NaN, 91]) {
    assert.equal(hasCoordinates({ latitude, longitude: 0 }), false);
    assert.equal(directionsUrl(latitude, 0, 'Area', 'ios'), null);
  }
  assert.equal(hasCoordinates({ latitude: 0, longitude: 0 }), true);
  assert.equal(hasCoordinates({ latitude: 40, longitude: -181 }), false);
});

test('walk-back and driving directions use the chosen travel mode on each platform', () => {
  assert.match(directionsUrl(40, -86, 'A & B', 'ios', 'walking'), /dirflg=w&q=A%20%26%20B/);
  assert.match(directionsUrl(40, -86, 'Area', 'ios'), /dirflg=d/);
  assert.match(directionsUrl(40, -86, 'Area', 'web', 'walking'), /travelmode=walking/);
});
