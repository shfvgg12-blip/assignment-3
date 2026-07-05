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
