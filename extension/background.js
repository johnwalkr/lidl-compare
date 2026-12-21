// Fetches prices from the Lidl sites for the page script, and remembers them for a while.
importScripts("sites.js", "compare.js");

const KEEP_MS = 30 * 60 * 1000;
const PAUSE_MS = 60 * 60 * 1000; // how long a site that refused is left alone
const IDS_PER_REQUEST = 40;
const queues = {};
const RATES_FRESH_MS = 12 * 60 * 60 * 1000; // ask the bank again after this
const RATES_MAX_MS = 7 * 24 * 60 * 60 * 1000; // older rates are not used at all
let ratesRun = null;

class Refused extends Error {}

async function fetchOffers(site, ids) {
  // No cookies are sent: the other sites do not need to know who is asking.
  const response = await fetch(LidlCompare.feedUrl(site, ids), {
    credentials: "omit",
    signal: AbortSignal.timeout(15000),
  });
  if (LidlCompare.isRefusal(response.status, response.headers.get("content-type")))
    throw new Refused(`${site.host} refused (${response.status})`);
  if (!response.ok) throw new Error(`${site.host} answered ${response.status}`);
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error(`${site.host} sent something unexpected`);
  const found = {};
  for (const id of ids) found[id] = null; // null: this site does not have it
  for (const item of items) {
    const id = String(item.erpNumber);
    if (id in found) found[id] = LidlCompare.toOffer(site, item);
  }
  return found;
}

async function offersFrom(site, ids) {
  const key = (id) => `${site.code}:${id}`;
  const saved = await chrome.storage.session.get(ids.map(key));
  const result = {};
  const wanted = [];
  for (const id of ids) {
    const entry = saved[key(id)];
    if (entry && Date.now() - entry.time < KEEP_MS) result[id] = entry.offer;
    else wanted.push(id);
  }
  // Kept in local storage, so that restarting Chrome does not end the pause.
  const pauseKey = `pausedUntil:${site.code}`;
  let paused = wanted.length > 0 && Date.now() < ((await chrome.storage.local.get(pauseKey))[pauseKey] || 0);
  for (const part of LidlCompare.chunk(wanted, IDS_PER_REQUEST)) {
    if (paused) {
      for (const id of part) result[id] = "paused";
      continue;
    }
    try {
      const found = await fetchOffers(site, part);
      Object.assign(result, found);
      const time = Date.now();
      const entries = Object.fromEntries(part.map((id) => [key(id), { time, offer: found[id] }]));
      await chrome.storage.session.set(entries).catch(() => chrome.storage.session.clear());
    } catch (error) {
      console.warn("lidl-compare:", site.code, error);
      if (error instanceof Refused) {
        paused = true;
        await chrome.storage.local.set({ [pauseKey]: Date.now() + PAUSE_MS });
      }
      for (const id of part) if (!(id in result)) result[id] = paused ? "paused" : "error";
    }
  }
  return result;
}

// The exchange rates, from the European Central Bank's public daily list.
// Kept in local storage; the last ones are used for up to a week when the bank cannot be reached.
async function loadRates() {
  const { rates: saved } = await chrome.storage.local.get("rates");
  const age = LidlCompare.ratesAge(saved, Date.now());
  if (age < RATES_FRESH_MS) return saved;
  try {
    const response = await fetch(LidlCompare.RATES_URL, { credentials: "omit", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`the bank answered ${response.status}`);
    const fresh = LidlCompare.parseRates(await response.text());
    if (!fresh) throw new Error("the bank sent something unexpected");
    fresh.time = Date.now();
    await chrome.storage.local.set({ rates: fresh });
    return fresh;
  } catch (error) {
    console.warn("lidl-compare: exchange rates", error);
    return age < RATES_MAX_MS ? saved : null;
  }
}

// One request at a time, also when several pages ask at once.
function getRates() {
  if (!ratesRun) ratesRun = loadRates().finally(() => (ratesRun = null));
  return ratesRun;
}

// One request at a time to each site.
function queued(site, ids) {
  const run = (queues[site.code] || Promise.resolve()).then(() => offersFrom(site, ids));
  queues[site.code] = run.catch(() => {});
  return run;
}

// Only the sites that are switched on in the settings are asked, and the one being shopped on.
async function offersFor(ids, homeCode) {
  const { off } = await chrome.storage.local.get({ off: [] });
  const sites = LidlCompare.activeSites(LIDL_SITES, off, homeCode);
  const perSite = await Promise.all(sites.map((site) => queued(site, ids)));
  const result = {};
  for (const id of ids) {
    result[id] = {};
    sites.forEach((site, i) => (result[id][site.code] = perSite[i][id]));
  }
  return result;
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (!message || message.type !== "offers" || !Array.isArray(message.ids)) return;
  const ids = message.ids.filter((id) => /^\d{6,}$/.test(id));
  let host = "";
  try {
    host = new URL(sender.url).hostname;
  } catch {}
  const home = LIDL_SITES.find((site) => site.host === host);
  Promise.all([offersFor(ids, home && home.code), getRates().catch(() => null)]).then(
    ([offers, rates]) => reply({ offers, rates }),
    (error) => reply({ error: String(error) })
  );
  return true; // the reply comes later
});
