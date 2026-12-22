# lidl-compare

A browser extension for Chrome and Safari, shown to users as CrossCart, that checks whether the items you browse or put in the cart on a Lidl site are cheaper on Lidl's other webshops in Europe, with an option for every one of the eight that are known.

## Summary

For anyone who shops online at Lidl and could buy from its shop in another country instead. In the cart of one Lidl site and while you browse it, the extension looks up the same items on the others and shows each price with a link, marking the cheaper ones. Each price is shown in its own site's currency. Where that is not the currency of the site you are shopping on, the difference is worked out at the European Central Bank's daily rate, so it is approximate. Delivery costs, coupons and Lidl Plus prices are not taken into account.

In the browser the extension is called **CrossCart**, the name it is meant to have in the App Store; `lidl-compare` is the name of this project and its repository.

**It covers every Lidl webshop known in Europe, and each one has its own option.** In the extension's settings, each of the eight can be switched on or off, so you compare only with the countries you would buy from:

| Country | Webshop | Currency |
| :- | :- | :- |
| Germany | lidl.de | euro |
| Belgium | lidl.be | euro |
| France | lidl.fr | euro |
| Netherlands | lidl.nl | euro |
| Spain | lidl.es | euro |
| Slovakia | lidl.sk | euro |
| Czechia | lidl.cz | koruna |
| Poland | lidl.pl | złoty |

These eight are all the Lidl webshops found in Europe on 18 December 2026. Lidl's sites in other countries show what is in the stores, but sell nothing online.

![A cart on lidl.de: beside each item, its price on the seven other Lidl sites, with the cheaper ones marked in green, the Czech and Polish prices in koruna and złoty, and their difference in euros](docs/screenshots/cart.png)

![A product page on lidl.de with the prices of the item on the seven other Lidl sites below the cart button, the Czech and Polish prices in koruna and złoty](docs/screenshots/product-page.png)

## Status

It works in my own Chrome and in Safari on my MacBook and my iPhone; next is uploading a build to the App Store.

## Requirements

What this project must do. "Shall" means it must be done; "should" means it is preferred and is done where feasible.

How this list works:

- Each requirement is one row: a tick (✓) when I agree it has been checked in the built project, a Δ when I agree it is only partly met, or a D when it is deprecated (no longer wanted); blank while it has not been checked yet; the requirement, with its number and up to two hashtags for sorting; its category, which is the kind of requirement it is; the rationale, which is why the requirement was made; and the rationale for the tick or D, which is how and when it was checked (and, for a Δ, what is still missing), or why and when it was deprecated.
- The numbers are fixed once given. New requirements are added at the end with the next number. A requirement that is no longer wanted is deprecated: its text is struck through and it is marked D, with the reason and date in its last column, not removed or renumbered.
- Typical categories are UI, coding, data handling and functions. A project can add its own where none of these fits.
- The chart shows those counts over time. Its total is the requirements still wanted: a deprecated requirement leaves the total and is counted on a line of its own.
- The first table counts the requirements in each state. It is updated whenever a requirement is added or its state changes.

![A chart of the requirements over time: thirteen requirements still wanted, all thirteen checked, and one deprecated](docs/requirements-chart.svg)

The chart is drawn by a script from every committed version of this README. The script is shared by all my projects and is not kept in this repo.

| State | Mark | Requirements |
| :- | :-: | -: |
| Checked | ✓ | 13 |
| Partly met | Δ | 0 |
| Not checked yet | blank | 0 |
| Deprecated | D | 1 |
| **Total** | | **13** |

