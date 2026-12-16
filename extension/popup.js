// The setting: where prices are checked. Open Lidl pages follow it straight away.
const choices = document.querySelectorAll('input[name="where"]');

chrome.storage.local.get({ where: "all" }).then(({ where }) => {
  for (const choice of choices) choice.checked = choice.value === where;
});

for (const choice of choices)
  choice.addEventListener("change", () => chrome.storage.local.set({ where: choice.value }));
