const test = require("node:test");
const assert = require("node:assert/strict");
const sites = require("../extension/sites.js");
const manifest = require("../extension/manifest.json");
const { productId, feedUrl, chunk, isRefusal, toOffer, compare, RATES_URL, parseRates, ratesAge, convert, activeSites, neededOrigins } = require("../extension/compare.js");

const NL = sites.find((s) => s.code === "NL");
// The made-up comparisons use these four, so that adding a site does not change them.
const four = ["DE", "BE", "FR", "NL"].map((code) => sites.find((s) => s.code === code));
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
  const result = compare("DE", { DE: offer(17.99), BE: offer(16.99), FR: offer(22.99), NL: offer(17.99) }, four);
  assert.deepEqual(states(result), { BE: "cheaper", FR: "dearer", NL: "same" });
  assert.equal(result.best.site.code, "BE");
  assert.equal(result.best.savingCents, 100);
  const two = compare("DE", { DE: offer(59.99), BE: offer(50), FR: offer(59.99), NL: offer(34.99) }, four);
  assert.equal(two.best.site.code, "NL");
});

test("a cheaper item that is sold out is not called cheaper", () => {
  const result = compare("DE", { DE: offer(20), BE: offer(10, { available: false }), FR: null, NL: "error" }, four);
  assert.deepEqual(states(result), { BE: "unavailable", FR: "missing", NL: "error" });
  assert.equal(result.best, null);
});

test("nothing is called cheaper without a price here, or in another currency", () => {
  const noHome = compare("DE", { DE: null, BE: offer(1), FR: offer(1), NL: offer(1) }, four);
  assert.equal(noHome.best, null);
  const other = compare("DE", { DE: offer(20), BE: offer(1, { currency: "CHF" }), FR: null, NL: null }, four);
  assert.equal(other.best, null);
});

test("requests are split into parts and name the right site", () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.equal(feedUrl(NL, ["1", "2"]), "https://www.lidl.nl/p/api/gridboxes/NL/nl?erpNumbers=1,2");
});

test("the manifest lists exactly the sites in sites.js", () => {
  const wanted = sites.map((s) => `https://${s.host}/*`);
  // The sites, and the one address the exchange rates come from.
  assert.deepEqual(manifest.host_permissions, [...wanted, new URL("*", RATES_URL).href]);
  assert.deepEqual(manifest.content_scripts[0].matches, wanted);
});

test("every icon in the manifest is there, has the size its name says, and has no see-through part", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  // The App Store takes its icon from the largest one, and refuses one that is not 1024 pixels.
  assert.ok("1024" in manifest.icons);
  for (const [size, file] of Object.entries(manifest.icons)) {
    const png = fs.readFileSync(path.join(__dirname, "..", "extension", file));
    assert.equal(png.toString("latin1", 1, 4), "PNG", file);
    assert.equal(png.readUInt32BE(16), Number(size), `${file} width`);
    assert.equal(png.readUInt32BE(20), Number(size), `${file} height`);
    // Colour type 2 is plain colour without an alpha channel, which the App Store requires.
    assert.equal(png[25], 2, `${file} has an alpha channel or a palette`);
  }
});

test("the addresses Safari is asked to allow are exactly the ones in the manifest", () => {
  assert.deepEqual(neededOrigins(sites), manifest.host_permissions);
  assert.deepEqual(neededOrigins([NL]), ["https://www.lidl.nl/*", "https://www.ecb.europa.eu/stats/eurofxref/*"]);
});

test("a refusal is told apart from a passing fault and from a normal answer", () => {
  for (const status of [401, 403, 429]) assert.equal(isRefusal(status, "application/json"), true);
  assert.equal(isRefusal(200, "text/html; charset=utf-8"), true); // a robot check instead of data
  assert.equal(isRefusal(200, "application/json;charset=UTF-8"), false);
  for (const status of [404, 500, 503]) assert.equal(isRefusal(status, "text/html"), false);
});

test("a site that is left alone for a while is shown as paused, never as cheaper", () => {
  const away = compare("DE", { DE: offer(20), BE: "paused", FR: offer(10), NL: null }, four);
  assert.deepEqual(states(away), { BE: "paused", FR: "cheaper", NL: "missing" });
  const here = compare("DE", { DE: "paused", BE: offer(1), FR: null, NL: null }, four);
  assert.equal(here.home, null);
  assert.equal(here.best, null);
});