| Tick | Requirement | Category | Rationale | Rationale for tick or D |
| :-: | :- | :- | :- | :- |
| ✓ | **R001** It shall be a Chrome extension (plugin). #chrome #platform | Coding | It is convenient while shopping. | Checked by me on 21 December 2026: it runs as an extension in my own Chrome. |
| ✓ | **R002** It shall work on lidl.de, lidl.be, lidl.fr and lidl.nl, and shall be built so that more Lidl sites can be added later. #sites #extendable | Functions | These countries are close enough to drive to. | Checked by me on 21 December 2026 in my own Chrome: it showed prices on all four sites. Sites were added later (R011, R012). |
| ✓ | **R003** It shall check the contents of the shopping cart on one Lidl site. #cart | Data handling | To check everything at once before buying. | Checked by me on 21 December 2026 in my own Chrome: every item in the cart got its prices. |
| ✓ | **R004** It shall tell me when an item in the cart is cheaper on another supported Lidl site. #compare #price | Functions | So I can possibly order it from there. | Checked by me on 21 December 2026 in my own Chrome: cheaper items are marked, and a sentence above the cart counts them. |
| ✓ | **R005** It shall show the price on every other supported Lidl site, not only the cheaper ones, each with a link to the item on that site, and shall mark the cheaper ones. #price #links | UI | So I can order it from the other site. | Checked by me on 21 December 2026 in my own Chrome: every other switched-on site is listed, and a price opens the item on that site. |
| D | **R006** ~~While I browse a Lidl site, it shall note when an item has a lower price on another supported Lidl site, and show that lower price; the full comparison is not needed.~~ #browsing #price | UI | It is convenient while browsing. | Deprecated on 16 December 2026: I want to see the prices of all sites while browsing, not only a lower one. Replaced by R007. |
| ✓ | **R007** While I browse a Lidl site, it shall show the price of an item on every other supported Lidl site, not only a lower one. #browsing #price | UI | It is convenient to compare all stores at once. | Checked by me on 21 December 2026 in my own Chrome: on product pages and on product tiles. |
| ✓ | **R008** It shall have a setting to check prices on any page or only in the shopping cart. #settings #browsing | UI | I may want to shop without distractions until the end. | Checked by me on 21 December 2026 in my own Chrome: with "Only in the shopping cart", prices went while browsing and stayed in the cart. |
| ✓ | **R009** When a Lidl site refuses a request, it shall stop asking that site for an hour. #requests | Data handling | To lower the risk of being blocked by Lidl. | Checked on 16 December 2026 by the AI in a test browser, with a made-up refusal from lidl.nl: it was not asked again for an hour, and the other sites still were. I agreed that this is enough; a real refusal has not been seen. |
| ✓ | **R010** In the shopping cart, it shall show the other prices to the right of the item instead of below it. #cart #layout | UI | So that the page is shorter. | Checked by me on 21 December 2026 in my own Chrome: the prices are to the right of the item and cover nothing. |
| ✓ | **R011** It shall also work on lidl.es and lidl.sk, the other Lidl webshops that use the euro. #sites | Functions | To cover all of Europe for any user, not only me. | Checked by me on 21 December 2026 in my own Chrome: it works on lidl.es and lidl.sk. |
| ✓ | **R012** It shall also work on lidl.cz and lidl.pl, and shall compare prices in another currency at the day's exchange rate, showing that they are approximate. #sites #currency | Functions | To cover all of Europe for any user, not only me. | Checked on 21 December 2026: I saw lidl.cz and lidl.pl work in my own Chrome. Showing each price in its own currency, which was changed after that, was checked by the AI in a test browser on lidl.cz and lidl.de; I agreed that this is enough. |
| ✓ | **R013** It shall have a setting to switch each Lidl site on or off, and a site that is off shall not be shown on the page. #settings #sites | UI | To hide countries I don't shop in. | Checked by me on 21 December 2026 in my own Chrome: it works. |
| ✓ | **R014** It shall also work as a Safari extension on macOS and on iOS. #safari #platform | Coding | To use it on my MacBook. | Checked by me on 22 December 2026: it works in Safari on my MacBook, built unsigned, with the Lidl sites allowed through the button in the popup, and in Safari on my iPhone. |

## Block diagram

Each app or program in this project is one box, with its major functions inside it. The arrows show which apps talk to each other and what passes between them.

```mermaid
flowchart LR
    subgraph SHOP[Lidl site being shopped on]
        A1[Shopping cart]
        A2[Product and overview pages]
    end
    subgraph EXT[CrossCart browser extension]
        B1[Read the cart]
        B2[Look up the items, remember prices for 30 minutes, pause a site that refuses]
        B3[Compare prices, converting other currencies]
        B7[Settings: any page or only the cart, and which sites to compare with]
        B4[Show all prices with links, mark the cheaper ones]
        B5[Read the items being browsed]
        B1 --> B2 --> B3 --> B4
        B5 --> B2
        B7 --> B5
        B7 --> B2
    end
    subgraph OTHER[All eight Lidl sites]
        C1[Product feed]
    end
    subgraph APP[CrossCart app for macOS and iOS]
        E1[Carry the extension into Safari]
        E2[Say how to switch it on]
    end
    subgraph BANK[European Central Bank]
        D1[Daily exchange rates]
    end
    D1 -- rates for koruna and zloty, twice a day at most --> B2
    E1 -- the extension's files, in Safari only --> EXT
    A1 -- product numbers --> B1
    A2 -- product numbers --> B5
    B2 -- product numbers --> C1
    C1 -- prices, stock and links --> B2
```

## How to install it

There is nothing to build. In Chrome:

