export const isPlaceholder = (value) =>
  !String(value || '').trim() ||
  /example\.(com|org|net)|your[ _-]|placeholder|localhost/i.test(value);

export function publicHttpsUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !isPlaceholder(value) &&
      host.includes('.') &&
      !host.endsWith('.local') &&
      !host.endsWith('.test') &&
      !host.startsWith('127.') &&
      !host.startsWith('10.') &&
      !host.startsWith('192.168.') &&
      !/^172\.(1[6-9]|2\d|3[01])\./.test(host) &&
      host !== '0.0.0.0'
    );
  } catch {
    return false;
  }
}

export function validateProductionEnvironment(env) {
  const blockers = [];
  for (const [key, label] of [
    ['VITE_SUPPORT_EMAIL', 'Support email'],
    ['VITE_LEGAL_NAME', 'Legal seller/operator name'],
    ['VITE_DATA_SOURCE_NAME', 'Transportation data-source name'],
  ]) {
    if (isPlaceholder(env[key]))
      blockers.push(`${label} is missing or uses a placeholder (${key}).`);
  }
  if (env.VITE_SUPPORT_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.VITE_SUPPORT_EMAIL))
    blockers.push('Support email is not a valid email address.');
  for (const key of [
    'VITE_SUPPORT_URL',
    'VITE_PRIVACY_POLICY_URL',
    'VITE_DATA_SOURCE_URL',
    'VITE_MAP_STYLE_URL',
  ]) {
    if (!publicHttpsUrl(env[key]))
      blockers.push(`${key} must be a public HTTPS URL without placeholders or credentials.`);
  }
  if (!['true', 'false'].includes(env.VITE_UNIVERSITY_AFFILIATED || 'false'))
    blockers.push('VITE_UNIVERSITY_AFFILIATED must be true or false.');
  return blockers;
}
