# Gates: Sovereignty Assessment 3.0.0 on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/**, data/translations.js, vici/**, tests/**, history/**, README.md, DEMO_SCRIPT.md, DESIGN.md, TECH_NOTES.md, DATA_SOURCES.md, REVIEW.md, .github/workflows/**

Scope: Sovereignty Assessment rebuilt on Vici 2.0 (ViciDesign main bc5a0e6), laid out as an exhibit, Play and every timer that moves a step removed, the case unchanged, merged to main and served live.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign, Victor's website (VictorPflueger/VIP) at ../VIP and Playwright resolvable by Node.

- [x] G1: vici/ is Vici 2.0's dist/ and assets/ from bc5a0e6, unchanged
  CHECK: diff -r vici/dist ../ViciDesign/dist && diff -r vici/assets ../ViciDesign/assets && git -C ../ViciDesign rev-parse HEAD
  EXPECT: bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235
  EVIDENCE: automatic-evidence=v1; definition-sha256=f373a16c6d3397ae3cca3a3798c9bc17f7c66766e2a89a024af2e17a08926a20; exit=0; EXPECT=matched; output-sha256=8e69b2d66ce2052acd82070f3a3915ef7e38e3e7eb1b44bf3913c7bd169168a5; output-bytes=41; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G2: Vici's page check passes on index.html (1.x names, guide, byline, writing, AI notice, exhibits, counts, unknowns, panels, no auto-advance, storage with the language file only, policy, live dialog), and every short-form line it reports is a German compound of plain words, a term first used in the guide's glossary table, or on the glossary's allow list; a planted short form is caught
  CHECK: node history/page-check.mjs
  EXPECT: PAGE CHECK OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f5efacd83b9f953276618baf15f04e897e6e90d6f7bb60dd5f39006076bf6bf4; exit=0; EXPECT=matched; output-sha256=24bcf81ec4172052e5368d98d9813d9aafbd5f39b9c3f1fd812fa34a151dcd60; output-bytes=3422; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G3: the prototype's own 18 suites, brought to 2.0, all pass with Vici's checks required
  CHECK: node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES PASSED (18 of 18)
  EVIDENCE: automatic-evidence=v1; definition-sha256=5bdb22efcc6a36db439960654928568e8f0df9d4a7481a51eaa7b11aef486d97; exit=0; EXPECT=matched; output-sha256=8a9ea4f035760715bc0895360f9891d8dfa07843f5e9b31deb46e749c53e05d4; output-bytes=68217; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G4: no test file, suite or case of 2.2.0 was deleted or skipped (Play's case replaced, with its reason)
  CHECK: node history/no-test-dropped.mjs
  EXPECT: NO TEST DROPPED
  EVIDENCE: automatic-evidence=v1; definition-sha256=b0cc095905e2e8d232424a9ed68dd5ecf61533802c9f68c7a239436760ad199a; exit=0; EXPECT=matched; output-sha256=ced62e84295016944c95cecb31e96f7b505641a035773dd773ee9a254520fd19; output-bytes=298; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G5: the case is unchanged: engine 1.0.0's, fact audit, evidence, agent, player, pre-runs and notes the 2.2.0 baseline
  CHECK: node tests/fingerprint.mjs
  EXPECT: CASE UNCHANGED
  EVIDENCE: automatic-evidence=v1; definition-sha256=d1e796daeb318971b00023b36f9bb34bbaa580187604d8176a8bc385c79e6c5d; exit=0; EXPECT=matched; output-sha256=0dee642d682653140e2ae278cbb1829b00f5baf3798d87a9de7d97b2e0c89f64; output-bytes=1421; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G6: nothing moves on by itself: every step, in simulation, after a decision and with the guide closed, holds 30 s without input and shows no countdown; a planted auto-advance is caught
  CHECK: node history/idle-gate.mjs
  EXPECT: IDLE GATE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5f48f33f71f958970257cff4aefb933b000627e56526d592bfedfee63e6942b4; exit=0; EXPECT=matched; output-sha256=89931425d3c1685e4b3b13f8098a34164524af9c70ce43535051b0895bb19b59; output-bytes=761; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G7: the first view at 1280 × 720 shows the band on one row, the claim with its mark, the key figures, the first exhibit and the decision bar; every option sits above the bar; no horizontal scroll at 320 px; every focusable control shows a focus ring; reduced motion stops transitions
  CHECK: node history/layout.mjs
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=9376fae3e880840ab62f233efff5d07f71f62a0542135614816357d40661a34c; exit=0; EXPECT=matched; output-sha256=27743af97c655d69999d2b41422fb54feb5065d72e5813cab8622758e8cee4da; output-bytes=251; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G8: the How it works guide passes Vici's browser test in both languages
  CHECK: node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e590da91bbedc73ad58df4dd1bab2b919544a620b83c969119a8d4c034115382; exit=0; EXPECT=matched; output-sha256=612f9c4605595c79881639bdf19aef5d1152846e155e22b31c45197c81ddd240; output-bytes=147; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G9: README, DESIGN.md, DEMO_SCRIPT.md and the guide agree, and name version 3.0.0
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=da61df6a3d67e16fa71295ffae1ac3b8863afa03071572dbbbe9f55afd91b9b1; exit=0; EXPECT=matched; output-sha256=64c5f546ee80a798dc9d61c850b3ea3f8602448adeb460d4a41e4df8142bf356; output-bytes=980; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G10: screenshots at 1920 × 1080, 1280 × 720 and 375 px, light and dark, exist for the changed page
  CHECK: node history/shots-check.mjs
  EXPECT: SHOTS OK 6
  EVIDENCE: automatic-evidence=v1; definition-sha256=c7b8004d92866733afb8a592962b363464f42cd55c90fbf113ad074bce04811f; exit=0; EXPECT=matched; output-sha256=943d9306f22b8ddab0a3f8e981cd0b1d1632068103cc437db1c41177914e9c71; output-bytes=57; shell=/bin/sh; cwd=/home/user/sovereigntyassessment; path=730aa4180961/16 entries

- [x] G11: the review skills from the project instructions have run and every finding is fixed or answered
  EVIDENCE: 2026-12-08: impeccable (audit and critique), unslop, design:accessibility-review (WCAG 2.2 AA, live DOM), ux-design:ux-heuristics with ux-design:refactoring-ui, genjutsu (paint's audit phase; design-audit is not installed) and ux-design:steve-jobs-design-review ran as read-only agents on 21 screenshots and the code; REVIEW.md "Reviews of 3.0.0" lists each finding as fixed or as staying, with the reason

- [x] G12: an independent partner review returns the verdict "ready" with nothing on its fix list
  EVIDENCE: 2026-12-08: round 1 not ready (a failed live run left the bar offering Next with no way back); fixed (the bar says the run stopped and offers Open the simulation; tests/live.mjs disabled-search and disabled-fetch prove it); round 2 "Verdict: ready", cut list none, fix list none

- [x] G13: CI is green on the pull request's head commit
  EVIDENCE: 2026-12-08 02:31 UTC: PR #8 head 66d7fb9, tests workflow "Case, engine, Vici's checks, lean, docs, and the presenter in Chromium" success on push and pull_request (the first head, 5590528, failed: the German guide's first chapter scrolled 21 px with CI's fonts; 66d7fb9 shortened it to leave 58 px)

- [ ] G14: merged by hand; GitHub Pages serves 3.0.0 and the live-site workflow passes on the merge commit
  EVIDENCE: pending
