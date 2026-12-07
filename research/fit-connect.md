# FIT-Connect: research notes

FIT-Connect, researched on 19 November 2026: the FITKO's own documentation (introduction, FAQ, one-pager), the Java SDK's entry on Maven Central, a trade report on Dataport's data centres, a company directory entry for Global Access, and Sonatype's own pages; on 20 November 2026 a newer page of the City of Hamburg on Dataport's data centre, after the review found the trade report dated (finding R-17). Version 2.2.0 added, on 7 December 2026, the FITKO's status report, the DVDV's procedure description and a tender notice on TED for the administration directory (DVDV), the documentation's page on certificates and the Telekom trust center's home page for the Verwaltungs-PKI, and Sonatype's page on the Central Repository for Maven Central's hosting.

Every quote below was read on its page with the web fetch tool on the date given, and the pre-run data/runs/fit-connect.js cites it, except the quotes that follow a paragraph beginning "Not cited", which says why. tools/check-runs.mjs sets each quote's verified flag from this file: a quote counts only when it is listed here, verbatim, under its URL.

### [Einführung in FIT-Connect | FIT-Connect](https://docs.fitko.de/fit-connect/docs/intro/)
Read on 2026-11-19 (German).

> FIT-Connect wird im Auftrag des IT-Planungsrats von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.
> FIT-Connect ist eine Basisinfrastruktur-Komponente der Verwaltungsdigitalisierung in Deutschland.

### [FAQ | FIT-Connect](https://docs.fitko.de/fit-connect/docs/faq/)
Read on 2026-11-19 (German).

> Der Zustelldienst wird vom Landesbetrieb IT.Niedersachsen im Rechenzentrum von Dataport betrieben.
> Der Authentifizierungsserver mit dem Self-Service-Portal und dem OAuth-Server befindet sich im Rechenzentrum von Global Access.
> Die technische Infrastruktur wird betrieben durch die FITKO.

### [Ziel: PUE-Wert von 1,4: Dataport konsolidiert 5 Rechenzentren | CIO DE](https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html)
Read on 2026-11-19 (German).

> Die 2004 gegründete Anstalt des öffentlichen Rechts ist IT-Dienstleister der öffentlichen Verwaltung
> Die Standorte liegen in Hamburg und im schleswig-holsteinischen Norderstedt direkt an der Hamburger Stadtgrenze.

### [Dataport – Hamburgs zentraler IT-Dienstleister](https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538)
Read on 2026-11-20 (German). A page of the City of Hamburg; it gives no date and mentions 2021, so it is newer than the trade report above.

> Basis dafür ist ein leistungsfähiges, flexibles und sicheres Rechenzentrum – das Twin Data Center.
> Der Hamburger Rechenzentrumsstandort hat dafür den Blauen Engel erhalten.

### [Global Access Internet Services GmbH (connect professional, Anbieterkompass)](https://www.connect-professional.de/anbieterkompass/global-access-internet-services-gmbh.8908004/index.html)
Read on 2026-11-19 (German).

> Potsdamer Str. 3, 80802 München - Deutschland

### [Maven Central: dev.fitko.fitconnect:sdk-client](https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client)
Read on 2026-11-19 (English).

> EUPL-1.2
> https://git.fitko.de/fit-connect/java-sdk

### [FIT-Connect Onepager (FITKO)](https://docs.fitko.de/fit-connect/assets/files/FITConnect_Onepager-1a613eda6435943cc90f0b214bc7321f.pdf)
Read on 2026-11-19 (German).

Not cited since the re-check of the review's fixes: it says who develops FIT-Connect, not who makes the registry that distributes its SDK.

> Es wird von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.


### [About Sonatype | Our Company & Mission | Sonatype](https://sonatype.com/about)
Read on 2026-11-19 (English).

> As the maintainers of Maven Central and creators of Nexus Repository

### [Sonatype Relocates Headquarters to Maryland](https://www.sonatype.com/blog/2010/09/sonatype-headquarters-moves-to-maryland?hs_amp=true)
Read on 2026-11-19 (English).

> With Jackson coming on board, Sonatype moves its headquarters from Silicon Valley to Maryland.

### [Sachstandsbericht FIT-Connect, Langfassung V1.1 (FITKO, Stand 20.10.2021)](https://www.fitko.de/fileadmin/fitko/projektmanagement/fit-connect/20211021_Sachstandsbericht-FIT-Connect_Langfassung_V1.1.pdf)
Read on 2026-12-07 (German), for version 2.2.0. The FITKO's status report of October 2021, a PDF: its part on the routing service names the DVDV, its part on security the Verwaltungs-PKI.

> Der Routingdienst stellt die Routing API bereit und greift hierfür auf die Datenbestände des DVDV und des Portalverbund Online Gateways zu.
> Zur Absicherung der verschlüsselten Übertragung werden in FIT-Connect Zertifikate aus der Verwaltungs-PKI (V-PKI) eingesetzt.

