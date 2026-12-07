# Online ID (eID): research notes

Online-Ausweis (the online ID), researched on 19 November 2026: the AusweisApp's own pages, the Personalausweisportal's pages on eID servers and services, the Bundesverwaltungsamt's page on authorisation certificates, D-Trust's product sheet, the BSI's fact sheet on the identity card (published by Stadt Düren), a parliamentary paper, a netzpolitik.org article, the App Store listing and Apple's legal pages, and the bundled reference facts on app distribution (verified at build time). Version 2.2.0 added, on 7 December 2026, § 10 of the PAuswG and the BVA's page on its certificate and revocation services for the revocation lists, and Apple's terms for the App Store's licence.

Every quote below was read on its page with the web fetch tool on the date given, and the pre-run data/runs/online-ausweis.js cites it, except the quotes that follow a paragraph beginning "Not cited", which says why. tools/check-runs.mjs sets each quote's verified flag from this file: a quote counts only when it is listed here, verbatim, under its URL.

### [AusweisApp: About us](https://www.ausweisapp.bund.de/en/about-us)
Read on 2026-11-20 (English); first read on 2026-11-19, when the quote was cut at 125 characters by the fetch tool, and read again in full for the review of version 1.0.0.

> Since 2014, Bremen-based Governikus GmbH & Co. KG is developing the application on behalf of the German Federal Office for Information Security (BSI).

### [eID Server](https://personalausweisportal.de/Webs/PA/EN/business/technology/eID-server/eid-server-node.html)
Read on 2026-11-19 (English).

> The eID server consists of hardware and software components run by the service provider
> is to use an eID server certified by the Federal Office for Information Security (BSI)

### [BT-Drucksache 20/13075: Evolutionslösung für den elektronischen Personalausweis – eID](https://dserver.bundestag.de/btd/20/130/2013075.pdf)
Read on 2026-11-19 (German).

> Dieses Projekt wurde jedoch Ende 2023 von der Bundesregierung vorerst gestoppt

### [AusweisApp: Open Source Software](https://www.ausweisapp.bund.de/en/open-source)
Read on 2026-11-19 (English).

> Under the EUPL licence, users can get the original source code, duplicate it, develop it further
> The source code of AusweisApp is therefore available on the online platform GitHub.

### [Online-Ausweis: Der ePerso ist tot, lange lebe der ePerso (netzpolitik.org)](https://netzpolitik.org/2026/online-ausweis-der-eperso-ist-tot-lange-lebe-der-eperso/)
Read on 2026-11-19 (German).

> dass keine der Server-Implementierungen unter einer Open-Source-Lizenz verfügbar ist.
> Jedoch verlangt das Bundesverwaltungsamt für die Berechtigungszertifikate hohe Gebühren.

### [D-Trust-BerCA für Diensteanbieter und eID-Service-Provider (Produktblatt)](https://www.d-trust.net/files/dokumente/pdf/produktblatt_berechtigungszertifikate.pdf)
Read on 2026-11-19 (German).

> Sie besteht aus einer Public-Key-Infrastruktur (PKI) für Berechtigungszertifikate und einem Sperrmanagement.
> D-Trust GmbH | Kommandantenstraße 15 | 10969 Berlin

### [BVA - Vergabestelle für Berechtigungszertifikate](https://www.bva.bund.de/DE/Services/Behoerden/Produkt/PA-VfB/pa-vfb_node.html)
Read on 2026-11-19 (German).

Not cited since the review (R-01): it does not state what it was cited for; the authorisation certificates rest on the article that names the Bundesverwaltungsamt.

> Unternehmen und Behörden erhalten nur dann Zugang zu den elektronischen Ausweisdaten von Bürgerinnen und Bürgern


### [Der neue Personalausweis – die Fakten auf einen Blick (BSI, via Stadt Düren)](https://onlinedienste.dueren.de/suche/-/vr-bis-detail/dokument/12224/download)
Read on 2026-11-19 (German).

> von der Bundesdruckerei in Berlin hergestellt

### [Copyright and trademarks - Apple Support](https://support.apple.com/guide/apple-invites/copyright-and-trademarks-dev2727afbbc/ios)
Read on 2026-11-19 (English).

> App Store, iCloud, and iCloud+ are service marks of Apple Inc., registered in the U.S. and other countries and regions.

### [AusweisApp Bund App - App Store](https://apps.apple.com/us/app/id948660805)
Read on 2026-11-19 (English).

Not cited since the review (R-01): it does not say who runs the store.

> on the App Store


### [Legal - Privacy Policy Affiliated Company - Apple](https://www.apple.com/legal/privacy/en/affiliated-company/)
Read on 2026-11-20 (English); first read on 2026-11-19 for the two addresses, and read again for the review of version 1.0.0 for what the page says the Irish entity does. Under "Apple Media Services and iCloud", the address of Apple Distribution International follows the first sentence below and ends ", for all other users, excluding iCloud users in China mainland."

