/* Pre-run assessment of Federal Portal (Bundesportal) (hand-authored, as of 2026-11-20): a recorded event stream that the
 * simulation player replays offline (js/simulation.js), through the same tool executors as the live agent.
 * Every quote is listed with its URL, title and read date in research/bundesportal.md; tools/check-runs.mjs
 * checks this file under section 8 of the brief and sets each quote's verified flag from those notes.
 * Model-written texts are { en, de } with the same placeholders; quotes stay in their own language.
 * A script, not JSON, because the page's security policy allows no fetch from its own origin.
 */
(function () {
  "use strict";
  var runs = window.SA_RUNS || (window.SA_RUNS = {});
  runs["bundesportal"] = {
 "id": "bundesportal",
 "entry_id": "bundesportal",
 "source": "hand_authored",
 "as_of": "2026-11-20",
 "method_version": "1.0",
 "query": "Bundesportal",
 "steps": [
  {
   "say": {
    "en": "I look up the Federal Portal in the prototype's catalogue of services, read its legal basis and the Federation's plans for it, and look for who built and who runs it.",
    "de": "Ich schlage das Bundesportal im Dienstekatalog des Prototyps nach, lese seine Rechtsgrundlage und die Pläne des Bundes dafür und suche, wer es gebaut hat und wer es betreibt."
   }
  },
  {
   "tool": "cat_lookup",
   "input": {
    "query": "Bundesportal"
   }
  },
  {
   "fetch": {
    "url": "https://www.gesetze-im-internet.de/egovg/__9a.html",
    "title": "§ 9a EGovG - Einzelnorm"
   }
  },
  {
   "fetch": {
    "url": "https://bmds.bund.de/fileadmin/BMDS/Dokumente/260129_Deutschland-Stack_Standard_barrierefrei.pdf",
    "title": "Deutschland-Stack, Sachstand",
    "pdf": true
   }
  },
  {
   "search": {
    "query": "\"Bundesportal\" betrieben ITZBund Antwort der Bundesregierung Drucksache",
    "results": [
     {
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "www.bundestag.de"
     },
     {
      "url": "https://dserver.bundestag.de/btd/21/064/2106478.pdf",
      "title": "dserver.bundestag.de"
     },
     {
      "url": "https://www.bundestag.de/webarchiv/presse/hib/2020_12/814130-814130",
      "title": "www.bundestag.de"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://www.bundestag.de/presse/hib/814130-814130",
    "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)"
   }
  },
  {
   "tool": "rec_profile",
   "input": {
    "names": [
     "Bundesportal",
     "Verwaltungsportal des Bundes"
    ],
    "category": "platform_or_access",
    "what": {
     "en": "The administration portal of the Federation, provided by law to support the online work of the federal authorities.",
     "de": "Das Verwaltungsportal des Bundes, das per Gesetz die elektronische Verwaltungstätigkeit der Bundesbehörden unterstützt."
    },
    "how": {
     "en": "People find administrative services in the portal and start them online; proving one's identity through a user account is one of its basic functions.",
     "de": "Menschen finden im Portal Verwaltungsleistungen und starten sie online; der Identitätsnachweis über ein Nutzerkonto gehört zu seinen Basisfunktionen."
    },
    "owner": {
     "name": "Bundesrepublik Deutschland (Bund)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Informationstechnikzentrum Bund (ITZBund)",
     "country": "DE",
     "parent": null
    },
    "status": {
     "en": "In operation at verwaltung.bund.de; it is to become the DeutschlandPortal.",
     "de": "In Betrieb unter verwaltung.bund.de; es soll zum DeutschlandPortal werden."
    },
    "evidence": [
     {
      "url": "https://www.gesetze-im-internet.de/egovg/__9a.html",
      "title": "§ 9a EGovG - Einzelnorm",
      "quote": "Das Verwaltungsportal des Bundes nach § 1a Absatz 1 des Onlinezugangsgesetzes wird durch die dafür zuständige",
      "lang": "de",
      "supports": [
       "owner"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.gesetze-im-internet.de/egovg/__9a.html",
      "title": "§ 9a EGovG - Einzelnorm",
      "quote": "öffentliche Stelle zur fachunabhängigen und fachübergreifenden Unterstützung der elektronischen Verwaltungstätigkeit",
      "lang": "de",
      "supports": [
       "what"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.gesetze-im-internet.de/egovg/__9a.html",
      "title": "§ 9a EGovG - Einzelnorm",
      "quote": "Ermöglichung des elektronischen Identitätsnachweises über ein Nutzerkonto nach § 2 Absatz 5 des Onlinezugangsgesetzes",
      "lang": "de",
      "supports": [
       "how"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)",
      "quote": "das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://bmds.bund.de/fileadmin/BMDS/Dokumente/260129_Deutschland-Stack_Standard_barrierefrei.pdf",
      "title": "Deutschland-Stack, Sachstand",
      "quote": "Identifikation geeigneter Verwaltungsdienste im Bundesportal (künftig „DeutschlandPortal“)",
      "lang": "de",
      "supports": [
       "status"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     }
    ]
   }
  },
  {
   "say": {
    "en": "Infrastructure: a parliamentary answer says the ITZBund runs the portal. I read the facts on the Federation's IT that the prototype keeps on file, each with its public source.",
    "de": "Infrastruktur: Laut einer Antwort der Bundesregierung betreibt das ITZBund das Portal. Ich lese die Fakten zur IT des Bundes, die der Prototyp bereithält, jeden mit seiner öffentlichen Quelle."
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
     "en": "Run the portal, which the ITZBund operates according to the Federal Government.",
     "de": "Betreiben das Portal, das laut Bundesregierung das ITZBund betreibt."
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
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)",
      "quote": "das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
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
   "tool": "rec_layer",
   "input": {
    "layer": "devsecops",
    "status": "no_evidence",
    "reason": {
     "en": "No source read describes how the portal is developed, tested and deployed; the parliamentary answer only says that the Bundesdruckerei built it, and the Bundesdruckerei is recorded as the maker of the portal's software, under applications.",
     "de": "Keine gelesene Quelle beschreibt, wie das Portal entwickelt, getestet und ausgerollt wird; die Antwort der Bundesregierung sagt nur, dass die Bundesdruckerei es gebaut hat; sie ist als Herstellerin der Software des Portals unter den Anwendungen erfasst."
    }
   }
  },
  {
   "say": {
    "en": "Platform: the portal runs on some software platform, such as a content management system. No source read names it.",
    "de": "Plattform: Das Portal läuft auf einer Software-Plattform, etwa einem Redaktionssystem. Keine gelesene Quelle nennt sie."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "platform",
    "name": {
     "en": "Software platform of the portal",
     "de": "Software-Plattform des Portals"
    },
    "short": {
     "en": "Portal platform",
     "de": "Portal-Plattform"
    },
    "role": {
     "en": "Carries the portal's pages and services.",
     "de": "Trägt die Seiten und Dienste des Portals."
    },
    "note": {
     "en": "The sources read do not name the content management system or the application platform, so who makes them is not determined; the ITZBund runs the portal.",
     "de": "Die gelesenen Quellen nennen weder das Redaktionssystem noch die Anwendungsplattform; wer sie herstellt, ist daher nicht ermittelt. Das ITZBund betreibt das Portal."
    },
    "criticality": "critical",
    "tech": {
     "name": "unknown",
     "country": "UNKNOWN",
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
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)",
      "quote": "das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     }
    ],
    "confidence": "low"
   }
  },
  {
   "say": {
    "en": "Base services: people sign in with the BundID. I read its legal notice and the Federation's plans for signing in.",
    "de": "Basisdienste: Menschen melden sich mit der BundID an. Ich lese ihr Impressum und die Pläne des Bundes zur Anmeldung."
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
    "url": "https://www.it-planungsrat.de/fileadmin/it-planungsrat/der-it-planungsrat/fachkongress/fachkongress_2026/pr%C3%A4sentationen/Tag2_Deutschland-Stack_Hartenstein.pdf",
    "title": "Deutschland-Stack: Wohin geht die Reise? (BMDS, Fachkongress des IT-Planungsrats)",
    "pdf": true
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "base_service",
    "name": {
     "en": "Sign-in with the BundID",
     "de": "Anmeldung mit der BundID"
    },
    "role": {
     "en": "Proves a person's identity before they start an online service.",
     "de": "Weist die Identität einer Person nach, bevor sie einen Onlinedienst startet."
    },
    "note": {
     "en": "The BundID's legal notice names the AKDB as implementer and the ITZBund as operator; the Federation plans the EUDI wallet as a further way to sign in.",
     "de": "Das Impressum der BundID nennt die AKDB als Umsetzerin und das ITZBund als Betreiber; der Bund plant die EUDI-Wallet als weiteren Weg der Anmeldung."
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
    "exit": "possible",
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
     },
     {
      "url": "https://www.it-planungsrat.de/fileadmin/it-planungsrat/der-it-planungsrat/fachkongress/fachkongress_2026/pr%C3%A4sentationen/Tag2_Deutschland-Stack_Hartenstein.pdf",
      "title": "Deutschland-Stack: Wohin geht die Reise? (BMDS, Fachkongress des IT-Planungsrats)",
      "quote": "Digitale Authentifizierung der Antragsteller:innen via EUDI-Wallet bzw. BundID",
      "lang": "de",
      "supports": [
       "exit"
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
    "en": "Applications: the portal itself. The parliamentary answer says who built it and who runs it.",
    "de": "Anwendungen: das Portal selbst. Die Antwort der Bundesregierung sagt, wer es gebaut hat und wer es betreibt."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "applications",
    "name": {
     "en": "Software of the Federal Portal",
     "de": "Software des Bundesportals"
    },
    "short": {
     "en": "Portal software",
     "de": "Portal-Software"
    },
    "role": {
     "en": "Lists the administrative services of the Federation, the federal states and the municipalities and leads to the online services.",
     "de": "Listet die Verwaltungsleistungen von Bund, Ländern und Kommunen und führt zu den Onlinediensten."
    },
    "note": {
     "en": "According to an answer of the Federal Government reported by the Bundestag, the Bundesdruckerei built the portal and the ITZBund runs it; the answer is several years old, and no newer source read says otherwise.",
     "de": "Laut einer vom Bundestag gemeldeten Antwort der Bundesregierung hat die Bundesdruckerei das Portal gebaut, und das ITZBund betreibt es; die Antwort ist einige Jahre alt, und keine neuere gelesene Quelle sagt etwas anderes."
    },
    "criticality": "critical",
    "tech": {
     "name": "Bundesdruckerei GmbH",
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
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)",
      "quote": "das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird",
      "lang": "de",
      "supports": [
       "tech",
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
   "say": {
    "en": "Access: the website verwaltung.bund.de in the browser.",
    "de": "Zugang: die Website verwaltung.bund.de im Browser."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "access",
    "name": {
     "en": "Website verwaltung.bund.de",
     "de": "Website verwaltung.bund.de"
    },
    "role": {
     "en": "The pages in the browser on which people search for administrative services.",
     "de": "Die Seiten im Browser, auf denen Menschen Verwaltungsleistungen suchen."
    },
    "note": {
     "en": "The pages need JavaScript in the browser.",
     "de": "Die Seiten brauchen JavaScript im Browser."
    },
    "criticality": "critical",
    "tech": {
     "name": "Bundesdruckerei GmbH",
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
      "url": "https://www.bundestag.de/presse/hib/814130-814130",
      "title": "Umsetzung des Onlinezugangsgesetzes (hib 1402/2020)",
      "quote": "das von der Bundesdruckerei GmbH realisiert und dem Informationstechnikzentrum Bund (ITZBund) betrieben wird",
      "lang": "de",
      "supports": [
       "tech",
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
   "tool": "eng_score",
   "input": {}
  },
  {
   "say": {
    "en": "Every layer has blocks or a status. The blocks are made and run in Germany; the platform's maker is not determined.",
    "de": "Jede Ebene hat Bausteine oder einen Status. Die Bausteine werden in Deutschland hergestellt und betrieben; der Hersteller der Plattform ist nicht ermittelt."
   }
  },
  {
   "tool": "ui_request_review",
   "input": {
    "summary": {
     "en": "Five building blocks; development and operations have no evidence, and who makes the portal's platform is not determined. The overall score is {{fact:score.overall}}, indicative. Evidence covers five of the six layers; maker and operator are both evidenced for four of the five blocks. The platform stands at {{fact:seal.B-02}}, provisional: its maker is not determined. Please check them and confirm.",
     "de": "Fünf Bausteine; für Entwicklung und Betrieb fehlen Belege, und wer die Plattform des Portals herstellt, ist nicht ermittelt. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für fünf der sechs Ebenen; bei vier der fünf Bausteine sind Hersteller und Betreiber belegt. Die Plattform steht vorläufig auf {{fact:seal.B-02}}: Ihr Hersteller ist nicht ermittelt. Bitte prüfen und bestätigen Sie."
    },
    "focus": [
     "B-02",
     "B-04"
    ]
   }
  },
  {
   "say": {
    "en": "No action yet: no source names who makes the portal's platform, which keeps the level down. I recommend having that clarified first; the open questions say what each answer could change.",
    "de": "Noch keine Maßnahme: Keine Quelle nennt, wer die Plattform des Portals herstellt, die die Stufe drückt. Ich empfehle, das zuerst klären zu lassen; die offenen Fragen sagen, was jede Antwort ändern könnte."
   }
  },
  {
   "tool": "ui_propose_levers",
   "input": {
    "levers": []
   }
  },
  {
   "memo": true
  },
  {
   "report": {
    "findings": {
     "en": "# Federal Portal: findings\n\nThe Federal Portal is the administration portal of the Federation at verwaltung.bund.de; it is to become the DeutschlandPortal. Its overall score is {{fact:score.overall}}, indicative. Evidence covers five of the six layers; maker and operator are both evidenced for four of the five blocks.\n\n- **Infrastructure** ({{fact:score.layer.infrastructure}}): the ITZBund runs the portal; the consolidated IT of the Federation runs in the ITZBund's data centres, whose location the sources read do not state.\n- **Development and operations**: no source read describes how the portal is developed, tested and deployed.\n- **Platform** ({{fact:score.layer.platform}}): no source read names the content management system or the application platform; who makes them is not determined.\n- **Base services** ({{fact:score.layer.base_service}}): people sign in with the BundID, implemented by the AKDB and run by the ITZBund; the Federation plans the EUDI wallet as a further way to sign in.\n- **Applications** ({{fact:score.layer.applications}}): the Bundesdruckerei built the portal and the ITZBund runs it, according to an answer of the Federal Government that is several years old.\n- **Access** ({{fact:score.layer.access}}): the website verwaltung.bund.de.\n\nThe lowest essential block is {{fact:weakest.block}} at {{fact:weakest.level}}, provisional: its maker is not determined.",
     "de": "# Bundesportal: Befunde\n\nDas Bundesportal ist das Verwaltungsportal des Bundes unter verwaltung.bund.de; es soll zum DeutschlandPortal werden. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für fünf der sechs Ebenen; bei vier der fünf Bausteine sind Hersteller und Betreiber belegt.\n\n- **Infrastruktur** ({{fact:score.layer.infrastructure}}): Das ITZBund betreibt das Portal; die konsolidierte IT des Bundes läuft in den Rechenzentren des ITZBund, deren Standort die gelesenen Quellen nicht nennen.\n- **Entwicklung und Betrieb**: Keine gelesene Quelle beschreibt, wie das Portal entwickelt, getestet und ausgerollt wird.\n- **Plattform** ({{fact:score.layer.platform}}): Keine gelesene Quelle nennt das Redaktionssystem oder die Anwendungsplattform; wer sie herstellt, ist nicht ermittelt.\n- **Basisdienste** ({{fact:score.layer.base_service}}): Menschen melden sich mit der BundID an, umgesetzt von der AKDB und betrieben vom ITZBund; der Bund plant die EUDI-Wallet als weiteren Weg der Anmeldung.\n- **Anwendungen** ({{fact:score.layer.applications}}): Die Bundesdruckerei hat das Portal gebaut, und das ITZBund betreibt es, laut einer einige Jahre alten Antwort der Bundesregierung.\n- **Zugang** ({{fact:score.layer.access}}): die Website verwaltung.bund.de.\n\nDer niedrigste unverzichtbare Baustein ist {{fact:weakest.block}} auf {{fact:weakest.level}}, vorläufig: Sein Hersteller ist nicht ermittelt."
    }
   }
  }
 ]
};
})();