### [DVDV-Verfahrensbeschreibung, Version 2.02 (Stand 26.03.2024)](https://docs.fitko.de/dvdv/assets/files/DVDVVerfahrensbeschreibung_V2.2-55aae9135f2bb386657cfd74a07e7e6f.pdf)
Read on 2026-12-07 (German), for version 2.2.0. The DVDV's procedure description, a PDF; its section 2.2 names the operator of the central component and its section 4 the contractors for the software.

> Auftragnehmer im DVDV-Kontext sind derzeit die Governikus GmbH & Co. KG in Bremen sowie die Dataport AöR
> Die Auftragnehmer sind für die Pflege und Weiterentwicklung der Software der DVDV-Komponenten zuständig.
> Die wichtigste Komponente des DVDV ist der zentrale DVDV-Bundesmaster, der vom ITZBund betrieben wird.

### [Pflege und Weiterentwicklung des Deutschen Verwaltungsdiensteverzeichnisses (TED, Bekanntmachung 426387-2025)](https://ted.europa.eu/de/notice/426387-2025/pdf)
Read on 2026-12-07 (German), for version 2.2.0. A contract notice of the FITKO in the EU's Tenders Electronic Daily of 2 July 2025, on the upkeep and further development of the DVDV; a PDF.

> IT-Sicherheitskonzept des ITZBund als Betreiber von DVDV

### [Zertifikate beantragen | FIT-Connect](https://docs.fitko.de/fit-connect/docs/organisation-tasks/certificates/)
Read on 2026-12-07 (German), for version 2.2.0.

> Sie erhalten Zertifikate für die Verwaltung vom Trust Center der Telekom Security, einer Tochtergesellschaft der Deutschen Telekom.
> Die Verwaltungs-PKI stellt Zertifikate für Behörden aus.
> Sie sollten für Ihre Behörde ein Zertifikat der Verwaltungs-PKI beantragen.

### [HOME » Telekom Trust Center](https://telesec.de/en)
Read on 2026-12-07 (English), for version 2.2.0: the trust center's home page.

> Deutsche Telekom operates the first Trust Center in Germany (since 1994, now operated by Deutsche Telekom Security GmbH).

### [About - Documentation](https://central.sonatype.org/pages/about/)
Read on 2026-12-07 (English), for version 2.2.0: Sonatype's documentation of the Central Repository, which is Maven Central; the quote describes the repository.

> a geographically distributed collection of dedicated servers running in North America and Europe

### [Keycloak | Munich Open Source](https://opensource.muenchen.de/software/keycloak.html)
Read on 2026-11-27 (English), for the starting points of version 2.1.0. The City of Munich's open-source page; it does not say who develops Keycloak.

Not cited since version 2.2.0: its starting point stood under a block whose level is provisional, which now shows its open question instead (brief SA-15).

> Keycloak is an open source software product that enables single sign-on with identity and access management

### [The sovereign alternative to Microsoft Entra: Nubus from Univention for access and identity management](https://nextcloud.com/blog/the-sovereign-alternative-to-microsoft-entra-nubus-from-univention-for-access-and-identity-management/)
Read on 2026-11-27 (English), for the starting points of version 2.1.0. A post on Nextcloud's blog of 2 December 2025; it does not say where Univention is based.

Not cited since version 2.2.0: its starting point stood under a block whose level is provisional, which now shows its open question instead (brief SA-15).

> Nubus offers a sovereign, European alternative to Microsoft Entra ID that is open, flexible, and independent.

### [GitHub - dzikoysk/reposilite: Lightweight and easy-to-use repository management software](https://github.com/dzikoysk/reposilite)
Read on 2026-11-27 (English), for the starting points of version 2.1.0. The project's README; the page title continues after the part given here. The page names the Apache-2.0 licence.

> This is a simple, extensible and scalable self-hosted solution that replaces managers like Nexus, Archiva or Artifactory

## Searches that left a field not determined (version 2.2.0)

Version 2.2.0 researched the fields that set a key figure or that an action changes, and labels as not determined only what stays so after a search. The searches below were made with the web search tool on 7 December 2026.

- Maven Central's licence (B-09): “Maven Central repository runs on which software open source licence Sonatype Central Portal source code”. The results describe how to publish to Maven Central and Sonatype's products, but none says under which licence the repository itself runs; it stays not determined and counts as not open source.
- Who makes the software of the Verwaltungs-PKI's certification authority (B-07): “Verwaltungs-PKI Software Hersteller Trust Center Telekom Security Zertifizierungsstelle Verwaltung BSI V-PKI Betrieb”. The results (Telekom Security's terms and practice statements for the V-PKI's CAs, a BVA guide, the BSI's pages) name Telekom Security as the operator and the BSI's root, but no maker of the software; the maker stays not determined and the level provisional.
- Who makes the software of the authentication server and self-service portal (B-05): “FIT-Connect Authentifizierungsserver Self-Service-Portal Software Hersteller Keycloak”. The results describe identity software in general (Keycloak case studies and comparisons) but none says which software FIT-Connect's authentication server runs or who makes it; the maker stays not determined and the level provisional.
