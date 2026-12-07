# Sovereignty Assessment

An AI agent finds out who makes and who runs each part of a German public service, from real sources, and code scores how much stays in European hands. It opens on BundID, the federal user account.

Live site: <https://victorpflueger.github.io/sovereigntyassessment/>

**Indicative, not an official assessment.** A prototype, not an official service of the German Federal Government. This is version 2.2.0, of 7 December 2026.

## The four figures

Top right, each in the guide.

| Figure | What it measures | BundID |
|---|---|---|
| Overall score | The mean of the layers with evidence, out of 100 | 77 on 5 of 6 layers |
| Weakest block | The lowest level of all blocks; under it, that of the blocks the service stops without | 0, the App Store, important; essential: 3 |
| Exclusive non-EU control | The share of essential blocks run from outside the EU, and how many it could check | 0 % of the essential blocks, all 4 checked |
| Session cost | A live run's model fees, estimated in a free replay | ≈ €0.60 on Sonnet 5.5, replay €0 |

A level a missing maker or operator sets is provisional, capped at 2 and drawn dashed. Live, the score counts the layers done so far.

## The talk track

The guide, *How the prototype works*, opens once per browser tab. Then the page plays each step and stops wherever you act, at **Your turn**; Space pauses, the arrow keys move by hand. [DEMO_SCRIPT.md](DEMO_SCRIPT.md) has the guide's script in English and German, with the questions that come.

1. **Understand**: what BundID is, in its own pages' words; left the result, right what the agent did and what you do next.
2. **Research**: the building blocks on the Deutschland-Stack's layers, who makes and runs each, every finding with a quote, link and date read.
3. **Score**: code gives every block a level from 0 to 4, every layer a score; a click shows how each is made.
4. **Your review**: a person confirms the findings before anything is recommended.
5. **Recommend**: actions on evidenced weaknesses, each with its arithmetic; open questions, with what an answer could change; comparable services and starting points for research. You approve one or keep things as they are; the agent drafts a memo, and nothing is sent.

A link opens a step, paused: `?case=bundid&step=score`. The case menu holds sixteen more services, a state's platform among them, and the prototype's own assessment; three end early, with no building blocks in their sources yet. **All services** lists them and compares two or three. Every short form is written out on each step, and the guide's glossary lists them.

## Start agent: the simulation or a live run

The page opens on the simulation: the agent's run, replayed through its real tools, every figure computed again, no model called. **Start agent** offers it, then a live run with Claude on your own Anthropic API key, with "You are interacting with an AI system" beside it. The key stays in the page's memory and goes only to api.anthropic.com; a run stops at 40 model calls or at your budget, €3 at most. The page stores only theme and language.

## What is real

The services, the pages the agent read, every quote and the date it was read are real. The simulation replays the agent's words and tool calls offline. Every level, score and action is indicative, from a method built on public criteria. On your key, Claude reads the web live with the same tools and rules; its memo stays a draft.

[DATA_SOURCES.md](DATA_SOURCES.md) says where everything comes from; `research/` keeps every source a case cites, `data/glossary.js` every long form's.

## How it works

The agent reads, code scores, a person decides. A block gets the lower of two levels, its maker's (EU 4, open source from outside 3, other software from outside 2) and its operator's (EU 4, outside but hosted in the EU 1, outside 0). A field without a checked quote is not determined: an unknown licence counts as not open source, unknown hosting as outside the EU, a missing maker or operator caps a block at 2. A layer scores 25 times its blocks' mean level, essential blocks weighted three, important two, supporting one.

The engine and the fact check are version 1.0.0's files, byte for byte. Version 2.2.0 changed the fifteen assessed pre-runs, their notes, five case modules and the pre-run check where it had to; [TECH_NOTES.md](TECH_NOTES.md) §26 says why, and `tests/fingerprint.mjs` pins them. `js/app.js` runs the steps, `js/story.js` words them, `js/chain.js` derives the figures, `js/view.js` and `js/overview.js` draw. [DESIGN.md](DESIGN.md) describes the screen and its words, on Vici, Victor's design system (`vici/`).

## Run it

Nothing to build or install. Serve the folder over http and open it in Chrome or Edge:

```
python -m http.server 8000
```

then <http://localhost:8000>. GitHub Pages publishes `main`; the *live site* workflow checks that the published page plays.

## Tests

`node tests/run-all.mjs` runs every suite, Vici's own checks included; [tests/README.md](tests/README.md) lists them. GitHub Actions runs them on every push; none calls the real API.

## History

Version 1.0.0's plan and review are in the git history (`1dc145e`); 2.0.0 cut its map, drawer, console and exports for one screen; 2.1.0 and 2.2.0 answer two reviews. [REVIEW.md](REVIEW.md) holds 2.2.0's cold read.

## Author

Built by Victor Pflüger, on [Vici](https://victorpflueger.github.io/ViciDesign/).
