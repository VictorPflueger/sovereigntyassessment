# Sovereignty Assessment (this prototype): research notes

Sovereignty Assessment, this prototype, researched on 20 November 2026: its repository's README, GitHub's page on Pages and its general privacy statement, Microsoft's announcement of the acquisition of GitHub, Anthropic's pages on data residency, server tools and regional compliance and its privacy policy, Google's terms for Chrome and its terms of service, and Vici's page. The README's statement that Victor Pflüger built the prototype in Germany was added at his request on 20 November 2026, after the review of version 0.3.0, and is cited as the maker's own public statement.

Every quote below was read on its page with the web fetch tool on the date given, and the pre-run data/runs/sovereignty-assessment.js cites it. tools/check-runs.mjs sets each quote's verified flag from this file: a quote counts only when it is listed here, verbatim, under its URL.

### [GitHub - VictorPflueger/sovereigntyassessment](https://github.com/VictorPflueger/sovereigntyassessment)
Read on 2026-11-20 (English).

> How digitally sovereign is a German public service?
> The prototype is static HTML, CSS and JavaScript modules: no build step, no backend, no dependency.
> Live mode talks only to the Claude API; web search and web fetch run on Anthropic's servers.
> GitHub Actions runs them on every push and pull request (Node.js 22, Ubuntu 24.04, Playwright 1.56.0).
> Design system: Vici.
> Use a current Chrome or Edge.


### [sovereigntyassessment/README.md at 67d20c3 · VictorPflueger/sovereigntyassessment](https://github.com/VictorPflueger/sovereigntyassessment/blob/67d20c38a6e57c565cf4c45180788d2bb059caf6/README.md)
Read on 2026-11-20 (English), through the GitHub API: the README at the commit that added the sentence, on the branch of version 1.0.0. Until that branch is merged, the repository's front page shows the README of main, without it (the review's finding R-04).

> Built by Victor Pflüger in Germany.

### [About GitHub Pages](https://docs.github.com/en/articles/about-github-pages)
Read on 2026-11-20 (English).

> GitHub Pages is a static site hosting service that takes HTML, CSS, and JavaScript files straight from a repository
> When a GitHub Pages site is visited, the visitor's IP address is logged and stored

### [GitHub General Privacy Statement - GitHub Docs](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
Read on 2026-11-20 (English).

> GitHub, Inc. 88 Colin P. Kelly Jr. St. San Francisco, CA 94107 United States
> GitHub stores and processes Personal Data in a variety of locations, including your local region, the United States

### [Microsoft to acquire GitHub for $7.5 billion](https://news.microsoft.com/2018/06/04/microsoft-to-acquire-github-for-7-5-billion/)
Read on 2026-11-20 (English).

> Microsoft Corp. on Monday announced it has reached an agreement to acquire GitHub
> REDMOND, Wash. — June 4, 2018 —

### [Privacy Policy \ Anthropic](https://www.anthropic.com/privacy)
Read on 2026-11-20 (English).

> Anthropic PBC with a registered address at 548 Market St, PMB 90375, San Francisco, CA 94104 (United States).

### [Data residency - Claude Platform Docs](https://platform.claude.com/docs/en/manage-claude/data-residency)
Read on 2026-11-20 (English).

> Currently, "us" is the only available workspace geo.
> Controls where data is stored at rest and where endpoint processing (such as image transcoding and code execution) occurs.
> Default. Inference may run in any available geography for optimal performance and availability.

### [Tool reference - Claude Platform Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)
Read on 2026-11-20 (English).

> Anthropic provides two kinds of tools: server tools that run on Anthropic

### [Vici Design System](https://victorpflueger.github.io/ViciDesign/index.html)
Read on 2026-11-20 (English).

> Vici is Victor Pflüger
> code under the MIT licence, logo and name reserved.

### [Google Terms of Service – Privacy & Terms – Google](https://policies.google.com/terms)
Read on 2026-11-20 (English).

> Google LLC organized under the laws of the State of Delaware, USA, and operating under the laws of the USA

### [Google Chrome and ChromeOS Additional Terms of Service](https://www.google.com/intl/en/chrome/terms/)
Read on 2026-11-20 (English).

> These Google Chrome and ChromeOS Additional Terms of Service apply to the executable code version of Chrome and ChromeOS.

### [Regional compliance | Claude by Anthropic](https://claude.com/regional-compliance)
Read on 2026-11-20 (English).

> For Europe, you can select country-specific deployment options through AWS Bedrock, GCP Vertex, and Microsoft Foundry

## Searches that left a field not determined (version 2.2.0)

Version 2.2.0 researched the fields that set a key figure or that an action changes, and labels as not determined only what stays so after a search. The searches below were made with the web search tool on 7 December 2026.

- Under which licence GitHub Pages runs (B-01): “GitHub Pages GitHub Actions source code licence open source proprietary platform”. GitHub's documentation and terms describe the service, but none states a licence for the service's own software; it stays not determined and counts as not open source.
- Under which licence the GitHub repository and GitHub Actions run (B-02): the same search, with the same result.
- Under which licence the Claude API runs (B-03): “Anthropic Claude API web search tool source code licence open source”. Anthropic's documentation describes the API and its tools, but none states a licence for the service's software; it stays not determined and counts as not open source.
- Under which licence web search and web fetch run (B-04): the same search, with the same result.
- Who runs the prototype's code (B-05): no search can name it. The code runs in the browser of whoever opens the page, so its operator is not determined by design and the level provisional.
- Who runs the visitor's browser (B-07): no search can name it, for the same reason; the operator stays not determined.
