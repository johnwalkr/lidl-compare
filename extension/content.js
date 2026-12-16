// Runs on the Lidl pages: finds the items, asks for their prices, and shows the result.
(function () {
  const home = LIDL_SITES.find((site) => site.host === location.hostname);
  if (!home) return;

  const { productId, compare, money } = LidlCompare;
  const known = new Map(); // id -> offers per site
  const asked = new Set();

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
    return a;
  }

  const priceText = (offer) => (offer.from ? "from " : "") + money(offer.price, offer.currency);

  async function ask(ids) {
    const fresh = [...new Set(ids)].filter((id) => !asked.has(id));
    if (!fresh.length) return;
    fresh.forEach((id) => asked.add(id));
    let offers = {};
    try {
      const answer = await chrome.runtime.sendMessage({ type: "offers", ids: fresh });
      offers = (answer && answer.offers) || {};
    } catch {
      // The extension was reloaded while this page was open: the page needs a refresh.
    }
    for (const id of fresh) known.set(id, offers[id] || {});
    plan();
  }

  // Puts a node in place once, and replaces it only when the item or its result changes.
  function place(holder, id, build, insert) {
    const key = `${id}:${known.has(id)}`;
    const old = holder.querySelector(":scope > .lidlcmp");
    if (old && old.dataset.key === key) return;
    if (old) old.remove();
    const node = build();
    if (!node) return;
    node.classList.add("lidlcmp");
    node.dataset.key = key;
    insert(node);
  }

  // ---- While browsing: only a note, and only when it is cheaper elsewhere ----

  function browsingNote(id) {
    if (!known.has(id)) return null;
    const { best } = compare(home.code, known.get(id), LIDL_SITES);
    if (!best) return null;
    const a = link(best, "lidlcmp-note");
    a.append(
      el("strong", "", priceText(best.offer)),
      el("span", "", ` at lidl.${best.site.code.toLowerCase()}`),
      el("span", "lidlcmp-saving", `${money(best.savingCents / 100, best.offer.currency)} cheaper`)
    );
    a.title = `Cheaper on ${best.site.host}. Delivery costs are not included.`;
    return a;
  }

  function scanTiles() {
    const ids = [];
    for (const tile of document.querySelectorAll(".odsc-tile")) {
      const a = tile.querySelector('a[href*="/p/"]');
      const id = a && productId(a.getAttribute("href"));
      if (!id) continue;
      ids.push(id);
      const holder = tile.querySelector(".odsc-tile__inner") || tile;
      place(holder, id, () => browsingNote(id), (node) => holder.append(node));
    }
    return ids;
  }

  function scanProductPage() {
    const id = productId(location.pathname);
    const buy = document.querySelector(".cart-section-one"); // the price and the cart button
    if (!id || !buy) return [];
    place(buy.parentElement, id, () => browsingNote(id), (node) => buy.after(node));
    return [id];
  }

  // ---- In the cart: every site's price, with a link ----

  const STATE_TEXT = {
    same: () => "same price",
    cheaper: (row) => `${money(row.savingCents / 100, row.offer.currency)} cheaper`,
    dearer: (row) => `${money(-row.savingCents / 100, row.offer.currency)} more`,
    unavailable: () => "not available online now",
    missing: () => "not sold there",
    error: () => "could not be checked",
    unknown: () => "",
  };

  function cartPanel(id) {
    const panel = el("div", "lidlcmp-panel");
    if (!known.has(id)) {
      panel.append(el("div", "lidlcmp-title", "Checking the other Lidl sites…"));
      return panel;
    }
    const result = compare(home.code, known.get(id), LIDL_SITES);
    const here = result.home ? ` (here: ${priceText(result.home)})` : "";
    panel.append(el("div", "lidlcmp-title", `Price for one on the other Lidl sites${here}`));
    for (const row of result.rows) {
      const line = el("div", `lidlcmp-row lidlcmp-${row.state}`);
      line.append(
        el("span", "lidlcmp-site", `lidl.${row.site.code.toLowerCase()}`),
        row.offer ? link(row, "lidlcmp-price", priceText(row.offer)) : el("span", "lidlcmp-price", "–"),
        el("span", "lidlcmp-state", STATE_TEXT[row.state](row))
      );
      panel.append(line);
    }
    return panel;
  }

  function scanCart() {
    const ids = [];
    for (const item of document.querySelectorAll(".cart-item")) {
      const a = item.querySelector('a[href*="/p/"]');
      const id = a && productId(a.getAttribute("href"));
      const holder = item.parentElement;
      if (!id || !holder) continue;
      ids.push(id);
      place(holder, id, () => cartPanel(id), (node) => item.after(node));
    }
    const list = document.querySelector(".cart-item-list");
    const done = [...new Set(ids)].filter((id) => known.has(id));
    const results = done.map((id) => compare(home.code, known.get(id), LIDL_SITES));
    const count = results.filter((result) => result.best).length;
    const unsure = results.some((result) => !result.home || result.rows.some((row) => row.state === "error"));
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
    const inCart = location.pathname.startsWith("/otc/cart");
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
  plan();
})();