1. Download this project from GitHub (the green **Code** button, then **Download ZIP**) and unpack it.
2. Open `chrome://extensions` and switch on **Developer mode** (top right).
3. Choose **Load unpacked** and pick the `extension` folder of this project.
4. Open a Lidl site. Pages that were already open need a refresh.

To choose where prices are checked, click the extension's logo in the toolbar (it may be behind the puzzle piece): **On any page** or **Only in the shopping cart**. In the same place there is an option for each of the eight Lidl webshops, all switched on at first. Each can be switched off: it is then left out of the price lists and is not asked for prices. The site you are shopping on is always used for its own price. Open Lidl pages follow a change straight away.

After changing the code, press the round arrow on the extension's card and refresh the Lidl page.

## Safari on macOS and iOS

**Tested by me on my own MacBook and iPhone only.** The script and these steps were written by the AI on Windows, where a Safari extension cannot be built. On my MacBook (macOS 27, Xcode 27) and my iPhone, on 22 December 2026: the script made the project, the app was built in Xcode and signed with my paid Apple Developer team, the extension worked in Safari on both, the **Allow all Lidl sites** button showed and worked, and the app showed its instruction screen. The script putting the team back (see step 2) worked there too, with the Team ID in `safari/team-id.txt`. Not tried yet: an upload to the App Store. The app is called CrossCart, with the app ID `com.johnwalkr.crosscart`; an older build called lidl-compare is a separate app and can be removed.

In Safari an extension is part of an app, and that app is built on a Mac with Xcode.

1. On the Mac, install Xcode from the App Store and open it once.
2. In the project folder, run `./scripts/build-mac.sh`. It first gets the newest version of the project from GitHub (`git pull`), then runs Apple's converter on the `extension` folder, makes an Xcode project in `safari/CrossCart`, puts our own screen into the app (the files in `safari/app-screen`, which say how to switch the extension on), checks that the macOS app compiles, and opens the project. What it prints is also saved in the `macos-logs/lidl-compare` folder of iCloud Drive. Running it again makes a fresh project, but the script remembers the team: it reads the Team ID from `safari/team-id.txt` (which is not in git), from the project that is there, or from the paid team in Xcode's own list of accounts, and puts the team and the Development certificate back into the new project. On the MacBook the first version of this failed, because Xcode 27 keeps the project's settings in a file with a new name and form (`project.xcproj`); the script now handles that form and the older one, and the corrected version worked on my MacBook on 22 December 2026. The Team ID in `safari/team-id.txt` must be the real ten characters from Membership details on developer.apple.com. To put only the app's screen and large icons into the project that is already there, and keep its signing choices, run `./scripts/build-mac.sh screen`. The app's icon comes from the extension's icons, the largest of which is 1024 pixels, as the App Store asks.
3. In Xcode, click the project at the top of the list on the left, then a target, then **Signing & Capabilities**.
   - **With the paid Apple Developer Program:** for each of the four targets choose your team, and for the two macOS targets also set **Signing Certificate** to **Development**. Apple's converter sets them to "Sign to Run Locally", and Safari does not list an extension signed that way.
   - **Without it, macOS only:** leave the two macOS targets on "Sign to Run Locally". In Safari, tick **Allow unsigned extensions** under Settings, Developer (shown after ticking "Show features for web developers" under Settings, Advanced). Safari switches this off every time it quits.
4. **macOS:** choose the scheme "CrossCart (macOS)" at the top, with **My Mac** as the place to run it, not "My Mac (Designed for iPad)", and press Run. Then in Safari: Settings, Extensions, tick CrossCart Extension.
5. **iOS:** connect the iPhone, switch on Developer Mode on it (Settings, Privacy & Security), choose the iOS scheme and the phone at the top, and press Run. The first time, trust the developer on the phone under Settings, General, VPN & Device Management. Then switch the extension on under Settings, Apps, Safari, Extensions.

In Safari the extension asks seven other Lidl sites and the bank for each price, so it has to be allowed on all of them, and Safari does not ask for them by itself. Click the extension's icon in the toolbar: when a site is missing, it shows the button **Allow all Lidl sites**, which asks Safari for all of them at once. Then refresh the Lidl page. If that does not work, allow each Lidl site by hand under Settings, Extensions, CrossCart Extension.

With a free Apple account the iPhone app stops working after seven days, and only a few apps can be made. Keeping it installed, or releasing it on the App Store, needs the paid Apple Developer Program.

## How it works

Lidl uses the same product number on all its sites: `p100381543` is the same item on lidl.de and lidl.nl, and three extra digits name a variant, such as a colour or size. The extension reads that number from the page's links and asks each site's own product feed for its price and whether it can be ordered online.

