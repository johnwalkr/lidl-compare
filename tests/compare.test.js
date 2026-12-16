const test = require("node:test");
const assert = require("node:assert/strict");
const sites = require("../extension/sites.js");
const manifest = require("../extension/manifest.json");
const { productId, feedUrl, chunk, isRefusal, toOffer, compare } = require("../extension/compare.js");

const NL = sites.find((s) => s.code === "NL");
const offer = (price, extra) => ({ id: "1", price, currency: "EUR", from: false, available: true, url: "u", ...extra });
const states = (result) => Object.fromEntries(result.rows.map((r) => [r.site.code, r.state]));

test("the product number is read from real Lidl addresses", () => {
  assert.equal(productId("/p/carrera-go-1-43-slot-racing-system/p100381543"), "100381543");
  assert.equal(productId("/p/carrera-go-1-43-slot-racing-system/p100381543001"), "100381543001");
  assert.equal(productId("https://www.lidl.be/p/nl-BE/carrera-go-racebaan/p100381543"), "100381543");
  assert.equal(productId("/p/name/p100411889#searchTrackingMasterId=Product.100411889&list=/p/x/p999999"), "100411889");
  assert.equal(productId("/p/name/p100381543?tug=AI_SEGMENT_2"), "100381543");
});

test("other addresses have no product number", () => {
  for (const a of ["/otc/cart", "/q/query/supersale", "/c/something/s10017542", "/p/fragment/assets/a.css", "", null])
    assert.equal(productId(a), null);
});

test("a product from the feed becomes an offer with a link to that site", () => {
  const item = {
    erpNumber: "100381543",
    canonicalPath: "/p/carrera-go/p100381543",
    price: { price: 34.99, currencyCode: "EUR", variantsHaveDifferentPrices: true },
    stockAvailability: { onlineAvailable: true },
  };
  assert.deepEqual(toOffer(NL, item), {
    id: "100381543", price: 34.99, currency: "EUR", from: true, available: true,
    url: "https://www.lidl.nl/p/carrera-go/p100381543",
  });
});

test("a product without a price is not an offer, and a strange link is not used", () => {
  assert.equal(toOffer(NL, { erpNumber: "1", price: {} }), null);
  assert.equal(toOffer(NL, { erpNumber: "1" }), null);
  const odd = toOffer(NL, { erpNumber: "123456", canonicalPath: ".evil.example/p/", price: { price: 1 } });
  assert.equal(odd.url, "https://www.lidl.nl/p/x/p123456");
});

test("cheaper, same and dearer are told apart, and the biggest saving is best", () => {
  const result = compare("DE", { DE: offer(17.99), BE: offer(16.99), FR: offer(22.99), NL: offer(17.99) }, sites);
  assert.deepEqual(states(result), { BE: "cheaper", FR: "dearer", NL: "same" });
  assert.equal(result.best.site.code, "BE");
  assert.equal(result.best.savingCents, 100);
  const two = compare("DE", { DE: offer(59.99), BE: offer(50), FR: offer(59.99), NL: offer(34.99) }, sites);
  assert.equal(two.best.site.code, "NL");
});

test("a cheaper item that is sold out is not called cheaper", () => {
  const result = compare("DE", { DE: offer(20), BE: offer(10, { available: false }), FR: null, NL: "error" }, sites);
  assert.deepEqual(states(result), { BE: "unavailable", FR: "missing", NL: "error" });
  assert.equal(result.best, null);
});

test("nothing is called cheaper without a price here, or in another currency", () => {
  const noHome = compare("DE", { DE: null, BE: offer(1), FR: offer(1), NL: offer(1) }, sites);
  assert.equal(noHome.best, null);
  const other = compare("DE", { DE: offer(20), BE: offer(1, { currency: "CHF" }), FR: null, NL: null }, sites);
  assert.equal(other.best, null);
});

test("requests are split into parts and name the right site", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.equal(feedUrl(NL, ["1", "2"]), "https://www.lidl.nl/p/api/gridboxes/NL/nl?erpNumbers=1,2");
});

test("the manifest lists exactly the sites in sites.js", () => {
  const wanted = sites.map((s) => `https://${s.host}/*`);
  assert.deepEqual(manifest.host_permissions, wanted);
  assert.deepEqual(manifest.content_scripts[0].matches, wanted);
});

test("a refusal is told apart from a passing fault and from a normal answer", () => {
  for (const status of [401, 403, 429]) assert.equal(isRefusal(status, "application/json"), true);
  assert.equal(isRefusal(200, "text/html; charset=utf-8"), true); // a robot check instead of data
  assert.equal(isRefusal(200, "application/json;charset=UTF-8"), false);
  for (const status of [404, 500, 503]) assert.equal(isRefusal(status, "text/html"), false);
});

test("a site that is left alone for a while is shown as paused, never as cheaper", () => {
  const away = compare("DE", { DE: offer(20), BE: "paused", FR: offer(10), NL: null }, sites);
  assert.deepEqual(states(away), { BE: "paused", FR: "cheaper", NL: "missing" });
  const here = compare("DE", { DE: "paused", BE: offer(1), FR: null, NL: null }, sites);
  assert.equal(here.home, null);
  assert.equal(here.best, null);
});
