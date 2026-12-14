import test from 'node:test';
import assert from 'node:assert/strict';
import { getCampusEvents, eventsMetadata, getGameDayEvents } from '../src/data/purdueEventsData.js';
import { formatEventDate, formatEventTime, groupCampusEvents } from '../src/lib/event-utils.js';

test('the schedule has unique records and matches each imported home count', () => {
  const events = getCampusEvents();
  assert.ok(events.length);
  assert.equal(new Set(events.map((event) => event.id)).size, events.length);
  for (const schedule of eventsMetadata.schedules) {
    assert.equal(
      events.filter((event) => event.sport === schedule.slug).length,
      schedule.home_count,
    );
  }
  for (const event of events) {
    assert.ok(formatEventDate(event.date));
    if (event.status !== 'scheduled') continue;
    assert.ok(formatEventTime(event));
    assert.ok(!event.end_time);
  }
});

test('December 2026 home games have local tip-offs and distinct garage rules', () => {
  const groups = groupCampusEvents(getCampusEvents(), new Date('2026-12-14T12:00:00Z'));
  const events = groups.flatMap((group) => group.events);
  assert.equal(events.filter((event) => event.sport === 'mens-basketball').length, 10);
  assert.equal(events.filter((event) => event.sport === 'womens-basketball').length, 9);
  assert.deepEqual(
    events.slice(0, 3).map((event) => [event.date, event.opponent, formatEventTime(event)]),
    [
      ['2026-12-21', 'Cal Baptist', '6:00 PM EST'],
      ['2026-12-22', 'Western Michigan', '12:00 PM EST'],
      ['2026-12-30', 'Southern California', '6:00 PM EST'],
    ],
  );
  const [men] = getGameDayEvents(new Date('2026-12-21T12:00:00Z'));
  const [women] = getGameDayEvents(new Date('2026-12-22T12:00:00Z'));
  assert.match(men.parking.garage_advisories.PGNW, /5 p.m./);
  assert.deepEqual(women.parking.garage_advisories, {});
  assert.match(men.parking.rules[1], /Lot J relocations begin at 7 a.m./);
  assert.doesNotMatch(men.parking.rules[1], /\b(AA|M)\b/);
  assert.doesNotMatch(women.parking.rules[1], /\bY\b/);
});

test('TBA games retain their calendar date and remain in the upcoming list', () => {
  const event = {
    id: 'tba',
    date: '2026-09-09',
    start_time: null,
    is_home: true,
    status: 'scheduled',
    time_note: 'Time TBA',
  };
  // It is already September 9 in UTC, but still September 8 at Purdue.
  const groups = groupCampusEvents([event], new Date('2026-09-09T02:00:00Z'));
  assert.equal(groups[0].label, 'Tomorrow');
  assert.equal(groups[0].events[0].id, 'tba');
  assert.equal(formatEventTime(event), 'Time TBA');
  assert.match(formatEventDate(event.date), /Sep 9, 2026/);
});

test('a known start time is displayed in campus time without an invented end time', () => {
  assert.equal(formatEventTime({ start_time: '2026-09-12T16:00:00Z' }), '12:00 PM EDT');
  assert.equal(formatEventTime({ start_time: null }), 'Time TBA');
});
