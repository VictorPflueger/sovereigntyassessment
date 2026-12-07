/* Pre-run assessment of FIT-Connect (hand-authored, as of 2026-11-27): a recorded event stream that the
 * simulation player replays offline (js/simulation.js), through the same tool executors as the live agent.
 * Every quote is listed with its URL, title and read date in research/fit-connect.md; tools/check-runs.mjs
 * checks this file under section 8 of the brief and sets each quote's verified flag from those notes.
 * Model-written texts are { en, de } with the same placeholders; quotes stay in their own language.
 * A script, not JSON, because the page's security policy allows no fetch from its own origin.
 */
(function () {
  "use strict";
  var runs = window.SA_RUNS || (window.SA_RUNS = {});
  runs["fit-connect"] = {
 "id": "fit-connect",
 "entry_id": "fit-connect",
 "source": "hand_authored",
 "as_of": "2026-12-07",
 "method_version": "1.0",
 "query": "FIT-Connect",
 "steps": [
  {
   "say": {
    "en": "I look FIT-Connect up in the prototype's catalogue of services and read its own documentation first.",
    "de": "Ich schlage FIT-Connect im Dienstekatalog des Prototyps nach und lese zuerst die eigene Dokumentation."
   }
  },
  {
   "tool": "cat_lookup",
   "input": {
    "query": "FIT-Connect"
   }
  },
  {
   "fetch": {
    "url": "https://docs.fitko.de/fit-connect/docs/intro/",
    "title": "Einführung in FIT-Connect | FIT-Connect"
   }
  },
  {
   "fetch": {
    "url": "https://docs.fitko.de/fit-connect/docs/faq/",
    "title": "FAQ | FIT-Connect"
   }
  },
  {
   "tool": "rec_profile",
   "input": {
    "names": [
     "FIT-Connect"
    ],
    "category": "base_service",
    "what": {
     "en": "A base infrastructure for submitting applications for administrative services digitally and routing them to the responsible authority.",
     "de": "Eine Basisinfrastruktur, über die Anträge auf Verwaltungsleistungen digital eingereicht und an die zuständige Behörde weitergeleitet werden."
    },
    "how": {
     "en": "Online services hand over application data to the delivery service through an interface; the receiving authority's system collects them there. An authentication server with a self-service portal manages access.",
     "de": "Onlinedienste übergeben Antragsdaten über eine Schnittstelle an den Zustelldienst; das System der empfangenden Behörde holt sie dort ab. Ein Authentifizierungsserver mit Self-Service-Portal regelt den Zugang."
    },
    "owner": {
     "name": "IT-Planungsrat",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "status": {
     "en": "In production; developed and operated by the FITKO on behalf of the IT-Planungsrat.",
     "de": "In Produktion; im Auftrag des IT-Planungsrats von der FITKO entwickelt und betrieben."
    },
    "governance": {
     "en": "The IT-Planungsrat of the Federation and the federal states commissions FIT-Connect.",
     "de": "Der IT-Planungsrat von Bund und Ländern beauftragt FIT-Connect."
    },
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/intro/",
      "title": "Einführung in FIT-Connect | FIT-Connect",
      "quote": "FIT-Connect wird im Auftrag des IT-Planungsrats von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.",
      "lang": "de",
      "supports": [
       "owner",
       "operator",
       "status",
       "governance"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/intro/",
      "title": "Einführung in FIT-Connect | FIT-Connect",
      "quote": "FIT-Connect ist eine Basisinfrastruktur-Komponente der Verwaltungsdigitalisierung in Deutschland.",
      "lang": "de",
      "supports": [
       "what"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Der Zustelldienst wird vom Landesbetrieb IT.Niedersachsen im Rechenzentrum von Dataport betrieben.",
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
    "en": "Infrastructure: the FAQ names the data centres of the two production servers. I check who runs them and where.",
    "de": "Infrastruktur: Die FAQ nennt die Rechenzentren der beiden Server im laufenden Betrieb. Ich prüfe, wer sie betreibt und wo."
   }
  },
  {
   "search": {
    "query": "Dataport Rechenzentrum Anstalt des öffentlichen Rechts Standort",
    "results": [
     {
      "url": "https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html",
      "title": "dataport konsolidiert 5 rechenzentren"
     },
     {
      "url": "https://ted.europa.eu/de/notice/62427-2025/pdf",
      "title": "ted.europa.eu"
     },
     {
      "url": "https://www.landtag.ltsh.de/infothek/wahl19/drucks/01900/drucksache-19-01934.pdf",
      "title": "drucksache 19 01934"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html",
    "title": "Ziel: PUE-Wert von 1,4: Dataport konsolidiert 5 Rechenzentren | CIO DE"
   }
  },
  {
   "search": {
    "query": "Dataport AöR Twin Data Center Hamburg Norderstedt Rechenzentren der Verwaltung",
    "results": [
     {
      "url": "https://www.dataport.de/pressemitteilung/buergermeister-peter-tschentscher-besucht-rechenzentrum-von-dataport/",
      "title": "Bürgermeister Peter Tschentscher besucht Rechenzentrum von Dataport"
     },
     {
      "url": "https://www.datacenter-insider.de/das-dataport-rechenzentrum-zieht-um-und-der-betrieb-laeuft-a-522395/",
      "title": "Das Dataport-Rechenzentrum zieht um und der Betrieb läuft"
     },
     {
      "url": "https://www.stadt-und-werk.de/k21-meldungen/rechenzentren-auf-hoechstem-niveau/",
      "title": "Rechenzentren auf höchstem Niveau - stadt+werk online"
     },
     {
      "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
      "title": "Dataport"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
    "title": "Dataport – Hamburgs zentraler IT-Dienstleister"
   }
  },
  {
   "search": {
    "query": "Global Access Internet Services GmbH Rechenzentrum München Impressum",
    "results": [
     {
      "url": "https://www.connect-professional.de/anbieterkompass/global-access-internet-services-gmbh.8908004/index.html",
      "title": "Company Icon"
     },
     {
      "url": "https://bayern-international.de/en/company-database/company-details/global-access-internet-services-gmbh-9346",
      "title": "Global Access Internet Services GmbH"
     },
     {
      "url": "https://www.peeringdb.com/net/1469",
      "title": "Global Access Internet Services GmbH"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://www.connect-professional.de/anbieterkompass/global-access-internet-services-gmbh.8908004/index.html",
    "title": "Global Access Internet Services GmbH (connect professional, Anbieterkompass)"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "infrastructure",
    "name": {
     "en": "Data centre of the delivery service",
     "de": "Rechenzentrum des Zustelldienstes"
    },
    "short": {
     "en": "Delivery service data centre",
     "de": "Rechenzentrum Zustelldienst"
    },
    "role": {
     "en": "Hosts the delivery service, through which every application passes.",
     "de": "Beherbergt den Zustelldienst, über den jeder Antrag läuft."
    },
    "note": {
     "en": "Dataport is a public-law IT provider of several federal states. Its data centre, the Twin Data Center, has a site in Hamburg, according to a newer page of the City of Hamburg; a trade report from long before FIT-Connect names Hamburg and Norderstedt as its sites.",
     "de": "Dataport ist ein IT-Dienstleister mehrerer Länder in öffentlich-rechtlicher Form. Sein Rechenzentrum, das Twin Data Center, hat einen Standort in Hamburg, laut einer neueren Seite der Stadt Hamburg; ein Fachbericht, der lange vor FIT-Connect erschien, nennt Hamburg und Norderstedt als Standorte."
    },
    "criticality": "critical",
    "tech": {
     "name": "Dataport AöR",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Dataport AöR",
     "country": "DE",
     "parent": null
    },
    "hosting": "EU",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Der Zustelldienst wird vom Landesbetrieb IT.Niedersachsen im Rechenzentrum von Dataport betrieben.",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html",
      "title": "Ziel: PUE-Wert von 1,4: Dataport konsolidiert 5 Rechenzentren | CIO DE",
      "quote": "Die 2004 gegründete Anstalt des öffentlichen Rechts ist IT-Dienstleister der öffentlichen Verwaltung",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html",
      "title": "Ziel: PUE-Wert von 1,4: Dataport konsolidiert 5 Rechenzentren | CIO DE",
      "quote": "Die Standorte liegen in Hamburg und im schleswig-holsteinischen Norderstedt direkt an der Hamburger Stadtgrenze.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
      "title": "Dataport – Hamburgs zentraler IT-Dienstleister",
      "quote": "Basis dafür ist ein leistungsfähiges, flexibles und sicheres Rechenzentrum – das Twin Data Center.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
      "title": "Dataport – Hamburgs zentraler IT-Dienstleister",
      "quote": "Der Hamburger Rechenzentrumsstandort hat dafür den Blauen Engel erhalten.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "infrastructure",
    "name": {
     "en": "Data centre of the authentication server",
     "de": "Rechenzentrum des Authentifizierungsservers"
    },
    "short": {
     "en": "Global Access data centre",
     "de": "Rechenzentrum Global Access"
    },
    "role": {
     "en": "Hosts the authentication server with the self-service portal and the OAuth server.",
     "de": "Beherbergt den Authentifizierungsserver mit Self-Service-Portal und OAuth-Server."
    },
    "note": {
     "en": "Global Access Internet Services GmbH has its address in Munich; the data centre's own location is not stated in the sources read.",
     "de": "Die Global Access Internet Services GmbH hat ihre Anschrift in München; der Standort des Rechenzentrums selbst steht nicht in den gelesenen Quellen."
    },
    "criticality": "critical",
    "tech": {
     "name": "Global Access Internet Services GmbH",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Global Access Internet Services GmbH",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Der Authentifizierungsserver mit dem Self-Service-Portal und dem OAuth-Server befindet sich im Rechenzentrum von Global Access.",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.connect-professional.de/anbieterkompass/global-access-internet-services-gmbh.8908004/index.html",
      "title": "Global Access Internet Services GmbH (connect professional, Anbieterkompass)",
      "quote": "Potsdamer Str. 3, 80802 München - Deutschland",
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
    "en": "Development and operations: the FITKO develops and runs FIT-Connect on behalf of the IT-Planungsrat.",
    "de": "Entwicklung und Betrieb: Die FITKO entwickelt und betreibt FIT-Connect im Auftrag des IT-Planungsrats."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "devsecops",
    "name": {
     "en": "Development and operation by the FITKO",
     "de": "Entwicklung und Betrieb durch die FITKO"
    },
    "short": {
     "en": "Development (FITKO)",
     "de": "Entwicklung (FITKO)"
    },
    "role": {
     "en": "Develops FIT-Connect and runs its technical infrastructure.",
     "de": "Entwickelt FIT-Connect und betreibt die technische Infrastruktur."
    },
    "criticality": "critical",
    "tech": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/intro/",
      "title": "Einführung in FIT-Connect | FIT-Connect",
      "quote": "FIT-Connect wird im Auftrag des IT-Planungsrats von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Die technische Infrastruktur wird betrieben durch die FITKO.",
      "lang": "de",
      "supports": [
       "operator"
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
    "en": "Platform: the delivery service carries the submissions; the authentication server controls access.",
    "de": "Plattform: Der Zustelldienst trägt die Einreichungen; der Authentifizierungsserver regelt den Zugang."
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "platform",
    "name": {
     "en": "Delivery service",
     "de": "Zustelldienst"
    },
    "role": {
     "en": "Receives the application data from online services and holds them for the receiving authority.",
     "de": "Nimmt die Antragsdaten der Onlinedienste an und hält sie für die empfangende Behörde bereit."
    },
    "criticality": "critical",
    "tech": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Landesbetrieb IT.Niedersachsen",
     "country": "DE",
     "parent": null
    },
    "hosting": "EU",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/intro/",
      "title": "Einführung in FIT-Connect | FIT-Connect",
      "quote": "FIT-Connect wird im Auftrag des IT-Planungsrats von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.",
      "lang": "de",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Der Zustelldienst wird vom Landesbetrieb IT.Niedersachsen im Rechenzentrum von Dataport betrieben.",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.cio.de/article/3666246/dataport-konsolidiert-5-rechenzentren.html",
      "title": "Ziel: PUE-Wert von 1,4: Dataport konsolidiert 5 Rechenzentren | CIO DE",
      "quote": "Die Standorte liegen in Hamburg und im schleswig-holsteinischen Norderstedt direkt an der Hamburger Stadtgrenze.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
      "title": "Dataport – Hamburgs zentraler IT-Dienstleister",
      "quote": "Basis dafür ist ein leistungsfähiges, flexibles und sicheres Rechenzentrum – das Twin Data Center.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     },
     {
      "url": "https://digital.hamburg.de/digitale-stadt/dataport-hamburgs-zentraler-it-dienstleister-644538",
      "title": "Dataport – Hamburgs zentraler IT-Dienstleister",
      "quote": "Der Hamburger Rechenzentrumsstandort hat dafür den Blauen Engel erhalten.",
      "lang": "de",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-11-20"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "platform",
    "name": {
     "en": "Authentication server and self-service portal",
     "de": "Authentifizierungsserver und Self-Service-Portal"
    },
    "short": {
     "en": "Authentication server",
     "de": "Authentifizierungsserver"
    },
    "role": {
     "en": "Grants online services and authorities access to FIT-Connect.",
     "de": "Gewährt Onlinediensten und Behörden den Zugang zu FIT-Connect."
    },
    "note": {
     "en": "Which software it runs on, and who makes it, is not stated in the sources read.",
     "de": "Auf welcher Software er läuft und wer sie herstellt, steht nicht in den gelesenen Quellen."
    },
    "criticality": "important",
    "tech": {
     "name": "unknown",
     "country": "UNKNOWN",
     "parent": null
    },
    "operator": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Die technische Infrastruktur wird betrieben durch die FITKO.",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/faq/",
      "title": "FAQ | FIT-Connect",
      "quote": "Der Authentifizierungsserver mit dem Self-Service-Portal und dem OAuth-Server befindet sich im Rechenzentrum von Global Access.",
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
   "say": {
    "en": "Base services: the FITKO's status report on FIT-Connect names the administration directory (DVDV), whose data the routing service reads, and the Verwaltungs-PKI, whose certificates secure the transmission. I read who makes and runs them.",
    "de": "Basisdienste: Der Sachstandsbericht der FITKO zu FIT-Connect nennt das Verzeichnis der Verwaltung (DVDV), auf dessen Daten der Routingdienst zugreift, und die Verwaltungs-PKI, deren Zertifikate die Übertragung absichern. Ich lese, wer sie herstellt und betreibt."
   }
  },
  {
   "fetch": {
    "url": "https://www.fitko.de/fileadmin/fitko/projektmanagement/fit-connect/20211021_Sachstandsbericht-FIT-Connect_Langfassung_V1.1.pdf",
    "title": "Sachstandsbericht FIT-Connect, Langfassung V1.1 (FITKO, Stand 20.10.2021)",
    "pdf": true
   }
  },
  {
   "fetch": {
    "url": "https://docs.fitko.de/dvdv/assets/files/DVDVVerfahrensbeschreibung_V2.2-55aae9135f2bb386657cfd74a07e7e6f.pdf",
    "title": "DVDV-Verfahrensbeschreibung, Version 2.02 (Stand 26.03.2024)",
    "pdf": true
   }
  },
  {
   "fetch": {
    "url": "https://ted.europa.eu/de/notice/426387-2025/pdf",
    "title": "Pflege und Weiterentwicklung des Deutschen Verwaltungsdiensteverzeichnisses (TED, Bekanntmachung 426387-2025)",
    "pdf": true
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "base_service",
    "name": {
     "en": "Administration directory (DVDV)",
     "de": "Verzeichnis der Verwaltung (DVDV)"
    },
    "short": {
     "en": "Administration directory",
     "de": "Verzeichnis der Verwaltung"
    },
    "role": {
     "en": "FIT-Connect's routing service reads its data to find where an application goes.",
     "de": "Der Routingdienst von FIT-Connect greift auf seine Daten zu, um zu finden, wohin ein Antrag geht."
    },
    "note": {
     "en": "The directory's procedure description names Governikus in Bremen and Dataport as the contractors that maintain and develop its software, and the ITZBund as the operator of its central component; a FITKO tender for its upkeep names the ITZBund as its operator too. Where it runs is not stated in the sources read.",
     "de": "Die Verfahrensbeschreibung des Verzeichnisses nennt Governikus in Bremen und Dataport als Auftragnehmer, die seine Software pflegen und weiterentwickeln, und das ITZBund als Betreiber seiner zentralen Komponente; auch eine Ausschreibung der FITKO für seine Pflege nennt das ITZBund als Betreiber. Wo es läuft, steht nicht in den gelesenen Quellen."
    },
    "criticality": "important",
    "tech": {
     "name": "Governikus GmbH & Co. KG and Dataport AöR",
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
      "url": "https://www.fitko.de/fileadmin/fitko/projektmanagement/fit-connect/20211021_Sachstandsbericht-FIT-Connect_Langfassung_V1.1.pdf",
      "title": "Sachstandsbericht FIT-Connect, Langfassung V1.1 (FITKO, Stand 20.10.2021)",
      "quote": "Der Routingdienst stellt die Routing API bereit und greift hierfür auf die Datenbestände des DVDV und des Portalverbund Online Gateways zu.",
      "lang": "de",
      "supports": [
       "role"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/dvdv/assets/files/DVDVVerfahrensbeschreibung_V2.2-55aae9135f2bb386657cfd74a07e7e6f.pdf",
      "title": "DVDV-Verfahrensbeschreibung, Version 2.02 (Stand 26.03.2024)",
      "quote": "Auftragnehmer im DVDV-Kontext sind derzeit die Governikus GmbH & Co. KG in Bremen sowie die Dataport AöR",
      "lang": "de",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/dvdv/assets/files/DVDVVerfahrensbeschreibung_V2.2-55aae9135f2bb386657cfd74a07e7e6f.pdf",
      "title": "DVDV-Verfahrensbeschreibung, Version 2.02 (Stand 26.03.2024)",
      "quote": "Die Auftragnehmer sind für die Pflege und Weiterentwicklung der Software der DVDV-Komponenten zuständig.",
      "lang": "de",
      "supports": [
       "tech"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/dvdv/assets/files/DVDVVerfahrensbeschreibung_V2.2-55aae9135f2bb386657cfd74a07e7e6f.pdf",
      "title": "DVDV-Verfahrensbeschreibung, Version 2.02 (Stand 26.03.2024)",
      "quote": "Die wichtigste Komponente des DVDV ist der zentrale DVDV-Bundesmaster, der vom ITZBund betrieben wird.",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://ted.europa.eu/de/notice/426387-2025/pdf",
      "title": "Pflege und Weiterentwicklung des Deutschen Verwaltungsdiensteverzeichnisses (TED, Bekanntmachung 426387-2025)",
      "quote": "IT-Sicherheitskonzept des ITZBund als Betreiber von DVDV",
      "lang": "de",
      "supports": [
       "operator"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     }
    ],
    "confidence": "high"
   }
  },
  {
   "fetch": {
    "url": "https://docs.fitko.de/fit-connect/docs/organisation-tasks/certificates/",
    "title": "Zertifikate beantragen | FIT-Connect"
   }
  },
  {
   "fetch": {
    "url": "https://telesec.de/en",
    "title": "HOME » Telekom Trust Center"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "base_service",
    "name": {
     "en": "Certificates of the Verwaltungs-PKI",
     "de": "Zertifikate der Verwaltungs-PKI"
    },
    "short": {
     "en": "Verwaltungs-PKI certificates",
     "de": "Zertifikate der Verwaltungs-PKI"
    },
    "role": {
     "en": "Its certificates secure the encrypted transmission in FIT-Connect; authorities should apply for one.",
     "de": "Ihre Zertifikate sichern die verschlüsselte Übertragung in FIT-Connect ab; Behörden sollen eines beantragen."
    },
    "note": {
     "en": "According to FIT-Connect's documentation, authorities get these certificates from the trust center of Telekom Security, a Deutsche Telekom company that runs it in Germany. Who makes the software behind them is not stated in the sources read.",
     "de": "Laut der Dokumentation von FIT-Connect erhalten Behörden diese Zertifikate vom Trust Center der Telekom Security, einem Unternehmen der Deutschen Telekom, das es in Deutschland betreibt. Wer die Software dahinter herstellt, steht nicht in den gelesenen Quellen."
    },
    "criticality": "important",
    "tech": {
     "name": "unknown",
     "country": "UNKNOWN",
     "parent": null
    },
    "operator": {
     "name": "Deutsche Telekom Security GmbH",
     "country": "DE",
     "parent": {
      "name": "Deutsche Telekom AG",
      "country": "DE"
     }
    },
    "hosting": "UNKNOWN",
    "licence": "unknown",
    "exit": "unknown",
    "evidence": [
     {
      "url": "https://www.fitko.de/fileadmin/fitko/projektmanagement/fit-connect/20211021_Sachstandsbericht-FIT-Connect_Langfassung_V1.1.pdf",
      "title": "Sachstandsbericht FIT-Connect, Langfassung V1.1 (FITKO, Stand 20.10.2021)",
      "quote": "Zur Absicherung der verschlüsselten Übertragung werden in FIT-Connect Zertifikate aus der Verwaltungs-PKI (V-PKI) eingesetzt.",
      "lang": "de",
      "supports": [
       "role"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/organisation-tasks/certificates/",
      "title": "Zertifikate beantragen | FIT-Connect",
      "quote": "Die Verwaltungs-PKI stellt Zertifikate für Behörden aus.",
      "lang": "de",
      "supports": [
       "role"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/organisation-tasks/certificates/",
      "title": "Zertifikate beantragen | FIT-Connect",
      "quote": "Sie sollten für Ihre Behörde ein Zertifikat der Verwaltungs-PKI beantragen.",
      "lang": "de",
      "supports": [
       "role"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://docs.fitko.de/fit-connect/docs/organisation-tasks/certificates/",
      "title": "Zertifikate beantragen | FIT-Connect",
      "quote": "Sie erhalten Zertifikate für die Verwaltung vom Trust Center der Telekom Security, einer Tochtergesellschaft der Deutschen Telekom.",
      "lang": "de",
      "supports": [
       "operator",
       "operator.parent"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     },
     {
      "url": "https://telesec.de/en",
      "title": "HOME » Telekom Trust Center",
      "quote": "Deutsche Telekom operates the first Trust Center in Germany (since 1994, now operated by Deutsche Telekom Security GmbH).",
      "lang": "en",
      "supports": [
       "operator",
       "operator.parent"
      ],
      "verified": true,
      "read_on": "2026-12-07"
     }
    ],
    "confidence": "medium"
   }
  },
  {
   "say": {
    "en": "Applications: FIT-Connect's own software, and the licence of its Java SDK.",
    "de": "Anwendungen: die eigene Software von FIT-Connect und die Lizenz ihres Java-SDK."
   }
  },
  {
   "fetch": {
    "url": "https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client",
    "title": "Maven Central: dev.fitko.fitconnect:sdk-client"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "applications",
    "name": {
     "en": "FIT-Connect software",
     "de": "FIT-Connect-Software"
    },
    "role": {
     "en": "The service's own software: the delivery service's interface and the SDKs for connected systems.",
     "de": "Die eigene Software des Dienstes: die Schnittstelle des Zustelldienstes und die SDKs für angebundene Systeme."
    },
    "note": {
     "en": "The Java SDK names the EUPL among its licences; its source is published on the FITKO's own GitLab.",
     "de": "Das Java-SDK nennt die EUPL unter seinen Lizenzen; sein Quellcode liegt im eigenen GitLab der FITKO."
    },
    "criticality": "critical",
    "tech": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "operator": {
     "name": "Föderale IT-Kooperation (FITKO)",
     "country": "DE",
     "parent": null
    },
    "hosting": "UNKNOWN",
    "licence": "open_source",
    "exit": "easy",
    "evidence": [
     {
      "url": "https://docs.fitko.de/fit-connect/docs/intro/",
      "title": "Einführung in FIT-Connect | FIT-Connect",
      "quote": "FIT-Connect wird im Auftrag des IT-Planungsrats von der Föderalen IT-Kooperation (FITKO) entwickelt und betrieben.",
      "lang": "de",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client",
      "title": "Maven Central: dev.fitko.fitconnect:sdk-client",
      "quote": "EUPL-1.2",
      "lang": "en",
      "supports": [
       "licence"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client",
      "title": "Maven Central: dev.fitko.fitconnect:sdk-client",
      "quote": "https://git.fitko.de/fit-connect/java-sdk",
      "lang": "en",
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
    "en": "Access: connected systems use the SDKs. I check where developers get them.",
    "de": "Zugang: Angebundene Systeme nutzen die SDKs. Ich prüfe, woher Entwickler sie beziehen."
   }
  },
  {
   "fetch": {
    "url": "https://docs.fitko.de/fit-connect/assets/files/FITConnect_Onepager-1a613eda6435943cc90f0b214bc7321f.pdf",
    "title": "FIT-Connect Onepager (FITKO)",
    "pdf": true
   }
  },
  {
   "search": {
    "query": "Sonatype Maven Central company headquarters",
    "results": [
     {
      "url": "https://sonatype.com/about",
      "title": "About Sonatype"
     },
     {
      "url": "https://www.sonatype.com/blog/2010/09/sonatype-headquarters-moves-to-maryland?hs_amp=true",
      "title": "News and Notes from the Makers of Nexus | Sonatype Blog"
     },
     {
      "url": "https://www.cbinsights.com/company/sonatype",
      "title": "www.cbinsights.com"
     }
    ]
   }
  },
  {
   "fetch": {
    "url": "https://sonatype.com/about",
    "title": "About Sonatype | Our Company & Mission | Sonatype"
   }
  },
  {
   "fetch": {
    "url": "https://www.sonatype.com/blog/2010/09/sonatype-headquarters-moves-to-maryland?hs_amp=true",
    "title": "Sonatype Relocates Headquarters to Maryland"
   }
  },
  {
   "fetch": {
    "url": "https://central.sonatype.org/pages/about/",
    "title": "About - Documentation"
   }
  },
  {
   "tool": "rec_block",
   "input": {
    "layer": "access",
    "name": {
     "en": "Java SDK distribution through Maven Central",
     "de": "Verteilung des Java-SDK über Maven Central"
    },
    "short": {
     "en": "Java SDK through Maven Central",
     "de": "Java-SDK über Maven Central"
    },
    "role": {
     "en": "Delivers the Java SDK, with which systems connect to FIT-Connect, to developers.",
     "de": "Liefert Entwicklern das Java-SDK, mit dem Systeme an FIT-Connect angebunden werden."
    },
    "note": {
     "en": "Maven Central is maintained by Sonatype, which moved its headquarters to Maryland, so the package registry counts as made and run by Sonatype (the rule for a block built from a named product). Sonatype describes it as servers running in North America and Europe, so it is not hosted in the EU alone and counts as hosted outside the EU. Under which licence it runs is not stated in the sources read.",
     "de": "Maven Central wird von Sonatype betreut, das seinen Hauptsitz nach Maryland verlegt hat; das Paketverzeichnis (Registry) gilt daher als von Sonatype hergestellt und betrieben (die Regel für einen Baustein aus einem benannten Produkt). Sonatype beschreibt es als Server in Nordamerika und Europa; es wird also nicht allein in der EU gehostet und gilt als außerhalb der EU gehostet. Unter welcher Lizenz es läuft, steht nicht in den gelesenen Quellen."
    },
    "criticality": "important",
    "tech": {
     "name": "Sonatype, Inc.",
     "country": "US",
     "parent": null
    },
    "operator": {
     "name": "Sonatype, Inc.",
     "country": "US",
     "parent": null
    },
    "hosting": "NON_EU",
    "licence": "unknown",
    "exit": "easy",
    "evidence": [
     {
      "url": "https://sonatype.com/about",
      "title": "About Sonatype | Our Company & Mission | Sonatype",
      "quote": "As the maintainers of Maven Central and creators of Nexus Repository",
      "lang": "en",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://www.sonatype.com/blog/2010/09/sonatype-headquarters-moves-to-maryland?hs_amp=true",
      "title": "Sonatype Relocates Headquarters to Maryland",
      "quote": "With Jackson coming on board, Sonatype moves its headquarters from Silicon Valley to Maryland.",
      "lang": "en",
      "supports": [
       "tech",
       "operator"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client",
      "title": "Maven Central: dev.fitko.fitconnect:sdk-client",
      "quote": "https://git.fitko.de/fit-connect/java-sdk",
      "lang": "en",
      "supports": [
       "exit"
      ],
      "verified": true,
      "read_on": "2026-11-19"
     },
     {
      "url": "https://central.sonatype.org/pages/about/",
      "title": "About - Documentation",
      "quote": "a geographically distributed collection of dedicated servers running in North America and Europe",
      "lang": "en",
      "supports": [
       "hosting"
      ],
      "verified": true,
      "read_on": "2026-12-07"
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
    "en": "Every layer has blocks or a status. The access layer scores {{fact:score.layer.access}}: the SDK reaches developers through a package registry run from the United States.",
    "de": "Jede Ebene hat Bausteine oder einen Status. Die Zugangsebene erreicht {{fact:score.layer.access}}: Das SDK erreicht Entwickler über ein Paketverzeichnis (Registry), das aus den USA betrieben wird."
   }
  },
  {
   "tool": "ui_request_review",
   "input": {
    "summary": {
     "en": "Nine building blocks. The overall score is {{fact:score.overall}}, indicative. Evidence covers all six layers; maker and operator are both evidenced for seven of the nine blocks. All five essential blocks stand at {{fact:weakest.level}}. The lowest level, {{fact:seal.B-09}}, sits in the SDK's distribution through Maven Central, which is not essential; no source read names who makes the software of the authentication server or of the Verwaltungs-PKI, so their levels are provisional. Please check, correct or confirm.",
     "de": "Neun Bausteine. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für alle sechs Ebenen; bei sieben der neun Bausteine sind Hersteller und Betreiber belegt. Alle fünf unverzichtbaren Bausteine stehen auf {{fact:weakest.level}}. Die niedrigste Stufe, {{fact:seal.B-09}}, liegt bei der Verteilung des SDK über Maven Central, die nicht unverzichtbar ist; wer die Software des Authentifizierungsservers und der Verwaltungs-PKI herstellt, nennt keine gelesene Quelle, daher sind ihre Stufen vorläufig. Bitte prüfen, korrigieren oder bestätigen Sie."
    },
    "focus": [
     "B-09",
     "B-05",
     "B-07"
    ]
   }
  },
  {
   "say": {
    "en": "For the SDK's distribution I look for what public sources name as alternatives: starting points for research, not a recommendation.",
    "de": "Für die Verteilung des SDK suche ich, was öffentliche Quellen als Alternativen nennen: Ansatzpunkte für die Recherche, keine Empfehlung."
   }
  },
  {
   "fetch": {
    "url": "https://github.com/dzikoysk/reposilite",
    "title": "GitHub - dzikoysk/reposilite: Lightweight and easy-to-use repository management software"
   }
  },
  {
   "tool": "eng_whatif",
   "input": {
    "lever_id": "L1",
    "changes": [
     {
      "block_id": "B-09",
      "run_by": "DE",
      "hosting": "EU"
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
       "en": "Java SDK through Maven Central: distribute it from a package registry run in Germany and hosted in the EU",
       "de": "Java-SDK über Maven Central: aus einem Paketverzeichnis (Registry) verteilen, das in Deutschland betrieben und in der EU gehostet wird"
      },
      "assumption": {
       "en": "The package registry would run the same software, made by Sonatype, only run in Germany and hosted in the EU.",
       "de": "Das Paketverzeichnis liefe mit derselben Software von Sonatype, nur in Deutschland betrieben und in der EU gehostet."
      },
      "rationale": {
       "en": "The SDK's source code already lives on a code platform its operator runs itself, so a package registry run in Germany is a known path. With it the overall score would be {{fact:whatif.L1.overall}}.",
       "de": "Der Quellcode des SDK liegt bereits auf einer Code-Plattform, die sein Betreiber selbst betreibt; ein Paketverzeichnis mit Betrieb in Deutschland ist daher ein bekannter Weg. Damit läge der Gesamtwert bei {{fact:whatif.L1.overall}}."
      },
      "changes": [
       {
        "block_id": "B-09",
        "run_by": "DE",
        "hosting": "EU"
       }
      ],
      "evidence": [
       {
        "url": "https://central.sonatype.com/artifact/dev.fitko.fitconnect/sdk-client",
        "title": "Maven Central: dev.fitko.fitconnect:sdk-client",
        "quote": "https://git.fitko.de/fit-connect/java-sdk",
        "lang": "en",
        "supports": [
         "alternative"
        ],
        "verified": true,
        "read_on": "2026-11-19"
       }
      ]
     }
    ],
    "starting_points": [
     {
      "block_id": "B-09",
      "name": "Reposilite",
      "note": {
       "en": "A self-hosted repository manager for Maven artifacts, under an open-source licence.",
       "de": "Ein selbst betriebener Repository-Manager für Maven-Artefakte unter einer Open-Source-Lizenz."
      },
      "evidence": [
       {
        "url": "https://github.com/dzikoysk/reposilite",
        "title": "GitHub - dzikoysk/reposilite: Lightweight and easy-to-use repository management software",
        "quote": "This is a simple, extensible and scalable self-hosted solution that replaces managers like Nexus, Archiva or Artifactory",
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
     "en": "# FIT-Connect: findings\n\nFIT-Connect, the base infrastructure for submitting applications for administrative services, is developed and operated by the FITKO on behalf of the IT-Planungsrat. Its overall score is {{fact:score.overall}}, indicative. Evidence covers all six layers; maker and operator are both evidenced for seven of the nine blocks.\n\n- **Infrastructure** ({{fact:score.layer.infrastructure}}): according to the FIT-Connect FAQ, the delivery service runs in Dataport's data centre and the authentication server in the data centre of Global Access, both German providers.\n- **Development and operations** ({{fact:score.layer.devsecops}}): the FITKO develops FIT-Connect and runs its technical infrastructure.\n- **Platform** ({{fact:score.layer.platform}}): the delivery service is operated by IT.Niedersachsen; the software of the authentication server is not named in the sources read, so that block's level is provisional.\n- **Base services** ({{fact:score.layer.base_service}}): the FITKO's status report on FIT-Connect names the administration directory (DVDV), whose data the routing service reads, and the Verwaltungs-PKI, whose certificates secure the transmission. Governikus and Dataport maintain and develop the directory's software and the ITZBund runs it; authorities get the certificates from Telekom Security's trust center, and who makes the software behind them is not stated in the sources read, so that level is provisional.\n- **Applications** ({{fact:score.layer.applications}}): the Java SDK lists the EUPL among its licences.\n- **Access** ({{fact:score.layer.access}}): the Java SDK reaches developers through Maven Central, the package registry Sonatype maintains; Sonatype describes it as servers in North America and Europe, so it counts as hosted outside the EU.\n\nAll five essential blocks stand at {{fact:weakest.level}}. Lower levels sit outside the essential set: B-09 at {{fact:seal.B-09}}; B-05 and B-07 at {{fact:seal.B-05}}, provisional. Exclusive non-EU control of the essential blocks is {{fact:share.exclusive_non_eu}}: all five were checked, and none is run by a company outside the EU; outside the essential set, B-09 is run from outside the EU.",
     "de": "# FIT-Connect: Befunde\n\nFIT-Connect, die Basisinfrastruktur für das Einreichen von Anträgen auf Verwaltungsleistungen, wird im Auftrag des IT-Planungsrats von der FITKO entwickelt und betrieben. Der Gesamtwert ist {{fact:score.overall}}, indikativ. Belege gibt es für alle sechs Ebenen; bei sieben der neun Bausteine sind Hersteller und Betreiber belegt.\n\n- **Infrastruktur** ({{fact:score.layer.infrastructure}}): Laut der FAQ von FIT-Connect läuft der Zustelldienst im Rechenzentrum von Dataport und der Authentifizierungsserver im Rechenzentrum von Global Access, beides Anbieter aus Deutschland.\n- **Entwicklung und Betrieb** ({{fact:score.layer.devsecops}}): Die FITKO entwickelt FIT-Connect und betreibt die technische Infrastruktur.\n- **Plattform** ({{fact:score.layer.platform}}): Den Zustelldienst betreibt IT.Niedersachsen; die Software des Authentifizierungsservers nennen die gelesenen Quellen nicht, daher ist die Stufe dieses Bausteins vorläufig.\n- **Basisdienste** ({{fact:score.layer.base_service}}): Der Sachstandsbericht der FITKO zu FIT-Connect nennt das Verzeichnis der Verwaltung (DVDV), auf dessen Daten der Routingdienst zugreift, und die Verwaltungs-PKI, deren Zertifikate die Übertragung absichern. Governikus und Dataport pflegen und entwickeln die Software des Verzeichnisses, das ITZBund betreibt es; Behörden erhalten die Zertifikate vom Trust Center der Telekom Security, und wer die Software dahinter herstellt, steht nicht in den gelesenen Quellen, daher ist diese Stufe vorläufig.\n- **Anwendungen** ({{fact:score.layer.applications}}): Das Java-SDK nennt die EUPL unter seinen Lizenzen.\n- **Zugang** ({{fact:score.layer.access}}): Das Java-SDK erreicht Entwickler über Maven Central, das Paketverzeichnis (Registry), das Sonatype betreut; Sonatype beschreibt es als Server in Nordamerika und Europa, daher gilt es als außerhalb der EU gehostet.\n\nAlle fünf unverzichtbaren Bausteine stehen auf {{fact:weakest.level}}. Niedrigere Stufen liegen außerhalb der unverzichtbaren Bausteine: B-09 auf {{fact:seal.B-09}}; B-05 und B-07 auf {{fact:seal.B-05}}, vorläufig. Die exklusive Nicht-EU-Kontrolle der unverzichtbaren Bausteine beträgt {{fact:share.exclusive_non_eu}}: Alle fünf wurden geprüft, und keiner wird von einem Unternehmen außerhalb der EU betrieben; außerhalb der unverzichtbaren Bausteine wird B-09 von außerhalb der EU betrieben."
    }
   }
  }
 ]
};
})();
