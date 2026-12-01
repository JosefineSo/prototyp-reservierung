# Datenmodell des Demo-Prototyps

Die Beispieldaten liegen in [`data.js`](./data.js) unter `window.PrototypeData`. Dieses Dokument beschreibt ihre Struktur und Bedeutung; es richtet keine Datenbank oder zentrale Speicherung ein.

## Objekte

### Raum

Ein Raum ist ein Eintrag im Raumverzeichnis.

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `id` | Zeichenkette | HTW-LSF-Raumkennung |
| `name` | Zeichenkette | Anzeigename des Raums |
| `building` | Zeichenkette | Campus und Gebäude |
| `capacity` | Zahl | Angenommene Demo-Kapazität |
| `capacityIsAssumed` | Boolean | Kennzeichnet die Kapazität als Annahme |
| `lsfUrl` | URL | Link zum Belegungsplan des Raums im HTW-LSF |

Die Kennung `id` verbindet den Raum mit seinen Belegungen und Reservierungen.
Raumnamen und Kennungen orientieren sich am HTW-LSF; Kapazitäten sind nicht
verifiziert.

### Wiederkehrende Belegung

Eine wiederkehrende Belegung bildet eine beispielhafte Lehrveranstaltung im
Wochenrhythmus ab.

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `roomId` | Zeichenkette | Kennung des betroffenen Raums |
| `weekday` | Zahl (0–6) | Wochentag: 0 = Montag, 6 = Sonntag |
| `startTime` | Uhrzeit (`HH:MM`) | Beginn der Belegung |
| `endTime` | Uhrzeit (`HH:MM`) | Ende der Belegung |
| `label` | Zeichenkette | Anzeige im Kalender; Beispieldaten sind als Demo markiert |

Diese Einträge sind Annahmen und keine live aus dem HTW-LSF geladenen Daten.

### Reservierung

Eine Reservierung beschreibt eine Demo-Buchung für einen Raum und Zeitraum.

| Feld | Typ | Bedeutung |
| --- | --- | --- |
| `id` | Zeichenkette | Eindeutige Kennung der Reservierung |
| `roomId` | Zeichenkette | Kennung des reservierten Raums |
| `date` | Datum (`YYYY-MM-DD`) | Reservierungstag |
| `startTime` | Uhrzeit (`HH:MM`) | Beginn |
| `endTime` | Uhrzeit (`HH:MM`) | Ende |
| `groupSize` | positive ganze Zahl | Gruppengröße |
| `status` | `confirmed` oder `cancelled` | Aktiver oder stornierter Demo-Zustand |
| `isExample` | Boolean | Kennzeichnet eine fest vorgegebene Beispielreservierung |

Nur Reservierungen mit `status: "confirmed"` belegen einen Zeitraum. Die
Beispielreservierung in `data.js` ist fest vorgegeben. Im Prototyp angelegte
Reservierungen und Stornierungen verändern den Laufzeitzustand im Browser,
aber nicht `data.js`.

## Beziehungen und Verfügbarkeitsregeln

- Eine wiederkehrende Belegung gehört über `roomId` zu einem Raum und gilt am
  angegebenen Wochentag jeder Woche.
- Eine Reservierung gehört über `roomId` zu einem Raum und gilt am angegebenen
  Datum.
- Ein Zeitraum ist belegt, wenn er sich zeitlich mit einer wiederkehrenden
  Belegung oder einer bestätigten Reservierung überschneidet.
- Ein Raum passt zur Suche, wenn seine angenommene Kapazität mindestens der
  Gruppengröße entspricht und im gewünschten Zeitraum keine Belegung vorliegt.

## Ablage und Grenzen

- Die Raumliste, wiederkehrenden Belegungen und feste Beispielreservierung sind
  versionierte Beispieldaten in `data.js`.
- Neue Demo-Reservierungen und Stornierungen werden derzeit nur im
  Arbeitsspeicher der geöffneten Seite gehalten. Neuladen oder Schließen
  verwirft diese Änderungen.
- Es gibt keine zentrale Speicherung, keine Live-Synchronisation mit dem
  HTW-LSF und keine echten Reservierungen.
- Die Beispieldaten enthalten keine personenbezogenen Daten.
