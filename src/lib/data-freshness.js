export function snapshotAgeDays(verifiedOn, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(verifiedOn || '')) return Infinity;
  const timestamp = Date.parse(`${verifiedOn}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== verifiedOn)
    return Infinity;
  return Math.floor((now.getTime() - timestamp) / 86_400_000);
}

// A release policy, not a claim that a source becomes incorrect after 30 days.
export const RELEASE_DATA_MAX_AGE_DAYS = 30;
