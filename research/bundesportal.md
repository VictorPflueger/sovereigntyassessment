# Federal Portal (Bundesportal): research notes

Federal Portal (Bundesportal), researched on 19 November 2026: § 9a of the E-Government Act, the BMDS paper on the Deutschland-Stack, a news item of the German Bundestag on a parliamentary answer (December 2020), the BundID's imprint, slides of the BMDS from the IT-Planungsrat's congress, and the bundled reference facts on the Federation's IT (verified at build time). The portal's own pages need JavaScript and could not be read with the fetch tool.

Every quote below was read on its page with the web fetch tool on the date given, and the pre-run data/runs/bundesportal.js cites it. tools/check-runs.mjs sets each quote's verified flag from this file: a quote counts only when it is listed here, verbatim, under its URL.

### [§ 9a EGovG - Einzelnorm](https://www.gesetze-im-internet.de/egovg/__9a.html)
Read on 2026-11-19 (German).

> Das Verwaltungsportal des Bundes nach § 1a Absatz 1 des Onlinezugangsgesetzes wird durch die dafür zuständige
> öffentliche Stelle zur fachunabhängigen und fachübergreifenden Unterstützung der elektronischen Verwaltungstätigkeit
> Ermöglichung des elektronischen Identitätsnachweises über ein Nutzerkonto nach § 2 Absatz 5 des Onlinezugangsgesetzes

### [Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)](https://www.bundestag.de/presse/hib/814130-814130)
Read on 2026-11-19 (German).

> das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird

### [Deutschland-Stack, Sachstand](https://bmds.bund.de/fileadmin/BMDS/Dokumente/260129_Deutschland-Stack_Standard_barrierefrei.pdf)
Read on 2026-11-19 (German).

> Identifikation geeigneter Verwaltungsdienste im Bundesportal (künftig „DeutschlandPortal“)

Not cited since version 2.2.0: the action it supported only set a field no source names, so code now lists that as an open question with what its answer could change.

> Lösungen werden primär am europäischen Markt eingekauft oder als Open Source entwickelt.

### [BundID](https://id.bund.de/en/)
Read on 2026-11-20 (German); first read on 2026-11-19, when the two names were quoted without the labels before them in the imprint, and read again for the review of version 1.0.0. Each label is a heading and its name the line after it.

> Realisierung: Anstalt für Kommunale Datenverarbeitung in Bayern (AKDB)
> Laufender Betrieb: Informationstechnikzentrum Bund (ITZBund)

### [Deutschland-Stack: Wohin geht die Reise? (BMDS, Fachkongress des IT-Planungsrats)](https://www.it-planungsrat.de/fileadmin/it-planungsrat/der-it-planungsrat/fachkongress/fachkongress_2026/pr%C3%A4sentationen/Tag2_Deutschland-Stack_Hartenstein.pdf)
Read on 2026-11-19 (German).

> Digitale Authentifizierung der Antragsteller:innen via EUDI-Wallet bzw. BundID

## Searches that left a field not determined (version 2.2.0)

Version 2.2.0 researched the fields that set a key figure or that an action changes, and labels as not determined only what stays so after a search. The searches below were made with the web search tool on 7 December 2026.

- Who makes the software platform of the portal (B-02): “Bundesportal verwaltung.bund.de Software Plattform Hersteller Betrieb”. The results (the portal's own page about itself, a BMDS architecture paper, the GSB 11 product sheet, tender notices on TED) describe the portal and the federal content management system, but none says which software the portal runs on or who makes it; the maker stays not determined and the level provisional.
