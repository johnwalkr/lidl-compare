# lidl-compare

A Chrome extension that checks whether the items you browse or put in the cart on a Lidl site are cheaper on the Lidl sites of nearby countries.

## Summary

For anyone who shops online at Lidl and lives close enough to other countries to buy there instead. It will read the cart on one Lidl site, look up the same items on the others (lidl.de, lidl.be, lidl.fr and lidl.nl to start with), and show each price with a link, marking the cheaper ones. While you browse, it will only note when an item has a lower price on another site, and show that price.

*Screenshot to come: the extension showing prices from the other Lidl sites for a cart.*

## Status

Just started: the requirements are written, and nothing is built yet.

## Requirements

What this project must do. "Shall" means it must be done; "should" means it is preferred and is done where feasible.

How this list works:

- Each requirement is one row: a tick (✓) when I agree it has been checked in the built project, a Δ when I agree it is only partly met, or a D when it is deprecated (no longer wanted); blank while it has not been checked yet; the requirement, with its number and up to two hashtags for sorting; its category, which is the kind of requirement it is; the rationale, which is why the requirement was made; and the rationale for the tick or D, which is how and when it was checked (and, for a Δ, what is still missing), or why and when it was deprecated.
- The numbers are fixed once given. New requirements are added at the end with the next number. A requirement that is no longer wanted is deprecated: its text is struck through and it is marked D, with the reason and date in its last column, not removed or renumbered.
- Typical categories are UI, coding, data handling and functions. A project can add its own where none of these fits.
- The chart shows those counts over time. Its total is the requirements still wanted: a deprecated requirement leaves the total and is counted on a line of its own.
- The first table counts the requirements in each state. It is updated whenever a requirement is added or its state changes.

![A chart of the requirements over time: six requirements, none checked yet](docs/requirements-chart.svg)

The chart is drawn by a script from every committed version of this README. The script is shared by all my projects and is not kept in this repo.

| State | Mark | Requirements |
| :- | :-: | -: |
| Checked | ✓ | 0 |
| Partly met | Δ | 0 |
| Not checked yet | blank | 6 |
| Deprecated | D | 0 |
| **Total** | | **6** |

| Tick | Requirement | Category | Rationale | Rationale for tick or D |
| :-: | :- | :- | :- | :- |
|  | **R001** It shall be a Chrome extension (plugin). #chrome #platform | Coding | It is convenient while shopping. |  |
|  | **R002** It shall work on lidl.de, lidl.be, lidl.fr and lidl.nl, and shall be built so that more Lidl sites can be added later. #sites #extendable | Functions | These countries are close enough to drive to. |  |
|  | **R003** It shall check the contents of the shopping cart on one Lidl site. #cart | Data handling | To check everything at once before buying. |  |
|  | **R004** It shall tell me when an item in the cart is cheaper on another supported Lidl site. #compare #price | Functions | So I can possibly order it from there. |  |
|  | **R005** It shall show the price on every other supported Lidl site, not only the cheaper ones, each with a link to the item on that site, and shall mark the cheaper ones. #price #links | UI | So I can order it from the other site. |  |
|  | **R006** While I browse a Lidl site, it shall note when an item has a lower price on another supported Lidl site, and show that lower price; the full comparison is not needed. #browsing #price | UI | It is convenient while browsing. |  |

## Block diagram

Each app or program in this project is one box, with its major functions inside it. The arrows show which apps talk to each other and what passes between them.

```mermaid
flowchart LR
    subgraph SHOP[Lidl site being shopped on]
        A1[Shopping cart]
        A2[Product pages]
    end
    subgraph EXT[lidl-compare Chrome extension]
        B1[Read the cart]
        B2[Find the same items on the other sites]
        B3[Compare prices]
        B4[Show prices and links, mark the cheaper ones]
        B5[Read the items being browsed]
        B6[Note and show a lower price while browsing]
        B1 --> B2 --> B3 --> B4
        B5 --> B2
        B3 --> B6
    end
    subgraph OTHER[Other Lidl sites]
        C1[Product search and pages]
    end
    A1 -- items and prices --> B1
    A2 -- items and prices --> B5
    B2 -- item searches --> C1
    C1 -- prices and links --> B2
```

This is the plan; none of it is built yet.

## How this is tested

Nothing is tested yet.

| Check | What it is | What it shows | Kept in the project? |
| :- | :- | :- | :- |
|  |  |  |  |

## How this was made

This project is being made with Claude Code, an AI coding tool from Anthropic. I decide what gets built and direct the work; the AI writes most of the code and text, including this README.

---

*Detailed logs of this work, called AInotes, are kept and are available on request.*
