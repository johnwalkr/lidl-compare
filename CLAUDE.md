# lidl-compare

Compare prices at different lidls

## Project notes for Claude

- Requirements are a table in the README's `## Requirements`: `| Tick | Requirement | Category | Rationale | Rationale for tick or D |`, one row each, with `**R001** ... #tag #tag` in the Requirement cell. Never renumber or reorder them: add new ones at the end with the next number. Deprecate ones no longer wanted instead of deleting them: strike through the text, put D (not X, which looks like a tick) in the Tick column, and give the reason and date under Rationale for tick or D. At most two hashtags each.
- Category is the kind of requirement it is, one per requirement. Typical categories are UI, coding, data handling and functions; add another only where none of these fits.
- The small table above the requirements table counts the requirements in each state (Checked ✓, Partly met Δ, Not checked yet, Deprecated D, and the total). Count the rows again and update it whenever a requirement is added or its state changes.
- The picture above that count table, `docs/requirements-chart.svg`, charts the same counts over time. It is drawn by a script shared by all my projects: from this folder run `py -3 "$HOME\.claude\scripts\requirements-chart.py"` (`python3 ~/.claude/scripts/requirements-chart.py` on a Mac). Run it whenever a requirement is added or its state changes, after editing the README and before committing; update the picture's alt text to say what it shows now; and commit the picture with the README. Never draw or edit the picture by hand, and do not copy the script into this project.
- Rationale is why the requirement was made, in my words where possible. Every requirement gets one; ask me when the reason is not known rather than guessing.
- Tick (✓) only when I agree the requirement has been checked in the built project, and write in Rationale for tick or D how and when it was checked. Use Δ instead of ✓ when I agree it is only partly met, and say what is still missing. The Tick column holds only ✓, Δ or D; it is blank while a requirement has not been checked yet.
- The README's `## Block diagram`, straight after `## Requirements`, is a Mermaid diagram: one box for each app or program, with its major functions inside it, and labelled arrows for what passes between the apps. Keep it true when the apps, their functions or their connections change. If a block diagram does not make sense for this project, the section holds a one-line note saying why instead.
- How to build or run it: nothing to build. `chrome://extensions`, Developer mode, Load unpacked, pick `extension`. The Safari version (macOS and iOS) is made on a Mac with `./scripts/build-mac.sh`, which was written on Windows; it has worked on my MacBook and iPhone (22 December 2026); its log goes to `macos-logs/lidl-compare` in iCloud Drive.
- How to run the tests: `node --test` from the project folder.
- Things to be careful with: a new Lidl site goes in both `extension/sites.js` and `extension/manifest.json`. The page layout (`.odsc-tile`, `.cart-section-one`, `.cart-item`) and the price feed (`/p/api/gridboxes/`) are Lidl's and can change without notice. Use the feed, not the search pages, which robots.txt asks automated tools to leave alone. Exchange rates for the sites without the euro come from the European Central Bank's daily list; `compare.js` has its address, which must also be in the manifest's host permissions.

My general rules (AInotes, pushing, testing, where projects live) are in my personal `~/.claude/CLAUDE.md` and are not repeated here.
