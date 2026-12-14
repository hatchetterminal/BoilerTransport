export function hasCoordinates(value) {
  const valid = (coordinate, max) =>
    (typeof coordinate === 'number' ||
      (typeof coordinate === 'string' && coordinate.trim() !== '')) &&
    Number.isFinite(Number(coordinate)) &&
    Math.abs(Number(coordinate)) <= max;
  return valid(value?.latitude, 90) && valid(value?.longitude, 180);
}

export function directionsUrl(latitude, longitude, label, platform, mode = 'driving') {
  if (!hasCoordinates({ latitude, longitude })) return null;
  const destination = encodeURIComponent(`${Number(latitude)},${Number(longitude)}`);
  return platform === 'ios'
    ? `https://maps.apple.com/?daddr=${destination}&dirflg=${mode === 'walking' ? 'w' : 'd'}&q=${encodeURIComponent(label)}`
    : `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=${mode === 'walking' ? 'walking' : 'driving'}`;
}
