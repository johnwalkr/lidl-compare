// The logic, without any screens or network, so that it can be tested.
(function (root) {
  // "/p/some-name/p100381543001" -> "100381543001".
  // The number is the same on every Lidl site. Three extra digits name a variant.
  function productId(address) {
    const path = String(address || "").split(/[?#]/)[0];
    const match = path.match(/\/p\/(?:[^/]+\/)*p(\d{6,})\/?$/);
    return match ? match[1] : null;
  }

  function feedUrl(site, ids) {
    return `https://${site.host}/p/api/gridboxes/${site.feed}?erpNumbers=${ids.join(",")}`;
  }

  function chunk(list, size) {
    const parts = [];
    for (let i = 0; i < list.length; i += size) parts.push(list.slice(i, i + size));
    return parts;
  }

  // True when a site's answer means "stop asking", rather than a passing fault.
  // A page instead of data is usually a check for robots.
  function isRefusal(status, contentType) {
    if ([401, 403, 429].includes(status)) return true;
    return status >= 200 && status < 300 && !/json/i.test(contentType || "");
  }

  // One product from a site's feed, reduced to what is needed here.
  // null when it has no usable price.
  function toOffer(site, item) {
    const price = item && item.price && item.price.price;
    if (typeof price !== "number" || !(price > 0)) return null;
    const path = item.canonicalPath || item.canonicalUrl || "";
    return {
      id: String(item.erpNumber),
      price,
      currency: item.price.currencyCode || "EUR",
      from: Boolean(item.price.variantsHaveDifferentPrices),
      available: Boolean(item.stockAvailability && item.stockAvailability.onlineAvailable),
      url: `https://${site.host}${path.startsWith("/p/") ? path : `/p/x/p${item.erpNumber}`}`,
    };
  }

  // ---- Exchange rates ----

  const RATES_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";

  // The European Central Bank's daily list: how much of each currency one euro buys.
  // Gives { date: "2026-12-18", values: { CZK: 24.5, ... } }, or null when it is not that list.
  function parseRates(xml) {
    const text = String(xml || "");
    const date = text.match(/time=['"](\d{4}-\d{2}-\d{2})['"]/);
    const values = {};
    for (const [, currency, rate] of text.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([0-9.]+)['"]/g)) {
      const value = Number(rate);
      if (value > 0) values[currency] = value;
    }
    return date && Object.keys(values).length ? { date: date[1], values } : null;
  }

  // The age in milliseconds of rates that were saved at saved.time, or Infinity when there are none.
  function ratesAge(saved, now) {
    return saved && saved.values && typeof saved.time === "number" ? now - saved.time : Infinity;
  }

  // An amount in another currency, or null when a rate is missing. values are per euro.
  function convert(amount, from, to, values) {
    if (from === to) return amount;
    const perEuro = (currency) => (currency === "EUR" ? 1 : values && values[currency]);
    const a = perEuro(from);
    const b = perEuro(to);
    return a > 0 && b > 0 ? (amount / a) * b : null;
  }

  // offers: { DE: offer | null | "error" | "paused", ... } for one product.
  // Gives one row for every site except the one being shopped on.
  // values: the exchange rates per euro, for sites with another currency.
  function compare(homeCode, offers, sites, values) {
    const home = offers[homeCode];
    const homeOffer = home && typeof home === "object" ? home : null;
    const rows = sites
      .filter((site) => site.code !== homeCode)
      .map((site) => {
        const offer = offers[site.code];
        if (offer === "error" || offer === undefined) return { site, state: "error" };
        if (offer === "paused") return { site, state: "paused" };
        if (offer === null) return { site, state: "missing" };
        const row = { site, offer, state: "unknown" };
        if (homeOffer) {
          const price = convert(offer.price, offer.currency, homeOffer.currency, values);
          if (price === null) row.state = "norate";
          else {
            // In the currency of the site being shopped on; approximate when it was converted.
            if (offer.currency !== homeOffer.currency) row.converted = { price, currency: homeOffer.currency };
            row.currency = homeOffer.currency;
            // Whole cents, because 17.99 - 16.99 is not exactly 1 in a computer.
            row.savingCents = Math.round(homeOffer.price * 100) - Math.round(price * 100);
            row.state = row.savingCents > 0 ? "cheaper" : row.savingCents < 0 ? "dearer" : "same";
          }
        }
        if (!offer.available) row.state = "unavailable";
        return row;
      });
    const cheaper = rows
      .filter((row) => row.state === "cheaper")
      .sort((a, b) => b.savingCents - a.savingCents);
    return { home: homeOffer, rows, best: cheaper[0] || null };
  }

  // The sites to ask and show: all that are not switched off in the settings,
  // and always the one being shopped on, because its own price is needed.
  function activeSites(sites, off, homeCode) {
    const hidden = new Set(Array.isArray(off) ? off : []);
    return sites.filter((site) => site.code === homeCode || !hidden.has(site.code));
  }

  // Every address the extension asks: the Lidl sites and the exchange rates. Chrome allows them
  // when the extension is installed; Safari has to be asked for them (see popup.js).
  function neededOrigins(sites) {
    return [...sites.map((site) => `https://${site.host}/*`), new URL("*", RATES_URL).href];
  }

  function money(amount, currency) {
    return new Intl.NumberFormat("en-IE", { style: "currency", currency: currency || "EUR", currencyDisplay: "narrowSymbol" }).format(amount);
  }

  const api = { productId, feedUrl, chunk, isRefusal, toOffer, compare, money, RATES_URL, parseRates, ratesAge, convert, activeSites, neededOrigins };
  root.LidlCompare = api;
  if (typeof module !== "undefined") module.exports = api;
})(globalThis);
