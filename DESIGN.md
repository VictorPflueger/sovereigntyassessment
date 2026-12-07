# Sovereignty Assessment: design

Version 2.2.0, on Vici, Victor's design system (copied unchanged into `vici/`, its commit named there), and on the layout all his prototypes share, so a partner who presented one finds their way here. It fits 1280 × 720 and reads from the back of a room at 1920 × 1080, in both themes and languages.

## The screen

- **Header.** Two rows at every desktop width. The first holds the name, one sentence on what the prototype does and how real its data is, SIMULATION or LIVE, How it works, All services, the theme toggle and EN | DE; the second, right-aligned, the four key figures.
- **Talk track.** Play, Pause or Replay (Stop in a live run), the five steps, the case menu, and Start agent beside "You are interacting with an AI system".
- **Two panels, each with its label.** "Result" on the left shows what to look at, with its sources; its foot says this is not an official service of the German Federal Government, beside the byline. "What the agent does" on the right holds the agent's words, the decision log and the **Your turn** bar. Understand says once how the two relate.
- **All services.** A dialog lists every case with its four figures, function group and date, best first, with the cases that ended early and this prototype apart. Ticking two or three opens Compare.

## Colour

Merlot is you: the current step, your turn, the button to press, essential blocks. Lilac is the AI: its words, its actions, its memo and the live-run notice. A block's level runs from 4 in blue to 0 in red on Vici's diverging scale, always with its number; a provisional level adds a dashed outline and the word, never colour alone (V2). Green marks a figure your decision moved, red a share under exclusive non-EU control; the rest is ink.

## Play, words and languages

Play walks the steps, 7 to 14 seconds each, and stops where you act; Space pauses. The screen says names, never the agent's ids (B-01, L1). EN | DE switches every word in place, also while Play runs; a live run keeps the agent's words in its starting language. Each language has its own guide, which opens once per tab. Nothing the story needs sits only in a tooltip, and every short form is written out at its first use on each step, from `data/glossary.js`.

### The word list

What a source shows, and how the method counts what it doesn't:

| English | Deutsch | When |
|---|---|---|
| evidenced | belegt | a checked quote supports it |
| not determined | nicht ermittelt | no source read names it |
| provisional, capped at level 2 | vorläufig, auf Stufe 2 begrenzt | a maker or an operator is not determined |
| counted as not open source | gewertet wie nicht quelloffen | the licence is not determined |
| counted as hosted outside the EU | gewertet wie außerhalb der EU gehostet | the hosting is not determined |
| not counted | nicht mitgezählt | a block without a level, a layer without evidence |
| essential, important, supporting | unverzichtbar, wichtig, unterstützend | the service stops without it; a main function suffers; neither |

### The term list

One word per thing, on the screens, in the guide, DEMO_SCRIPT.md and README.md:

| Thing | English | Deutsch | Not |
|---|---|---|---|
| What the agent proposes | action | Maßnahme | lever, Hebel |
| What the sources leave open | open question | offene Frage | |
| A part of the service | building block | Baustein | link, Glied |
| Who makes and who runs it | maker, operator | Hersteller, Betreiber | a side, eine Seite |
| The second key figure, and its second line | weakest block; lowest essential block | schwächster Baustein; niedrigster unverzichtbarer Baustein | weakest critical link |
| Maven Central and its replacement | package registry | Paketverzeichnis (Registry) | |
| The DVDV | Administration directory (DVDV) | Verzeichnis der Verwaltung (DVDV) | |

## The figures

Every figure comes from the engine's results in the run, the guide's too; `js/chain.js` derives the lower blocks, the checked base, the evidence base, each action's arithmetic and the open questions, and `js/story.js` only words them. A score from part of the layers says so in its value ("77 on 5 of 6 layers"), and the evidence base replaces a single coverage percentage. An approved action leaves the figures as assessed and notes what it would give: "81 if carried out".

The second tile leads with the weakest block of all and says whether it is essential (V1's alternative: in the cold read, "All at level 4" above a block at 0 read as all clear). Its second line gives the lowest essential block; its third what else lies below that. Each names up to three blocks with their level and any side not determined. Exclusive non-EU control shows its checked base and names the essential blocks that can't be checked; the score step says what it means. A click or Enter on a block, a score or an action opens how it is made; Esc closes it. In a replay the cost tile reads "A live run would cost ≈ €0.60" over "this replay: €0".

At Recommend the actions come first, each with its assumption in one line, then the open questions by priority, the minor ones folded, then the comparable services and the starting points for research, alphabetical and labelled as no recommendation.

## What stayed and what went

The engine and the fact check stayed byte for byte; 2.2.0 changed the other case files only where it had to (TECH_NOTES.md §26). Version 1's console went, with its map, drawer, Portfolio, exports and Diagnostics. Compare came back in 2.1.0 as a dialog from All services.
