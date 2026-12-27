# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden hier dokumentiert.
Format angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/),
Versionierung nach [Semantic Versioning](https://semver.org/lang/de/).

## [1.8.3] – 2026-12-27

### Entfernt
- Datenschutz: Abschnitt „Deine Rechte“ in allen drei Sprachen

## [1.8.2] – 2026-12-27

### Geändert
- Hinweis ergänzt: Beratung über WhatsApp und Telegram ist kostenlos
- Frühere fremde Highlight-Bilder aus dem Versionsverlauf entfernt

## [1.8.1] – 2026-12-27

### Geändert
- Highlights: sechs realistische, mit KI erstellte Bilder statt Grafiken, als KI-Bild gekennzeichnet
- Hinweis „Nicht kommerziell“ im Impressum, auf der Seite „Über die App“ und in der README

## [1.8.0] – 2026-12-27

### Hinzugefügt
- Impressum und Datenschutzerklärung auf Deutsch, Englisch und Farsi, erreichbar über Fußzeile und Menü

### Geändert
- Highlights: fremde Bilder und Texte durch eigene Grafiken und eigene Texte ersetzt
- Kategorie Antibiotika: neues Bild ohne Marken

## [1.7.1] – 2026-12-27

### Hinzugefügt
- Rechtehinweis „Alle Rechte vorbehalten“ in der Fußzeile (Deutsch, Englisch, Farsi), im Code, in der README
  und als Datei `LICENSE`

## [1.7.0] – 2026-12-27

### Hinzugefügt
- Highlights aus Social Media auf der Startseite: Kartenstapel mit Pfeilen, Wischen und Zeitlinie
  (automatischer Wechsel nach 6 Sekunden), Tippen öffnet den Beitrag auf dem ganzen Bildschirm
- Sechs Beiträge zu Migräne auf Deutsch, Englisch und Farsi, mit Einordnung, Warnhinweis und Quellen.
  Neue Beiträge kommen in `data/highlights.json`, Bilder in `assets/highlights/`

## [1.6.1] – 2026-12-27

### Behoben
- Aktuelle Neuigkeiten wechseln jetzt auf jedem Gerät automatisch, auch auf dem PC, wenn in
  Windows die Animationseffekte ausgeschaltet sind; Wischen geht auch mit der Maus

### Geändert
- Medikamentenkarten zeigen keinen langen Beschreibungstext mehr, der ganze Text steht nach dem Anklicken
- Titel und Texte der Neuigkeiten deutlich größer

### Entfernt
- Sprachleiste oben auf der Seite; die Sprache wird im Menü oder über das Weltkugel-Symbol gewählt

## [1.6.0] – 2026-12-27

### Hinzugefügt
- Alle Medikamententexte vollständig auf Deutsch und Farsi, auch Wirkstoffe, Pflanzennamen und Neuigkeiten
- Sprach-Umschalter Deutsch · English · فارسی oben auf jeder Seite: ein Tipp stellt die ganze App um

### Behoben
- Adress- und Kopfzeilen aus den PDF-Dateien der Behörde stehen nicht mehr im Text

## [1.5.1] – 2026-12-27

### Behoben
- Medikamentenliste passt auf Tablets und breiten Fenstern wieder in die Seitenbreite

## [1.5.0] – 2026-12-27

### Hinzugefügt
- Aktuelle Neuigkeiten als Slider: Pfeile links und rechts, Wischen und Zeitlinie
  mit automatischem Wechsel nach 6 Sekunden, Tippen auf die Linie hält an

## [1.4.1] – 2026-12-26

### Geändert
- Magen & Darm: Vonoprazan ersetzt Omeprazol und Pantoprazol

## [1.4.0] – 2026-12-26

### Hinzugefügt
- Recherche-Agent: prüft zweimal täglich EMA und FDA, ergänzt und aktualisiert
  Medikamente in allen 11 Kategorien, mit Quelle, Datum und frei lizenzierten Bildern
- „Aktuelle Neuigkeiten“ auf der Startseite und als eigene Seite
- Dosis-Kontrolle: weicht die deutsche Fassung der Behörde von der englischen ab,
  zeigt die App das englische Original
- Telegram neben WhatsApp

### Geändert
- App und Daten aktualisieren sich bei jedem Öffnen selbst, offline erscheint der
  zuletzt geladene Stand samt Bildern
- Kategorie-Bilder von 18 MB auf 0,7 MB verkleinert

## [1.3.0] – 2026-12-26

### Sicherheit
- CSP ohne `'unsafe-inline'`: eingeschleuste Skripte und Styles werden blockiert.
  Inline-Code liegt jetzt in `assets/boot.js` und `assets/splash.css`
- Service Worker lädt Texte und Programmdateien zuerst aus dem Netz. Korrekturen
  erreichen auch Nutzer mit installierter App
- Service Worker speichert keine Fehlerseiten mehr und löscht nur eigene Caches
- Gespeicherte Sprache und Link-Adressen werden geprüft
- `SECURITY.md`, automatische Tests und GitHub-Workflow ergänzt

### Behoben
- Alle 31 Quellen-Links ersetzt, die alten führten nicht zur richtigen Seite
- App startet auch bei langsamem Netz und bei gesperrtem Browser-Speicher
- Bei einem Ladefehler erscheint eine Meldung mit Neu-laden-Knopf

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
