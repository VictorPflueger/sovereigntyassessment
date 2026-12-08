# Gates: Sovereignty Assessment 3.0.0 on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/**, data/translations.js, vici/**, tests/**, history/**, README.md, DEMO_SCRIPT.md, DESIGN.md, TECH_NOTES.md, DATA_SOURCES.md, REVIEW.md, .github/workflows/**

Scope: Sovereignty Assessment rebuilt on Vici 2.0 (ViciDesign main bc5a0e6), laid out as an exhibit, Play and every timer that moves a step removed, the case unchanged, merged to main and served live.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign, Victor's website (VictorPflueger/VIP) at ../VIP and Playwright resolvable by Node.

- [ ] G1: vici/ is Vici 2.0's dist/ and assets/ from bc5a0e6, unchanged
  CHECK: diff -r vici/dist ../ViciDesign/dist && diff -r vici/assets ../ViciDesign/assets && git -C ../ViciDesign rev-parse HEAD
  EXPECT: bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235

- [ ] G2: Vici's page check passes on index.html (1.x names, guide, byline, writing, AI notice, exhibits, counts, unknowns, panels, no auto-advance, storage with the language file only, policy, live dialog), and every short-form line it reports is a German compound of plain words, a term first used in the guide's glossary table, or on the glossary's allow list; a planted short form is caught
  CHECK: node history/page-check.mjs
  EXPECT: PAGE CHECK OK

- [ ] G3: the prototype's own 18 suites, brought to 2.0, all pass with Vici's checks required
  CHECK: node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES PASSED (18 of 18)

- [ ] G4: no test file, suite or case of 2.2.0 was deleted or skipped (Play's case replaced, with its reason)
  CHECK: node history/no-test-dropped.mjs
  EXPECT: NO TEST DROPPED

- [ ] G5: the case is unchanged: engine 1.0.0's, fact audit, evidence, agent, player, pre-runs and notes the 2.2.0 baseline
  CHECK: node tests/fingerprint.mjs
  EXPECT: CASE UNCHANGED

- [ ] G6: nothing moves on by itself: every step, in simulation, after a decision and with the guide closed, holds 30 s without input and shows no countdown; a planted auto-advance is caught
  CHECK: node history/idle-gate.mjs
  EXPECT: IDLE GATE OK

- [ ] G7: the first view at 1280 × 720 shows the band on one row, the claim with its mark, the key figures, the first exhibit and the decision bar; every option sits above the bar; no horizontal scroll at 320 px; every focusable control shows a focus ring; reduced motion stops transitions
  CHECK: node history/layout.mjs
  EXPECT: LAYOUT OK

- [ ] G8: the How it works guide passes Vici's browser test in both languages
  CHECK: node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK

- [ ] G9: README, DESIGN.md, DEMO_SCRIPT.md and the guide agree, and name version 3.0.0
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK

- [ ] G10: screenshots at 1920 × 1080, 1280 × 720 and 375 px, light and dark, exist for the changed page
  CHECK: node history/shots-check.mjs
  EXPECT: SHOTS OK 6

- [ ] G11: the review skills from the project instructions have run and every finding is fixed or answered
  EVIDENCE: pending

- [ ] G12: an independent partner review returns the verdict "ready" with nothing on its fix list
  EVIDENCE: pending

- [ ] G13: CI is green on the pull request's head commit
  EVIDENCE: pending

- [ ] G14: merged by hand; GitHub Pages serves 3.0.0 and the live-site workflow passes on the merge commit
  EVIDENCE: pending
