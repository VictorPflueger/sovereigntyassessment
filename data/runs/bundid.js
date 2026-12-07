/* Pre-run assessment of BundID (hand-authored, as of 2026-11-27): a recorded event stream that the
 * simulation player replays offline (js/simulation.js), through the same tool executors as the live agent.
 * Every quote is listed with its URL, title and read date in research/bundid.md; tools/check-runs.mjs
 * checks this file under section 8 of the brief and sets each quote's verified flag from those notes.
 * Model-written texts are { en, de } with the same placeholders; quotes stay in their own language.
 * A script, not JSON, because the page's security policy allows no fetch from its own origin.
 */
(function () {
  "use strict";
  var runs = window.SA_RUNS || (window.SA_RUNS = {});
  runs["bundid"] = {
 "id": "bundid",
 "entry_id": "bundid",
 "source": "hand_authored",
 "as_of": "2026-12-07",
 "method_version": "1.0",
 "query": "BundID",
 "steps": [
  {
   "say": {
    "en": "I look up BundID in the prototype's catalogue of services and read its own site, whose legal notice names who built and who runs it.",
    "de": "Ich schlage die BundID im Dienstekatalog des Prototyps nach und lese ihre eigene Seite, deren Impressum nennt, wer sie gebaut hat und wer sie betreibt."
   }
  },
  {
   "tool": "cat_lookup",
   "input": {
    "query": "BundID"
   }
  },
  {
   "fetch": {
    "url": "https://id.bund.de/en/",
    "title": "BundID"
   }
  },
  {
   "fetch": {
    "url": "https://www.arbeitsagentur.de/bundid",
    "title": "Die BundID: sicherer Zugang zu allen eServices | Bundesagentur für Arbeit"
   }
  },
  {
   "tool": "rec_profile",
   "input": {
    "names": [
     "BundID",
     "Nutzerkonto Bund"
    ],
    "category": "base_service",
    "what": {
     "en": "The federal user account with which people identify themselves for online administrative services.",
     "de": "Das Nutzerkonto des Bundes, mit dem sich Menschen für Online-Verwaltungsleistungen ausweisen."
    },
    "how": {
     "en": "People sign in at id.bund.de with the online ID, an ELSTER certificate or certain EU identities; the account passes the verified identity to the online service.",
     "de": "Menschen melden sich unter id.bund.de mit dem Online-Ausweis, einem ELSTER-Zertifikat oder einzelnen EU-Identitäten an; das Konto gibt die geprüfte Identität an den Onlinedienst weiter."
    },
    "owner": {
     "name": "Bundesministerium für Digitales und Staatsmodernisierung (BMDS)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "status": {
     "en": "In operation; the site is offered by the BMDS, implemented by the AKDB and run by the ITZBund, according to its legal notice.",
     "de": "In Betrieb; laut Impressum ein Angebot des BMDS, umgesetzt von der AKDB und betrieben vom ITZBund."
    },
    "evidence": [
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Diese Webseite ist ein Angebot des Bundesministerium für Digitales und Staatsmodernisierung",
      "lang": "de",
      "supports": [
       "owner",
       "status"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Laufender Betrieb: Informationstechnikzentrum Bund (ITZBund)",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.arbeitsagentur.de/bundid",
      "title": "Die BundID: sicherer Zugang zu allen eServices | Bundesagentur für Arbeit",
      "quote": "Anmeldung mit Benutzung der Zugangsart „ELSTER-Zertifikat“ und einzelnen „EU-Identitäten“.",
      "lang": "de",
      "supports": [
       "how"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.arbeitsagentur.de/bundid",
      "title": "Die BundID: sicherer Zugang zu allen eServices | Bundesagentur für Arbeit",
      "quote": "Einen Computer mit der AusweisApp und ein Smartphone mit der AusweisApp oder ein Personalausweis-Lesegerät.",
      "lang": "de",
      "supports": [
       "how"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     }
    ]
   }
  },
  {
   "say": {
    "en": "Infrastructure: I read the facts on the Federation's IT that the prototype keeps on file, each with its public source.",
    "de": "Infrastruktur: Ich lese die Fakten zur IT des Bundes, die der Prototyp bereithält, jeden mit seiner öffentlichen Quelle."
   }
  },
  {
   "tool": "ref_facts",
   "input": {
    "topic": "federal_it"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "infrastructure",
    "name": {
     "en": "Data centres of the ITZBund",
     "de": "Rechenzentren des ITZBund"
    },
    "short": {
     "en": "ITZBund data centres",
     "de": "ITZBund-Rechenzentren"
    },
    "role": {
     "en": "Run the account, which the legal notice assigns to the ITZBund for operation.",
     "de": "Betreiben das Konto, das laut Impressum das ITZBund betreibt."
    },
    "note": {
     "en": "The location of the data centres is not stated in the sources read.",
     "de": "Der Standort der Rechenzentren steht nicht in den gelesenen Quellen."
    },
    "criticality": "critical",
    "tech": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Laufender Betrieb: Informationstechnikzentrum Bund (ITZBund)",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://bmds.bund.de/fileadmin/BMDS/Dokumente/AM_Gesamtarchitektur.pdf",
      "title": "Gesamtarchitektur für die Dienstekonsolidierung der IT des Bundes",
      "quote": "Der konsolidierte IT-Betrieb erfolgt in den Rechenzentren des zentralen IT-Dienstleister des Bundes (ITZBund)",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true
     }
    ],
    "confidence": "medium"
   }
  },
  {
   "say": {
    "en": "Development and operations: a reference from a service partner describes the container platform the account runs on. It is Kubernetes, so I read who stewards Kubernetes and where.",
    "de": "Entwicklung und Betrieb: Eine Referenz eines Dienstleisters beschreibt die Container-Plattform, auf der das Konto läuft. Es ist Kubernetes, also lese ich, wer Kubernetes verantwortet und wo."
   }
  },
  {
   "fetch": {
    "url": "https://www.sva.de/sites/default/files/2021-11/SVA%20Referenz%20ITZBund.pdf",
    "title": "ITZBund stärkt Digitalisierung und Zukunftsfähigkeit (SVA, Referenz)",
    "pdf": true
   }
  },
  {
   "search": {
    "query": "Kubernetes \"open source\" project hosted by the Cloud Native Computing Foundation kubernetes.io",
    "results": [
     {
      "url": "https://kubernetes.io/docs",
      "title": "kubernetes.io"
     },
     {
      "url": "https://github.com/kubernetes/kubernetes",
      "title": "github.com"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://github.com/kubernetes/kubernetes",
    "title": "GitHub - kubernetes/kubernetes: Production-Grade Container Scheduling and Management"
   }
  },
  {
   "search": {
    "query": "\"CNCF is part of the\" \"Linux Foundation\" cncf.io about",
    "results": [
     {
      "url": "https://cncf.io/about/who-we-are/",
      "title": "Who we are"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://cncf.io/about/who-we-are/",
    "title": "Who we are"
   }
  },
  {
   "fetch": {
    "url": "https://linuxfoundation.org/legal/privacy-policy",
    "title": "Privacy Policy | Linux Foundation"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "devsecops",
    "name": {
     "en": "Kubernetes platform at the ITZBund",
     "de": "Kubernetes-Plattform beim ITZBund"
    },
    "short": {
     "en": "Kubernetes platform",
     "de": "Kubernetes-Plattform"
    },
    "role": {
     "en": "Deploys and runs the account's services.",
     "de": "Stellt die Dienste des Kontos bereit und betreibt sie."
    },
    "note": {
     "en": "Kubernetes is open source, hosted by the Cloud Native Computing Foundation, part of the Linux Foundation in San Francisco. The ITZBund provides the platform together with two service partners, according to one of them.",
     "de": "Kubernetes ist quelloffen und wird von der Cloud Native Computing Foundation getragen, die zur Linux Foundation in San Francisco gehört. Das ITZBund stellt die Plattform laut einem der beiden Dienstleister gemeinsam mit ihnen bereit."
    },
    "criticality": "critical",
    "tech": {
     "name": "Kubernetes (a CNCF project)",
     "country": "UNKNOWN",
     "parent": {
      "name": "The Linux Foundation",
      "country": "US"
     }
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "open_source",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://github.com/kubernetes/kubernetes",
      "title": "GitHub - kubernetes/kubernetes: Production-Grade Container Scheduling and Management",
      "quote": "Kubernetes is hosted by the Cloud Native Computing Foundation (CNCF).",
      "lang": "en",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://github.com/kubernetes/kubernetes",
      "title": "GitHub - kubernetes/kubernetes: Production-Grade Container Scheduling and Management",
      "quote": "Kubernetes, also known as K8s, is an open source system for managing containerized applications across multiple hosts.",
      "lang": "en",
      "supports": [
       "licence"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://cncf.io/about/who-we-are/",
      "title": "Who we are",
      "quote": "CNCF is part of the nonprofit Linux Foundation.",
      "lang": "en",
      "supports": [
       "tech.parent"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://linuxfoundation.org/legal/privacy-policy",
      "title": "Privacy Policy | Linux Foundation",
      "quote": "The Linux Foundation, Attn: Legal Department, 548 Market St, PMB 57274, San Francisco, California 94104-5401, USA.",
      "lang": "en",
      "supports": [
       "tech.parent"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.sva.de/sites/default/files/2021-11/SVA%20Referenz%20ITZBund.pdf",
      "title": "ITZBund stärkt Digitalisierung und Zukunftsfähigkeit (SVA, Referenz)",
      "quote": "Das ITZBund stellt im Auftrag des BMI gemeinsam mit SVA und ARWINET eine KubernetesPlattform zur Verfügung",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.sva.de/sites/default/files/2021-11/SVA%20Referenz%20ITZBund.pdf",
      "title": "ITZBund stärkt Digitalisierung und Zukunftsfähigkeit (SVA, Referenz)",
      "quote": "auf welcher das Nutzerkonto Bund betrieben werden",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     }
    ],
    "confidence": "medium"
   }
  },
  {
   "tool": "rec_layer",
   "input": {
    "layer": "platform",
    "status": "no_evidence",
    "reason": {
     "en": "No source read names a data, integration or AI platform that the BundID itself relies on.",
     "de": "Keine gelesene Quelle nennt eine Daten-, Integrations- oder KI-Plattform, auf die die BundID selbst angewiesen ist."
    }
   }
  },
  {
   "say": {
    "en": "Base services: signing in with the online ID needs the AusweisApp. I read who develops it and under which licence.",
    "de": "Basisdienste: Die Anmeldung mit dem Online-Ausweis braucht die AusweisApp. Ich lese, wer sie entwickelt und unter welcher Lizenz."
   }
  },
  {
   "fetch": {
    "url": "https://www.ausweisapp.bund.de/en/about-us",
    "title": "AusweisApp: About us"
   }
  },
  {
   "fetch": {
    "url": "https://www.ausweisapp.bund.de/en/open-source",
    "title": "AusweisApp: Open Source Software"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "base_service",
    "name": {
     "en": "Online ID with the AusweisApp",
     "de": "Online-Ausweis mit der AusweisApp"
    },
    "short": {
     "en": "Online ID",
     "de": "Online-Ausweis"
    },
    "role": {
     "en": "Proves a person's identity when they sign in with the identity card.",
     "de": "Weist die Identität nach, wenn sich jemand mit dem Personalausweis anmeldet."
    },
    "note": {
     "en": "Governikus develops the AusweisApp on behalf of the BSI; no source read says who runs the online ID for this service. Other sign-in means are the ELSTER certificate and certain EU identities.",
     "de": "Governikus entwickelt die AusweisApp im Auftrag des BSI; keine gelesene Quelle sagt, wer den Online-Ausweis für diesen Dienst betreibt. Andere Wege der Anmeldung sind das ELSTER-Zertifikat und bestimmte EU-Identitäten."
    },
    "criticality": "important",
    "tech": {
     "name": "Governikus GmbH & Co. KG",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "unknown",
     "country": "UNKNOWN",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "open_source",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://www.ausweisapp.bund.de/en/about-us",
      "title": "AusweisApp: About us",
      "quote": "Since 2014, Bremen-based Governikus GmbH & Co. KG is developing the application on behalf of the German Federal Office for Information Security (BSI).",
      "lang": "en",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.ausweisapp.bund.de/en/open-source",
      "title": "AusweisApp: Open Source Software",
      "quote": "Under the EUPL licence, users can get the original source code, duplicate it, develop it further",
      "lang": "en",
      "supports": [
       "licence"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.ausweisapp.bund.de/en/open-source",
      "title": "AusweisApp: Open Source Software",
      "quote": "The source code of AusweisApp is therefore available on the online platform GitHub.",
      "lang": "en",
      "supports": [
       "licence"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "say": {
    "en": "Applications: the account itself, implemented by the AKDB and run by the ITZBund.",
    "de": "Anwendungen: das Konto selbst, umgesetzt von der AKDB und betrieben vom ITZBund."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "applications",
    "name": {
     "en": "BundID account software",
     "de": "Software des BundID-Kontos"
    },
    "short": {
     "en": "BundID software",
     "de": "BundID-Software"
    },
    "role": {
     "en": "Identifies people for online services as the federal identity provider.",
     "de": "Identifiziert Menschen für Onlinedienste als Identitätsanbieter des Bundes."
    },
    "criticality": "critical",
    "tech": {
     "name": "Anstalt für Kommunale Datenverarbeitung in Bayern (AKDB)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Realisierung: Anstalt für Kommunale Datenverarbeitung in Bayern (AKDB)",
      "lang": "de",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Laufender Betrieb: Informationstechnikzentrum Bund (ITZBund)",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "say": {
    "en": "Access: people sign in in the browser, and with the online ID through the AusweisApp, which iPhones get from the App Store.",
    "de": "Zugang: Die Anmeldung läuft im Browser, mit dem Online-Ausweis über die AusweisApp, die iPhones aus dem App Store beziehen."
   }
  },
  {
   "fetch": {
    "url": "https://apps.apple.com/us/app/id948660805",
    "title": "AusweisApp Bund App - App Store"
   }
  },
  {
   "search": {
    "query": "Apple Inc. One Apple Park Way Cupertino California legal notice",
    "results": [
     {
      "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
      "title": "Apple-Affiliated Companies"
     },
     {
      "url": "https://support.apple.com/guide/apple-invites/copyright-and-trademarks-dev2727afbbc/ios",
      "title": "support.apple.com"
     },
     {
      "url": "https://register.apple.com/resources/tou/register_en.html",
      "title": "register en"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
    "title": "Legal - Privacy Policy Affiliated Company - Apple"
   }
  },
  {
   "fetch": {
    "url": "https://support.apple.com/guide/apple-invites/copyright-and-trademarks-dev2727afbbc/ios",
    "title": "Copyright and trademarks - Apple Support"
   }
  },
  {
   "tool": "ref_facts",
   "input": {
    "topic": "app_distribution"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "access",
    "name": {
     "en": "Sign-in page at id.bund.de",
     "de": "Anmeldeseite unter id.bund.de"
    },
    "short": {
     "en": "Sign-in page",
     "de": "Anmeldeseite"
    },
    "role": {
     "en": "Where people sign in, in their own browser.",
     "de": "Hier melden sich Menschen an, im eigenen Browser."
    },
    "criticality": "critical",
    "tech": {
     "name": "Anstalt für Kommunale Datenverarbeitung in Bayern (AKDB)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Realisierung: Anstalt für Kommunale Datenverarbeitung in Bayern (AKDB)",
      "lang": "de",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://id.bund.de/en/",
      "title": "BundID",
      "quote": "Laufender Betrieb: Informationstechnikzentrum Bund (ITZBund)",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "fetch": {
    "url": "https://www.apple.com/legal/internet-services/itunes/ie/terms.html",
    "title": "Legal - Apple Media Services - Apple"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "access",
    "name": {
     "en": "AusweisApp on iPhones through the App Store",
     "de": "AusweisApp auf iPhones über den App Store"
    },
    "short": {
     "en": "AusweisApp in the App Store",
     "de": "AusweisApp im App Store"
    },
    "role": {
     "en": "Delivers the AusweisApp to iPhone users, who need it for the online ID.",
     "de": "Liefert iPhone-Nutzenden die AusweisApp, die sie für den Online-Ausweis brauchen."
    },
    "note": {
     "en": "In the EU, alternative app marketplaces exist on iPhones; a card reader on a computer is another way to sign in. Apple's terms let people use the store only with Apple's own software, which they may not modify; its licence counts as proprietary. Where the store is hosted is not stated in the sources read.",
     "de": "In der EU gibt es auf iPhones alternative App-Marktplätze; ein Kartenlesegerät am Computer ist ein weiterer Weg zur Anmeldung. Apples Bedingungen erlauben den Store nur mit Apples eigener Software, die nicht verändert werden darf; seine Lizenz gilt daher als proprietär. Wo der Store gehostet wird, steht nicht in den gelesenen Quellen."
    },
    "criticality": "important",
    "tech": {
     "name": "Apple Inc.",
     "country": "US",
     "parent": null
    },
    "operator": {
     "name": "Apple Distribution International Ltd.",
     "country": "IE",
     "parent": {
      "name": "Apple Inc.",
      "country": "US"
     }
    },
    "hosting": "UNKNOWN",
    "licence": "proprietary",
    "exit": "possible",
    "evidence": [
     {
      "url": "https://support.apple.com/guide/apple-invites/copyright-and-trademarks-dev2727afbbc/ios",
      "title": "Copyright and trademarks - Apple Support",
      "quote": "App Store, iCloud, and iCloud+ are service marks of Apple Inc., registered in the U.S. and other countries and regions.",
      "lang": "en",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
      "title": "Legal - Privacy Policy Affiliated Company - Apple",
      "quote": "Depending on your location, the Apple entity providing the services is:",
      "lang": "en",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
      "title": "Legal - Privacy Policy Affiliated Company - Apple",
      "quote": "Apple Media Services include, where available, the App Store",
      "lang": "en",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
      "title": "Legal - Privacy Policy Affiliated Company - Apple",
      "quote": "Apple Distribution International Ltd., located at Hollyhill Industrial Estate, Hollyhill, Cork, Republic of Ireland",
      "lang": "en",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://www.apple.com/legal/privacy/en/affiliated-company/",
      "title": "Legal - Privacy Policy Affiliated Company - Apple",
      "quote": "Apple Inc., located at One Apple Park Way, Cupertino, California, United States",
      "lang": "en",
      "supports": [
       "operator.parent"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://support.apple.com/en-mide/118110",
      "title": "About alternative app distribution - Apple Support",
      "quote": "Users in Brazil, Japan, or the European Union can install an alternative app marketplace by downloading it directly",
      "lang": "en",
      "supports": [
       "exit"
      ],
      "verified": true
     },
     {
      "url": "https://www.apple.com/legal/internet-services/itunes/ie/terms.html",
      "title": "Legal - Apple Media Services - Apple",
      "quote": "You may access our Services only using Apple’s software, and may not modify or use modified versions of such software.",
      "lang": "en",
      "supports": [
       "licence"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "tool": "eng_score",
   "input": {}
  },
  {
   "say": {
    "en": "Every layer has blocks or a status. The access layer scores {{fact:score.layer.access}}, because iPhone users get the AusweisApp from a store whose operator belongs to a US group.",
    "de": "Jede Ebene hat Bausteine oder einen Status. Die Zugangsebene erreicht {{fact:score.layer.access}}, weil iPhone-Nutzende die AusweisApp aus einem Store beziehen, dessen Betreiber zu einem US-Konzern gehört."
   }
  },
  {
   "tool": "ui_request_review",
   "input": {
    "summary": {
     "en": "Six building blocks in five layers; no platform evidence. The overall score is {{fact:score.overall}}, indicative. Evidence covers five of the six layers; maker and operator are both evidenced for five of the six blocks. The lowest level is the AusweisApp's distribution on iPhones, {{fact:seal.B-06}}. The online ID stands at {{fact:seal.B-03}}, provisional: no source names who runs it, and Recommend lists that as an open question. Please check the distribution's findings and confirm.",
     "de": "Sechs Bausteine in fünf Ebenen; keine Belege zur Plattform. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für fünf der sechs Ebenen; bei fünf der sechs Bausteine sind Hersteller und Betreiber belegt. Die niedrigste Stufe hat die Verteilung der AusweisApp auf iPhones, {{fact:seal.B-06}}. Der Online-Ausweis steht vorläufig auf {{fact:seal.B-03}}: Keine Quelle nennt, wer ihn betreibt; Empfehlen führt das als offene Frage. Bitte prüfen Sie die Befunde zur Verteilung und bestätigen Sie."
    },
    "focus": [
     "B-06"
    ]
   }
  },
  {
   "say": {
    "en": "For the AusweisApp's distribution on iPhones I look for what public sources name as alternatives.",
    "de": "Für die Verteilung der AusweisApp auf iPhones suche ich, was öffentliche Quellen als Alternativen nennen."
   }
  },
  {
   "fetch": {
    "url": "https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/",
    "title": "Move over, Apple: Meet the alternative app stores available in the EU and elsewhere"
   }
  },
  {
   "tool": "eng_whatif",
   "input": {
    "lever_id": "L1",
    "changes": [
     {
      "block_id": "B-06",
      "run_by": "EU"
     }
    ]
   }
  },
  {
   "tool": "ui_propose_levers",
   "input": {
    "levers": [
     {
      "lever_id": "L1",
      "title": {
       "en": "AusweisApp in the App Store: distribute it on iPhones through an app marketplace run in the EU",
       "de": "AusweisApp im App Store: für iPhones über einen in der EU betriebenen App-Marktplatz vertreiben"
      },
      "assumption": {
       "en": "The app would still run on Apple's platform; only the marketplace would be run in the EU.",
       "de": "Die App liefe weiter auf Apples Plattform; nur der Marktplatz würde in der EU betrieben."
      },
      "rationale": {
       "en": "In the EU, iPhone users can install alternative app marketplaces. If the AusweisApp reached iPhones through a marketplace run in the EU rather than the App Store, the overall score would be {{fact:whatif.L1.overall}}.",
       "de": "In der EU können iPhone-Nutzende alternative App-Marktplätze installieren. Erreichte die AusweisApp iPhones über einen in der EU betriebenen Marktplatz statt über den App Store, läge der Gesamtwert bei {{fact:whatif.L1.overall}}."
      },
      "changes": [
       {
        "block_id": "B-06",
        "run_by": "EU"
       }
      ],
      "evidence": [
       {
        "url": "https://support.apple.com/en-mide/118110",
        "title": "About alternative app distribution - Apple Support",
        "quote": "Users in Brazil, Japan, or the European Union can install an alternative app marketplace by downloading it directly",
        "lang": "en",
        "supports": [
         "alternative"
        ],
        "verified": true
       }
      ]
     }
    ],
    "starting_points": [
     {
      "block_id": "B-06",
      "name": "AltStore PAL",
      "note": {
       "en": "An alternative app marketplace for iPhones in the EU that takes apps of other developers.",
       "de": "Ein alternativer App-Marktplatz für iPhones in der EU, der Apps anderer Entwickler aufnimmt."
      },
      "evidence": [
       {
        "url": "https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/",
        "title": "Move over, Apple: Meet the alternative app stores available in the EU and elsewhere",
        "quote": "AltStore PAL is an officially approved alternative app marketplace in the EU.",
        "lang": "en",
        "supports": [
         "alternative"
        ],
        "verified": true,
        "read_on": "2026-11-27"
       }
      ]
     },
     {
      "block_id": "B-06",
      "name": "Onside",
      "note": {
       "en": "An alternative app store for iPhones in the EU.",
       "de": "Ein alternativer App-Store für iPhones in der EU."
      },
      "evidence": [
       {
        "url": "https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/",
        "title": "Move over, Apple: Meet the alternative app stores available in the EU and elsewhere",
        "quote": "Onside is an alternative iOS app store available in both the EU and, now, Japan, as of February 17, 2026",
        "lang": "en",
        "supports": [
         "alternative"
        ],
        "verified": true,
        "read_on": "2026-11-27"
       }
      ]
     },
     {
      "block_id": "B-06",
      "name": "Skich",
      "note": {
       "en": "An alternative app store for iPhones in the EU.",
       "de": "Ein alternativer App-Store für iPhones in der EU."
      },
      "evidence": [
       {
        "url": "https://techcrunch.com/2026/02/22/move-over-apple-meet-the-alternative-app-stores-available-in-the-eu-and-elsewhere/",
        "title": "Move over, Apple: Meet the alternative app stores available in the EU and elsewhere",
        "quote": "Last March, Skich announced the launch of an alternative app store for EU users",
        "lang": "en",
        "supports": [
         "alternative"
        ],
        "verified": true,
        "read_on": "2026-11-27"
       }
      ]
     }
    ]
   }
  },
  {
   "memo": true
  },
  {
   "report": {
    "findings": {
     "en": "# BundID: findings\n\nThe BundID is the federal user account for online administrative services. According to its legal notice, the site is offered by the BMDS, implemented by the AKDB and run by the ITZBund. Its overall score is {{fact:score.overall}}, indicative. Evidence covers five of the six layers; maker and operator are both evidenced for five of the six blocks.\n\n- **Infrastructure** ({{fact:score.layer.infrastructure}}): the account runs at the ITZBund, whose data centres carry the Federation's consolidated IT.\n- **Development and operations** ({{fact:score.layer.devsecops}}): a service partner's reference names a Kubernetes platform at the ITZBund on which the account runs. Kubernetes is open source and hosted by the Cloud Native Computing Foundation, part of the US-based Linux Foundation, so the platform's technology counts as made in the US.\n- **Platform**: no source read names a platform the account relies on.\n- **Base services** ({{fact:score.layer.base_service}}): signing in with the online ID uses the AusweisApp, developed by Governikus on behalf of the BSI and published as open source.\n- **Applications** ({{fact:score.layer.applications}}): the account software comes from the AKDB.\n- **Access** ({{fact:score.layer.access}}): people sign in in the browser; on iPhones the AusweisApp comes from the App Store, which Apple Distribution International operates for European users as part of the Apple group.\n\nThe lowest essential block is {{fact:weakest.block}} at {{fact:weakest.level}}. Lower levels sit outside the essential set: B-06 at {{fact:seal.B-06}}; B-03 at {{fact:seal.B-03}}, provisional. Exclusive non-EU control of the essential blocks is {{fact:share.exclusive_non_eu}}: all four were checked, and none is run by a company outside the EU; outside the essential set, B-06 is run from outside the EU. Where the data centres are is not stated in the sources read.",
     "de": "# BundID: Befunde\n\nDie BundID ist das Nutzerkonto des Bundes für Online-Verwaltungsleistungen. Laut Impressum ist die Seite ein Angebot des BMDS, umgesetzt von der AKDB und betrieben vom ITZBund. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für fünf der sechs Ebenen; bei fünf der sechs Bausteine sind Hersteller und Betreiber belegt.\n\n- **Infrastruktur** ({{fact:score.layer.infrastructure}}): Das Konto läuft beim ITZBund, in dessen Rechenzentren die konsolidierte IT des Bundes betrieben wird.\n- **Entwicklung und Betrieb** ({{fact:score.layer.devsecops}}): Die Referenz eines Dienstleisters nennt eine Kubernetes-Plattform beim ITZBund, auf der das Konto läuft. Kubernetes ist quelloffen und wird von der Cloud Native Computing Foundation getragen, die zur Linux Foundation mit Sitz in den USA gehört; die Technik der Plattform zählt daher als in den USA hergestellt.\n- **Plattform**: Keine gelesene Quelle nennt eine Plattform, auf die das Konto angewiesen ist.\n- **Basisdienste** ({{fact:score.layer.base_service}}): Die Anmeldung mit dem Online-Ausweis nutzt die AusweisApp, die Governikus im Auftrag des BSI entwickelt und als Open Source veröffentlicht.\n- **Anwendungen** ({{fact:score.layer.applications}}): Die Software des Kontos stammt von der AKDB.\n- **Zugang** ({{fact:score.layer.access}}): Die Anmeldung läuft im Browser; auf iPhones kommt die AusweisApp aus dem App Store, den für europäische Nutzende Apple Distribution International als Teil des Apple-Konzerns betreibt.\n\nDer niedrigste unverzichtbare Baustein ist {{fact:weakest.block}} auf {{fact:weakest.level}}. Niedrigere Stufen liegen außerhalb der unverzichtbaren Bausteine: B-06 auf {{fact:seal.B-06}}; B-03 auf {{fact:seal.B-03}}, vorläufig. Die exklusive Nicht-EU-Kontrolle der unverzichtbaren Bausteine beträgt {{fact:share.exclusive_non_eu}}: Alle vier wurden geprüft, und keiner wird von einem Unternehmen außerhalb der EU betrieben; außerhalb der unverzichtbaren Bausteine wird B-06 von außerhalb der EU betrieben. Wo die Rechenzentren stehen, sagen die gelesenen Quellen nicht."
    }
   }
  }
 ]
};
})();
