# Mansour Health Clinic – Medikamenten-Ratgeber

Mehrsprachige Progressive Web App mit Deutsch, Englisch und Farsi. Diese Ausgabe enthält keine Netlify-Konfiguration und nutzt keinen Netlify-Dienst. Sie kann auf GitHub Pages oder einem eigenen HTTPS-Webspace veröffentlicht werden.

## Offline und Browser

- Die App muss einmal über ihre HTTPS-Webadresse online geöffnet werden, damit Browser die Dateien speichern können. Öffnen per file:// unterstützt den Offline-Modus nicht.
- Danach kann die App ohne Internet geöffnet werden. Externe Quellen, WhatsApp und E-Mail brauchen weiterhin eine Verbindung.
- Aktuelle Versionen von Chrome, Edge, Firefox und Safari werden unterstützt. Browser ohne Service-Worker-Unterstützung können die Seite online verwenden, aber nicht offline.
- Beim nächsten Online-Besuch lädt die App eine neue Version. Bereits geöffnete Seiten übernehmen die Aktualisierung automatisch.

## Auf GitHub Pages veröffentlichen

1. Ein GitHub-Konto anlegen und ein Repository für die App erstellen. Bei GitHub Free muss das Repository für GitHub Pages öffentlich sein; die Website ist ebenfalls öffentlich. Der Quellcode ist dann einsehbar.
2. Alle Dateien und Ordner aus diesem App-Ordner in das Stammverzeichnis des Repositorys laden. index.html und .nojekyll müssen direkt dort liegen.
3. Im Repository Settings > Pages öffnen. Als Veröffentlichungsquelle Deploy from a branch wählen, Branch main und Ordner / (root) festlegen und speichern.
4. Nach der Veröffentlichung zeigt GitHub Pages die Website-Adresse an. Diese HTTPS-Adresse ist die App-Adresse.
5. Für Änderungen assets/data.js oder andere App-Dateien bearbeiten und ins Repository übertragen. GitHub Pages veröffentlicht die neue Fassung unter derselben Adresse.

## Änderungen nur durch die berechtigte Person

Bei einem öffentlichen Repository können alle den Quellcode ansehen, aber nur du beziehungsweise Personen mit Schreibrecht können Änderungen veröffentlichen. Vergib Schreibrechte nur an die vorgesehene Person und aktiviere für das Konto die Mehr-Faktor-Anmeldung. Wenn der Quellcode privat bleiben muss, nutze einen privaten Hosting-Anbieter oder einen Tarif, der private GitHub Pages-Repositories unterstützt.

Die App enthält kein Bearbeitungsformular. Inhalte werden in assets/data.js gepflegt; Darstellung und Funktionen liegen in assets/styles.css, assets/app.js und index.html. Das Admin-Symbol zeigt Kontaktangaben und ist kein Bearbeitungszugang. Zugangsdaten gehören nicht in die App-Dateien.

## Recherche-Agent

Der Agent läuft zweimal täglich bei GitHub (`.github/workflows/agent.yml`) und braucht keinen Computer und keine Schlüssel. Er übernimmt nur Originaltexte der EMA, FDA-Meldungen und Bilder mit freier Lizenz. Die Übersetzungen (Deutsch, Farsi) stehen in `agent/memory.json` und können dort korrigiert werden; `agent/translate.mjs --apply` setzt sie ein.

- Sofort starten: GitHub > Actions > Recherche-Agent > Run workflow
- Pausieren: gleiche Seite > ... > Disable workflow
- Bei einem Fehler entsteht ein Issue, die App zeigt dann den letzten geprüften Stand
- Auf einem anderen Webspace (zum Beispiel Netlify) kommen neue Daten nur an, wenn er mit diesem Repository verbunden ist

## Sicherheits-Header auf eigenem Webspace

GitHub Pages kann keine eigenen HTTP-Header senden. Auf Apache-Webspace gehört das in eine Datei `.htaccess` neben index.html:

```apache
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "DENY"
  Header always set Content-Security-Policy "frame-ancestors 'none'"
  Header always set Strict-Transport-Security "max-age=31536000"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
</IfModule>
```

## Bereits verteilte Links

Eine GitHub-Pages-Adresse ersetzt eine Netlify-Adresse nicht automatisch. Ein bisheriger Link mit netlify.app bleibt an Netlify gebunden. Wenn dieser Link unverändert weiter funktionieren soll, brauchst du eine eigene Domain, die du auf den neuen Webhost umstellst. Eine eigene Domain bleibt bei einem Wechsel des Hosters gleich.

## Lokal ausführen

Die PWA-Funktionen brauchen einen lokalen Webserver; file:// genügt nicht. Zum Beispiel python3 -m http.server 8080 starten und http://localhost:8080 öffnen. Offline-Betrieb ist auf localhost oder über HTTPS möglich.

## Nicht kommerziell

Die App ist ein kostenloses, nicht kommerzielles Informationsangebot ohne Werbung und ohne Einnahmen. Auch die Beratung über WhatsApp und Telegram ist kostenlos. Sie verkauft und vermittelt keine Arzneimittel.

## Medizinischer Hinweis

Diese App dient ausschließlich der allgemeinen Information und ersetzt keine ärztliche oder apothekerliche Beratung.

## Rechte

© 2026 Mansour Health Clinic. Alle Rechte vorbehalten. Kopieren, Verändern, Veröffentlichen oder Weitergeben ist ohne schriftliche Erlaubnis nicht gestattet. Inhalte Dritter sind davon ausgenommen. Einzelheiten stehen in [LICENSE](LICENSE).