- Many items go in one request, prices are remembered for 30 minutes, and no cookies are sent.
- If a site refuses a request, or sends a page instead of prices, it is left alone for an hour, also after Chrome is restarted. The other sites are still checked.
- In the cart the prices are beside the item. In a window narrower than 1024 pixels Lidl uses another layout, and they are below it.
- An item that is sold out on another site is shown, but is not called cheaper.
- "from" means the variants have different prices and this is the lowest. In the cart the exact variant is compared.
- The feed is not a published service of Lidl. If Lidl changes it or the layout of its pages, the extension has to be changed too.
- These eight are all the Lidl webshops found in Europe on 18 December 2026. The Lidl sites of the other countries show what is in the stores, but sell nothing online.
- lidl.cz and lidl.pl have prices in koruna and złoty. They are converted with the European Central Bank's public daily rates, which the extension fetches at most twice a day; nothing about you or your shopping is sent to the bank. Each price is shown in its own site's currency, as I asked on 21 December 2026; only the difference (cheaper or more) is converted, into the currency of the site being shopped on, and has ≈ before it. Your bank or card will use another rate and may add a fee, so a small saving there may not be one.
- When the bank cannot be reached, the last rates are used for up to a week. After that, prices in another currency are shown but not compared.
- Lidl's own page sometimes takes over the box with the prices while it builds itself. The extension notices and puts a new one in.
- To add a Lidl site, add it to `extension/sites.js` and to both lists in `extension/manifest.json`.

## How this is tested

Run the tests from the project folder with `node --test` (needs Node.js, nothing else).

| Check | What it is | What it shows | Kept in the project? |
| :- | :- | :- | :- |
| Reading product numbers | Program (`tests/compare.test.js`) | The number is found in real addresses from the Lidl sites, and not in other addresses | Yes |
| Comparing prices | Program (`tests/compare.test.js`) | With made-up prices: cheaper, same and dearer are told apart, the biggest saving comes first, and nothing is called cheaper when it is sold out, in another currency, or has no price here | Yes |
| Refusals | Program (`tests/compare.test.js`) | A refusal is told apart from a passing fault, and a paused site is never called cheaper | Yes |
| Icons | Program (`tests/compare.test.js`) | Every icon named in `manifest.json` is there, has the pixel size its name says and no see-through part, and one of them is 1024 pixels, the size the App Store asks for | Yes |
| Site lists | Program (`tests/compare.test.js`) | `sites.js` and `manifest.json` name the same sites, and the button for Safari asks for exactly the addresses in `manifest.json` | Yes |
| Other currencies | Program (`tests/compare.test.js`) | With made-up rates: the bank's list is read and anything else is not, amounts are converted, a converted price is compared in the currency of the site being shopped on, and nothing is called cheaper without a rate | Yes |
| On the real sites | By the AI in a test browser (Chromium) on 16 December 2026, before lidl.es and lidl.sk were added | On the other four sites, a product page and a cart with one item showed the right result for that day's prices. Also on lidl.de: a cart with two items, changing a quantity, and an overview page, where every product tile got its prices as it was scrolled into view | No (one-off) |
| lidl.es and lidl.sk | By the AI in a test browser on 17 December 2026 | On both, a product page, a cart with one item and the tiles on the home page showed the prices of the other five sites. With five prices, the lists in the carts on lidl.es, lidl.sk and lidl.de covered none of the item's text, links or buttons at five window widths from 420 to 1800 pixels. lidl.be, lidl.fr and lidl.nl were not opened again | No (one-off) |
| lidl.cz, lidl.pl and exchange rates | By the AI in a test browser on 18 December 2026 | On both, a product page, a cart with one item and the tiles on the home page showed the other seven sites' prices converted to koruna or złoty. On lidl.de they were shown in euros at that day's rate (24.500 koruna and 4.4383 złoty to the euro), and the bank was asked once. With seven prices, the lists in the carts on lidl.de and lidl.cz covered none of the item's text, links or buttons at five window widths. With the bank made unreachable: rates saved three days before were used, and with none, or with rates eight days old, the prices were shown as not compared | No (one-off) |
| The price box being taken over | By the AI in a test browser on 18 December 2026 | Seen once for real on a lidl.de product page. With the takeover made up, the old code showed no prices and the new code put them back and left Lidl's text on the page; after the fix the real page showed its prices five times out of five. It depends on timing, so it may not be fully gone | No (one-off) |
| Sites switched off | Program (`tests/compare.test.js`) | A site that is off is left out and gets no row, except the one being shopped on | Yes |
| Sites switched off, on the real sites | By the AI in a test browser on 21 December 2026 | With Spain, Czechia and Poland off, an open lidl.de product page lost those three lines straight away, and a new page did not ask those sites. On lidl.es, which was off, its own price was still used. Poland switched on again came back without a reload, and only lidl.pl was asked. The choice was remembered. With every site off, nothing was shown and nothing was asked | No (one-off) |
| Each price in its own currency | By the AI in a test browser on 21 December 2026 | On lidl.cz and lidl.de, product page and cart: euro prices stayed in euros, koruna in koruna and złoty in złoty, and only the difference was converted and marked ≈. Nothing in the carts was covered at five window widths | No (one-off) |
| A site that does not answer | By the AI in a test browser on 16 December 2026 | With lidl.nl made to fail, the cart said it could not be checked instead of claiming nothing was cheaper | No (one-off) |
| A site that refuses | By the AI in a test browser on 16 December 2026, with a made-up refusal from lidl.nl | The cart said the site refused, the next page did not ask lidl.nl again, the pause was 60 minutes, and after it lidl.nl was asked again. Lidl itself never refused, so a real refusal has not been seen | No (one-off) |
| The setting | By the AI in a test browser on 16 December 2026 | With "Only in the shopping cart", an open product page lost its prices straight away, an overview page showed none and sent no requests, and the cart still worked. The choice was remembered | No (one-off) |
| Prices beside the item | By the AI in a test browser on 16 December 2026 | On lidl.de with two items, at five window widths from 420 to 1800 pixels, the prices covered none of the item's text, links or buttons | No (one-off) |

