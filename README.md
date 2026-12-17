# Lernwelt -- Spielerische Lernspiele für Kinder

Eine statische, mobilfreundliche Web-App im warmen Kinderbuch-Stil mit mehreren Lern-Mini-Apps auf der Startseite.

**Live auf GitHub Pages:** https://luuke42.github.io/learning/

## Enthaltene Spiele

### Zesels Autofahrt
Ein liebevoll gezeichneter Endlos-Runner auf drei Spuren, in dem ein fröhlicher Zesel mit Zebra-Ohren und rotem Cabrio über eine blühende Wiesenstraße fährt:
- **Steuerung:** Auf dem Handy nach links/rechts wischen (oder auf eine Spur tippen), am PC mit Pfeiltasten / `A` / `D` / `1-3`.
- **Modus 1 -- Rechenaufgaben:** Oben steht die Aufgabe (z. B. `4 + 3 = ?`), unten kommen drei Spuren mit Antworten entgegen (`Bis 10`, `Bis 20`, `Bis 100 & ×`).
- **Modus 2 -- Wörter & Bilder:** Oben steht ein deutsches Wort (z. B. `Banane`, `Auto`, `Eisenbahn`) -- optional mit deutscher Sprachausgabe --, unten liegen die passenden Emoji-Bilder auf den drei Spuren.
- **Fahrtempo:** Wählbar zwischen *Langsam*, *Mittel*, *Schnell* und *Steigend* (wird mit jeder richtig gelösten Aufgabe schrittweise schneller).
- **Feedback:** Auf der richtigen Spur jubelt der Zesel mit Sternen und Konfetti; auf der falschen Spur schaut er traurig und ermutigt zum Weiterspielen.

## Weitere Spiele hinzufügen

Neue Apps werden zentral in [`js/apps.js`](./js/apps.js) registriert und über den Hash-Router in [`js/main.js`](./js/main.js) eingebunden.

## Lokal testen

Da native ES-Module verwendet werden, starte einfach einen lokalen Webserver im Projektordner, z. B.:

```bash
npx serve .
```
