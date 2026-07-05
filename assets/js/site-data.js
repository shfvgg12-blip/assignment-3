const SITE_DATA_URL = 'data/site.json';
let dataPromise = null;

export function getSiteData() {
  return (dataPromise =
    dataPromise ||
    fetch(SITE_DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .catch((e) => {
        console.error('Site data load failed:', e.message);
        dataPromise = null;
        return null;
      }));
}

// Helper to get cached labels without waiting
export function getLabel(path) {
  // This returns a promise that resolves with the label
  // Use this when you need labels in other modules
  return getSiteData().then(data => {
    if (!data || !data.labels) return null;
    const keys = path.split('.');
    let value = data;
    for (const k of keys) {
      value = value?.[k];
    }
    return value;
  });
}

// Synchronous label access - waits for data if not yet loaded
export async function getLabelSync(path) {
  return getLabel(path);
}