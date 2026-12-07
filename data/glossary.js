// Short forms and unfamiliar names on the screens, each with its long form or a few plain words (2.2.0, SA-17).
// Every long form and every line was checked against the source named, on the date given. js/glossary.js writes a
// short form out at its first use on each step, and a name a stranger won't know gets its few words there too; the
// guide shows this list as a table; tests/shortforms.mjs checks every rendered step against it.
//
// kind "short": a short form; `long`, and `brief` where it has one, are written out beside its first use on each
// step. kind "name": a company, product or service; `explain` follows its first use where `inline` is true. `explain`
// is also the guide's line. `forms` are the spellings on screen.
// `allow` passes without an entry (the brief's own list and names everyone knows); `verbatim` stands only inside a
// page title or a quote, which the screens show as the source writes them and never expand.
(function () {
  const src = (url, title, read_on) => ({ url, title, read_on });
  const S = (term, long, explain, source, extra = {}) => ({ term, kind: "short", forms: [term], long, explain, source, ...extra });
  const N = (term, explain, source, extra = {}) => ({ term, kind: "name", forms: [term], explain, source, inline: true, ...extra });
  const T = (en, de) => ({ en, de });
  const MDN_API = src("https://developer.mozilla.org/en-US/docs/Glossary/API", "MDN Web Docs Glossary: API", "2026-12-07");
  window.SA_GLOSSARY = {
    entries: [
      S("AKDB", T("Anstalt für Kommunale Datenverarbeitung in Bayern", "Anstalt für Kommunale Datenverarbeitung in Bayern"),
        T("the Bavarian public body that builds the BundID", "die bayerische Anstalt, die die BundID realisiert"),
        src("https://id.bund.de/en/", "BundID", "2026-11-20")),
      S("API", T("application programming interface", "Application Programming Interface"),
        T("the way one program uses another", "die Schnittstelle, über die ein Programm ein anderes nutzt"), MDN_API, { brief: T("", "Programmierschnittstelle") }),
      S("BMDS", T("Bundesministerium für Digitales und Staatsmodernisierung", "Bundesministerium für Digitales und Staatsmodernisierung"),
        T("the Federal Ministry for Digital Affairs and State Modernisation", "das Digitalministerium des Bundes"),
        src("https://id.bund.de/en/", "BundID", "2026-11-20")),
      S("BSI", T("Federal Office for Information Security", "Bundesamt für Sicherheit in der Informationstechnik"),
        T("Germany's federal cyber security authority", "die Cyber-Sicherheitsbehörde des Bundes"),
        src("https://www.bsi.bund.de/DE/Home/home_node.html", "BSI - Bundesamt für Sicherheit in der Informationstechnik", "2026-12-07")),
      S("BVA", T("Bundesverwaltungsamt", "Bundesverwaltungsamt"),
        T("the Federal Office of Administration", "die zentrale Dienstleistungsbehörde des Bundes"),
        src("https://www.bva.bund.de/DE/Home/home_node.html", "BVA - Bundesverwaltungsamt", "2026-12-07")),
      S("CNCF", T("Cloud Native Computing Foundation", "Cloud Native Computing Foundation"),
        T("the foundation that hosts Kubernetes", "die Stiftung, bei der Kubernetes angesiedelt ist"),
        src("https://github.com/kubernetes/kubernetes", "kubernetes/kubernetes: Production-Grade Container Scheduling and Management", "2026-11-20")),
      S("DVC", T("Deutsche Verwaltungscloud", "Deutsche Verwaltungscloud"),
        T("the administration's shared cloud", "die gemeinsame Cloud der öffentlichen Verwaltung"),
        src("https://www.deutsche-verwaltungscloud.de", "Deutsche Verwaltungscloud", "2026-11-20")),
      S("DVDV", T("Deutsches Verwaltungsdiensteverzeichnis", "Deutsches Verwaltungsdiensteverzeichnis"),
        T("the directory through which administrations find each other and exchange data", "das Verzeichnis, über das Behörden einander finden und Daten austauschen"),
        src("https://docs.fitko.de/dvdv/", "DVDV (FITKO documentation)", "2026-12-07")),
      S("EGovG", T("E-Government-Gesetz", "E-Government-Gesetz"), T("the federal e-government act", "das E-Government-Gesetz des Bundes"),
        src("https://www.gesetze-im-internet.de/egovg/__9a.html", "§ 9a EGovG - Einzelnorm", "2026-11-19")),
      S("eID", T("electronic identity", "elektronische Identität"),
        T("the identity card's function for proving who you are online", "die Funktion des Ausweises, sich online auszuweisen"),
        src("https://www.bsi.bund.de/EN/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Digitale-Verwaltung/Online-Ausweisfunktion/online-ausweisfunktion.html", "BSI: Online ID function", "2026-12-07")),
      S("ELSTER", T("Elektronische Steuererklärung (electronic tax declaration)", "Elektronische Steuererklärung"),
        T("the tax administration's online portal", "das Online-Portal der Steuerverwaltung"),
        src("https://www.elster.de/eportal/infoseite/nutzen_und_vorteile?locale=en_US", "ELSTER: Benefits and advantages", "2026-12-07")),
      S("ePayBL", T("ePayment Bund-Länder", "ePayment Bund-Länder"),
        T("the payment software the Federation and the Länder develop together", "die Bezahlsoftware, die Bund und Länder gemeinsam entwickeln"),
        src("https://ozg.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/MF/OZG/Bilder/Veranstaltungen/OZG-Sprechstunden/38_OZG-Sprechstunde_Basisdienste_ePayLSA_130923.pdf", "38. OZG-Sprechstunde: Beantragungsprozess eines ePayBL-Mandanten, Basisdienst ePayLSA (Sachsen-Anhalt)", "2026-12-07"), { forms: ["ePayBL"] }),
      S("EUDI", T("EU Digital Identity", "EU Digital Identity"), T("the EU's wallet for proving identity and storing documents", "die EU-Brieftasche für den Identitätsnachweis und Dokumente"),
        src("https://ec.europa.eu/digital-building-blocks/sites/display/EUDIGITALIDENTITYWALLET/EU+Digital+Identity+Wallet+Home", "EU Digital Identity Wallet Home", "2026-12-07")),
      S("FITKO", T("Föderale IT-Kooperation", "Föderale IT-Kooperation"), T("the joint IT body of the Federation and the Länder", "die gemeinsame IT-Einrichtung von Bund und Ländern"),
        src("https://www.deutsche-verwaltungscloud.de", "Deutsche Verwaltungscloud", "2026-11-20")),
      S("FAQ", T("frequently asked questions", "Frequently Asked Questions"), T("a page of common questions and answers", "eine Seite mit häufig gestellten Fragen"),
        src("https://opencode.de/en/frequently-asked-questions", "Frequently asked questions | openCode.de", "2026-11-20"), { brief: T("", "häufig gestellte Fragen") }),
      S("GSB", T("Government Site Builder", "Government Site Builder"), T("the federal content management system", "das Content-Management-System des Bundes"),
        src("https://produkt.gsb.bund.de/fileadmin/PDF/20250820_GSB_11_Produktblatt_final.pdf", "GSB 11 Produktblatt", "2026-11-27")),
      S("ITZBund", T("Informationstechnikzentrum Bund", "Informationstechnikzentrum Bund"), T("the federal government's IT service centre", "der IT-Dienstleister der Bundesverwaltung"),
        src("https://www.bundestag.de/presse/hib/814130-814130", "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)", "2026-11-19")),
      S("KDN", T("Dachverband kommunaler IT-Dienstleister", "Dachverband kommunaler IT-Dienstleister"), T("the umbrella body of municipal IT service providers", "der Verband kommunaler IT-Dienstleister"),
        src("https://www.kdn.de/", "KDN – Dachverband kommunaler IT-Dienstleister (home page)", "2026-12-06")),
      S("KIPITZ", T("KI-Plattform des ITZBund", "KI-Plattform des ITZBund"), T("the federal administration's AI platform", "die KI-Plattform der Bundesverwaltung"),
        src("https://oeffentlicher-dienst-news.de/so-nutzt-der-oeffentliche-dienst-kuenstliche-intelligenz-bund-laender/", "So nutzt der öffentliche Dienst Künstliche Intelligenz: Exklusive Umfrage bei Bund und Ländern", "2026-11-20")),
      S("NOOTS", T("National Once-Only Technical System", "Nationales Once-Only-Technical-System"), T("the system through which authorities exchange evidence so citizens hand it in only once", "das System, über das Behörden Nachweise austauschen, damit man sie nur einmal einreicht"),
        src("https://www.gesetze-im-internet.de/nootsstvtr/NOOTSStVtr.pdf", "Vertrag über die Errichtung, den Betrieb und die Weiterentwicklung des Nationalen Once-Only-Technical-Systems (NOOTS) – NOOTS-Staatsvertrag", "2026-11-20")),
      S("NRW", T("North Rhine-Westphalia", "Nordrhein-Westfalen"), T("a German state", "ein Bundesland"),
        src("https://meineverwaltung.nrw/en/content/622acfaf-7cad-400f-8703-ae23effba10f", "NRW Serviceportal - Impressum", "2026-11-27"), { forms: ["NRW"] }),
      S("OZG", T("Onlinezugangsgesetz", "Onlinezugangsgesetz"), T("the act that obliges administrations to offer their services online", "das Gesetz, das Verwaltungsleistungen online verlangt"),
        src("https://www.gesetze-im-internet.de/egovg/__9a.html", "§ 9a EGovG - Einzelnorm", "2026-11-19")),
      S("PKI", T("public key infrastructure", "Public-Key-Infrastruktur"), T("the system that issues and checks digital certificates", "das System, das digitale Zertifikate ausstellt und prüft"),
        src("https://www.d-trust.net/files/dokumente/pdf/produktblatt_berechtigungszertifikate.pdf", "D-Trust-BerCA für Diensteanbieter und eID-Service-Provider (Produktblatt)", "2026-11-19")),
      S("SDK", T("software development kit", "Software Development Kit"), T("ready-made building blocks with which developers connect their software to a service", "fertige Programmbausteine, mit denen Entwickler ihre Software an einen Dienst anbinden"),
        src("https://developer.mozilla.org/en-US/docs/Glossary/SDK", "MDN Web Docs Glossary: SDK", "2026-12-04"), { forms: ["SDK", "SDKs"], brief: T("ready-made building blocks for developers", "fertige Programmbausteine für Entwickler") }),
      // The guide names the framework's two lowest levels, after which exclusive non-EU control is named. The tool
      // served its stored copy of the PDF, of 19 October 2026; version 1.2.1 is dated October 2025.
      S("SEAL", T("Sovereignty Effectiveness Assurance Level", "Sovereignty Effectiveness Assurance Level"), T("a level of the European Commission's sovereignty scale, from SEAL-0 to SEAL-4", "eine Stufe der Souveränitätsskala der Europäischen Kommission, von SEAL-0 bis SEAL-4"),
        src("https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf", "European Commission, Cloud Sovereignty Framework, version 1.2.1", "2026-12-07"), { forms: ["SEAL", "SEAL-0", "SEAL-1"] }),
      S("SID", T("Staatsbetrieb Sächsische Informatik Dienste", "Staatsbetrieb Sächsische Informatik Dienste"), T("Saxony's state IT service provider", "der IT-Dienstleister des Freistaats Sachsen"),
        src("https://www.sid.sachsen.de/", "Staatsbetrieb Sächsische Informatik Dienste (home page)", "2026-12-05")),
      S("SPRIND", T("Bundesagentur für Sprunginnovationen", "Bundesagentur für Sprunginnovationen"), T("a federal agency", "eine Agentur des Bundes"),
        src("https://www.sprind.org/", "SPRIND – Bundesagentur für Sprunginnovationen", "2026-12-07")),
      S("ZaPuK", T("Zielarchitektur für Postfach- und Kommunikationslösungen", "Zielarchitektur für Postfach- und Kommunikationslösungen"), T("the planned target architecture for administrations' mailboxes", "die geplante Zielarchitektur für Postfächer der Verwaltung"),
        src("https://www.it-planungsrat.de/fileadmin/beschluesse/2025/Beschluss_2025_28_ZaPuK_%C3%9Cberblick.pdf", "Föderale Zielarchitektur für Postfach- und Kommunikationslösungen: Überblick und Handlungsempfehlung, Version 1.0", "2026-11-20"), { forms: ["ZaPuK", "ZaPuk"] }),
      S("ZBDS", T("Zentrale Bezahlkomponente des Deutschland-Stacks", "Zentrale Bezahlkomponente des Deutschland-Stacks"), T("a planned central payment component", "eine geplante zentrale Bezahlkomponente"),
        src("https://dserver.bundestag.de/btd/21/090/2109020.pdf", "Drucksache 21/9020: Der Deutschland-Stack – Entwicklungsstand, Verbindlichkeit und digitale Souveränität der Verwaltungsarchitektur des Bundes", "2026-11-20")),
      S("ZenDiS", T("Zentrum für Digitale Souveränität der Öffentlichen Verwaltung", "Zentrum für Digitale Souveränität der Öffentlichen Verwaltung"), T("the federal company that runs openCode", "die Gesellschaft des Bundes, die openCode betreibt"),
        src("https://opencode.de/en/about-opencode", "About openCode | openCode.de", "2026-11-20")),
      S("IT.NRW", T("Information und Technik Nordrhein-Westfalen", "Information und Technik Nordrhein-Westfalen"), T("North Rhine-Westphalia's state IT office", "der IT-Landesbetrieb von Nordrhein-Westfalen"),
        src("https://meineverwaltung.nrw/en/content/622acfaf-7cad-400f-8703-ae23effba10f", "NRW Serviceportal - Impressum", "2026-11-27")),

      N("AltStore PAL", T("an app marketplace for iPhones approved in the EU", "ein in der EU zugelassener App-Marktplatz für iPhones"),
        src("https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/", "Move over, Apple: Meet the alternative app stores available in the EU and elsewhere", "2026-11-27")),
      N("AusweisApp", T("the federal app for using the online ID", "die App des Bundes zur Nutzung der Online-Ausweisfunktion"),
        src("https://www.ausweisapp.bund.de/fileadmin/user_upload/AusweisApp-Pressemappe.pdf", "AusweisApp Pressemappe", "2026-12-07")),
      N("BayernPortal", T("Bavaria's administration portal", "das Verwaltungsportal Bayerns"),
        src("https://www.bayernportal.de/dokumente/leistung/8777623333", "Steuererklärung; Elektronische Übermittlung - BayernPortal", "2026-11-20"), { forms: ["BayernPortal", "BayernPortals"] }),
      N("BundID", T("the federal user account for online administrative services", "das Nutzerkonto des Bundes für Online-Verwaltungsleistungen"),
        src("https://id.bund.de/en/", "BundID", "2026-11-20"), { inline: false }),
      N("d-NRW", T("a public body that builds digital solutions for North Rhine-Westphalia's administration", "eine Anstalt, die digitale Lösungen für die Verwaltung in Nordrhein-Westfalen schafft"),
        src("https://www.d-nrw.de/", "d-NRW AöR (home page)", "2026-12-07")),
      N("ePayment", T("paying online", "elektronisches Bezahlen"),
        src("https://ozg.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/MF/OZG/Bilder/Themenfeld_Bildung/ePayment_in_der_oeffentlichen_Verwaltung.pdf", "ePayment in der öffentlichen Verwaltung (Sachsen-Anhalt)", "2026-12-07"), { inline: false }),
      N("FIT-Connect", T("the FITKO's infrastructure for submitting applications to the responsible authority", "die Infrastruktur der FITKO, über die Anträge die zuständige Behörde erreichen"),
        src("https://docs.fitko.de/fit-connect/docs/intro/", "Einführung in FIT-Connect | FIT-Connect", "2026-11-19"), { inline: false }),
      N("GitLab", T("software for code platforms", "Software für Code-Plattformen"),
        src("https://opencode.de/en/frequently-asked-questions", "Frequently asked questions | openCode.de", "2026-11-20")),
      N("IONOS", T("a cloud provider", "ein Cloud-Anbieter"),
        src("https://pretalx.com/public-it/talk/L93YNQ/", "DVC – Die neuen Cloud-Betriebsplattformen für die öffentliche Verwaltung", "2026-11-20")),
      N("IT.Niedersachsen", T("Lower Saxony's state IT office", "der IT-Landesbetrieb Niedersachsens"),
        src("https://docs.fitko.de/fit-connect/docs/faq/", "FAQ | FIT-Connect", "2026-11-19")),
      N("Maven Central", T("the central package registry for Java", "das zentrale Paketverzeichnis für Java, eine Registry"),
        src("https://central.sonatype.org/pages/about/", "About - Documentation", "2026-12-07")),
      N("openCode", T("the public sector's code platform", "die Code-Plattform der öffentlichen Verwaltung"),
        src("https://opencode.de/en/about-opencode", "About openCode | openCode.de", "2026-11-20"), { forms: ["openCode", "openCode.de"] }),
      N("PayPage", T("ePayBL's payment page", "die Bezahlseite der ePayBL"),
        src("https://ozg.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/MF/OZG/Bilder/Veranstaltungen/OZG-Sprechstunden/38_OZG-Sprechstunde_Basisdienste_ePayLSA_130923.pdf", "38. OZG-Sprechstunde: Beantragungsprozess eines ePayBL-Mandanten, Basisdienst ePayLSA (Sachsen-Anhalt)", "2026-12-07"), { inline: false }),
      N("SEITENBAU", T("a software company", "ein Softwareunternehmen"),
        src("https://nova.noots.gov.de/fileadmin/Redaktion_NOVA/Anleitungen/NOOTS_MVP_v1.4.0.pdf", "NOOTS MVP v1.4.0", "2026-11-20")),
      N("Serviceportal.NRW", T("North Rhine-Westphalia's administration portal", "das Verwaltungsportal von Nordrhein-Westfalen"),
        src("https://recht.nrw.de/gvnrw/2020-s1212", "GV. NRW. 2020 S. 1212", "2026-11-27"), { inline: false }),
      N("Sonatype", T("a US company that runs Maven Central", "ein US-Unternehmen, das Maven Central betreibt"),
        src("https://sonatype.com/about", "About Sonatype | Our Company & Mission | Sonatype", "2026-11-19")),
      N("STACKIT", T("a cloud provider", "ein Cloud-Anbieter"),
        src("https://pretalx.com/public-it/talk/L93YNQ/", "DVC – Die neuen Cloud-Betriebsplattformen für die öffentliche Verwaltung", "2026-11-20"), { forms: ["STACKIT", "StackIT"] }),
      N("SVA", T("an IT service company", "ein IT-Dienstleister"),
        src("https://www.sva.de/sites/default/files/2021-11/SVA%20Referenz%20ITZBund.pdf", "ITZBund stärkt Digitalisierung und Zukunftsfähigkeit (SVA, Referenz)", "2026-11-19")),
      N("T-Systems MMS", T("T-Systems Multimedia Solutions, an IT service company of Deutsche Telekom", "T-Systems Multimedia Solutions, ein IT-Dienstleister der Deutschen Telekom"),
        src("https://www.computerwoche.de/article/2822325/aus-t-systems-mms-wird-telekom-mms.html", "Aus T-Systems MMS wird Telekom MMS (Computerwoche)", "2026-12-07"))
    ],
    // The brief's own list (EU, USA, KI, IT and legal forms) and names everyone knows.
    allow: ["EU", "USA", "US", "KI", "AI", "IT", "ID", "GmbH", "AG", "KG", "SE", "AöR", "eG", "Inc", "Corp", "LLC", "PBC", "Ltd", "Co", "S.C.A", "R.C.S", "U.S",
      "iPhone", "iPhones", "PayPal", "SAP", "GitHub", "LinkedIn", "JavaScript", "HTML", "CSS"],
    // Words that stand only in a page title or a quote, shown as the source writes them.
    verbatim: ["BT", "CA", "ChannelPartner", "CIO", "DE", "DevSecOps", "EPI", "FormsForWeb", "GV", "HOME", "ITZ", "LIP", "LowCode", "MVP", "OAuth", "PMB", "PROD", "PUE", "RDN", "VictorPflueger", "ePayLSA"]
  };
})();
