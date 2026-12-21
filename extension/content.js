// Runs on the Lidl pages: finds the items, asks for their prices, and shows the result.
(function () {
  const home = LIDL_SITES.find((site) => site.host === location.hostname);
  if (!home) return;

  const { productId, compare, money, activeSites } = LidlCompare;
  const known = new Map(); // id -> offers per site
  const asked = new Set();
  let rates = null; // the exchange rates: { date, values }
  let sites = [home]; // the sites that are switched on in the settings, and this one
  let where = null; // the setting: "all" pages or only the "cart"; null until it is read

  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function link(row, className, text) {
    const a = el("a", className, text);
    a.href = row.offer.url;
    a.target = "_blank";
    a.rel = "noopener";
    if (row.converted) a.title = priceText(row.offer);
    return a;
  }

  const priceText = (offer) => (offer.from ? "from " : "") + money(offer.price, offer.currency);
  // A price in another currency also gets its rough value in the currency of this site.
  // Where there is little room, only the rough value is shown; the price itself is in the link's tooltip.
  const rowPrice = (row, small) => {
    if (!row.converted) return priceText(row.offer);
    const rough = `≈ ${money(row.converted.price, row.converted.currency)}`;
    return small ? (row.offer.from ? "from " : "") + rough : `${priceText(row.offer)} ${rough}`;
  };
  const check = (id) => compare(home.code, known.get(id), sites, rates && rates.values);

  async function ask(ids) {
    const fresh = [...new Set(ids)].filter((id) => !asked.has(id));
    if (!fresh.length) return;
    fresh.forEach((id) => asked.add(id));
    let offers = {};
    try {
      const answer = await chrome.runtime.sendMessage({ type: "offers", ids: fresh });
      offers = (answer && answer.offers) || {};
      if (answer && answer.rates) rates = answer.rates;
    } catch {
      // The extension was reloaded while this page was open: the page needs a refresh.
    }
    for (const id of fresh) known.set(id, offers[id] || {});
    plan();
  }

  // Puts a node in place once, and replaces it only when the item or its result changes.
  function place(holder, id, build, insert) {
    const key = `${id}:${known.has(id)}`;
    let old = holder.querySelector(":scope > .lidlcmp");
    // Lidl's page sometimes takes a box over while it builds itself, and fills it with something
    // of its own. Then the box is Lidl's: stop calling it ours, and put a new one in.
    if (old && !old.querySelector(":scope > .lidlcmp-title, :scope > .lidlcmp-row")) {
      old.className = "";
      delete old.dataset.key;
      old = null;
    }
    if (old && old.dataset.key === key) return;
    if (old) old.remove();
    const node = build();
    if (!node) return;
    node.classList.add("lidlcmp");
    node.dataset.key = key;
    insert(node);
  }

  // ---- Every other site's price, with a link ----

  const STATE_TEXT = {
    same: () => "same price",
    cheaper: (row) => `${money(row.savingCents / 100, row.currency)} cheaper`,
    dearer: (row) => `${money(-row.savingCents / 100, row.currency)} more`,
    unavailable: () => "not available online now",
    missing: () => "not sold there",
    error: () => "could not be checked",
    paused: () => "not checked: the site refused, trying again within an hour",
    norate: () => "not compared: no exchange rate now",
    unknown: () => "",
  };

  // Where there is little room.
  const SHORT_TEXT = {
    ...STATE_TEXT,
    unavailable: () => "not available",
    error: () => "not checked",
    paused: () => "site refused, paused",
    norate: () => "no exchange rate",
  };

  function pricesPanel(id, small) {
    const panel = el("div", small ? "lidlcmp-panel lidlcmp-small" : "lidlcmp-panel");
    const texts = small ? SHORT_TEXT : STATE_TEXT;
    if (!known.has(id)) {
      panel.append(el("div", "lidlcmp-title", small ? "Checking prices…" : "Checking the other Lidl sites…"));
      return panel;
    }
    const result = check(id);
    const here = result.home ? ` (here: ${priceText(result.home)})` : "";
    panel.append(el("div", "lidlcmp-title", small ? "Price for one" : `Price for one on the other Lidl sites${here}`));
    for (const row of result.rows) {
      const line = el("div", `lidlcmp-row lidlcmp-${row.state}`);
      line.append(
        el("span", "lidlcmp-site", `lidl.${row.site.code.toLowerCase()}`),
        row.offer ? link(row, "lidlcmp-price", rowPrice(row, small)) : el("span", "lidlcmp-price", "–"),
        el("span", "lidlcmp-state", texts[row.state](row))
      );
      panel.append(line);
    }
    if (!small && rates && result.rows.some((row) => row.converted))
      panel.append(el("div", "lidlcmp-note", `≈ European Central Bank rate of ${rates.date}. Your bank's rate and fees will differ.`));
    return panel;
  }

  // The same in a narrow product tile: no title, and a single line when no other site has it.
  function tilePanel(id) {
    if (!known.has(id)) return null;
    const panel = pricesPanel(id, true);
    panel.classList.add("lidlcmp-tile");
    panel.querySelector(".lidlcmp-title").remove();
    const lines = [...panel.children];
    if (lines.every((line) => line.classList.contains("lidlcmp-missing")))
      panel.replaceChildren(el("div", "lidlcmp-row lidlcmp-missing lidlcmp-none", "Not sold on the other Lidl sites"));
    return panel;
  }

  // ---- While browsing ----

  function scanTiles() {
    const ids = [];
    for (const tile of document.querySelectorAll(".odsc-tile")) {
      const a = tile.querySelector('a[href*="/p/"]');
      const id = a && productId(a.getAttribute("href"));
      if (!id) continue;
      ids.push(id);
      const holder = tile.querySelector(".odsc-tile__inner") || tile;
      place(holder, id, () => tilePanel(id), (node) => holder.append(node));
    }
    return ids;
  }

  function scanProductPage() {
    const id = productId(location.pathname);
    const buy = document.querySelector(".cart-section-one"); // the price and the cart button
    if (!id || !buy) return [];
    place(buy.parentElement, id, () => pricesPanel(id), (node) => buy.after(node));
    return [id];
  }

  // ---- In the cart ----

  function scanCart() {
    const ids = [];
    for (const item of document.querySelectorAll(".cart-item")) {
      const a = item.querySelector('a[href*="/p/"]');
      const id = a && productId(a.getAttribute("href"));
      if (!id) continue;
      ids.push(id);
      // Inside the item: the style sheet puts it beside the item, or below it in a narrow window.
      const build = () => {
        const panel = pricesPanel(id, true);
        panel.classList.add("lidlcmp-cart");
        return panel;
      };
      place(item, id, build, (node) => item.append(node));
    }
    const list = document.querySelector(".cart-item-list");
    const done = [...new Set(ids)].filter((id) => known.has(id));
    const results = done.map(check);
    const count = results.filter((result) => result.best).length;
    const unsure = results.some((result) => !result.home || result.rows.some((row) => ["error", "paused", "norate"].includes(row.state)));
    let summary = document.querySelector(".lidlcmp-summary");
    if (!list || !done.length) {
      if (summary) summary.remove();
      return ids;
    }
    if (!summary) {
      summary = el("div", "lidlcmp-summary");
      list.before(summary);
    }
    const text = count
      ? `${count} of ${done.length} ${done.length === 1 ? "item is" : "items are"} cheaper on another Lidl site. Delivery costs are not included.`
      : unsure
        ? "Nothing found cheaper, but not every price could be checked."
        : "Nothing found cheaper on the other Lidl sites.";
    if (summary.textContent !== text) summary.textContent = text;
    summary.classList.toggle("lidlcmp-found", count > 0);
    return ids;
  }

  // ---- Look again whenever the page changes ----

  function scan() {
    if (!where || sites.length < 2) return; // nothing to compare with
    const inCart = location.pathname.startsWith("/otc/cart");
    if (!inCart && where === "cart") return;
    ask(inCart ? scanCart() : [...scanProductPage(), ...scanTiles()]);
  }

  let timer = null;
  function plan() {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      scan();
    }, 400);
  }

  new MutationObserver(plan).observe(document.documentElement, { childList: true, subtree: true });

  function setWhere(value) {
    where = value === "cart" ? "cart" : "all";
    for (const node of document.querySelectorAll(".lidlcmp, .lidlcmp-summary")) node.remove();
    plan();
  }
  // A site that is switched off is not shown and not asked. After a change everything is asked
  // again, so that a site that was switched on gets its prices.
  function setOff(off) {
    sites = activeSites(LIDL_SITES, off, home.code);
    known.clear();
    asked.clear();
  }
  chrome.storage.local.get({ where: "all", off: [] }).then((saved) => {
    setOff(saved.off);
    setWhere(saved.where);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.off) setOff(changes.off.newValue);
    if (changes.where) setWhere(changes.where.newValue);
    else if (changes.off && where) setWhere(where);
  });
})();
