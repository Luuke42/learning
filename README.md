# Lernwelt -- Spielerische Lernspiele für Kinder

Eine statische, für Smartphones und Tablets optimierte Web-App im warmen Kinderbuch-Stil mit 8 spielbaren Lern-Apps auf der Startseite.

**Live auf GitHub Pages:** https://luuke42.github.io/learning/

## Enthaltene Spiele

1. **Zesels Autofahrt** (`#/zesel`): 3-Spuren-Lernrunner mit Zesel im roten Cabrio -- *Rechenaufgaben* (`Bis 10`, `Bis 20`, `Bis 100 & ×`), *Wörter & Bilder* (über 230 deutsche Wörter mit einzigartigen Emojis und vollständiger Zyklus-Verwaltung ohne unnötige Wiederholungen), fünf Geschwindigkeitsstufen (*Sehr langsam* bis *Steigend*) und „Zesel freut sich immer“.
2. **Esel sagt!** (`#/eselsagt`): Verspielte *Simon Says*-Variante mit Plüsch-Esel (rosa Schleife & Blümchenhemd) in zwei Modi (*Mitmachen* mit Trick-Runden und *Merk-Kette*).
3. **Uhrzeit-Eule** (`#/uhrzeit`): Analoge Uhr ablesen und per Touch/Tasten selbst einstellen (*Volle Std.*, *Halbe Std.*, *Viertel*, *5 Minuten*).
4. **Buchstaben-Wiese** (`#/buchstaben`): *Anfangsbuchstaben* finden (`_anane` -> `B`) sowie *Groß- & Kleinbuchstaben* zuordnen.
5. **Einkaufs-Igel** (`#/igel`): Am Wald-Marktstand mit passenden *Euro*- und *Cent*-Münzen bezahlen.
6. **Reim-Biene** (`#/biene`): Deutsche Reimwörter erkennen -- wahlweise lesend oder als *Hör-Reime* mit Sprachausgabe.
7. **Klang-Fuchs** (`#/fuchs`): Bunte Xylophon-Töne über Web Audio nachspielen oder frei musizieren.
8. **Wege-Schildkröte** (`#/schildkroete`): Schildkröte über eine Wiese um Hindernisse ans Ziel führen (*Direkt führen* oder *Weg planen*).

## Weitere Spiele hinzufügen

Neue Apps werden zentral in [`js/apps.js`](./js/apps.js) registriert und über den Hash-Router in [`js/main.js`](./js/main.js) eingebunden.

## Lokal testen

Da native ES-Module verwendet werden, starte einfach einen lokalen Webserver im Projektordner, z. B.:

```bash
npx serve .
```
