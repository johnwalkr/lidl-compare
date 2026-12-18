// The Lidl sites that are compared.
// To add one: add a line here, and add its address to both lists in manifest.json
// (a test checks that the two files agree). A site with another currency than the euro
// is compared at the European Central Bank's rate, if the bank lists that currency.
(function (root) {
  const SITES = [
    { code: "DE", name: "Germany", host: "www.lidl.de", feed: "DE/de" },
    { code: "BE", name: "Belgium", host: "www.lidl.be", feed: "BE/nl" },
    { code: "FR", name: "France", host: "www.lidl.fr", feed: "FR/fr" },
    { code: "NL", name: "Netherlands", host: "www.lidl.nl", feed: "NL/nl" },
    { code: "ES", name: "Spain", host: "www.lidl.es", feed: "ES/es" },
    { code: "SK", name: "Slovakia", host: "www.lidl.sk", feed: "SK/sk" },
    { code: "CZ", name: "Czechia", host: "www.lidl.cz", feed: "CZ/cs" },
    { code: "PL", name: "Poland", host: "www.lidl.pl", feed: "PL/pl" },
  ];
  root.LIDL_SITES = SITES;
  if (typeof module !== "undefined") module.exports = SITES;
})(globalThis);