// ---- Other currencies ----

const bankList = `<?xml version="1.0" encoding="UTF-8"?>
<gesmes:Envelope><Cube><Cube time='2026-12-18'>
  <Cube currency='USD' rate='1.0704'/>
  <Cube currency='CZK' rate='24.500'/>
  <Cube currency='PLN' rate='4.4383'/>
</Cube></Cube></gesmes:Envelope>`;
const values = { CZK: 25, PLN: 4 };
const euroAndTwo = ["DE", "CZ", "PL"].map((code) => sites.find((s) => s.code === code));

test("the bank's list of exchange rates is read, and anything else is not", () => {
  assert.deepEqual(parseRates(bankList), { date: "2026-12-18", values: { USD: 1.0704, CZK: 24.5, PLN: 4.4383 } });
  for (const other of ["", null, "<html>Please wait</html>", "<Cube time='2026-12-18'></Cube>"])
    assert.equal(parseRates(other), null);
});

test("amounts are converted through the euro, and not without a rate", () => {
  assert.equal(convert(10, "EUR", "EUR", null), 10);
  assert.equal(convert(100, "CZK", "EUR", values), 4);
  assert.equal(convert(4, "EUR", "CZK", values), 100);
  assert.equal(convert(100, "CZK", "PLN", values), 16);
  assert.equal(convert(100, "CZK", "EUR", null), null);
  assert.equal(convert(100, "HUF", "EUR", values), null);
});

test("a price in another currency is compared at the exchange rate", () => {
  const offers = { DE: offer(40), CZ: offer(900, { currency: "CZK" }), PL: offer(200, { currency: "PLN" }) };
  const result = compare("DE", offers, euroAndTwo, values);
  assert.deepEqual(states(result), { CZ: "cheaper", PL: "dearer" });
  const [cz, pl] = result.rows;
  assert.deepEqual(cz.converted, { price: 36, currency: "EUR" });
  assert.equal(cz.savingCents, 400);
  assert.equal(cz.currency, "EUR");
  assert.equal(pl.savingCents, -1000);
  assert.equal(result.best.site.code, "CZ");
});

test("shopping on a site with another currency, the saving is in that currency", () => {
  const offers = { DE: offer(30), CZ: offer(900, { currency: "CZK" }), PL: offer(200, { currency: "PLN" }) };
  const result = compare("CZ", offers, euroAndTwo, values);
  assert.deepEqual(states(result), { DE: "cheaper", PL: "dearer" });
  assert.deepEqual(result.rows[0].converted, { price: 750, currency: "CZK" });
  assert.equal(result.rows[0].savingCents, 15000);
  assert.equal(result.rows[0].currency, "CZK");
});

test("without an exchange rate, nothing in another currency is called cheaper", () => {
  const offers = { DE: offer(40), CZ: offer(1, { currency: "CZK" }), PL: offer(1, { currency: "PLN" }) };
  for (const none of [undefined, null, {}]) {
    const result = compare("DE", offers, euroAndTwo, none);
    assert.deepEqual(states(result), { CZ: "norate", PL: "norate" });
    assert.equal(result.best, null);
  }
});

test("the age of saved rates is counted from when they were saved", () => {
  assert.equal(ratesAge({ time: 1000, values }, 5000), 4000);
  assert.equal(ratesAge(undefined, 5000), Infinity);
  assert.equal(ratesAge({ time: 1000 }, 5000), Infinity);
});

// ---- Sites switched off in the settings ----

test("a site that is switched off is left out, but never the one being shopped on", () => {
  const codes = (list) => list.map((site) => site.code);
  assert.deepEqual(codes(activeSites(four, ["BE", "NL"], "DE")), ["DE", "FR"]);
  assert.deepEqual(codes(activeSites(four, ["DE", "BE"], "DE")), ["DE", "FR", "NL"]);
  assert.deepEqual(codes(activeSites(four, ["BE", "FR", "NL"], "DE")), ["DE"]);
  for (const nothing of [[], undefined, null, "BE"]) assert.equal(activeSites(four, nothing, "DE").length, 4);
});

test("a site that is switched off gets no row in the comparison", () => {
  const on = activeSites(four, ["NL"], "DE");
  const result = compare("DE", { DE: offer(20), BE: offer(18), FR: offer(25) }, on);
  assert.deepEqual(states(result), { BE: "cheaper", FR: "dearer" });
});
