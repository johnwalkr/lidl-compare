// The setting: where prices are checked. Open Lidl pages follow it straight away.
const choices = document.querySelectorAll('input[name="where"]');

chrome.storage.local.get({ where: "all" }).then(({ where }) => {
  for (const choice of choices) choice.checked = choice.value === where;
});

for (const choice of choices)
  choice.addEventListener("change", () => chrome.storage.local.set({ where: choice.value }));

// The setting: which Lidl sites to compare with. The ones switched off are saved, so that a site
// added to the extension later starts switched on.
const list = document.getElementById("sites");
chrome.storage.local.get({ off: [] }).then(({ off }) => {
  for (const site of LIDL_SITES) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = site.code;
    box.checked = !off.includes(site.code);
    label.title = site.host;
    label.append(box, site.name);
    list.append(label);
  }
  list.addEventListener("change", () => {
    const hidden = [...list.querySelectorAll("input")].filter((box) => !box.checked).map((box) => box.value);
    chrome.storage.local.set({ off: hidden });
  });
});

// Safari does not allow the Lidl sites when the extension is installed, and does not ask for the
// ones the prices are fetched from. Where any is missing, show a button that asks for all at once.
// In Chrome they are allowed from the start and the button stays hidden.
const allow = document.getElementById("allow");
const origins = LidlCompare.neededOrigins(LIDL_SITES);
const checkAllowed = () =>
  chrome.permissions
    .contains({ origins })
    .then((allowed) => (allow.hidden = allowed))
    .catch(() => (allow.hidden = true));

checkAllowed();
// Asked straight from the click, which the browser requires.
allow.querySelector("button").addEventListener("click", () =>
  chrome.permissions.request({ origins }).then(checkAllowed, checkAllowed)
);
