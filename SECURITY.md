# Sicherheit

## Schwachstelle melden

Bitte per E-Mail an dopdarman@gmail.com, Betreff „Sicherheit". Bitte keine öffentlichen GitHub-Issues für Sicherheitslücken.
Hilfreich sind: betroffene Seite, Schritte zum Nachstellen, Browser.

Unterstützt wird nur die aktuell veröffentlichte Version.

## Regeln für Änderungen

- Keine Zugangsdaten, Schlüssel oder Patientendaten in dieses Repository. Es ist öffentlich.
- Kein Inline-Skript, kein Inline-Style, keine fremden Skripte. Die CSP blockiert sie.
- Texte immer mit `text:` einfügen. `html:` nur für feste SVGs in `app.js`.
- Vor dem Hochladen: `node --test tests/security.test.js tests/agent.test.mjs tests/translate.test.mjs`

## Wenn das GitHub-Konto übernommen wurde

1. Passwort ändern, alle Sitzungen beenden, Zwei-Faktor-Anmeldung neu einrichten.
2. Settings > Pages: Veröffentlichung abschalten, falls falsche Medikamenten-Angaben online sind.
3. Commits prüfen, auf den letzten guten Stand zurücksetzen. Fremde Schlüssel, Tokens und Mitarbeiter entfernen.
4. Wieder veröffentlichen und in `sw.js` die `VERSION` erhöhen.
5. Notieren, was wann passiert ist.
