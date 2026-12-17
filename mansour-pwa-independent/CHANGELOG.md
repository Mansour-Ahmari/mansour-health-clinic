# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden hier dokumentiert.
Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
Versionierung nach [Semantic Versioning](https://semver.org/lang/de/).

## [1.2.0] – 2026-12-15

### Geändert
- Im Bereich „Geschäftsführung & Kontakt“ ersetzt die neue Visitenkarte von
  Mansour Ahmari die bisherige QR-/Ausweis-Karte (Datei `qr-mansour.jpeg`
  entfernt, neu: `assets/visitenkarte-mansour.jpg`)
- Persische Ansicht: WhatsApp-Nummer wird jetzt als ۰۹۱۸۹۵۵۵۳۹۸ angezeigt
  (zuvor „+۹۸ ۹۱۸ ۹۵۵ ۵۳۹۸“); der WhatsApp-Link bleibt unverändert
- Service-Worker-Cache auf `mhc-v3` erhöht, damit die neue Karte sofort geladen wird

## [1.1.0] – 2026-08-21

### Hinzugefügt
- QR-Karte (Bewertung/Zufriedenheitsumfrage der Bürger) im Bereich
  „Geschäftsführung & Kontakt“, platziert zwischen Logo und Kontaktdaten
  (E-Mail, WhatsApp)
- Automatische Umwandlung der WhatsApp-Rufnummer in persische Ziffern,
  wenn die App-Sprache auf فارسی eingestellt ist (Anzeige „+۹۸ ۹۱۸ ۹۵۵ ۵۳۹۸“
  statt „+98 918 955 5398“); der eigentliche WhatsApp-Link bleibt technisch
  unverändert

## [1.0.1] – 2026-07-01

### Hinzugefügt
- `README.md` mit Installations-, Ausführungs- und Deployment-Anleitung
- `.gitignore` für Versionskontroll-Hygiene
- `"version"`-Feld im `manifest.webmanifest`
- Dieses Changelog

### Hinweise
- Rein dokumentarische / projektstrukturelle Ergänzungen; keine Änderungen an
  App-Logik, Inhalten oder Design.

## [1.0.0] – 2026-06-21

### Hinzugefügt
- Erste Veröffentlichung der Mansour Health Clinic PWA
- Mehrsprachiger Medikamenten-Ratgeber: Deutsch, English, فارسی (mit RTL)
- 31 Medikamente in 12 Kategorien mit Wirkung, Anwendung, Nebenwirkungen,
  Warnhinweisen, Gegenanzeigen, Wechselwirkungen, Lagerung, FAQ und Quellen
- Volltextsuche und Kategoriefilter
- PWA-Funktionalität: installierbar, Offline-Nutzung via Service Worker
- Security-Header (CSP, nosniff, Referrer-Policy) und Netlify-Konfiguration
- Medizinischer Disclaimer, Über-Seite, Kontakt- und Impressumsbereich

[1.1.0]: https://example.com/releases/1.1.0
[1.0.1]: https://example.com/releases/1.0.1
[1.0.0]: https://example.com/releases/1.0.0
