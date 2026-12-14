// Selected stops from Purdue Campus Mobility, checked 2026-12-14.
// These are reference records, not complete stop sequences or live positions.
export const transitMetadata = Object.freeze({
  verified_on: '2026-12-14',
  source_url:
    'https://www.purdue.edu/operations/campus-mobility/home/campus-transit/west-lafayette/',
  winter_notice_url:
    'https://www.purdue.edu/operations/blog/2026/12/03/campus-connect-and-campus-transit-winter-operations-spring-schedules/',
  tracking_url: 'https://purdue.flexigo.com/',
  citybus_url: 'https://bus.gocitybus.com/Pages/MyCityBusApp',
});

export const campusTransitRoutes = [
  {
    id: 'purdue-ross-ade',
    name: 'Ross-Ade Loop',
    short_name: 'RA',
    stops: ['Ross-Ade Stadium', 'Neil Armstrong Hall', 'Purdue Memorial Union'],
  },
  {
    id: 'purdue-mall',
    name: 'Purdue Mall Loop',
    short_name: 'PM',
    stops: ['Purdue Memorial Union', 'Hillenbrand Hall', 'Córdova Recreational Sports Center'],
  },
  {
    id: 'purdue-discovery',
    name: 'Discovery Park Loop',
    short_name: 'DP',
    stops: ['Niswonger Aviation Technology Building', 'Discovery Park lot', 'Lynn Hall'],
  },
  {
    id: 'purdue-2550',
    name: '2550 Express',
    short_name: '25',
    stops: ['2550 Northwestern Avenue', 'Lilly Hall', 'Neil Armstrong Hall'],
  },
].map((route) => ({
  ...route,
  service_hours: route.id === 'purdue-2550' ? '7–10 a.m. and 3–6 p.m.' : '7 a.m.–7 p.m.',
}));
