# 🐸 Wetterfrosch TV Plus

**Deutsch** · [English](#-english)

Erweiterte Fassung der Home-Assistant-Wetterkarte **[Wetterfrosch TV](https://github.com/Andlerg/wetterfrosch-card)** von **Andreas Lerg** ([energiewende-tipps.de](https://www.energiewende-tipps.de)).
Der zerstreute Laubfrosch moderiert weiter das Wetter in seinem Studio – jetzt mit Regenradar, Blitzen, Warnungen (DWD und NINA), Luftqualität, Pollenflug, Verläufen, lokalen Hinweisen aus dem 2-km-Modell des DWD, Reisewetter, Polarlicht, Sternschnuppen und Himmelsereignissen. Quer für den Fernseher, hochkant fürs Smartphone.

> Wetterfrosch TV Plus ist eine unabhängige Weiterentwicklung und wird nicht von Andreas Lerg betreut. Vielen Dank an ihn für die tolle Vorlage!

![Wetterfrosch TV Plus auf dem Fernseher](images/tv.png)

| Nacht des Perseiden-Höhepunkts | Smartphone (hochkant) |
|---|---|
| ![Sternschnuppen-Laufschrift und Moderationskarte](images/nacht-sternschnuppen.png) | <img src="images/smartphone.png" alt="Hochkant-Ansicht" width="260"> |

| Regenradar | Luftqualität | Pollenflug |
|---|---|---|
| ![DWD-Radarkarte](images/radarkarte.png) | ![Luftqualitätsindex 72 h](images/luftqualitaet.png) | ![Pollenflug-Tabelle](images/pollenflug.png) |
| **Globalstrahlung & Sichtweite** | **Verdunstung & Luftfeuchte** | **Hilfe** |
| ![Globalstrahlung und Sichtweite](images/strahlung-sichtweite.png) | ![Verdunstung und Luftfeuchte](images/verdunstung.png) | ![Hilfe-Fenster](images/hilfe.png) |

<sub>Alle Bilder mit Testdaten („Musterstadt“).</sub>

## Was ist neu gegenüber dem Original?

| Bereich | Funktion |
|---|---|
| 🐸 **Frosch antippen** | Große Moderationskarten auf der Videowand: DWD-Warnungen, Morgen, Regen, Lokal (ICON-D2), Sonne & Mond, Himmelsereignisse. Weiter tippen blättert. |
| ☕ **Kaffeetasse antippen** | **Reisewetter**: beliebigen Ort eingeben, Vorhersage für 14 Tage – mit Tippfehler-Korrektur („Meinten Sie Barcelona?“). |
| 📊 **Kacheln antippen** | 5-Tage-Trend: alle 5 Tage in 2-Stunden-Schritten (Wetter, Temperatur, Regen mit Wahrscheinlichkeit, Wind und Böen) · Wind und Luftdruck: 7 Tage zurück und 7 Tage voraus · UV: 48 h mit und ohne Wolken · Feuchte: tatsächliche und potenzielle Verdunstung (mm/h, Tagessummen) und Luftfeuchte 72 h zurück und voraus · Sonne: Globalstrahlung (W/m², Tagessumme kWh/m²) und Sichtweite (logarithmisch, Nebel/Dunst markiert) 72 h zurück und voraus · eigene Kacheln: 72-h-Verlauf. |
| ⚠ **Lokal · ICON-D2** | Breite Kachel mit Bodenfrost, Nebel/Hochnebel und Gewitter für 48 h aus dem DWD-Modell ICON-D2 – nur Mitteleuropa. Sie füllt alle freien Plätze der unteren Reihe; ab 3 Plätzen kommt eine Regen-Spalte dazu (nächste Regenphase, Menge, stärkste Stunde). |
| ☀ **UV mit Wolken** | UV-Index, der die Bewölkung berücksichtigt, mit 12-h-Balken in der Kachel. |
| 🌬 **Wind 2 m** | Geschätzter Wind 2 m über Grund (einstellbarer Faktor) zusätzlich zum 10-m-Wert. |
| 🌙 **Mond** | Mondauf- und -untergang, Beleuchtung, Tage bis Vollmond. |
| 🌌 **Polarlicht** | Kp-Index der NOAA: ab Kp 5,5 eine Polarlicht-Zeile in der Mond-Kachel und eine Moderationskarte; antippen = Kp-Verlauf 2 Tage zurück und 3 Tage voraus mit Nächten und Bewölkung. Ab Kp > 6 läuft oben eine grün-violette Laufschrift, nachts ab Kp 6,5 leuchtet auf der Videowand ein Polarlicht über dem Haus. |
| 🌧 **Regenradar & Blitze** | DWD-Radar-Nowcast (Bright Sky): Laufschrift „Regen in 18 min“, Frosch mit Regenmantel, Gummistiefeln und Schirm, animierte DWD-Radarkarte (1 h zurück, 2 h voraus) mit Blitzen. Blitze im Umkreis von 50 km (DWD-Blitzdichte) mit Entfernung, Richtung und Trend. |
| ⚠ **NINA** | Warnungen des Bevölkerungsschutzes (Hochwasser, Gefahrstoffe, Polizei …) ersetzen die Videowand; Vorwarnungen und Vorinformationen (z. B. Hochwasser-Meldestufe 1) erscheinen nur als gelbes Schild mit Laufschrift oben, die Videowand bleibt beim Wetter; antippen = ganze Meldung mit Handlungsempfehlungen. |
| ≋ **Luftqualität** | Europäischer Luftqualitätsindex und Schadstoffe (Copernicus CAMS) als Knopf mit Farbring, Zeile in der 24-h-Kachel, Grafik 72 h zurück und voraus; Laufschrift in zwei Stufen (Information / Warnung). |
| 🌼 **Pollenflug** | DWD-Pollenflug-Gefahrenindex für 8 Pollenarten; Laufschrift und Moderationskarte bei „hoch“. |
| 🔆 **PV-Prognose** | Prognose aus dem Energie-Dashboard (z. B. Forecast.Solar) in der PV-Kachel, Stundenverlauf mit Ist-Werten. |
| 🌡 **Thermometer-Kacheln** | Bis zu 3 Geräte im Karteneditor wählen – Temperatur und Luftfeuchte findet die Karte selbst. |
| 📱 **Hochkant** | Eigene Anordnung für Smartphones (automatisch unter 700 px Breite). |
| 🚨 **STÖRUNG** | Fällt eine Datenquelle aus, hält der Frosch eine große rote Karte; antippen = welche Quelle seit wann. |
| 🧪 **Simulationen** | Für Polarlicht, NINA, Regenradar/Gewitter, Sternschnuppen, Luftqualität und Pollen – Knopf im ?-Fenster, alles deutlich gekennzeichnet. |
| ☄ **Sternschnuppen** | Große Meteorströme mit mehr als 25 pro Stunde (Quadrantiden, Eta-Aquariiden, Perseiden, Geminiden): ab 7 Tage vor dem Höhepunkt eine Moderationskarte (Nacht, Rate, beste Zeit mit Blickrichtung, Mond, Bewölkung), in der Nacht des Höhepunkts eine Laufschrift oben; solange der Strom aktiv ist, ziehen nachts Sternschnuppen über das Haus. Termine werden jedes Jahr aus der Sonnenlänge berechnet (IMO-Liste der Meteorströme) – kein Datenabruf. |
| 🌑 **Himmelsereignisse** | In Deutschland sichtbare Sonnen- und Mondfinsternisse (2027–2035), Blutmond, Supermond, Blue Moon. |
| 💡 **Lichtschalter** | A = automatisch nach Sonnenstand · ☀ Tag · ◐ Dämmerung · ☾ Nacht – färbt Studio und alle Kacheln. |
| ❓ **Hilfe** | Kurzübersicht aller Funktionen, Lizenz- und Quellenangaben. |
| 📢 **Kopfzeile** | Alle Meldungen laufen oben: DWD-Warnung, Gewitter, Regen in den nächsten 2 h, Luftqualität, Pollenflug, Polarlicht, Sternschnuppen. Ein Ereignis = Laufschrift; mehrere gleichzeitig = kurze Schilder nebeneinander (z. B. „DWD-Warnung Stufe 1“, „Regen in 18 min“, „Sternschnuppen Perseiden“) – Maus darauf oder antippen zeigt darunter die Laufschrift. Gewitter/Regen-Laufschrift antippen = Radarkarte. Bei DWD-Warnung hält der Frosch eine Warnkarte in Warnfarbe. |

Entfernt wurden die Sprechblase und der Wetter-Ticker am unteren Rand (dort ist jetzt eine Kachelreihe).

## Voraussetzungen

- Home Assistant 2024.1 oder neuer
- Eine Wetter-Entität (`weather.*`) mit stündlicher und täglicher Vorhersage, z. B. **Met.no** (`weather.forecast_home`)
- Optional: die Integration **DWD Weather Warnings** (nur Deutschland)
- Internetzugang des Browsers bzw. der App für die Zusatzdaten von Open-Meteo (siehe [Daten & Datenschutz](#daten--datenschutz))

## Installation

### Über den Marketplace / HACS

1. Marketplace (bzw. HACS) öffnen → Menü oben rechts → **Benutzerdefiniertes Repository**
   - Repository: `https://github.com/kanzlerit/wetterfrosch-tv-plus`
   - Typ: **Dashboard** (bzw. „Lovelace“/„Plugin“)
2. **Wetterfrosch TV Plus** installieren.
3. Browser neu laden (Strg + Umschalt + R) bzw. in der Companion-App den Frontend-Cache zurücksetzen.

### Manuell

1. `wetterfrosch-plus-card.js` nach `/config/www/` kopieren.
2. **Einstellungen → Dashboards → ⋮ → Ressourcen** → `/local/wetterfrosch-plus-card.js?v=2.1.0`, Typ **JavaScript-Modul**.
3. Browser neu laden. Bei jedem Update die Zahl hinter `?v=` erhöhen.

Die Karte heißt `custom:wetterfrosch-plus-card` und kann neben dem Original installiert sein.

## Einrichtung

Am schönsten als eigene Ansicht vom Typ **Panel (einzelne Karte)**.

```yaml
type: custom:wetterfrosch-plus-card
weather: weather.forecast_home
location_name: Musterstadt
# optional:
warning_level: sensor.musterstadt_aktuelle_warnstufe
prewarning_level: sensor.musterstadt_vorwarnstufe
outdoor_temperature: sensor.terrasse_temperatur
light_mode: input_select.wetterfrosch_licht
wind_2m_factor: 0.5
thermometers:            # am einfachsten im Karteneditor wählen
  - name: Terrasse
    device: 0123456789abcdef0123456789abcdef   # Geräte-ID
tiles:
  - name: PV-Leistung
    entity: sensor.pv_leistung
  - name: Akku
    entity: sensor.akku_ladezustand
```

### Optionen

| Option | Standard | Beschreibung |
|---|---|---|
| `weather` | erste `weather.*` | Wetter-Entität |
| `location_name` | Name der HA-Installation | Ortsname oben rechts |
| `language` | `auto` | `auto`, `de` oder `en` |
| `outdoor_temperature`, `extra_temperature`, `extra_temperature_name`, `pv_power` | – | eigene Sensoren wie im Original |
| `warning_level`, `prewarning_level` | – | DWD-Sensoren „Aktuelle Warnstufe“ / „Vorwarnstufe“ |
| `sun` | `sun.sun` | Sonnen-Entität |
| `thermometers` | – | bis zu 3 Thermometer-Kacheln: `device` (Geräte-ID), optional `name` (sonst Gerätename). Temperatur und Luftfeuchte sucht die Karte selbst am Gerät (Sensoren mit Geräteklasse Temperatur bzw. Luftfeuchtigkeit); gibt es keine Luftfeuchte, steht in der Unterzeile „Antippen: Verlauf 72 h“. Die Thermometer stehen vor den `tiles` und zählen zu den 6 Plätzen. Im Karteneditor unter „Thermometer-Kacheln“ einfach das Gerät auswählen. |
| `tiles` | – | bis zu 6 eigene Kacheln unten: `name`, `entity`, optional `entity2` + `label2` (zweiter Wert) – Klick zeigt 72 h Verlauf. Nur per YAML. |
| `light_mode` | – | optionaler `input_select` mit den Optionen `Auto`, `Tag`, `Dämmerung`, `Nacht`. Ohne Helfer wird die Schalterstellung je Gerät im Browser gespeichert. |
| `wind_2m_factor` | `0.5` | Faktor Wind 10 m → 2 m (0,75 offenes Gelände, 0,5 Garten/bebaut) |
| `open_meteo` | `true` | Zusatzdaten direkt von Open-Meteo holen |
| `latitude`, `longitude` | Standort aus HA | Koordinaten für die Zusatzdaten |
| `sky_events` | `true` | Himmelsereignisse in den Moderationskarten |
| `aurora` | `true` | Polarlicht-Vorhersage (Kp-Index der NOAA) |
| `air_quality` | `true` | Luftqualität aus Open-Meteo Air Quality (Copernicus CAMS, ~11 km, Modellwerte): ≋-Knopf in der Schalterleiste; ab Index 50 farbiger Ring in der Farbe der Stufe des Europäischen Luftqualitätsindex (gut, ausreichend, mäßig, schlecht, sehr schlecht, extrem schlecht), darunter grau, antippen = Index und Schadstoffe (PM2,5, PM10, NO₂, O₃) 72 h zurück und voraus; dazu „Luftqualität 24 h“ links in der 24-h-Kachel (nur wenn dort keine Regenbalken stehen). Laufschrift oben + Moderationskarte für jetzt und die nächsten 24 h in zwei Stufen: **Information** ab Ozon 180 µg/m³ (gesetzliche Informationsschwelle), NO₂ 360 / SO₂ 450 µg/m³ (10 % unter der Alarmschwelle) oder Luftindex > 60 („schlecht“); **Warnung** ab den Alarmschwellen Ozon 240, NO₂ 400, SO₂ 500 µg/m³ oder Luftindex > 80 („sehr schlecht“). Beispiel ländlicher Ort in Mittelfranken, 2023–2026 im Modell: 7–27 Informationstage pro Jahr (fast nur Luftindex), keine Warnung. Braucht `open_meteo`. |
| `aq_simulation`, `pollen_simulation` | `input_boolean.luftqualitaet_simulation`, `input_boolean.pollenflug_simulation` | Schalter für die Simulationen (Luft: Ozon steigt in den nächsten Stunden bis 250 µg/m³ → Information, dann Warnung; Pollen: starker Frühjahrsflug); Knöpfe im **?**-Fenster bei „Luftqualität“ bzw. „Pollenflug“, alles als SIMULATION gekennzeichnet |
| `meteors` | `true` | Sternschnuppen der großen Meteorströme (Karte, Laufschrift, Videowand). `false` schaltet ab. |
| `meteor_simulation` | `input_boolean.sternschnuppen_simulation` | Schalter für die Sternschnuppen-Simulation (Perseiden-Höhepunkt „heute Nacht“, Sternschnuppen auch am Tag); Knopf im **?**-Fenster bei „Sternschnuppen“ |
| `nina` | – | Warn-Sensoren der Integration **NINA** (Liste oder Muster, z. B. `binary_sensor.nina_ort_warnung_*`). Bei einer aktiven Warnung ersetzt sie die Videowand (Farbe nach Schweregrad, mehrere wechseln alle 15 s, antippen = ganze Meldung). Vorwarnungen (Schweregrad „minor“ oder Überschrift mit Vorwarnung/Vorinformation/Meldestufe 1) nur als Schild in der Kopfzeile. |
| `nina_simulation` | `input_boolean.nina_simulation` | Schalter für eine NINA-Testmeldung (zwei Beispielwarnungen, als SIMULATION gekennzeichnet); Knopf im **?**-Fenster bei „Videowand“ |
| `nina_dwd` | `false` | auch DWD-Wetterwarnungen aus NINA auf der Videowand zeigen (sonst nur Bevölkerungsschutz: MoWaS, KATWARN, BIWAPP, Hochwasser, Polizei) |
| `uv_sensor`, `icon_d2`, `pressure_sensor`, `aurora_sensor`, `radar_sensor` | – | eigene Sensoren statt direkter Abfrage (siehe unten) |
| `radar` | `true` | Regenradar 2 h (DWD-Radar-Nowcast über [Bright Sky](https://brightsky.dev), nur Deutschland): Laufschrift oben, sobald in den nächsten 2 h Niederschlag kommt (antippen = echte DWD-Radarkarte, animiert 1 h zurück bis 2 h voraus, umschaltbar auf die 2-h-Grafik in 5-min-Schritten); der Frosch spannt den Schirm bei Regen in ≤ 30 min, die REGEN-Spalte der ICON-D2-Kachel und die Moderationskarte „Regen“ nutzen für die ersten 2 h das Radar. `false` schaltet ab. |
| `pollen_sensor` | – | Pollenflug-Sensor (Paket [`examples/pollenflug.yaml`](examples/pollenflug.yaml), DWD-Gefahrenindex, Teilregion im Paket einstellen). Dann erscheint in der Schalterleiste ein 🌼-Knopf (Ring nach Belastung heute: orange bei „mittel bis hoch“, rot bei „hoch“, sonst grau); antippen = 8 Pollenarten für heute, morgen, übermorgen. Ist eine Pollenart heute oder morgen „hoch“, läuft oben eine Laufschrift (bzw. Schild „Pollenflug hoch · Hasel“) mit allen hohen und mittel-bis-hohen Arten, dazu eine Moderationskarte; antippen = Tabelle. |
| `lightning` | `true` | Blitze in der Nähe aus der DWD-Blitzdichte (Blitze der letzten 15 min, nur Deutschland, direkt aus dem Browser alle 5 min): unter 50 km Gewitter-Laufschrift oben (Entfernung, Richtung, kommt näher / zieht ab, Stärke), gelbe Blitz-Karte in der Froschhand, ⚡ am Radar-Knopf, Moderationskarte; Blitze als Ebene auf der Radarkarte. |
| `lightning_layer` | `dwd:Blitzdichte` | WMS-Ebene des DWD-Kartendienstes für die Blitze – nur zum Testen ändern, z. B. `dwd:Accumulated_Flash_Area` (Satellit, zeigt auch im Winter Blitze irgendwo in Europa; dazu `latitude`/`longitude` auf ein Gewittergebiet setzen) |
| `pv_forecast` | `true` | PV-Prognose aus dem Energie-Dashboard (z. B. Forecast.Solar als Prognose der Solarquelle eintragen). Die Kachel mit derselben Entität wie `pv_power` zeigt „heute · morgen kWh“, antippen = Stundenverlauf heute/morgen mit Ist-Werten; dazu eine Moderationskarte. |
| `tiles` | – | eigene Kacheln (max. 6, `{name, entity, entity2?, label2?}`). Kacheln, deren Entität es in Home Assistant nicht gibt (z. B. PV ohne PV-Anlage), werden ausgeblendet; die ICON-D2-Kachel füllt die frei werdenden Plätze. |
| `pv_today` | – | Sensor „PV heute erzeugt“ (kWh) für „bisher“ in Grafik und Moderationskarte |
| `layout` | `auto` | Anordnung: `auto` = hochkant, sobald die Karte schmaler als 700 px ist (Smartphone im Hochformat), sonst quer · `landscape` = immer quer (TV) · `portrait` = immer hochkant. Hochkant: Videowand, Studio, 24 h, 5-Tage-Trend, ICON-D2 (2 × 2), Instrumente und Kacheln (je 2 pro Reihe) untereinander; Popups erscheinen verkleinert an der Tipp-Stelle. |
| `fault_card` | `true` | Fällt eine Datenquelle aus (Entität fehlt oder ist ≥ 3 min nicht verfügbar/unbekannt, Browser-Abruf fehlgeschlagen, Polarlicht-Sensor `last_ok` älter als 45 min, Regenradar-Sensor `last_ok` älter als 20 min, Pollen-Sensor `last_ok` älter als 7 h, nach 3 min keine Stunden-/Tagesvorhersage, PV-Prognose fehlgeschlagen oder wieder leer, eigene Sensoren und Kachel-Sensoren nicht verfügbar – fehlende Kachel-Entitäten werden nur ausgeblendet; Grafiken, die erst beim Antippen laden, zeigen Fehler im Fenster), hält der Frosch eine große rote **STÖRUNG**-Karte – Vorrang vor allen anderen Karten, antippen = Liste der Störungen. `false` schaltet ab. |

Die meisten Optionen lassen sich auch im grafischen Karteneditor einstellen. Oben im Editor zeigt der Kasten **📍 Ort** (nur Anzeige), woher die Karte ihren Standort nimmt: Name und Koordinaten aus Home Assistant, dazu die Regionen von DWD-Warnungen, NINA und Pollenflug – und wo man sie ändert (Einstellungen › System › Allgemein, die jeweilige Integration bzw. `teilregion` im Paket `pollenflug.yaml`).

### Lichtschalter-Helfer (optional)

Damit die Schalterstellung auf allen Geräten gleich ist und per Automation geschaltet werden kann:
**Einstellungen → Geräte & Dienste → Helfer → Auswahl (Dropdown)** mit den Optionen `Auto`, `Tag`, `Dämmerung`, `Nacht` anlegen und als `light_mode` eintragen.

## Daten & Datenschutz

| Daten | Quelle | Abruf |
|---|---|---|
| Hauptvorhersage, aktuelle Werte | deine Wetter-Entität (z. B. Met.no) | über Home Assistant |
| DWD-Warnungen | Integration DWD Weather Warnings | über Home Assistant |
| UV mit Wolken, ICON-D2-Lokal, Luftdruck/Wind 14 Tage | [Open-Meteo](https://open-meteo.com) | **direkt aus dem Browser/der App**, alle 30 min, Koordinaten auf 2 Nachkommastellen (~1 km) gerundet |
| Luftqualität (EAQI, PM2,5, PM10, NO₂, O₃, SO₂) | [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) (Copernicus CAMS) | direkt aus dem Browser alle 30 min, gerundeter Standort |
| 5-Tage-Trend in 2-Stunden-Schritten (5-Tage-Kachel antippen) | Open-Meteo (Standardmodell, in Deutschland DWD ICON) | direkt aus dem Browser, nur beim Antippen (höchstens alle 30 min) |
| Globalstrahlung & Sichtweite 72 h (Sonnen-Kachel antippen) | Open-Meteo (Standardmodell) | direkt aus dem Browser, nur beim Antippen (höchstens alle 30 min) |
| Verdunstung & Luftfeuchte 72 h (Feuchte-Kachel antippen) | Open-Meteo; tatsächliche Verdunstung aus ICON-EU (das Standardmodell liefert dafür in Mitteleuropa nur Nullen), sonst Standardmodell | direkt aus dem Browser, nur beim Antippen (höchstens alle 30 min) |
| Reisewetter + Ortssuche | Open-Meteo (Orte) + [Photon](https://photon.komoot.io) von komoot (Seen, Berge, Inseln, Sehenswürdigkeiten; Daten © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende, ODbL) | direkt aus dem Browser, nur beim Benutzen – die Suchbegriffe gehen an beide Dienste |
| Kp-Index (Polarlicht) | [NOAA SWPC](https://www.swpc.noaa.gov) | direkt aus dem Browser alle 30 min (ohne Standort) – oder über `aurora_sensor` |
| Regenradar 2 h | DWD-Radar (RV-Nowcast) über [Bright Sky](https://brightsky.dev) | direkt aus dem Browser alle 5 min (~4 KB, gerundeter Standort) – oder über `radar_sensor` |
| Radarkarte (beim Antippen) | [DWD-Kartendienst](https://maps.dwd.de) (RV-Komposit) + OSM-Karte von [terrestris](https://ows.terrestris.de) | direkt aus dem Browser, nur bei geöffneter Karte (18 Radarbilder + 1 Kartenbild, Ausschnitt ~340 km um den Standort) |
| Blitze | [DWD-Kartendienst](https://maps.dwd.de), Ebene Blitzdichte (NowCastMIX) | direkt aus dem Browser alle 5 min (bei Blitzen 2,5 min), Ausschnitt ~120 km um den gerundeten Standort |
| PV-Prognose | deine Prognose-Integration im Energie-Dashboard (z. B. Forecast.Solar) | über Home Assistant |
| Pollenflug | [DWD Pollenflug-Gefahrenindex](https://opendata.dwd.de/climate_environment/health/alerts/s31fg.json) (je Teilregion) | über Home Assistant (`pollen_sensor`, alle 3 h; der DWD erlaubt keinen Browserabruf) |
| Mondzeiten, Vollmond, Supermond | in der Karte berechnet | – |

Open-Meteo sieht dabei die IP-Adresse des Geräts und den gerundeten Standort bzw. den eingegebenen Ortsnamen. Wer das nicht möchte, setzt `open_meteo: false` und trägt stattdessen eigene REST-Sensoren ein – dann läuft alles über Home Assistant. Open-Meteo ist für nicht-kommerzielle Nutzung kostenlos und ohne Konto nutzbar.

**Quellenangaben:** Wie von den Anbietern verlangt, zeigt die Karte unten rechts eine Quellenzeile mit Links (Open-Meteo mit CC BY 4.0, „Datenbasis: Deutscher Wetterdienst“, Copernicus CAMS) und in jedem Grafik-Fenster eine passende Quellenleiste; alle Quellen und Lizenzen stehen im **?**-Fenster und in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md). Bitte diese Angaben nicht entfernen. Open-Meteo ist nur für nicht-kommerzielle Nutzung kostenlos (private Hausautomation ist ausdrücklich erlaubt).

### Eigene REST-Sensoren (optional)

Beispiel siehe [`examples/rest-sensors.yaml`](examples/rest-sensors.yaml). Danach in der Karte eintragen:

```yaml
uv_sensor: sensor.uv_index_open_meteo
icon_d2: sensor.icon_d2_lokalvorhersage
pressure_sensor: sensor.luftdruck_verlauf_open_meteo
aurora_sensor: sensor.polarlicht_kp
radar_sensor: sensor.regenradar
```

Den Regenradar-Sensor gibt es als fertiges Paket: [`examples/regenradar.yaml`](examples/regenradar.yaml) nach `/config/packages/` kopieren.
Alle Beispiel-Sensoren nehmen den Standort automatisch aus Home Assistant (`zone.home`, Einstellungen → System → Allgemein, auf ~1 km gerundet) – bei einem Umzug genügt es, dort den Standort zu ändern. Ohne `location_name` zeigt die Karte den dort eingetragenen Namen.
Zum Testen: Helfer **Schalter** `input_boolean.regenradar_simulation` anlegen (anderer Name: Option `radar_simulation`) und einschalten – auch per Knopf im **?**-Fenster bei „Videowand“. Der Sensor lässt dann alle 14 s einen Schauer einen 5-Minuten-Schritt näher heranziehen (ein Durchgang = 7 min, Stärke wechselnd leicht → mäßig → Starkregen); die Karte zeigt „SIMULATION“. Solange der Schauer anrückt, simuliert die Karte außerdem ein heranziehendes Gewitter (Blitze von ~50 km bis ~3 km aus Westsüdwest); sobald es regnet, enden die Blitze. Ausschalten = sofort wieder echte Daten.

Für `icon_d2` sollte der Sensor auch `cloud_cover` (Gesamtbewölkung) enthalten – die Polarlicht-Vorhersage nutzt ihn für „klar / bewölkt“.
Den Polarlicht-Sensor gibt es als fertiges Paket: [`examples/polarlicht.yaml`](examples/polarlicht.yaml) nach `/config/packages/` kopieren (Pakete müssen in `configuration.yaml` eingebunden sein: `homeassistant: packages: !include_dir_named packages`).
Zum Testen: Helfer **Schalter** `input_boolean.polarlicht_simulation` anlegen (anderer Name: Option `aurora_simulation`) und einschalten – auch per Knopf im **?**-Fenster bei „Polarlicht“ – der Sensor liefert dann alle 20 s Kp 4,0 → 7,5 (0,5er-Schritte) für jetzt und die nächsten 15 Stunden; die Karte zeigt „SIMULATION“. Ausschalten = sofort wieder echte Daten.

## Hinweise

- **Polarlicht**: Die Stufen gelten für ca. 49–52° N (Mitteldeutschland): ab Kp 5 meist nur mit Kamera tief im Norden, ab Kp 6 eventuell mit bloßem Auge, ab Kp 7 gute Chance. Gezählt werden nur dunkle Stunden (Sonne unter −12°). Kp-Vorhersagen über 24 h hinaus sind unsicher.

- **Sternschnuppen**: Raten (ZHR) gelten für ideale Bedingungen mit dem Radianten im Zenit – tatsächlich sieht man meist deutlich weniger. Sonderspitzen durch Staubspuren (z. B. Perseiden 2027) sind nicht enthalten. Werte nach IMO-Kalender 2027 (Tabelle 5); bei Änderungen der IMO-Liste die Tabelle `MET` im JS anpassen.
- **ICON-D2** deckt nur Mitteleuropa ab. Außerhalb erscheint die Lokal-Kachel nicht.
- **Finsternisse**: feste Liste der in Deutschland sichtbaren Finsternisse 2027–2035 (Quelle: timeanddate.de); sie wird nur für Standorte in Mitteleuropa angezeigt. Supermond und Blue Moon werden weltweit berechnet.
- Alle Angaben **ohne Gewähr**. Amtliche Warnungen des DWD bzw. deines Wetterdienstes sind maßgeblich.

## Urheberrecht und Lizenz

- Original **Wetterfrosch TV** © 2026 Andreas Lerg – [www.energiewende-tipps.de](https://www.energiewende-tipps.de) – MIT-Lizenz
- Erweiterungen **Wetterfrosch TV Plus** © 2026 Jochen Kanzler - www.kanzler-it.de – MIT-Lizenz
- Mondauf-/-untergang nach **SunCalc** © 2026 Volodymyr Agafonkin – BSD-2-Clause
- Vollmond/Supermond nach Formeln aus J. Meeus, *Astronomical Algorithms*

Details: [`LICENSE`](LICENSE) und [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md). Die Lizenz- und Quellenangaben sind auch in der Karte unter **?** zu finden.

---

## 🇬🇧 English

Extended version of the Home Assistant weather card **[Wetterfrosch TV](https://github.com/Andlerg/wetterfrosch-card)** by **Andreas Lerg**. Not maintained by the original author – many thanks to him for the great template!

**New:** tap the frog for presenter cards · tap the coffee cup for 14-day travel weather (places, lakes, mountains, sights) with typo correction · tap the tiles for the 5-day trend in 2-hour steps, wind/pressure (7 days back + ahead), UV 48 h, evaporation & humidity and solar radiation & visibility (72 h back + ahead) and 72-hour history of your own tiles · local ICON-D2 tile (ground frost, fog, thunderstorms, rain; Central Europe only) · rain radar 2 h with animated DWD radar map and lightning within 50 km (Germany) · NINA civil protection warnings on the video wall (advance warnings only as a header label) · European air quality index (Copernicus CAMS) with two-level ticker · DWD pollen index with ticker at "high" · solar forecast from the energy dashboard · aurora forecast from the NOAA Kp index · major meteor showers (Quadrantids, Eta Aquariids, Perseids, Geminids) with best time, direction and moon · sky events (eclipses visible in Germany, supermoon, blue moon) · all events as header ticker, several at once as short labels · portrait layout for phones · FAULT card when a data source fails · simulations for testing · up to 3 thermometer tiles picked by device · light switch (auto/day/dusk/night) · help with licence credits.

**Install:** add `https://github.com/kanzlerit/wetterfrosch-tv-plus` as a custom repository of type *Dashboard* in the Marketplace/HACS, or copy `wetterfrosch-plus-card.js` to `/config/www/` and add it as a JavaScript module resource. Card type: `custom:wetterfrosch-plus-card`. All options are listed in the German table above.

**Data & privacy:** extra data (UV with clouds, ICON-D2, pressure/wind, air quality, 5-day trend in 2-hour steps, evaporation, radiation/visibility, travel weather) is fetched **directly from the browser** at [Open-Meteo](https://open-meteo.com) (coordinates rounded to ~1 km); rain radar from Bright Sky, lightning and radar map from the DWD map service, Kp index from NOAA – see the German table "Daten & Datenschutz". Set `open_meteo: false` and use your own REST sensors (`examples/rest-sensors.yaml`) to route everything through Home Assistant.

**Licence:** MIT – © 2026 Andreas Lerg (original) and © 2026 Jochen Kanzler - www.kanzler-it.de (extensions); SunCalc © 2026 Volodymyr Agafonkin (BSD-2-Clause). See `LICENSE` and `THIRD_PARTY_LICENSES.md`. No warranty – official warnings take precedence.