| The button to allow the sites | By the AI in a test browser (Chromium, not Safari) on 22 December 2026 | In Chrome, where the sites are allowed from the start, the button is hidden. With a made-up "not allowed" answer the button showed, a click asked for the nine addresses, and it hid again. | No (one-off) |
| The app's instruction screen | By the AI in a test browser (Chromium, not the app) on 22 December 2026 | The iPhone version fits a screen of 375 by 560 points without scrolling, and the Mac version fits the app's window of 425 by 325. On the PC, with a made-up project folder, `build-mac.sh screen` replaced both files, left the build folder alone, and warned when a file was missing. | No (one-off) |
| The app's instruction screen, in the app | By me by hand on 22 December 2026 | After `build-mac.sh screen` on the MacBook, the built app showed the instructions and they looked good | No (one-off) |
| Remembering the team for signing | By the AI on Windows on 22 December 2026, with made-up Xcode project files in the old form and in Xcode 27's new one (copied from lines of the real file) | The Team ID was read from the old project file and kept, put into every target of a fresh one, and "Sign to Run Locally" was changed to Development in both forms it can take. With no team known, or a value that is not a Team ID, nothing was changed and a message said what to do. | No (one-off) |
| Remembering the team for signing, on the Mac | By me by hand on my MacBook on 22 December 2026 | After a run of the script with my Team ID in `safari/team-id.txt`, Xcode showed my team without my choosing it. The first version had failed there, because Xcode 27's project file has a new name and form. Not checked: taking the team from Xcode's own list of accounts | No (one-off) |
| Safari on iOS | By me by hand on my iPhone on 22 December 2026 | Built with Xcode and run on the phone, the extension showed the other sites' prices in Safari, and "not sold there" for an item that only lidl.be sells | No (one-off) |
| The button to allow the sites, in Safari | By me by hand on my MacBook on 22 December 2026 | In Safari on macOS the button showed and worked | No (one-off) |
| Safari on macOS | By me by hand on my MacBook on 22 December 2026 | Built unsigned with the script and Xcode, the extension showed prices in Safari after I allowed each Lidl site by hand in Safari's settings; Safari did not ask for them | No (one-off) |

The tests do not notice when Lidl changes its pages or its feed. Not checked: an upload to the App Store, whether the app built on the Mac really carries the 1024-pixel icon, the build script taking the team from Xcode's own list of accounts, whether the converted prices match what a bank really charges, being signed in, Lidl Plus prices, the phone layout, and, in my own Chrome, prices shown each in their own currency.

## Licence

Free for anyone to use, change and share for noncommercial purposes, under the PolyForm Noncommercial License 1.0.0: see `LICENSE`. Selling it, or a changed version of it, is not allowed. Versions of this project published before 21 December 2026 were under the MIT licence. It is not made or endorsed by Lidl, and it comes without any warranty.

## How this was made

This project is being made with Claude Code, an AI coding tool from Anthropic. I decide what gets built and direct the work; the AI writes most of the code and text, including this README.

---

*Detailed logs of this work, called AInotes, are kept and are available on request.*
