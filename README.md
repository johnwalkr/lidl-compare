# lidl-compare

A Chrome extension that checks whether the items you browse or put in the cart on a Lidl site are cheaper on the Lidl sites of nearby countries.

## Summary

For anyone who shops online at Lidl and lives close enough to other countries to buy there instead. In the cart of one Lidl site and while you browse it, the extension looks up the same items on the others (lidl.de, lidl.be, lidl.fr and lidl.nl) and shows each price with a link, marking the cheaper ones. Delivery costs, coupons and Lidl Plus prices are not taken into account.

![A cart on lidl.de: below the item, its price on lidl.be, lidl.fr and lidl.nl, with the cheaper one on lidl.nl marked in green](docs/screenshots/cart.png)

![A product page on lidl.de with the prices of the item on lidl.be, lidl.fr and lidl.nl below the cart button, the cheaper one on lidl.nl in green](docs/screenshots/product-page.png)

## Status

First version, ready to try: it works in the cart and while browsing on all four sites in the AI's test browser; I have not checked it yet.

## Requirements

What this project must do. "Shall" means it must be done; "should" means it is preferred and is done where feasible.

How this list works:

- Each requirement is one row: a tick (✓) when I agree it has been checked in the built project, a Δ when I agree it is only partly met, or a D when it is deprecated (no longer wanted); blank while it has not been checked yet; the requirement, with its number and up to two hashtags for sorting; its category, which is the kind of requirement it is; the rationale, which is why the requirement was made; and the rationale for the tick or D, which is how and when it was checked (and, for a Δ, what is still missing), or why and when it was deprecated.
- The numbers are fixed once given. New requirements are added at the end with the next number. A requirement that is no longer wanted is deprecated: its text is struck through and it is marked D, with the reason and date in its last column, not removed or renumbered.
- Typical categories are UI, coding, data handling and functions. A project can add its own where none of these fits.
- The chart shows those counts over time. Its total is the requirements still wanted: a deprecated requirement leaves the total and is counted on a line of its own.
- The first table counts the requirements in each state. It is updated whenever a requirement is added or its state changes.

![A chart of the requirements over time: six requirements still wanted, none checked yet, and one deprecated](docs/requirements-chart.svg)

The chart is drawn by a script from every committed version of this README. The script is shared by all my projects and is not kept in this repo.

| State | Mark | Requirements |
| :- | :-: | -: |
| Checked | ✓ | 0 |
| Partly met | Δ | 0 |
| Not checked yet | blank | 6 |
| Deprecated | D | 1 |
| **Total** | | **6** |

| Tick | Requirement | Category | Rationale | Rationale for tick or D |
| :-: | :- | :- | :- | :- |
|  | **R001** It shall be a Chrome extension (plugin). #chrome #platform | Coding | It is convenient while shopping. |  |
|  | **R002** It shall work on lidl.de, lidl.be, lidl.fr and lidl.nl, and shall be built so that more Lidl sites can be added later. #sites #extendable | Functions | These countries are close enough to drive to. |  |
|  | **R003** It shall check the contents of the shopping cart on one Lidl site. #cart | Data handling | To check everything at once before buying. |  |
|  | **R004** It shall tell me when an item in the cart is cheaper on another supported Lidl site. #compare #price | Functions | So I can possibly order it from there. |  |
|  | **R005** It shall show the price on every other supported Lidl site, not only the cheaper ones, each with a link to the item on that site, and shall mark the cheaper ones. #price #links | UI | So I can order it from the other site. |  |
| D | **R006** ~~While I browse a Lidl site, it shall note when an item has a lower price on another supported Lidl site, and show that lower price; the full comparison is not needed.~~ #browsing #price | UI | It is convenient while browsing. | Deprecated on 16 December 2026: I want to see the prices of all sites while browsing, not only a lower one. Replaced by R007. |
|  | **R007** While I browse a Lidl site, it shall show the price of an item on every other supported Lidl site, not only a lower one. #browsing #price | UI | It is convenient to compare all stores at once. |  |

## Block diagram

Each app or program in this project is one box, with its major functions inside it. The arrows show which apps talk to each other and what passes between them.

```mermaid
flowchart LR
    subgraph SHOP[Lidl site being shopped on]
        A1[Shopping cart]
        A2[Product and overview pages]
    end
    subgraph EXT[lidl-compare Chrome extension]
        B1[Read the cart]
        B2[Look up the items, remember prices for 30 minutes]
        B3[Compare prices]
        B4[Show all prices with links, mark the cheaper ones]
        B5[Read the items being browsed]
        B1 --> B2 --> B3 --> B4
        B5 --> B2
    end
    subgraph OTHER[All four Lidl sites]
        C1[Product feed]
    end
    A1 -- product numbers --> B1
    A2 -- product numbers --> B5
    B2 -- product numbers --> C1
    C1 -- prices, stock and links --> B2
```

## How to install it

There is nothing to build. In Chrome:

1. Open `chrome://extensions` and switch on **Developer mode** (top right).
2. Choose **Load unpacked** and pick the `extension` folder of this project.
3. Open a Lidl site. Pages that were already open need a refresh.

After changing the code, press the round arrow on the extension's card and refresh the Lidl page.

## How it works

Lidl uses the same product number on all its sites: `p100381543` is the same item on lidl.de and lidl.nl, and three extra digits name a variant, such as a colour or size. The extension reads that number from the page's links and asks each site's own product feed for its price and whether it can be ordered online.

- Many items go in one request, prices are remembered for 30 minutes, and no cookies are sent.
- An item that is sold out on another site is shown, but is not called cheaper.
- "from" means the variants have different prices and this is the lowest. In the cart the exact variant is compared.
- The feed is not a published service of Lidl. If Lidl changes it or the layout of its pages, the extension has to be changed too.
- To add a Lidl site, add it to `extension/sites.js` and to both lists in `extension/manifest.json`.

## How this is tested

Run the tests from the project folder with `node --test` (needs Node.js, nothing else).

| Check | What it is | What it shows | Kept in the project? |
| :- | :- | :- | :- |
| Reading product numbers | Program (`tests/compare.test.js`) | The number is found in real addresses from the Lidl sites, and not in other addresses | Yes |
| Comparing prices | Program (`tests/compare.test.js`) | With made-up prices: cheaper, same and dearer are told apart, the biggest saving comes first, and nothing is called cheaper when it is sold out, in another currency, or has no price here | Yes |
| Site lists | Program (`tests/compare.test.js`) | `sites.js` and `manifest.json` name the same sites | Yes |
| On the real sites | By the AI in a test browser (Chromium) on 16 December 2026 | On all four sites, a product page and a cart with one item showed the right result for that day's prices. Also on lidl.de: a cart with two items, changing a quantity, and an overview page, where every product tile got its prices as it was scrolled into view | No (one-off) |
| A site that does not answer | By the AI in a test browser on 16 December 2026 | With lidl.nl made to fail, the cart said it could not be checked instead of claiming nothing was cheaper | No (one-off) |

The tests do not notice when Lidl changes its pages or its feed. Not checked: being signed in, Lidl Plus prices, the phone layout, and my own Chrome.

## How this was made

This project is being made with Claude Code, an AI coding tool from Anthropic. I decide what gets built and direct the work; the AI writes most of the code and text, including this README.

---

*Detailed logs of this work, called AInotes, are kept and are available on request.*
