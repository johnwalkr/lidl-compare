// The Lidl sites that are compared.
// To add one: add a line here, and add its address to both lists in manifest.json
// (a test checks that the two files agree).
(function (root) {
  const SITES = [
    { code: "DE", name: "Germany", host: "www.lidl.de", feed: "DE/de" },
    { code: "BE", name: "Belgium", host: "www.lidl.be", feed: "BE/nl" },
    { code: "FR", name: "France", host: "www.lidl.fr", feed: "FR/fr" },
    { code: "NL", name: "Netherlands", host: "www.lidl.nl", feed: "NL/nl" },
  ];
  root.LIDL_SITES = SITES;
  if (typeof module !== "undefined") module.exports = SITES;
})(globalThis);
