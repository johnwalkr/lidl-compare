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

  // offers: { DE: offer | null | "error" | "paused", ... } for one product.
  // Gives one row for every site except the one being shopped on.
  function compare(homeCode, offers, sites) {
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
        if (homeOffer && homeOffer.currency === offer.currency) {
          // Whole cents, because 17.99 - 16.99 is not exactly 1 in a computer.
          row.savingCents = Math.round(homeOffer.price * 100) - Math.round(offer.price * 100);
          row.state = row.savingCents > 0 ? "cheaper" : row.savingCents < 0 ? "dearer" : "same";
        }
        if (!offer.available) row.state = "unavailable";
        return row;
      });
    const cheaper = rows
      .filter((row) => row.state === "cheaper")
      .sort((a, b) => b.savingCents - a.savingCents);
    return { home: homeOffer, rows, best: cheaper[0] || null };
  }

  function money(amount, currency) {
    return new Intl.NumberFormat("en-IE", { style: "currency", currency: currency || "EUR" }).format(amount);
  }

  const api = { productId, feedUrl, chunk, isRefusal, toOffer, compare, money };
  root.LidlCompare = api;
  if (typeof module !== "undefined") module.exports = api;
})(globalThis);
