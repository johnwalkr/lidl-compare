# PROJECT_NAME

What this project is, in one sentence.

## Summary

What it does and who it is for, in a few lines.

*Screenshot to come: the project running.*

## Status

Just started.

## Requirements

What this project must do. "Shall" means it must be done; "should" means it is preferred and is done where feasible.

How this list works:

- Each requirement is one row: a tick (✓) when I agree it has been checked in the built project, a Δ when I agree it is only partly met, or a D when it is deprecated (no longer wanted); blank while it has not been checked yet; the requirement, with its number and up to two hashtags for sorting; its category, which is the kind of requirement it is; the rationale, which is why the requirement was made; and the rationale for the tick or D, which is how and when it was checked (and, for a Δ, what is still missing), or why and when it was deprecated.
- The numbers are fixed once given. New requirements are added at the end with the next number. A requirement that is no longer wanted is deprecated: its text is struck through and it is marked D, with the reason and date in its last column, not removed or renumbered.
- Typical categories are UI, coding, data handling and functions. A project can add its own where none of these fits.
- The chart shows those counts over time. Its total is the requirements still wanted: a deprecated requirement leaves the total and is counted on a line of its own.
- The first table counts the requirements in each state. It is updated whenever a requirement is added or its state changes.

![A chart of the requirements over time: one requirement, not checked yet](docs/requirements-chart.svg)

The chart is drawn by a script from every committed version of this README. The script is shared by all my projects and is not kept in this repo.

| State | Mark | Requirements |
| :- | :-: | -: |
| Checked | ✓ | 0 |
| Partly met | Δ | 0 |
| Not checked yet | blank | 1 |
| Deprecated | D | 0 |
| **Total** | | **1** |

| Tick | Requirement | Category | Rationale | Rationale for tick or D |
| :-: | :- | :- | :- | :- |
|  | **R001** What it shall do. #tag | Functions | Why it is needed. |  |

## Block diagram

Each app or program in this project is one box, with its major functions inside it. The arrows show which apps talk to each other and what passes between them.

```mermaid
flowchart LR
    subgraph APP1[First app]
        A1[Major function]
        A2[Major function]
        A1 --> A2
    end
    subgraph APP2[Second app]
        B1[Major function]
        B2[Major function]
        B1 --> B2
    end
    A2 -- what is sent --> B1
```

If a block diagram does not make sense for this project, replace the diagram with this note: *No block diagram: why it would not help here.*

## How this is tested

Nothing is tested yet.

| Check | What it is | What it shows | Kept in the project? |
| :- | :- | :- | :- |
|  |  |  |  |

## How this was made

This project is being made with Claude Code, an AI coding tool from Anthropic. I decide what gets built and direct the work; the AI writes most of the code and text, including this README.

---

*Detailed logs of this work, called AInotes, are kept and are available on request.*
