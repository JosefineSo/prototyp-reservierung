# HTW-Projekträume – Demo-Prototyp

## Lokal starten

Im Projektverzeichnis ausführen:

```sh
python3 -m http.server 8000 --directory prototype
```

Danach [http://localhost:8000](http://localhost:8000) im Browser öffnen.

Alternativ kannst du den Prototyp direkt über [prototype/index.html](./prototype/index.html) öffnen.

## Demo-Umfang

Der Prototyp enthält eine kleine Auswahl von Projekt- und Lernräumen am Campus Wilhelminenhof. Raumnamen und LSF-Raumkennungen stammen aus der [HTW-LSF-Raumübersicht](https://lsf.htw-berlin.de/qisserver/rds?state=wplan&act=Raum&pool=Raum&show=plan&P.subc=plan). Die Kapazitäten sind ausdrücklich angenommene Demo-Werte.

Räume lassen sich über die Suche oder durch Auswahl eines freien Stundenbeginns im Raumkalender buchen. Im Kalender kann die Dauer (1–3 Stunden) und Gruppengröße gewählt werden. Belegungen, Reservierungen und Stornierungen werden nur lokal während der aktuellen Sitzung simuliert. Es gibt keine Live-Synchronisation mit dem LSF und keine echten Buchungen. Alle Demobelegungen sind in der Oberfläche entsprechend gekennzeichnet.

Das Datenmodell und die Bedeutung der Beispieldaten sind in [prototype/DATENMODELL.md](./prototype/DATENMODELL.md) beschrieben.