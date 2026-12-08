# Sovereignty Assessment: the five-minute demo

Version 3.0.0. **For** a CIO, a head of digitalisation or an IT strategist in government. **Goal:** after five minutes they can repeat one sentence: *"An AI agent found who makes and who runs every part of BundID, from real sources; code scored it 77 out of 100, indicative. No essential block is run from outside the EU, and the one block at 0, the App Store, is one BundID runs without."* The German script follows [below](#auf-deutsch).

## The four figures at the top

| Figure | What it shows | In the demo |
|---|---|---|
| Overall score | The mean of the layers with evidence, out of 100, and its evidence base | 77 on 5 of 6 layers, 81 with BundID's action |
| Weakest block | The lowest level of all blocks, and whether that block is essential; under it, the lowest level among the blocks the service stops without, provisional where a missing maker or operator sets it, and what else lies below it | Level 0, the App Store, important; Kubernetes, the lowest essential block, at 3 |
| Exclusive non-EU control | The share of essential blocks at level 0 or 1, run by a company from outside the EU, with the base it could check | 0 % of the essential blocks, all 4 checked |
| Session cost | What a live run would cost; the replay is free | "A live run would cost ≈ €0.60", "this replay: €0" |

## Before the call

1. Chrome or Edge, full screen (F11), standard zoom; other tabs closed, notifications off.
2. Walk the talk track once. The simulation needs no key and no network.
3. Let the guide open, or start at `?guide=0`. `?case=fit-connect&step=score` opens a step, `?lang=de` in German; EN | DE keeps the step.
4. For a live run, bring your own Anthropic API key from a workspace with a spend limit.

## The five minutes

The guide's last chapter, *Show it in five minutes*. Every step waits for you: the button at **Your turn**, → or a clicker moves on, ← goes back, and nothing moves by itself. The case menu opens each service.

1. **BundID, Understand: the claim, the two exhibits and the four figures.** (1 min)
   “77 on 5 of 6 layers, and this replay costs nothing.”
2. **FIT-Connect, Research, then Score.** Point at the base services, then at the tile. (2 min)
   “DVDV and PKI show their sources; the PKI's maker is not determined. Weakest block: the SDK at 0, important; all 5 essential blocks are at 4.”
3. **Mein Unternehmenskonto, Score, then Recommend.** (1 min)
   “The platform under ELSTER is at 2, provisional: no source names its maker. The open question: 92, at best 100; it can't fall.”
4. **ID wallet d-you, Recommend: open the action's arithmetic.** (1 min)
   “The block goes from 0 to 2, access from 0 to 25, the overall from 66.7 to 75.0 on three layers; three are left out.”

## Questions you will get

**Why does the tile say 4 of 4 when a block shows 0?** The tile counts only essential blocks, the ones FIT-Connect stops without, and all five reach 4. Maven Central, at 0, is important, not essential: the tile leads with it as the weakest block, the line under it says all five essential blocks are at 4, and Maven Central takes the access layer to 0.

**Is a 2 a finding or a gap?** A solid 2 is a finding: made outside the EU and not open source. A dashed 2 marked provisional is a gap: no source names the maker or the operator, so the block is capped at 2 until both are known. Mein Unternehmenskonto's platform is one; clarifying it could lift 92 to 100 at best.

**How is +8 worked out, with half the layers missing?** Open the action's arithmetic on d-you's Recommend step. The store block goes from 0 to 2, access from 0 to 25, and the overall is the mean of the three layers with evidence: (100 + 100 + 25) ÷ 3 = 75, up from 66.7. The three layers without evidence are left out; known, they could put the overall anywhere from 33 to 83.

**Was exclusive non-EU control checked?** Yes, on every essential block whose operator a source names, and the tile says how many: FIT-Connect shows 0 % of the essential blocks, all 5 checked. Maven Central is run from outside the EU, but isn't essential; the line under the share names it among the other blocks run from outside the EU. A block whose operator no source names can't be checked and never counts as passed; the Online ID has three.

**What is an SDK?** A software development kit: ready-made building blocks with which developers connect their software to a service. FIT-Connect's Java SDK comes through Maven Central, the central package registry for Java, which the US company Sonatype runs.

**What does the right-hand side show?** What the agent did for the result on the left, and what you do next: its steps, its words and, where it waits for you, Your turn. Each exhibit says so in its label.

**Are blocks without sources left out?** No. A maker or operator that no source names reads not determined and caps its block at 2, provisional; a block with neither stays on screen without a level, outside its layer's sum, and the tile names it if essential.

**Why aren't the alternatives ranked?** The comparable services are, by their own scores. A starting point is what a public source names for one block; nobody has assessed it, so the list is alphabetical: for research, not a recommendation.

**Did the replay cost money?** No. It plays the recorded run in the browser and calls no model: "this replay: €0". The euro figure is what a live run on your own key would cost; it stops at your budget, €3 at most.

**Does it work for a state's platform?** Yes. The six layers are the Deutschland-Stack's, and the method applies to a state's platform as to a federal one: the Serviceportal.NRW scores 91 on 5 of 6 layers.

**Is this an official assessment?** No. It is indicative: public criteria (the Deutschland-Stack's layers, the European Commission's Cloud Sovereignty Framework) applied to public sources, not an official service of the German Federal Government.

## If something goes wrong

- **The page stays on its loading screen.** It was opened from a file; serve the folder over http.
- **A live run stops early.** The story says why; the bar offers Open the simulation.
- **You lost your place.** ← goes back a step; nothing moves until you do.
- **Someone asks for a weaker case.** Open All services: Online payment scores 50, and this prototype, assessed by the same method and not ranked, 17.

## Auf Deutsch

**Für** CIOs, Digitalisierungsverantwortliche und IT-Strategen der Verwaltung. **Ziel:** Nach fünf Minuten können sie einen Satz wiederholen: *„Ein KI-Agent hat aus echten Quellen ermittelt, wer jeden Teil der BundID herstellt und betreibt; Code hat sie mit 77 von 100 bewertet, indikativ. Kein unverzichtbarer Baustein wird von außerhalb der EU betrieben, und den einzigen auf 0, den App Store, braucht die BundID nicht.“*

### Die fünf Minuten

Das letzte Kapitel des Guides, *In fünf Minuten vorführen*. Jeder Schritt wartet auf Sie: Der Knopf bei **Sie sind dran**, → oder ein Presenter geht weiter, ← zurück, und von selbst bewegt sich nichts. Das Fallmenü öffnet jeden Dienst.

1. **BundID, Verstehen: die Aussage, die zwei Abbildungen und die vier Kennzahlen.** (1 min)
   „77 auf 5 von 6 Ebenen, und diese Wiedergabe kostet nichts.“
2. **FIT-Connect, Recherchieren, dann Bewerten.** Erst auf die Basisdienste zeigen, dann auf die Kachel. (2 min)
   „DVDV und PKI zeigen Quellen; der Hersteller der PKI ist nicht ermittelt. Schwächster Baustein: das SDK auf 0, wichtig; alle 5 unverzichtbaren auf 4.“
3. **Mein Unternehmenskonto, Bewerten, dann Empfehlen.** (1 min)
   „Die Plattform unter ELSTER steht auf 2, vorläufig: Keine Quelle nennt ihren Hersteller. Die offene Frage: 92, bestenfalls 100; sinken kann der Wert nicht.“
4. **Wallet d-you, Empfehlen: die Rechnung der Maßnahme öffnen.** (1 min)
   „Der Baustein geht von 0 auf 2, der Zugang von 0 auf 25, der Gesamtwert von 66,7 auf 75,0 auf drei Ebenen; drei bleiben außen vor.“

### Fragen, die kommen

**Warum zeigt die Kachel 4 von 4, wenn ein Baustein 0 hat?** Die Kachel zählt nur unverzichtbare Bausteine, ohne die FIT-Connect stillsteht, und alle fünf erreichen 4. Maven Central, bei 0, ist wichtig, nicht unverzichtbar: Die Kachel nennt es als schwächsten Baustein, die Zeile darunter sagt, dass alle fünf unverzichtbaren auf 4 stehen, und Maven Central zieht die Zugangsebene auf 0.

**Ist eine 2 ein Befund oder eine Lücke?** Eine durchgezogene 2 ist ein Befund: außerhalb der EU hergestellt und nicht quelloffen. Eine gestrichelte 2 mit „vorläufig“ ist eine Lücke: Keine Quelle nennt Hersteller oder Betreiber, also ist der Baustein auf 2 begrenzt, bis beide bekannt sind. Die Plattform des Unternehmenskontos ist so eine; die Klärung könnte 92 bestenfalls auf 100 heben.

**Wie kommt das +8 zustande, wenn die Hälfte der Ebenen fehlt?** Öffnen Sie die Rechnung der Maßnahme im Schritt Empfehlen der d-you. Der Store-Baustein geht von 0 auf 2, der Zugang von 0 auf 25, und der Gesamtwert ist das Mittel der drei Ebenen mit Belegen: (100 + 100 + 25) ÷ 3 = 75, nach 66,7. Die drei Ebenen ohne Belege bleiben außen vor; ermittelt, könnten sie den Gesamtwert irgendwo zwischen 33 und 83 setzen.

**Wurde die exklusive Nicht-EU-Kontrolle geprüft?** Ja, an jedem unverzichtbaren Baustein, dessen Betreiber eine Quelle nennt, und die Kachel sagt, an wie vielen: FIT-Connect zeigt 0 % der unverzichtbaren Bausteine, alle 5 geprüft. Maven Central wird von außerhalb der EU betrieben, ist aber nicht unverzichtbar; die Zeile unter dem Anteil nennt es bei den weiteren Bausteinen, die von außerhalb der EU betrieben werden. Ein Baustein, dessen Betreiber keine Quelle nennt, ist nicht prüfbar und zählt nie als bestanden; der Online-Ausweis hat drei.

**Was ist ein SDK?** Ein Software Development Kit: fertige Programmbausteine, mit denen Entwickler ihre Software an einen Dienst anbinden. Das Java-SDK von FIT-Connect kommt über Maven Central, das zentrale Paketverzeichnis (Registry) für Java, das das US-Unternehmen Sonatype betreibt.

**Was zeigt die rechte Seite?** Was der Agent für das Ergebnis links getan hat und was Sie als Nächstes tun: seine Schritte, seine Worte und, wo er auf Sie wartet, „Sie sind dran“. Jede Abbildung sagt es in ihrer Überschrift.

**Fallen Bausteine ohne Quellen weg?** Nein. Ein Hersteller oder Betreiber, den keine Quelle nennt, heißt nicht ermittelt und begrenzt seinen Baustein auf 2, vorläufig; ein Baustein ohne beide bleibt ohne Stufe sichtbar, fehlt in der Summe seiner Ebene, und die Kachel nennt ihn, wenn er unverzichtbar ist.

**Warum sind die Alternativen nicht gereiht?** Die vergleichbaren Dienste sind es, nach ihrem eigenen Wert. Ein Ansatzpunkt ist, was eine öffentliche Quelle für einen Baustein nennt; bewertet hat ihn niemand, also steht die Liste alphabetisch: für die Recherche, nicht als Empfehlung.

**Hat die Wiedergabe Geld gekostet?** Nein. Sie spielt den aufgezeichneten Lauf im Browser ab und ruft kein Modell auf: „diese Wiedergabe: 0 €“. Der Eurobetrag ist, was ein Live-Lauf mit eigenem Schlüssel kosten würde; er hält an Ihrem Budget, höchstens 3 €.

**Funktioniert das auch für die Plattform eines Landes?** Ja. Die sechs Ebenen sind die des Deutschland-Stacks, und die Methode gilt für die Plattform eines Landes wie für eine des Bundes: Das Serviceportal.NRW erreicht 91 auf 5 von 6 Ebenen.

**Ist das eine amtliche Bewertung?** Nein. Sie ist indikativ: öffentliche Kriterien (die Ebenen des Deutschland-Stacks, das Cloud Sovereignty Framework der Europäischen Kommission), angewandt auf öffentliche Quellen, kein offizielles Angebot der Bundesregierung.