> Depending on your location, the Apple entity providing the services is:
> Apple Distribution International Ltd., located at Hollyhill Industrial Estate, Hollyhill, Cork, Republic of Ireland
> Apple Inc., located at One Apple Park Way, Cupertino, California, United States
> Apple Media Services include, where available, the App Store

### [§ 10 PAuswG - Einzelnorm](https://www.gesetze-im-internet.de/pauswg/__10.html)
Read on 2026-12-07 (German), for version 2.2.0. The quote is the start of a longer sentence.

> Die Diensteanbieter rufen die für sie errechnete Sperrliste regelmäßig ab

### [BVA - Vergabestelle für Berechtigungszertifikate](https://www.bva.bund.de/DE/Das-BVA/Aufgaben/P/Personalausweis/PA_VfB/PA_Vergabestelle_node.html)
Read on 2026-12-07 (German), for version 2.2.0. The BVA's own page on the office that grants authorisation certificates; the quote is the label of its contact block, which names the two units of the Bundesverwaltungsamt it belongs to.

> Vergabestelle für Berechtigungszertifikate; Globaler Sperrdienst

### [Legal - Apple Media Services - Apple](https://www.apple.com/legal/internet-services/itunes/ie/terms.html)
Read on 2026-12-07 (English), for version 2.2.0: Apple's terms for its media services in Ireland, which include the App Store. They state the store's licence, which the action changes.

> You may access our Services only using Apple’s software, and may not modify or use modified versions of such software.

### [Deutschland-Stack – Wohin geht die Reise?](https://www.it-planungsrat.de/fileadmin/it-planungsrat/der-it-planungsrat/fachkongress/fachkongress_2026/pr%C3%A4sentationen/Tag2_Deutschland-Stack_Hartenstein.pdf)
Read on 2026-11-27 (German), for the starting points of version 2.1.0. Slides of the BMDS at the IT-Planungsrat's congress of 2026; the catalogue lists them for the ZBDS.

Not cited since version 2.2.0: its starting point stood under a block whose level is provisional, which now shows its open question instead (brief SA-15).

> Digitale Authentifizierung der Antragsteller:innen via EUDI-Wallet bzw. BundID

### [Open eCard: Platform independent and highly extensible Open eCard App released](https://www.openecard.org/en/news/details/platform-independent-and-highly-extensible-open-ecard-app-released/)
Read on 2026-11-27 (English), for the starting points of version 2.1.0. A news item of the Open eCard project of 6 November 2014; its contact address is ecsec GmbH in Michelau, Germany.

Not cited since version 2.2.0: its starting point stood under a block whose level is provisional, which now shows its open question instead (brief SA-15).

> A first result of the project is the Open eCard App, which provides an Open Source alternative to proprietary eID clients.

### [Move over, Apple: Meet the alternative app stores available in the EU and elsewhere](https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/)
Read on 2026-11-27 (English), for the starting points of version 2.1.0. TechCrunch, 22 February 2026. It lists seven alternative app stores for iPhones in the EU. Starting points take those open to apps of any kind from other developers: AltStore PAL, Onside and Skich. Left out by that rule: Setapp Mobile (closed on 16 February 2026), the Epic Games Store (games only), Aptoide's iPhone store (a game store) and the Mobivention marketplace (companies' internal apps).

> AltStore PAL is an officially approved alternative app marketplace in the EU.
> Onside is an alternative iOS app store available in both the EU and, now, Japan, as of February 17, 2026
> Last March, Skich announced the launch of an alternative app store for EU users

## Searches that left a field not determined (version 2.2.0)

Version 2.2.0 researched the fields that set a key figure or that an action changes, and labels as not determined only what stays so after a search. The searches below were made with the web search tool on 7 December 2026.

- Where the App Store and Google Play are hosted (B-07): “Apple App Store Google Play servers hosted data centres EU hosting location app distribution infrastructure”. The results describe how apps are distributed and reviewed, but none says in which data centres or countries the stores run, so the hosting stays not determined and counts as outside the EU.
- Who runs the AusweisApp (B-05): “AusweisApp Betreiber wer betreibt die App Governikus BSI Betrieb”. The results (the AusweisApp's own pages, its press kit, its BSI certificate and its entries in Apple's store) say that Governikus develops the app on behalf of the BSI and that people install it on their own devices, but none names who runs it; the operator stays not determined and the level provisional.
- Who runs the identity card's online function (B-06): “Personalausweis Online-Ausweisfunktion Betreiber eID-Infrastruktur wer betreibt”. The results (the BSI's page on the eID infrastructure, the BVA's page on the office that issues authorisation certificates, trade articles) describe the infrastructure and who decides on access to the card's data, but none names an operator of the card's function; the operator stays not determined and the level provisional.
- Who makes and who runs the eID servers of the services (B-02): “eID-Server Hersteller Betreiber eID-Service Diensteanbieter Anbieter”. The results (the identity card portal's pages on the eID server and on eID services, the BSI's test infrastructure page, a netzpolitik.org report) say that each service provider runs its own eID server or uses an eID service of one of several companies, so no single maker or operator stands for the servers of the services; both stay not determined and the block has no level.
