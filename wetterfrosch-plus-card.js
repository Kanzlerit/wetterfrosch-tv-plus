/*!
 * Wetterfrosch TV Plus – Home-Assistant-Wetterkarte / weather card
 * Erweiterte Fassung von „Wetterfrosch TV“ (v1.1.0) von Andreas Lerg.
 * Extended version of "Wetterfrosch TV" (v1.1.0) by Andreas Lerg.
 *
 * Copyright (c) 2026 Andreas Lerg – www.energiewende-tipps.de   (Original)
 * Copyright (c) 2026 Jochen Kanzler - www.kanzler-it.de         (Erweiterungen / extensions)
 * Lizenz / License: MIT (siehe / see LICENSE). Die Urheberrechtshinweise müssen erhalten bleiben.
 *
 * Enthält / contains: Mondauf-/-untergang nach SunCalc, Copyright (c) 2026, Volodymyr Agafonkin,
 * BSD-2-Clause (siehe / see THIRD_PARTY_LICENSES.md).
 *
 * Änderungen gegenüber dem Original / changes compared to the original:
 *  - Sprechblase mit Sprüchen entfernt
 *  - Wetter-Ticker (Laufschrift unten) entfernt
 *  - Videowand 430 -> 320 px hoch, Prognose, Instrumente, Boden, Frosch und Leiter 110 px nach oben
 *    (unten ab y=850 Platz für eine weitere Kachelreihe)
 *  - Option `tiles`: Zusatzkacheln unten (bis 6), Klick öffnet 72-h-Verlauf als Overlay
 *  - Bei aktiver DWD-Warnung: Kopfzeile (Logo, ON AIR, Stufen-Chip) ausgeblendet, Warn-Laufschrift steht dort
 *  - Blinken des Warn-Labels entfernt
 *  - Blinkendes „ON AIR“-Schild entfernt, DWD-Status rückt an seine Stelle
 *  - Polarlicht-Zeile in der Mond-Kachel erst ab Kp 5,5
 *  - Grüne Tafel „keine Warnung“ mittig unter der mittleren Studiolampe
 *  - Kachel UV & Wolken: Balken zeigen UV-Verlauf der nächsten 12 h aus der Stundenprognose
 *  - Option `uv_sensor`: UV-Wert und -Verlauf mit Bewölkung (Open-Meteo-REST-Sensor) statt Met.no-Klarhimmelwert
 *  - Option `icon_d2`: breite Kachel unten rechts mit Bodenfrost / Nebel / Gewitter aus ICON-D2 (48 h), Klick = Detailansicht
 *  - Option `light_mode` (input_select Auto/Tag/Dämmerung/Nacht): Lichtschalter links neben dem Frosch, färbt Studio + Kacheln
 *  - Moderationskarte in der Hand in Warnfarbe mit Warnwort; Antippen des Froschs = große Karten auf der Videowand
 *  - Klick auf Kachel UV mit Wolken: 48-h-Grafik UV mit / ohne Wolken (uv_sensor mit forecast_hours=48)
 *  - Option `pressure_sensor`: Klick auf Luftdruck-Kachel = Verlauf 7 Tage zurück + 7 Tage Prognose
 *    (derselbe Sensor liefert auch Wind/Böen/Richtung → Klick auf Wind-Kachel = 14-Tage-Windgrafik)
 *  - Mond-Kachel: Mondaufgang/-untergang (berechnet nach SunCalc), Beleuchtung + Phase in der Unterzeile
 *  - Moderationskarten: Himmelsereignisse (Finsternisse aus Tabelle ECL, Supermond/Blue Moon berechnet nach Meeus)
 *  - Kaffeetasse + Tisch 1,5-fach, Weltkugel statt Frosch auf der Tasse
 *  - Lichtschalter schmal (nur Symbole) mit „?“-Knopf für eine Kurzhilfe
 *  - Reisewetter-Ortssuche mit Fehlerkorrektur („Meinten Sie …?“)
 *  - Klick auf Kaffeetasse: Reisewetter – Ort suchen, 14-Tage-Vorhersage (Abruf direkt im Browser bei Open-Meteo)
 *  - Option `wind_2m_factor` (Standard 0,5): geschätzter Wind 2 m über Grund in Kachel und Windgrafik; Windgrafik höher, Skala nach Werten
 *  - Zusatzdaten (UV mit Wolken, ICON-D2, Luftdruck/Wind 14 Tage) direkt von Open-Meteo, wenn keine eigenen Sensoren angegeben sind
 *  - Lichtschalter funktioniert auch ohne input_select (Stellung dann je Gerät gespeichert)
 *  - Kurzhilfe mit Lizenz- und Quellenangaben; eigener Kartentyp custom:wetterfrosch-plus-card
 *  - ICON-D2-Kachel füllt alle freien Plätze der unteren Reihe, ab 3 Plätzen mit Regen-Spalte
 *  - Polarlicht-Vorhersage (NOAA SWPC Kp-Index, Option `aurora_sensor` oder direkter Abruf): Zeile in der Mond-Kachel,
 *    Klick = 3-Tage-Grafik, Moderationskarte bei Chance, Laufschrift in der Kopfzeile ab Kp > 6
 *    (wechselt alle 10 s mit der DWD-Warnung, wenn beides aktiv ist)
 *  - STÖRUNG-Karte in der Froschhand, wenn eine Datenquelle ausfällt (antippen = Liste)
 *  - Regenradar 2 h (DWD-Radar-Nowcast über Bright Sky, Option `radar_sensor` oder direkter Abruf): Einblendung unten
 *    auf der Videowand, Klick = 2-h-Grafik; Schirm, REGEN-Spalte der ICON-D2-Kachel und Moderationskarte nutzen das Radar
 */
(() => {
const VERSION = "2.1.0";
const BASED_ON = "Wetterfrosch TV 1.1.0";
const COPYRIGHT = "© Andreas Lerg – www.energiewende-tipps.de", COPY_URL = "https://www.energiewende-tipps.de";
const ORIG_URL = "https://github.com/Andlerg/wetterfrosch-card";
/* Vor der Veröffentlichung auf das eigene Repository ändern / set to your own repository before publishing */
const PLUS_URL = "https://github.com/kanzlerit/wetterfrosch-tv-plus";
const SW = 1600, SH = 1000;
/* Plus: Hochkant-Bühne für Smartphones (automatisch, wenn die Karte schmaler als PT_MAX px ist) */
const PW = 800, PT_MAX = 700;
const DEF = {
  weather: null, sun: "sun.sun", location_name: null, language: "auto",
  outdoor_temperature: null, extra_temperature: null, extra_temperature_name: null, pv_power: null,
  warning_level: null, prewarning_level: null,
  /* lokal: zusätzliche Kachelreihe unten, je { name, entity, entity2?, label2? }, max. 6 */
  tiles: [],
  /* Plus: bis zu 3 Thermometer-Kacheln je { name, device } – Temperatur und Luftfeuchte sucht die Karte am Gerät (im Karteneditor einstellbar); stehen vor `tiles` */
  thermometers: [],
  /* lokal: UV-Sensor mit Bewölkung (z. B. REST-Sensor Open-Meteo) */
  uv_sensor: null,
  /* lokal: REST-Sensor mit ICON-D2-Stundenwerten (Open-Meteo) für die Lokal-Kachel unten rechts */
  icon_d2: null,
  /* lokal: input_select mit Auto / Tag / Dämmerung / Nacht für die Studiofarben */
  light_mode: null,
  /* lokal: REST-Sensor mit Luftdruck 7 Tage zurück / 7 Tage voraus (Attribute time[] + pressure_msl[]) */
  pressure_sensor: null,
  /* lokal: Umrechnungsfaktor 10 m → 2 m über Grund (0,75 offenes Gelände, 0,5 bebaut/Garten) */
  wind_2m_factor: 0.5,
  /* Plus: Koordinaten für Open-Meteo (leer = Standort aus Home Assistant) */
  latitude: null, longitude: null,
  /* Plus: Zusatzdaten direkt von Open-Meteo holen, wenn keine eigenen Sensoren angegeben sind */
  open_meteo: true,
  /* Plus: Himmelsereignisse (Finsternisse, Supermond, Blue Moon) in den Moderationskarten */
  sky_events: true,
  /* Plus: große Meteorströme (ZHR > 25): Moderationskarte, Laufschrift in der Nacht des Höhepunkts, Sternschnuppen auf der Videowand */
  meteors: true,
  /* Plus: Luftqualität (Open-Meteo Air Quality / Copernicus CAMS): Knopf in der Schalterleiste, Zeile in der 24-h-Kachel */
  air_quality: true,
  /* Plus: Schalter für die Simulationen von Luftqualität und Pollenflug (Knöpfe im „?“-Fenster, nur wenn die Entität existiert) */
  aq_simulation: "input_boolean.luftqualitaet_simulation", pollen_simulation: "input_boolean.pollenflug_simulation",
  /* Plus: Schalter für die Sternschnuppen-Simulation (Knopf im „?“-Fenster, nur wenn die Entität existiert) */
  meteor_simulation: "input_boolean.sternschnuppen_simulation",
  /* Plus: Polarlicht-Vorhersage; aurora_sensor = Sensor mit Attributen time[]/kp[]/src[] (sonst direkter Abruf bei NOAA) */
  aurora: true, aurora_sensor: null,
  /* Plus: Schalter für die Polarlicht-Simulation (Knopf im „?“-Fenster, nur wenn die Entität existiert) */
  aurora_simulation: "input_boolean.polarlicht_simulation",
  /* Plus: Warn-App NINA – binary_sensor(en) der NINA-Integration, Liste oder Muster mit * ; nina_dwd: auch DWD-Wetterwarnungen zeigen */
  nina: null, nina_dwd: false,
  /* Plus: Schalter für die NINA-Simulation (Knopf im „?“-Fenster, nur wenn die Entität existiert) */
  nina_simulation: "input_boolean.nina_simulation",
  /* Plus: Regenradar 2 h; radar_sensor = Sensor mit Attributen time[]/mmh[] (sonst direkter Abruf bei Bright Sky, nur Deutschland) */
  radar: true, radar_sensor: null,
  /* Plus: Pollenflug – Sensor mit Attributen types[]/today[]/tomorrow[]/dayafter[] (siehe examples/pollenflug.yaml); Knopf nur mit Sensor */
  pollen_sensor: null,
  /* Plus: Schalter für die Regenradar-Simulation (Knopf im „?“-Fenster, nur wenn die Entität existiert) */
  radar_simulation: "input_boolean.regenradar_simulation",
  /* Plus: rote STÖRUNG-Karte, wenn eine Datenquelle ausfällt */
  fault_card: true,
  /* Plus: Anordnung – auto (hochkant, wenn die Karte schmaler als 700 px ist), landscape oder portrait */
  layout: "auto",
  /* Plus: Blitze in der Nähe (DWD-Blitzdichte, direkt aus dem Browser, nur Deutschland) */
  lightning: true,
  /* Plus: PV-Prognose aus dem Energie-Dashboard (Forecast.Solar o. ä.); pv_today = Sensor „PV heute erzeugt“ (kWh) */
  pv_forecast: true, pv_today: null,
};
const RR_REFRESH = 5 * 60000, RR_TH = 0.1;
/* Plus: Blitze – Suchradius / Warnradius in km, Ebene des DWD-Kartendienstes */
const LT_R = 60, LT_WARN = 50, LT_LAYER = "dwd:Blitzdichte";
const ltLvl = (r, g, b) => r > 150 && g < 70 && b < 70 ? 5 : r > 100 && b > 100 && g < 90 ? 4 : b > r && b > 120 ? 3 : g > r && g > b ? 2 : 1;
const OM_REFRESH = 30 * 60000;
const NOAA_FC = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json";
const NOAA_1M = "https://services.swpc.noaa.gov/json/planetary_k_index_1m.json";
/* Polarlicht-Stufen für mittlere Breiten (~49–52° N): 0 keine · 1 Kamera (Kp 5) · 2 bloßes Auge möglich (Kp 6) · 3 gute Chance (Kp 7+) */
const ACOL = ["#c9b79c", "#7ccf8a", "#2e9e5b", "#7c4dff"];
const auLvl = kp => kp == null ? 0 : kp >= 6.67 ? 3 : kp >= 5.67 ? 2 : kp >= 4.67 ? 1 : 0;
const auG = kp => { const g = Math.floor(kp + 0.34) - 4; return g >= 1 ? Math.min(5, g) : 0; };
const LCOL = ["#4caf50", "#f2c200", "#fb8c00", "#e53935"];
/* lokal: Nachkommastellen je Einheit */
const decFor = u => ["%", "W", "ppm", "lx"].includes(u) ? 0 : ["kW", "kWh", "MW"].includes(u) ? 2 : 1;
/* ältere Schlüssel aus der Entwicklungsversion weiter akzeptieren */
const ALIAS = { outdoor: "outdoor_temperature", attic: "extra_temperature", pv: "pv_power", warn: "warning_level", prewarn: "prewarning_level" };
const WCOL = ["#4caf50", "#ffeb3b", "#fb8c00", "#e53935", "#8e24aa"];

/* ---------- Sprachen / languages ---------- */
const I18N = {
  de: {
    title: "WETTERFROSCH", ticker: "WETTER-TICKER", onair: "ON AIR", yourWeather: "Ihr Wetter für", feels: "gefühlt",
    next24: "NÄCHSTE 24 STUNDEN", trend5: "5-TAGE-TREND", loading: "Prognose wird geladen …", rain: "Regen", today: "Heute",
    index: "Wetterfrosch-Index", idxWords: ["miserabel", "geht so", "ordentlich", "prächtig"], noScript: "Moment … wo ist mein Text?",
    g: { wind: "WIND", press: "LUFTDRUCK", hum: "FEUCHTE", uv: "UV & WOLKEN", sun: "SONNE", moon: "MOND" },
    from: "aus", trendWait: "Tendenz wird ermittelt", inH: "in 3 h", high: "Hoch", low: "Tief", normal: "normal", lowHi: ["T", "H"],
    dew: "Taupunkt", icy: "Glätte!", clouds: "Wolken", uvLow: "UV gering", uvHigh: "Sonnencreme!", daylight: "Tag", fullIn: "voll in", dayAbbr: "T",
    compass: ["N", "O", "S", "W"], oclock: " Uhr",
    wl: ["", "Wetterwarnung", "Markantes Wetter", "Unwetter", "Extremes Unwetter"],
    dwdNone: "DWD · keine Warnung", dwdPre: "DWD · Vorabinfo", dwdLevel: "DWD STUFE", breaking: "EILMELDUNG", dwdWarn: "DWD-WARNUNG", warning: "Warnung",
    tk: { sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", measured: "Am Haus gemessen", pv: "PV-Leistung gerade", hum: "Feuchte",
      lit: "beleuchtet", nextRain: "Nächster Regen ab ca.", noRain: "Kein Regen in den nächsten 24 Stunden", wind: "Wind", windFrom: "aus", until: "bis", of: "von" },
    cond: { "clear-night": "Sternenklar", cloudy: "Bedeckt", exceptional: "Ausnahmewetter", fog: "Nebel", hail: "Hagel", lightning: "Gewitter",
      "lightning-rainy": "Gewitter mit Regen", partlycloudy: "Teils bewölkt", pouring: "Starkregen", rainy: "Regen", snowy: "Schnee",
      "snowy-rainy": "Schneeregen", sunny: "Sonnig", windy: "Windig", "windy-variant": "Windig & wolkig" },
    dirs: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
    dirl: ["Norden", "Nordnordost", "Nordost", "Ostnordost", "Osten", "Ostsüdost", "Südost", "Südsüdost", "Süden", "Südsüdwest", "Südwest", "Westsüdwest", "Westen", "Westnordwest", "Nordwest", "Nordnordwest"],
    bft: ["Windstille", "leiser Zug", "leichte Brise", "schwache Brise", "mäßige Brise", "frische Brise", "starker Wind", "steifer Wind", "stürmischer Wind", "Sturm", "schwerer Sturm", "orkanartiger Sturm", "Orkan"],
    moon: ["Neumond", "zunehmende Sichel", "erstes Viertel", "zunehmender Mond", "Vollmond", "abnehmender Mond", "letztes Viertel", "abnehmende Sichel"],
    area: "Ihren Ort", indoor: "Innen",
    tapHist: "Antippen: Verlauf 72 h", hist72: "LETZTE 72 STUNDEN", histLoad: "Verlauf wird geladen …", histErr: "Verlauf konnte nicht geladen werden.",
    histNone: "Keine Daten im Zeitraum.", cur: "aktuell", min: "min", max: "max", lvl: "STUFE", uvCloud: "UV MIT WOLKEN", lTitle: "LICHT", lAuto: "Auto", lDay: "Tag", lDusk: "Dämmerung", lNight: "Nacht",
    cd: { tomorrow: "MORGEN", rain: "REGEN", sunmoon: "SONNE & MOND", hint: "antippen = nächste Karte" },
    ix: { intro: "Der Wetterfrosch-Index fasst Wetterlage, Wind und Luftdruck zu einer Note von 0 bis 3 zusammen. Je höher der Index, desto höher klettert der Frosch auf seiner Leiter.",
      base: "Grundwert", baseTxt: "Ausgangswert für jedes Wetter", cond: "Wetterlage", wind: "Wind", windNote: "kein Abzug (erst ab 35 km/h)", windMinus: "stürmisch, Abzug ab 35 km/h",
      press: "Luftdruck", pressNote: "1013 hPa = neutral, je 20 hPa ±1, höchstens ±0,6", sum: "Summe", rounded: "gerundet:",
      tip: "Sonne bringt +1,5, leichte Bewölkung +0,6 · Regen/Schnee/Gewitter −1,5, Nebel oder bedeckt −0,5 · Sturm −0,6 · hoher Luftdruck hebt, tiefer senkt den Index." },
    help: { title: "So funktioniert Wetterfrosch TV Plus", items: [
      ["🐸", "Frosch antippen", "Moderationskarten: Warnungen, Morgen, Regen, Lokal, Sonne & Mond, Himmelsereignisse – weiter tippen blättert."],
      ["☕", "Kaffeetasse antippen", "Reisewetter: Ort, See, Berg oder Sehenswürdigkeit eingeben (z. B. Gardasee, Zugspitze, Eiffelturm) – Vorhersage für 14 Tage, mit Tippfehler-Korrektur."],
      ["📊", "Kacheln antippen", "Wind und Luftdruck: 7 Tage zurück und voraus · UV: 48 h mit/ohne Wolken · Feuchte: Verdunstung und Luftfeuchte 72 h zurück und voraus · Sonne: Globalstrahlung und Sichtweite 72 h zurück und voraus · eigene Kacheln (z. B. Thermometer, PV): 72 h."],
      ["⚠", "Lokal · ICON-D2", "Bodenfrost, Nebel und Gewitter für 48 h aus dem 2-km-Modell des DWD; antippen für Details."],
      ["💡", "Lichtschalter", "A = automatisch nach Sonnenstand · ☀ Tag · ◐ Dämmerung · ☾ Nacht – färbt Studio und Kacheln. Darunter: ≋ Luftqualität, 🌼 Pollenflug (siehe unten) und der Radar-Knopf für das DWD-Regenradar."],
      ["🪜", "Leiter & Frosch", "Je höher der Frosch, desto besser das Wetter (Index 0–3, Schild antippen = Erklärung). Bei DWD-Warnung hält er eine Warnkarte, fällt eine Datenquelle aus, eine große rote STÖRUNG-Karte (antippen = was ausgefallen ist); ab 30 °C schwitzt er und hat ein Eis in der Hand; bei Regen trägt er Regenmantel, Gummistiefel und den Regenbogenschirm."],
      ["📢", "Kopfzeile", "Bei DWD-Warnung, Gewitter in der Nähe, Regen in den nächsten 2 h (DWD-Radar), Luft-Information/-Warnung (Ozon ab 180/240 µg/m³, NO₂ ab 360/400, SO₂ ab 450/500 oder Luftindex schlecht/sehr schlecht in den nächsten 24 h), Pollenflug „hoch“ heute oder morgen, Polarlicht ab Kp > 6 oder in der Nacht eines Sternschnuppen-Höhepunkts läuft dort eine Laufschrift (Gewitter/Regen antippen = Radarkarte). Bei mehreren Ereignissen stehen kurze Schilder nebeneinander – Maus darauf oder antippen zeigt die Laufschrift. Sonst Senderlogo und Warnstatus."],
      ["🌌", "Polarlicht", "Mond-Kachel zeigt ab Kp 5,5 eine Polarlicht-Zeile; antippen = Kp-Verlauf und Vorhersage für 3 Nächte mit Bewölkung. Nachts ab Kp 6,5 leuchtet über dem Haus ein Polarlicht."],
      ["≋", "Luftqualität", "Knopf in der Schalterleiste: ab Index 50 farbiger Ring in der Farbe der Stufe (gelb mäßig, rot schlecht, dunkelrot sehr schlecht, lila extrem schlecht), darunter grau; antippen = Index und Schadstoffe 72 h zurück und voraus. In der 24-h-Kachel links „Luftqualität 24 h“. Laufschrift oben: Information ab Ozon 180 µg/m³, NO₂ 360, SO₂ 450 oder Index schlecht; Warnung ab Ozon 240, NO₂ 400, SO₂ 500 oder Index sehr schlecht (Modellwerte Copernicus CAMS)."],
      ["🌼", "Pollenflug", "Knopf in der Schalterleiste, Ring nach der Belastung heute: orange bei „mittel bis hoch“, rot bei „hoch“, sonst grau; antippen = 8 Pollenarten für heute, morgen und übermorgen (DWD-Pollenflug-Gefahrenindex, Ausgabe täglich gegen 11 Uhr). Ist eine Pollenart heute oder morgen „hoch“, läuft oben eine Laufschrift, dazu eine Moderationskarte."],
      ["☄", "Sternschnuppen","Große Meteorströme mit mehr als 25 pro Stunde (Quadrantiden, Eta-Aquariiden, Perseiden, Geminiden): ab 7 Tage vorher eine Moderationskarte, in der Nacht des Höhepunkts eine Laufschrift oben mit bester Zeit, Blickrichtung und Mond. Solange der Strom aktiv ist, ziehen nachts Sternschnuppen über das Haus."],
      ["⚡", "Gewitter", "Blitzt es im Umkreis von 50 km (DWD-Blitzdichte, letzte 15 min), läuft oben eine Gewitter-Laufschrift mit Entfernung, Richtung und ob es näher kommt; der Frosch hält eine gelbe Blitz-Karte, der Radar-Knopf bekommt ein ⚡. Auf der Radarkarte sind die Blitze als zweite Ebene zu sehen."],
      ["☀", "PV-Prognose", "Die PV-Kachel zeigt den erwarteten Ertrag für heute und morgen (Forecast.Solar aus dem Energie-Dashboard); antippen = Stundenverlauf, heute mit dem tatsächlichen Ertrag."],
      ["🏠", "Videowand", "Aktuelles Wetter mit Temperatur; die Wetterfahne auf dem Haus zeigt die echte Windrichtung. Bei einer NINA-Warnung (z. B. Hochwasser, Gefahrstoffe, Polizei) steht dort die Warnung – antippen = ganze Meldung."]],
      docs: "Beschreibung & Lizenzen", based: "Basiert auf", ext: "Erweiterungen", moon: "Mondauf-/-untergang:", meeus: "Vollmond/Supermond nach J. Meeus",
      data: "Daten:", ecl: "Finsternis-Termine:", maps: "Karten & Ortssuche:", osmC: "-Mitwirkende", dwdWhat: "Warnungen, Radar, Blitze, Pollen, ICON", imoWhat: "Meteorströme", noWarranty: "Ohne Gewähr – amtliche Warnungen des DWD sind maßgeblich." },
    trip: { title: "Reisewetter", ph: "Ort eingeben, z. B. Gardasee", go: "Anzeigen", hint: "Ort eingeben und Enter drücken – du bekommst das Wetter der nächsten 14 Tage.",
      searching: "Suche …", none: "Ort nicht gefunden – auch keine ähnlichen Namen. Anders schreiben oder größeren Ort probieren.", pick: "Mehrere Orte gefunden – bitte auswählen:",
      didYou: "„%s“ nicht gefunden. Meinten Sie …?",
      kinds: { lake: "See", reservoir: "Stausee", water: "Gewässer", river: "Fluss", bay: "Bucht", beach: "Strand", island: "Insel", islet: "Insel", archipelago: "Inselgruppe",
        peak: "Berg", volcano: "Vulkan", ridge: "Bergkamm", glacier: "Gletscher", mountain_range: "Gebirge", valley: "Tal", cape: "Kap", saddle: "Pass", mountain_pass: "Pass",
        attraction: "Sehenswürdigkeit", viewpoint: "Aussichtspunkt", museum: "Museum", theme_park: "Freizeitpark", zoo: "Zoo", castle: "Burg/Schloss", monument: "Denkmal",
        ruins: "Ruine", tower: "Turm", lighthouse: "Leuchtturm", national_park: "Nationalpark", protected_area: "Schutzgebiet", park: "Park", nature_reserve: "Naturschutzgebiet",
        marina: "Hafen", region: "Region", alpine_hut: "Berghütte", ski: "Skigebiet", winter_sports: "Skigebiet" },
      err: "Daten konnten nicht geladen werden (keine Internetverbindung?).", loading: "Lade Wetter für", temp: "Temperatur", rain: "Regen · Wahrsch.",
      gust: "Böen max", sun: "Sonne", uncertain: "ab der gestrichelten Linie (Tag 8) wird die Vorhersage unsicherer", src: "Daten: Open-Meteo (Modellwerte)" },
    ev: { title: "HIMMELSEREIGNISSE", supermoon: "Supermond", blue: "Blue Moon", superBlue: "Super-Blue-Moon", dist: "Entfernung nur",
      bigger: "Mond wirkt größer und heller", blueTxt: "zweiter Vollmond in diesem Monat", solar: "Partielle Sonnenfinsternis", solarS: "Sonnenfinsternis",
      blood: "Blutmond – totale Mondfinsternis", bloodS: "Blutmond (totale MoFi)", lunarPar: "Partielle Mondfinsternis", lunarPen: "Halbschatten-Mondfinsternis",
      lunarS: "Mondfinsternis", visFull: "in Deutschland vollständig sichtbar", visPartL: "in Deutschland nur teilweise sichtbar (Mond geht auf/unter)",
      visPartS: "in Deutschland nur teilweise sichtbar (Sonne tief)", bloodT: "Blutmond", totalL: "totale Mondfinsternis",
      glasses: "Nur mit Finsternisbrille ansehen!", faint: "nur schwache Abdunklung" },
    uvp: { title: "UV-Index", sub: "NÄCHSTE 48 STUNDEN · MIT UND OHNE WOLKEN", withC: "mit Wolken", clear: "klarer Himmel", at: "um",
      cut: "Wolken dämpfen um", scale: "Stufen: grün < 3 · gelb < 6 · orange < 8 · rot < 11", src: "Daten: Open-Meteo (DWD ICON / ECMWF)" },
    prp: { title: "Luftdruck", sub: "LETZTE 7 TAGE UND NÄCHSTE 7 TAGE · AUF MEERESHÖHE", now: "jetzt", high: "Hochdruck", low: "Tiefdruck",
      past: "Letzte 7 Tage", next: "Nächste 7 Tage", trend: "Tendenz", rise: "steigend – eher freundlich", fall: "fallend – eher unbeständig",
      steady: "gleichbleibend", min: "tiefster", max: "höchster", pastL: "Verlauf", nextL: "Prognose", src: "Daten: Open-Meteo (Modellwerte)" },
    wdp: { title: "Wind", sub: "LETZTE 7 TAGE UND NÄCHSTE 7 TAGE · 10 M ÜBER GRUND", now: "jetzt", past: "Letzte 7 Tage", next: "Nächste 7 Tage",
      gmax: "Böen max", on: "am", mostly: "meist aus", gust1: "Windböen (DWD)", gust2: "Sturmböen (DWD)", gust3: "schwere Sturmböen (DWD)",
      meanP: "Mittelwind Verlauf", meanF: "Mittelwind Prognose", gusts: "Böen", dirL: "Windrichtung (alle 12 h)", src: "Daten: Open-Meteo (Modellwerte)",
      m2: "2 m über Grund, geschätzt", calm: "DWD-Böengrenzen (ab 50 km/h) nicht erreicht" },
    lc: { title: "LOKAL · ICON-D2 · 48 H", frost: "BODENFROST", fog: "NEBEL", storm: "GEWITTER", noFrost: "kein Bodenfrost", ground: "Boden",
      airFrost: "auch Luftfrost", noFog: "kein Nebel", fogTxt: "Nebel, Sicht unter 1 km", rime: "Reifnebel – Glätte!", hfog: "Hochnebel / tiefe Wolken",
      noStorm: "keine Gewitter", rain48: "Regen 48 h:", rainT: "REGEN", noRain: "kein Regen", dry48: "48 h trocken", now: "jetzt", tomorrow: "morgen", noData: "Keine ICON-D2-Daten",
      detail: "LOKALE VORHERSAGE · DWD ICON-D2 (2 km) · 48 STUNDEN", src: "Daten: DWD ICON-D2 über Open-Meteo", upd: "aktualisiert",
      pTemp: "TEMPERATUR LUFT / BODEN", pFog: "NEBEL · HOCHNEBEL · TIEFE WOLKEN", pRain: "NIEDERSCHLAG & GEWITTER",
      air: "Luft 2 m", soil: "Boden", dew: "Taupunkt", lowc: "tiefe Wolken", fogL: "Nebel", hfogL: "Hochnebel", rain: "Regen", shower: "Schauer",
      stormL: "Gewitter möglich", heavy: "Starkregen!", frostL: "Bodenfrost", to: "bis" },
    au: { title: "Polarlicht", sub: "KP-INDEX · 2 TAGE ZURÜCK UND 3 TAGE VORAUS · NOAA SWPC", short: "Polarlicht", card: "POLARLICHT-CHANCE",
      ban: "POLARLICHT", hand: "POLARLICHT", lvl: ["keine Chance", "nur mit Kamera, tief im Norden", "mit bloßem Auge möglich", "gute Chance, auch mit bloßem Auge"],
      lvlS: ["keine Chance", "Kamera-Chance", "sichtbar möglich", "gute Chance"],
      tonight: "heute Nacht", tmrw: "morgen Nacht", nightOf: "Nacht auf", upTo: "Kp bis", strongest: "am stärksten", north: "Blick nach Norden",
      dark: "möglichst dunkler Ort ohne Straßenlicht", sky: "Himmel", clear: "überwiegend klar", mixed: "wechselnd bewölkt", cloudy: "bewölkt – kaum Sicht",
      ccUnk: "Bewölkung noch unbekannt", expected: "Polarlichter möglich –", exp2: "erwartet", now: "jetzt", live: "JETZT Kp", src: "Quelle: NOAA SWPC",
      t5: "Kamera", t6: "bloßes Auge möglich", t7: "gute Chance", obs: "gemessen", pred: "Vorhersage", cc: "Wolken % (ICON-D2)", night: "Nacht (Sonne unter −12°)",
      note: "Für ca. 49–52° N · Vorhersage über 24 h hinaus unsicher (Ankunft von Sonnenstürmen ±6–12 h)", srcL: "Daten: NOAA SWPC · Bewölkung: DWD ICON-D2", noData: "Keine Kp-Daten",
      simOff: "Polarlicht-Simulation starten (Kp 4 → 7,5)", simOn: "Polarlicht-Simulation läuft – beenden", simBusy: "wird geschaltet …" },
    d5p: { title: "5-Tage-Trend · alle 2 Stunden", sub: "TEMPERATUR · REGEN (MM IN 2 H / WAHRSCHEINLICHKEIT) · WIND (BÖEN)", load: "Vorhersage wird geladen …", err: "Vorhersage konnte nicht geladen werden", off: "Open-Meteo ist abgeschaltet (open_meteo: false)", src: "Quelle: Open-Meteo (Modell best_match, in Deutschland DWD ICON)", sum: "Regen" },
    evp: { title: "Verdunstung & Luftfeuchte", sub: "72 STUNDEN ZURÜCK UND 72 STUNDEN VORAUS · OBEN TAGESSUMME TATSÄCHLICH / POTENZIELL",
      ev: "Verdunstung (mm pro Stunde)", hum: "Luftfeuchte (%)", act: "tatsächliche Verdunstung", pot: "potenzielle Verdunstung (Gras, ET₀)", humL: "Luftfeuchte",
      dash: "gestrichelt/hell = Vorhersage · lila = Tau", past: "Letzte 72 h", next: "Nächste 72 h", potS: "potenziell", humNow: "Luftfeuchte jetzt", range: "Spanne",
      now: "jetzt", load: "Daten werden geladen …", err: "Daten konnten nicht geladen werden (keine Internetverbindung?).",
      off: "Open-Meteo ist ausgeschaltet (open_meteo: false).", src: "Daten: Open-Meteo (Modellwerte, CC BY 4.0)" },
    aq: { title: "Luftqualität", sub: "EUROPÄISCHER LUFTQUALITÄTSINDEX (EAQI) · 72 STUNDEN ZURÜCK UND 72 STUNDEN VORAUS", btn: "Luftqualität",
      lvl: ["gut", "ausreichend", "mäßig", "schlecht", "sehr schlecht", "extrem schlecht"], idx: "Index (EAQI, Stundenwert)", subs: "Schadstoffe (µg/m³)",
      name: { pm2_5: "Feinstaub PM2,5", pm10: "Feinstaub PM10", no2: "Stickstoffdioxid", o3: "Ozon", so2: "Schwefeldioxid" },
      now: "Jetzt", dom: "maßgeblich", next24: "Nächste 24 h", max: "bis", peakAt: "am höchsten", past: "Letzte 72 h", range: "Spanne",
      line: "Luftqualität 24 h", dash: "gestrichelt/hell = Vorhersage", src: "Daten: Open-Meteo Air Quality (Copernicus CAMS, Modellwerte, CC BY 4.0)",
      nameS: { pm2_5: "Feinstaub", pm10: "Feinstaub", no2: "NO₂", o3: "Ozon", so2: "SO₂" }, idxShort: "Luftindex", upTo: "bis",
      ban1: "LUFT-INFORMATION", ban2: "LUFT-WARNUNG", ev1: "Luft-Information", ev2: "Luft-Warnung", nowTo: "jetzt bis", from: "ab", to: "bis",
      infoT: "Informationsschwelle", alarmT: "Alarmschwelle",
      adv1: "Empfindliche Personen (Asthma, Herz-Kreislauf, Kinder, Ältere) sollten längere Anstrengung im Freien einschränken",
      adv2: "Anstrengung im Freien vermeiden – empfindliche Personen möglichst drinnen bleiben, Fenster zu den Spitzenzeiten geschlossen halten",
      adv1S: "Empfindliche Personen: draußen schonen", adv2S: "Anstrengung im Freien vermeiden",
      o3tip: "Ozon ist am Nachmittag am höchsten – Sport im Freien besser morgens",
      srcS: "Modellwerte Copernicus CAMS – amtliche Messwerte beim Landesamt für Umwelt",
      simOff: "Luft-Simulation starten (Ozon steigt bis 250 µg/m³)", simOn: "Luft-Simulation läuft – beenden" },
    svp: { title: "Globalstrahlung & Sichtweite", sub: "72 STUNDEN ZURÜCK UND 72 STUNDEN VORAUS · OBEN TAGESSUMME DER STRAHLUNG",
      rad: "Globalstrahlung (W/m², Stundenmittel)", vis: "Sichtweite (logarithmisch)", radL: "Globalstrahlung (Sonne + Himmel)", visL: "Sichtweite",
      dash: "gestrichelt/hell = Vorhersage", fog: "Nebel < 1 km", haze: "Dunst 1–5 km", peak: "Spitze", visNow: "Sichtweite jetzt",
      fogAt: "Nebel möglich ab", hrs: "Std.", noFog: "kein Nebel in den nächsten 72 h" },
    q: { om: "Wetterdaten von Open-Meteo.com", mod: "aufbereitet", dwdQ: "Quelle:", dwdB: "Datenbasis:", dwdMod: "eigene Elemente ergänzt", map: "Karte",
      osm: "OpenStreetMap-Mitwirkende", more: "weitere Quellen unter ?" },
    evb: { dwd: "DWD-Warnung Stufe", lt: "Gewitter", au: "Polarlicht Kp", met: "Sternschnuppen", in: "in", min: "min", now: "jetzt" },
    met: { names: { QUA: "Quadrantiden", ETA: "Eta-Aquariiden", PER: "Perseiden", GEM: "Geminiden" }, ban: "STERNSCHNUPPEN", card: "STERNSCHNUPPEN",
      peak: "Höhepunkt", tonight: "heute Nacht", tmrw: "morgen Nacht", night: "Nacht", upTo: "bis zu", perH: "pro Stunde", ideal: "(ideal)", idealL: "unter idealen Bedingungen", cc: ["klar", "wechselnd bewölkt", "bewölkt"],
      nowR: "derzeit etwa", best: "beste Zeit", to: "bis", look: "Blick nach", lowRad: "Radiant tief – erst kurz vor der Dämmerung", moon: "Mond",
      moonBad: "stört", moonOk: "stört kaum", moonDown: "dann schon untergegangen", sky: "Himmel", over: "Höhepunkt vorbei", activeTo: "aktiv bis", peakOf: "Höhepunkt der",
      tip: "am besten liegend, abseits von Straßenlicht, Augen 20 min an die Dunkelheit gewöhnen", src: "Daten: IMO-Liste der Meteorströme",
      simOff: "Sternschnuppen-Simulation starten (Perseiden)", simOn: "Sternschnuppen-Simulation läuft – beenden" },
    nina: { title: "Warnungen aus der Warn-App NINA", sev: { extreme: "EXTREME GEFAHR", severe: "GEFAHR", moderate: "WARNUNG", minor: "INFORMATION", pre: "VORWARNUNG" },
      since: "seit", tap: "Antippen: ganze Meldung mit Handlungsempfehlungen", actions: "Handlungsempfehlungen", more: "Weitere Informationen",
      none: "Zurzeit keine NINA-Warnung.", src: "Quelle: Warn-App NINA (Bundesamt für Bevölkerungsschutz und Katastrophenhilfe) – maßgeblich sind die Meldungen der Behörden.",
      simOff: "NINA-Simulation starten", simOn: "NINA-Simulation läuft – beenden",
      simW: [{ severity: "severe", sender: "Landratsamt Musterkreis (Simulation)", headline: "SIMULATION: Hochwasser am Musterbach",
          description: "Dies ist eine Testmeldung des Wetterfroschs – keine echte Warnung.\nAufgrund anhaltender Niederschläge steigt der Pegel des Musterbachs. Im Bereich Musterstadt ist mit überfluteten Straßen und Kellern zu rechnen.",
          recommended_actions: "Testmeldung – nichts zu tun. Im Ernstfall: überflutete Straßen meiden, Keller sichern, Anweisungen der Einsatzkräfte folgen.", affected_areas: "Landkreis Musterkreis: Musterstadt" },
        { severity: "moderate", sender: "Integrierte Leitstelle Musterkreis (Simulation)", headline: "SIMULATION: Gefahrstoffaustritt – Fenster und Türen schließen",
          description: "Dies ist eine Testmeldung des Wetterfroschs – keine echte Warnung.\nBei einem Brand in einem Gewerbebetrieb ist Rauch ausgetreten.",
          recommended_actions: "Testmeldung – nichts zu tun. Im Ernstfall: Fenster und Türen schließen, Lüftung ausschalten, Radio hören.", affected_areas: "Landkreis Musterkreis" }] },
    flt: { card: "STÖRUNG", n: n => n === 1 ? "1 Quelle" : `${n} Quellen`, title: "Störung bei den Wetterdaten",
      intro: "Diese Datenquellen liefern gerade nichts Neues. Die Anzeige kann veraltet oder unvollständig sein.",
      unavail: "nicht verfügbar", unknown: "Zustand unbekannt", missing: "Entität nicht gefunden", stale: "keine neuen Daten", fetch: "Abruf fehlgeschlagen", noFc: "keine Vorhersage erhalten",
      since: "seit", none: "Zurzeit keine Störung – alle Quellen liefern Daten.",
      tip: "Meist ein kurzer Ausfall beim Anbieter oder der Internetverbindung; die Karte verschwindet von selbst, sobald wieder Daten kommen. Hält es länger an: Integration bzw. Protokoll in Home Assistant prüfen.",
      src: { weather: "Wettervorhersage (Wetter-Entität)", uv: "UV-Index (Open-Meteo)", d2: "ICON-D2 Lokalvorhersage (Open-Meteo)", pw: "Luftdruck & Wind (Open-Meteo)",
        au: "Polarlicht Kp (NOAA SWPC)", rr: "Regenradar (Bright Sky / DWD)", po: "Pollenflug (DWD)", lt: "Blitze (DWD-Kartendienst)", dwd: "DWD-Warnstufe", dwdPre: "DWD-Vorwarnstufe", nina: "NINA-Warnung",
        fc: "Stunden-/Tagesvorhersage (Wetter-Entität)", pv: "PV-Prognose (Energie-Dashboard)", sens: "Sensor", aq: "Luftqualität (Open-Meteo/CAMS)" } },
    rr: { kind: { rain: "Regen", sleet: "Schneeregen", snow: "Schnee" }, icon: { rain: "☔", sleet: "🌨", snow: "❄" },
      nowT: { rain: "Es regnet", sleet: "Es fällt Schneeregen", snow: "Es schneit" }, inT: "in", min: "Min", from: "ab", to: "bis", approx: "ca.",
      beyond: "über", beyondEnd: "hinaus", endsAt: "endet gegen", lasts: "hält bis mindestens", lastsEnd: "an", heavy: "Starkregen",
      chip: "RADAR", tap: "antippen ›", radar: "Radar", now: "jetzt", dry: "Regenradar: 2 h trocken", then: "danach", dryTxt: "Kein Niederschlag in den nächsten 2 Stunden",
      title: "Regenradar – die nächsten 2 Stunden", sub: "DWD-RADAR-NOWCAST IN 5-MINUTEN-SCHRITTEN · STÄRKSTE ZELLE IM UMKREIS VON CA. 1,5 KM",
      sum: "Summe 2 h", max: "max", at: "um", bands: ["leicht", "mäßig", "stark (ab 10 mm/h)"], noData: "Keine Radardaten",
      src: "Daten: Deutscher Wetterdienst (Radar-Nowcast RV) über Bright Sky (brightsky.dev)", upd: "Stand",
      sim: "SIMULATION", simOff: "Regenradar-Simulation starten (Gewitter mit Schauer zieht durch)", simOn: "Regenradar-Simulation läuft – beenden",
      radarL: "Regenradar", dry2: "2 h trocken",
      mapTab: "🗺 Radarkarte", chartTab: "📊 2-h-Grafik", mapTitle: "Regenradar – 1 h zurück, 2 h Vorhersage", ago: "vor %s Min", fc: "Vorhersage", nowL: "jetzt",
      mapSrc: "Radar: © Deutscher Wetterdienst (RV-Komposit, maps.dwd.de) · Karte: © OpenStreetMap-Mitwirkende, terrestris", mapNote: "Die Simulation (Regen und Blitze) betrifft nur Meldungen und Grafik – die Karte zeigt immer das echte Radar." },
    lt: { ban: "GEWITTER", near: "Blitze", km: "km", dir: "Richtung", toward: "kommt näher", away: "zieht ab", stay: "", lv: ["", "schwach", "mäßig", "kräftig", "stark", "sehr stark"],
      card: "⚡ GEWITTER IN DER NÄHE", hand: "BLITZ", upd: "Stand", src: "DWD-Blitzdichte · Blitze der letzten 15 min", layer: "⚡ Blitze (15 min)", strength: "Stärke" },
    pvf: { short: "Prognose heute", tom: "morgen", title: "PV-Prognose", sub: "ERWARTETER ERTRAG JE STUNDE · BALKEN HELL = PROGNOSE · KRÄFTIG = TATSÄCHLICH",
      today: "Heute", tomorrow: "Morgen", fc: "Prognose", act: "bisher", rest: "noch", peak: "Spitze", card: "☀ PV-PROGNOSE", none: "Keine PV-Prognose – Forecast.Solar im Energie-Dashboard eintragen",
      src: "Prognose: Forecast.Solar (Energie-Dashboard) · Ist-Werte: Wechselrichter" },
    pl: { title: "Pollenflug", sub: "Pollenflug-Gefahrenindex des DWD", type: "Pollenart", days: ["Heute", "Morgen", "Übermorgen"],
      lv: { "-1": "–", 0: "keine", 0.5: "keine bis gering", 1: "gering", 1.5: "gering bis mittel", 2: "mittel", 2.5: "mittel bis hoch", 3: "hoch" },
      none: "Zurzeit fliegen keine Pollen – Winterpause. Meist beginnt die Hasel ab Januar/Februar.", region: "Region", upd: "Stand DWD",
      src: "Daten: Deutscher Wetterdienst, Pollenflug-Gefahrenindex (opendata.dwd.de) · Ausgabe täglich gegen 11 Uhr",
      simOff: "Pollen-Simulation starten (starker Frühjahrsflug)", simOn: "Pollen-Simulation läuft – beenden",
      ban: "POLLENFLUG HOCH", ev: "Pollenflug hoch", srcS: "Quelle: DWD-Pollenflug-Gefahrenindex" },
    noWeather: "Keine Wetter-Entität gefunden", pickWeather: "Bitte im Karteneditor eine <code>weather.*</code>-Entität auswählen.",
  },
  en: {
    title: "WEATHER FROG", ticker: "WEATHER TICKER", onair: "ON AIR", yourWeather: "Your weather for", feels: "feels like",
    next24: "NEXT 24 HOURS", trend5: "5-DAY TREND", loading: "Loading forecast …", rain: "Rain", today: "Today",
    index: "Weather Frog Index", idxWords: ["miserable", "so-so", "decent", "splendid"], noScript: "Hang on … where's my script?",
    g: { wind: "WIND", press: "PRESSURE", hum: "HUMIDITY", uv: "UV & CLOUDS", sun: "SUN", moon: "MOON" },
    from: "from", trendWait: "Determining trend", inH: "in 3 h", high: "High", low: "Low", normal: "normal", lowHi: ["L", "H"],
    dew: "Dew point", icy: "Icy!", clouds: "Clouds", uvLow: "UV low", uvHigh: "Sunscreen!", daylight: "daylight", fullIn: "full in", dayAbbr: "d",
    compass: ["N", "E", "S", "W"], oclock: "",
    wl: ["", "Weather warning", "Significant weather", "Severe weather", "Extreme weather"],
    dwdNone: "DWD · no warning", dwdPre: "DWD · advance notice", dwdLevel: "DWD LEVEL", breaking: "BREAKING NEWS", dwdWarn: "DWD WARNING", warning: "warning",
    tk: { sunrise: "Sunrise", sunset: "Sunset", measured: "Measured at the house", pv: "Solar output right now", hum: "Humidity",
      lit: "illuminated", nextRain: "Next rain from about", noRain: "No rain in the next 24 hours", wind: "Wind", windFrom: "from the", until: "until", of: "of" },
    cond: { "clear-night": "Clear night", cloudy: "Cloudy", exceptional: "Exceptional", fog: "Fog", hail: "Hail", lightning: "Thunderstorm",
      "lightning-rainy": "Thunder & rain", partlycloudy: "Partly cloudy", pouring: "Pouring rain", rainy: "Rain", snowy: "Snow",
      "snowy-rainy": "Sleet", sunny: "Sunny", windy: "Windy", "windy-variant": "Windy & cloudy" },
    dirs: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
    dirl: ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast", "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"],
    bft: ["calm", "light air", "light breeze", "gentle breeze", "moderate breeze", "fresh breeze", "strong breeze", "near gale", "gale", "strong gale", "storm", "violent storm", "hurricane"],
    moon: ["new moon", "waxing crescent", "first quarter", "waxing gibbous", "full moon", "waning gibbous", "last quarter", "waning crescent"],
    area: "your area", indoor: "Indoors",
    tapHist: "Tap: 72 h history", hist72: "LAST 72 HOURS", histLoad: "Loading history …", histErr: "Could not load history.",
    histNone: "No data in this period.", cur: "now", min: "min", max: "max", lvl: "LEVEL", uvCloud: "UV WITH CLOUDS", lTitle: "LIGHT", lAuto: "Auto", lDay: "Day", lDusk: "Dusk", lNight: "Night",
    cd: { tomorrow: "TOMORROW", rain: "RAIN", sunmoon: "SUN & MOON", hint: "tap = next card" },
    ix: { intro: "The Weather Frog Index combines conditions, wind and air pressure into a score from 0 to 3. The higher the index, the higher the frog climbs his ladder.",
      base: "Base value", baseTxt: "starting point for any weather", cond: "Conditions", wind: "Wind", windNote: "no deduction (only from 35 km/h)", windMinus: "stormy, deduction from 35 km/h",
      press: "Air pressure", pressNote: "1013 hPa = neutral, ±1 per 20 hPa, max ±0.6", sum: "Total", rounded: "rounded:",
      tip: "Sun +1.5, partly cloudy +0.6 · rain/snow/thunder −1.5, fog or overcast −0.5 · storm −0.6 · high pressure raises, low pressure lowers the index." },
    help: { title: "How Weather Frog TV Plus works", items: [
      ["🐸", "Tap the frog", "Presenter cards: warnings, tomorrow, rain, local, sun & moon, sky events – tap again to flip."],
      ["☕", "Tap the coffee cup", "Travel weather: enter a place, lake, mountain or sight (e.g. Lake Garda, Zugspitze, Eiffel Tower) – 14-day forecast with typo correction."],
      ["📊", "Tap the tiles", "Wind and pressure: 7 days back and ahead · UV: 48 h with/without clouds · humidity: evaporation and humidity 72 h back and ahead · sun: solar radiation and visibility 72 h back and ahead · your own tiles (e.g. thermometers, PV): 72 h."],
      ["⚠", "Local · ICON-D2", "Ground frost, fog and thunderstorms for 48 h from DWD's 2 km model; tap for details."],
      ["💡", "Light switch", "A = automatic by sun position · ☀ day · ◐ dusk · ☾ night – colours studio and tiles. Below: ≋ air quality, 🌼 pollen (see below) and the radar button for the DWD rain radar."],
      ["🪜", "Ladder & frog", "The higher the frog, the better the weather (index 0–3, tap the sign for details). With a DWD warning he holds a warning card, if a data source fails a big red FAULT card (tap = what failed); from 30 °C he sweats and has an ice cream; in the rain he wears a raincoat, wellies and the rainbow umbrella."],
      ["📢", "Header", "With a DWD warning, a thunderstorm nearby, rain within 2 h (DWD radar), air quality info/warning (ozone from 180/240 µg/m³, NO₂ from 360/400, SO₂ from 450/500 or air index poor/very poor within 24 h), high pollen today or tomorrow, aurora above Kp 6 or in the peak night of a meteor shower a ticker runs there (tap thunderstorm/rain = radar map). With several events short labels appear side by side – hover or tap one to see its ticker. Otherwise station logo and warning status."],
      ["🌌", "Aurora", "The moon tile shows an aurora line from Kp 5.5; tap for Kp history and 3-night forecast with clouds. At night from Kp 6.5 an aurora glows above the house."],
      ["≋", "Air quality", "Button in the switch bar: from index 50 a ring in the level colour (yellow moderate, red poor, dark red very poor, purple extremely poor), grey below; tap = index and pollutants 72 h back and ahead. “Air quality 24 h” line on the left of the 24-hour tile. Header ticker: information from ozone 180 µg/m³, NO₂ 360, SO₂ 450 or index poor; warning from ozone 240, NO₂ 400, SO₂ 500 or index very poor (Copernicus CAMS model values)."],
      ["🌼", "Pollen", "Button in the switch bar, ring for today's load: orange for “medium to high”, red for “high”, otherwise grey; tap = 8 pollen types for today, tomorrow and the day after (DWD pollen hazard index, issued daily around 11 am). If a pollen type is “high” today or tomorrow, a ticker runs at the top, plus a presenter card."],
      ["☄", "Shooting stars","Major meteor showers with more than 25 per hour (Quadrantids, Eta Aquariids, Perseids, Geminids): a presenter card from 7 days before, a ticker at the top in the peak night with best time, direction and moon. While the shower is active, shooting stars cross the sky above the house at night."],
      ["⚡", "Thunderstorms", "If lightning strikes within 50 km (DWD lightning density, last 15 min), a thunderstorm ticker with distance, direction and trend runs at the top; the frog holds a yellow lightning card and the radar button gets a ⚡. The radar map shows lightning as a second layer."],
      ["☀", "Solar forecast", "The PV tile shows the expected yield for today and tomorrow (Forecast.Solar from the energy dashboard); tap for the hourly chart, today with the actual yield."],
      ["🏠", "Video wall", "Current weather with temperature; the weather vane on the house shows the real wind direction. With a NINA warning (e.g. flood, hazardous substances, police) the warning is shown there – tap for the full message."]],
      docs: "Description & licences", based: "Based on", ext: "Extensions", moon: "Moonrise/moonset:", meeus: "full moon/supermoon after J. Meeus",
      data: "Data:", ecl: "Eclipse dates:", maps: "Maps & place search:", osmC: " contributors", dwdWhat: "warnings, radar, lightning, pollen, ICON", imoWhat: "meteor showers", noWarranty: "No warranty – official warnings of your weather service take precedence." },
    trip: { title: "Travel weather", ph: "Enter a place, e.g. Lake Garda", go: "Show", hint: "Enter a place and press Enter – you get the weather for the next 14 days.",
      searching: "Searching …", none: "Place not found – no similar names either.", pick: "Several places found – please choose:",
      didYou: "“%s” not found. Did you mean …?",
      kinds: { lake: "lake", reservoir: "reservoir", water: "water", river: "river", bay: "bay", beach: "beach", island: "island", islet: "island", archipelago: "islands",
        peak: "mountain", volcano: "volcano", ridge: "ridge", glacier: "glacier", mountain_range: "mountains", valley: "valley", cape: "cape", saddle: "pass", mountain_pass: "pass",
        attraction: "sight", viewpoint: "viewpoint", museum: "museum", theme_park: "theme park", zoo: "zoo", castle: "castle", monument: "monument",
        ruins: "ruins", tower: "tower", lighthouse: "lighthouse", national_park: "national park", protected_area: "protected area", park: "park", nature_reserve: "nature reserve",
        marina: "marina", region: "region", alpine_hut: "mountain hut", ski: "ski area", winter_sports: "ski area" },
      err: "Could not load data (no internet connection?).", loading: "Loading weather for", temp: "Temperature", rain: "Rain · prob.",
      gust: "Gusts max", sun: "Sunshine", uncertain: "from the dashed line (day 8) the forecast is less reliable", src: "Data: Open-Meteo (model values)" },
    ev: { title: "SKY EVENTS", supermoon: "Supermoon", blue: "Blue moon", superBlue: "Super blue moon", dist: "distance only",
      bigger: "moon looks bigger and brighter", blueTxt: "second full moon this month", solar: "Partial solar eclipse", solarS: "Solar eclipse",
      blood: "Blood moon – total lunar eclipse", bloodS: "Blood moon (total)", lunarPar: "Partial lunar eclipse", lunarPen: "Penumbral lunar eclipse",
      lunarS: "Lunar eclipse", visFull: "fully visible in Germany", visPartL: "only partly visible in Germany (moon rising/setting)",
      visPartS: "only partly visible in Germany (sun low)", bloodT: "Blood moon", totalL: "total lunar eclipse",
      glasses: "Only look with eclipse glasses!", faint: "only faint dimming" },
    uvp: { title: "UV index", sub: "NEXT 48 HOURS · WITH AND WITHOUT CLOUDS", withC: "with clouds", clear: "clear sky", at: "at",
      cut: "clouds reduce by", scale: "levels: green < 3 · yellow < 6 · orange < 8 · red < 11", src: "Data: Open-Meteo (DWD ICON / ECMWF)" },
    prp: { title: "Air pressure", sub: "LAST 7 DAYS AND NEXT 7 DAYS · AT SEA LEVEL", now: "now", high: "high pressure", low: "low pressure",
      past: "Last 7 days", next: "Next 7 days", trend: "Trend", rise: "rising – likely fair", fall: "falling – likely unsettled",
      steady: "steady", min: "lowest", max: "highest", pastL: "history", nextL: "forecast", src: "Data: Open-Meteo (model values)" },
    wdp: { title: "Wind", sub: "LAST 7 DAYS AND NEXT 7 DAYS · 10 M ABOVE GROUND", now: "now", past: "Last 7 days", next: "Next 7 days",
      gmax: "gusts max", on: "on", mostly: "mostly from", gust1: "wind gusts (DWD)", gust2: "storm gusts (DWD)", gust3: "severe storm gusts (DWD)",
      meanP: "mean wind history", meanF: "mean wind forecast", gusts: "gusts", dirL: "wind direction (every 12 h)", src: "Data: Open-Meteo (model values)",
      m2: "2 m above ground, estimated", calm: "DWD gust thresholds (from 50 km/h) not reached" },
    lc: { title: "LOCAL · ICON-D2 · 48 H", frost: "GROUND FROST", fog: "FOG", storm: "THUNDER", noFrost: "no ground frost", ground: "ground",
      airFrost: "air frost too", noFog: "no fog", fogTxt: "fog, visibility < 1 km", rime: "freezing fog – icy!", hfog: "low stratus / low cloud",
      noStorm: "no thunderstorms", rain48: "Rain 48 h:", rainT: "RAIN", noRain: "no rain", dry48: "dry for 48 h", now: "now", tomorrow: "tomorrow", noData: "No ICON-D2 data",
      detail: "LOCAL FORECAST · DWD ICON-D2 (2 km) · 48 HOURS", src: "Data: DWD ICON-D2 via Open-Meteo", upd: "updated",
      pTemp: "TEMPERATURE AIR / GROUND", pFog: "FOG · LOW STRATUS · LOW CLOUD", pRain: "PRECIPITATION & THUNDER",
      air: "air 2 m", soil: "ground", dew: "dew point", lowc: "low cloud", fogL: "fog", hfogL: "low stratus", rain: "rain", shower: "showers",
      stormL: "thunder possible", heavy: "heavy rain!", frostL: "ground frost", to: "to" },
    au: { title: "Aurora", sub: "KP INDEX · 2 DAYS BACK AND 3 DAYS AHEAD · NOAA SWPC", short: "Aurora", card: "AURORA CHANCE",
      ban: "AURORA", hand: "AURORA", lvl: ["no chance", "camera only, low in the north", "possibly visible to the naked eye", "good chance, naked eye too"],
      lvlS: ["no chance", "camera chance", "maybe visible", "good chance"],
      tonight: "tonight", tmrw: "tomorrow night", nightOf: "night to", upTo: "Kp up to", strongest: "strongest", north: "look north",
      dark: "find a dark spot away from street lights", sky: "Sky", clear: "mostly clear", mixed: "partly cloudy", cloudy: "cloudy – little to see",
      ccUnk: "cloud cover not known yet", expected: "aurora possible –", exp2: "expected", now: "now", live: "NOW Kp", src: "Source: NOAA SWPC",
      t5: "camera", t6: "maybe naked eye", t7: "good chance", obs: "observed", pred: "forecast", cc: "cloud % (ICON-D2)", night: "night (sun below −12°)",
      note: "For about 49–52° N · forecast beyond 24 h is uncertain (storm arrival ±6–12 h)", srcL: "Data: NOAA SWPC · clouds: DWD ICON-D2", noData: "No Kp data",
      simOff: "Start aurora simulation (Kp 4 → 7.5)", simOn: "Aurora simulation running – stop", simBusy: "switching …" },
    d5p: { title: "5-day trend · every 2 hours", sub: "TEMPERATURE · RAIN (MM IN 2 H / PROBABILITY) · WIND (GUSTS)", load: "Loading forecast …", err: "Forecast could not be loaded", off: "Open-Meteo is switched off (open_meteo: false)", src: "Source: Open-Meteo (best_match model, DWD ICON in Germany)", sum: "Rain" },
    evp: { title: "Evaporation & humidity", sub: "72 HOURS BACK AND 72 HOURS AHEAD · TOP: DAILY SUM ACTUAL / POTENTIAL",
      ev: "Evaporation (mm per hour)", hum: "Humidity (%)", act: "actual evapotranspiration", pot: "potential evaporation (grass, ET₀)", humL: "Humidity",
      dash: "dashed/light = forecast · purple = dew", past: "Last 72 h", next: "Next 72 h", potS: "potential", humNow: "Humidity now", range: "range",
      now: "now", load: "Loading data …", err: "Could not load data (no internet connection?).",
      off: "Open-Meteo is switched off (open_meteo: false).", src: "Data: Open-Meteo (model values, CC BY 4.0)" },
    aq: { title: "Air quality", sub: "EUROPEAN AIR QUALITY INDEX (EAQI) · 72 HOURS BACK AND 72 HOURS AHEAD", btn: "Air quality",
      lvl: ["good", "fair", "moderate", "poor", "very poor", "extremely poor"], idx: "Index (EAQI, hourly)", subs: "Pollutants (µg/m³)",
      name: { pm2_5: "Particulates PM2.5", pm10: "Particulates PM10", no2: "Nitrogen dioxide", o3: "Ozone", so2: "Sulphur dioxide" },
      now: "Now", dom: "dominant", next24: "Next 24 h", max: "up to", peakAt: "highest", past: "Last 72 h", range: "range",
      line: "Air quality 24 h", dash: "dashed/light = forecast", src: "Data: Open-Meteo Air Quality (Copernicus CAMS, model values, CC BY 4.0)",
      nameS: { pm2_5: "particulates", pm10: "particulates", no2: "NO₂", o3: "ozone", so2: "SO₂" }, idxShort: "air index", upTo: "up to",
      ban1: "AIR QUALITY INFO", ban2: "AIR QUALITY WARNING", ev1: "Air info", ev2: "Air warning", nowTo: "now until", from: "from", to: "to",
      infoT: "information threshold", alarmT: "alert threshold",
      adv1: "Sensitive people (asthma, heart conditions, children, elderly) should limit prolonged exertion outdoors",
      adv2: "Avoid exertion outdoors – sensitive people should stay indoors if possible and keep windows closed at peak times",
      adv1S: "Sensitive people: take it easy outside", adv2S: "Avoid exertion outdoors",
      o3tip: "Ozone peaks in the afternoon – exercise outdoors in the morning",
      srcS: "Model values Copernicus CAMS – official measurements from your environment agency",
      simOff: "Start air quality simulation (ozone rises to 250 µg/m³)", simOn: "Air quality simulation running – stop" },
    svp: { title: "Solar radiation & visibility", sub: "72 HOURS BACK AND 72 HOURS AHEAD · TOP: DAILY RADIATION SUM",
      rad: "Global radiation (W/m², hourly mean)", vis: "Visibility (logarithmic)", radL: "Global radiation (sun + sky)", visL: "Visibility",
      dash: "dashed/light = forecast", fog: "fog < 1 km", haze: "haze 1–5 km", peak: "peak", visNow: "Visibility now",
      fogAt: "fog possible from", hrs: "h", noFog: "no fog in the next 72 h" },
    q: { om: "Weather data by Open-Meteo.com", mod: "processed", dwdQ: "Source:", dwdB: "Data basis:", dwdMod: "own elements added", map: "Map",
      osm: "OpenStreetMap contributors", more: "more sources under ?" },
    evb: { dwd: "DWD warning level", lt: "Thunderstorm", au: "Aurora Kp", met: "Shooting stars", in: "in", min: "min", now: "now" },
    met: { names: { QUA: "Quadrantids", ETA: "Eta Aquariids", PER: "Perseids", GEM: "Geminids" }, ban: "SHOOTING STARS", card: "SHOOTING STARS",
      peak: "Peak", tonight: "tonight", tmrw: "tomorrow night", night: "night", upTo: "up to", perH: "per hour", ideal: "(ideal)", idealL: "under ideal conditions", cc: ["clear", "partly cloudy", "cloudy"],
      nowR: "currently about", best: "best time", to: "to", look: "look", lowRad: "radiant low – only shortly before dawn", moon: "Moon",
      moonBad: "disturbs", moonOk: "hardly disturbs", moonDown: "set by then", sky: "Sky", over: "peak is over", activeTo: "active until", peakOf: "peak of the",
      tip: "best lying down, away from street lights, let your eyes adapt for 20 min", src: "Data: IMO meteor shower list",
      simOff: "Start shooting star simulation (Perseids)", simOn: "Shooting star simulation running – stop" },
    nina: { title: "Warnings from the NINA warning app", sev: { extreme: "EXTREME DANGER", severe: "DANGER", moderate: "WARNING", minor: "INFORMATION", pre: "ADVANCE WARNING" },
      since: "since", tap: "Tap: full message with recommended actions", actions: "Recommended actions", more: "More information",
      none: "No NINA warning at the moment.", src: "Source: NINA warning app (German Federal Office of Civil Protection) – official messages take precedence.",
      simOff: "Start NINA simulation", simOn: "NINA simulation running – stop",
      simW: [{ severity: "severe", sender: "District office (simulation)", headline: "SIMULATION: River flooding",
          description: "This is a test message from the weather frog – not a real warning.\nWater levels are rising; flooded roads and basements are expected.",
          recommended_actions: "Test message – nothing to do. In a real case: avoid flooded roads, protect basements, follow instructions.", affected_areas: "Your district" },
        { severity: "moderate", sender: "Control centre (simulation)", headline: "SIMULATION: Hazardous substances – close windows and doors",
          description: "This is a test message from the weather frog – not a real warning.\nSmoke has been released during a fire at a business.",
          recommended_actions: "Test message – nothing to do. In a real case: close windows and doors, switch off ventilation, listen to the radio.", affected_areas: "Your district" }] },
    flt: { card: "FAULT", n: n => n === 1 ? "1 source" : `${n} sources`, title: "Weather data fault",
      intro: "These data sources are not delivering anything new right now. The display may be outdated or incomplete.",
      unavail: "unavailable", unknown: "state unknown", missing: "entity not found", stale: "no new data", fetch: "download failed", noFc: "no forecast received",
      since: "since", none: "No fault at the moment – all sources are delivering data.",
      tip: "Usually a short outage at the provider or of the internet connection; the card disappears by itself as soon as data arrive again. If it lasts longer: check the integration or the log in Home Assistant.",
      src: { weather: "Weather forecast (weather entity)", uv: "UV index (Open-Meteo)", d2: "ICON-D2 local forecast (Open-Meteo)", pw: "Pressure & wind (Open-Meteo)",
        au: "Aurora Kp (NOAA SWPC)", rr: "Rain radar (Bright Sky / DWD)", po: "Pollen (DWD)", lt: "Lightning (DWD map service)", dwd: "DWD warning level", dwdPre: "DWD advance warning level", nina: "NINA warning",
        fc: "Hourly/daily forecast (weather entity)", pv: "Solar forecast (energy dashboard)", sens: "Sensor", aq: "Air quality (Open-Meteo/CAMS)" } },
    rr: { kind: { rain: "Rain", sleet: "Sleet", snow: "Snow" }, icon: { rain: "☔", sleet: "🌨", snow: "❄" },
      nowT: { rain: "It is raining", sleet: "Sleet falling", snow: "It is snowing" }, inT: "in", min: "min", from: "from", to: "to", approx: "approx.",
      beyond: "beyond", beyondEnd: "", endsAt: "ends around", lasts: "lasts at least until", lastsEnd: "", heavy: "heavy rain",
      chip: "RADAR", tap: "tap ›", radar: "Radar", now: "now", dry: "Rain radar: dry for 2 h", then: "then", dryTxt: "No precipitation in the next 2 hours",
      title: "Rain radar – the next 2 hours", sub: "DWD RADAR NOWCAST IN 5-MINUTE STEPS · STRONGEST CELL WITHIN ABOUT 1.5 KM",
      sum: "Total 2 h", max: "max", at: "at", bands: ["light", "moderate", "heavy (from 10 mm/h)"], noData: "No radar data",
      src: "Data: Deutscher Wetterdienst (radar nowcast RV) via Bright Sky (brightsky.dev)", upd: "as of",
      sim: "SIMULATION", simOff: "Start rain radar simulation (a thunderstorm with a shower passes)", simOn: "Rain radar simulation running – stop",
      radarL: "Rain radar", dry2: "dry for 2 h",
      mapTab: "🗺 Radar map", chartTab: "📊 2 h chart", mapTitle: "Rain radar – 1 h back, 2 h forecast", ago: "%s min ago", fc: "forecast", nowL: "now",
      mapSrc: "Radar: © Deutscher Wetterdienst (RV composite, maps.dwd.de) · Map: © OpenStreetMap contributors, terrestris", mapNote: "The simulation only affects the banner and chart – the map always shows the real radar." },
    lt: { ban: "THUNDERSTORM", near: "Lightning", km: "km", dir: "to the", toward: "approaching", away: "moving away", stay: "", lv: ["", "weak", "moderate", "fair", "strong", "very strong"],
      card: "⚡ THUNDERSTORM NEARBY", hand: "LIGHTNING", upd: "as of", src: "DWD lightning density · strikes of the last 15 min", layer: "⚡ Lightning (15 min)", strength: "intensity" },
    pvf: { short: "Forecast today", tom: "tomorrow", title: "Solar forecast", sub: "EXPECTED YIELD PER HOUR · LIGHT BARS = FORECAST · STRONG = ACTUAL",
      today: "Today", tomorrow: "Tomorrow", fc: "forecast", act: "so far", rest: "remaining", peak: "peak", card: "☀ SOLAR FORECAST", none: "No solar forecast – add Forecast.Solar to the energy dashboard",
      src: "Forecast: Forecast.Solar (energy dashboard) · actual: inverter" },
    pl: { title: "Pollen", sub: "DWD pollen hazard index", type: "Pollen", days: ["Today", "Tomorrow", "Day after"],
      lv: { "-1": "–", 0: "none", 0.5: "none to low", 1: "low", 1.5: "low to medium", 2: "medium", 2.5: "medium to high", 3: "high" },
      none: "No pollen at the moment – winter break. Hazel usually starts in January/February.", region: "Region", upd: "DWD issue",
      src: "Data: Deutscher Wetterdienst, pollen hazard index (opendata.dwd.de) · issued daily around 11 am",
      simOff: "Start pollen simulation (strong spring pollen)", simOn: "Pollen simulation running – stop",
      ban: "HIGH POLLEN", ev: "High pollen", srcS: "Source: DWD pollen hazard index" },
    noWeather: "No weather entity found", pickWeather: "Please select a <code>weather.*</code> entity in the card editor.",
  },
};
let L = "de", LOC = "de-DE";
let UN = { t: "°C", w: "km/h", p: "hPa", r: "mm" };
const S = () => I18N[L];
const resolveLang = (cfg, h) => {
  const want = (cfg && cfg.language && cfg.language !== "auto") ? cfg.language : ((h && ((h.locale && h.locale.language) || h.language)) || "de");
  return String(want).toLowerCase().startsWith("de") ? "de" : "en";
};
const resolveLocale = (lang, h) => {
  const hl = h && ((h.locale && h.locale.language) || h.language);
  if (hl && String(hl).toLowerCase().startsWith(lang)) return hl;
  return lang === "de" ? "de-DE" : "en-GB";
};

/* ---------- Einheiten / units: intern metrisch, Anzeige in den Einheiten der Wetter-Entität ---------- */
const toC = (v, u) => v == null ? null : /F/.test(u || "") ? (v - 32) * 5 / 9 : u === "K" ? v - 273.15 : v;
const KMH = { "km/h": 1, "m/s": 3.6, mph: 1.609344, kn: 1.852, "ft/s": 1.09728, bft: null };
const toKmh = (v, u) => v == null ? null : v * (KMH[u] || 1);
const HPA = { hPa: 1, mbar: 1, Pa: 0.01, kPa: 10, inHg: 33.8639, mmHg: 1.33322, psi: 68.9476, cbar: 10, bar: 1000 };
const toHpa = (v, u) => v == null ? null : v * (HPA[u] || 1);
const toMm = (v, u) => v == null ? null : u === "in" ? v * 25.4 : u === "cm" ? v * 10 : v;
const dT = c => c == null ? null : UN.t === "°F" ? c * 9 / 5 + 32 : UN.t === "K" ? c + 273.15 : c;
const dTd = c => c == null ? null : UN.t === "°F" ? c * 9 / 5 : c; // Temperaturdifferenz
const dW = k => k == null ? null : k / (KMH[UN.w] || 1);
const dP = h => h == null ? null : h / (HPA[UN.p] || 1);
const dR = mm => mm == null ? null : mm / (UN.r === "in" ? 25.4 : UN.r === "cm" ? 10 : 1);
const pDec = () => ["inHg", "kPa", "psi", "bar"].includes(UN.p) ? 2 : 0;

const cap = t => t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : t;
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (v, d) => v == null || isNaN(v) ? "–" : (L === "de" ? Number(v).toFixed(d).replace(".", ",") : Number(v).toFixed(d));
const f1 = v => num(v, 1);
const f0 = v => v == null || isNaN(v) ? "–" : Math.round(v).toString();
const fT = c => f1(dT(c)), fT0 = c => f0(dT(c));
const fW = k => f0(dW(k));
const fP = h => num(dP(h), pDec()), fPd = h => num(dP(h), pDec() ? 2 : 1);
const fR = mm => num(dR(mm), UN.r === "in" ? 2 : 1);
const hm = d => d.toLocaleTimeString(LOC, { hour: L === "de" ? "2-digit" : "numeric", minute: "2-digit" });
const dhm = d => d.toLocaleString(LOC, { weekday: "short", hour: L === "de" ? "2-digit" : "numeric", minute: "2-digit" });
const hourLbl = d => { if (L === "de") return `${d.getHours()} h`; const t = d.toLocaleTimeString(LOC, { hour: "numeric" }); return /^\d+$/.test(t) ? `${t}:00` : t; };
const dirIdx = b => Math.round(((b % 360) + 360) % 360 / 22.5) % 16;
const dir16 = b => S().dirs[dirIdx(b)];
const dirLong = b => S().dirl[dirIdx(b)];
const BFT_LIM = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
const beaufort = k => { const i = BFT_LIM.findIndex(x => k < x); return i < 0 ? 12 : i; };
const wet = c => /rain|pour|snow|hail|lightning/.test(c || "");

/* Sonnenauf-/untergang (NOAA-Näherung) für Tageslänge gestern/heute */
function sunTimes(date, lat, lon) {
  const rad = Math.PI / 180, d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const n = Math.round((d - Date.UTC(2000, 0, 1, 12)) / 864e5), Js = n - lon / 360;
  const M = (357.5291 + 0.98560028 * Js) % 360, C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const Lm = (M + C + 180 + 102.9372) % 360, Jt = 2451545 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * Lm * rad);
  const dec = Math.asin(Math.sin(Lm * rad) * Math.sin(23.44 * rad));
  const cw = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  const w = Math.acos(Math.max(-1, Math.min(1, cw))) / rad, toDate = j => new Date((j - 2440587.5) * 864e5);
  return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360) };
}
/* Plus: Sonnenhöhe in Grad zu einem Zeitpunkt (ms) – für die Dunkelheit (Sonne < −12°) bei der Polarlicht-Vorhersage */
function sunAlt(ms, lat, lon) {
  const rad = Math.PI / 180, d = ms / 864e5 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const Ls = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(Ls), Math.cos(Ls)), dec = Math.asin(Math.sin(e) * Math.sin(Ls));
  const gmst = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24, ha = (gmst * 15 + lon) * rad - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}
/* lokal: Mondauf-/-untergang nach SunCalc, Copyright (c) 2026, Volodymyr Agafonkin, BSD-2-Clause, https://github.com/mourner/suncalc */
function moonTimes(date, lat, lng) {
  const rad = Math.PI / 180, e = rad * 23.4397, toDays = d => d.valueOf() / 864e5 - 0.5 + 2440588 - 2451545;
  const pos = d0 => {
    const d = toDays(d0), L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d);
    const l = L + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F);
    const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
    const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
    const H = rad * (280.16 + 360.9856235 * d) - rad * -lng - ra, phi = rad * lat;
    let h = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
    const hr = Math.max(h, 0); h += 0.0002967 / Math.tan(hr + 0.00312536 / (hr + 0.08901179));
    return h;
  };
  const t = new Date(date); t.setHours(0, 0, 0, 0);
  const at = hrs => new Date(+t + hrs * 36e5), hc = 0.133 * rad;
  let h0 = pos(t) - hc, rise = null, set = null;
  for (let i = 1; i <= 24; i += 2) {
    const h1 = pos(at(i)) - hc, h2 = pos(at(i + 1)) - hc;
    const a = (h0 + h2) / 2 - h1, b = (h2 - h0) / 2, xe = -b / (2 * a), ye = (a * xe + b) * xe + h1, d = b * b - 4 * a * h1;
    let roots = 0, x1 = 0, x2 = 0;
    if (d >= 0) { const dx = Math.sqrt(d) / (Math.abs(a) * 2); x1 = xe - dx; x2 = xe + dx; if (Math.abs(x1) <= 1) roots++; if (Math.abs(x2) <= 1) roots++; if (x1 < -1) x1 = x2; }
    if (roots === 1) { if (h0 < 0) rise = i + x1; else set = i + x1; }
    else if (roots === 2) { rise = i + (ye < 0 ? x2 : x1); set = i + (ye < 0 ? x1 : x2); }
    if (rise != null && set != null) break;
    h0 = h2;
  }
  return { rise: rise != null ? at(rise) : null, set: set != null ? at(set) : null };
}
/* lokal: Mondlänge, Sonnenlänge und Mondentfernung (Hauptterme nach J. Meeus, Astronomical Algorithms, Kap. 25/47) */
function lunarAt(ms) {
  const T = (ms / 864e5 + 2440587.5 - 2451545) / 36525, r = Math.PI / 180, n = x => ((x % 360) + 360) % 360;
  const D = n(297.8501921 + 445267.1114034 * T) * r, M = n(357.5291092 + 35999.0502909 * T) * r;
  const Mp = n(134.9633964 + 477198.8675055 * T) * r, F = n(93.2720950 + 483202.0175233 * T) * r, s = Math.sin, c = Math.cos;
  const lm = 218.3164477 + 481267.88123421 * T + 6.288774 * s(Mp) + 1.274027 * s(2 * D - Mp) + 0.658314 * s(2 * D) + 0.213618 * s(2 * Mp)
    - 0.185116 * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * Mp) + 0.057066 * s(2 * D - M - Mp) + 0.053322 * s(2 * D + Mp)
    + 0.045758 * s(2 * D - M) - 0.040923 * s(M - Mp) - 0.034720 * s(D) - 0.030383 * s(M + Mp);
  const ls = 280.46646 + 36000.76983 * T + 1.914602 * s(M) + 0.019993 * s(2 * M);
  const dist = 385000.56 - 20905.355 * c(Mp) - 3699.111 * c(2 * D - Mp) - 2955.968 * c(2 * D) - 569.925 * c(2 * Mp) + 48.888 * c(M)
    - 3.149 * c(2 * F) + 246.158 * c(2 * D - 2 * Mp) - 152.138 * c(2 * D - M - Mp) - 170.733 * c(2 * D + Mp) - 204.586 * c(2 * D - M)
    - 129.620 * c(M - Mp) + 108.743 * c(D) + 104.755 * c(M + Mp);
  return { el: n(lm - ls), dist };
}
/* lokal: die nächsten n Vollmonde ab Zeitpunkt from (ms), mit Entfernung */
function fullMoons(from, n) {
  const syn = 29.530588853 * 864e5, out = [];
  let t = from + ((180 - lunarAt(from).el + 360) % 360) / 360 * syn;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 5; k++) { let d = lunarAt(t).el - 180; if (d > 180) d -= 360; if (d < -180) d += 360; t -= d / 12.19 * 864e5; }
    out.push({ t, dist: lunarAt(t).dist });
    t += syn;
  }
  return out;
}
/* Plus: große Meteorströme mit Spitzen-ZHR > 25 nach der IMO-Liste der Meteorströme (Kalender 2027, Tabelle 5).
   ls = Sonnenlänge des Maximums (J2000), pre/post = Tage aktiv vor/nach dem Maximum, ra/dec = Radiant (Grad),
   b = Anstieg/Abfall der Aktivität (ZHR = zhr · 10^(−b · Abstand in Grad Sonnenlänge)). Die Termine wiederholen sich jährlich. */
const MET = [
  { id: "QUA", ls: 283.15, zhr: 80, pre: 7, post: 8, ra: 230, dec: 49, b: [2.5, 2.5] },
  { id: "ETA", ls: 45.5, zhr: 50, pre: 17, post: 22, ra: 338, dec: -1, b: [0.08, 0.08] },
  { id: "PER", ls: 140.0, zhr: 100, pre: 27, post: 11, ra: 48, dec: 58, b: [0.2, 0.4] },
  { id: "GEM", ls: 262.2, zhr: 150, pre: 10, post: 6, ra: 112, dec: 33, b: [0.39, 0.65] },
];
/* Plus: Farben der sechs EAQI-Stufen (Europäische Umweltagentur): gut, ausreichend, mäßig, schlecht, sehr schlecht, extrem schlecht */
const AQC = ["#50c8f0", "#50ccaa", "#e8d43a", "#ff5050", "#960032", "#7d2181"];
/* Sonnenlänge bezogen auf J2000 (Meeus, Kap. 25, Präzession abgezogen) – so stehen die Maxima in den Meteor-Listen */
function solLon(ms) {
  const T = (ms / 864e5 + 2440587.5 - 2451545) / 36525, M = (357.5291092 + 35999.0502909 * T) * Math.PI / 180;
  const l = 280.46646 + 36000.76983 * T + 1.914602 * Math.sin(M) + 0.019993 * Math.sin(2 * M) - 1.3972 * T;
  return ((l % 360) + 360) % 360;
}
/* nächster Zeitpunkt ab from, an dem die Sonnenlänge ls erreicht */
function lonTime(ls, from) {
  let t = from + ((ls - solLon(from) + 360) % 360) / 0.98565 * 864e5;
  for (let k = 0; k < 4; k++) { let d = ls - solLon(t); if (d > 180) d -= 360; if (d < -180) d += 360; t += d / 0.98565 * 864e5; }
  return t;
}
/* Mondhöhe in Grad (Formeln wie moonTimes, nach SunCalc) */
function moonAlt(ms, lat, lng) {
  const rad = Math.PI / 180, e = rad * 23.4397, d = ms / 864e5 - 10957.5;
  const L0 = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d);
  const l = L0 + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F);
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
  const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
  const H = rad * (280.16 + 360.9856235 * d) + rad * lng - ra, phi = rad * lat;
  return Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H)) / rad;
}
/* Höhe und Azimut (Grad, Azimut ab Nord) eines Himmelspunkts ra/dec */
function radAltAz(ms, lat, lon, ra, dec) {
  const r = Math.PI / 180, d = ms / 864e5 - 10957.5, gmst = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
  const H = (gmst * 15 + lon - ra) * r, p = lat * r, de = dec * r;
  const alt = Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(de) * Math.cos(p)) / r + 180;
  return { alt: alt / r, az: ((az % 360) + 360) % 360 };
}
/* In Deutschland (Bezugsort Nürnberg) sichtbare Finsternisse 2027–2035 (Quelle: timeanddate.de, Stand 12/2026).
   Uhrzeiten nur bei bestätigten Angaben; Sonnenfinsternis-Zeiten sind Werte für Deutschland. Nach 2035 ergänzen.
   [Datum/Zeit lokal, S=Sonne/L=Mond, Typ tot/par/pen, 1=vollständig/0=teilweise sichtbar, Zusatzinfo] */
const ECL = [
  ["2027-02-21T00:13", "L", "pen", 1, "Maximum 0:13 Uhr"],
  ["2027-08-02T11:10", "S", "par", 1, "ca. 10:03 bis 12:19 Uhr"],
  ["2028-01-12T05:13", "L", "par", 1, "4:45 bis 5:41 Uhr, nur 2 % bedeckt"],
  ["2028-01-26T16:58", "S", "par", 0, "ca. 16:37 bis 17:18 Uhr, bei Sonnenuntergang"],
  ["2028-07-06T20:00", "L", "par", 0, ""],
  ["2028-12-31T17:52", "L", "tot", 0, "Totalität 17:16 bis 18:27 Uhr"],
  ["2029-06-12T05:00", "S", "par", 0, ""],
  ["2029-06-26T05:00", "L", "tot", 0, ""],
  ["2029-12-20T23:00", "L", "tot", 1, ""],
  ["2030-06-01T07:00", "S", "par", 1, ""],
  ["2030-06-15T20:00", "L", "par", 0, ""],
  ["2030-12-09T23:00", "L", "pen", 1, ""],
  ["2031-05-07T05:00", "L", "pen", 0, ""],
  ["2031-10-30T09:00", "L", "pen", 0, ""],
  ["2032-10-18T21:00", "L", "tot", 1, ""],
  ["2033-04-14T21:00", "L", "tot", 0, ""],
  ["2034-03-20T11:00", "S", "par", 1, ""],
  ["2034-04-03T20:00", "L", "pen", 0, ""],
  ["2034-09-28T04:00", "L", "par", 0, ""],
  ["2035-08-19T03:00", "L", "par", 0, ""],
];
function moon(d) {
  const syn = 29.530588853, age = (((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % syn + syn) % syn;
  const ill = (1 - Math.cos(2 * Math.PI * age / syn)) / 2;
  return { age, ill, name: S().moon[Math.floor((age / syn) * 8 + 0.5) % 8], waxing: age < syn / 2, toFull: ((syn / 2 - age) + syn) % syn };
}

/* kleine Wetter-Icons */
function icon(c, s = 1) {
  const sun = `<circle r="9" fill="#ffd34d"/><g stroke="#ffd34d" stroke-width="2.4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-13" x2="0" y2="-17" transform="rotate(${a})"/>`).join("")}</g>`;
  const cloud = (dx = 0, dy = 0, col = "#b3c0cf") => `<g transform="translate(${dx} ${dy})" fill="${col}"><circle cx="-6" cy="2" r="7"/><circle cx="3" cy="-3" r="9"/><circle cx="11" cy="3" r="6"/><rect x="-13" y="2" width="30" height="8" rx="4"/></g>`;
  const drops = n => [...Array(n)].map((_, i) => `<line x1="${-8 + i * 7}" y1="15" x2="${-11 + i * 7}" y2="22" stroke="#6fc3ff" stroke-width="2.4" stroke-linecap="round"/>`).join("");
  const flakes = `<g fill="#6fa8d6">${[-7, 1, 9].map(x => `<circle cx="${x}" cy="19" r="2.4"/>`).join("")}</g>`;
  const bolt = `<path d="M2 10 L-4 21 L1 21 L-2 30 L7 17 L2 17 L5 10Z" fill="#ffd34d"/>`;
  const moonI = `<path d="M4 -11 A11 11 0 1 0 11 6 A9 9 0 1 1 4 -11Z" fill="#e8b23a"/>`;
  let g;
  switch (c) {
    case "sunny": g = sun; break;
    case "clear-night": g = moonI; break;
    case "partlycloudy": g = `<g transform="translate(-5 -5) scale(.8)">${sun}</g>${cloud(3, 4)}`; break;
    case "cloudy": g = cloud(-4, -2, "#93a1b3") + cloud(3, 3); break;
    case "fog": g = `<g stroke="#9aa8b8" stroke-width="3" stroke-linecap="round"><line x1="-14" y1="-4" x2="14" y2="-4"/><line x1="-10" y1="3" x2="16" y2="3"/><line x1="-16" y1="10" x2="10" y2="10"/></g>`; break;
    case "rainy": g = cloud() + drops(3); break;
    case "pouring": g = cloud(0, 0, "#9aa7b6") + drops(4); break;
    case "snowy": g = cloud() + flakes; break;
    case "snowy-rainy": g = cloud() + drops(2) + `<circle cx="10" cy="19" r="2.4" fill="#6fa8d6"/>`; break;
    case "hail": g = cloud(0, 0, "#9aa7b6") + `<g fill="#7fb6dd">${[-7, 1, 9].map(x => `<circle cx="${x}" cy="19" r="3"/>`).join("")}</g>`; break;
    case "lightning": case "lightning-rainy": g = cloud(0, -3, "#8793a3") + bolt; break;
    case "windy": case "windy-variant": g = `<g fill="none" stroke="#8a97a8" stroke-width="2.6" stroke-linecap="round"><path d="M-15 -5 H8 a5 5 0 1 0 -5 -5"/><path d="M-15 3 H13 a5 5 0 1 1 -5 5"/><path d="M-12 10 H2"/></g>`; break;
    default: g = cloud();
  }
  return `<g transform="scale(${s})">${g}</g>`;
}

/* ---------- Sprüche / quips ---------- */
function quipsDe(D) {
  const c = D.c, t = D.t, q = [], dir = D.wb != null ? dirLong(D.wb) : "", top = D.warns[0];
  if (top) {
    const ev = (top.event || "").toUpperCase();
    if (top.level >= 3) q.push(`EILMELDUNG! Der DWD warnt vor ${ev} – Stufe ${top.level}! Bitte bleiben Sie drinnen. Ich bleibe auch drinnen. Unter dem Pult.`);
    else if (top.level === 2) q.push(`Achtung, Achtung! Amtliche Warnung vor ${ev}. Ich wiederhole: ${ev}! … Hat jemand meine Notfallkarte gesehen?`);
    else q.push(`Der Wetterdienst meldet: ${(top.headline || "").replace(/^Amtliche /, "")}. Keine Panik. Ich hab nur kurz … Panik.`);
    if (top.end) q.push(`Die Warnung gilt bis ${dhm(top.end)} Uhr. Bis dahin halte ich mich an meiner Leiter fest.`);
  } else if (D.pre[0]) q.push(`Vorabinformation vom DWD: ${D.pre[0].event || "Wetterwarnung"} könnte kommen. Ich bereite mich mental schon mal vor.`);
  else if (D.dwd) q.push(`Der Deutsche Wetterdienst hat für ${D.loc} gerade keine Warnung. Ich habe trotzdem vorsichtshalber Gummistiefel an.`);
  if (c === "sunny") q.push(`Sonne pur! Ich hab's ja gesagt. Also … ich hätte es gesagt, wenn ich meine Karten gefunden hätte.`);
  if (c === "clear-night") q.push(`Sternenklare Nacht. Perfekt zum Sternegucken – ich seh allerdings nur meine Brille beschlagen.`);
  if (c === "partlycloudy") q.push(`Mal Sonne, mal Wolke. So wie meine Laune vor dem ersten Kaffee.`);
  if (c === "cloudy") q.push(`Grau in grau – passend zu meinem Lieblingssakko.`);
  if (c === "fog") q.push(`Nebel! Ich sehe nichts. Nicht mal den Teleprompter. Wo bin ich?`);
  if (/rain|pour/.test(c)) q.push(`Regen! Gut für den Garten, schlecht für meine Frisur.`);
  if (/snow/.test(c)) q.push(`Schnee! Endlich darf ich den Schlitten aus dem Requisitenlager holen.`);
  if (/lightning/.test(c)) q.push(`Gewitter! Kollege Kamera, bitte nicht an die Antenne fassen.`);
  if (t != null && t < 3) q.push(`${fT(t)} Grad. Haben Sie meine Mütze gesehen? Ach, die hab ich auf. Gut.`);
  if (t != null && t > 26) q.push(`${fT(t)} Grad! Ich mache ab jetzt nur noch Wetter aus dem Planschbecken.`);
  if (D.feel != null && t != null && D.feel < t - 2) q.push(`Fühlt sich an wie ${fT(D.feel)} Grad. Der Wind aus ${dir} kennt keine Gnade.`);
  if (D.ws >= 30) q.push(`Wind mit ${fW(D.ws)} ${UN.w} aus ${dir}. Halten Sie Ihre Mülltonnen fest – und Ihren Wetterfrosch!`);
  if (D.nextRain && !wet(c)) q.push(`Schirm bereitlegen: Ab etwa ${hm(new Date(D.nextRain.datetime))} Uhr könnte es tröpfeln.`);
  if (!D.nextRain && !wet(c)) q.push(`In den nächsten 24 Stunden bleibt es trocken. Zumindest draußen – mein Kaffee ist schon wieder übergeschwappt.`);
  if (D.pv != null && D.pv > 1500) q.push(`Ihre Solaranlage liefert gerade ${f1(D.pv / 1000)} kW. Ich nehme das als persönliches Kompliment.`);
  if (D.dlDiff != null) q.push(`Der Tag ist heute ${Math.abs(Math.round(D.dlDiff * 60))} Sekunden ${D.dlDiff < 0 ? "kürzer" : "länger"} als gestern. Ich hab nachgezählt. Zweimal.`);
  if (D.p != null && D.p3 != null) { const d = D.p - D.p3; q.push(Math.abs(d) < 1 ? `Luftdruck ${fP(D.p)} ${UN.p}, ziemlich stabil. Wie meine Beziehung zu dieser Leiter.` : d > 0 ? `Der Luftdruck steigt – ${fPd(d)} ${UN.p} in drei Stunden. Ich klettere vorsichtshalber eine Sprosse höher.` : `Der Luftdruck fällt um ${fPd(-d)} ${UN.p} in drei Stunden. Ich steige lieber schon mal runter.`); }
  if (D.dew != null && t != null && D.dew < 0 && t < 3) q.push(`Taupunkt ${fT(D.dew)} Grad – Achtung, Reif und Glätte! Das gilt auch für meine Pointe.`);
  if (D.moon) q.push(`Der Mond ist zu ${Math.round(D.moon.ill * 100)} % beleuchtet – ${D.moon.name}. Ich bin zu 100 % unvorbereitet.`);
  if (D.extra != null) q.push(`${D.extraName}: ${fT(D.extra)} Grad. Ich wollte nur sagen: Ich weiß Bescheid.`);
  if (D.out != null && t != null && Math.abs(D.out - t) >= 2) q.push(`Ihr eigenes Thermometer sagt ${fT(D.out)} Grad, mein Wetterdienst ${fT(t)}. Ich halte mich da raus.`);
  return q;
}
function quipsEn(D) {
  const c = D.c, t = D.t, q = [], dir = D.wb != null ? dirLong(D.wb) : "", top = D.warns[0], deg = UN.t === "°F" ? "°F" : "degrees";
  if (top) {
    const ev = (top.event || "").toUpperCase();
    if (top.level >= 3) q.push(`BREAKING NEWS! The DWD warns of ${ev} – level ${top.level}! Please stay indoors. I'm staying indoors too. Under the desk.`);
    else if (top.level === 2) q.push(`Attention, attention! Official warning: ${ev}. I repeat: ${ev}! … Has anyone seen my emergency cue card?`);
    else q.push(`The weather service has issued a level 1 warning: ${ev}. Don't panic. I'm only panicking a tiny bit.`);
    if (top.end) q.push(`The warning is in force until ${dhm(top.end)}. Until then, I'm holding on to my ladder.`);
  } else if (D.pre[0]) q.push(`Heads-up from the DWD: ${D.pre[0].event || "a weather warning"} might be on its way. I'm mentally preparing already.`);
  else if (D.dwd) q.push(`No weather warnings for ${D.loc} right now. I'm wearing my wellies anyway. Just in case.`);
  if (c === "sunny") q.push(`Sunshine galore! I predicted that. Well … I would have, if I'd found my cue cards.`);
  if (c === "clear-night") q.push(`A clear night. Perfect for stargazing – although all I can see is my steamed-up glasses.`);
  if (c === "partlycloudy") q.push(`Sun, then cloud, then sun again. Just like my mood before the first coffee.`);
  if (c === "cloudy") q.push(`Grey on grey – it matches my favourite jacket perfectly.`);
  if (c === "fog") q.push(`Fog! I can't see a thing. Not even the teleprompter. Where am I?`);
  if (/rain|pour/.test(c)) q.push(`Rain! Lovely for the garden, terrible for my hairdo.`);
  if (/snow/.test(c)) q.push(`Snow! Finally an excuse to get the sledge out of the props room.`);
  if (/lightning/.test(c)) q.push(`Thunderstorm! Camera crew, please don't touch the antenna.`);
  if (t != null && t < 3) q.push(`${fT(t)} ${deg}. Has anyone seen my woolly hat? Oh, I'm wearing it. Good.`);
  if (t != null && t > 26) q.push(`${fT(t)} ${deg}! From now on I'm presenting from the paddling pool.`);
  if (D.feel != null && t != null && D.feel < t - 2) q.push(`Feels like ${fT(D.feel)} ${deg}. That wind from the ${dir} shows no mercy.`);
  if (D.ws >= 30) q.push(`Winds of ${fW(D.ws)} ${UN.w} from the ${dir}. Hold on to your bins – and to your weather frog!`);
  if (D.nextRain && !wet(c)) q.push(`Keep your umbrella handy: it might start drizzling around ${hm(new Date(D.nextRain.datetime))}.`);
  if (!D.nextRain && !wet(c)) q.push(`Dry for the next 24 hours. Outside, at least – I've just spilled my coffee again.`);
  if (D.pv != null && D.pv > 1500) q.push(`Your solar panels are producing ${f1(D.pv / 1000)} kW right now. I'm taking that as a personal compliment.`);
  if (D.dlDiff != null) q.push(`Today is ${Math.abs(Math.round(D.dlDiff * 60))} seconds ${D.dlDiff < 0 ? "shorter" : "longer"} than yesterday. I counted. Twice.`);
  if (D.p != null && D.p3 != null) { const d = D.p - D.p3; q.push(Math.abs(d) < 1 ? `Pressure ${fP(D.p)} ${UN.p}, nice and steady. Like my relationship with this ladder.` : d > 0 ? `Pressure is rising – up ${fPd(d)} ${UN.p} in three hours. I'll climb one rung higher, just to be safe.` : `Pressure has dropped ${fPd(-d)} ${UN.p} in three hours. I'd better start climbing down.`); }
  if (D.dew != null && t != null && D.dew < 0 && t < 3) q.push(`Dew point ${fT(D.dew)} ${deg} – watch out for frost and black ice! That goes for my punchlines too.`);
  if (D.moon) q.push(`The moon is ${Math.round(D.moon.ill * 100)} % illuminated – ${D.moon.name}. I am 100 % unprepared.`);
  if (D.extra != null) q.push(`${D.extraName}: ${fT(D.extra)} ${deg}. Just saying – I know things.`);
  if (D.out != null && t != null && Math.abs(D.out - t) >= 2) q.push(`Your own thermometer says ${fT(D.out)} ${deg}, my weather service says ${fT(t)}. I'm staying out of this.`);
  return q;
}

class WetterfroschCard extends HTMLElement {
  static getConfigElement() { return document.createElement("wetterfrosch-plus-card-editor"); }
  static getStubConfig(h) { const w = Object.keys((h && h.states) || {}).find(e => e.startsWith("weather.")); return w ? { weather: w } : {}; }
  setConfig(c) {
    const n = Object.assign({}, c || {});
    Object.entries(ALIAS).forEach(([o, k]) => { if (n[o] != null && n[k] == null) n[k] = n[o]; delete n[o]; });
    this._c = Object.assign({}, DEF, n); if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (!this._clickBound) { this._clickBound = true; this.shadowRoot.addEventListener("click", e => this._click(e));
      /* Plus: Maus über einem Ereignis-Schild oben → dessen Laufschrift zeigen (Startzeit merken, damit sie beim Neuzeichnen weiterläuft) */
      this.shadowRoot.addEventListener("mouseover", e => { const ev = e.target.closest && e.target.closest(".evi"), k = ev ? ev.getAttribute("data-k") : null;
        /* nach 30 s ausgeblendet: erst wieder zeigen, wenn die Maus das Schild verlassen hat */
        if (this._evOff && k !== this._evOff) this._evOff = null;
        if (k && k === this._evOff) return;
        if (k !== (this._evHov || null)) { this._evHov = k; if (k) { this._evT0 = Object.assign(this._evT0 || {}, { [k]: Date.now() }); this._evArm(); } this._render(); } }); }
    this._pop = null;
    this._unsubAll(); this._hourly = this._daily = null; this._sig = null; if (this._hass) { this._subscribe(); this._render(); }
  }
  getCardSize() { return 12; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  get _wid() {
    if (this._c.weather) return this._c.weather;
    return Object.keys((this._hass && this._hass.states) || {}).find(e => e.startsWith("weather.")) || null;
  }
  set hass(h) {
    this._hass = h;
    if (!this._unsub) this._subscribe();
    const sig = this._lightMode().join("/") + "|" + (this._omStamp || 0) + "|" + (this._auStamp || 0) + "|" + (this._rrStamp || 0) + "|" + (this._ltStamp || 0) + "|" + (this._pvStamp || 0) + "|" + [this._wid, this._c.pv_today, this._c.warning_level, this._c.prewarning_level, this._c.uv_sensor, this._c.icon_d2, this._c.pressure_sensor, this._c.aurora_sensor, this._c.radar_sensor, this._c.pollen_sensor, this._c.aurora_simulation, this._c.nina_simulation, this._c.radar_simulation].map(i => (h.states[i] || {}).last_updated).join("|") + "|" + Math.floor(Date.now() / 600000)
      + "|" + resolveLang(this._c, h) + "|" + this._ninaIds().map(id => (h.states[id] || {}).last_updated).join(",")
      + "|" + this._tileList().map(t => [t.entity, t.entity2].map(id => this._tileVal(id).txt).join("/")).join("|")
      + "|" + this._faults().map(f => f.id + f.why).join(",");
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }
  connectedCallback() {
    if (!this._ro) this._ro = new ResizeObserver(() => this._scale());
    this._ro.observe(this);
    this._clk = setInterval(() => this._tick(), 1000);
    if (this._hass && !this._unsub) this._subscribe();
  }
  disconnectedCallback() {
    clearInterval(this._clk); clearInterval(this._quip); clearTimeout(this._pt); clearTimeout(this._ciT); clearTimeout(this._omT); clearTimeout(this._auT); clearTimeout(this._rrT); clearTimeout(this._ltT); clearTimeout(this._pvT); clearTimeout(this._aqT); clearTimeout(this._simT); clearInterval(this._rmT); this._rmT = null; this._unsubAll();
  }
  _unsubAll() { (this._unsub || []).forEach(u => { try { u.then ? u.then(f => f && f()) : u(); } catch (e) {} }); this._unsub = null; }
  _subscribe() {
    const conn = this._hass && this._hass.connection, id = this._wid; if (!conn || this._unsub || !id || !this.isConnected) return;
    this._fcT0 = Date.now();
    this._unsub = ["hourly", "daily"].map(t => conn.subscribeMessage(m => { this["_" + t] = m.forecast || []; this._render(); },
      { type: "weather/subscribe_forecast", forecast_type: t, entity_id: id }).catch(() => null));
    clearTimeout(this._pt); this._loadPressure();
    this._omFetch(); this._auFetch(); this._rrFetch(); this._ltFetch(); this._pvFetch(); this._aqFetch();
  }
  /* ---------- Plus: Datenquelle je Bereich – eigener Sensor (falls angegeben) oder direkte Open-Meteo-/NOAA-Abfrage ---------- */
  _src(kind) {
    const key = { uv: "uv_sensor", d2: "icon_d2", pw: "pressure_sensor", au: "aurora_sensor", rr: "radar_sensor" }[kind], id = this._c[key];
    if (id) { const st = this._hass && this._hass.states[id]; if (!st || !st.attributes || !Array.isArray(st.attributes.time)) return null;
      const v = parseFloat(st.state); return { a: st.attributes, upd: new Date(st.last_updated), cur: isNaN(v) ? null : v }; }
    if (kind === "au") return this._auD || null;
    if (kind === "rr") return this._rrD || null;
    return (this._om && this._om[kind]) || null;
  }
  /* Plus: Regenradar direkt bei Bright Sky (CORS offen), nur ohne radar_sensor und nur im Radargebiet Deutschland */
  async _rrFetch() {
    clearTimeout(this._rrT);
    if (this._c.radar === false || this._c.radar_sensor || !this.isConnected) return;
    const ll = this._omCoords(); if (!ll || ll[0] < 46.5 || ll[0] > 56 || ll[1] < 4.5 || ll[1] > 16.5) return;
    const j = await fetch(`https://api.brightsky.dev/radar?lat=${ll[0]}&lon=${ll[1]}&distance=1000&format=plain`).then(r => r.ok ? r.json() : null).catch(() => null);
    const err = this._bErr || (this._bErr = {});
    if (j && Array.isArray(j.radar) && j.radar.length) {
      delete err.rr; const time = [], mmh = [];
      /* 0,01 mm je 5 min → mm/h; je Zeitschritt die stärkste Zelle */
      j.radar.forEach(r => { const g = [].concat(...(r.precipitation_5 || [])); time.push(Math.round(Date.parse(r.timestamp) / 1000)); mmh.push(Math.round((g.length ? Math.max(...g) : 0) * 12) / 100); });
      this._rrD = { a: { time, mmh }, upd: new Date() };
    } else err.rr = err.rr || new Date();
    this._rrStamp = Date.now(); this._sig = null; this._render();
    if (this.isConnected) this._rrT = setTimeout(() => this._rrFetch(), RR_REFRESH);
  }
  /* Plus: Blitze in der Nähe – DWD-Blitzdichte (Blitze der letzten 15 min) für LT_R km um den Standort holen und im Browser auswerten:
     nächster Blitz (km, Richtung), Anzahl betroffener Pixel, stärkste Stufe, Tendenz gegenüber dem letzten Abruf */
  _ltBbox(rKm) {
    const ll = this._omCoords() || [51, 10], R = 20037508.34, x = ll[1] * R / 180, y = Math.log(Math.tan((90 + ll[0]) * Math.PI / 360)) / (Math.PI / 180) * R / 180;
    const h = rKm * 1000 / Math.cos(ll[0] * Math.PI / 180); return [x - h, y - h, x + h, y + h].map(v => v.toFixed(0)).join(",");
  }
  async _ltFetch() {
    clearTimeout(this._ltT);
    if (this._c.lightning === false || !this.isConnected || !this._omCoords()) return;
    const N = 240, url = `https://maps.dwd.de/geoserver/dwd/wms?service=WMS&version=1.3.0&request=GetMap&layers=${this._c.lightning_layer || LT_LAYER}&styles=&format=image/png&transparent=true&crs=EPSG:3857&bbox=${this._ltBbox(LT_R)}&width=${N}&height=${N}&exceptions=BLANK&_=${Math.floor(Date.now() / 6e4)}`;
    const err = this._bErr || (this._bErr = {});
    try {
      const blob = await fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); });
      const bmp = await createImageBitmap(blob), cv = document.createElement("canvas"); cv.width = N; cv.height = N;
      const cx = cv.getContext("2d"); cx.drawImage(bmp, 0, 0, N, N);
      const px = cx.getImageData(0, 0, N, N).data, km = 2 * LT_R / N; let best = null, n = 0, mx = 0;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4; if (px[o + 3] < 40) continue;
        const dx = (i - N / 2 + .5) * km, dy = (N / 2 - j - .5) * km, d = Math.hypot(dx, dy); n++;
        mx = Math.max(mx, ltLvl(px[o], px[o + 1], px[o + 2]));
        if (!best || d < best.d) best = { d, b: (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360 }; }
      delete err.lt;
      const prev = this._lt;
      this._lt = n ? { d: best.d, b: best.b, n, mx, upd: new Date(), trend: prev && prev.d != null ? best.d - prev.d : null } : { d: null, n: 0, upd: new Date() };
    } catch (e) { err.lt = err.lt || new Date(); }
    this._ltStamp = Date.now(); this._sig = null; this._render();
    /* bei Blitzen in der Nähe öfter nachsehen */
    if (this.isConnected) this._ltT = setTimeout(() => this._ltFetch(), (this._lt && this._lt.n ? 2.5 : 5) * 60000);
  }
  /* Blitze im Warnradius? */
  _ltNear() {
    const l = this._lt; if (l && l.d != null && l.d <= LT_WARN) return l;
    /* Plus: Blitz-Simulation – läuft mit der Regenradar-Simulation: solange der simulierte Schauer anrückt, zieht ein Gewitter
       aus Westsüdwest heran (Entfernung ≈ 0,45 km je Minute bis Regenbeginn, mind. 3 km); sobald es regnet, keine Blitze mehr */
    const r = this._c.lightning !== false && this._radar();
    if (r && r.sim && r.start && r.inMin > 0) { const d = Math.max(3, r.inMin * .45);
      if (d <= LT_WARN) return { d, b: 250, n: 1, mx: r.peak >= 10 ? 4 : r.peak >= 2.5 ? 3 : 2, upd: new Date(), trend: -5, sim: true }; }
    return null;
  }
  _ltSay(l) {
    const T = S().lt, tr = l.trend == null ? "" : l.trend < -2 ? T.toward : l.trend > 2 ? T.away : T.stay;
    return { pos: `${T.near} ${Math.max(1, Math.round(l.d))} ${T.km} ${T.dir} ${dirLong(l.b)}`, tr, lv: T.lv[l.mx] || "" };
  }
  /* Plus: PV-Prognose aus dem Energie-Dashboard (Stundenwerte aller eingetragenen Prognose-Integrationen, Wh) */
  /* Plus: Luftqualität (Open-Meteo Air Quality, Copernicus CAMS Europa ~11 km) – Browser-Abruf alle 30 min, 3 Tage zurück / 4 voraus */
  async _aqFetch() {
    clearTimeout(this._aqT);
    if (this._c.air_quality === false || this._c.open_meteo === false || !this.isConnected) return;
    const ll = this._omCoords(); if (!ll) return;
    const v = "european_aqi,european_aqi_pm2_5,european_aqi_pm10,european_aqi_nitrogen_dioxide,european_aqi_ozone,european_aqi_sulphur_dioxide,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide";
    const j = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${ll[0]}&longitude=${ll[1]}&hourly=${v}&past_days=3&forecast_days=4&timeformat=unixtime&timezone=UTC`)
      .then(r => r.ok ? r.json() : null).catch(() => null);
    const err = this._bErr || (this._bErr = {}), h = j && j.hourly;
    if (h && Array.isArray(h.time) && Array.isArray(h.european_aqi)) { delete err.aq; this._aqD = { h, t: h.time.map(x => x * 1000), upd: Date.now() }; this._aqC = null; }
    else err.aq = err.aq || new Date();
    this._sig = null; this._render();
    if (this.isConnected) this._aqT = setTimeout(() => this._aqFetch(), OM_REFRESH);
  }
  /* EAQI-Stufe 0–5 (gut … extrem schlecht) nach dem Schema der Europäischen Umweltagentur */
  _aqLvl(v) { return v == null ? null : v <= 20 ? 0 : v <= 40 ? 1 : v <= 60 ? 2 : v <= 80 ? 3 : v <= 100 ? 4 : 5; }
  /* jetzt, nächste 24 h (Maximum), maßgeblicher Stoff */
  /* Plus: Simulation – Ozon steigt in den nächsten Stunden bis 250 µg/m³ (erst Information, dann Warnung), Index folgt dem Ozon */
  _simOn(kind) { const id = this._c[kind + "_simulation"], st = id && this._hass && this._hass.states[id]; return !!st && st.state === "on"; }
  _aqData() {
    const d = this._aqD; if (!d || !this._simOn("aq")) return d;
    if (this._aqSimD && this._aqSimD.src === d && this._aqSimD.hr === Math.floor(Date.now() / 36e5)) return this._aqSimD.v;
    const h = {}; Object.keys(d.h).forEach(k => { h[k] = Array.isArray(d.h[k]) ? d.h[k].slice() : d.h[k]; });
    const o3x = v => v <= 50 ? v / 50 * 20 : v <= 100 ? 20 + (v - 50) / 50 * 20 : v <= 130 ? 40 + (v - 100) / 30 * 20 : v <= 240 ? 60 + (v - 130) / 110 * 20 : 80 + Math.min(1, (v - 240) / 140) * 20;
    const ramp = [140, 165, 185, 205, 230, 250, 245, 215, 185, 160], now = Date.now(), k0 = d.t.findIndex(t => t > now);
    ramp.forEach((v, i) => { const k = k0 + i; if (k < 0 || k >= d.t.length) return; h.ozone[k] = v;
      const a = Math.round(o3x(v)); if (h.european_aqi_ozone) h.european_aqi_ozone[k] = a; h.european_aqi[k] = Math.max(h.european_aqi[k] || 0, a); });
    const v = { h, t: d.t, upd: d.upd, sim: true }; this._aqSimD = { src: d, hr: Math.floor(now / 36e5), v }; return v;
  }
  _aq() {
    const d = this._aqData(); if (!d || this._c.air_quality === false || this._c.open_meteo === false) return null;
    const now = Date.now(), key = Math.floor(now / 6e5) + "|" + d.upd + "|" + !!d.sim; if (this._aqC && this._aqC.key === key) return this._aqC.v;
    const h = d.h, idx = d.t.reduce((b, t, k) => Math.abs(t - now) < Math.abs(d.t[b] - now) ? k : b, 0), cur = h.european_aqi[idx];
    const subs = [["pm2_5", "pm2_5"], ["pm10", "pm10"], ["nitrogen_dioxide", "no2"], ["ozone", "o3"], ["sulphur_dioxide", "so2"]];
    const dom = subs.map(([k, s]) => ({ s, k, a: (h["european_aqi_" + k] || [])[idx], c: (h[k] || [])[idx] })).filter(x => x.a != null).sort((a, b) => b.a - a.a)[0] || null;
    const next = d.t.map((t, k) => ({ t, v: h.european_aqi[k] })).filter(x => x.t > now && x.t <= now + 24 * 36e5 && x.v != null);
    const mx = next.length ? next.reduce((a, b) => b.v > a.v ? b : a) : null;
    const v = cur == null ? null : { cur, lvl: this._aqLvl(cur), dom, max24: mx, lvl24: mx ? this._aqLvl(mx.v) : null, alert: this._aqAlert(d, now), sim: !!d.sim };
    this._aqC = { key, v }; return v;
  }
  /* Plus: Luft-Laufschrift für jetzt und die nächsten 24 h.
     Stufe 2 „Warnung“: gesetzliche Alarmschwellen Ozon 240, NO₂ 400, SO₂ 500 µg/m³ (1-h-Wert) oder EAQI > 80 (sehr schlecht).
     Stufe 1 „Information“: Ozon-Informationsschwelle 180, sonst 10 % unter der Alarmschwelle (NO₂ 360, SO₂ 450) oder EAQI > 60 (schlecht). */
  _aqAlert(d, now) {
    const h = d.h, TH = [["ozone", "o3", 180, 240], ["nitrogen_dioxide", "no2", 360, 400], ["sulphur_dioxide", "so2", 450, 500]];
    const hrs = d.t.map((t, k) => ({ t, k })).filter(x => x.t > now - 36e5 && x.t <= now + 24 * 36e5).map(({ t, k }) => {
      let lvl = 0, why = null;
      TH.forEach(([f, s, i1, i2]) => { const v = (h[f] || [])[k]; if (v == null) return; const l = v >= i2 ? 2 : v >= i1 ? 1 : 0;
        if (l > lvl || (l && l === lvl && why && why.kind === "aqi")) { lvl = l; why = { kind: "gas", s, v }; } });
      const a = h.european_aqi[k], la = a > 80 ? 2 : a > 60 ? 1 : 0;
      if (la > lvl) { lvl = la;
        const subs = [["pm2_5", "pm2_5"], ["pm10", "pm10"], ["nitrogen_dioxide", "no2"], ["ozone", "o3"], ["sulphur_dioxide", "so2"]];
        const dm = subs.map(([f, s]) => ({ s, a: (h["european_aqi_" + f] || [])[k], v: (h[f] || [])[k] })).filter(x => x.a != null).sort((x, y) => y.a - x.a)[0];
        why = { kind: "aqi", aqi: a, s: dm ? dm.s : null, v: dm ? dm.v : null }; }
      return { t, lvl, why, aqi: a };
    }).filter(x => x.lvl > 0);
    if (!hrs.length) return null;
    const lvl = Math.max(...hrs.map(x => x.lvl)), top = hrs.filter(x => x.lvl === lvl);
    /* stärkster Grund: höchster Schadstoffwert bzw. höchster Index in der höchsten Stufe */
    const pk = top.reduce((a, b) => (b.why.kind === "gas" ? b.why.v : b.aqi) > (a.why.kind === "gas" ? a.why.v : a.aqi) ? b : a);
    return { lvl, from: hrs[0].t, to: hrs[hrs.length - 1].t, now: hrs[0].t <= now, peak: pk, aqiMax: Math.max(...hrs.map(x => x.aqi || 0)) };
  }
  /* kurzer Text: Zeitraum, Grund, Rat */
  _aqSay(al) {
    const X = S(), A = X.aq, H = t => `${new Date(t).toLocaleDateString(LOC, { weekday: "short" })} ${new Date(t).getHours()}${X.oclock}`;
    /* Stundenwerte gelten zur vollen Stunde → Ende = letzte betroffene Stunde + 1 h */
    const span = al.now ? `${A.nowTo} ${H(al.to + 36e5)}` : `${A.from} ${H(al.from)} ${A.to} ${H(al.to + 36e5)}`, w = al.peak.why;
    const r1 = w.kind === "gas" ? `${A.name[w.s]} ${A.upTo} ${Math.round(w.v)} µg/m³` : `${A.idxShort} ${A.upTo} ${Math.round(al.aqiMax)} (${A.lvl[this._aqLvl(al.aqiMax)]})`;
    const r2 = w.kind === "gas" ? `${al.lvl === 2 ? A.alarmT : A.infoT}: ${w.s === "o3" ? (al.lvl === 2 ? 240 : 180) : w.s === "no2" ? (al.lvl === 2 ? 400 : 360) : (al.lvl === 2 ? 500 : 450)} µg/m³`
      : w.s ? `${A.dom}: ${A.name[w.s]}${w.v != null ? ` ${Math.round(w.v)} µg/m³` : ""}` : "";
    const short = w.s ? A.nameS[w.s] : A.idxShort;
    return { span, r1, r2, reason: [r1, r2].filter(Boolean).join(" · "), short, advice: al.lvl === 2 ? A.adv2 : A.adv1, ozone: w.s === "o3" ? A.o3tip : "" };
  }
  _aqBanner() {
    const q = this._aq(), al = q && q.alert; if (!al) return "";
    const A = S().aq, y = this._aqSay(al), bg = al.lvl === 2 ? "linear-gradient(90deg,#5a0019,#960032 60%,#7d2181)" : "linear-gradient(90deg,#7a3b00,#c0570f 60%,#d07a12)";
    const parts = [`${cap(y.span)}: ${y.reason}`, y.advice, y.ozone, A.srcS].filter(Boolean).join("     ◆     ");
    return `<div class="wban top" data-aq="1" style="cursor:pointer;background:${bg};color:#fff"><b style="background:#ffd34d;color:#3b1a00">≋ ${q.sim ? "🧪 SIMULATION · " : ""}${al.lvl === 2 ? A.ban2 : A.ban1}</b><span>${esc(parts)}     ◆     ${esc(S().rr.tap)}</span></div>`;
  }
  _aqCard() {
    const q = this._aq(), al = q && q.alert; if (!al) return null;
    const A = S().aq, y = this._aqSay(al);
    return { bg: al.lvl === 2 ? "#960032" : "#c0570f", ink: "#fff", title: `≋ ${q.sim ? "🧪 " : ""}${al.lvl === 2 ? A.ban2 : A.ban1}`, lines: [cap(y.span), y.r1, y.r2, al.lvl === 2 ? A.adv2S : A.adv1S].filter(Boolean).slice(0, 4) };
  }
  _aqPopHtml() {
    const X = S(), A = X.aq, W = 1360, Hh = 790, d = this._aqData();
    const msg = t => `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${t}</text>`;
    let body = !d ? msg(this._bErr && this._bErr.aq ? X.evp.err : X.evp.load) : "";
    if (!body) {
      const now = Date.now(), a = now - 72 * 36e5, b = now + 72 * 36e5, h = d.h;
      const pts = d.t.map((t, k) => ({ t, aqi: h.european_aqi[k], pm2_5: h.pm2_5[k], pm10: h.pm10[k], no2: h.nitrogen_dioxide[k], o3: h.ozone[k] })).filter(p => p.t >= a && p.t <= b);
      if (pts.length < 10) body = msg(X.lc.noData);
      else {
        const L0 = 110, R0 = W - 60, T1 = 200, B1 = 450, T2 = 500, B2 = 680, xs = t => L0 + (t - a) / (b - a) * (R0 - L0);
        const top1 = Math.max(60, Math.ceil(Math.max(...pts.map(p => p.aqi || 0)) * 1.15 / 20) * 20), y1 = v => B1 - Math.min(v, top1) / top1 * (B1 - T1);
        const gm = Math.max(40, ...pts.flatMap(p => [p.pm2_5, p.pm10, p.no2, p.o3]).filter(v => v != null)) * 1.12, gst = gm <= 60 ? 10 : gm <= 150 ? 25 : 50, top2 = Math.ceil(gm / gst) * gst;
        const y2 = v => B2 - Math.min(v, top2) / top2 * (B2 - T2), bw = (R0 - L0) / 144 * .7;
        let s = "";
        /* Stufen-Bänder hinter den Index-Balken */
        [[0, 20], [20, 40], [40, 60], [60, 80], [80, 100], [100, 1e9]].forEach(([lo, hi], k) => { if (lo >= top1) return;
          s += `<rect x="${L0}" y="${y1(Math.min(hi, top1))}" width="${R0 - L0}" height="${y1(lo) - y1(Math.min(hi, top1))}" fill="${AQC[k]}" opacity=".13"/>
            <text x="${R0 - 8}" y="${y1(lo) - 6}" text-anchor="end" font-size="12" font-weight="700" fill="#7a5c48">${A.lvl[k]}</text>`; });
        for (let v = 0; v <= top1; v += 20) s += `<text x="${L0 - 12}" y="${y1(v) + 5}" text-anchor="end" class="pl">${v}</text>`;
        for (let v = 0; v <= top2; v += gst) s += `<line x1="${L0}" y1="${y2(v)}" x2="${R0}" y2="${y2(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${y2(v) + 5}" text-anchor="end" class="pl">${v}</text>`;
        s += `<text x="${L0}" y="${T1 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${A.idx}</text><text x="${L0}" y="${T2 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${A.subs}</text>`;
        const dd = new Date(a); dd.setHours(0, 0, 0, 0);
        for (; +dd < b; dd.setDate(dd.getDate() + 1)) { const xa = xs(Math.max(+dd, a)), xb = xs(Math.min(+dd + 864e5, b));
          if (+dd > a) s += `<line x1="${xa}" y1="${T1 - 4}" x2="${xa}" y2="${B2}" stroke="#e7cfae"/>`;
          if (xb - xa > 90) s += `<text x="${(xa + xb) / 2}" y="${B2 + 24}" text-anchor="middle" class="pl" style="font-size:13px">${esc(dd.toLocaleDateString(LOC, { weekday: "short", day: "numeric" }))}</text>`; }
        pts.forEach(p => { if (p.aqi == null) return; const x = xs(p.t), y = y1(p.aqi);
          s += `<rect x="${(x - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(B1 - y).toFixed(1)}" fill="${AQC[this._aqLvl(p.aqi)]}" stroke="rgba(0,0,0,.15)" stroke-width=".5" opacity="${p.t > now ? .55 : 1}"/>`; });
        const cols = { pm2_5: "#6d4c41", pm10: "#a1887f", no2: "#5c6bc0", o3: "#00897b" };
        const past = pts.filter(p => p.t <= now), fut = pts.filter(p => p.t >= (past.length ? past[past.length - 1].t : 0));
        const path = (arr, k) => arr.filter(p => p[k] != null).map((p, i) => `${i ? "L" : "M"}${xs(p.t).toFixed(1)} ${y2(p[k]).toFixed(1)}`).join(" ");
        Object.entries(cols).forEach(([k, c]) => { s += `<path d="${path(past, k)}" fill="none" stroke="${c}" stroke-width="2.5"/><path d="${path(fut, k)}" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="7 5"/>`; });
        const xn = xs(now); s += `<line x1="${xn}" y1="${T1 - 10}" x2="${xn}" y2="${B2}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T1 - 16}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${X.evp.now}</text>`;
        const q = this._aq(), dh = t => `${new Date(t).toLocaleDateString(LOC, { weekday: "short" })} ${new Date(t).getHours()}${X.oclock}`;
        const col = (x, a1, a2) => `<g transform="translate(${x} 116)"><text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${a1}</text><text x="0" y="22" class="pl">${a2}</text></g>`;
        if (q) { s += col(40, `${A.now}: ${q.cur} · ${A.lvl[q.lvl]}`, q.dom ? `${A.dom}: ${A.name[q.dom.s]} (${q.dom.c != null ? Math.round(q.dom.c) : "–"} µg/m³)` : "");
          s += col(500, `${A.next24}: ${q.max24 ? `${A.max} ${q.max24.v} · ${A.lvl[q.lvl24]}` : "–"}`, q.max24 ? `${A.peakAt} ${dh(q.max24.t)}` : "");
          const ps = past.map(p => p.aqi).filter(v => v != null);
          if (ps.length) s += col(960, `${A.past}: ⌀ ${Math.round(ps.reduce((x, y) => x + y, 0) / ps.length)}`, `${A.range} ${Math.min(...ps)} – ${Math.max(...ps)}`); }
        s += `<g transform="translate(${L0} ${Hh - 44})" font-size="14" fill="#3b2a1e">${Object.entries(cols).map(([k, c], i) => `<rect x="${i * 170}" y="-8" width="26" height="3" fill="${c}"/><text x="${i * 170 + 34}" y="-2">${A.name[k]}</text>`).join("")}
          <text x="700" y="-2" opacity=".75">${A.dash}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${A.src} · ${X.lc.upd} ${hm(new Date(d.upd))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${d && d.sim ? "🧪 SIMULATION · " : ""}${A.title}</text><text x="40" y="80" class="gt">${A.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  async _pvFetch() {
    clearTimeout(this._pvT);
    if (this._c.pv_forecast === false || !this._hass || !this.isConnected) return;
    try {
      const r = await this._hass.callWS({ type: "energy/solar_forecast" }), h = {};
      Object.values(r || {}).forEach(e => Object.entries((e && e.wh_hours) || {}).forEach(([t, wh]) => { const d = new Date(t); d.setMinutes(0, 0, 0); h[+d] = (h[+d] || 0) + (+wh || 0); }));
      const had = !!this._pv;
      this._pv = Object.keys(h).length ? { h, upd: new Date() } : null;
      /* Plus: Störung, wenn die Prognose vorher Daten lieferte und jetzt leer ist */
      if (this._pv) this._pvErr = null;
      else if (had || (this._pvErr && this._pvErr.why === "stale")) this._pvErr = this._pvErr && this._pvErr.why === "stale" ? this._pvErr : { why: "stale", t: new Date() };
      else this._pvErr = null;
    } catch (e) { this._pv = null; this._pvErr = this._pvErr || { why: "fetch", t: new Date() }; }
    this._pvStamp = Date.now(); this._sig = null; this._render();
    if (this.isConnected) this._pvT = setTimeout(() => this._pvFetch(), 30 * 60000);
  }
  /* Tageswerte: Stundenliste 0–23 Uhr (kWh), Summe, Spitze */
  _pvDay(off) {
    if (!this._pv) return null; const d0 = new Date(); d0.setHours(0, 0, 0, 0); d0.setDate(d0.getDate() + off);
    const hrs = [...Array(24)].map((_, k) => (this._pv.h[+d0 + k * 36e5] || 0) / 1000), sum = hrs.reduce((a, b) => a + b, 0);
    if (!sum) return null; const pk = hrs.indexOf(Math.max(...hrs));
    return { d0, hrs, sum, peak: pk, rest: off ? sum : hrs.reduce((a, v, k) => a + (k > new Date().getHours() ? v : k === new Date().getHours() ? v * (1 - new Date().getMinutes() / 60) : 0), 0) };
  }
  _pvToday() { const v = this._v(this._c.pv_today); return v == null ? null : v; }
  /* Plus: Radar auswerten – nächste Niederschlagsphase (≥ 0,1 mm/h), Ende, Spitze, Summe */
  _radar() {
    if (this._c.radar === false) return null;
    const src = this._src("rr"), a = src && src.a; if (!a || !Array.isArray(a.time) || !Array.isArray(a.mmh)) return null;
    const now = Date.now(), H = a.time.map((t, k) => ({ t: t * 1000, v: Math.max(0, parseFloat(a.mmh[k]) || 0) })).filter(x => x.t + 3e5 > now).sort((x, y) => x.t - y.t);
    if (H.length < 2) return null;
    const lok = a.last_ok ? new Date(a.last_ok) : null;
    const r = { steps: H, upd: lok && !isNaN(lok) ? lok : src.upd, now: H[0].v, end: new Date(H[H.length - 1].t + 3e5),
      max: Math.max(...H.map(x => x.v)), sum: H.reduce((s, x) => s + x.v, 0) / 12, start: null,
      sim: a.simulation === true || a.simulation === "true" };
    r.iMax = H.findIndex(x => x.v === r.max);
    const i0 = H.findIndex(x => x.v >= RR_TH);
    if (i0 >= 0) { let j = i0; while (j + 1 < H.length && H[j + 1].v >= RR_TH) j++;
      r.start = new Date(Math.max(H[i0].t, now)); r.inMin = i0 === 0 ? 0 : Math.max(1, Math.round((H[i0].t - now) / 6e4));
      r.stop = j + 1 < H.length ? new Date(H[j + 1].t) : null; r.peak = Math.max(...H.slice(i0, j + 1).map(x => x.v)); r.kind = this._rrKind(r.start); }
    return r;
  }
  /* Niederschlagsart grob aus der ICON-D2-Temperatur der Stunde (ohne ICON-D2: Regen) */
  _rrKind(t) {
    const LD = this._localHours(), h = LD && LD.H.find(x => +t >= +x.t && +t < +x.t + 36e5), a = h ? h.air : null;
    return a == null ? "rain" : a <= 0.5 ? "snow" : a <= 2 ? "sleet" : "rain";
  }
  /* Satzbausteine: Kopf + Ende der Phase */
  _rrSay(r) {
    const X = S(), R = X.rr, k = r.kind || "rain", U = X.oclock;
    if (!r.start) return { head: R.dryTxt, tail: "" };
    if (r.inMin === 0) return { head: `${R.nowT[k]} (${num(r.now, 1)} mm/h)`, tail: r.stop ? `${R.endsAt} ${hm(r.stop)}${U}` : `${R.lasts} ${hm(r.end)}${U} ${R.lastsEnd}`.trim() };
    return { head: `${R.kind[k]} ${R.inT} ${r.inMin} ${R.min}`, tail: `${R.from} ${hm(r.start)} ${R.to} ${r.stop ? `${R.approx} ${hm(r.stop)}${U}` : `${R.beyond} ${hm(r.end)}${U} ${R.beyondEnd}`.trim()}` };
  }
  /* Plus: Kp-Index direkt bei NOAA SWPC (CORS offen), nur wenn kein aurora_sensor angegeben ist */
  async _auFetch() {
    clearTimeout(this._auT);
    if (this._c.aurora === false || this._c.aurora_sensor || !this.isConnected) return;
    const get = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    const [fc, cur] = await Promise.all([get(NOAA_FC), get(NOAA_1M)]);
    const err = this._bErr || (this._bErr = {});
    if (Array.isArray(fc) && fc.length) delete err.au; else { err.au = err.au || new Date(); this._sig = null; this._render(); }
    if (Array.isArray(fc) && fc.length) {
      /* ältere Fassung der Datei: Tabelle mit Kopfzeile, neuere: Liste von Objekten */
      const rows = Array.isArray(fc[0]) ? fc.slice(1).map(r => ({ time_tag: String(r[0]).replace(" ", "T"), kp: r[1], observed: r[2] })) : fc;
      const ts = t => Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(t) ? t : t + "Z") / 1000;
      const ok = rows.filter(r => r && r.time_tag && !isNaN(parseFloat(r.kp)));
      const a = { time: ok.map(r => ts(r.time_tag)), kp: ok.map(r => parseFloat(r.kp)), src: ok.map(r => String(r.observed || "p")[0]) };
      const c = Array.isArray(cur) ? cur.slice(-60).map(x => parseFloat(x.estimated_kp)).filter(v => !isNaN(v)) : [];
      if (c.length) a.kp_max_1h = Math.max(...c);
      this._auD = { a, upd: new Date(), cur: c.length ? c[c.length - 1] : null }; this._auStamp = Date.now(); this._sig = null; this._render();
    }
    if (this.isConnected) this._auT = setTimeout(() => this._auFetch(), OM_REFRESH);
  }
  /* Plus: Störung – Datenquelle fehlt, ist seit ≥ 3 min nicht verfügbar/unbekannt oder liefert keine neuen Daten (Polarlicht: Attribut last_ok älter als 45 min) */
  _faults() {
    const h = this._hass; if (!h || this._c.fault_card === false) return [];
    const F = S().flt, now = Date.now(), out = [];
    const chk = (id, name) => { if (!id) return null; const st = h.states[id];
      if (!st) { out.push({ id, name, why: F.missing }); return null; }
      if (st.state === "unavailable" || st.state === "unknown") { const t = new Date(st.last_changed);
        if (now - t >= 3 * 60000) out.push({ id, name, why: st.state === "unavailable" ? F.unavail : F.unknown, since: t }); return null; }
      return st; };
    chk(this._wid, F.src.weather); chk(this._c.uv_sensor, F.src.uv); chk(this._c.icon_d2, F.src.d2); chk(this._c.pressure_sensor, F.src.pw);
    const au = this._c.aurora !== false ? chk(this._c.aurora_sensor, F.src.au) : null, lok = au && au.attributes.last_ok ? new Date(au.attributes.last_ok) : null;
    if (lok && !isNaN(lok) && now - lok > 45 * 60000) out.push({ id: this._c.aurora_sensor, name: F.src.au, why: F.stale, since: lok });
    const rr = this._c.radar !== false ? chk(this._c.radar_sensor, F.src.rr) : null, rok = rr && rr.attributes.last_ok ? new Date(rr.attributes.last_ok) : null;
    if (rok && !isNaN(rok) && now - rok > 20 * 60000) out.push({ id: this._c.radar_sensor, name: F.src.rr, why: F.stale, since: rok });
    /* Pollenflug: Abruf alle 3 h – Störung erst, wenn 7 h lang kein Abruf geklappt hat */
    const po = chk(this._c.pollen_sensor, F.src.po), pok = po && po.attributes.last_ok ? new Date(po.attributes.last_ok) : null;
    if (pok && !isNaN(pok) && now - pok > 7 * 36e5) out.push({ id: this._c.pollen_sensor, name: F.src.po, why: F.stale, since: pok });
    chk(this._c.warning_level, F.src.dwd); chk(this._c.prewarning_level, F.src.dwdPre);
    this._ninaIds().forEach(id => chk(id, `${F.src.nina} ${(id.match(/(\d+)$/) || ["", ""])[1]}`.trim()));
    /* Plus: Stunden-/Tagesvorhersage der Wetter-Entität – nach 3 min noch keine erhalten */
    if (this._fcT0 && now - this._fcT0 >= 3 * 60000 && h.states[this._wid] && (!(this._hourly || []).length || !(this._daily || []).length))
      out.push({ id: this._wid, name: F.src.fc, why: F.noFc, since: new Date(this._fcT0) });
    /* Plus: PV-Prognose (Energie-Dashboard) – Abruf fehlgeschlagen oder liefert nach vorher vorhandenen Daten nichts mehr */
    if (this._pvErr) out.push({ id: "energy/solar_forecast", name: F.src.pv, why: this._pvErr.why === "stale" ? F.stale : F.fetch, since: this._pvErr.t });
    /* Plus: eigene Sensoren (Außen-/Zusatztemperatur, PV, Sonne); Kachel-Sensoren nur bei nicht verfügbar/unbekannt (fehlende Kacheln werden absichtlich ausgeblendet) */
    const sn = id => { const st = h.states[id]; return `${F.src.sens}: ${(st && st.attributes.friendly_name) || id}`; };
    [this._c.outdoor_temperature, this._c.extra_temperature, this._c.pv_power, this._c.pv_today, this._c.sun].filter(Boolean).forEach(id => chk(id, sn(id)));
    const known = new Set([this._c.outdoor_temperature, this._c.extra_temperature, this._c.pv_power]);
    this._tileList().flatMap(t => [t.entity, t.entity2]).filter(id => id && !known.has(id) && h.states[id]).forEach(id => { known.add(id); chk(id, sn(id)); });
    /* Browser-Abrufe (nur ohne eigene Sensoren) */
    Object.entries(this._bErr || {}).forEach(([k, t]) => out.push({ id: k === "au" ? "NOAA SWPC" : k === "rr" ? "api.brightsky.dev" : k === "lt" ? "maps.dwd.de" : k === "aq" ? "air-quality-api.open-meteo.com" : "api.open-meteo.com", name: F.src[k], why: F.fetch, since: t }));
    return out;
  }
  /* Plus: Gewitter-Einblendung (Vorrang vor der Regen-Einblendung), antippen = Radarkarte mit Blitzen */
  /* Gewitter-Laufschrift oben (früher Einblendung unten auf der Videowand), antippen = Radarkarte mit Blitzen */
  _ltBanner(D) {
    const l = D.lt; if (!l) return ""; const T = S().lt, y = this._ltSay(l), close = l.d <= 15;
    const rr = D.rr, R = S().rr, rain = rr && rr.start && rr.inMin > 0 ? ` · ☔ ${R.kind[rr.kind || "rain"]} ${R.inT} ${rr.inMin} ${R.min}` : "";
    const txt = `${l.sim ? `🧪 ${R.sim} · ` : ""}⚡ ${y.pos}${y.tr ? ` · ${y.tr}` : ""}${rain || (y.lv ? ` · ${T.strength} ${y.lv}` : "")}`;
    return `<div class="wban top" data-tile="radar" style="cursor:pointer;background:${close ? "#4a1d6e" : "#2b2350"};color:#fff"><b style="background:#ffd34d;color:#1c2233">⚡ ${T.ban}</b><span>${esc(txt)}     ◆     ${esc(R.tap)}</span></div>`;
  }
  /* Regenradar-Laufschrift oben (nur wenn in den nächsten 2 h Niederschlag kommt), antippen = Radarkarte */
  _radarBanner(D) {
    const r = D.rr; if (!r || !r.start) return "";
    const R = S().rr, k = r.kind || "rain", lvl = r.peak >= 10 ? 2 : r.peak >= 2.5 ? 1 : 0, y = this._rrSay(r);
    const bg = ["#d6eaff", "#1f5fbf", "#5b2aa8"][lvl], fg = lvl ? "#fff" : "#0f3c6e", cb = ["#2f7fd0", "#0d3a80", "#ffd34d"][lvl], cf = lvl === 2 ? "#1c2233" : "#fff";
    const txt = `${r.sim ? `🧪 ${R.sim} · ` : ""}${R.icon[k]} ${y.head} · ${y.tail} · ${R.max} ${num(r.peak, 1)} mm/h${lvl === 2 && k === "rain" ? ` · ${R.heavy}` : ""}`;
    return `<div class="wban top" data-tile="radar" style="cursor:pointer;background:${bg};color:${fg}"><b style="background:${cb};color:${cf}">${R.icon[k]} ${R.chip}</b><span>${esc(txt)}     ◆     ${esc(R.tap)}</span></div>`;
  }
  /* Plus: alle Ereignisse für die Kopfzeile – Kurzname (Schild) + Laufschrift; Reihenfolge = Wichtigkeit */
  _events(D) {
    const X = S(), E = X.evb, R = X.rr, out = [], add = (key, short, bg, fg, ban) => { if (ban) out.push({ key, short, bg, fg, ban }); };
    const w = D.warns[0];
    if (w) add("dwd", `⚠ ${E.dwd} ${w.level}`, WCOL[w.level], w.level === 1 ? "#1c2233" : "#fff", this._warnBanner(D));
    /* Plus: NINA-Vorwarnungen als Schild (große Warnungen stehen auf der Videowand) */
    const PW = this._c.nina || this._c.nina_simulation ? this._nina().filter(x => x.pre) : [];
    if (PW.length) { const hl = this._ninaTxt(PW[0].headline);
      add("nina", `⚠ NINA · ${hl.length > 30 ? hl.slice(0, 29) + "…" : hl}${PW.length > 1 ? ` (+${PW.length - 1})` : ""}`, "#f9c513", "#1c2233", this._ninaBanner(PW)); }
    if (D.lt) { const rr = D.rr, inM = rr && rr.start && rr.inMin > 0 ? rr.inMin : null;
      add("lt", `⚡ ${E.lt} ${inM != null ? `${E.in} ${inM} ${E.min}` : `${Math.round(D.lt.d)} km`}`, D.lt.d <= 15 ? "#4a1d6e" : "#2b2350", "#fff", this._ltBanner(D)); }
    if (D.rr && D.rr.start) { const r = D.rr, k = r.kind || "rain";
      add("rr", `${R.icon[k]} ${R.kind[k]} ${r.inMin > 0 ? `${E.in} ${r.inMin} ${E.min}` : E.now}`, r.peak >= 10 ? "#5b2aa8" : r.peak >= 2.5 ? "#1f5fbf" : "#2f7fd0", "#fff", this._radarBanner(D)); }
    /* Plus: Luftqualität – Stufe 1 Information / Stufe 2 Warnung */
    const aq = this._aq(), aqa = aq && aq.alert;
    if (aqa) { const A = X.aq, y = this._aqSay(aqa);
      add("aq", `≋ ${aq.sim ? "🧪 " : ""}${aqa.lvl === 2 ? A.ev2 : A.ev1} · ${y.short}`, aqa.lvl === 2 ? "#960032" : "#c0570f", "#fff", this._aqBanner()); }
    /* Plus: Pollenflug „hoch“ heute oder morgen */
    const pal = this._pollenAlert();
    if (pal) { const h = pal.hot[0];
      add("pollen", `🌼 ${pal.sim ? "🧪 " : ""}${X.pl.ev}${h.off === 1 ? ` ${X.pl.days[1].toLowerCase()}` : ""} · ${h.hi.slice(0, 2).join(", ")}`, "#b07800", "#fff", this._pollenBanner()); }
    const al = this._auAlert(D.au);
    if (al) { const k = Math.max(al.n ? al.n.kmax : 0, al.liveHigh ? D.au.liveMax : 0);
      add("au", `🌌 ${E.au} ${num(k, 1)}`, "#0f6b4c", "#eafff4", this._auBanner(D)); }
    const mb = this._metBanner(D);
    if (mb) add("met", `☄ ${E.met} ${this._metBanName || ""}`.trim(), "#22306e", "#fff", mb);
    return out;
  }
  /* Plus: echtes Regenradar – DWD-WMS (RV-Komposit, 1 km, 5-min, inkl. 2-h-Vorhersage) über OSM-Karte (terrestris-WMS), animiert */
  _rmFrames() {
    const step = 6e5, now = Date.now(), t0 = Math.floor(now / step) * step, out = [];
    for (let k = -6; k <= 11; k++) out.push(t0 + k * step);
    return { times: out, now: 6 };
  }
  _rmBbox(w, h) {
    const ll = this._omCoords() || [51, 10], R = 20037508.34, x = ll[1] * R / 180, y = Math.log(Math.tan((90 + ll[0]) * Math.PI / 360)) / (Math.PI / 180) * R / 180;
    const hw = 170000 / Math.cos(ll[0] * Math.PI / 180), hh = hw * h / w;   // ca. 340 km breit
    return [x - hw, y - hh, x + hw, y + hh].map(v => v.toFixed(0)).join(",");
  }
  _radarMapHtml() {
    const X = S(), R = X.rr, P = this._pop, W = 1296, H = 520, bb = this._rmBbox(W, H), F = P.frames, r = this._radar();
    const wms = t => `https://maps.dwd.de/geoserver/dwd/wms?service=WMS&version=1.3.0&request=GetMap&layers=dwd:Radar_rv_product_1x1km_ger&styles=&format=image/png&transparent=true&crs=EPSG:3857&bbox=${bb}&width=${W}&height=${H}&time=${new Date(t).toISOString().replace(/\.\d+Z$/, ".000Z")}`;
    /* Plus: Blitze (DWD-Blitzdichte, letzte 15 min) als zweite Ebene – nur für vergangene Bilder; fehlende Zeitpunkte liefern ein leeres Bild */
    const lwms = t => `https://maps.dwd.de/geoserver/dwd/wms?service=WMS&version=1.3.0&request=GetMap&layers=${this._c.lightning_layer || LT_LAYER}&styles=&format=image/png&transparent=true&crs=EPSG:3857&bbox=${bb}&width=${W}&height=${H}&exceptions=BLANK${t == null ? `&_=${Math.floor(Date.now() / 6e4)}` : `&time=${new Date(t).toISOString().replace(/\.\d+Z$/, ".000Z")}`}`;
    const base = `https://ows.terrestris.de/osm/service?service=WMS&version=1.1.1&request=GetMap&layers=OSM-WMS&styles=&format=image/png&srs=EPSG:3857&bbox=${bb}&width=${W}&height=${H}`;
    const i = P.fi ?? F.now, leg = [[0.1, "#33ffff"], [0.2, "#1acc9a"], [0.4, "#019934"], [1, "#4db31b"], [2, "#99cc01"], [3, "#cce601"], [5, "#ffff01"], [7.5, "#ffc401"],
      [10, "#ff8901"], [15, "#ff4501"], [30, "#fe0000"], [45, "#e5004c"], [75, "#cc0098"], [100, "#6600cb"], [150, "#0000fe"]];
    return `<div class="pop"><div class="popbox rmap" data-stop="1">
      <div class="rmHead"><h2>${R.mapTitle}</h2>${this._rmTabs("map")}</div>
      <div class="rmMap"><img class="rmBase" src="${base}" alt="">
        ${F.times.map((t, k) => `<img class="rmF" data-f="${k}" src="${wms(t)}" alt="" style="opacity:${k === i ? .85 : 0}">`).join("")}
        ${this._c.lightning === false ? "" : F.times.map((t, k) => k > F.now ? "" : `<img class="rmF rmL" data-f="${k}" src="${lwms(k === F.now ? null : t)}" alt="" style="opacity:${k === i ? .85 : 0}">`).join("")}
        <div class="rmPin"></div><div class="rmPinL">${esc(this._c.location_name || (this._hass.config || {}).location_name || "")}</div>
        <div class="rmTime${i > F.now ? " fc" : ""}">${this._rmLabel(i)}</div></div>
      <div class="rmBar"><div class="rmPlay" data-rplay="1">${P.paused ? "▶" : "❚❚"}</div>
        <div class="rmSeg">${F.times.map((t, k) => `<i data-rframe="${k}" class="${k > F.now ? "fc" : ""}${k === F.now ? " now" : ""}${k === i ? " on" : ""}" title="${hm(new Date(t))}"></i>`).join("")}</div></div>
      <div class="rmFoot"><span class="rmLeg">mm/h ${leg.map(([v, c]) => `<b style="background:${c}"></b><span>${num(v, v < 1 ? 1 : 0)}</span>`).join("")}
        ${this._c.lightning === false ? "" : `<span style="margin-left:14px">${S().lt.layer}</span><b style="background:#ffff96"></b><b style="background:#a0d23c"></b><b style="background:#1e8cdc"></b><b style="background:#c81e82"></b><b style="background:#8c0a0a"></b>`}</span>
        <span>${r && r.sim ? R.mapNote + " · " : ""}${R.mapSrc}</span></div>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  _rmTabs(on) { const R = S().rr; return `<span class="rmTabs"><b data-rview="map" class="${on === "map" ? "on" : ""}">${R.mapTab}</b><b data-rview="chart" class="${on === "chart" ? "on" : ""}">${R.chartTab}</b></span>`; }
  _rmLabel(i) {
    const F = this._pop.frames, R = S().rr, t = new Date(F.times[i]), d = i - F.now;
    return `${hm(t)}${S().oclock} · ${d === 0 ? R.nowL : d > 0 ? R.fc : R.ago.replace("%s", -d * 10)}`;
  }
  /* Animation ohne Neuzeichnen: nur Sichtbarkeit der vorab geladenen Bilder umschalten */
  _rmShow(i) {
    const P = this._pop; if (!P || P.kind !== "radar" || !P.frames) return;
    P.fi = i; const sr = this.shadowRoot;
    sr.querySelectorAll(".rmF").forEach(im => { im.style.opacity = +im.dataset.f === i ? .85 : 0; });
    sr.querySelectorAll(".rmSeg i").forEach(s => s.classList.toggle("on", +s.dataset.rframe === i));
    const tl = sr.querySelector(".rmTime"); if (tl) { tl.textContent = this._rmLabel(i); tl.classList.toggle("fc", i > P.frames.now); }
  }
  _rmTimer() {
    const P = this._pop, run = P && P.kind === "radar" && P.view !== "chart" && !P.paused;
    if (!run) { clearInterval(this._rmT); this._rmT = null; return; }
    if (this._rmT) return;
    this._rmT = setInterval(() => { const Q = this._pop; if (!Q || Q.kind !== "radar" || !Q.frames) { clearInterval(this._rmT); this._rmT = null; return; }
      /* am Ende kurz stehen bleiben */
      const n = Q.frames.times.length, i = Q.fi ?? Q.frames.now;
      if (i === n - 1 && !Q.hold) { Q.hold = 2; return; } if (Q.hold) { Q.hold--; if (Q.hold) return; }
      this._rmShow((i + 1) % n); }, 800);
  }
  _radarPopHtml() {
    if (this._pop.view !== "chart") return this._radarMapHtml();
    const X = S(), R = X.rr, W = 1360, Hh = 660, r = this._radar();
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${R.noData}</text>`;
    if (r) {
      const H = r.steps, n = H.length, L0 = 110, R0 = W - 50, T0 = 200, B0 = 580, cw = (R0 - L0) / n, xl = i => L0 + i * cw;
      const top = Math.max(2, Math.ceil(r.max * 1.15)), ys = v => B0 - Math.min(v, top) / top * (B0 - T0);
      const col = v => v >= 10 ? "#5b2aa8" : v >= 2.5 ? "#1f5fbf" : "#4aa8ff";
      let s = "";
      [[0, 2.5, "#4aa8ff"], [2.5, 10, "#1f5fbf"], [10, 999, "#5b2aa8"]].forEach(([lo, hi, c]) => { if (lo >= top) return;
        s += `<rect x="${L0}" y="${ys(Math.min(hi, top))}" width="${R0 - L0}" height="${ys(lo) - ys(Math.min(hi, top))}" fill="${c}" opacity=".07"/>`; });
      const st = top <= 4 ? .5 : top <= 10 ? 1 : top <= 25 ? 5 : 10;
      for (let v = 0; v <= top + 1e-9; v += st) s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${ys(v) + 5}" text-anchor="end" class="pl">${num(v, st < 1 ? 1 : 0)}</text>`;
      s += `<text x="${L0 - 12}" y="${T0 - 18}" text-anchor="end" class="pl">mm/h</text>`;
      H.forEach((h, i) => { if (i % 6 === 0) s += `<line x1="${xl(i)}" y1="${B0}" x2="${xl(i)}" y2="${B0 + 6}" stroke="#a0806a"/><text x="${xl(i)}" y="${B0 + 28}" text-anchor="middle" class="pl">${hm(new Date(h.t))}</text>`;
        if (h.v > 0) s += `<rect x="${xl(i) + cw * .1}" y="${ys(h.v)}" width="${cw * .8}" height="${Math.max(2, B0 - ys(h.v))}" rx="3" fill="${col(h.v)}"/>`;
        if (h.v >= RR_TH) s += `<text x="${xl(i) + cw / 2}" y="${ys(h.v) - 7}" text-anchor="middle" font-size="12" font-weight="700" fill="#3b2a1e">${num(h.v, 1)}</text>`; });
      const xn = L0 + (Date.now() - H[0].t) / 3e5 * cw;
      if (xn >= L0 && xn <= R0) s += `<line x1="${xn}" y1="${T0 - 8}" x2="${xn}" y2="${B0}" stroke="#c8551f" stroke-width="2.5" stroke-dasharray="6 5"/><text x="${xn + 6}" y="${T0 - 12}" font-size="14" font-weight="800" fill="#c8551f">${R.now}</text>`;
      const y = this._rrSay(r), k = r.kind || "rain";
      s += [[`${r.start ? R.icon[k] + " " : ""}${y.head}`, y.tail], [`${R.sum}: ${num(r.sum, 1)} mm`, ""],
        [`${R.max} ${num(r.max, 1)} mm/h`, r.max > 0 ? `${R.at} ${hm(new Date(H[r.iMax].t))}${X.oclock}` : ""]].map(([a, b], c) => `<g transform="translate(${40 + [0, 640, 900][c]} 122)">
        <text x="0" y="0" font-size="20" font-weight="800" fill="#3b2a1e">${esc(a)}</text><text x="0" y="24" class="pl">${esc(b)}</text></g>`).join("");
      s += `<g transform="translate(${R0 - 520} 174)" font-size="14" fill="#3b2a1e">${R.bands.map((b, i) => `<rect x="${i * 150}" y="-12" width="14" height="12" fill="${["#4aa8ff", "#1f5fbf", "#5b2aa8"][i]}"/><text x="${i * 150 + 20}" y="-2">${esc(b)}</text>`).join("")}</g>`;
      s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${R.src} · ${R.upd} ${hm(r.upd)}${X.oclock}</text>`;
      body = s;
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${r && r.sim ? `🧪 ${R.sim} · ` : ""}${R.title}</text><text x="40" y="80" class="gt">${R.sub}</text>${body}</svg>
      <div class="rmTabsAbs">${this._rmTabs("chart")}</div><div class="popx" data-close="1">✕</div></div></div>`;
  }
  /* Plus: PV-Prognose-Fenster – heute und morgen je Stunde; heute zusätzlich die tatsächliche Erzeugung (Stundenmittel aus der Statistik) */
  async _openPv() {
    const tok = {}; this._pop = { kind: "pv", tok }; this._render();
    const id = this._c.pv_power; if (!id || !this._hass) return;
    try {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const r = await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: d0.toISOString(), end_time: new Date().toISOString(),
        statistic_ids: [id], period: "hour", types: ["mean"] });
      if (!this._pop || this._pop.tok !== tok) return;
      const u = ((this._hass.states[id] || {}).attributes || {}).unit_of_measurement, k = u === "W" ? 1000 : u === "MW" ? .001 : 1, act = {};
      ((r && r[id]) || []).forEach(x => { const t = typeof x.start === "number" ? x.start : Date.parse(x.start); if (x.mean != null) act[new Date(t).getHours()] = Math.max(0, x.mean / k); });
      this._pop.act = act;
    } catch (e) {}
    if (this._pop && this._pop.tok === tok && this.isConnected) this._render();
  }
  _pvPopHtml() {
    const X = S(), V = X.pvf, W = 1360, Hh = 640, P = this._pop, days = [this._pvDay(0), this._pvDay(1)], act = P.act || {}, nowH = new Date().getHours();
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${V.none}</text>`;
    if (days[0] || days[1]) {
      /* Stunden 6–19 Uhr; gemeinsame Skala für beide Tage */
      const H0 = 6, H1 = 19, nh = H1 - H0 + 1, all = [...days.flatMap(d => d ? d.hrs.slice(H0, H1 + 1) : []), ...Object.values(act)];
      const top = Math.max(1, Math.ceil(Math.max(...all) * 1.15 * 2) / 2), T0 = 210, B0 = 560, ys = v => B0 - Math.min(v, top) / top * (B0 - T0);
      let s = "";
      days.forEach((d, di) => { const L0 = 110 + di * 630, cw = 560 / nh, act0 = this._pvToday();
        s += `<g transform="translate(${L0} 0)">`;
        const st = top <= 1 ? .25 : top <= 2 ? .5 : 1;
        for (let v = 0; v <= top + 1e-9; v += st) s += `<line x1="0" y1="${ys(v)}" x2="560" y2="${ys(v)}" stroke="#efdcc2"/>${di ? "" : `<text x="-12" y="${ys(v) + 5}" text-anchor="end" class="pl">${num(v, st < 1 ? 2 : 0)}</text>`}`;
        if (!di) s += `<text x="-12" y="${T0 - 18}" text-anchor="end" class="pl">kWh</text>`;
        const title = di ? V.tomorrow : V.today, dl = (d ? d.d0 : new Date(Date.now() + di * 864e5)).toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "numeric" });
        s += `<text x="0" y="118" font-size="24" font-weight="800" fill="#3b2a1e">${title} <tspan font-size="17" font-weight="600" fill="#7a5c48">${esc(dl)}</tspan></text>`;
        s += `<text x="0" y="150" font-size="20" font-weight="700" fill="#c8551f">${d ? `${V.fc} ${num(d.sum, 1)} kWh · ${V.peak} ${d.peak}${X.oclock}` : "–"}</text>`;
        if (!di && d) s += `<text x="0" y="176" class="pl">${act0 != null ? `${V.act} ${num(act0, 1)} kWh · ` : ""}${V.rest} ${num(d.rest, 1)} kWh</text>`;
        for (let k = 0; k < nh; k++) { const hh = H0 + k, x = k * cw, f = d ? d.hrs[hh] : 0, a = !di ? act[hh] : null;
          if (f > 0) s += `<rect x="${x + cw * .12}" y="${ys(f)}" width="${cw * .76}" height="${B0 - ys(f)}" rx="3" fill="#ffd27a" opacity=".55" stroke="#f2a93b" stroke-width="1.5"/>`;
          if (a != null && a > 0.005 && hh <= nowH) s += `<rect x="${x + cw * .28}" y="${ys(a)}" width="${cw * .44}" height="${B0 - ys(a)}" rx="2" fill="#e8892b"/>`;
          if (k % 2 === 0) s += `<text x="${x + cw / 2}" y="${B0 + 24}" text-anchor="middle" class="pl">${hh}${L === "de" ? "" : "h"}</text>`; }
        if (!di) { const xn = (nowH - H0 + new Date().getMinutes() / 60) * cw; if (xn > 0 && xn < 560) s += `<line x1="${xn}" y1="${T0 - 6}" x2="${xn}" y2="${B0}" stroke="#c8551f" stroke-width="2" stroke-dasharray="6 5"/>`; }
        s += `</g>`; });
      s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${V.src}</text>`;
      body = s;
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">☀ ${V.title}</text><text x="40" y="80" class="gt">${V.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  /* Plus: Pollenflug-Fenster – 8 Pollenarten × heute / morgen / übermorgen (DWD-Gefahrenindex 0–3) */
  /* Plus: Pollen-Daten – echter Sensor oder Simulation (starker Frühjahrsflug, Region vom Sensor) */
  _pollen() {
    const st = this._c.pollen_sensor && this._hass.states[this._c.pollen_sensor];
    if (!this._simOn("pollen")) return st ? { state: st.state, a: st.attributes || {} } : null;
    const d = new Date(), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} 11:00`;
    return { sim: true, state: "3", a: { types: ["Hasel", "Erle", "Esche", "Birke", "Gräser", "Roggen", "Beifuß", "Ambrosia"],
      today: [3, 2.5, 1.5, 1, 0, 0, 0, 0], tomorrow: [2.5, 2, 1.5, 1.5, 0.5, 0, 0, 0], dayafter: [2, 1.5, 1, 2, 0.5, 0, 0, 0],
      region: (st && st.attributes && st.attributes.region) || "–", dwd_update: iso } };
  }
  /* Plus: Pollenflug „hoch“ (Stufe 3) heute oder morgen → Laufschrift; Tage ab dem DWD-Ausgabedatum, nur heute und später */
  _pollenAlert() {
    const po = this._pollen(); if (!po) return null;
    const a = po.a || {}, T = a.types || [], D = [a.today || [], a.tomorrow || [], a.dayafter || []];
    const m = String(a.dwd_update || "").match(/(\d{4})-(\d\d)-(\d\d)/), base = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(); base.setHours(0, 0, 0, 0);
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const days = [0, 1, 2].map(k => ({ off: Math.round((+base + k * 864e5 - t0) / 864e5), hi: T.filter((n, i) => (D[k][i] ?? -1) >= 3), mid: T.filter((n, i) => (D[k][i] ?? -1) === 2.5) }))
      .filter(x => x.off === 0 || x.off === 1);
    const hot = days.filter(x => x.hi.length);
    return hot.length ? { days, hot, sim: !!po.sim } : null;
  }
  _pollenBanner() {
    const al = this._pollenAlert(); if (!al) return "";
    const Pl = S().pl, rel = o => o === 0 ? Pl.days[0] : Pl.days[1];
    const parts = [...al.days.filter(x => x.hi.length || x.mid.length).map(x => `${rel(x.off)}: ${x.hi.length ? `${Pl.lv[3]} ${x.hi.join(", ")}` : ""}${x.hi.length && x.mid.length ? " · " : ""}${x.mid.length ? `${Pl.lv[2.5]} ${x.mid.join(", ")}` : ""}`),
      Pl.srcS].join("     ◆     ");
    return `<div class="wban top" data-pollen="1" style="cursor:pointer;background:linear-gradient(90deg,#6b4a00,#b07800 60%,#c98a00);color:#fff"><b style="background:#fff3b0;color:#4a3300">🌼 ${al.sim ? "🧪 SIMULATION · " : ""}${Pl.ban}</b><span>${esc(parts)}     ◆     ${esc(S().rr.tap)}</span></div>`;
  }
  /* Plus: Moderationskarte bei Pollenflug „hoch“ – je Tag eine Zeile „hoch“ und eine „mittel bis hoch“ */
  _pollenCard() {
    const al = this._pollenAlert(); if (!al) return null;
    const Pl = S().pl, lines = [];
    al.days.forEach(x => { const d = x.off === 0 ? Pl.days[0] : Pl.days[1];
      if (x.hi.length) lines.push(`${d} ${Pl.lv[3]}: ${x.hi.join(", ")}`);
      if (x.mid.length) lines.push(`${d} ${Pl.lv[2.5]}: ${x.mid.join(", ")}`); });
    return { bg: "#b07800", ink: "#fff", title: `🌼 ${al.sim ? "🧪 " : ""}${Pl.ban}`, lines: lines.slice(0, 3).concat(Pl.srcS).slice(0, 4) };
  }
  _pollenHtml() {
    const X = S(), Pl = X.pl, po = this._pollen(), a = (po && po.a) || {};
    const T = a.types || [], D = [a.today || [], a.tomorrow || [], a.dayafter || []];
    const col = v => v < 0 ? ["#f3ece2", "#a0806a"] : v >= 3 ? ["#e53935", "#fff"] : v >= 2.5 ? ["#ff7043", "#fff"] : v >= 2 ? ["#ffa726", "#3b2a1e"] : v >= 1.5 ? ["#ffd54f", "#3b2a1e"]
      : v >= 1 ? ["#fff176", "#3b2a1e"] : v >= 0.5 ? ["#dcedc8", "#33691e"] : ["#eef6ea", "#5a7d4c"];
    /* Tage ab dem Ausgabedatum des DWD (vor 11 Uhr gilt noch die Ausgabe von gestern) */
    const m = String(a.dwd_update || "").match(/(\d{4})-(\d\d)-(\d\d)/), base = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
    const dl = k => { const d = new Date(base); d.setDate(d.getDate() + k); return d.toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" }); };
    const has = k => D[k].some(v => v >= 0), any = D.some(r => r.some(v => v > 0));
    const ks = [0, 1, 2].filter(has);
    const rows = T.map((n, i) => `<tr><td>${esc(n)}</td>${ks.map(k => { const v = D[k][i] ?? -1, [bg, fg] = col(v);
      return `<td><span class="plv" style="background:${bg};color:${fg}">${Pl.lv[v] ?? "–"}</span></td>`; }).join("")}</tr>`).join("");
    return `<div class="pop"><div class="popbox idxbox plbox" data-stop="1"><h2>🌼 ${po && po.sim ? "🧪 SIMULATION · " : ""}${Pl.title}</h2>
      <p>${esc(Pl.sub)} · ${Pl.region}: ${esc(a.region || "–")}</p>
      ${any ? "" : `<p class="plnone">${Pl.none}</p>`}
      <table><tr class="plh"><td>${Pl.type}</td>${ks.map(k => `<td>${Pl.days[k]}<small>${dl(k)}</small></td>`).join("")}</tr>${rows}</table>
      <p class="tip">${Pl.src}${a.dwd_update ? ` · ${Pl.upd} ${esc(a.dwd_update)}` : ""}</p>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  _faultHtml() {
    const F = S().flt, L = this._faults();
    const rows = L.length ? L.map(f => `<tr><td>${esc(f.name)}</td><td>${esc(f.why)}${f.since ? ` ${F.since} ${dhm(f.since)}${S().oclock}` : ""}<br><small>${esc(f.id)}</small></td></tr>`).join("")
      : `<tr><td colspan="2">${F.none}</td></tr>`;
    return `<div class="pop"><div class="popbox idxbox fltbox" data-stop="1"><h2>⚠ ${F.title}</h2><p>${F.intro}</p><table>${rows}</table><p class="tip">${F.tip}</p>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  _omCoords() {
    const h = this._hass || {}, cfg = h.config || {};
    const lat = this._c.latitude != null && this._c.latitude !== "" ? +this._c.latitude : cfg.latitude, lon = this._c.longitude != null && this._c.longitude !== "" ? +this._c.longitude : cfg.longitude;
    return lat == null || lon == null || isNaN(lat) || isNaN(lon) ? null : [Math.round(lat * 100) / 100, Math.round(lon * 100) / 100];
  }
  async _omFetch() {
    clearTimeout(this._omT);
    if (this._c.open_meteo === false || !this.isConnected) return;
    const ll = this._omCoords(); if (!ll) return;
    const need = { uv: !this._c.uv_sensor, d2: !this._c.icon_d2, pw: !this._c.pressure_sensor };
    if (!need.uv && !need.d2 && !need.pw) return;
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${ll[0]}&longitude=${ll[1]}&timeformat=unixtime&timezone=UTC`;
    const get = u => fetch(base + u).then(r => r.ok ? r.json() : null).catch(() => null);
    const [uv, d2, pw] = await Promise.all([
      need.uv ? get("&current=uv_index&hourly=uv_index,uv_index_clear_sky&forecast_hours=48") : null,
      need.d2 ? get("&models=icon_d2&hourly=temperature_2m,dew_point_2m,soil_temperature_0cm,relative_humidity_2m,cloud_cover_low,cloud_cover,wind_speed_10m,precipitation,showers,weather_code,cape,lightning_potential&forecast_hours=48") : null,
      need.pw ? get("&hourly=pressure_msl,wind_speed_10m,wind_gusts_10m,wind_direction_10m&past_days=7&forecast_days=7&temporal_resolution=hourly_3") : null]);
    const now = new Date(), om = this._om || {}, err = this._bErr || (this._bErr = {});
    /* Plus: fehlgeschlagene Browser-Abrufe für die STÖRUNG-Karte merken (seit dem ersten Fehlschlag) */
    [["uv", uv], ["d2", d2], ["pw", pw]].forEach(([k, r]) => { if (!need[k] || (r && r.hourly)) delete err[k]; else err[k] = err[k] || now; });
    if (uv && uv.hourly) om.uv = { a: uv.hourly, upd: now, cur: uv.current ? uv.current.uv_index : null };
    // ICON-D2 deckt nur Mitteleuropa ab – ohne Werte keine Lokal-Kachel
    if (d2 && d2.hourly && Array.isArray(d2.hourly.weather_code) && d2.hourly.weather_code.some(v => v != null)) om.d2 = { a: d2.hourly, upd: now };
    if (pw && pw.hourly) om.pw = { a: pw.hourly, upd: now };
    this._om = om; this._omStamp = +now; this._sig = null; this._render();
    if (this.isConnected) this._omT = setTimeout(() => this._omFetch(), OM_REFRESH);
  }
  async _loadPressure() {
    try {
      const id = this._wid, r = await this._hass.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - 3 * 36e5).toISOString(),
        end_time: new Date().toISOString(), entity_ids: [id], minimal_response: false, no_attributes: false, significant_changes_only: false });
      const rows = (r && r[id]) || []; const first = rows.find(x => x.a && x.a.pressure != null);
      this._p3 = first ? first.a.pressure : null; this._render();
    } catch (e) {}
    this._pt = setTimeout(() => this._loadPressure(), 15 * 60000);
  }
  /* Plus: Hochkant, wenn layout: portrait – oder automatisch, wenn die Karte schmaler als PT_MAX ist */
  _wantP() { const l = this._c.layout || "auto"; return l === "portrait" || (l === "auto" && this.clientWidth > 0 && this.clientWidth < PT_MAX); }
  _scale() {
    const st = this.shadowRoot && this.shadowRoot.querySelector(".stage"), wr = this.shadowRoot && this.shadowRoot.querySelector(".wrap");
    if (!st) return;
    if (this._wantP() !== !!this._P) { this._sig = null; this._rmForce = true; this._render(); return; }
    const W = this._P ? PW : SW, H = this._P ? this._PH : SH, s = (this.clientWidth || W) / W;
    st.style.transform = `scale(${s})`; wr.style.height = H * s + "px";
  }
  _v(id) { if (!id) return null; const s = this._hass.states[id]; if (!s || ["unknown", "unavailable", ""].includes(s.state)) return null; const v = parseFloat(s.state); return isNaN(v) ? null : v; }
  _vC(id) { const v = this._v(id); return v == null ? null : toC(v, (this._hass.states[id].attributes || {}).unit_of_measurement || "°C"); }
  _pvW() {
    const id = this._c.pv_power, v = this._v(id); if (v == null) return null;
    const u = ((this._hass.states[id].attributes || {}).unit_of_measurement || "W").toLowerCase();
    return u === "kw" ? v * 1000 : u === "mw" ? v * 1e6 : v;
  }
  _name(id, fb) { const s = id && this._hass.states[id]; return (s && s.attributes.friendly_name) || fb; }
  _setLang() { L = resolveLang(this._c, this._hass); LOC = resolveLocale(L, this._hass); }
  _tick() {
    /* mehrere NINA-Warnungen: alle 15 s die nächste zeigen */
    if (this._ninaCnt > 1) { const k = Math.floor(Date.now() / 15000); if (k !== this._ninaK) { this._ninaK = k; this._render(); } }
    const el = this.shadowRoot && this.shadowRoot.getElementById("clock"); if (!el) return;
    this._setLang(); el.textContent = new Date().toLocaleTimeString(LOC);
  }

  _data() {
    const h = this._hass, w = h.states[this._wid] || { attributes: {} }, a = w.attributes, sun = h.states[this._c.sun] || { attributes: {} };
    const cfgU = (h.config && h.config.unit_system) || {};
    UN = { t: a.temperature_unit || cfgU.temperature || "°C", w: a.wind_speed_unit || cfgU.wind_speed || "km/h",
      p: a.pressure_unit || cfgU.pressure || "hPa", r: a.precipitation_unit || cfgU.accumulated_precipitation || "mm" };
    const T = v => toC(v, UN.t), Wk = v => toKmh(v, UN.w), P = v => toHpa(v, UN.p), R = v => toMm(v, UN.r);
    const t = T(a.temperature), ws = Wk(a.wind_speed) || 0, hum = a.humidity;
    let feel = t;
    if (t != null && t <= 10 && ws > 4.8) feel = 13.12 + 0.6215 * t - 11.37 * Math.pow(ws, .16) + 0.3965 * t * Math.pow(ws, .16);
    else if (t != null && t >= 27 && hum != null) { const TF = t * 9 / 5 + 32, Rh = hum; feel = ((-42.379 + 2.04901523 * TF + 10.14333127 * Rh - .22475541 * TF * Rh - .00683783 * TF * TF - .05481717 * Rh * Rh + .00122874 * TF * TF * Rh + .00085282 * TF * Rh * Rh - .00000199 * TF * TF * Rh * Rh) - 32) * 5 / 9; }
    const lat = h.config.latitude, lon = h.config.longitude, now = new Date();
    const st = sunTimes(now, lat, lon), sy = sunTimes(new Date(now - 864e5), lat, lon);
    const dl = (st.set - st.rise) / 6e4, dly = (sy.set - sy.rise) / 6e4;
    const day = (sun.attributes.elevation != null ? sun.attributes.elevation > -3 : now > st.rise && now < st.set);
    const norm = x => Object.assign({}, x, { temperature: T(x.temperature), templow: x.templow != null ? T(x.templow) : null, precipitation: R(x.precipitation || 0) });
    const hourly = (this._hourly || []).filter(x => Date.parse(x.datetime) >= now - 36e5).slice(0, 24).map(norm);
    const daily = (this._daily || []).slice(0, 6).map(norm);
    const today = daily[0] || {};
    const rain24 = hourly.reduce((s, x) => s + (x.precipitation || 0), 0);
    const nextRain = hourly.find(x => (x.precipitation || 0) >= 0.2);
    return { w, a, c: w.state, t, feel, ws, wb: a.wind_bearing, hum, dew: T(a.dew_point), p: P(a.pressure), uv: a.uv_index, cc: a.cloud_coverage,
      sun, st, dl, dlDiff: dl - dly, day, hourly, daily, today, rain24, nextRain, moon: moon(now), mt: moonTimes(now, lat, lon),
      out: this._vC(this._c.outdoor_temperature), extra: this._vC(this._c.extra_temperature),
      extraName: this._c.extra_temperature_name || this._name(this._c.extra_temperature, S().indoor), pv: this._pvW(), p3: P(this._p3),
      loc: this._c.location_name || h.config.location_name || S().area, dwd: !!this._c.warning_level,
      warns: this._warns(this._c.warning_level), pre: this._warns(this._c.prewarning_level), au: this._aurora(), met: this._meteors(), rr: this._radar(), lt: this._ltNear(), flt: this._faults() };
  }
  _warns(id) {
    const st = id && this._hass.states[id]; if (!st) return [];
    const a = st.attributes, n = parseInt(a.warning_count) || 0, out = [];
    for (let i = 1; i <= n; i++) { const w = a["warning_" + i]; if (!w) continue;
      out.push({ level: +w.level || 0, event: w.event, headline: w.headline, desc: w.description, color: w.color || WCOL[+w.level || 0],
        start: w.start_time ? new Date(w.start_time) : null, end: w.end_time ? new Date(w.end_time) : null }); }
    return out.sort((x, y) => y.level - x.level);
  }

  /* ---------- lokal: Zusatzkacheln + 72-h-Verlauf ---------- */
  _tileVal(id) {
    const s = id && this._hass && this._hass.states[id], u = (s && s.attributes.unit_of_measurement) || "";
    if (!s || ["unknown", "unavailable", ""].includes(s.state)) return { v: null, u, txt: "–" };
    const v = parseFloat(s.state);
    return isNaN(v) ? { v: null, u, txt: esc(s.state) } : { v, u, txt: num(v, decFor(u)) };
  }
  /* Plus: Platz einer Kachel – quer alle in einer Reihe, hochkant 2 pro Reihe */
  _gpos(i) { return this._P ? [20 + (i % 2) * 260, Math.floor(i / 2) * 106] : [20 + i * 260, 0]; }
  /* Plus: Sensor eines Geräts mit bestimmter device_class (Temperatur / Luftfeuchte) – sichtbare Haupt-Entität bevorzugt */
  _devSensor(dev, dc) {
    const h = this._hass; if (!h || !dev || !h.entities) return null;
    const c = Object.values(h.entities).filter(e => e.device_id === dev && e.entity_id.startsWith("sensor.") && !e.hidden && h.states[e.entity_id]
      && (h.states[e.entity_id].attributes || {}).device_class === dc);
    c.sort((a, b) => (a.entity_category ? 1 : 0) - (b.entity_category ? 1 : 0));
    return c.length ? c[0].entity_id : null;
  }
  /* Plus: Kachelliste = Thermometer (aus dem Karteneditor) + eigene Kacheln; nur Kacheln, deren Entität es gibt (z. B. PV ohne PV-Anlage entfällt).
     _k = Schlüssel für den Verlauf beim Antippen */
  _tileList() {
    const h = this._hass, X = S();
    const th = (this._c.thermometers || []).slice(0, 3).map((t, i) => { if (!t || !t.device) return null;
      const dv = h && h.devices && h.devices[t.device], te = this._devSensor(t.device, "temperature"), hu = this._devSensor(t.device, "humidity");
      return te ? { name: t.name || (dv && (dv.name_by_user || dv.name)) || "", entity: te, entity2: hu || undefined, label2: hu ? (L === "de" ? "Luftfeuchte" : "Humidity") : undefined, _k: "th" + i } : null; }).filter(Boolean);
    const own = (this._c.tiles || []).map((t, oi) => Object.assign({}, t, { _k: "c" + oi }));
    return (this._tl = [...th, ...own].filter(t => t.entity && h && h.states[t.entity]));
  }
  _tiles() {
    const P = this._P, loc = !P && !!this._src("d2"), T = this._tileList().slice(0, loc ? 4 : 6), gW = 260, X = S(); let s = "";
    /* ICON-D2-Kachel füllt alle freien Plätze rechts (min. 2); ab 3 Plätzen mit Regen-Spalte (hochkant: eigene Kachel unter dem 5-Tage-Trend) */
    if (loc) s += this._localTile(20 + T.length * gW, (6 - T.length) * gW - 14);
    T.forEach((t, i) => { const [gx, gy] = this._gpos(i);
      const a = this._tileVal(t.entity), b = t.entity2 ? this._tileVal(t.entity2) : null;
      const name = t.name || this._name(t.entity, t.entity || "");
      /* Plus: PV-Kachel (gleiche Entität wie pv_power) zeigt die Prognose; antippen = Prognose-Grafik statt Verlauf */
      const pvT = t.entity && t.entity === this._c.pv_power && (this._pvDay(0) || this._pvDay(1)), p0 = pvT && this._pvDay(0), p1 = pvT && this._pvDay(1);
      const sub = pvT ? `☀ ${X.pvf.today.toLowerCase()} ${p0 ? num(p0.sum, 1) : "–"} · ${X.pvf.tom} ${p1 ? num(p1.sum, 1) : "–"} kWh`
        : b ? `${esc(t.label2 || this._name(t.entity2, ""))} ${b.txt} ${esc(b.u)}` : X.tapHist;
      s += `<g transform="translate(${gx} ${gy})" data-tile="${pvT ? "pvf" : t._k}" class="tile"><rect x="0" y="0" width="${gW - 14}" height="96" rx="14" class="gbox"/>
        <text x="14" y="22" class="gt">${esc(String(name).toUpperCase())}</text>
        <text x="14" y="60" class="gv">${a.txt}<tspan class="gu"> ${esc(a.u)}</tspan></text><text x="14" y="86" class="gs">${sub}</text>
        <path transform="translate(206 42)" d="M-20 10 L-9 -1 L0 6 L10 -10 L20 -4" fill="none" stroke="#c8551f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/></g>`;
    });
    return s;
  }
  _click(e) {
    /* Plus: Tipp-Höhe auf der Bühne merken – hochkant erscheint das Popup dort */
    const stg = this.shadowRoot.querySelector(".stage");
    if (stg && this._P) { const r = stg.getBoundingClientRect(); if (r.height) this._tapY = (e.clientY - r.top) * (this._PH / r.height); }
    for (const el of e.composedPath()) {
      if (!el || !el.getAttribute) continue;
      /* Plus: Regenradar-Karte – Ansicht wechseln, Abspielen/Pause, Zeitpunkt wählen */
      if (el.getAttribute("data-rview") != null && this._pop) { this._pop.view = el.getAttribute("data-rview"); this._rmForce = true; this._render(); return; }
      if (el.getAttribute("data-rplay") != null && this._pop) { this._pop.paused = !this._pop.paused; el.textContent = this._pop.paused ? "▶" : "❚❚"; this._rmTimer(); return; }
      if (el.getAttribute("data-rframe") != null && this._pop) { this._pop.paused = true; const b = this.shadowRoot.querySelector(".rmPlay"); if (b) b.textContent = "▶";
        this._rmTimer(); this._rmShow(+el.getAttribute("data-rframe")); return; }
      /* Plus: Ereignis-Schild oben – Laufschrift ein/aus (nach 30 s wieder aus) */
      if (el.getAttribute("data-ev") != null) { const k = el.getAttribute("data-ev");
        /* zweites Antippen schließt wieder (auch wenn die Maus noch darauf steht – wichtig für Touch) */
        if (this._evSel === k) { this._evSel = null; this._evHov = null; clearTimeout(this._evT); }
        else { if (this._evHov !== k) this._evT0 = Object.assign(this._evT0 || {}, { [k]: Date.now() }); this._evSel = k; this._evHov = k; this._evOff = null; this._evArm(); }
        this._render(); return; }
      if (el.getAttribute("data-pollen") != null) { this._pop = { kind: "pollen" }; this._render(); return; }
      if (el.getAttribute("data-aq") != null) { this._pop = { kind: "aq" }; this._render(); return; }
      if (el.getAttribute("data-tile") === "pvf") { this._openPv(); return; }
      if (el.getAttribute("data-tile") === "radar") { this._pop = { kind: "radar", view: "map", frames: this._rmFrames() }; this._rmForce = true; this._render(); return; }
      if (el.getAttribute("data-trip-go") != null) { this._tripSearch(); return; }
      if (el.getAttribute("data-trip-pick") != null) { const p = (this._tripRes || [])[+el.getAttribute("data-trip-pick")];
        if (p) { const inp = this.shadowRoot.getElementById("tripIn"); if (inp) inp.value = p.name; this._tripShow(this._placeOf(p)); } return; }
      if (el.getAttribute("data-idx") != null) { this._pop = { kind: "idx" }; this._render(); return; }
      if (el.getAttribute("data-ausim") != null) { const k = el.getAttribute("data-ausim"); this._simToggle(["nina", "radar", "meteor", "aq", "pollen"].includes(k) ? k : "aurora"); return; }
      if (el.getAttribute("data-help") != null) { this._pop = { kind: "help" }; this._render(); return; }
      if (el.getAttribute("data-coffee") != null) { this._pop = { kind: "trip" }; this._render(); return; }
      if (el.getAttribute("data-light") != null) { this._setLight(el.getAttribute("data-light")); return; }
      if (el.getAttribute("data-fault") != null) { this._pop = { kind: "fault" }; this._render(); return; }
      if (el.getAttribute("data-card") != null) { this._nextCard(); return; }
      if (el.getAttribute("data-close") != null) { this._closePop(); return; }
      if (el.getAttribute("data-tile") != null) { const v = el.getAttribute("data-tile");
        if (v === "evap") { this._pop = { kind: v }; this._render(); this._evapFetch(); return; }
        if (v === "sunv") { this._pop = { kind: v }; this._render(); this._sunvFetch(); return; }
        if (v === "d5") { this._pop = { kind: v }; this._render(); this._d5Fetch(); return; }
        if (v === "local" || v === "uv" || v === "press" || v === "wind" || v === "aurora" || v === "nina" || v === "radar") { this._pop = { kind: v }; this._render(); } else this._openPop(v); return; }
      if (el.getAttribute("data-stop") != null) return;
      if (el.classList && el.classList.contains("pop")) { this._closePop(); return; }
    }
  }
  /* Plus: eingeblendete Laufschrift eines Ereignis-Schilds nach 30 s wieder ausblenden (Maus darauf oder angetippt) */
  _evArm() {
    clearTimeout(this._evT);
    this._evT = setTimeout(() => { this._evOff = this._evHov || this._evSel; this._evHov = null; this._evSel = null; this._render(); }, 30000);
  }
  _closePop() { this._pop = null; this._rmTimer(); this._render(); }
  async _openPop(k) {
    const t = (this._tl || this._tileList()).find(x => String(x._k) === String(k)); if (!t || !this._hass) return;
    const tok = {}, t1 = Date.now(), t0 = t1 - 72 * 36e5, ids = [t.entity, t.entity2].filter(Boolean);
    this._pop = { t, tok, t0, t1 }; this._render();
    try {
      const r = await this._hass.callWS({ type: "history/history_during_period", start_time: new Date(t0).toISOString(), end_time: new Date(t1).toISOString(),
        entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      if (!this._pop || this._pop.tok !== tok) return;
      this._pop.data = ids.map(id => this._series((r && r[id]) || [], t0, t1));
    } catch (err) { if (this._pop && this._pop.tok === tok) this._pop.err = true; }
    if (this._pop && this._pop.tok === tok && this.isConnected) this._render();
  }
  /* Verlauf in 288 Abschnitte (15 min) mitteln, Lücken mit letztem Wert füllen */
  _series(rows, t0, t1) {
    const N = 288, step = (t1 - t0) / N;
    const pts = rows.map(x => [(x.lu != null ? x.lu : x.lc != null ? x.lc : 0) * 1000, parseFloat(x.s)]).filter(p => !isNaN(p[1])).sort((a, b) => a[0] - b[0]);
    const out = []; let j = 0, last = null;
    for (let k = 0; k < N; k++) {
      const end = t0 + (k + 1) * step; let sum = 0, n = 0;
      while (j < pts.length && pts[j][0] < end) { sum += pts[j][1]; n++; last = pts[j][1]; j++; }
      out.push(n ? sum / n : last);
    }
    return out;
  }
  /* ---------- lokal: Moderationskarten (Antippen = große Karte auf der Videowand, weiterblättern) ---------- */
  _deck(D) {
    const X = S(), C = X.cd, tk = X.tk, cards = [], plain = { bg: "#fffbe8", ink: "#3b2a1e" };
    D.warns.slice(0, 2).forEach(w => cards.push({ bg: WCOL[w.level], ink: w.level === 1 ? "#1c2233" : "#fff",
      title: `⚠ ${String(w.event || X.wl[w.level]).toUpperCase()}`, lines: [...this._wrap(w.headline || "", 34), `${tk.until} ${w.end ? dhm(w.end) : "?"}${X.oclock}`] }));
    /* Plus: Gewitter in der Nähe */
    if (D.lt) { const T = X.lt, y = this._ltSay(D.lt);
      cards.push({ bg: "#2b2350", ink: "#fff", title: `${D.lt.sim ? "🧪 " : ""}${T.card}`, lines: [y.pos, [y.tr, y.lv ? `${T.strength} ${y.lv}` : ""].filter(Boolean).join(" · "), `${T.upd} ${hm(D.lt.upd)}${X.oclock} · ${T.src}`].filter(Boolean) }); }
    /* Plus: Luft-Information / Luft-Warnung */
    const aqc = this._aqCard(); if (aqc) cards.push(aqc);
    /* Plus: Pollenflug hoch */
    const plc = this._pollenCard(); if (plc) cards.push(plc);
    /* Plus: PV-Prognose (heute / morgen) */
    const pv0 = this._pvDay(0), pv1 = this._pvDay(1);
    if (pv0 || pv1) { const V = X.pvf, act = this._pvToday();
      cards.push({ bg: "#fff4d6", ink: "#3b2a1e", title: V.card, lines: [
        pv0 ? `${V.today}: ${num(pv0.sum, 1)} kWh${act != null ? ` (${V.act} ${num(act, 1)})` : ""}` : "",
        pv1 ? `${V.tomorrow}: ${num(pv1.sum, 1)} kWh · ${V.peak} ${pv1.peak}${X.oclock}` : ""].filter(Boolean) }); }
    // Polarlicht: Karte nur ab Kp 5,5 in einer der nächsten drei Nächte (wie die Polarlicht-Zeile in der Mond-Kachel)
    const au = D.au && D.au.nights.filter(n => n.kmax >= 5.5).sort((a, b) => b.lvl - a.lvl || a.from - b.from)[0];
    if (au) { const U = X.au, g = auG(au.kmax), when = au.bFrom ? `${U.strongest} ${this._auSpan(au)}` : "";
      cards.push({ bg: "#123d33", ink: "#eafff4", title: `🌌 ${D.au.demo ? "SIMULATION · " : ""}${U.card}`, lines: [`${cap(this._auNight(au))}: ${U.upTo} ${num(au.kmax, 1)}${g ? ` (G${g})` : ""}`,
        U.lvl[au.lvl], when && (when + " · " + U.north).length <= 40 ? `${when} · ${U.north}` : when || U.north, `${U.sky}: ${this._auCloud(au)}`] }); }
    /* Plus: Sternschnuppen – große Meteorströme */
    cards.push(...this._metCards(D));
    // Himmelsereignisse: innerhalb der nächsten 7 Tage als eigene Karte vorne, sonst Übersicht der nächsten drei
    const sky = this._skyEvents(), soonEv = sky.filter(e => e.t - Date.now() < 7 * 864e5);
    soonEv.forEach(e => { const i = this._evInfo(e);
      cards.push({ bg: "#2b2350", ink: "#fff", title: `${i.icon} ${i.title.toUpperCase()}`, lines: [i.when, ...this._wrap(i.detail, 38).slice(0, i.extra ? 2 : 3), i.extra].filter(Boolean) }); });
    const t = D.daily[1];
    if (t) { const d = new Date(t.datetime);
      cards.push({ ...plain, title: `${C.tomorrow} · ${d.toLocaleDateString(LOC, { weekday: "long" })}`, lines: [X.cond[t.condition] || t.condition || "",
        `↑ ${fT0(t.temperature)}°   ↓ ${fT0(t.templow)}°`, `${X.rain}: ${t.precipitation ? fR(t.precipitation) + " " + UN.r : "–"}`] }); }
    /* Plus: erste Zeile aus dem Regenradar (2 h) */
    const rr = D.rr, R = X.rr, rrLine = !rr ? null : !rr.start ? R.dry
      : rr.sim ? `🧪 ${R.sim}: ${R.kind[rr.kind]} ${rr.inMin === 0 ? R.now : `${R.from} ${hm(rr.start)}${X.oclock}`}`
      : rr.inMin === 0 ? `${R.icon[rr.kind]} ${R.radarL}: ${R.kind[rr.kind]} ${R.now} ${R.to} ${rr.stop ? hm(rr.stop) : hm(rr.end) + "+"}${X.oclock}`
      : `${R.icon[rr.kind]} ${R.radarL}: ${R.kind[rr.kind]} ${R.from} ${hm(rr.start)}${X.oclock}`;
    cards.push({ ...plain, title: C.rain, lines: [rrLine, D.nextRain ? `${tk.nextRain} ${hm(new Date(D.nextRain.datetime))}${X.oclock}` : tk.noRain,
      `${X.rain} 24 h: ${fR(D.rain24)} ${UN.r}`].filter(Boolean) });
    const LD = this._localHours();
    if (LD) { const E = this._localEval(LD), lc = X.lc;
      const ln = (lbl, e) => e.lvl ? `${lbl}: ${e.l1}` : e.l1;
      cards.push({ ...plain, title: lc.title, lines: [ln(lc.frostL, E.frost), ln(lc.fogL, E.fog), ln(lc.stormL.split(" ")[0], E.storm)] }); }
    cards.push({ ...plain, title: C.sunmoon, lines: [`↑ ${hm(D.st.rise)}   ↓ ${hm(D.st.set)}`,
      `${Math.floor(D.dl / 60)} h ${Math.round(D.dl % 60)} min ${X.daylight} (${D.dlDiff < 0 ? "−" : "+"}${f1(Math.abs(D.dlDiff))} min)`,
      `${D.moon.name}, ${Math.round(D.moon.ill * 100)} % · ☾ ↑ ${D.mt.rise ? hm(D.mt.rise) : "–"} ↓ ${D.mt.set ? hm(D.mt.set) : "–"}`,
      `${X.fullIn} ${Math.round(D.moon.toFull)} ${X.dayAbbr}`] });
    const later = sky.filter(e => !soonEv.includes(e)).slice(0, 4);
    if (later.length) cards.push({ ...plain, title: X.ev.title, lines: later.map(e => { const i = this._evInfo(e), d = new Date(e.t);
      return `${d.toLocaleDateString(LOC, { day: "2-digit", month: "2-digit", year: "2-digit" })}  ${i.icon} ${i.short}`; }) });
    return cards;
  }
  /* lokal: Himmelsereignisse – Finsternisse (Tabelle), Supermond und Blue Moon (berechnet) */
  _skyEvents() {
    if (this._c.sky_events === false) return [];
    const now = Date.now(), d0 = new Date(now); d0.setHours(0, 0, 0, 0);
    /* Finsternis-Tabelle gilt für Deutschland / Mitteleuropa */
    const ll = this._omCoords(), eu = !!ll && ll[0] > 44 && ll[0] < 56 && ll[1] > 4 && ll[1] < 18;
    const fm = fullMoons(now - 32 * 864e5, 16), ev = [];
    fm.forEach((f, i) => { const d = new Date(f.t), p = fm[i - 1] && new Date(fm[i - 1].t);
      const blue = !!p && p.getMonth() === d.getMonth() && p.getFullYear() === d.getFullYear(), sup = f.dist < 361500;
      if ((blue || sup) && f.t >= +d0) ev.push({ t: f.t, kind: "M", sup, blue, dist: f.dist }); });
    if (eu) ECL.forEach(e => { const t = Date.parse(e[0]); if (t >= +d0) ev.push({ t, kind: e[1], type: e[2], full: e[3], info: e[4] }); });
    return ev.sort((a, b) => a.t - b.t);
  }
  _evInfo(e) {
    const X = S(), E = X.ev, d = new Date(e.t);
    const day = d.toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (e.kind === "M") {
      const title = e.sup && e.blue ? E.superBlue : e.sup ? E.supermoon : E.blue;
      return { icon: "🌕", title, short: title, when: `${day}, ${hm(d)}${X.oclock}`,
        detail: e.sup ? `${E.dist} ${(Math.round(e.dist / 100) * 100).toLocaleString(LOC)} km · ${E.bigger}` : E.blueTxt };
    }
    const title = e.kind === "S" ? E.solar : e.type === "tot" ? E.blood : e.type === "par" ? E.lunarPar : E.lunarPen;
    const vis = e.full ? E.visFull : e.kind === "S" ? E.visPartS : E.visPartL, extra = e.kind === "S" ? E.glasses : e.type === "pen" ? E.faint : "";
    const blood = e.kind === "L" && e.type === "tot";
    return { icon: e.kind === "S" ? "☀" : "🌑", title: blood ? E.bloodT : title, short: e.kind === "S" ? E.solarS : blood ? E.bloodS : E.lunarS,
      when: day, detail: [blood ? E.totalL : "", e.info, vis].filter(Boolean).join(" · "), extra };
  }
  _wrap(t, n) { const out = []; let cur = ""; String(t).split(/\s+/).forEach(w => { if ((cur + " " + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) out.push(cur); return out.slice(0, 3); }
  _nextCard() {
    this._ci = this._ci == null ? 0 : this._ci + 1;
    clearTimeout(this._ciT); this._ciT = setTimeout(() => { this._ci = null; this._render(); }, 30000);
    this._render();
  }
  _bigCard(D) {
    if (this._ci == null) return "";
    const deck = this._deck(D); if (this._ci >= deck.length) { this._ci = null; clearTimeout(this._ciT); return ""; }
    const c = deck[this._ci], C = S().cd;
    return `<g transform="translate(${this._P ? "120 150" : "780 132"}) rotate(-2)" data-card="1" style="cursor:pointer" class="bigcard">
      <rect width="560" height="280" rx="10" fill="${c.bg}" stroke="rgba(0,0,0,.2)" stroke-width="2" style="filter:drop-shadow(0 10px 18px rgba(0,0,0,.35))"/>
      ${c.bg === "#fffbe8" ? `<line x1="0" y1="72" x2="560" y2="72" stroke="#e57373" stroke-width="2"/>${[110, 148, 186, 224].map(y => `<line x1="0" y1="${y}" x2="560" y2="${y}" stroke="#bcd7ee" stroke-width="1.5"/>`).join("")}` : ""}
      <text x="28" y="52" font-size="30" font-weight="900" fill="${c.ink}" ${c.title.length > 26 ? 'textLength="500" lengthAdjust="spacingAndGlyphs"' : ""}>${esc(c.title)}</text>
      ${c.lines.slice(0, 4).map((l, i) => `<text x="28" y="${102 + i * 38}" font-size="24" font-weight="600" fill="${c.ink}">${esc(l)}</text>`).join("")}
      <text x="532" y="266" text-anchor="end" font-size="14" fill="${c.ink}" opacity=".7">${this._ci + 1}/${deck.length} · ${C.hint}</text></g>`;
  }

  /* ---------- lokal: Lichtschalter Auto / Tag / Dämmerung / Nacht ---------- */
  _lightMode() {
    /* Plus: ohne input_select wird die Stellung je Gerät im Browser gespeichert */
    if (this._lmLocal === undefined) { try { this._lmLocal = localStorage.getItem("wetterfrosch-plus-light") || "Auto"; } catch (e) { this._lmLocal = "Auto"; } }
    const ent = this._c.light_mode && this._hass && this._hass.states[this._c.light_mode], sel = ent ? ent.state : this._c.light_mode ? "Auto" : this._lmLocal;
    if (sel === "Tag") return ["day", sel]; if (sel === "Dämmerung") return ["dusk", sel]; if (sel === "Nacht") return ["night", sel];
    const sun = this._hass && this._hass.states[this._c.sun], el = sun && sun.attributes.elevation;
    return [el == null ? "day" : el > 3 ? "day" : el > -6 ? "dusk" : "night", "Auto"];
  }
  _setLight(o) {
    if (!this._hass) return;
    if (!this._c.light_mode) { this._lmLocal = o; try { localStorage.setItem("wetterfrosch-plus-light", o); } catch (e) {} this._sig = null; this._render(); return; }
    this._hass.callService("input_select", "select_option", { entity_id: this._c.light_mode, option: o }).catch(() => {});
  }
  _lightSwitch() {
    const [m, sel] = this._lightMode(), X = S(), sym = { day: "☀", dusk: "◐", night: "☾" };
    /* lokal: schmaler Schalter nur mit Symbolen, darunter „?“ für die Kurzhilfe */
    const opts = [["Auto", `A${sym[m]}`, `${X.lAuto} (${sym[m]})`], ["Tag", "☀", X.lDay], ["Dämmerung", "◐", X.lDusk], ["Nacht", "☾", X.lNight]];
    /* Plus: Pollen- und Radar-Knopf über dem „?“; Schalter je Knopf 38 px höher, unten bündig wie bisher */
    const ps = this._pollen(), pb = !!ps, rb = this._c.radar !== false;
    /* Plus: Luftqualitäts-Knopf ganz oben in diesem Block, Ring in der Farbe der aktuellen EAQI-Stufe */
    const ab = this._c.air_quality !== false && this._c.open_meteo !== false, aq = ab ? this._aq() : null;
    /* Plus: hochkant doppelt so breit (rechter Rand bleibt bei x 86) und Knöpfe 50 % höher; unten bündig bei y 634 */
    /* quer: Abstand zwischen den Knöpfen 9 statt 6 px (+50 %) */
    const P = this._P, Z = P ? { pw: 124, bw: 106, bh: 48, st: 57, f: 1.5 } : { pw: 62, bw: 44, bh: 32, st: 41, f: 1 };
    const lineY = 10 + 3 * Z.st + Z.bh + 8, ex0 = lineY + 8, nEx = (ab ? 1 : 0) + (pb ? 1 : 0) + (rb ? 1 : 0) + 1, ph = ex0 + nEx * Z.st - (Z.st - Z.bh) + 10;
    const aY = ex0, pY = ex0 + (ab ? Z.st : 0), rY = pY + (pb ? Z.st : 0), hY = ex0 + (nEx - 1) * Z.st, cx = Z.bw / 2, cy = Z.bh / 2;
    /* Pollen, Radar und „?“ haben dieselbe Pillenform wie die Lichtknöpfe */
    const rnd = (stroke, sw) => `<rect width="${Z.bw}" height="${Z.bh}" rx="${Z.bh / 2}" style="fill:var(--card);stroke:${stroke};stroke-width:${sw}"/>`;
    /* Ring des Pollen-Knopfs nach höchster Stufe heute */
    /* Plus: grau bis Stufe 2 (mittel), orange bei 2,5 (mittel bis hoch), rot bei 3 (hoch) */
    const pmax = pb ? Math.max(0, parseFloat(ps.state) || 0) : 0, pcol = pmax >= 3 ? "#e53935" : pmax >= 2.5 ? "#fb8c00" : "var(--cardLine)";
    /* Plus: Luftqualität grau bis EAQI 50, darüber Farbe der EAQI-Stufe */
    const aon = !!aq && aq.cur > 50;
    return `<g transform="translate(${86 - Z.pw} ${634 - ph})"><rect width="${Z.pw}" height="${ph}" rx="14" class="gbox"/>
      ${ab ? `<g class="lsw" transform="translate(9 ${aY})" data-aq="1"><title>${esc(X.aq.btn)}${aq ? `: ${aq.cur} · ${X.aq.lvl[aq.lvl]}` : ""}</title>${rnd(aon ? AQC[aq.lvl] : "var(--cardLine)", aon ? 3 : 2)}
        <g transform="translate(${cx} ${cy}) scale(${Z.f})" fill="none" style="stroke:var(--acc)" stroke-width="2" stroke-linecap="round">
          <path d="M-11 -6 q4 -4 8 0 t8 0 t8 0"/><path d="M-11 0 q4 -4 8 0 t8 0 t8 0" opacity=".75"/><path d="M-11 6 q4 -4 8 0 t8 0 t8 0" opacity=".5"/></g></g>` : ""}
      ${pb ? `<g class="lsw" transform="translate(9 ${pY})" data-pollen="1"><title>${esc(X.pl.title)}</title>${rnd(pcol, pmax >= 2.5 ? 3 : 2)}
        <g transform="translate(${cx} ${cy}) scale(${Z.f})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="3.6" ry="5.4" fill="#f7a8c8" transform="rotate(${a})"/>`).join("")}<circle r="3.4" fill="#f2c200"/>
          ${[[-9, 8], [9, 7], [8, -9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#e0a92a"/>`).join("")}</g></g>` : ""}
      ${opts.map(([o, t, tip], i) => { const on = o === sel; return `<g class="lsw" transform="translate(9 ${10 + i * Z.st})" data-light="${o}"><title>${esc(tip)}</title>
        <rect width="${Z.bw}" height="${Z.bh}" rx="${Z.bh / 2}" style="fill:${on ? "var(--acc)" : "var(--card)"};stroke:${on ? "var(--acc)" : "var(--cardLine)"};stroke-width:2"/>
        <text x="${cx}" y="${cy + 5 * Z.f}" text-anchor="middle" style="font-size:${(o === "Auto" ? 14 : 18) * Z.f}px;font-weight:800;fill:${on ? "#fff" : "var(--ink)"}">${t}</text></g>`; }).join("")}
      <line x1="12" y1="${lineY}" x2="${Z.pw - 12}" y2="${lineY}" style="stroke:var(--cardLine)" stroke-width="2"/>
      ${rb ? `<g class="lsw" transform="translate(9 ${rY})" data-tile="radar"><title>${esc(X.rr.mapTitle)}</title>${rnd("var(--cardLine)", 2)}
        <g transform="translate(${cx} ${cy}) scale(${Z.f})" fill="none" style="stroke:var(--acc)" stroke-width="1.6"><circle r="10" opacity=".55"/><circle r="5" opacity=".55"/>
          <path d="M0 0 L0 -10 A10 10 0 0 1 8.7 -5Z" style="fill:var(--acc)" opacity=".35" stroke="none"/><line x1="0" y1="0" x2="0" y2="-10"/>
          <circle cx="5" cy="4" r="2.6" fill="#2f7fd0" stroke="none"/><circle cx="-4" cy="-3" r="1.8" fill="#4aa8ff" stroke="none"/></g>
        ${this._ltNear() ? `<g transform="translate(${P ? Z.bw - 14 : 38} 4)"><circle r="9" fill="#ffd34d" stroke="#1c2233" stroke-width="1.5"/><path d="M1.5 -6 L-3 0.5 L0 0.5 L-1.5 6 L3.5 -1 L0.5 -1 L2 -6Z" fill="#1c2233"/></g>` : ""}</g>` : ""}
      <g class="lsw" transform="translate(9 ${hY})" data-help="1"><title>${esc(X.help.title)}</title>${rnd("var(--cardLine)", 2)}
        <text x="${cx}" y="${cy + 7 * Z.f}" text-anchor="middle" style="font-size:${20 * Z.f}px;font-weight:900;fill:var(--acc)">?</text></g></g>`;
  }

  /* ---------- lokal: ICON-D2 Bodenfrost / Nebel / Gewitter ---------- */
  _localHours() {
    const src = this._src("d2"), a = src && src.a, s = src && { last_updated: src.upd };
    if (!a || !Array.isArray(a.time)) return null;
    const now = Date.now(), H = [];
    a.time.forEach((t, k) => {
      const ms = t * 1000; if (ms < now - 36e5) return;
      const g = n => Array.isArray(a[n]) && a[n][k] != null ? +a[n][k] : null;
      const h = { t: new Date(ms), air: g("temperature_2m"), soil: g("soil_temperature_0cm"), dew: g("dew_point_2m"), rh: g("relative_humidity_2m"),
        low: g("cloud_cover_low"), wind: g("wind_speed_10m"), pr: g("precipitation"), sh: g("showers"), code: g("weather_code"), cape: g("cape"), lpi: g("lightning_potential") };
      if (h.air == null && h.soil == null && h.code == null) return;
      h.frost = h.soil != null && h.soil <= 0; h.airFrost = h.air != null && h.air <= 0;
      h.fog = h.code === 45 || h.code === 48;
      h.hfog = !h.fog && (h.low ?? 0) >= 85 && (h.pr ?? 0) < 0.1 && (h.wind ?? 99) < 15 && (h.rh ?? 0) >= 85;
      h.storm = (h.code ?? 0) >= 95 || (h.lpi ?? 0) > 0 || ((h.cape ?? 0) >= 800 && (h.sh ?? 0) >= 1);
      H.push(h);
    });
    return H.length ? { H, upd: new Date(s.last_updated) } : null;
  }
  _localEval(LD, cut) {
    const H = LD.H, X = S().lc;
    const run = f => { const i = H.findIndex(f); if (i < 0) return null; let j = i; while (j + 1 < H.length && f(H[j + 1])) j++;
      return { i, hrs: H.slice(i, j + 1), from: H[i].t, to: new Date(+H[j].t + 36e5) }; };
    const pre = d => { const n = new Date(), dd = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
      return dd <= 0 ? "" : dd === 1 ? `${X.tomorrow} ` : `${d.toLocaleDateString(LOC, { weekday: "short" })} `; };
    const hr = d => L === "de" ? `${d.getHours()}` : `${d.getHours()}h`, uhr = L === "de" ? " Uhr" : "";
    const span = r => r.i === 0 ? `${X.now} ${X.to} ${pre(r.to)}${hr(r.to)}${uhr}`
      : pre(r.from) === pre(r.to) ? `${pre(r.from)}${hr(r.from)} ${X.to} ${hr(r.to)}${uhr}` : `${pre(r.from)}${hr(r.from)} ${X.to} ${pre(r.to)}${hr(r.to)}${uhr}`;
    const nums = (arr, k) => arr.map(h => h[k]).filter(v => v != null);
    // Bodenfrost
    let frost; const fr = run(h => h.frost);
    if (fr) { const mn = Math.min(...nums(fr.hrs, "soil")), air = fr.hrs.some(h => h.airFrost);
      frost = { lvl: mn <= -5 ? 3 : air ? 2 : 1, l1: span(fr), l2: `min ${num(mn, 1)} °C${air ? " · " + X.airFrost : ""}`,
        long: `${X.ground} min ${num(mn, 1)} °C${air ? " · " + X.airFrost : ""} · ${fr.hrs.length} h` }; }
    else { const s = nums(H, "soil"); frost = { lvl: 0, l1: X.noFrost, l2: s.length ? `${X.ground} min ${num(Math.min(...s), 1)} °C` : "" }; }
    // Nebel / Hochnebel
    let fog; const fg = run(h => h.fog), hf = run(h => h.hfog);
    if (fg) fog = { lvl: fg.hrs.some(h => h.code === 48) ? 3 : 2, l1: span(fg), l2: fg.hrs.some(h => h.code === 48) ? X.rime : X.fogTxt };
    else if (hf) fog = { lvl: 1, l1: span(hf), l2: X.hfog };
    else fog = { lvl: 0, l1: X.noFog, l2: "" };
    // Gewitter / Regen
    let storm; const st = run(h => h.storm), tot = nums(H, "pr").reduce((a, b) => a + b, 0);
    if (st) { const p = nums(st.hrs, "pr"), sum = p.reduce((a, b) => a + b, 0), mx = p.length ? Math.max(...p) : 0;
      storm = { lvl: mx >= 15 || st.hrs.some(h => h.code === 96 || h.code === 99) ? 3 : st.hrs.some(h => (h.code ?? 0) >= 95) ? 2 : 1,
        l1: span(st), l2: mx >= 15 ? `${num(sum, 1)} mm · ${X.heavy}` : `${num(sum, 1)} mm · max ${num(mx, 1)} mm/h`,
        long: `${num(sum, 1)} mm · max ${num(mx, 1)} mm/h${mx >= 15 ? " · " + X.heavy : ""}` }; }
    else storm = { lvl: 0, l1: X.noStorm, l2: `${X.rain48} ${num(tot, 1)} mm` };
    // Regen (für die breite Kachel): nächste Regenphase ab 0,1 mm/h – mit Radar (cut = Ende des Radarfensters) erst danach
    let rain; const rn = run(h => (h.pr ?? 0) >= 0.1 && (!cut || +h.t + 36e5 > cut));
    if (rn) { const p = nums(rn.hrs, "pr"), mxr = p.length ? Math.max(...p) : 0;
      rain = { lvl: 1, l1: span(rn), l2: `${num(tot, 1)} mm · max ${num(mxr, 1)} mm/h` }; }
    else rain = { lvl: 0, l1: X.noRain, l2: X.dry48 };
    return { frost, fog, storm, rain };
  }
  _localTile(x, w = 506, grid) {
    /* grid (hochkant): 2 × 2 Spalten untereinander, Kachel 174 hoch */
    const X = S().lc, LD = this._localHours(), wide = grid || w >= 700, cw = grid ? Math.floor((w - 28) / 2) : wide ? Math.floor((w - 28) / 4) : 164;
    let inner = `<text x="14" y="62" class="gs">${X.noData}</text>`, mx = 0;
    const rr = wide ? this._radar() : null;
    if (LD) { const E = this._localEval(LD); mx = Math.max(E.frost.lvl, E.fog.lvl, E.storm.lvl);
      const cols = [["frost", E.frost], ["fog", E.fog], ["storm", wide && !E.storm.lvl ? { ...E.storm, l2: "" } : E.storm]];
      /* Plus: REGEN-Spalte – Zeile 1 Regenradar (2 h), Zeile 2+3 ICON-D2 (48 h) */
      if (wide && rr) { const R = S().rr, r1 = !rr.start ? `${R.radarL}: ${R.dry2}`
          : `${rr.sim ? "🧪 " : ""}${R.radarL}: ${rr.inMin === 0 ? `${R.now} ${R.to} ${rr.stop ? hm(rr.stop) : hm(rr.end) + "+"}` : `${R.from} ${hm(rr.start)}${rr.stop ? ` ${R.to} ${hm(rr.stop)}` : ""}`}`;
        cols.push(["rainT", { lvl: rr.start || E.rain.lvl ? 1 : 0, l1: r1, l2: `48 h: ${E.rain.lvl ? E.rain.l1 : X.noRain}`, l3: E.rain.lvl ? E.rain.l2 : "" }]); }
      else if (wide) cols.push(["rainT", E.rain]);
      inner = cols.map(([k, e], c) => { const y = e.l3 ? [62, 78, 92] : [66, 85], fit = s => s.length * 7.4 > cw - 6 ? `textLength="${cw - 6}" lengthAdjust="spacingAndGlyphs"` : "";
        return `<g transform="translate(${14 + (grid ? c % 2 : c) * cw} ${grid ? Math.floor(c / 2) * 78 : 0})">
        <circle cx="6" cy="40" r="6" fill="${k === "rainT" ? (e.lvl ? "#2f7fd0" : LCOL[0]) : LCOL[e.lvl]}"/><text x="18" y="45" style="font-size:14px;font-weight:700;fill:var(--ink);letter-spacing:1px">${X[k]}</text>
        <text x="0" y="${y[0]}" style="font-size:13px;font-weight:700;fill:var(--ink)" ${k === "rainT" ? fit(e.l1) : ""}>${esc(e.l1)}</text><text x="0" y="${y[1]}" class="gs" style="font-size:12px">${esc(e.l2)}</text>
        ${e.l3 ? `<text x="0" y="${y[2]}" class="gs" style="font-size:11px">${esc(e.l3)}</text>` : ""}</g>`; }).join(""); }
    return `<g transform="translate(${x} 0)" data-tile="local" class="tile"><rect x="0" y="0" width="${w}" height="${grid ? 174 : 96}" rx="14" class="gbox" ${mx >= 1 ? `style="stroke:${LCOL[mx]};stroke-width:3"` : ""}/>
      <text x="14" y="22" class="gt">${X.title}</text>${inner}</g>`;
  }
  _localPopHtml() {
    const X = S().lc, W = 1360, Hh = 660, LD = this._localHours();
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.noData}</text>`;
    if (LD) {
      const H = LD.H, n = H.length, E = this._localEval(LD), L0 = 110, R0 = W - 40, cw = (R0 - L0) / n, xc = k => L0 + (k + .5) * cw, xl = k => L0 + k * cw;
      let s = "";
      // Zusammenfassung
      s += [["frost", E.frost], ["fog", E.fog], ["storm", E.storm]].map(([k, e], c) => `<g transform="translate(${40 + c * 430} 112)">
        <circle cx="8" cy="-6" r="8" fill="${LCOL[e.lvl]}"/><text x="24" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${X[k]}: ${esc(e.l1)}</text>
        <text x="24" y="22" class="pl">${esc(e.long || e.l2)}</text></g>`).join("");
      // Zeitachse / Tagesgrenzen
      H.forEach((h, k) => { const hr = h.t.getHours();
        if (hr === 0) [[176, 300], [340, 410], [450, 600]].forEach(([a, b]) => s += `<line x1="${xl(k)}" y1="${a}" x2="${xl(k)}" y2="${b}" stroke="#dcb48a" stroke-width="2"/>`);
        if (hr % 6 === 0) s += `<text x="${xl(k)}" y="624" text-anchor="middle" class="pl">${hr === 0 ? esc(h.t.toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" })) : hourLbl(h.t)}</text>`; });
      const path = (k, f) => { let p = "", on = false; H.forEach((h, i) => { const v = h[k]; if (v == null) { on = false; return; } p += `${on ? "L" : "M"}${xc(i).toFixed(1)} ${f(v).toFixed(1)} `; on = true; }); return p; };
      const lab = (y, t) => `<text x="${L0}" y="${y}" class="gt">${t}</text>`;
      // Panel 1: Temperaturen
      const T0 = 176, T1 = 300, tv = H.flatMap(h => [h.air, h.soil, h.dew]).filter(v => v != null);
      let lo = Math.floor(Math.min(0, ...tv) - 1), hi = Math.ceil(Math.max(1, ...tv) + 1); const ty = v => T1 - (v - lo) / (hi - lo) * (T1 - T0);
      s += lab(166, X.pTemp);
      H.forEach((h, k) => { if (h.frost) s += `<rect x="${xl(k)}" y="${T0}" width="${cw + .5}" height="${T1 - T0}" fill="#cfe8ff" opacity=".7"/>`; });
      const tTicks = [lo, hi]; if (ty(lo) - ty(0) > 18 && ty(0) - ty(hi) > 18) tTicks.push(0);
      const mid = Math.round((lo + hi) / 2); if (!tTicks.some(v => Math.abs(ty(v) - ty(mid)) < 18)) tTicks.push(mid);
      tTicks.forEach(v => s += `<line x1="${L0}" y1="${ty(v)}" x2="${R0}" y2="${ty(v)}" stroke="${v === 0 ? "#2f7fd0" : "#efdcc2"}" stroke-width="${v === 0 ? 1.5 : 1}" ${v === 0 ? 'stroke-dasharray="6 4"' : ""}/><text x="${L0 - 10}" y="${ty(v) + 5}" text-anchor="end" class="pl">${v} °C</text>`);
      s += `<path d="${path("dew", ty)}" fill="none" stroke="#4aa8ff" stroke-width="2" stroke-dasharray="5 4"/><path d="${path("soil", ty)}" fill="none" stroke="#8d5a2b" stroke-width="3.5"/><path d="${path("air", ty)}" fill="none" stroke="#f28c28" stroke-width="3.5"/>`;
      s += `<g transform="translate(${R0 - 430} 166)" font-size="14" fill="#3b2a1e"><rect y="-8" width="22" height="5" fill="#f28c28"/><text x="28" y="-2">${X.air}</text><rect x="120" y="-8" width="22" height="5" fill="#8d5a2b"/><text x="148" y="-2">${X.soil}</text><rect x="230" y="-8" width="22" height="5" fill="#4aa8ff"/><text x="258" y="-2">${X.dew}</text><rect x="350" y="-12" width="14" height="12" fill="#cfe8ff"/><text x="370" y="-2">${X.frostL}</text></g>`;
      s += `<line x1="${L0}" y1="${ty(0)}" x2="${R0}" y2="${ty(0)}" stroke="#2f7fd0" stroke-width="1.5" stroke-dasharray="6 4"/>`;
      // Panel 2: Nebel / Hochnebel / tiefe Wolken
      const F0 = 340, F1 = 410; s += lab(330, X.pFog);
      H.forEach((h, k) => { const c = h.fog ? (h.code === 48 ? "#6d7a8a" : "#8f9aa6") : h.hfog ? "#cdd5dd" : null; if (c) s += `<rect x="${xl(k)}" y="${F0}" width="${cw + .5}" height="${F1 - F0}" fill="${c}"/>`; });
      s += `<rect x="${L0}" y="${F0}" width="${R0 - L0}" height="${F1 - F0}" fill="none" stroke="#e7cfae"/><path d="${path("low", v => F1 - v / 100 * (F1 - F0))}" fill="none" stroke="#3b2a1e" stroke-width="2"/>`;
      s += `<text x="${L0 - 10}" y="${F0 + 12}" text-anchor="end" class="pl">100 %</text><text x="${L0 - 10}" y="${F1}" text-anchor="end" class="pl">0 %</text>`;
      s += `<g transform="translate(${R0 - 430} 330)" font-size="14" fill="#3b2a1e"><rect y="-12" width="14" height="12" fill="#8f9aa6"/><text x="20" y="-2">${X.fogL}</text><rect x="90" y="-12" width="14" height="12" fill="#cdd5dd"/><text x="110" y="-2">${X.hfogL}</text><rect x="230" y="-8" width="22" height="3" fill="#3b2a1e"/><text x="258" y="-2">${X.lowc} %</text></g>`;
      // Panel 3: Niederschlag & Gewitter
      const P0 = 450, P1 = 600, pm = Math.max(2, ...H.map(h => h.pr || 0)), py = v => P1 - v / pm * (P1 - P0); s += lab(440, X.pRain);
      H.forEach((h, k) => { if (h.storm) s += `<rect x="${xl(k)}" y="${P0}" width="${cw + .5}" height="${P1 - P0}" fill="#ffe9a8"/>`; });
      [0, pm / 2, pm].forEach(v => s += `<line x1="${L0}" y1="${py(v)}" x2="${R0}" y2="${py(v)}" stroke="#efdcc2"/><text x="${L0 - 10}" y="${py(v) + 5}" text-anchor="end" class="pl">${num(v, 1)} mm</text>`);
      H.forEach((h, k) => { const p = h.pr || 0, sh = Math.min(p, h.sh || 0);
        if (p > 0) s += `<rect x="${xl(k) + cw * .15}" y="${py(p)}" width="${cw * .7}" height="${P1 - py(p)}" rx="2" fill="#4aa8ff"/>`;
        if (sh > 0) s += `<rect x="${xl(k) + cw * .15}" y="${py(sh)}" width="${cw * .7}" height="${P1 - py(sh)}" rx="2" fill="#1f5fa8"/>`;
        if ((h.code ?? 0) >= 95 || (h.lpi ?? 0) > 0) s += `<text x="${xc(k)}" y="${P0 + 18}" text-anchor="middle" font-size="16">⚡</text>`; });
      s += `<g transform="translate(${R0 - 430} 440)" font-size="14" fill="#3b2a1e"><rect y="-12" width="14" height="12" fill="#4aa8ff"/><text x="20" y="-2">${X.rain} mm/h</text><rect x="120" y="-12" width="14" height="12" fill="#1f5fa8"/><text x="140" y="-2">${X.shower}</text><rect x="230" y="-12" width="14" height="12" fill="#ffe9a8"/><text x="250" y="-2">⚡ ${X.stormL}</text></g>`;
      s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${X.src} · ${X.upd} ${hm(LD.upd)}</text>`;
      body = s;
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${esc(this._c.location_name || this._hass.config.location_name || "")}</text><text x="40" y="80" class="gt">${X.detail}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Erklärung Wetterfrosch-Index (Klick auf das Index-Schild unter der Leiter) ---------- */
  _idxHtml() {
    const X = S(), I = X.ix, D = this._data(), L1 = this._levelParts(D), dc = v => Math.abs(v * 10 - Math.round(v * 10)) > 1e-6 ? 2 : 1, sg = v => v === 0 ? "±0" : `${v > 0 ? "+" : "−"}${num(Math.abs(v), dc(v))}`;
    const rows = L1.parts.map(([a, b, v]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td class="${v > 0 ? "pos" : v < 0 ? "neg" : ""}">${sg(v)}</td></tr>`).join("");
    const scale = X.idxWords.map((w, i) => `<span class="${i === L1.lvl ? "on" : ""}">${i} · ${esc(w)}</span>`).join("");
    return `<div class="pop"><div class="popbox idxbox" data-stop="1"><h2>🪜 ${X.index} ${L1.lvl}/3 – ${esc(X.idxWords[L1.lvl])}</h2>
      <p>${I.intro}</p><table>${rows}<tr class="sum"><td>${I.sum}</td><td>${I.rounded} ${num(L1.sum, dc(L1.sum))} → ${L1.lvl}</td><td>${num(L1.sum, dc(L1.sum))}</td></tr></table>
      <div class="scale">${scale}</div><p class="tip">${I.tip}</p>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Plus: Polarlicht – Kp-Index (NOAA SWPC) je Nacht mit Dunkelheit und Bewölkung ---------- */
  _aurora() {
    if (this._c.aurora === false) return null;
    const src = this._src("au"), a = src && src.a; if (!a || !Array.isArray(a.time) || !Array.isArray(a.kp) || !a.kp.length) return null;
    const ll = this._omCoords() || [50, 10], now = Date.now();
    const slots = a.time.map((t, k) => ({ t: t * 1000, kp: parseFloat(a.kp[k]), src: String((a.src || [])[k] || "p")[0] })).filter(x => !isNaN(x.kp) && !isNaN(x.t));
    if (!slots.length) return null;
    const kpAt = ms => { const x = slots.find(z => ms >= z.t && ms < z.t + 108e5); return x ? x.kp : null; };
    /* Bewölkung (gesamt) aus ICON-D2, stündlich */
    const d2 = this._src("d2"), cc = {};
    if (d2 && d2.a && Array.isArray(d2.a.cloud_cover)) d2.a.time.forEach((t, k) => { const v = d2.a.cloud_cover[k]; if (v != null) cc[t * 1000] = +v; });
    const live = src.cur, liveMax = a.kp_max_1h != null && !isNaN(parseFloat(a.kp_max_1h)) ? parseFloat(a.kp_max_1h) : live;
    /* Simulation kommt vom Sensor (Attribut simulation, siehe examples/polarlicht.yaml) – nur zur Kennzeichnung */
    const demo = a.simulation === true || a.simulation === "true" || a.simulation === "True";
    /* dunkle Stunden (Sonne unter −12°) der nächsten 72 h zu Nächten zusammenfassen */
    const h0 = Math.floor(now / 36e5) * 36e5, raw = []; let cur = null;
    for (let ms = h0; ms < h0 + 72 * 36e5; ms += 36e5) {
      const mid = ms + 18e5;
      if (sunAlt(mid, ll[0], ll[1]) >= -12) { if (cur) { raw.push(cur); cur = null; } continue; }
      if (!cur) cur = [];
      let kp = kpAt(mid); if (ms <= now && now < ms + 36e5 && liveMax != null) kp = Math.max(kp ?? 0, liveMax);
      cur.push({ t: ms, kp, cc: cc[ms] ?? null });
    }
    if (cur) raw.push(cur);
    const nights = raw.map(hrs => {
      const ks = hrs.filter(h => h.kp != null); if (!ks.length) return null;
      const kmax = Math.max(...ks.map(h => h.kp)), best = ks.filter(h => h.kp >= Math.max(4.67, kmax - 0.34));
      /* Bewölkung nur werten, wenn ICON-D2 mindestens die Hälfte der Stunden abdeckt (Laufende liefert oft Nullen) */
      const pool = best.length ? best : ks, ccs0 = pool.map(h => h.cc).filter(v => v != null), ccs = ccs0.length >= pool.length / 2 ? ccs0 : [];
      return { from: hrs[0].t, to: hrs[hrs.length - 1].t + 36e5, kmax, lvl: auLvl(kmax),
        bFrom: best.length ? best[0].t : null, bTo: best.length ? best[best.length - 1].t + 36e5 : null,
        clear: ccs.length ? ccs.filter(v => v < 50).length / ccs.length : null };
    }).filter(Boolean).slice(0, 3);
    return { slots, nights, live, liveMax, upd: src.upd, demo };
  }
  _auNight(n, short) {
    const U = S().au, e0 = new Date(n.from - 8 * 36e5), t = new Date(); e0.setHours(0, 0, 0, 0); t.setHours(0, 0, 0, 0);
    const dd = Math.round((e0 - t) / 864e5);
    return dd <= 0 ? U.tonight : dd === 1 ? U.tmrw : `${U.nightOf} ${new Date(+e0 + 864e5 + 12 * 36e5).toLocaleDateString(LOC, { weekday: short ? "short" : "long" })}`;
  }
  _auSpan(n) { const X = S(), H = d => L === "de" ? `${d.getHours()}` : hourLbl(d);
    return `${H(new Date(n.bFrom))} ${X.lc.to} ${H(new Date(n.bTo))}${X.oclock}`; }
  _auCloud(n) { const U = S().au; return n.clear == null ? U.ccUnk : n.clear >= .6 ? U.clear : n.clear >= .25 ? U.mixed : U.cloudy; }
  /* nächste Nacht mit Kp > 6 (beginnt innerhalb 24 h) oder jetzt im Dunkeln gemessen > 6 → Laufschrift */
  _auAlert(A) {
    const n = A && A.nights[0]; if (!A) return null;
    const ll = this._omCoords() || [50, 10], liveHigh = A.liveMax != null && A.liveMax > 6 && sunAlt(Date.now(), ll[0], ll[1]) < -6;
    const soon = !!n && n.from - Date.now() < 24 * 36e5 && n.kmax > 6;
    return soon || liveHigh ? { n, liveHigh } : null;
  }
  _auBanner(D) {
    const al = this._auAlert(D.au); if (!al) return "";
    const U = S().au, n = al.n, k = Math.max(n ? n.kmax : 0, al.liveHigh ? D.au.liveMax : 0), g = auG(k);
    const parts = [al.liveHigh ? `${U.live} ${num(D.au.liveMax, 1)}` : "",
      n ? `${cap(this._auNight(n))} ${U.expected} ${U.upTo} ${num(n.kmax, 1)}${auG(n.kmax) ? ` (G${auG(n.kmax)})` : ""} ${U.exp2}` : "",
      n && n.bFrom ? `${U.strongest} ${this._auSpan(n)}` : "", n ? U.lvl[n.lvl] : "", `${U.north}, ${U.dark}`, n ? `${U.sky}: ${this._auCloud(n)}` : "", U.src].filter(Boolean).join("     ◆     ");
    return `<div class="wban top aur"><b>🌌 ${D.au.demo ? "SIMULATION · " : ""}${U.ban} · KP ${num(k, 1)}${g ? ` · G${g}` : ""}</b><span>${esc(parts)}</span></div>`;
  }

  /* ---------- Plus: Sternschnuppen (große Meteorströme, ZHR > 25) ---------- */
  /* je Strom: laufender bzw. nächster Höhepunkt, Aktivitätszeitraum, aktuelle ZHR; Simulation = Perseiden-Höhepunkt in 2 h */
  _meteors() {
    if (this._c.meteors === false) return null;
    const now = Date.now(), h = this._hass, simSt = this._c.meteor_simulation && h && h.states[this._c.meteor_simulation];
    const sim = !!simSt && simSt.state === "on", key = `${Math.floor(now / 3e5)}|${sim}`;
    if (this._metC && this._metC.key === key) return this._metC.v;
    const list = MET.map(s => {
      const isSim = sim && s.id === "PER", peak = isSim ? Math.floor(now / 36e5) * 36e5 + 2 * 36e5 : lonTime(s.ls, now - (s.post + 1) * 864e5);
      const start = peak - s.pre * 864e5, end = peak + s.post * 864e5;
      let dl = solLon(now) - s.ls; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
      const active = isSim || (now >= start && now <= end);
      const zhrNow = isSim ? s.zhr : active ? Math.max(2, s.zhr * Math.pow(10, -s.b[dl < 0 ? 0 : 1] * Math.abs(dl))) : 0;
      const m = { s, name: S().met.names[s.id], peak, start, end, active, zhrNow, sim: isSim };
      m.n = this._metNight(m);
      return m;
    });
    /* Videowand: aktiver Strom mit der höchsten Rate (Simulation hat Vorrang) */
    const act = list.filter(m => m.active).sort((a, b) => (b.sim - a.sim) || (b.zhrNow - a.zhrNow));
    const v = { list, wall: act[0] || null, sim };
    this._metC = { key, v };
    return v;
  }
  /* Nacht des Höhepunkts: dunkle Stunden (Sonne unter −12°) nahe dem Maximum, beste Zeit nach ZHR · Radiantenhöhe, Mond, Wolken (ICON-D2) */
  _metNight(m) {
    const ll = this._omCoords() || [50, 10], s = m.s, step = 9e5, runs = []; let cur = null;
    for (let t = m.peak - 20 * 36e5; t <= m.peak + 20 * 36e5; t += step) {
      if (sunAlt(t + step / 2, ll[0], ll[1]) < -12) { if (!cur) cur = []; cur.push(t); } else if (cur) { runs.push(cur); cur = null; } }
    if (cur) runs.push(cur);
    if (!runs.length) return null;
    const gap = r => m.peak < r[0] ? r[0] - m.peak : m.peak > r[r.length - 1] ? m.peak - r[r.length - 1] : 0;
    const run = runs.sort((a, b) => gap(a) - gap(b))[0];
    const pts = run.map(t => { const p = radAltAz(t + step / 2, ll[0], ll[1], s.ra, s.dec); let dl = solLon(t) - s.ls; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
      const z = m.sim ? s.zhr : s.zhr * Math.pow(10, -s.b[dl < 0 ? 0 : 1] * Math.abs(dl));
      return { t, alt: p.alt, az: p.az, r: p.alt > 0 ? z * Math.sin(p.alt * Math.PI / 180) : 0 }; });
    const rmax = Math.max(...pts.map(p => p.r)), good = pts.filter(p => p.r > 0 && p.r >= rmax * 0.6);
    const top = good.length ? good.reduce((a, b) => b.r > a.r ? b : a) : null;
    const el = lunarAt(top ? top.t : m.peak).el * Math.PI / 180, ill = (1 - Math.cos(el)) / 2;
    /* Mond über dem Horizont in der besten Zeit (Anteil der Abschnitte) */
    const mPool = good.length ? good : pts, moonUp = mPool.filter(p => moonAlt(p.t + step / 2, ll[0], ll[1]) > 0).length / mPool.length;
    /* Bewölkung nur, wenn ICON-D2 mindestens die Hälfte der besten Zeit abdeckt */
    const d2 = this._src("d2"), cc = {};
    if (d2 && d2.a && Array.isArray(d2.a.cloud_cover)) d2.a.time.forEach((t, k) => { const v = d2.a.cloud_cover[k]; if (v != null) cc[t * 1000] = +v; });
    const pool = good.length ? good : pts, ccs = pool.map(p => cc[Math.floor(p.t / 36e5) * 36e5]).filter(v => v != null);
    return { from: run[0], to: run[run.length - 1] + step, bFrom: good.length ? good[0].t : null, bTo: good.length ? good[good.length - 1].t + step : null,
      az: top ? top.az : null, low: !top || top.alt < 25, ill, moonUp, clear: ccs.length >= pool.length / 2 ? ccs.filter(v => v < 50).length / ccs.length : null };
  }
  _metWhen(n) {
    const M = S().met, e0 = new Date(n.from - 8 * 36e5), t = new Date(); e0.setHours(0, 0, 0, 0); t.setHours(0, 0, 0, 0);
    const dd = Math.round((e0 - t) / 864e5), e1 = new Date(+e0 + 864e5 + 12 * 36e5);
    if (dd <= 0) return M.tonight; if (dd === 1) return M.tmrw;
    return L === "de" ? `${M.night} ${e0.getDate()}./${e1.toLocaleDateString("de-DE", { day: "numeric", month: "long" })}`
      : `${M.night} of ${e0.toLocaleDateString("en", { month: "short", day: "numeric" })}–${e1.getDate()}`;
  }
  /* „23 bis 4 Uhr, Blick nach Nordost“ bzw. Hinweis bei tiefem Radiant */
  _metBest(n) {
    const X = S(), M = X.met, H = d => L === "de" ? `${new Date(d).getHours()}` : hourLbl(new Date(d));
    if (!n || n.bFrom == null) return M.lowRad;
    const span = `${H(n.bFrom)} ${M.to} ${H(n.bTo)}${X.oclock}`;
    return n.low ? `${span} · ${M.lowRad}` : `${span}, ${M.look} ${dirLong(n.az)}`;
  }
  /* Mond stört nur, wenn er hell ist UND in der besten Zeit überwiegend am Himmel steht */
  _metMoon(n) { const M = S().met; if (!n) return "";
    return `${M.moon} ${Math.round(n.ill * 100)} % – ${n.moonUp < 0.3 && n.ill >= 0.3 ? M.moonDown : n.ill >= 0.5 && n.moonUp >= 0.3 ? M.moonBad : M.moonOk}`; }
  _metSky(n, long) { const M = S().met, U = S().au; if (!n || n.clear == null) return "";
    return long ? `${U.sky}: ${this._auCloud(n)}` : n.clear >= .6 ? M.cc[0] : n.clear >= .25 ? M.cc[1] : M.cc[2]; }
  /* Moderationskarten: während der Aktivität und ab 7 Tage vor dem Höhepunkt */
  _metCards(D) {
    const MT = D.met; if (!MT) return [];
    const now = Date.now(), M = S().met, X = S();
    return MT.list.filter(m => m.sim || ((m.active || m.peak - now < 7 * 864e5) && now <= m.end)).sort((a, b) => b.sim - a.sim || a.peak - b.peak).map(m => {
      const n = m.n, before = !n || now < n.to, near = m.sim || m.peak - now < 7 * 864e5;
      const sky = this._metSky(n), moon = this._metMoon(n);
      const lines = before ? [`${M.peak}: ${n ? this._metWhen(n) : new Date(m.peak).toLocaleDateString(LOC, { day: "numeric", month: "long" })}`,
          `${M.upTo} ${m.s.zhr} ${M.perH} ${M.ideal}`,
          near ? this._metBest(n) : `${M.nowR} ${Math.round(m.zhrNow)} ${M.perH}`,
          [moon, near ? sky : ""].filter(Boolean).join(" · ")]
        : [`${M.over} · ${M.activeTo} ${new Date(m.end).toLocaleDateString(LOC, { day: "numeric", month: "long" })}`,
          `${M.nowR} ${Math.round(m.zhrNow)} ${M.perH} ${M.ideal}`, ...this._wrap(M.tip, 38).slice(0, 2)];
      return { bg: "#1b1d4f", ink: "#fff", title: `☄ ${m.sim ? "SIMULATION · " : ""}${m.name.toUpperCase()}`, lines: lines.filter(Boolean) };
    });
  }
  /* Laufschrift oben: vom Tag vor der Nacht des Höhepunkts bis zum Morgen danach (Simulation: sofort) */
  _metBanner(D) {
    const MT = D.met; if (!MT) return "";
    const now = Date.now(), m = MT.list.find(x => { if (x.sim) return true; const n = x.n; if (!n) return false;
      const e0 = new Date(n.from - 8 * 36e5); e0.setHours(0, 0, 0, 0); return now >= +e0 && now <= n.to + 36e5; });
    if (!m) return "";
    this._metBanName = m.name;
    const M = S().met, n = m.n, parts = [n ? `${cap(this._metWhen(n))}: ${M.peakOf} ${m.name}` : "", `${M.upTo} ${m.s.zhr} ${M.perH} ${M.idealL}`,
      `${M.best} ${this._metBest(n)}`, this._metMoon(n), this._metSky(n, true), M.tip, M.src].filter(Boolean).join("     ◆     ");
    return `<div class="wban top met"><b>☄ ${m.sim ? "SIMULATION · " : ""}${M.ban} · ${esc(m.name.toUpperCase())}</b><span>${esc(parts)}</span></div>`;
  }
  /* Sternschnuppen auf der Videowand: nachts bei klarem Himmel, solange ein Strom aktiv ist (Simulation: immer) */
  _metWall(D, day, c) {
    const mt = D.met && D.met.wall; if (!mt || (!mt.sim && (day || wet(c)))) return "";
    const n = mt.sim ? 8 : Math.max(1, Math.min(7, Math.round(mt.zhrNow / 15))); let g = "";
    for (let i = 0; i < n; i++) { const x = 160 + (i * 271) % 680, y = 16 + (i * 53) % 110, a = 150 + (i * 17) % 30, dur = 3.4 + (i * 1.9) % 5.5;
      g += `<g transform="translate(${x} ${y}) rotate(${a})"><g class="metS" style="animation-duration:${dur.toFixed(1)}s;animation-delay:${(-((i * 2.3) % dur)).toFixed(1)}s">
        <rect x="-130" y="-1.4" width="130" height="2.8" rx="1.4" fill="url(#metG)"/><circle r="2.8" fill="#fff"/></g></g>`; }
    /* tagsüber (nur Simulation) mit dunklem Schatten, sonst auf blauem Himmel kaum sichtbar */
    return `<defs><linearGradient id="metG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient></defs><g${day ? ' style="filter:drop-shadow(0 0 3px rgba(10,20,70,.9))"' : ""}>${g}</g>`;
  }
  _auroraPopHtml() {
    const X = S(), U = X.au, W = 1360, Hh = 700, A = this._aurora();
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${U.noData}</text>`;
    if (A) {
      const now = Date.now(), last = A.slots[A.slots.length - 1], t0 = Math.max(A.slots[0].t, Math.floor((now - 48 * 36e5) / 108e5) * 108e5), t1 = last.t + 108e5;
      const sl = A.slots.filter(x => x.t + 108e5 > t0);
      const L0 = 90, R0 = W - 90, T0 = 200, B0 = 600, top = Math.max(9, Math.ceil(Math.max(...sl.map(x => x.kp))));
      const xs = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0), ys = v => B0 - v / top * (B0 - T0);
      const ll = this._omCoords() || [50, 10];
      let s = "";
      // Nächte (Sonne unter −12°) als dunkle Bänder
      let ns = null;
      for (let ms = t0; ms <= t1; ms += 9e5) { const dark = sunAlt(ms, ll[0], ll[1]) < -12;
        if (dark && ns == null) ns = ms;
        if ((!dark || ms + 9e5 > t1) && ns != null) { const e = dark ? t1 : ms; s += `<rect x="${xs(ns)}" y="${T0}" width="${xs(e) - xs(ns)}" height="${B0 - T0}" fill="#1a2350" opacity=".09"/>`; ns = null; } }
      for (let v = 0; v <= top; v++) s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${ys(v) + 5}" text-anchor="end" class="pl">${v}</text>`;
      s += `<text x="${L0 - 12}" y="${T0 - 12}" text-anchor="end" class="pl" style="font-weight:700">Kp</text>`;
      // Tage
      const d = new Date(t0); d.setHours(24, 0, 0, 0);
      for (; +d <= t1; d.setDate(d.getDate() + 1)) { const x = xs(+d);
        s += `<line x1="${x}" y1="${T0}" x2="${x}" y2="${B0}" stroke="#dcb48a" stroke-width="2"/><text x="${Math.min(R0 - 50, x + (xs(+d + 864e5) - x) / 2)}" y="${B0 + 26}" text-anchor="middle" class="pl" style="font-size:13px">${esc(d.toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" }))}</text>`; }
      // Balken je 3-h-Fenster: gemessen voll, geschätzt etwas heller, Vorhersage hell mit gestricheltem Rand
      sl.forEach(x => { const xa = xs(Math.max(x.t, t0)), xb = xs(x.t + 108e5), lv = auLvl(x.kp), c = lv ? ACOL[lv] : "#b9a68a", op = x.src === "o" ? 1 : x.src === "e" ? .8 : .5;
        s += `<rect x="${xa + 2}" y="${ys(x.kp)}" width="${Math.max(1, xb - xa - 4)}" height="${Math.max(1, B0 - ys(x.kp))}" rx="2" fill="${c}" fill-opacity="${op}" ${x.src === "p" ? `stroke="${c}" stroke-width="1.5" stroke-dasharray="4 3"` : ""}/>`;
        if (x.kp >= 4.67) s += `<text x="${(xa + xb) / 2}" y="${ys(x.kp) - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${c}">${num(x.kp, 1)}</text>`; });
      // Schwellen für mittlere Breiten
      [[5, U.t5, ACOL[1]], [6, U.t6, ACOL[2]], [7, U.t7, ACOL[3]]].forEach(([v, l, c]) => { if (v > top) return;
        s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="${c}" stroke-width="2" stroke-dasharray="8 5"/><text x="${L0 + 8}" y="${ys(v) - 6}" font-size="13" font-weight="700" fill="${c}">Kp ${v}: ${l}</text>`; });
      // Bewölkung (ICON-D2) auf rechter Achse
      const d2 = this._src("d2");
      if (d2 && d2.a && Array.isArray(d2.a.cloud_cover)) { const yc = v => B0 - v / 100 * (B0 - T0); let p = "", on = false;
        d2.a.time.forEach((t, k) => { const ms = t * 1000 + 18e5, v = d2.a.cloud_cover[k]; if (v == null || ms < t0 || ms > t1) { on = false; return; } p += `${on ? "L" : "M"}${xs(ms).toFixed(1)} ${yc(v).toFixed(1)} `; on = true; });
        if (p) s += `<path d="${p}" fill="none" stroke="#5b7a99" stroke-width="2.5" stroke-dasharray="6 4" stroke-linejoin="round"/>`
          + [0, 50, 100].map(v => `<text x="${R0 + 10}" y="${yc(v) + 5}" class="pl" style="fill:#5b7a99">${v} %</text>`).join(""); }
      const xn = xs(now); s += `<line x1="${xn}" y1="${T0 - 10}" x2="${xn}" y2="${B0}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T0 - 16}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${U.now}${A.live != null ? ` · Kp ${num(A.live, 1)}` : ""}</text>`;
      // Zusammenfassung je Nacht
      s += A.nights.map((n, i) => `<g transform="translate(${40 + i * 440} 120)"><circle cx="8" cy="-6" r="8" fill="${ACOL[n.lvl]}"/>
        <text x="24" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${esc(cap(this._auNight(n)))}: Kp ${num(n.kmax, 1)}${auG(n.kmax) ? ` (G${auG(n.kmax)})` : ""}</text>
        <text x="24" y="22" class="pl">${esc(U.lvlS[n.lvl])}${n.lvl && n.bFrom ? ` · ${esc(this._auSpan(n))}` : ""} · ${esc(this._auCloud(n))}</text></g>`).join("");
      // Legende + Hinweis
      s += `<g transform="translate(${L0} ${Hh - 44})" font-size="14" fill="#3b2a1e"><rect y="-12" width="18" height="12" fill="${ACOL[2]}"/><text x="24" y="-2">${U.obs}</text>
        <rect x="120" y="-12" width="18" height="12" fill="${ACOL[2]}" fill-opacity=".5" stroke="${ACOL[2]}" stroke-dasharray="4 3"/><text x="144" y="-2">${U.pred}</text>
        <rect x="260" y="-8" width="26" height="3" fill="#5b7a99"/><text x="294" y="-2">${U.cc}</text>
        <rect x="470" y="-12" width="18" height="12" fill="#1a2350" opacity=".18"/><text x="494" y="-2">${U.night}</text></g>`;
      s += `<text x="40" y="${Hh - 14}" class="pl" style="font-size:13px">${U.note}</text>`;
      s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${U.srcL} · ${X.lc.upd} ${hm(new Date(A.upd))}</text>`;
      body = s;
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">🌌 ${U.title}${A && A.demo ? ` <tspan fill="#d0312d">· SIMULATION</tspan>` : ""}</text><text x="40" y="80" class="gt">${U.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Plus: Warn-App NINA (Bevölkerungsschutz) – ersetzt die Videowand ---------- */
  _ninaIds() {
    const c = this._c && this._c.nina, h = this._hass; if (!c || !h) return [];
    const all = Object.keys(h.states), out = [];
    (Array.isArray(c) ? c : [c]).forEach(p => { p = String(p);
      if (p.includes("*")) { const re = new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"); all.filter(e => re.test(e)).sort().forEach(e => out.push(e)); }
      else out.push(p); });
    return [...new Set(out)];
  }
  _nina() {
    const h = this._hass, ents = h.entities || {}, out = [], rank = { extreme: 4, severe: 3, moderate: 2, minor: 1 };
    /* Simulation: zwei Beispielmeldungen, deutlich gekennzeichnet */
    const simSt = this._c.nina_simulation && h.states[this._c.nina_simulation];
    if (simSt && simSt.state === "on") { const N = S().nina, t0 = Date.parse(simSt.last_changed) || Date.now();
      N.simW.forEach((x, k) => out.push({ severity: x.severity, sender: x.sender, headline: x.headline, desc: x.description, actions: x.recommended_actions,
        areas: x.affected_areas, web: "", id: "sim" + k, sim: true, start: new Date(t0 - (k + 1) * 36e5).toISOString(), expires: k ? null : new Date(t0 + 18 * 36e5).toISOString() })); }
    this._ninaIds().forEach(id => {
      const st = h.states[id]; if (!st || st.state !== "on") return;
      const a = st.attributes || {}, reg = ents[id], n = (id.match(/_(\d+)$/) || [])[1];
      /* neuere HA-Versionen liefern Überschrift, Absender usw. auch als eigene Sensoren desselben Geräts */
      const sib = key => { if (!reg || !reg.device_id || !n) return null;
        const e = Object.values(ents).find(x => x.device_id === reg.device_id && x.translation_key === key && x.entity_id.endsWith("_" + n));
        const s = e && h.states[e.entity_id]; return s && !["unknown", "unavailable", ""].includes(s.state) ? s.state : null; };
      const w = { id: String(a.id || id), headline: a.headline || sib("headline") || a.friendly_name || "", sender: a.sender || sib("sender") || "",
        severity: String(a.severity || sib("severity") || "").toLowerCase(), desc: a.description || "", actions: a.recommended_actions || "",
        areas: a.affected_areas || sib("affected_areas") || "", web: a.web || sib("more_info_url") || "", start: a.start || a.sent || null, expires: a.expires || null };
      /* DWD-Wetterwarnungen laufen schon oben als Laufschrift */
      if (this._c.nina_dwd !== true && (/^dwd/i.test(w.id) || /Wetterdienst/i.test(w.sender))) return;
      /* Vorwarnungen / Informationen / Meldestufe 1: nur Schild in der Kopfzeile, die Videowand bleibt beim Wetter */
      w.pre = w.severity === "minor" || /vorwarnung|vorinformation|meldestufe\s*1\b/i.test(this._ninaTxt(w.headline));
      out.push(w); });
    return out.sort((x, y) => (rank[y.severity] || 0) - (rank[x.severity] || 0));
  }
  _ninaTxt(t) { return String(t || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim(); }
  _ninaCol(sev) { return { extreme: ["#6a1b9a", "#fff"], severe: ["#c62828", "#fff"], moderate: ["#ef6c00", "#fff"], minor: ["#f9c513", "#1c2233"], pre: ["#f9c513", "#1c2233"] }[sev] || ["#c62828", "#fff"]; }
  _ninaKey(w) { return w.pre && !["minor", "moderate", "severe", "extreme"].includes(w.severity) ? "pre" : w.severity; }
  /* Kopfzeilen-Laufschrift für Vorwarnungen (Videowand bleibt beim Wetter) */
  _ninaBanner(PW) {
    if (!PW.length) return "";
    const N = S().nina, w = PW[0];
    const parts = PW.map(x => [this._ninaTxt(x.headline), [this._ninaWhen(x), this._ninaTxt(x.areas)].filter(Boolean).join(" · "), this._ninaTxt(x.desc).replace(/\s*\n+\s*/g, " ")].filter(Boolean).join(" – ")).join("     ◆     ");
    return `<div class="wban top" data-tile="nina" style="cursor:pointer;background:linear-gradient(90deg,#8a6a00,#d9a800 55%,#f9c513);color:#1c2233"><b style="background:#1c2233;color:#f9c513">⚠ NINA · ${w.sim ? "🧪 SIMULATION · " : ""}${esc(N.sev[this._ninaKey(w)] || N.sev.pre)}</b><span>${esc(parts)}     ◆     ${esc(S().rr.tap)}</span></div>`;
  }
  _ninaWhen(w) {
    const X = S(), N = X.nina, d = v => { const t = v ? new Date(v) : null; return t && !isNaN(t) ? `${dhm(t)}${X.oclock}` : ""; };
    const a = d(w.start), b = d(w.expires);
    return a && b ? `${a} – ${b}` : a ? `${N.since} ${a}` : b ? `${X.tk.until} ${b}` : "";
  }
  _ninaWall(NW) {
    const N = S().nina, i = NW.length > 1 ? Math.floor(Date.now() / 15000) % NW.length : 0, w = NW[i], [bg, fg] = this._ninaCol(this._ninaKey(w));
    const meta = [this._ninaWhen(w), this._ninaTxt(w.areas)].filter(Boolean).join(" · ");
    return `<g data-tile="nina" class="tile"><foreignObject x="0" y="0" width="960" height="320"><div xmlns="http://www.w3.org/1999/xhtml" class="ninaw" style="background:${bg};color:${fg}">
      <div class="nh"><span class="nb" style="background:${fg};color:${bg}">⚠ NINA · ${esc(N.sev[this._ninaKey(w)] || N.sev.severe)}</span>${w.sim ? `<span class="nsim">🧪 SIMULATION</span>` : ""}<span class="ns">${esc(w.sender)}</span>${NW.length > 1 ? `<span class="nn">${i + 1}/${NW.length}</span>` : ""}</div>
      <div class="nt">${esc(this._ninaTxt(w.headline))}</div>
      ${meta ? `<div class="nm">${esc(meta)}</div>` : ""}
      <div class="nd">${esc(this._ninaTxt(w.desc))}</div>
      <div class="nf">${esc(N.tap)}</div></div></foreignObject></g>`;
  }
  _ninaPopHtml() {
    const N = S().nina, NW = this._nina();
    const body = NW.length ? NW.map(w => { const [bg, fg] = this._ninaCol(this._ninaKey(w)), meta = [this._ninaWhen(w), this._ninaTxt(w.areas)].filter(Boolean).join(" · ");
      return `<div class="nwi"><div class="nwh" style="background:${bg};color:${fg}">⚠ ${w.sim ? "🧪 SIMULATION · " : ""}${esc(N.sev[this._ninaKey(w)] || N.sev.severe)}${w.sender ? ` · ${esc(w.sender)}` : ""}</div>
        <h3>${esc(this._ninaTxt(w.headline))}</h3>${meta ? `<div class="nwm">${esc(meta)}</div>` : ""}
        ${w.desc ? `<p>${esc(this._ninaTxt(w.desc))}</p>` : ""}
        ${w.actions ? `<h4>${esc(N.actions)}</h4><p>${esc(this._ninaTxt(w.actions))}</p>` : ""}
        ${w.web ? `<a href="${esc(w.web)}" target="_blank" rel="noopener">${esc(N.more)} ↗</a>` : ""}</div>`; }).join("") : `<p>${esc(N.none)}</p>`;
    return `<div class="pop"><div class="popbox help ninapop" data-stop="1"><h2>⚠ ${esc(N.title)}</h2>${body}<div class="helpCred">${esc(N.src)}</div>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* Plus: Knopf für die Polarlicht-Simulation (input_boolean) im Hilfe-Fenster */
  /* kind: "aurora" (Polarlicht) oder "nina" (Warn-App) – jeweils eigener input_boolean */
  _simBtn(kind = "aurora") {
    const id = this._c[kind + "_simulation"], st = id && this._hass && this._hass.states[id]; if (!st) return "";
    const on = st.state === "on", T = kind === "nina" ? S().nina : kind === "radar" ? S().rr : kind === "meteor" ? S().met : kind === "aq" ? S().aq : kind === "pollen" ? S().pl : S().au, b = this._simBusy, waiting = b && b.kind === kind && st.state === b.from;
    return `<br><span class="simbtn${on ? " on" : ""}${b ? " busy" : ""}" data-ausim="${kind}">🧪 ${waiting ? S().au.simBusy : on ? T.simOn : T.simOff}</span>`;
  }
  /* Knopf nach dem Tippen 3 s sperren – verhindert versehentliches Doppeltippen (an/aus in Folge) */
  _simToggle(kind = "aurora") {
    const id = this._c[kind + "_simulation"], st = id && this._hass && this._hass.states[id];
    if (!st || this._simBusy) return;
    this._simBusy = { from: st.state, kind }; clearTimeout(this._simT);
    this._simT = setTimeout(() => { this._simBusy = null; this._render(); }, 3000);
    this._render();
    this._hass.callService("input_boolean", "toggle", { entity_id: id }).catch(() => {});
  }

  /* ---------- lokal: Kurzhilfe („?“ unter dem Lichtschalter) ---------- */
  _helpHtml() {
    const Hp = S().help;
    /* Kopf + Schließen-Knopf bleiben stehen, nur der Inhalt scrollt (Fenster max. 900 px hoch) */
    return `<div class="pop"><div class="popbox help" data-stop="1"><h2>❓ ${Hp.title}</h2><div class="hscroll">
      <div class="helpGrid">${Hp.items.map(([ic, t, d]) => `<div class="hi"><span class="ic">${ic}</span><div><b>${t}</b><br>${d}${ic === "🌌" ? this._simBtn("aurora") : ic === "≋" ? (this._c.air_quality !== false && this._c.open_meteo !== false ? this._simBtn("aq") : "") : ic === "🌼" ? this._simBtn("pollen") : ic === "☄" ? (this._c.meteors !== false ? this._simBtn("meteor") : "") : ic === "🏠" ? (this._c.nina ? this._simBtn("nina") : "") + (this._c.radar !== false ? this._simBtn("radar") : "") : ""}</div></div>`).join("")}</div>
      <div class="helpCred"><div><b>Wetterfrosch TV Plus ${VERSION}</b> · <a href="${PLUS_URL}" target="_blank" rel="noopener">${Hp.docs}</a></div>
        <div>${Hp.based} <a href="${ORIG_URL}" target="_blank" rel="noopener">${BASED_ON}</a> · <a href="${COPY_URL}" target="_blank" rel="noopener">${COPYRIGHT}</a> · MIT</div>
        <div>${Hp.ext} <a href="https://www.kanzler-it.de" target="_blank" rel="noopener">© 2026 Jochen Kanzler - www.kanzler-it.de</a> · MIT</div>
        <div>${Hp.moon} <a href="https://github.com/mourner/suncalc" target="_blank" rel="noopener">SunCalc</a> © Volodymyr Agafonkin (BSD-2) · ${Hp.meeus}</div>
        <div>${Hp.data} <a href="https://www.dwd.de" target="_blank" rel="noopener">Deutscher Wetterdienst</a> (${Hp.dwdWhat}; <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.met.no" target="_blank" rel="noopener">MET Norway</a> (CC BY 4.0) · <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0, ${S().q.mod}) · <a href="https://atmosphere.copernicus.eu" target="_blank" rel="noopener">Copernicus Atmosphere Monitoring Service (CAMS)</a> · <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0) · <a href="https://www.swpc.noaa.gov" target="_blank" rel="noopener">NOAA SWPC</a> · <a href="https://brightsky.dev" target="_blank" rel="noopener">Bright Sky</a> · <a href="https://www.bbk.bund.de" target="_blank" rel="noopener">BBK / NINA</a> · <a href="https://forecast.solar" target="_blank" rel="noopener">Forecast.Solar</a> · <a href="https://www.imo.net" target="_blank" rel="noopener">IMO</a> (${Hp.imoWhat})</div>
        <div>${Hp.maps} <a href="https://photon.komoot.io" target="_blank" rel="noopener">Photon</a> (komoot) · © <a href="https://www.terrestris.de" target="_blank" rel="noopener">terrestris</a>, © Natural Earth Data, © GEBCO · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>${Hp.osmC} (ODbL) · ${Hp.ecl} timeanddate.de</div>
        <div>${Hp.noWarranty}</div></div></div>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- lokal: Reisewetter (Klick auf Kaffeetasse) – Ortssuche + 14-Tage-Vorhersage direkt von Open-Meteo ---------- */
  _tripHtml() {
    const T = S().trip;
    return `<div class="pop"><div class="popbox trip" data-stop="1">
      <div class="tripHead"><h2>☕ ${T.title}</h2><input id="tripIn" type="text" placeholder="${T.ph}" autocomplete="off" spellcheck="false"><button data-trip-go="1">${T.go}</button></div>
      <div id="tripBody"><div class="tripMsg">${this._P ? T.hint.replace("14", "7") : T.hint}</div></div>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  _tripInit() {
    const inp = this.shadowRoot.getElementById("tripIn"); if (!inp || inp._wired) return; inp._wired = true;
    // Tastatureingaben nicht an HA-Tastenkürzel weiterreichen
    ["keydown", "keyup", "keypress"].forEach(ev => inp.addEventListener(ev, e => { e.stopPropagation(); if (ev === "keydown" && e.key === "Enter") this._tripSearch(); }));
    let last = null; try { last = JSON.parse(localStorage.getItem("wetterfrosch-plus-trip") || "null"); } catch (e) {}
    const pl = (this._trip && this._trip.place) || last;
    if (pl && pl.lat != null) { inp.value = pl.name || ""; this._tripShow(pl); }
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50);
  }
  _tripBody(html) { const b = this.shadowRoot && this.shadowRoot.getElementById("tripBody"); if (b) b.innerHTML = html; }
  _placeLabel(p) { return [p.name, p.admin1, p.country].filter(Boolean).join(", ") + (p.kind ? ` (${p.kind})` : ""); }
  /* Plus: Photon (komoot, OpenStreetMap) findet auch Seen, Berge, Inseln und Sehenswürdigkeiten, die Open-Meteo nicht kennt */
  async _photon(q, onlyPoi) {
    const KIND = S().trip.kinds || {}, SKIP = ["highway", "building", "shop", "amenity", "craft", "office", "railway", "power", "public_transport", "aeroway", "landuse", "barrier", "emergency", "healthcare"];
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=12&lang=${L === "de" ? "de" : "en"}`).then(x => x.ok ? x.json() : null).catch(() => null);
    const seen = new Set();
    return ((r && r.features) || []).map(f => {
      const p = f.properties || {}, c = (f.geometry && f.geometry.coordinates) || [];
      return { id: `ph${p.osm_type}${p.osm_id}`, name: p.name, admin1: [p.city && p.city !== p.name ? p.city : null, p.state].filter(Boolean).join(", "), country: p.country,
        latitude: c[1], longitude: c[0], key: p.osm_key, val: p.osm_value, kind: p.osm_key === "place" ? "" : KIND[p.osm_value] || "" };
    }).filter(p => p.name && p.latitude != null && !SKIP.includes(p.key) && !(p.key === "leisure" && !["park", "nature_reserve", "marina", "beach_resort"].includes(p.val))
      && !(p.key === "tourism" && ["hotel", "motel", "chalet", "guest_house", "hostel", "apartment", "artwork", "information", "picnic_site", "camp_pitch"].includes(p.val))
      && (!onlyPoi || p.key !== "place"))
      .filter(p => { const k = `${p.name}|${p.country}|${Math.round(p.latitude * 10)}|${Math.round(p.longitude * 10)}`; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  _norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]/g, ""); }
  _placeOf(p) { return { name: p.name, label: this._placeLabel(p), lat: p.latitude, lon: p.longitude }; }
  async _tripSearch() {
    const T = S().trip, inp = this.shadowRoot.getElementById("tripIn"), q = ((inp && inp.value) || "").trim(); if (q.length < 2) return;
    this._tripBody(`<div class="tripMsg">${T.searching}</div>`);
    try {
      const geo = (name, n) => fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${n}&language=${L}&format=json`)
        .then(x => x.json()).then(r => (r && r.results) || []).catch(() => []);
      /* Orte von Open-Meteo, dazu Seen/Berge/Sehenswürdigkeiten von Photon; findet Open-Meteo nichts, auch Photons Orte (mit Tippfehler-Toleranz) */
      const [om, phAll] = await Promise.all([geo(q, 8), this._photon(q, false)]);
      /* Photon sucht unscharf – passen Namen zur Eingabe, nur diese zeigen (sonst Photons Vorschläge, z. B. bei Tippfehlern) */
      const nq = this._norm(q), fit = p => { const n = this._norm(p.name); return n.includes(nq) || (n.length >= 4 && nq.includes(n)); };
      const ph = phAll.some(fit) ? phAll.filter(fit) : phAll;
      const lbl = new Set();
      let res = (om.length ? [...om.slice(0, 6), ...ph.filter(p => p.key !== "place" && fit(p))] : ph)
        .filter(p => { const k = this._placeLabel(p); if (lbl.has(k)) return false; lbl.add(k); return true; }).slice(0, 8);
      /* genau ein Treffer mit exakt diesem Namen (z. B. „Gardasee“) → gleich anzeigen */
      const exact = res.filter(p => this._norm(p.name) === nq);
      if (exact.length === 1 && res.length > 1 && !om.length) res = exact;
      if (!res.length) {
        /* Fehlerkorrektur: typische Verwechslungen + Suche über den Wortanfang, Treffer nach Ähnlichkeit sortieren */
        const sugg = await this._tripFuzzy(q, geo);
        this._tripRes = sugg;
        if (!sugg.length) { this._tripBody(`<div class="tripMsg">${T.none}</div>`); return; }
        this._tripBody(`<div class="tripMsg" style="padding-bottom:10px">${T.didYou.replace("%s", esc(q))}</div><div class="tripList">${sugg.map((p, i) => `<button data-trip-pick="${i}">${esc(this._placeLabel(p))}</button>`).join("")}</div>`);
        return;
      }
      this._tripRes = res;
      if (res.length === 1) { this._tripShow(this._placeOf(res[0])); return; }
      this._tripBody(`<div class="tripMsg" style="padding-bottom:10px">${T.pick}</div><div class="tripList">${res.map((p, i) => `<button data-trip-pick="${i}">${esc(this._placeLabel(p))}</button>`).join("")}</div>`);
    } catch (e) { this._tripBody(`<div class="tripMsg">${T.err}</div>`); }
  }
  async _tripFuzzy(q, geo) {
    const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9 ]/g, "");
    const lev = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
      for (let j = 1; j <= n; j++) d[0][j] = j;
      for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return d[m][n]; };
    const lq = q.toLowerCase(), vars = new Set();
    // typische Verwechslungen beim Schreiben ausländischer Ortsnamen
    [["z", "c"], ["c", "z"], ["k", "c"], ["c", "k"], ["s", "z"], ["z", "s"], ["v", "w"], ["w", "v"], ["f", "ph"], ["ph", "f"], ["i", "y"], ["y", "i"],
      ["ae", "ä"], ["ä", "ae"], ["oe", "ö"], ["ö", "oe"], ["ue", "ü"], ["ü", "ue"], ["ss", "ß"], ["ß", "ss"], ["sch", "sh"], ["sh", "sch"], ["tsch", "ch"], ["j", "g"], ["g", "j"]]
      .forEach(([a, b]) => { let i = lq.indexOf(a); while (i >= 0) { vars.add(lq.slice(0, i) + b + lq.slice(i + a.length)); i = lq.indexOf(a, i + 1); } });
    // doppelte Buchstaben vereinfachen / verdoppeln
    for (let i = 1; i < lq.length; i++) if (lq[i] === lq[i - 1]) vars.add(lq.slice(0, i) + lq.slice(i + 1));
    const tasks = [...vars].slice(0, 10).map(v => geo(v, 5));
    if (lq.length >= 4) tasks.push(geo(lq.slice(0, 4), 100));
    if (lq.length >= 6) tasks.push(geo(lq.slice(0, 3), 100));
    const all = (await Promise.all(tasks)).flat(), seen = new Set(), nq = norm(q), lim = Math.max(2, Math.floor(nq.length / 3));
    return all.filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; })
      .map(p => ({ p, d: lev(nq, norm(p.name)) })).filter(x => x.d <= lim)
      .sort((a, b) => a.d - b.d || (b.p.population || 0) - (a.p.population || 0)).slice(0, 6).map(x => x.p);
  }
  async _tripShow(pl) {
    const T = S().trip; this._trip = { place: pl };
    try { localStorage.setItem("wetterfrosch-plus-trip", JSON.stringify(pl)); } catch (e) {}
    this._tripBody(`<div class="tripMsg">${T.loading} ${esc(pl.label || pl.name)} …</div>`);
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${+pl.lat}&longitude=${+pl.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,sunshine_duration&timezone=auto&forecast_days=${this._P ? 7 : 14}`;   /* Plus: hochkant nur 7 Tage (sonst zu schmale Spalten) */
      const r = await fetch(u).then(x => x.json());
      if (!r || !r.daily || !Array.isArray(r.daily.time)) throw new Error("no data");
      if (!this._trip || this._trip.place !== pl) return;
      this._tripBody(`<div class="tripPlace">📍 ${esc(pl.label || pl.name)}</div>` + this._tripChart(pl, r.daily));
    } catch (e) { this._tripBody(`<div class="tripMsg">${T.err}</div>`); }
  }
  _tripChart(pl, d) {
    /* Plus: hochkant doppelte Schrift (f = 2) – Zeilen entsprechend weiter auseinander, linke Spalte breiter */
    const P = this._P, f = P ? 2 : 1, Y = P ? { d: 50, dt: 86, ic: 156, ics: 2.6, t0: 250, t1: 440, p0: 500, p1: 590, g: 690, s: 750, H: 790, L0: 270, lab: 22 }
      : { d: 24, dt: 44, ic: 86, ics: 1.6, t0: 150, t1: 320, p0: 372, p1: 440, g: 492, s: 528, H: 560, L0: 130, lab: 14 };
    const T = S().trip, n = d.time.length, W = 1360, H = Y.H, L0 = Y.L0, R0 = W - 30, cw = (R0 - L0) / n, xc = i => L0 + (i + .5) * cw;
    const wmo = c => c == null ? "cloudy" : c === 0 ? "sunny" : c <= 2 ? "partlycloudy" : c === 3 ? "cloudy" : c <= 48 ? "fog" : c <= 63 ? "rainy" : c <= 65 ? "pouring"
      : c <= 67 ? "snowy-rainy" : c <= 77 ? "snowy" : c <= 81 ? "rainy" : c === 82 ? "pouring" : c <= 86 ? "snowy" : "lightning-rainy";
    const tmax = d.temperature_2m_max || [], tmin = d.temperature_2m_min || [], tv = [...tmax, ...tmin].filter(v => v != null);
    const lo = Math.floor(Math.min(...tv) - 1), hi = Math.ceil(Math.max(...tv) + 1), TY0 = Y.t0, TY1 = Y.t1, ty = v => TY1 - (v - lo) / (hi - lo || 1) * (TY1 - TY0);
    const pr = d.precipitation_sum || [], pm = Math.max(5, ...pr.map(v => v || 0)), PY0 = Y.p0, PY1 = Y.p1, py = v => PY1 - v / pm * (PY1 - PY0);
    const row = (y, t) => `<text x="24" y="${y}" class="pl" style="font-size:${Y.lab}px;font-weight:700">${t}</text>`;
    let s = row(TY0 + 70 * f, T.temp) + row(PY0 + 40 * f, `${T.rain} (${UN.r})`) + row(Y.g, `${T.gust} (${UN.w})`) + row(Y.s, T.sun);
    d.time.forEach((ds, i) => {
      const dt = new Date(ds + "T12:00"), x = xc(i), we = dt.getDay() === 0 || dt.getDay() === 6;
      if (we) s += `<rect x="${L0 + i * cw}" y="0" width="${cw}" height="${H - 18}" fill="#f2c08a" opacity=".18"/>`;
      if (i === 7) s += `<line x1="${L0 + i * cw}" y1="0" x2="${L0 + i * cw}" y2="${H - 18}" stroke="#c8551f" stroke-dasharray="5 5" opacity=".6"/>`;
      s += `<text x="${x}" y="${Y.d}" text-anchor="middle" class="pd" style="font-size:${16 * f}px">${esc(dt.toLocaleDateString(LOC, { weekday: "short" }))}</text>
        <text x="${x}" y="${Y.dt}" text-anchor="middle" class="pl" style="font-size:${13 * f}px">${dt.toLocaleDateString(LOC, { day: "numeric", month: "numeric" })}</text>
        <g transform="translate(${x} ${Y.ic}) scale(${Y.ics})">${icon(wmo(d.weather_code ? d.weather_code[i] : null))}</g>`;
      if (tmax[i] != null && tmin[i] != null) s += `<rect x="${x - 6 * f}" y="${ty(tmax[i])}" width="${12 * f}" height="${Math.max(4, ty(tmin[i]) - ty(tmax[i]))}" rx="${6 * f}" fill="url(#barG)"/>
        <text x="${x}" y="${ty(tmax[i]) - 8 * f}" text-anchor="middle" class="pv" style="font-size:${17 * f}px">${fT0(tmax[i])}°</text><text x="${x}" y="${ty(tmin[i]) + 20 * f}" text-anchor="middle" class="pl" style="font-size:${15 * f}px">${fT0(tmin[i])}°</text>`;
      const p = pr[i] || 0, pp = d.precipitation_probability_max ? d.precipitation_probability_max[i] : null;
      if (p > 0) s += `<rect x="${x - 14 * f}" y="${py(p)}" width="${28 * f}" height="${PY1 - py(p)}" rx="3" fill="#4aa8ff"/>`;
      /* hochkant: Menge und Wahrscheinlichkeit untereinander, sonst zu breit */
      s += P ? `<text x="${x}" y="${PY1 + 30}" text-anchor="middle" class="pl rn" style="font-size:${13 * f}px">${p ? fR(p) : pp != null ? "" : "–"}</text>
          <text x="${x}" y="${PY1 + 60}" text-anchor="middle" class="pl rn" style="font-size:${13 * f}px">${pp != null ? `${pp} %` : ""}</text>`
        : `<text x="${x}" y="${PY1 + 18}" text-anchor="middle" class="pl rn" style="font-size:13px">${p ? fR(p) + (pp != null ? " · " : "") : ""}${pp != null ? `${pp} %` : (p ? "" : "–")}</text>`;
      const g = d.wind_gusts_10m_max ? d.wind_gusts_10m_max[i] : null, sun = d.sunshine_duration ? d.sunshine_duration[i] : null;
      s += `<text x="${x}" y="${Y.g}" text-anchor="middle" class="pl" style="font-size:${14 * f}px;${g >= 50 ? "fill:#e53935;font-weight:700" : ""}">${g != null ? fW(g) : "–"}</text>
        <text x="${x}" y="${Y.s}" text-anchor="middle" class="pl" style="font-size:${14 * f}px">${sun != null ? num(sun / 3600, 1) + " h" : "–"}</text>`;
    });
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}
      ${n > 7 ? `<text x="24" y="${H - 4}" class="pl" style="font-size:12px;fill:#c8551f">┆ ${T.uncertain}</text>` : ""}
      <text x="${W - 30}" y="${H - 4}" text-anchor="end" class="pl" style="font-size:${12 * (P ? 1.5 : 1)}px">${T.src}</text></svg>`;
  }

  /* ---------- lokal: Luftdruck 7 Tage zurück / 7 Tage voraus ---------- */
  _pressPopHtml() {
    const X = S(), P = X.prp, W = 1360, Hh = 660, src = this._src("pw"), a = src && src.a, s0 = src && { last_updated: src.upd };
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.lc.noData}</text>`;
    if (a && Array.isArray(a.time) && Array.isArray(a.pressure_msl)) {
      const pts = a.time.map((t, k) => ({ t: t * 1000, p: a.pressure_msl[k] })).filter(x => x.p != null);
      if (pts.length > 2) {
        const now = Date.now(), t0 = pts[0].t, t1 = pts[pts.length - 1].t, L0 = 110, R0 = W - 50, T0 = 170, B0 = 580;
        const ps = pts.map(x => x.p), lo = Math.floor(Math.min(1000, ...ps) / 5) * 5, hi = Math.ceil(Math.max(1030, ...ps) / 5) * 5;
        const xs = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0), ys = v => B0 - (v - lo) / (hi - lo) * (B0 - T0);
        let s = "";
        // Hoch-/Tiefbereich
        s += `<rect x="${L0}" y="${ys(hi)}" width="${R0 - L0}" height="${ys(1020) - ys(hi)}" fill="#4aa8ff" opacity=".08"/>`;
        s += `<rect x="${L0}" y="${ys(1005)}" width="${R0 - L0}" height="${ys(lo) - ys(1005)}" fill="#e53935" opacity=".07"/>`;
        for (let v = lo; v <= hi; v += 5) s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="${v === 1013 ? "#c8551f" : "#efdcc2"}"/><text x="${L0 - 12}" y="${ys(v) + 5}" text-anchor="end" class="pl">${fP(v)}</text>`;
        s += `<text x="${R0 - 8}" y="${ys(hi) + 20}" text-anchor="end" class="pl" style="fill:#2f7fd0">${P.high}</text><text x="${R0 - 8}" y="${ys(lo) - 8}" text-anchor="end" class="pl" style="fill:#c62828">${P.low}</text>`;
        // Tage
        const d = new Date(t0); d.setHours(24, 0, 0, 0);
        for (; +d <= t1; d.setDate(d.getDate() + 1)) { const x = xs(+d);
          s += `<line x1="${x}" y1="${T0}" x2="${x}" y2="${B0}" stroke="#e7cfae"/><text x="${x + (xs(+d + 864e5) - x) / 2}" y="${B0 + 26}" text-anchor="middle" class="pl" style="font-size:13px">${esc(d.toLocaleDateString(LOC, { weekday: "short", day: "numeric" }))}</text>`; }
        // Verlauf: Vergangenheit durchgezogen, Prognose gestrichelt
        const line = arr => arr.map((x, i) => `${i ? "L" : "M"}${xs(x.t).toFixed(1)} ${ys(x.p).toFixed(1)}`).join(" ");
        const past = pts.filter(x => x.t <= now), fut = pts.filter(x => x.t >= (past.length ? past[past.length - 1].t : 0));
        if (past.length > 1) s += `<path d="${line(past)} L${xs(past[past.length - 1].t)} ${B0} L${xs(past[0].t)} ${B0}Z" fill="#8a6a4a" opacity=".08"/><path d="${line(past)}" fill="none" stroke="#3b2a1e" stroke-width="3.5" stroke-linejoin="round"/>`;
        if (fut.length > 1) s += `<path d="${line(fut)}" fill="none" stroke="#c8551f" stroke-width="3.5" stroke-dasharray="9 6" stroke-linejoin="round"/>`;
        const xn = xs(now); s += `<line x1="${xn}" y1="${T0 - 10}" x2="${xn}" y2="${B0}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T0 - 16}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${P.now}</text>`;
        // Kennzahlen
        const near = t => pts.reduce((b, x) => Math.abs(x.t - t) < Math.abs(b.t - t) ? x : b, pts[0]);
        const cur = near(now), mn = arr => arr.reduce((b, x) => x.p < b.p ? x : b, arr[0]), mxx = arr => arr.reduce((b, x) => x.p > b.p ? x : b, arr[0]);
        const dd = t => new Date(t).toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" });
        const d24 = near(now + 864e5).p - cur.p, d48 = near(now + 2 * 864e5).p - cur.p;
        const tr = d48 > 6 ? P.rise : d48 < -6 ? P.fall : P.steady, sg = v => `${v >= 0 ? "+" : "−"}${fPd(Math.abs(v))}`;
        const col = (x, t1s, t2s) => `<g transform="translate(${x} 112)"><text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${t1s}</text><text x="0" y="22" class="pl">${t2s}</text></g>`;
        if (past.length) { const a1 = mn(past), a2 = mxx(past); s += col(40, `${P.past}: ${fP(a1.p)} – ${fP(a2.p)} ${UN.p}`, `${P.min} ${dd(a1.t)} · ${P.max} ${dd(a2.t)}`); }
        if (fut.length) { const b1 = mn(fut), b2 = mxx(fut); s += col(500, `${P.next}: ${fP(b1.p)} – ${fP(b2.p)} ${UN.p}`, `${P.min} ${dd(b1.t)} · ${P.max} ${dd(b2.t)}`); }
        s += col(960, `${P.trend}: ${tr}`, `24 h ${sg(d24)} · 48 h ${sg(d48)} ${UN.p}`);
        s += `<g transform="translate(${L0} ${Hh - 22})" font-size="14" fill="#3b2a1e"><rect y="-8" width="26" height="4" fill="#3b2a1e"/><text x="34" y="-2">${P.pastL}</text>
          <rect x="190" y="-8" width="26" height="4" fill="#c8551f"/><text x="224" y="-2">${P.nextL}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${P.src} · ${X.lc.upd} ${hm(new Date(s0.last_updated))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${P.title}</text><text x="40" y="80" class="gt">${P.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Plus: 5-Tage-Trend antippen → Werte alle 2 Stunden für 5 Tage (Open-Meteo, Abruf erst beim Antippen, 30 min gültig;
     Met.no liefert stündlich nur ~48 h) ---------- */
  async _d5Fetch() {
    if (this._c.open_meteo === false) return;
    if (this._d5D && !this._d5D.err && Date.now() - this._d5D.upd < OM_REFRESH) return;
    const ll = this._omCoords(); if (!ll) { this._d5D = { err: true, upd: Date.now() }; return; }
    this._d5Busy = true;
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${ll[0]}&longitude=${ll[1]}&hourly=temperature_2m,precipitation,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day&past_days=1&forecast_days=6&timeformat=unixtime&timezone=UTC`;
    const j = await fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    this._d5Busy = false;
    const h = j && j.hourly, g = k => (h && h[k]) || [];
    this._d5D = h && Array.isArray(h.time) ? { t: h.time.map(x => x * 1000), tp: g("temperature_2m"), pr: g("precipitation"), pp: g("precipitation_probability"), wc: g("weather_code"),
      ws: g("wind_speed_10m"), wg: g("wind_gusts_10m"), wd: g("wind_direction_10m"), day: g("is_day"), upd: Date.now() } : { err: true, upd: Date.now() };
    if (this._pop && this._pop.kind === "d5" && this.isConnected) this._render();
  }
  _d5PopHtml() {
    const X = S(), E = X.d5p, W = 1360, Hh = 830, d = this._d5D;
    const msg = t => `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${t}</text>`;
    let body = this._c.open_meteo === false ? msg(E.off) : !d || this._d5Busy ? msg(E.load) : d.err ? msg(E.err) : "";
    if (!body) {
      const wmo = c => c == null ? "cloudy" : c === 0 || c === 1 ? "sunny" : c === 2 ? "partlycloudy" : c === 3 ? "cloudy" : c <= 48 ? "fog" : c <= 63 ? "rainy" : c <= 65 ? "pouring"
        : c <= 67 ? "snowy-rainy" : c <= 77 ? "snowy" : c <= 81 ? "rainy" : c === 82 ? "pouring" : c <= 86 ? "snowy" : "lightning-rainy";
      const idx = new Map(d.t.map((t, i) => [t, i])), now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
      /* ein 2-h-Feld: Temperatur zur Feldstunde, Regen = Summe beider Stunden, Wahrscheinlichkeit/Böen = Maximum, Wind = Mittel, Wetter = das kräftigere */
      const slot = t => { const ii = [idx.get(t), idx.get(t + 36e5)].filter(i => i != null && d.tp[i] != null); if (!ii.length) return null;
        const vals = k => ii.map(i => d[k][i]).filter(v => v != null), mx = k => vals(k).length ? Math.max(...vals(k)) : null;
        const ws = vals("ws");
        let cond = wmo(mx("wc")); if (cond === "sunny" && d.day[ii[0]] === 0) cond = "clear-night";
        return { tp: d.tp[ii[0]], pr: vals("pr").reduce((a, b) => a + b, 0), pp: mx("pp"), ws: ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : null, wg: mx("wg"), wd: d.wd[ii[0]], cond }; };
      const L0 = 170, R0 = W - 30, cw = (R0 - L0) / 12, T0 = 150, rh = 124;
      let s = "", any = 0;
      for (let k = 0; k < 12; k++) s += `<text x="${L0 + cw * (k + .5)}" y="${T0 - 10}" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5c48">${String(k * 2).padStart(2, "0")}:00</text>`;
      for (let r = 0; r < 5; r++) {
        const dd = new Date(d0); dd.setDate(dd.getDate() + r); const y = T0 + r * rh;
        const cells = []; for (let k = 0; k < 12; k++) { const t = new Date(dd); t.setHours(k * 2); cells.push({ t: +t, v: slot(+t) }); }
        const ok = cells.filter(c => c.v); any += ok.length;
        const tps = ok.map(c => c.v.tp), rs = ok.reduce((a, c) => a + c.v.pr, 0);
        s += `<rect x="20" y="${y}" width="${W - 40}" height="${rh - 6}" rx="12" fill="${r % 2 ? "#fdf1e2" : "#fff6e6"}" stroke="#efc796"/>`;
        s += `<text x="36" y="${y + 38}" font-size="22" font-weight="800" fill="#3b2a1e">${esc(r === 0 ? X.today : dd.toLocaleDateString(LOC, { weekday: "short" }))}</text>
          <text x="36" y="${y + 60}" class="pl" style="font-size:15px">${esc(dd.toLocaleDateString(LOC, { day: "numeric", month: "short" }))}</text>
          ${tps.length ? `<text x="36" y="${y + 86}" font-size="16" font-weight="700"><tspan fill="#d9481c">↑ ${fT0(Math.max(...tps))}°</tspan><tspan fill="#2f7fd0" dx="8">↓ ${fT0(Math.min(...tps))}°</tspan></text>
          <text x="36" y="${y + 108}" font-size="14" fill="#2f7fd0">${E.sum} ${fR(rs)} ${UN.r}</text>` : ""}`;
        cells.forEach((c, k) => { const x = L0 + cw * k, cx = x + cw / 2, v = c.v;
          if (k) s += `<line x1="${x}" y1="${y + 10}" x2="${x}" y2="${y + rh - 16}" stroke="#efdcc2"/>`;
          if (!v) return;
          const past = c.t + 72e5 <= now, cur = c.t <= now && now < c.t + 72e5, tc = v.tp <= 0 ? "#2f7fd0" : v.tp >= 25 ? "#d9481c" : "#3b2a1e";
          s += `<g opacity="${past ? .38 : 1}">${cur ? `<rect x="${x + 3}" y="${y + 4}" width="${cw - 6}" height="${rh - 14}" rx="10" fill="none" stroke="#c8551f" stroke-width="3"/>` : ""}
            <g transform="translate(${cx} ${y + 30}) scale(1.05)">${icon(v.cond)}</g>
            <text x="${cx}" y="${y + 72}" text-anchor="middle" font-size="21" font-weight="800" fill="${tc}">${fT0(v.tp)}°</text>
            <text x="${cx}" y="${y + 91}" text-anchor="middle" font-size="13" font-weight="700" fill="#2f7fd0">${[v.pr >= 0.05 ? fR(v.pr) : "", v.pp != null && v.pp >= 10 ? `${Math.round(v.pp)} %` : ""].filter(Boolean).join(" · ") || "–"}</text>
            ${v.wd != null ? `<g transform="translate(${cx - 30} ${y + 105}) rotate(${v.wd + 180})"><path d="M0 -6 L4 4 L0 1.5 L-4 4Z" fill="#7a5c48"/></g>` : ""}
            <text x="${cx - 20}" y="${y + 110}" font-size="13" fill="#7a5c48">${fW(v.ws)}${v.wg != null && v.wg >= (v.ws || 0) + 10 ? ` (${fW(v.wg)})` : ""}</text></g>`; });
      }
      s += `<text x="${W - 30}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${E.src} · Wind ${UN.w} · ${X.lc.upd} ${hm(new Date(d.upd))}</text>`;
      body = any ? s : msg(E.err);
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${E.title}</text><text x="40" y="80" class="gt">${E.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Plus: Verdunstung & Luftfeuchte 72 h zurück / 72 h voraus (Open-Meteo, Abruf erst beim Antippen, 30 min gültig) ---------- */
  async _evapFetch() {
    if (this._c.open_meteo === false) return;
    if (this._evD && !this._evD.err && Date.now() - this._evD.upd < OM_REFRESH) return;
    const ll = this._omCoords(); if (!ll) { this._evD = { err: true, upd: Date.now() }; return; }
    this._evBusy = true;
    /* tatsächliche Verdunstung aus ICON-EU – das Standardmodell (ICON-D2/seamless) liefert dafür in Mitteleuropa nur Nullen;
       außerhalb Europas fehlt ICON-EU (null) → Standardmodell. Luftfeuchte und ET0 aus dem Standardmodell */
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${ll[0]}&longitude=${ll[1]}&hourly=relative_humidity_2m,evapotranspiration,et0_fao_evapotranspiration&models=best_match,icon_eu&past_days=3&forecast_days=4&timeformat=unixtime&timezone=UTC`;
    const j = await fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    this._evBusy = false;
    const h = j && j.hourly, g = k => (h && (h[k + "_best_match"] || h[k])) || [], eu = (h && h.evapotranspiration_icon_eu) || [];
    const euOk = eu.some(v => v != null), et = euOk ? eu : g("evapotranspiration");
    this._evD = h && Array.isArray(h.time) ? { t: h.time.map(x => x * 1000), rh: g("relative_humidity_2m"), et, et0: g("et0_fao_evapotranspiration"), etSrc: euOk ? "ICON-EU" : "", upd: Date.now() }
      : { err: true, upd: Date.now() };
    if (this._pop && this._pop.kind === "evap" && this.isConnected) this._render();
  }
  _evapPopHtml() {
    const X = S(), E = X.evp, W = 1360, Hh = 790, d = this._evD;
    const msg = t => `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${t}</text>`;
    let body = this._c.open_meteo === false ? msg(E.off) : !d || this._evBusy ? msg(E.load) : d.err ? msg(E.err) : "";
    if (!body) {
      const now = Date.now(), a = now - 72 * 36e5, b = now + 72 * 36e5;
      const pts = d.t.map((t, k) => ({ t, rh: d.rh[k], et: d.et[k], et0: d.et0[k] })).filter(p => p.t >= a - 36e5 && p.t <= b);
      if (pts.length < 10) body = msg(X.lc.noData);
      else {
        const L0 = 110, R0 = W - 60, T1 = 200, B1 = 450, T2 = 500, B2 = 680, t0 = a, t1 = b, xs = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0);
        const ev = pts.flatMap(p => [p.et, p.et0]).filter(v => v != null), top = Math.max(0.1, ...ev) * 1.15, lo = Math.min(0, ...ev);
        const y1 = v => B1 - (v - lo) / (top - lo) * (B1 - T1), y2 = v => B2 - v / 100 * (B2 - T2), bw = (R0 - L0) / 144 * .7;
        let s = "";
        /* Raster: Verdunstung (mm/h) und Luftfeuchte (%) */
        const st = top <= .12 ? .02 : top <= .3 ? .05 : top <= .6 ? .1 : .2;
        for (let v = 0; v <= top; v += st) s += `<line x1="${L0}" y1="${y1(v)}" x2="${R0}" y2="${y1(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${y1(v) + 5}" text-anchor="end" class="pl">${num(v, 2)}</text>`;
        for (let v = 0; v <= 100; v += 25) s += `<line x1="${L0}" y1="${y2(v)}" x2="${R0}" y2="${y2(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${y2(v) + 5}" text-anchor="end" class="pl">${v} %</text>`;
        s += `<text x="${L0}" y="${T1 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${E.ev}</text><text x="${L0}" y="${T2 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${E.hum}</text>`;
        /* Tage mit Tagessummen (tatsächlich / potenziell) */
        const dd = new Date(t0); dd.setHours(0, 0, 0, 0);
        for (; +dd < t1; dd.setDate(dd.getDate() + 1)) { const da = Math.max(+dd, t0), db = Math.min(+dd + 864e5, t1), xa = xs(da), xb = xs(db);
          if (+dd > t0) s += `<line x1="${xa}" y1="${T1 - 4}" x2="${xa}" y2="${B2}" stroke="#e7cfae"/>`;
          const inD = pts.filter(p => p.t >= +dd && p.t < +dd + 864e5), sum = k => inD.reduce((q, p) => q + (p[k] || 0), 0);
          if (xb - xa > 90) s += `<text x="${(xa + xb) / 2}" y="${B2 + 24}" text-anchor="middle" class="pl" style="font-size:13px">${esc(dd.toLocaleDateString(LOC, { weekday: "short", day: "numeric" }))}</text>
            ${inD.length >= 20 ? `<text x="${(xa + xb) / 2}" y="${T1 + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#2e7d6b">${num(sum("et"), 1)} / ${num(sum("et0"), 1)} mm</text>` : ""}`; }
        /* Balken = tatsächliche Verdunstung, Linie = potenzielle (ET0); Zukunft heller */
        pts.forEach(p => { if (p.et == null) return; const x = xs(p.t + 18e5), y = y1(Math.max(p.et, 0)), y0 = y1(Math.min(p.et, 0));
          s += `<rect x="${(x - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(.5, y0 - y).toFixed(1)}" fill="${p.et < 0 ? "#7e57c2" : "#2e9d82"}" opacity="${p.t > now ? .45 : .9}"/>`; });
        const path = (arr, k, ys) => arr.filter(p => p[k] != null).map((p, i) => `${i ? "L" : "M"}${xs(p.t).toFixed(1)} ${ys(p[k]).toFixed(1)}`).join(" ");
        const past = pts.filter(p => p.t <= now), fut = pts.filter(p => p.t >= (past.length ? past[past.length - 1].t : 0));
        s += `<path d="${path(past, "et0", y1)}" fill="none" stroke="#c8551f" stroke-width="2.5"/><path d="${path(fut, "et0", y1)}" fill="none" stroke="#c8551f" stroke-width="2.5" stroke-dasharray="8 5"/>`;
        s += `<path d="${path(past, "rh", y2)}" fill="none" stroke="#2f7fd0" stroke-width="3"/><path d="${path(fut, "rh", y2)}" fill="none" stroke="#2f7fd0" stroke-width="3" stroke-dasharray="8 5"/>`;
        const xn = xs(now); s += `<line x1="${xn}" y1="${T1 - 10}" x2="${xn}" y2="${B2}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T1 - 16}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${E.now}</text>`;
        /* Kennzahlen: Summen 72 h zurück / voraus, Luftfeuchte jetzt und Spanne */
        const sumR = (arr, k) => arr.reduce((q, p) => q + (p[k] || 0), 0), rhs = pts.map(p => p.rh).filter(v => v != null);
        const cur = pts.reduce((x, p) => Math.abs(p.t - now) < Math.abs(x.t - now) ? p : x, pts[0]);
        const col = (x, a1, a2) => `<g transform="translate(${x} 116)"><text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${a1}</text><text x="0" y="22" class="pl">${a2}</text></g>`;
        s += col(40, `${E.past}: ${num(sumR(past, "et"), 1)} mm`, `${E.potS} ${num(sumR(past, "et0"), 1)} mm`);
        s += col(500, `${E.next}: ${num(sumR(fut, "et"), 1)} mm`, `${E.potS} ${num(sumR(fut, "et0"), 1)} mm`);
        s += col(960, `${E.humNow} ${cur.rh != null ? Math.round(cur.rh) : "–"} %`, `${E.range} ${Math.round(Math.min(...rhs))} – ${Math.round(Math.max(...rhs))} %`);
        s += `<g transform="translate(${L0} ${Hh - 44})" font-size="14" fill="#3b2a1e"><rect y="-14" width="14" height="14" fill="#2e9d82"/><text x="22" y="-2">${E.act}</text>
          <rect x="250" y="-8" width="26" height="3" fill="#c8551f"/><text x="284" y="-2">${E.pot}</text>
          <rect x="610" y="-8" width="26" height="3" fill="#2f7fd0"/><text x="644" y="-2">${E.humL}</text><text x="800" y="-2" opacity=".75">${E.dash}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${E.src}${d.etSrc ? ` · ${E.act}: ${d.etSrc}` : ""} · ${X.lc.upd} ${hm(new Date(d.upd))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${E.title}</text><text x="40" y="80" class="gt">${E.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- Plus: Globalstrahlung & Sichtweite 72 h zurück / 72 h voraus (Open-Meteo, Abruf erst beim Antippen, 30 min gültig) ---------- */
  async _sunvFetch() {
    if (this._c.open_meteo === false) return;
    if (this._svD && !this._svD.err && Date.now() - this._svD.upd < OM_REFRESH) return;
    const ll = this._omCoords(); if (!ll) { this._svD = { err: true, upd: Date.now() }; return; }
    this._svBusy = true;
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${ll[0]}&longitude=${ll[1]}&hourly=shortwave_radiation,visibility&past_days=3&forecast_days=4&timeformat=unixtime&timezone=UTC`;
    const j = await fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    this._svBusy = false;
    const h = j && j.hourly;
    this._svD = h && Array.isArray(h.time) ? { t: h.time.map(x => x * 1000), rad: h.shortwave_radiation || [], vis: h.visibility || [], upd: Date.now() } : { err: true, upd: Date.now() };
    if (this._pop && this._pop.kind === "sunv" && this.isConnected) this._render();
  }
  _sunvPopHtml() {
    const X = S(), E = X.svp, W = 1360, Hh = 790, d = this._svD;
    const msg = t => `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${t}</text>`;
    let body = this._c.open_meteo === false ? msg(X.evp.off) : !d || this._svBusy ? msg(X.evp.load) : d.err ? msg(X.evp.err) : "";
    if (!body) {
      const now = Date.now(), a = now - 72 * 36e5, b = now + 72 * 36e5;
      /* Strahlung = Mittel der vorangehenden Stunde → Balken eine halbe Stunde früher */
      const pts = d.t.map((t, k) => ({ t, rad: d.rad[k], vis: d.vis[k] != null ? d.vis[k] / 1000 : null })).filter(p => p.t >= a - 36e5 && p.t <= b + 36e5);
      if (pts.length < 10) body = msg(X.lc.noData);
      else {
        const L0 = 110, R0 = W - 60, T1 = 200, B1 = 450, T2 = 500, B2 = 680, xs = t => L0 + (Math.max(a, Math.min(b, t)) - a) / (b - a) * (R0 - L0);
        const rmax = Math.max(100, ...pts.map(p => p.rad || 0)) * 1.12, rst = rmax <= 300 ? 50 : rmax <= 600 ? 100 : 200, top = Math.ceil(rmax / rst) * rst;
        const y1 = v => B1 - v / top * (B1 - T1), VL = [0.1, 50], y2 = v => B2 - (Math.log10(Math.max(VL[0], Math.min(VL[1], v))) - Math.log10(VL[0])) / (Math.log10(VL[1]) - Math.log10(VL[0])) * (B2 - T2);
        const bw = (R0 - L0) / 144 * .7, inWin = p => p.t - 18e5 >= a && p.t - 18e5 <= b;
        let s = "";
        for (let v = 0; v <= top; v += rst) s += `<line x1="${L0}" y1="${y1(v)}" x2="${R0}" y2="${y1(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${y1(v) + 5}" text-anchor="end" class="pl">${v}</text>`;
        /* Sichtweite: Nebel (< 1 km) und Dunst (1–5 km) hinterlegt, logarithmische Skala */
        s += `<rect x="${L0}" y="${y2(1)}" width="${R0 - L0}" height="${y2(VL[0]) - y2(1)}" fill="#8a96a3" opacity=".18"/><rect x="${L0}" y="${y2(5)}" width="${R0 - L0}" height="${y2(1) - y2(5)}" fill="#8a96a3" opacity=".08"/>
          <text x="${R0 - 8}" y="${y2(1) + 18}" text-anchor="end" font-size="13" font-weight="700" fill="#5d6b78">${E.fog}</text><text x="${R0 - 8}" y="${y2(5) + 16}" text-anchor="end" font-size="13" font-weight="700" fill="#7d8996">${E.haze}</text>`;
        [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50].forEach(v => { s += `<line x1="${L0}" y1="${y2(v)}" x2="${R0}" y2="${y2(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${y2(v) + 5}" text-anchor="end" class="pl">${num(v, v < 1 ? 1 : 0)} km</text>`; });
        s += `<text x="${L0}" y="${T1 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${E.rad}</text><text x="${L0}" y="${T2 - 12}" font-size="15" font-weight="800" fill="#3b2a1e">${E.vis}</text>`;
        /* Tage mit Tagessumme der Strahlung (kWh/m²) */
        const dd = new Date(a); dd.setHours(0, 0, 0, 0);
        for (; +dd < b; dd.setDate(dd.getDate() + 1)) { const xa = xs(+dd), xb = xs(+dd + 864e5);
          if (+dd > a) s += `<line x1="${xa}" y1="${T1 - 4}" x2="${xa}" y2="${B2}" stroke="#e7cfae"/>`;
          const inD = pts.filter(p => p.t - 18e5 >= +dd && p.t - 18e5 < +dd + 864e5), sum = inD.reduce((q, p) => q + (p.rad || 0), 0) / 1000;
          if (xb - xa > 90) s += `<text x="${(xa + xb) / 2}" y="${B2 + 24}" text-anchor="middle" class="pl" style="font-size:13px">${esc(dd.toLocaleDateString(LOC, { weekday: "short", day: "numeric" }))}</text>
            ${inD.length >= 20 ? `<text x="${(xa + xb) / 2}" y="${T1 + 16}" text-anchor="middle" font-size="12" font-weight="700" fill="#c8551f">${num(sum, 1)} kWh/m²</text>` : ""}`; }
        pts.filter(inWin).forEach(p => { if (!p.rad) return; const x = xs(p.t - 18e5), y = y1(p.rad);
          s += `<rect x="${(x - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(B1 - y).toFixed(1)}" fill="#f5a623" opacity="${p.t - 18e5 > now ? .45 : .9}"/>`; });
        const vp = pts.filter(p => p.vis != null && p.t >= a && p.t <= b), path = arr => arr.map((p, i) => `${i ? "L" : "M"}${xs(p.t).toFixed(1)} ${y2(p.vis).toFixed(1)}`).join(" ");
        const past = vp.filter(p => p.t <= now), fut = vp.filter(p => p.t >= (past.length ? past[past.length - 1].t : 0));
        s += `<path d="${path(past)}" fill="none" stroke="#5d6b78" stroke-width="3"/><path d="${path(fut)}" fill="none" stroke="#5d6b78" stroke-width="3" stroke-dasharray="8 5"/>`;
        const xn = xs(now); s += `<line x1="${xn}" y1="${T1 - 10}" x2="${xn}" y2="${B2}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T1 - 16}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${X.evp.now}</text>`;
        /* Kennzahlen */
        const rp = pts.filter(inWin), rPast = rp.filter(p => p.t - 18e5 <= now), rFut = rp.filter(p => p.t - 18e5 > now);
        const kwh = arr => arr.reduce((q, p) => q + (p.rad || 0), 0) / 1000, pk = arr => arr.reduce((m, p) => (p.rad || 0) > (m.rad || 0) ? p : m, arr[0] || {});
        const dh = t => `${new Date(t).toLocaleDateString(LOC, { weekday: "short" })} ${new Date(t).getHours()}${X.oclock}`;
        const col = (x, a1, a2) => `<g transform="translate(${x} 116)"><text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${a1}</text><text x="0" y="22" class="pl">${a2}</text></g>`;
        const p1 = pk(rPast), p2 = pk(rFut);
        s += col(40, `${X.evp.past}: ${num(kwh(rPast), 1)} kWh/m²`, p1.rad ? `${E.peak} ${Math.round(p1.rad)} W/m² · ${dh(p1.t - 18e5)}` : "");
        s += col(500, `${X.evp.next}: ${num(kwh(rFut), 1)} kWh/m²`, p2.rad ? `${E.peak} ${Math.round(p2.rad)} W/m² · ${dh(p2.t - 18e5)}` : "");
        const cur = vp.reduce((x, p) => Math.abs(p.t - now) < Math.abs(x.t - now) ? p : x, vp[0] || {}), fogF = fut.filter(p => p.vis < 1);
        s += col(960, `${E.visNow} ${cur.vis == null ? "–" : cur.vis < 1 ? `${Math.round(cur.vis * 1000)} m` : `${num(cur.vis, cur.vis < 10 ? 1 : 0)} km`}`,
          fogF.length ? `${E.fogAt} ${dh(fogF[0].t)} (${fogF.length} ${E.hrs})` : E.noFog);
        s += `<g transform="translate(${L0} ${Hh - 44})" font-size="14" fill="#3b2a1e"><rect y="-14" width="14" height="14" fill="#f5a623"/><text x="22" y="-2">${E.radL}</text>
          <rect x="330" y="-8" width="26" height="3" fill="#5d6b78"/><text x="364" y="-2">${E.visL}</text><text x="560" y="-2" opacity=".75">${E.dash}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${X.evp.src} · ${X.lc.upd} ${hm(new Date(d.upd))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${E.title}</text><text x="40" y="80" class="gt">${E.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- lokal: Wind 7 Tage zurück / 7 Tage voraus ---------- */
  _windPopHtml() {
    const X = S(), Wd = X.wdp, W = 1360, Hh = 880, f2 = +this._c.wind_2m_factor || 0.5, src = this._src("pw"), a = src && src.a, s0 = src && { last_updated: src.upd };
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.lc.noData}</text>`;
    if (a && Array.isArray(a.time) && Array.isArray(a.wind_speed_10m)) {
      const pts = a.time.map((t, k) => ({ t: t * 1000, v: a.wind_speed_10m[k], g: a.wind_gusts_10m ? a.wind_gusts_10m[k] : null, d: a.wind_direction_10m ? a.wind_direction_10m[k] : null })).filter(x => x.v != null);
      if (pts.length > 2) {
        const now = Date.now(), t0 = pts[0].t, t1 = pts[pts.length - 1].t, L0 = 110, R0 = W - 50, T0 = 215, B0 = 780;
        /* Skala nach den tatsächlichen Werten (mehr Auflösung bei wenig Wind) */
        const raw = Math.max(15, ...pts.map(x => Math.max(x.v, x.g || 0))) * 1.12, tStep = raw <= 24 ? 2 : raw <= 60 ? 5 : 10, top = Math.ceil(raw / tStep) * tStep;
        const xs = t => L0 + (t - t0) / (t1 - t0) * (R0 - L0), ys = v => B0 - v / top * (B0 - T0);
        let s = "";
        if (top < 50) s += `<text x="${R0 - 8}" y="${T0 + 18}" text-anchor="end" font-size="13" font-weight="700" fill="#4caf50">${Wd.calm}</text>`;
        for (let v = 0; v <= top; v += tStep) s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${ys(v) + 5}" text-anchor="end" class="pl">${fW(v)}</text>`;
        s += `<text x="${L0 - 12}" y="${T0 + 24}" text-anchor="end" class="pl" style="font-size:13px">${UN.w}</text>`;
        // DWD-Schwellen für Böen
        [[50, Wd.gust1, "#f2c200"], [65, Wd.gust2, "#fb8c00"], [90, Wd.gust3, "#e53935"]].forEach(([v, l, c]) => { if (v > top) return;
          s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="${c}" stroke-width="2" stroke-dasharray="8 5"/><text x="${R0 - 8}" y="${ys(v) - 6}" text-anchor="end" font-size="13" font-weight="700" fill="${c}">${l} ≥ ${fW(v)} ${UN.w}</text>`; });
        // Tage
        const d = new Date(t0); d.setHours(24, 0, 0, 0);
        for (; +d <= t1; d.setDate(d.getDate() + 1)) { const x = xs(+d);
          s += `<line x1="${x}" y1="${T0}" x2="${x}" y2="${B0}" stroke="#e7cfae"/><text x="${x + (xs(+d + 864e5) - x) / 2}" y="${B0 + 26}" text-anchor="middle" class="pl" style="font-size:13px">${esc(d.toLocaleDateString(LOC, { weekday: "short", day: "numeric" }))}</text>`; }
        // Böen als Fläche, Mittelwind als Linie (Vergangenheit durchgezogen, Prognose gestrichelt)
        const gp = pts.filter(x => x.g != null);
        if (gp.length > 1) s += `<path d="${gp.map((x, i) => `${i ? "L" : "M"}${xs(x.t).toFixed(1)} ${ys(x.g).toFixed(1)}`).join(" ")} L${xs(gp[gp.length - 1].t)} ${B0} L${xs(gp[0].t)} ${B0}Z" fill="#4aa8ff" opacity=".22"/>
          <path d="${gp.map((x, i) => `${i ? "L" : "M"}${xs(x.t).toFixed(1)} ${ys(x.g).toFixed(1)}`).join(" ")}" fill="none" stroke="#4aa8ff" stroke-width="2"/>`;
        const line = arr => arr.map((x, i) => `${i ? "L" : "M"}${xs(x.t).toFixed(1)} ${ys(x.v).toFixed(1)}`).join(" ");
        const past = pts.filter(x => x.t <= now), fut = pts.filter(x => x.t >= (past.length ? past[past.length - 1].t : 0));
        if (past.length > 1) s += `<path d="${line(past)}" fill="none" stroke="#3b2a1e" stroke-width="3.5" stroke-linejoin="round"/>`;
        if (fut.length > 1) s += `<path d="${line(fut)}" fill="none" stroke="#c8551f" stroke-width="3.5" stroke-dasharray="9 6" stroke-linejoin="round"/>`;
        // geschätzter Wind in 2 m über Grund (Faktor f2, bebautes Gelände)
        s += `<path d="${pts.map((x, i) => `${i ? "L" : "M"}${xs(x.t).toFixed(1)} ${ys(x.v * f2).toFixed(1)}`).join(" ")}" fill="none" stroke="#2e9e5b" stroke-width="2.5" stroke-linejoin="round"/>`;
        // Windrichtungspfeile alle 12 h (Pfeil zeigt, wohin der Wind weht)
        const stp = Math.max(1, Math.round(12 * 36e5 / ((t1 - t0) / (pts.length - 1))));
        pts.forEach((x, i) => { if (x.d == null || i % stp) return;
          s += `<g transform="translate(${xs(x.t)} ${T0 - 24}) rotate(${x.d + 180})"><path d="M0 -11 L6 6 L0 2 L-6 6Z" fill="${x.t <= now ? "#3b2a1e" : "#c8551f"}"/></g>`; });
        const xn = xs(now); s += `<line x1="${xn}" y1="${T0 - 40}" x2="${xn}" y2="${B0}" stroke="#d0312d" stroke-width="2"/><text x="${xn}" y="${T0 - 44}" text-anchor="middle" font-size="14" font-weight="800" fill="#d0312d">${Wd.now}</text>`;
        // Kennzahlen
        const dd = t => new Date(t).toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" });
        const mxg = arr => arr.reduce((b, x) => (x.g ?? x.v) > (b.g ?? b.v) ? x : b, arr[0]);
        const avg = arr => arr.reduce((sm, x) => sm + x.v, 0) / arr.length;
        const mainDir = arr => { const c = {}; arr.forEach(x => { if (x.d != null) { const i = dirIdx(x.d); c[i] = (c[i] || 0) + 1; } });
          const k = Object.keys(c).sort((p, q) => c[q] - c[p])[0]; return k == null ? "–" : S().dirl[k]; };
        const col = (x, a1, a2) => `<g transform="translate(${x} 112)"><text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${a1}</text><text x="0" y="22" class="pl">${a2}</text></g>`;
        if (past.length) { const g = mxg(past); s += col(40, `${Wd.past}: Ø ${fW(avg(past))} ${UN.w} (2 m ≈ ${fW(avg(past) * f2)} ${UN.w})`, `${Wd.gmax} ${fW(g.g ?? g.v)} ${UN.w} ${Wd.on} ${dd(g.t)} · ${Wd.mostly} ${mainDir(past)}`); }
        if (fut.length) { const g = mxg(fut); s += col(620, `${Wd.next}: Ø ${fW(avg(fut))} ${UN.w} (2 m ≈ ${fW(avg(fut) * f2)} ${UN.w})`, `${Wd.gmax} ${fW(g.g ?? g.v)} ${UN.w} ${Wd.on} ${dd(g.t)} · ${Wd.mostly} ${mainDir(fut)}`); }
        s += `<g transform="translate(${L0} ${Hh - 42})" font-size="14" fill="#3b2a1e"><rect y="-8" width="26" height="4" fill="#3b2a1e"/><text x="34" y="-2">${Wd.meanP}</text>
          <rect x="200" y="-8" width="26" height="4" fill="#c8551f"/><text x="234" y="-2">${Wd.meanF}</text>
          <rect x="400" y="-8" width="26" height="3" fill="#2e9e5b"/><text x="434" y="-2">${Wd.m2} (× ${num(f2, 2)})</text>
          <rect x="700" y="-12" width="22" height="12" fill="#4aa8ff" opacity=".4"/><text x="730" y="-2">${Wd.gusts} (10 m)</text>
          <path transform="translate(860 -6) rotate(90)" d="M0 -9 L5 5 L0 2 L-5 5Z" fill="#3b2a1e"/><text x="874" y="-2">${Wd.dirL}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${Wd.src} · ${X.lc.upd} ${hm(new Date(s0.last_updated))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${Wd.title}</text><text x="40" y="80" class="gt">${Wd.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* ---------- lokal: UV-Verlauf 48 h mit / ohne Wolken ---------- */
  _uvPopHtml() {
    const X = S(), U = X.uvp, W = 1360, Hh = 660, src = this._src("uv"), a = src && src.a, s0 = src && { last_updated: src.upd };
    let body = `<text x="${W / 2}" y="${Hh / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.lc.noData}</text>`;
    if (a && Array.isArray(a.time)) {
      const now = Date.now(), H = [];
      a.time.forEach((t, k) => { if (t * 1000 > now - 36e5) H.push({ t: new Date(t * 1000), c: a.uv_index ? a.uv_index[k] : null, k: a.uv_index_clear_sky ? a.uv_index_clear_sky[k] : null }); });
      if (H.length) {
        const L0 = 110, R0 = W - 50, T0 = 170, B0 = 590, n = H.length, cw = (R0 - L0) / n, xl = i => L0 + i * cw, xc = i => L0 + (i + .5) * cw;
        const mx = Math.max(3, ...H.map(h => Math.max(h.c || 0, h.k || 0))), top = Math.ceil(mx + .5), ys = v => B0 - v / top * (B0 - T0);
        const uvCol = v => v < 3 ? "#5cc85c" : v < 6 ? "#f2d13b" : v < 8 ? "#f28c28" : v < 11 ? "#e53935" : "#8e24aa";
        let s = "";
        // Hintergrund-Bänder der UV-Stufen
        [[0, 3, "#5cc85c"], [3, 6, "#f2d13b"], [6, 8, "#f28c28"], [8, 11, "#e53935"], [11, 99, "#8e24aa"]].forEach(([lo, hi, c]) => { if (lo >= top) return;
          s += `<rect x="${L0}" y="${ys(Math.min(hi, top))}" width="${R0 - L0}" height="${ys(lo) - ys(Math.min(hi, top))}" fill="${c}" opacity=".09"/>`; });
        for (let v = 0; v <= top; v++) s += `<line x1="${L0}" y1="${ys(v)}" x2="${R0}" y2="${ys(v)}" stroke="#efdcc2"/><text x="${L0 - 12}" y="${ys(v) + 5}" text-anchor="end" class="pl">${v}</text>`;
        // Zeitachse
        H.forEach((h, i) => { const hr = h.t.getHours();
          if (hr === 0) s += `<line x1="${xl(i)}" y1="${T0}" x2="${xl(i)}" y2="${B0}" stroke="#dcb48a" stroke-width="2"/>`;
          if (hr % 6 === 0) s += `<text x="${xl(i)}" y="${B0 + 26}" text-anchor="middle" class="pl">${hr === 0 ? esc(h.t.toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" })) : hourLbl(h.t)}</text>`; });
        // Balken: mit Wolken (farbig nach Stufe), Linie: klarer Himmel
        H.forEach((h, i) => { if (h.c > 0) s += `<rect x="${xl(i) + cw * .12}" y="${ys(h.c)}" width="${cw * .76}" height="${B0 - ys(h.c)}" rx="2" fill="${uvCol(h.c)}"/>`; });
        let p = "", on = false; H.forEach((h, i) => { if (h.k == null) { on = false; return; } p += `${on ? "L" : "M"}${xc(i).toFixed(1)} ${ys(h.k).toFixed(1)} `; on = true; });
        s += `<path d="${p}" fill="none" stroke="#6b4fa0" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round"/>`;
        // Tageshöchstwerte
        const days = {}; H.forEach(h => { const key = h.t.toDateString(); const d = days[key] || (days[key] = { t: h.t, c: 0, k: 0, tc: null });
          if ((h.c || 0) > d.c) { d.c = h.c; d.tc = h.t; } d.k = Math.max(d.k, h.k || 0); });
        const sum = Object.values(days).filter(d => d.k > 0).slice(0, 3).map((d, i) => `<g transform="translate(${40 + i * 440} 116)">
          <text x="0" y="0" font-size="18" font-weight="800" fill="#3b2a1e">${esc(d.t.toLocaleDateString(LOC, { weekday: "long" }))}: max ${f1(d.c)} ${U.withC}</text>
          <text x="0" y="22" class="pl">${d.tc ? `${U.at} ${hm(d.tc)}${X.oclock} · ` : ""}${U.clear} ${f1(d.k)}${d.k > 0 ? ` · ${U.cut} ${Math.round((1 - d.c / d.k) * 100)} %` : ""}</text></g>`).join("");
        s += sum;
        s += `<g transform="translate(${R0 - 300} 158)" font-size="14" fill="#3b2a1e"><rect y="-12" width="14" height="12" fill="#5cc85c"/><text x="20" y="-2">${U.withC}</text>
          <rect x="140" y="-8" width="26" height="3" fill="#6b4fa0"/><text x="174" y="-2">${U.clear}</text></g>`;
        s += `<text x="${W - 40}" y="${Hh - 14}" text-anchor="end" class="pl" style="font-size:13px">${U.src} · ${X.lc.upd} ${hm(new Date(s0.last_updated))}</text>`;
        body = s;
      }
    }
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${U.title}</text><text x="40" y="80" class="gt">${U.sub}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }

  /* Plus: Quellenangaben mit Links (Open-Meteo verlangt einen Link direkt bei den Daten, DWD einen Quellenvermerk, CAMS eine Nennung) */
  _srcHtml(keys) {
    const Q = S().q, a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, cc = a("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0");
    const M = { om: `${a("https://open-meteo.com/", Q.om)} (${cc}, ${Q.mod})`, dwd: `${Q.dwdQ} ${a("https://www.dwd.de/", "Deutscher Wetterdienst")}`,
      dwdM: `${Q.dwdB} ${a("https://www.dwd.de/", "Deutscher Wetterdienst")}, ${Q.dwdMod}`, cams: a("https://atmosphere.copernicus.eu/", "Copernicus Atmosphere Monitoring Service (CAMS)"),
      bs: a("https://brightsky.dev/", "Bright Sky"), terr: `${Q.map}: © ${a("https://www.openstreetmap.org/copyright", Q.osm)}, © Natural Earth Data, © GEBCO, © ${a("https://www.terrestris.de/", "terrestris")}`,
      geo: a("https://www.geonames.org/", "GeoNames") + ` (${cc})`, photon: `${a("https://photon.komoot.io/", "Photon")} (komoot) · © ${a("https://www.openstreetmap.org/copyright", Q.osm)}`,
      noaa: a("https://www.swpc.noaa.gov/", "NOAA SWPC"), bbk: a("https://www.bbk.bund.de/", "BBK – Warn-App NINA"), fs: a("https://forecast.solar/", "Forecast.Solar") };
    return keys.map(k => M[k]).filter(Boolean).join(" · ");
  }
  /* Quellenzeile unten rechts auf der Hauptansicht */
  _srcLine() {
    const k = [this._c.open_meteo !== false ? "om" : "", "dwdM", this._c.air_quality !== false && this._c.open_meteo !== false ? "cams" : ""].filter(Boolean);
    return `<div class="srcl">${this._srcHtml(k)} · ${S().q.more}</div>`;
  }
  _popHtml() {
    const h = this._popInner(), kind = this._pop && this._pop.kind;
    /* je Fenster die passenden Quellen als Leiste unten anhängen */
    const K = { local: ["om", "dwdM"], uv: ["om"], press: ["om"], wind: ["om"], evap: ["om"], sunv: ["om"], aq: ["om", "cams"], trip: ["om", "geo", "photon"],
      radar: ["dwd", "bs", "terr"], pollen: ["dwd"], aurora: ["noaa", "om"], nina: ["bbk"], pv: ["fs"] }[kind];
    if (!h || !K) return h;
    const i = h.lastIndexOf("</div></div>");
    return i < 0 ? h : `${h.slice(0, i)}<div class="srcbar">${this._srcHtml(K)}</div>${h.slice(i)}`;
  }
  _popInner() {
    if (this._pop && this._pop.kind === "trip") return this._tripHtml();
    if (this._pop && this._pop.kind === "help") return this._helpHtml();
    if (this._pop && this._pop.kind === "idx") return this._idxHtml();
    if (this._pop && this._pop.kind === "fault") return this._faultHtml();
    if (this._pop && this._pop.kind === "radar") return this._radarPopHtml();
    if (this._pop && this._pop.kind === "pollen") return this._pollenHtml();
    if (this._pop && this._pop.kind === "pv") return this._pvPopHtml();
    if (this._pop && this._pop.kind === "local") return this._localPopHtml();
    if (this._pop && this._pop.kind === "uv") return this._uvPopHtml();
    if (this._pop && this._pop.kind === "press") return this._pressPopHtml();
    if (this._pop && this._pop.kind === "evap") return this._evapPopHtml();
    if (this._pop && this._pop.kind === "sunv") return this._sunvPopHtml();
    if (this._pop && this._pop.kind === "d5") return this._d5PopHtml();
    if (this._pop && this._pop.kind === "aq") return this._aqPopHtml();
    if (this._pop && this._pop.kind === "wind") return this._windPopHtml();
    if (this._pop && this._pop.kind === "aurora") return this._auroraPopHtml();
    if (this._pop && this._pop.kind === "nina") return this._ninaPopHtml();
    const P = this._pop, t = P && P.t; if (!t) return "";
    const X = S(), W = 1360, H = 660, name = t.name || this._name(t.entity, t.entity);
    let body = "";
    if (P.err) body = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.histErr}</text>`;
    else if (!P.data) body = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.histLoad}</text>`;
    else body = this._chart(t, P, W, H);
    return `<div class="pop"><div class="popbox" data-stop="1"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <text x="40" y="52" font-size="30" font-weight="800" fill="#3b2a1e">${esc(name)}</text><text x="40" y="80" class="gt">${X.hist72}</text>${body}</svg>
      <div class="popx" data-close="1">✕</div></div></div>`;
  }
  _chart(t, P, W, H) {
    const X = S(), L0 = 100, R0 = W - 100, T0 = 150, B0 = H - 70, N = P.data[0].length, col = ["#f28c28", "#2f7fd0"];
    const ids = [t.entity, t.entity2].filter(Boolean), xs = k => L0 + k * (R0 - L0) / (N - 1);
    let s = "", legend = "", any = false;
    // Zeitachse: Striche alle 6 h, Beschriftung 0 und 12 Uhr
    const d = new Date(P.t0); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1);
    while (d.getHours() % 6) d.setHours(d.getHours() + 1);
    for (; +d <= P.t1; d.setHours(d.getHours() + 6)) {
      const x = L0 + (+d - P.t0) / (P.t1 - P.t0) * (R0 - L0), h = d.getHours();
      s += `<line x1="${x}" y1="${T0}" x2="${x}" y2="${B0}" stroke="#e7cfae" stroke-width="${h === 0 ? 2.5 : 1}" ${h % 12 ? 'stroke-dasharray="4 6"' : ""}/>`;
      if (h % 12 === 0) s += `<text x="${x}" y="${B0 + 28}" text-anchor="middle" class="pl">${h === 0 ? esc(d.toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "numeric" })) : hourLbl(d)}</text>`;
    }
    P.data.forEach((vals, si) => {
      const id = ids[si], u = (this._hass.states[id] && this._hass.states[id].attributes.unit_of_measurement) || "", dc = decFor(u);
      const nn = vals.filter(v => v != null); if (!nn.length) return; any = true;
      let lo = Math.min(...nn), hi = Math.max(...nn);
      if (u === "%") { lo = Math.min(lo, 0) < 0 ? lo : 0; hi = Math.max(hi, 100); }
      else if (["W", "kW", "MW"].includes(u)) { lo = Math.min(0, lo); }
      if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
      const pad = (hi - lo) * .06; if (u !== "%") { hi += pad; if (lo !== 0) lo -= pad; }
      const ys = v => B0 - (v - lo) / (hi - lo) * (B0 - T0);
      // Raster + Skala (links 1. Wert, rechts 2. Wert)
      for (let g = 0; g <= 4; g++) { const v = lo + (hi - lo) * g / 4, y = ys(v);
        if (si === 0) s += `<line x1="${L0}" y1="${y}" x2="${R0}" y2="${y}" stroke="#efdcc2" stroke-width="1"/>`;
        s += `<text x="${si === 0 ? L0 - 12 : R0 + 12}" y="${y + 5}" text-anchor="${si === 0 ? "end" : "start"}" class="pl" style="fill:${col[si]}">${num(v, dc)}</text>`; }
      let p = "", started = false;
      vals.forEach((v, k) => { if (v == null) { started = false; return; } p += `${started ? "L" : "M"}${xs(k).toFixed(1)} ${ys(v).toFixed(1)} `; started = true; });
      if (si === 0) { const f = vals.findIndex(v => v != null);
        s += `<path d="${p} L${xs(N - 1)} ${B0} L${xs(f)} ${B0}Z" fill="${col[0]}" opacity=".12"/>`; }
      s += `<path d="${p}" fill="none" stroke="${col[si]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      const cur = this._tileVal(id), lbl = si === 0 ? (t.name || this._name(id, id)) : (t.label2 || this._name(id, id));
      legend += `<g transform="translate(${40 + si * 640} 118)"><rect y="-14" width="28" height="6" rx="3" fill="${col[si]}"/>
        <text x="38" y="-6" font-size="19" font-weight="700" fill="#3b2a1e">${esc(lbl)}</text>
        <text x="38" y="18" class="pl">${X.cur} ${cur.txt} ${esc(u)} · ${X.min} ${num(Math.min(...nn), dc)} · ${X.max} ${num(Math.max(...nn), dc)} ${esc(u)}</text></g>`;
    });
    if (!any) return `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" class="pl" style="font-size:24px">${X.histNone}</text>`;
    return s + `<rect x="${L0}" y="${T0}" width="${R0 - L0}" height="${B0 - T0}" fill="none" stroke="#dcb48a" stroke-width="1.5"/>` + legend;
  }

  _nextQuip() {
    if (!this._q || !this._q.length) return;
    this._qi = ((this._qi || 0) + 1) % this._q.length;
    const el = this.shadowRoot && this.shadowRoot.getElementById("quip"); if (!el) return;
    el.classList.remove("in"); void el.offsetWidth; el.textContent = this._q[this._qi]; el.classList.add("in");
  }

  /* Wetterfrosch-Index: 0 (mies) … 3 (prächtig) */
  _level(D) { return this._levelParts(D).lvl; }
  /* Index-Bausteine (gleiche Rechnung wie im Original) – für die Erklärung beim Klick auf das Index-Schild */
  _levelParts(D) {
    const I = S().ix, X = S(), cond = X.cond[D.c] || D.c || "–";
    const cv = ["sunny", "clear-night"].includes(D.c) ? 1.5 : D.c === "partlycloudy" ? .6 : 0;
    const cw = (wet(D.c) ? -1.5 : 0) + (D.c === "fog" || D.c === "cloudy" ? -.5 : 0);
    const wv = D.ws > 35 ? -.6 : 0, pv = D.p != null ? Math.max(-.6, Math.min(.6, (D.p - 1013) / 20)) : 0;
    const parts = [[I.base, I.baseTxt, 1.5], [I.cond, cond, cv + cw],
      [I.wind, `${fW(D.ws)} ${UN.w} – ${wv ? I.windMinus : I.windNote}`, wv],
      [I.press, D.p != null ? `${fP(D.p)} ${UN.p} – ${I.pressNote}` : "–", pv]];
    const sum = parts.reduce((a, x) => a + x[2], 0);
    return { parts, sum, lvl: Math.max(0, Math.min(3, Math.round(sum))) };
  }

  _scrCond(D) {
    const rr = D.rr; let c = D.c;
    if (rr) { if (rr.now >= RR_TH) { const k = this._rrKind(new Date()); c = /lightning/.test(D.c) ? "lightning-rainy" : k === "snow" ? "snowy" : k === "sleet" ? "snowy-rainy" : rr.now >= 7.5 ? "pouring" : "rainy"; }
      else if (/rain|pour|snow|hail/.test(D.c)) c = "cloudy"; }
    return c;
  }
  _screen(D) {
    const day = D.day, ws = D.ws || 0, rr = D.rr, rrNow = !!rr && rr.now >= RR_TH;
    /* Plus: mit Regenradar zeigt die Videowand den echten Zustand – regnet es laut Radar, regnet es auch hier (Stärke nach mm/h,
       Schnee/Schneeregen nach ICON-D2-Temperatur); meldet nur die Wetterlage Regen, das Radar aber nicht, bleibt es bewölkt */
    const c = this._scrCond(D);
    const sky = day ? (wet(c) || c === "cloudy" || c === "fog" ? ["#7d8ea3", "#a9b6c4"] : ["#3f8fd8", "#a8d6f5"]) : ["#060c22", "#1e2d55"];
    let s = `<defs><linearGradient id="scrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
      <clipPath id="scrClip"><rect x="0" y="0" width="960" height="320" rx="6"/></clipPath></defs>
      <g clip-path="url(#scrClip)"><rect width="960" height="320" fill="url(#scrSky)"/>`;
    /* Plus: Polarlicht über dem Haus – nachts ab Kp 6,5 (aktueller Wert bzw. Simulation), hinter Sternen, Wolken und Hügeln */
    const A = D.au, kNow = A && A.liveMax != null ? A.liveMax : null;
    if (!day && kNow != null && kNow >= 6.5) {
      const strong = kNow >= 7, op = kNow >= 7.5 ? 1 : strong ? .85 : .65;
      let rays = "";
      for (let i = 0; i < 80; i++) { const x = -20 + i * 12.5, top = 34 + 26 * Math.sin(i * .33) + 16 * Math.sin(i * .11 + 1) + (i % 3) * 6;
        rays += `<rect class="aurR" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="15" height="${(250 - top).toFixed(1)}" fill="url(#auG)" style="animation-delay:${-((i * 7) % 23) * .27}s;animation-duration:${3 + (i % 5) * .6}s"/>`; }
      s += `<defs><linearGradient id="auG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${strong ? "#b46bff" : "#5be8a0"}" stop-opacity="0"/><stop offset=".25" stop-color="${strong ? "#9a5cff" : "#3dff9a"}" stop-opacity="${strong ? .55 : .35}"/>
          <stop offset=".7" stop-color="#3dff9a" stop-opacity=".85"/><stop offset="1" stop-color="#1fd47a" stop-opacity=".25"/></linearGradient>
        <filter id="auB" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter></defs>
        <g opacity="${op}"><g class="aurS" filter="url(#auB)">${rays}</g></g>`;
    }
    if (!day && !wet(c)) { let st = ""; for (let i = 0; i < 60; i++) st += `<circle cx="${(i * 157) % 960}" cy="${(i * 89) % 240}" r="${1 + (i % 3) * .5}" fill="#fff" class="${i % 4 ? "" : "tw"}" style="animation-delay:${(i % 7) * .5}s"/>`;
      s += `<g opacity="${c === "clear-night" ? 1 : .35}">${st}</g><g transform="translate(780 90)"><circle r="34" fill="#f4efd6"/><circle cx="14" cy="-8" r="31" fill="${sky[0]}" opacity="${1 - D.moon.ill}"/></g>`; }
    /* Plus: Sternschnuppen über dem Haus, solange ein großer Meteorstrom aktiv ist */
    s += this._metWall(D, day, c);
    if (day && !wet(c) && c !== "fog" && c !== "cloudy") s += `<g transform="translate(790 100)"><g class="spin">${[...Array(12)].map((_, i) => `<path d="M0 -62 L7 -88 L-7 -88Z" fill="#ffe27a" opacity=".85" transform="rotate(${i * 30})"/>`).join("")}</g><circle r="48" fill="#ffd84d"/><circle r="48" fill="none" stroke="#fff3b0" stroke-width="6" opacity=".6"/></g>`;
    const nCl = { sunny: 1, "clear-night": 0, partlycloudy: 4, cloudy: 7, fog: 3, rainy: 7, pouring: 8, snowy: 6, "snowy-rainy": 7, hail: 7, lightning: 7, "lightning-rainy": 8, windy: 4, "windy-variant": 6 }[c] ?? 4;
    const clc = wet(c) || c === "cloudy" ? "#c6ced8" : "#ffffff", dur = Math.max(18, 90 - ws * 1.5);
    for (let i = 0; i < nCl; i++) { const y = 40 + (i * 37) % 150, sc = .8 + (i % 3) * .35;
      s += `<g class="cl" style="animation-duration:${dur + i * 7}s;animation-delay:${-i * 11}s"><g transform="translate(0 ${y}) scale(${sc})" fill="${clc}" opacity="${.75 + (i % 2) * .2}">
        <ellipse cx="0" cy="0" rx="70" ry="22"/><ellipse cx="-25" cy="-14" rx="34" ry="24"/><ellipse cx="22" cy="-18" rx="40" ry="28"/></g></g>`; }
    if (/rain|pour|lightning-rainy|hail/.test(c)) { const n = rrNow ? Math.min(160, Math.round(35 + rr.now * 14)) : c === "pouring" ? 120 : 70;
      for (let i = 0; i < n; i++) s += `<line class="rain" x1="${(i * 97) % 960}" y1="-20" x2="${(i * 97) % 960 - 8}" y2="0" stroke="${c === "hail" ? "#fff" : "#bfe3ff"}" stroke-width="${c === "hail" ? 4 : 2}" stroke-linecap="round" style="animation-delay:${-(i % 17) * .07}s;animation-duration:${.6 + (i % 5) * .08}s"/>`; }
    if (/snow/.test(c)) for (let i = 0; i < 70; i++) s += `<circle class="snow" cx="${(i * 113) % 960}" cy="-10" r="${2 + (i % 3)}" fill="#fff" style="animation-delay:${-(i % 23) * .35}s;animation-duration:${4 + (i % 5)}s"/>`;
    if (/lightning/.test(c)) s += `<path class="flash" d="M520 60 L470 190 L510 190 L460 330 L590 160 L540 160 L580 60Z" fill="#fff6b0"/><rect class="flash2" width="960" height="320" fill="#fff"/>`;
    if (c === "fog") for (let i = 0; i < 5; i++) s += `<rect class="fog" x="-200" y="${120 + i * 36}" width="1400" height="34" rx="17" fill="#e9eef2" opacity=".55" style="animation-delay:${-i * 4}s"/>`;
    if (ws >= 25 || /windy/.test(c)) for (let i = 0; i < 8; i++) s += `<path class="gust" d="M0 ${60 + i * 30} q60 -14 120 0 t120 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round" style="animation-delay:${-i * .6}s"/>`;
    // Landschaft mit Haus & Wetterfahne (zeigt echte Windrichtung)
    const ground = day ? (/snow/.test(c) ? "#eef3f7" : "#7fae5a") : "#1e2b22", hill = day ? (/snow/.test(c) ? "#dde6ee" : "#9cc46b") : "#243426";
    s += `<path d="M0 250 Q180 190 360 230 T720 220 T960 210 L960 320 L0 320Z" fill="${hill}"/>
      <path d="M0 285 Q240 250 480 275 T960 265 L960 320 L0 320Z" fill="${ground}"/>
      <g stroke="${day ? "#5d7d3c" : "#2f4a33"}" stroke-width="3" opacity=".8">${[...Array(9)].map((_, i) => `<line x1="${60 + i * 26}" y1="${242 - i * 2}" x2="${60 + i * 26}" y2="${262 - i * 2}"/>`).join("")}</g>
      <g transform="translate(600 190)"><rect x="0" y="20" width="90" height="60" fill="${day ? "#f3ede2" : "#3b3a46"}"/><path d="M-8 24 L45 -14 L98 24Z" fill="#b5433a"/>
        <rect x="14" y="36" width="18" height="16" fill="${day ? "#5d7d99" : "#ffd56b"}"/><rect x="58" y="36" width="18" height="16" fill="${day ? "#5d7d99" : "#ffd56b"}"/><rect x="38" y="50" width="16" height="30" fill="#6b4a33"/>
        <line x1="45" y1="-14" x2="45" y2="-44" stroke="#444" stroke-width="2.5"/>
        <g transform="translate(45 -44) rotate(${D.wb != null ? D.wb + 180 - 90 : 0})"><g class="vane"><path d="M-22 0 L18 0" stroke="#333" stroke-width="2.5"/><path d="M18 -6 L28 0 L18 6Z" fill="#333"/><path d="M-22 -9 L-12 0 L-22 9Z" fill="#c33"/></g></g>
        <text x="45" y="-50" text-anchor="middle" font-size="11" font-weight="700" fill="#333">N</text></g>`;
    s += `</g>`;
    return s;
  }

  _frog(D, lvl) {
    const wl = D.warns[0] ? D.warns[0].level : 0;
    /* Plus: Schwitzen nur bei Hitze (ab 30 °C, am Haus gemessen, sonst Wetter-Entität) oder bei einer DWD-Hitzewarnung */
    const tNow = D.out ?? D.t, heat = tNow != null && tNow >= 30, heatWarn = D.warns.some(w => /HITZE|HEAT/i.test(String(w.event || "")));
    const sweatN = Math.max(heat ? (tNow >= 35 ? 3 : 2) : 0, heatWarn ? (wl >= 2 ? 3 : 1) : 0);
    /* Plus: mit Radar spannt der Frosch den Schirm, sobald in ≤ 30 min Niederschlag kommt (genauer als die Wetterlage) */
    const t = D.t ?? 10, rainy = D.rr ? !!(D.rr.start && D.rr.inMin <= 30) : wet(D.c), cold = t < 5, hot = t > 22 && D.day && ["sunny", "partlycloudy"].includes(D.c), windy = D.ws >= 30, night = !D.day;
    const green = "#56b03b", dark = "#3f8a2a", belly = "#d9ef9b";
    let g = "";
    // Leiter (Wetterfrosch-Klassiker!)
    g += `<g transform="translate(0 0)" stroke="#a87d4f" stroke-width="9" stroke-linecap="round"><line x1="-70" y1="0" x2="-48" y2="-150"/><line x1="70" y1="0" x2="48" y2="-150"/>
      <line x1="-48" y1="-150" x2="48" y2="-150"/></g>
      <g fill="#c49a68">${[0, 1, 2, 3].map(k => `<rect x="${-66 + k * 3}" y="${-12 - k * 45}" width="${132 - k * 6}" height="12" rx="4"/>`).join("")}</g>
      <g data-idx="1" style="cursor:pointer"><rect x="-130" y="20" width="260" height="30" rx="15" style="fill:var(--card);stroke:var(--cardLine)" stroke-width="2"/><text x="0" y="41" text-anchor="middle" class="idx">${S().index} ${lvl}/3 ⓘ</text></g>`;
    // Frosch auf Sprosse lvl
    g += `<g class="frog" style="transform:translateY(${-12 - lvl * 45}px)"><g class="${wl >= 2 ? "panic" : ""}">`;
    // Beine & Füße
    g += `<g fill="${green}"><path d="M-46 -6 Q-60 -70 -20 -96 L-4 -90 Q-24 -60 -24 -6Z"/><path d="M46 -6 Q60 -70 20 -96 L4 -90 Q24 -60 24 -6Z"/></g>`;
    /* Plus: bei Regen rote Gummistiefel statt Schwimmzehen */
    if (rainy) g += `<g stroke="#7a1512" stroke-width="2.5" stroke-linejoin="round">
        <path d="M-48 -46 L-22 -46 L-21 -6 Q-21 1 -29 1 L-66 1 Q-73 1 -71 -7 Q-68 -15 -50 -18Z" fill="#c62828"/><path d="M48 -46 L22 -46 L21 -6 Q21 1 29 1 L66 1 Q73 1 71 -7 Q68 -15 50 -18Z" fill="#c62828"/></g>
      <g fill="#e57373"><rect x="-50" y="-48" width="30" height="7" rx="3"/><rect x="20" y="-48" width="30" height="7" rx="3"/></g>
      <g fill="#3a1010"><rect x="-72" y="-2" width="51" height="5" rx="2"/><rect x="21" y="-2" width="51" height="5" rx="2"/></g>
      <path d="M-62 -10 Q-56 -14 -50 -12" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/><path d="M62 -10 Q56 -14 50 -12" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/>`;
    else g += `<g fill="#f0a23b">${[-54, -40, -26, 26, 40, 54].map(x => `<circle cx="${x}" cy="-4" r="7"/>`).join("")}</g>`;
    /* Plus: bei Regen gelber Regenmantel (länger, Knebelknöpfe, Taschen) statt Tweed-Jacke; Hemd und Fliege bleiben sichtbar */
    const sleeve = rainy ? "#f2c21b" : "#8a6a4a";
    if (rainy) g += `<path d="M-76 -62 Q-82 -200 -40 -232 L40 -232 Q82 -200 76 -62 Q0 -48 -76 -62Z" fill="#f6c823" stroke="#c9970f" stroke-width="3"/>
      <path d="M-26 -232 L0 -150 L26 -232Z" fill="#f6f6f2"/><path d="M-26 -232 L-4 -164 L-38 -210Z M26 -232 L4 -164 L38 -210Z" fill="#e0ac12" stroke="#c9970f" stroke-width="2"/>
      <line x1="0" y1="-150" x2="0" y2="-56" stroke="#c9970f" stroke-width="3"/>
      <g fill="#6b4a1e">${[-132, -108, -84].map(y => `<rect x="-11" y="${y}" width="16" height="5" rx="2.5"/>`).join("")}</g>
      <g fill="none" stroke="#c9970f" stroke-width="3"><path d="M-62 -110 L-30 -110 L-30 -92 L-62 -92Z"/><path d="M30 -110 L62 -110 L62 -92 L30 -92Z"/></g>
      <path d="M-70 -150 Q-74 -110 -70 -70" stroke="#fff" stroke-width="5" fill="none" opacity=".3" stroke-linecap="round"/>
      <g class="${windy ? "flap" : ""}"><path d="M0 -222 L-22 -234 L-22 -208Z M0 -222 L22 -234 L22 -208Z" fill="#d0312d"/><circle cy="-222" r="6" fill="#a8241f"/></g>`;
    // Jacke (Tweed) + Hemd + Fliege
    else g += `<path d="M-70 -90 Q-78 -200 -40 -232 L40 -232 Q78 -200 70 -90 Q0 -76 -70 -90Z" fill="#8a6a4a"/>
      <path d="M-70 -90 Q-78 -200 -40 -232 L40 -232 Q78 -200 70 -90 Q0 -76 -70 -90Z" fill="url(#tweed)"/>
      <path d="M-26 -232 L0 -150 L26 -232Z" fill="#f6f6f2"/><path d="M-26 -232 L-6 -170 L-34 -212Z M26 -232 L6 -170 L34 -212Z" fill="#6e5238"/>
      <g class="${windy ? "flap" : ""}"><path d="M0 -222 L-22 -234 L-22 -208Z M0 -222 L22 -234 L22 -208Z" fill="#d0312d"/><circle cy="-222" r="6" fill="#a8241f"/></g>
      <circle cx="-10" cy="-130" r="4" fill="#5a4330"/><circle cx="-10" cy="-108" r="4" fill="#5a4330"/>`;
    // Schal
    if (cold) g += `<path d="M-44 -236 Q0 -214 44 -236 L46 -220 Q0 -196 -46 -220Z" fill="#2f6fb5"/><path d="M24 -222 L36 -160 L18 -158 L12 -216Z" fill="#2f6fb5"/><g stroke="#fff" stroke-width="3"><line x1="22" y1="-180" x2="34" y2="-182"/><line x1="20" y1="-168" x2="34" y2="-170"/></g>`;
    // linker Arm mit Moderationskarten
    g += `<path d="M-62 -200 Q-110 -170 -96 -120" fill="none" stroke="${sleeve}" stroke-width="26" stroke-linecap="round"/>
      <g transform="translate(-100 -128) rotate(-14)">${D.flt && D.flt.length
        /* Plus: Datenquelle ausgefallen → doppelt so große rote STÖRUNG-Karte, hat Vorrang vor allen anderen Karten; antippen = Art der Störung */
        ? `<g data-fault="1" style="cursor:pointer"><rect x="-58" y="-84" width="120" height="88" rx="7" fill="#d0312d" stroke="#7a1512" stroke-width="3"/>
          <text x="2" y="-44" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" textLength="104" lengthAdjust="spacingAndGlyphs">${S().flt.card}</text>
          <text x="2" y="-18" text-anchor="middle" font-size="14" font-weight="700" fill="#ffe1df">${S().flt.n(D.flt.length)}</text></g>`
        : wl >= 1
        /* lokal: bei DWD-Warnung Karte in Warnfarbe mit Warnwort (wie Schiedsrichterkarte) */
        ? `<rect x="-28" y="-40" width="60" height="44" rx="4" fill="${WCOL[wl]}" stroke="rgba(0,0,0,.25)"/><text x="2" y="-13" text-anchor="middle" font-size="11" font-weight="900" fill="${wl === 1 ? "#1c2233" : "#fff"}" textLength="${Math.min(52, String(D.warns[0].event || "").length * 7.5)}" lengthAdjust="spacingAndGlyphs">${esc(String(D.warns[0].event || "!").toUpperCase())}</text>`
        /* Plus: Blitze im Umkreis von 50 km → gelbe Karte mit Blitz */
        : D.lt
        ? `<rect x="-28" y="-40" width="60" height="44" rx="4" fill="#ffd34d" stroke="#1c2233" stroke-width="2"/><path d="M6 -36 L-8 -16 L1 -16 L-4 -2 L12 -22 L3 -22 L8 -36Z" fill="#1c2233"/>`
        /* Plus: Polarlicht sichtbar möglich (Kp ab 6) in der kommenden Nacht → grün-violette Karte */
        : D.au && D.au.nights[0] && D.au.nights[0].lvl >= 2 && D.au.nights[0].from - Date.now() < 24 * 36e5
        ? `<rect x="-28" y="-40" width="60" height="44" rx="4" fill="#123d33" stroke="#7cffb2" stroke-width="2"/><rect x="-26" y="-12" width="56" height="14" fill="#7c4dff" opacity=".55"/><text x="2" y="-18" text-anchor="middle" font-size="11" font-weight="900" fill="#7cffb2" textLength="52" lengthAdjust="spacingAndGlyphs">${S().au.hand}</text>`
        : `<rect x="-20" y="-28" width="44" height="32" rx="3" fill="#fffbe8" stroke="#d8cfa8"/><g stroke="#9aa" stroke-width="2"><line x1="-14" y1="-18" x2="16" y2="-18"/><line x1="-14" y1="-10" x2="10" y2="-10"/></g>`}</g>
      <circle cx="-96" cy="-116" r="13" fill="${green}"/>`;
    // rechter Arm: Zeigestock oder Schirm
    if (rainy) g += `<path d="M60 -200 Q96 -230 92 -290" fill="none" stroke="${sleeve}" stroke-width="26" stroke-linecap="round"/><circle cx="92" cy="-292" r="13" fill="${green}"/>
      <g transform="translate(92 -300) scale(1.1)"><line x1="0" y1="10" x2="0" y2="-150" stroke="#333" stroke-width="5"/>
      ${/* Plus: „Bowbrella“ – Regenbogenschirm, 6 Bahnen von der Spitze aus, 10 % größer */ ""}
      <clipPath id="bowclip"><path d="M-130 -110 Q0 -230 130 -110 Q98 -128 66 -110 Q33 -128 0 -110 Q-33 -128 -66 -110 Q-98 -128 -130 -110Z"/></clipPath>
      <g clip-path="url(#bowclip)">${["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"].map((c, i) => `<path d="M0 -175 L${-400 + i * 133.4} -20 L${-400 + (i + 1) * 133.4} -20Z" fill="${c}" stroke="${c}" stroke-width="1"/>`).join("")}</g>
      <path d="M-130 -110 Q0 -230 130 -110 Q98 -128 66 -110 Q33 -128 0 -110 Q-33 -128 -66 -110 Q-98 -128 -130 -110Z" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
      <path d="M-66 -110 Q-33 -128 0 -110 Q0 -200 0 -170 Q-40 -170 -66 -110Z" fill="#fff" opacity=".2"/><circle cx="0" cy="-172" r="5" fill="#333"/></g>`;
    /* Plus: ab 30 °C Eis in der Hand statt Zeigestock */
    else if (heat) g += `<path d="M60 -200 Q112 -214 140 -246" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/>
      <g transform="translate(146 -252) scale(1.35)"><path d="M-15 -14 L15 -14 L0 26Z" fill="#d9a35b" stroke="#b07a35" stroke-width="1.5"/>
        <g stroke="#b07a35" stroke-width="1.2" opacity=".8"><line x1="-9" y1="-14" x2="5" y2="12"/><line x1="1" y1="-14" x2="10" y2="2"/><line x1="9" y1="-14" x2="-5" y2="12"/><line x1="-1" y1="-14" x2="-10" y2="2"/></g>
        <circle cx="0" cy="-22" r="14" fill="#ff8fb1"/><circle cx="2" cy="-40" r="12" fill="#fff3c4"/><circle cx="-5" cy="-44" r="3" fill="#fff" opacity=".8"/>
        <path d="M9 -14 q3 8 0 12 q-3 -4 0 -12Z" fill="#ff8fb1"/><circle cx="2" cy="-52" r="3.5" fill="#d0312d"/></g>
      <circle cx="146" cy="-246" r="13" fill="${green}"/>`;
    /* Plus: hochkant hängt die Videowand über dem Frosch – Arm hoch, Stab nach oben auf die Wand (Spitze bleibt bei jeder Leitersprosse an der Wand) */
    else if (this._P) { const ty = -635 + lvl * 45;
      g += `<g class="point"><path d="M60 -200 Q130 -225 150 -296" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/><circle cx="152" cy="-302" r="13" fill="${green}"/>
      <line x1="154" y1="-306" x2="270" y2="${ty}" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/><circle cx="270" cy="${ty}" r="6" fill="#d0312d"/></g>`; }
    else g += `<g class="point"><path d="M60 -200 Q120 -230 160 -250" fill="none" stroke="#8a6a4a" stroke-width="26" stroke-linecap="round"/><circle cx="166" cy="-252" r="13" fill="${green}"/>
      <line x1="168" y1="-254" x2="330" y2="-330" stroke="#4a3a2a" stroke-width="5" stroke-linecap="round"/><circle cx="330" cy="-330" r="6" fill="#d0312d"/></g>`;
    // Kopf
    g += `<g class="head"><ellipse cx="0" cy="-290" rx="96" ry="66" fill="${green}"/><ellipse cx="0" cy="-262" rx="70" ry="32" fill="${belly}"/>
      <g fill="${dark}" opacity=".55"><circle cx="-60" cy="-300" r="7"/><circle cx="66" cy="-284" r="5"/><circle cx="-30" cy="-326" r="5"/><circle cx="40" cy="-322" r="6"/></g>
      <circle cx="-50" cy="-344" r="36" fill="${green}"/><circle cx="50" cy="-344" r="36" fill="${green}"/>
      <circle cx="-50" cy="-348" r="27" fill="#fff"/><circle cx="50" cy="-348" r="27" fill="#fff"/>
      <circle cx="-44" cy="-346" r="14" fill="#e0a92a"/><circle cx="56" cy="-346" r="14" fill="#e0a92a"/>
      <circle cx="-44" cy="-346" r="8" fill="#111"/><circle cx="56" cy="-346" r="8" fill="#111"/><circle cx="-41" cy="-350" r="3" fill="#fff"/><circle cx="59" cy="-350" r="3" fill="#fff"/>
      <g class="lid"><path d="M-78 -352 A28 28 0 0 1 -22 -352 L-22 ${night ? -340 : -376} L-78 ${night ? -340 : -376}Z" fill="${green}"/><path d="M22 -352 A28 28 0 0 1 78 -352 L78 ${night ? -340 : -376} L22 ${night ? -340 : -376}Z" fill="${green}"/></g>
      <g transform="rotate(-4 0 -348)" fill="none" stroke="#222" stroke-width="5"><circle cx="-50" cy="-348" r="31"/><circle cx="50" cy="-348" r="31"/><path d="M-19 -350 Q0 -362 19 -350"/></g>
      ${hot ? `<g transform="rotate(-4 0 -348)"><circle cx="-50" cy="-348" r="29" fill="#111" opacity=".8"/><circle cx="50" cy="-348" r="29" fill="#111" opacity=".8"/></g>` : ""}
      <path d="M-54 -268 Q0 ${rainy || D.c === "fog" ? -258 : -238} 54 -268" fill="none" stroke="#24561a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-66" cy="-262" r="10" fill="#f39a8a" opacity=".55"/><circle cx="66" cy="-262" r="10" fill="#f39a8a" opacity=".55"/>`;
    if (cold) g += `<path d="M-74 -372 Q0 -440 74 -372 Z" fill="#d0312d"/><rect x="-80" y="-382" width="160" height="18" rx="9" fill="#fff"/><circle cx="0" cy="-424" r="14" fill="#fff"/>`;
    else if (night) g += `<path d="M-70 -372 Q-10 -440 80 -420 Q30 -400 70 -372Z" fill="#3d4f9a"/><circle cx="84" cy="-420" r="10" fill="#fff"/>`;
    else if (windy) g += `<g class="hatfly"><rect x="-40" y="-400" width="80" height="34" rx="6" fill="#333"/><rect x="-60" y="-372" width="120" height="10" rx="5" fill="#333"/></g>`;
    if (sweatN) g += `<g fill="#9fd8ff">${[[-112, -330], [104, -350], [-100, -280]].slice(0, sweatN).map(([x, y], i) => `<path class="sweat" style="animation-delay:${-i * .5}s" d="M${x} ${y} q-8 14 0 18 q8 -4 0 -18Z"/>`).join("")}</g>`;
    if (wl >= 2) g += `<text x="0" y="-460" text-anchor="middle" font-size="64" font-weight="900" fill="${WCOL[wl]}" class="excl">!!</text>`;
    g += `</g></g></g>`;
    return g;
  }

  _hourlyPanel(D) {
    const H = D.hourly; if (!H.length) return `<text x="20" y="120" class="pl">${S().loading}</text>`;
    const W = 560, top = 60, ph = 120, ts = H.map(x => x.temperature), lo = Math.floor(Math.min(...ts) - 1), hi = Math.ceil(Math.max(...ts) + 1);
    const X = i => 30 + i * (W - 50) / (H.length - 1), Y = v => top + (1 - (v - lo) / (hi - lo || 1)) * ph;
    let s = "", path = "", maxP = Math.max(2, ...H.map(x => x.precipitation || 0));
    H.forEach((x, i) => { const p = x.precipitation || 0; if (p > 0) s += `<rect x="${X(i) - 8}" y="${top + ph + 50 - p / maxP * 50}" width="16" height="${p / maxP * 50}" rx="3" fill="#4aa8ff" opacity=".8"/>`;
      path += `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(x.temperature).toFixed(1)} `; });
    s += `<path d="${path} L${X(H.length - 1)} ${top + ph} L${X(0)} ${top + ph}Z" fill="url(#tempG)" opacity=".5"/><path d="${path}" fill="none" stroke="#f28c28" stroke-width="4" stroke-linejoin="round"/>`;
    H.forEach((x, i) => { if (i % 3) return; const d = new Date(x.datetime);
      s += `<g transform="translate(${X(i)} ${top - 22})">${icon(x.condition, .8)}</g><circle cx="${X(i)}" cy="${Y(x.temperature)}" r="4.5" fill="#f28c28" stroke="#fff" stroke-width="2"/>
        <text x="${X(i)}" y="${Y(x.temperature) - 10}" text-anchor="middle" class="pv">${fT0(x.temperature)}°</text>
        <text x="${X(i)}" y="${top + ph + 72}" text-anchor="middle" class="pl">${hourLbl(d)}</text>`; });
    /* Plus: links auf Höhe der Regensumme die Luftqualität der nächsten 24 h – nur wenn dort keine Regenbalken stehen */
    const q = this._aq(), A = S().aq, busy = H.some((x, i) => (x.precipitation || 0) > 0 && X(i) < 360);
    if (q && q.max24 && !busy) s += `<g transform="translate(20 ${top + ph + 46})"><circle cx="6" cy="-6" r="6" fill="${AQC[q.lvl24]}" stroke="rgba(0,0,0,.2)"/>
      <text x="18" y="0" class="pl rn">${A.line}: ${A.lvl[q.lvl24]} (${A.max} ${q.max24.v})</text></g>`;
    return s + `<text x="${W - 10}" y="${top + ph + 46}" text-anchor="end" class="pl rn">${S().rain}: ${fR(D.rain24)} ${UN.r}/24 h</text>`;
  }
  _dailyPanel(D) {
    const d = D.daily; if (!d.length) return `<text x="20" y="120" class="pl">${S().loading}</text>`;
    const days = d.slice(0, 5), w = 72; let s = "";
    const lo = Math.min(...days.map(x => x.templow ?? x.temperature)), hi = Math.max(...days.map(x => x.temperature));
    days.forEach((x, i) => { const cx = 40 + i * w, dt = new Date(x.datetime), nm = i === 0 ? S().today : dt.toLocaleDateString(LOC, { weekday: "short" });
      const y1 = 128 + (1 - ((x.temperature - lo) / (hi - lo || 1))) * 56, y2 = 128 + (1 - (((x.templow ?? x.temperature) - lo) / (hi - lo || 1))) * 56;
      s += `<text x="${cx}" y="40" text-anchor="middle" class="pd">${esc(nm)}</text><g transform="translate(${cx} 70)">${icon(x.condition, 1)}</g>
        <rect x="${cx - 5}" y="${y1}" width="10" height="${Math.max(6, y2 - y1)}" rx="5" fill="url(#barG)"/>
        <text x="${cx}" y="${y1 - 8}" text-anchor="middle" class="pv">${fT0(x.temperature)}°</text>
        <text x="${cx}" y="${y2 + 26}" text-anchor="middle" class="pl">${fT0(x.templow)}°</text>
        <text x="${cx}" y="236" text-anchor="middle" class="pl rn">${x.precipitation ? fR(x.precipitation) + " " + UN.r : "–"}</text>`; });
    return s;
  }
  _gauges(D) {
    const gW = 260, X = S(); let s = "";
    const box = (i, title, inner, sub) => `<g transform="translate(${this._gpos(i).join(" ")})"><rect x="0" y="0" width="${gW - 14}" height="96" rx="14" class="gbox"/>
      <text x="14" y="22" class="gt">${title}</text>${inner}<text x="14" y="86" class="gs">${sub}</text></g>`;
    // Wind
    const bf = beaufort(D.ws || 0), dirTxt = D.wb != null ? dir16(D.wb) : "–";
    const pwOk = !!this._src("pw");
    s += (pwOk ? `<g data-tile="wind" class="tile">` : "<g>") + box(0, X.g.wind, `<g transform="translate(206 46)"><circle r="30" class="dial"/>${X.compass.map((n, k) => `<text x="${Math.sin(k * Math.PI / 2) * 24}" y="${-Math.cos(k * Math.PI / 2) * 24 + 4}" text-anchor="middle" class="tiny">${n}</text>`).join("")}
      <g transform="rotate(${(D.wb ?? 0) + 180})"><path d="M0 -30 L7 6 L0 0 L-7 6Z" fill="#ff6b4a"/></g></g>
      <text x="14" y="60" class="gv">${fW(D.ws)}<tspan class="gu"> ${UN.w}</tspan></text>`, `${X.from} ${dirTxt} · ${bf} Bft · 2 m ≈ ${fW((D.ws || 0) * (+this._c.wind_2m_factor || 0.5))} ${UN.w}`) + "</g>";
    // Luftdruck
    const dp = D.p != null && D.p3 != null ? D.p - D.p3 : null, arrow = dp == null ? "" : dp > .7 ? "↗" : dp < -.7 ? "↘" : "→";
    /* Plus: Skala ist ein Halbkreis (T = −90°, H = +90°), 978 … 1048 hPa füllen sie; nur extremere Werte überdrehen (höchstens ±120°) */
    const pa = D.p != null ? Math.max(-120, Math.min(120, (D.p - 1013) * 90 / 35)) : 0;
    s += (pwOk ? `<g data-tile="press" class="tile">` : "<g>") + box(1, X.g.press, `<g transform="translate(200 60)"><path d="M-30 0 A30 30 0 1 1 30 0" class="dial" fill="none"/><text x="-30" y="16" class="tiny" text-anchor="middle">${X.lowHi[0]}</text><text x="30" y="16" class="tiny" text-anchor="middle">${X.lowHi[1]}</text>
      <g transform="rotate(${pa})"><line x1="0" y1="0" x2="0" y2="-26" stroke="#d9481c" stroke-width="3" stroke-linecap="round"/></g><circle r="4" fill="#d9481c"/></g>
      <text x="14" y="60" class="gv" style="${(fP(D.p) + UN.p).length > 8 ? "font-size:27px" : ""}">${fP(D.p)}<tspan class="gu"> ${UN.p} ${arrow}</tspan></text>`, dp == null ? X.trendWait : `${dp >= 0 ? "+" : "−"}${fPd(Math.abs(dp))} ${UN.p} ${X.inH} · ${D.p > 1020 ? X.high : D.p < 1005 ? X.low : X.normal}`) + "</g>";
    // Feuchte/Taupunkt
    /* Plus: antippen = Verdunstung & Luftfeuchte 72 h zurück / voraus (Open-Meteo) */
    s += (this._c.open_meteo !== false ? `<g data-tile="evap" class="tile">` : "<g>") + box(2, X.g.hum, `<g transform="translate(196 22)"><path d="M0 0 C14 22 22 34 22 46 A22 22 0 0 1 -22 46 C-22 34 -14 22 0 0Z" fill="none" stroke="#4aa8ff" stroke-width="3"/>
      <clipPath id="dropC"><path d="M0 0 C14 22 22 34 22 46 A22 22 0 0 1 -22 46 C-22 34 -14 22 0 0Z"/></clipPath><rect x="-24" y="${68 - (D.hum ?? 0) * .68}" width="48" height="70" fill="#4aa8ff" opacity=".6" clip-path="url(#dropC)"/></g>
      <text x="14" y="60" class="gv">${f0(D.hum)}<tspan class="gu"> %</tspan></text>`, `${X.dew} ${fT(D.dew)} ${UN.t}${D.dew != null && D.t != null && D.dew < 0 && D.t < 3 ? " · " + X.icy : ""}`) + "</g>";
    // UV & Wolken
    /* lokal: UV-Verlauf der nächsten 12 Stunden (Balken je Stunde) statt Füllstandsanzeige.
       Mit `uv_sensor` (REST-Sensor Open-Meteo, Attribute time[] + uv_index[]) kommen aktueller Wert und Verlauf
       mit Bewölkung von dort; fehlen die Daten, gilt weiter Met.no (UV bei klarem Himmel). */
    let uv = D.uv ?? 0, uvH = D.hourly.slice(0, 12).map(x => x.uv_index), uvT0 = D.hourly[0] ? new Date(D.hourly[0].datetime) : null, uvOM = false;
    const us = this._src("uv"), oa = us && us.a;
    if (oa && Array.isArray(oa.time) && Array.isArray(oa.uv_index)) {
      const idx = oa.time.findIndex(t => t * 1000 > Date.now() - 36e5), cur = us.cur;
      if (idx >= 0 && cur != null) { uv = cur; uvH = oa.uv_index.slice(idx, idx + 12); uvT0 = new Date(oa.time[idx] * 1000); uvOM = true; }
    }
    const uvCol = v => v < 3 ? "#5cc85c" : v < 6 ? "#f2d13b" : v < 8 ? "#f28c28" : v < 11 ? "#e53935" : "#8e24aa";
    const uvMax = Math.max(2, ...uvH.filter(v => v != null));
    const uvBars = uvH.length && uvT0 ? uvH.map((v, k) => { const h = v ? Math.max(3, v / uvMax * 32) : 2;
      return `<rect x="${k * 8}" y="${32 - h}" width="6" height="${h}" rx="1.5" style="fill:${v ? uvCol(v) : "var(--track)"}"/>`; }).join("")
      + `<text x="0" y="43" class="tiny">${hourLbl(uvT0)}</text><text x="${uvH.length * 8 - 2}" y="43" text-anchor="end" class="tiny">+${uvH.length} h</text>` : "";
    s += (uvOM ? `<g data-tile="uv" class="tile">` : "<g>") + box(3, uvOM ? X.uvCloud : X.g.uv, `<g transform="translate(142 28)">${uvBars}</g>
      <text x="14" y="60" class="gv">${f1(uv)}<tspan class="gu"> UV</tspan></text>`, `${X.clouds} ${f0(D.cc)} % · ${uv < 3 ? X.uvLow : X.uvHigh}`) + "</g>";
    // Sonne
    const now = Date.now(), r = D.st.rise.getTime(), st = D.st.set.getTime(), fr = Math.max(0, Math.min(1, (now - r) / (st - r)));
    const ang = Math.PI * (1 - fr), sx = 200 + Math.cos(ang) * 40, sy = 66 - Math.sin(ang) * 40;
    /* Plus: antippen = Globalstrahlung & Sichtweite 72 h zurück / voraus (Open-Meteo) */
    s += (this._c.open_meteo !== false ? `<g data-tile="sunv" class="tile">` : "<g>") + box(4, X.g.sun, `<path d="M160 66 A40 40 0 0 1 240 66" fill="none" stroke="#dcb48a" stroke-width="3" stroke-dasharray="4 5"/><line x1="152" y1="66" x2="248" y2="66" stroke="#dcb48a" stroke-width="2"/>
      ${now > r && now < st ? `<circle cx="${sx}" cy="${sy}" r="8" fill="#f5b81c" stroke="#e08a1c" stroke-width="2"/>` : ""}
      <text x="14" y="50" class="gm">↑ ${hm(D.st.rise)}</text><text x="14" y="72" class="gm">↓ ${hm(D.st.set)}</text>`,
      `${Math.floor(D.dl / 60)} h ${Math.round(D.dl % 60)} min ${X.daylight} · ${D.dlDiff < 0 ? "−" : "+"}${f1(Math.abs(D.dlDiff))} min`) + "</g>";
    // Mond
    const m = D.moon, k = m.ill, rx = Math.abs(1 - 2 * k) * 24;
    /* Plus: Polarlicht – erst ab Kp 5,5 eigene Zeile statt Mondphase; Klick = Kp-Grafik */
    const A = D.au, an = A && (A.demo ? A.nights[0] : A.nights.find(n => n.kmax >= 5.5));
    const mTitle = X.g.moon;
    /* Zeile kurz halten (Kachel ~230 px): Wochentag abgekürzt, bei Überlänge ohne das Wort „Polarlicht“ (🌌 bleibt) */
    let auTxt = an && `${A.demo ? "SIM" : X.au.short} ${this._auNight(an, true)}: Kp ${num(an.kmax, 1)}`;
    if (auTxt && auTxt.length > 30) auTxt = `${cap(this._auNight(an, true))}: Kp ${num(an.kmax, 1)}`;
    const mSub = an ? `<tspan style="fill:${ACOL[Math.max(2, an.lvl)]};font-weight:700">🌌 ${esc(auTxt)}</tspan>`
      : `${m.name} · ${X.fullIn} ${Math.round(m.toFull)} ${X.dayAbbr}`;
    s += (A ? `<g data-tile="aurora" class="tile">` : "<g>") + box(5, mTitle, `<g transform="translate(212 44) scale(.85)"><circle r="24" fill="#e9dccb" stroke="#d8c3a8" stroke-width="1.5"/>
      <path d="M0 -24 A24 24 0 0 ${m.waxing ? 1 : 0} 0 24 A${rx} 24 0 0 ${k > .5 ? (m.waxing ? 1 : 0) : (m.waxing ? 0 : 1)} 0 -24Z" fill="#f2c14e"/></g>
      <text x="14" y="50" class="gm">↑ ${D.mt.rise ? hm(D.mt.rise) : "–"}</text><text x="14" y="72" class="gm">↓ ${D.mt.set ? hm(D.mt.set) : "–"}</text>
      <text x="104" y="70" style="font-size:28px;font-weight:700;fill:var(--ink)">${Math.round(k * 100)}<tspan class="gu"> %</tspan></text>`, mSub) + "</g>";
    return s;
  }

  _warnChip(D) {
    if (!D.dwd) return "";
    const X = S(), w = D.warns[0], p = D.pre[0];
    if (!w) { const txt = p ? `${X.dwdPre}: ${esc(p.event || X.warning)}` : X.dwdNone;
      /* keine Warnung: grüne Tafel mittig unter der mittleren Studiolampe (x 820) */
      return `<g transform="translate(${p ? 418 : 820 - 125} 34)"><rect width="${p ? 420 : 250}" height="40" rx="8" fill="${p ? "#fff6c4" : "#e3f4e1"}" stroke="${p ? "#e0b400" : "#4caf50"}" stroke-width="2"/>
        <circle cx="20" cy="20" r="7" fill="${p ? "#ffeb3b" : "#4caf50"}"/><text x="36" y="27" font-size="18" font-weight="700" fill="${p ? "#6b5400" : "#2c5e2e"}">${txt}</text></g>`; }
    const dark = w.level === 1;
    return `<g transform="translate(418 34)" class="${w.level >= 2 ? "onair" : ""}"><rect width="520" height="40" rx="8" fill="${WCOL[w.level]}"/>
      <text x="16" y="28" font-size="19" font-weight="800" fill="${dark ? "#1c2233" : "#fff"}">⚠ ${X.dwdLevel} ${w.level}: ${esc((w.event || X.wl[w.level]).toUpperCase())}${D.warns.length > 1 ? ` +${D.warns.length - 1}` : ""}</text></g>`;
  }
  _warnBanner(D) {
    const X = S(), w = D.warns[0]; if (!w) return "";
    const dark = w.level === 1, fg = dark ? "#1c2233" : "#fff";
    const items = D.warns.map(x => `${esc(x.headline)} · ${x.start ? dhm(x.start) : ""} – ${x.end ? dhm(x.end) : ""}${X.oclock} · ${esc(x.desc)}`).join("     ◆     ");
    return `<div class="wban top" style="background:${WCOL[w.level]};color:${fg}"><b style="color:${WCOL[w.level]};background:${fg}">${w.level >= 3 ? X.breaking : X.dwdWarn} · ${X.lvl} ${w.level}</b><span>${items}</span></div>`;
  }

  _render() {
    if (!this._hass || !this.shadowRoot) return;
    /* lokal: offenes Reisewetter-Fenster nicht durch Aktualisierungen überschreiben (Eingabe bliebe sonst nicht erhalten) */
    if (this._pop && this._pop.kind === "trip" && this.shadowRoot.getElementById("tripIn")) return;
    /* Plus: offene Radarkarte nicht durch Aktualisierungen neu aufbauen (Bilder würden flackern); Wechsel per Klick erzwingt es */
    if (!this._rmForce && this._pop && this._pop.kind === "radar" && this._pop.view !== "chart" && this.shadowRoot.querySelector(".rmMap")) return;
    this._rmForce = false;
    /* Scrollposition im Hilfe-Fenster über das Neuzeichnen retten */
    const hs = this.shadowRoot.querySelector(".hscroll"), hsTop = hs ? hs.scrollTop : 0;
    if (hsTop) requestAnimationFrame(() => { const n = this.shadowRoot.querySelector(".hscroll"); if (n) n.scrollTop = hsTop; });
    this._setLang();
    const X = S();
    if (!this._wid || !this._hass.states[this._wid]) {
      this.shadowRoot.innerHTML = `<ha-card style="padding:16px">🐸 <b>Wetterfrosch TV:</b> ${X.noWeather}${this._c.weather ? ` (${esc(this._c.weather)})` : ""}. ${X.pickWeather}</ha-card>`;
      return;
    }
    this._P = this._wantP();
    const D = this._data(), lvl = this._level(D), lmode = this._lightMode()[0];
    /* NINA-Warnungen (ohne DWD) ersetzen die Videowand */
    const NA = this._nina(), NW = NA.filter(w => !w.pre); this._ninaCnt = NW.length;
    /* Laufschriften in der Kopfzeile: DWD-Warnung und/oder Polarlicht (beides → Wechsel alle 10 s) */
    /* Plus: Kopfzeile – DWD-Warnung, Gewitter, Regen, Polarlicht, Sternschnuppen. Ein Ereignis = Laufschrift;
       mehrere = kurze Schilder nebeneinander, Maus darauf oder Antippen zeigt darunter die jeweilige Laufschrift */
    const EV = this._events(D);
    if (this._evSel && !EV.some(e => e.key === this._evSel)) this._evSel = null;
    const shown = this._evHov || this._evSel, t0 = (this._evT0 || {})[shown] || Date.now();
    const wBan = EV.length === 1 ? EV[0].ban : EV.length ? `<div class="evrow">${EV.map(e => `<div class="evi${shown === e.key ? " sel" : ""}" data-k="${e.key}">
        <span class="evc" data-ev="${e.key}" style="background:${e.bg};color:${e.fg}">${esc(e.short)}</span>${shown === e.key ? e.ban.replace("<span>", `<span style="animation-delay:${-((Date.now() - t0) % (/class="wban top (aur|met)/.test(e.ban) ? 60000 : 45000))}ms">`) : ""}</div>`).join("")}</div>` : "", aBan = "";
    const sc = this._scrCond(D), cond = X.cond[sc] || sc, td = D.today, tk = X.tk;
    const ticker = [...D.warns.map(w => `⚠ ${esc(w.headline)} ${tk.until} ${w.end ? dhm(w.end) : "?"}${X.oclock}`), `☀ ${tk.sunrise} ${hm(D.st.rise)} · ${tk.sunset} ${hm(D.st.set)}`,
      D.out != null ? `🌡 ${tk.measured}: ${fT(D.out)} ${UN.t}` : "",
      D.extra != null ? `🏠 ${esc(D.extraName)}: ${fT(D.extra)} ${UN.t}` : "", D.pv != null ? `🔆 ${tk.pv}: ${D.pv >= 1000 ? f1(D.pv / 1000) + " kW" : f0(D.pv) + " W"}` : "",
      `💧 ${X.dew} ${fT(D.dew)} ${UN.t} · ${tk.hum} ${f0(D.hum)} %`, `🌙 ${D.moon.name}, ${Math.round(D.moon.ill * 100)} % ${tk.lit}`,
      D.nextRain ? `☂ ${tk.nextRain} ${hm(new Date(D.nextRain.datetime))}${X.oclock}` : `☂ ${tk.noRain}`,
      `🧭 ${tk.wind} ${fW(D.ws)} ${UN.w} ${tk.windFrom} ${D.wb != null ? dirLong(D.wb) : "–"}`, `🐸 ${X.index} ${lvl} ${tk.of} 3 – ${X.idxWords[lvl]}`].filter(Boolean).join("     ·     ");
    /* ---------- Bausteine (quer und hochkant gleich, nur anders angeordnet) ---------- */
    const P = this._P;
    const logo = wBan || aBan ? "" : `<g transform="translate(${P ? 20 : 40} ${P ? 24 : 30})"><rect width="360" height="48" rx="10" fill="#d0312d"/><text x="18" y="33" font-size="27" font-weight="800" letter-spacing="1" fill="#fff" textLength="${L === "de" ? 240 : 236}" lengthAdjust="spacingAndGlyphs">${X.title}</text><rect x="276" y="10" width="72" height="28" rx="6" fill="#fff"/><text x="312" y="31" text-anchor="middle" font-size="20" font-weight="800" fill="#d0312d">TV</text></g>`;
    const chip = wBan || aBan ? "" : P ? `<g transform="translate(-398 66)">${this._warnChip(D)}</g>` : this._warnChip(D);
    const clockX = (P ? PW : SW) - (P ? 20 : 40);
    const clock = `<text id="clock" x="${clockX}" y="${P ? 58 : 66}" text-anchor="end" font-size="34" font-weight="700" style="fill:var(--acc)">${new Date().toLocaleTimeString(LOC)}</text>
        <text x="${clockX}" y="${P ? 84 : 90}" text-anchor="end" font-size="16" style="fill:var(--sub)">${new Date().toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" })} · ${X.yourWeather} ${esc(D.loc)}</text>`;
    const wallIn = `<rect x="-14" y="-14" width="988" height="348" rx="14" fill="#5a3d2b" stroke="#e0a56c" stroke-width="4"/>${NW.length ? this._ninaWall(NW) : `${this._screen(D)}
          <g transform="translate(26 30)"><rect width="400" height="150" rx="16" fill="rgba(255,250,242,.9)"/>
            <text x="20" y="92" font-size="88" font-weight="800" fill="#3b2a1e">${fT(D.t)}°</text>
            <text x="22" y="128" font-size="22" fill="#c8551f" font-weight="700">${esc(cond)}</text>
            <text x="384" y="40" text-anchor="end" font-size="17" fill="#7a5c48">${X.feels} ${fT(D.feel)}°</text>
            <text x="384" y="64" text-anchor="end" font-size="17" font-weight="700" fill="#d9481c">↑ ${fT0(td.temperature)}°</text><text x="384" y="88" text-anchor="end" font-size="17" font-weight="700" fill="#2f7fd0">↓ ${fT0(td.templow)}°</text></g>`}`;
    const p24 = `<rect width="600" height="270" rx="16" class="gbox"/><text x="20" y="32" class="gt">${X.next24}</text><g transform="translate(10 10)">${this._hourlyPanel(D)}</g>`;
    const p5 = `<g data-tile="d5" class="tile"><rect width="364" height="270" rx="16" class="gbox"/><text x="20" y="32" class="gt">${X.trend5}</text><g transform="translate(2 14)">${this._dailyPanel(D)}</g></g>`;
    /* Plus: hochkant Tasse 50 % größer (Maßstab 2,25 statt 1,5) und Tisch doppelt so hoch – Tischfuß endet an derselben Stelle */
    /* hochkant: Tisch um eine Tassenhöhe (36 Einheiten) niedriger als zuvor (Bein 97 → 61), Fuß bleibt bei y 710 */
    const cS = P ? 2.25 : 1.5, legH = P ? 61 : 70, cY = P ? 710 - (10 + 61) * 2.25 : 660;
    const studio = `<g transform="translate(${P ? 540 : 470} ${cY}) scale(${cS})" data-coffee="1" style="cursor:pointer"><rect x="-34" y="-70" width="68" height="${80 + legH}" fill="transparent"/><rect x="-30" y="0" width="60" height="10" fill="#555"/><rect x="-6" y="10" width="12" height="${legH}" fill="#444"/>
          <path d="M-16 -36 L16 -36 L13 0 L-13 0Z" fill="#f4f1ea"/><path d="M16 -28 Q30 -24 16 -12" fill="none" stroke="#f4f1ea" stroke-width="5"/>
          <g transform="translate(0 -18)"><circle r="10" fill="#3f8fd8"/><path d="M-7 -5 q3 -4 7 -2 q2 3 -1 5 q-2 3 -5 1 q-2 -2 -1 -4z M2 1 q4 -2 6 1 q0 4 -3 6 q-3 0 -3 -7z M-8 3 q2 -1 3 2 q-1 2 -3 1z" fill="#6cbf4a"/>
            <ellipse rx="10" ry="4" fill="none" stroke="#fff" stroke-width=".7" opacity=".55"/><ellipse rx="4.5" ry="10" fill="none" stroke="#fff" stroke-width=".7" opacity=".55"/><circle r="10" fill="none" stroke="#2a5d9a" stroke-width="1"/></g>
          <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path class="steam" d="M-6 -42 q-6 -10 0 -20"/><path class="steam" style="animation-delay:-1.4s" d="M6 -42 q6 -10 0 -20"/></g></g>
        <g transform="translate(220 530)"><g class="card1"><rect x="-22" y="-16" width="44" height="32" rx="3" fill="#fffbe8" stroke="#d8cfa8"/><line x1="-14" y1="-6" x2="14" y2="-6" stroke="#9aa" stroke-width="2"/></g></g>
        ${this._lightSwitch()}
        <g transform="translate(280 ${670 - 4})" data-card="1" style="cursor:pointer">${this._frog(D, lvl)}</g>`;
    /* Hochkant: Maße der einzelnen Abschnitte (Bühne 800 breit) */
    const nT = Math.min(6, this._tileList().length), sWall = 760 / 988, s24 = 760 / 600, s5 = 760 / 364, sG = 760 / 506;
    const yWall = 150, yFloor = 1000, y24 = 1070, y5 = y24 + 270 * s24 + 16, yLoc = y5 + 270 * s5 + 16, hasLoc = !!this._src("d2");
    const yGa = yLoc + (hasLoc ? 174 * sG + 16 : 0), yTi = yGa + 308 * sG + 16, PH = Math.ceil(yTi + (nT ? (Math.ceil(nT / 2) * 106 - 10) * sG : 0) + 24 + 44);   /* + 44: Platz für die Quellenzeile */
    this._PH = PH;
    const W = P ? PW : SW, H = P ? PH : SH, floorY = P ? yFloor : 670;
    const lamps = P ? [160, 400, 640] : [260, 820, 1380];
    /* Popup hochkant: verkleinert und dort, wo getippt wurde */
    const popTop = P ? Math.max(20, Math.min(PH - 760, (this._tapY || 300) - 260)) : 0;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}
      .wrap{position:relative;width:100%;overflow:hidden;border-radius:var(--ha-card-border-radius,12px);background:var(--bg)}
      .wrap,.stage{--bg:#fde8cc;--st0:#fff6e6;--st1:#fcd9ad;--st2:#f3b27a;--fl0:#d79a63;--fl1:#a86a3c;--flLine:#9a6036;--beam:#ffffff;--beamO:.55;
        --card:#fffaf2;--cardLine:#efc796;--ink:#3b2a1e;--sub:#7a5c48;--acc:#c8551f;--dial:#fdf1e2;--dialLine:#dcb48a;--tiny:#a0806a;--rain:#2f7fd0;--track:#e3cdb0;--shadow:rgba(140,80,30,.18)}
      .wrap.m-dusk,.stage.m-dusk{--bg:#e9b8a4;--st0:#ffe0c2;--st1:#f0a58c;--st2:#8a5d86;--fl0:#a06b5c;--fl1:#5f4150;--flLine:#4a3040;--beam:#ffd9b8;--beamO:.35;
        --card:#fcefe8;--cardLine:#e2a48e;--ink:#3a2433;--sub:#7d5566;--acc:#c24a45;--dial:#f8e2da;--dialLine:#d39f90;--tiny:#9a7783;--rain:#3a6fc0;--track:#e6c3b8;--shadow:rgba(90,40,60,.22)}
      .wrap.m-night,.stage.m-night{--bg:#0d1226;--st0:#24345e;--st1:#151f3d;--st2:#0a0f22;--fl0:#2b2740;--fl1:#14111f;--flLine:#3d3758;--beam:#a9bbff;--beamO:.14;
        --card:#1c2540;--cardLine:#34406a;--ink:#e9edf9;--sub:#a7b1cf;--acc:#ffb35c;--dial:#26304f;--dialLine:#4b5986;--tiny:#8c97b8;--rain:#7cc0ff;--track:#2f3a5e;--shadow:rgba(0,0,0,.45)}
      .popbox{--card:#fffaf2;--cardLine:#efc796;--ink:#3b2a1e;--sub:#7a5c48;--acc:#c8551f;--dial:#fdf1e2;--dialLine:#dcb48a;--tiny:#a0806a;--rain:#2f7fd0;--track:#e3cdb0}
      .stage{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;font-family:"Trebuchet MS","Segoe UI",Roboto,sans-serif;color:#fff}
      svg{position:absolute;left:0;top:0}
      .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}
      .spin{animation:spin 40s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
      .cl{animation:cl 80s linear infinite}@keyframes cl{from{transform:translateX(-200px)}to{transform:translateX(1160px)}}
      .rain{animation:rain .7s linear infinite}@keyframes rain{to{transform:translate(-40px,460px)}}
      .snow{animation:snow 5s linear infinite}@keyframes snow{0%{transform:translate(0,0)}50%{transform:translate(18px,220px)}100%{transform:translate(-6px,450px)}}
      .flash{opacity:0;animation:fl 6s steps(1) infinite}.flash2{opacity:0;animation:fl2 6s steps(1) infinite}
      @keyframes fl{0%,88%,93%,100%{opacity:0}89%,91%{opacity:1}}@keyframes fl2{0%,88%,93%,100%{opacity:0}89%{opacity:.35}91%{opacity:.2}}
      .fog{animation:fog 22s ease-in-out infinite alternate}@keyframes fog{to{transform:translateX(220px)}}
      .gust{animation:gust 3.2s linear infinite}@keyframes gust{from{transform:translateX(-200px);opacity:0}30%{opacity:.6}to{transform:translateX(1100px);opacity:0}}
      .aurR{animation:aurR 4s ease-in-out infinite alternate}@keyframes aurR{from{opacity:.35}to{opacity:1}}
      .aurS{animation:aurS 14s ease-in-out infinite alternate}@keyframes aurS{from{transform:translateX(-24px) skewX(-3deg)}to{transform:translateX(24px) skewX(3deg)}}
      .vane{animation:vane 3s ease-in-out infinite alternate}@keyframes vane{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
      .frog{transition:transform 2s cubic-bezier(.3,1.6,.5,1)}
      .head{transform-box:fill-box;transform-origin:50% 90%;animation:nod 6s ease-in-out infinite}@keyframes nod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
      .lid{transform-box:fill-box;transform-origin:50% 0;animation:blink 5s infinite}@keyframes blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(2.4)}}
      .point{transform-box:fill-box;transform-origin:0% 100%;animation:pt 4s ease-in-out infinite}@keyframes pt{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
      .flap{transform-box:fill-box;transform-origin:center;animation:flapA .4s ease-in-out infinite alternate}@keyframes flapA{to{transform:skewY(12deg) scaleX(.85)}}
      .hatfly{animation:hat 7s ease-in infinite}@keyframes hat{0%,40%{transform:translate(0,0) rotate(0)}70%{transform:translate(160px,-120px) rotate(40deg);opacity:1}71%,100%{opacity:0;transform:translate(260px,-180px)}}
      .onair{animation:oa 2s steps(1) infinite}@keyframes oa{50%{opacity:.35}}
      .steam{animation:steam 3s ease-out infinite}@keyframes steam{from{transform:translateY(0);opacity:.7}to{transform:translateY(-40px);opacity:0}}
      .card1{animation:drop 23s ease-in infinite}@keyframes drop{0%,80%{transform:translate(0,0) rotate(0);opacity:0}81%{opacity:1}100%{transform:translate(-40px,260px) rotate(-200deg);opacity:0}}
      .idx{font-size:17px;font-weight:700;fill:var(--acc);letter-spacing:.5px}
      .pl{font-size:15px;fill:var(--sub)}.pv{font-size:17px;font-weight:700;fill:var(--ink)}.pd{font-size:17px;font-weight:700;fill:var(--acc)}.rn{fill:var(--rain)}
      .tile{cursor:pointer}.tile:hover .gbox{stroke:#c8551f;stroke-width:3}
      .pop{position:absolute;inset:0;background:rgba(40,25,15,.45);display:flex;align-items:center;justify-content:center;z-index:10}
      .popbox{position:relative;background:#fffaf2;border:3px solid #f2c08a;border-radius:24px;box-shadow:0 16px 48px rgba(0,0,0,.35)}
      .popbox svg{display:block;position:static}
      .popbox.trip{width:1360px;min-height:420px;color:#3b2a1e}
      .popbox.idxbox{width:960px;padding:26px 40px 30px;box-sizing:border-box;color:#3b2a1e;font-size:19px}.idxbox h2{margin:0 0 10px;font-size:30px;font-weight:800}
      .idxbox p{margin:6px 0 16px;color:#5a4636;line-height:1.4}.idxbox table{width:100%;border-collapse:collapse;font-size:19px}
      .idxbox td{padding:9px 10px;border-bottom:1px solid #efdcc2}.idxbox td:first-child{font-weight:700;width:170px}.idxbox td:last-child{text-align:right;font-weight:800;width:90px}
      .idxbox td.pos{color:#2e9e5b}.idxbox td.neg{color:#d0312d}.idxbox tr.sum td{border-bottom:0;border-top:2px solid #c8551f;font-weight:800}
      .idxbox .scale{display:flex;gap:10px;margin-top:18px}.idxbox .scale span{flex:1;text-align:center;padding:8px 6px;border-radius:12px;background:#fdf1e2;border:2px solid #efc796;font-size:16px}
      .plbox td:first-child{width:200px}.plbox td:last-child{text-align:left;width:auto;font-weight:600}.plbox td{text-align:left}.plbox tr.plh td{font-weight:800;color:#c8551f;border-bottom:2px solid #efc796}
      .plbox tr.plh small{display:block;font-size:14px;font-weight:600;color:#7a5c48}.plv{display:inline-block;min-width:170px;padding:6px 12px;border-radius:14px;font-size:17px;font-weight:700}
      .plbox .plnone{background:#eef6ea;border-radius:12px;padding:12px 16px;color:#33691e;font-weight:700}
      .fltbox h2{color:#d0312d}.fltbox td:first-child{width:330px}.fltbox td:last-child{text-align:left;width:auto;font-weight:600}.fltbox small{color:#9a7a64;font-weight:400;font-size:14px}
      .idxbox .scale span.on{background:#c8551f;border-color:#c8551f;color:#fff;font-weight:800}.idxbox .tip{margin-top:16px;font-size:16px;color:#7a5c48}
      .popbox.help{width:1200px;max-height:900px;display:flex;flex-direction:column;padding:26px 28px 26px 40px;box-sizing:border-box;color:#3b2a1e}.popbox.help h2{margin:0 80px 16px 0;font-size:30px;font-weight:800;flex:none}
      .popbox.rmap{width:1360px;padding:22px 32px 16px;box-sizing:border-box;color:#3b2a1e}.rmHead{display:flex;align-items:center;gap:20px;margin:0 70px 12px 0}
      .rmHead h2{margin:0;font-size:28px;font-weight:800;flex:1}.rmTabs{display:flex;gap:8px}
      .rmTabs b{padding:8px 16px;border-radius:20px;border:2px solid #efc796;background:#fdf1e2;color:#3b2a1e;font-size:16px;font-weight:700;cursor:pointer;white-space:nowrap}.rmTabs b.on{background:#c8551f;border-color:#c8551f;color:#fff}
      .rmTabsAbs{position:absolute;right:90px;top:22px}
      .rmMap{position:relative;width:1296px;height:520px;border-radius:14px;overflow:hidden;border:2px solid #efc796;background:#dfe8ee}
      .rmMap img{position:absolute;left:0;top:0;width:100%;height:100%}.rmF{transition:opacity .2s}.rmL{filter:saturate(1.8) drop-shadow(0 0 1.5px #3a2a00) drop-shadow(0 0 1px #3a2a00)}
      .rmPin{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-10px 0 0 -10px;border-radius:50%;background:#d0312d;border:3px solid #fff;box-shadow:0 0 0 2px #d0312d,0 2px 6px rgba(0,0,0,.4)}
      .rmPinL{position:absolute;left:calc(50% + 16px);top:calc(50% - 14px);font-weight:800;font-size:17px;color:#3b2a1e;background:rgba(255,250,242,.9);padding:1px 8px;border-radius:6px}
      .rmTime{position:absolute;left:14px;top:12px;background:rgba(28,34,51,.85);color:#fff;font-size:22px;font-weight:800;padding:6px 14px;border-radius:10px}.rmTime.fc{background:rgba(200,85,31,.92)}
      .rmBar{display:flex;align-items:center;gap:12px;margin-top:12px}.rmPlay{width:44px;height:44px;border-radius:22px;background:#c8551f;color:#fff;font-size:18px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
      .rmSeg{flex:1;display:flex;gap:4px;height:24px}.rmSeg i{flex:1;border-radius:5px;background:#e3cdb0;cursor:pointer;transition:transform .15s}.rmSeg i.fc{background:#f6d2b4}.rmSeg i.now{background:#7a5c48}.rmSeg i.on{background:#c8551f;transform:scaleY(1.35)}
      .rmFoot{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:12px;font-size:12px;color:#7a5c48}
      .rmLeg{display:flex;align-items:center;gap:3px;font-weight:700;white-space:nowrap}.rmLeg b{display:inline-block;width:16px;height:12px;border-radius:2px;margin-left:4px}
      .hscroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 14px 4px 0;scrollbar-width:auto;scrollbar-color:#c8551f #f6e6d2}
      .hscroll::-webkit-scrollbar{width:14px}.hscroll::-webkit-scrollbar-track{background:#f6e6d2;border-radius:7px}.hscroll::-webkit-scrollbar-thumb{background:#c8551f;border-radius:7px;border:3px solid #f6e6d2}
      .helpGrid{display:grid;grid-template-columns:1fr 1fr;gap:16px 40px}.hi{display:flex;gap:14px;align-items:flex-start;font-size:18px;line-height:1.35;color:#5a4636}
      .hi b{color:#3b2a1e;font-size:19px}
      .ninaw{width:960px;height:320px;box-sizing:border-box;padding:16px 26px 12px;border-radius:6px;display:flex;flex-direction:column;gap:8px;overflow:hidden;font-family:inherit;cursor:pointer;
        box-shadow:inset 0 0 0 6px rgba(255,255,255,.25)}
      .ninaw .nh{display:flex;gap:14px;align-items:center;font-size:18px;font-weight:800;letter-spacing:1px}
      .ninaw .nb{padding:4px 12px;border-radius:8px;animation:oa 2s steps(1) infinite}.ninaw .ns{font-weight:600;letter-spacing:0;opacity:.92}.ninaw .nn{margin-left:auto;font-size:16px}
      .ninaw .nt{font-size:34px;font-weight:900;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .ninaw .nm{font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.95}
      .ninaw .nd{font-size:18px;line-height:1.35;flex:1;min-height:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;white-space:pre-line}
      .ninaw .nf{font-size:14px;opacity:.85}.ninaw .nsim{padding:4px 10px;border-radius:8px;background:#7c4dff;color:#fff;letter-spacing:0}
      .popbox.ninapop{max-height:880px;overflow-y:auto}.nwi{margin-bottom:22px}.nwh{display:inline-block;padding:4px 12px;border-radius:8px;font-weight:800;font-size:16px;letter-spacing:1px}
      .nwi h3{margin:10px 0 4px;font-size:24px}.nwi h4{margin:12px 0 2px;font-size:18px}.nwi p{margin:4px 0;font-size:18px;line-height:1.4;white-space:pre-line;color:#5a4636}
      .nwm{font-size:16px;font-weight:700;color:#7a5c48}.nwi a{color:#c8551f;font-weight:700;font-size:17px}
      .simbtn{display:inline-block;margin-top:8px;padding:5px 14px;border-radius:16px;border:2px solid #7c4dff;background:#fff;color:#4b2fa8;font-size:15px;font-weight:700;cursor:pointer}
      .simbtn.on{background:#7c4dff;color:#fff}.simbtn:hover{border-color:#c8551f}.simbtn.busy{opacity:.55;cursor:wait;pointer-events:none}
      /* Plus: Quellenzeile unten rechts und Quellenleiste in den Fenstern */
      .srcl{position:absolute;right:40px;bottom:12px;font-size:13px;color:#fdebd0;text-shadow:0 1px 2px rgba(0,0,0,.45);text-align:right;max-width:1500px}
      .srcl a,.srcbar a{color:inherit;text-decoration:underline;text-decoration-color:rgba(200,85,31,.45)}
      .pt .srcl{right:20px;left:20px;bottom:6px;font-size:12px}
      .srcbar{margin:4px 28px 14px;padding-top:6px;border-top:1px solid #efc796;font-size:13px;color:#7a5c48;text-align:right}
      .helpCred{margin-top:22px;padding-top:14px;border-top:2px solid #efc796;font-size:14px;line-height:1.6;color:#7a5c48}
      .helpCred b{color:#3b2a1e}.helpCred a{color:#c8551f;text-decoration:none;font-weight:600}.helpCred a:hover{text-decoration:underline}.hi .ic{flex:none;width:44px;height:44px;border-radius:12px;background:#fdf1e2;border:2px solid #efc796;display:flex;align-items:center;justify-content:center;font-size:24px}
      .tripHead{display:flex;align-items:center;gap:14px;padding:24px 96px 8px 40px}.tripHead h2{margin:0 auto 0 0;font-size:30px;font-weight:800;color:#3b2a1e}
      .tripHead input{font-size:22px;padding:10px 16px;border:2px solid #efc796;border-radius:12px;width:430px;background:#fff;color:#3b2a1e;font-family:inherit}
      .tripHead input:focus{outline:none;border-color:#c8551f}
      /* Plus: hochkant Eingabefeld 50 % höher, Schrift passend; Knopf gleich hoch, Hinweise und Ortsname größer */
      .pt .tripHead input{font-size:34px;padding:16px 20px;width:520px}.pt .tripHead button{font-size:30px;padding:19px 30px}
      .pt .tripMsg{font-size:30px}.pt .tripPlace{font-size:30px}.pt .tripList button{font-size:26px;padding:12px 20px}
      .tripHead button{font-size:20px;font-weight:700;padding:11px 22px;border:0;border-radius:12px;background:#c8551f;color:#fff;cursor:pointer;font-family:inherit}
      .tripList{padding:0 40px 30px;display:flex;flex-wrap:wrap;gap:10px}
      .tripList button{font-size:17px;padding:9px 16px;border:2px solid #efc796;border-radius:20px;background:#fff;color:#3b2a1e;cursor:pointer;font-family:inherit}
      .tripList button:hover{border-color:#c8551f}.tripMsg{padding:36px 40px;font-size:22px;color:#7a5c48}
      .tripPlace{padding:4px 40px 0;font-size:20px;font-weight:700;color:#c8551f}.popx{position:absolute;right:18px;top:14px;width:52px;height:52px;border-radius:26px;background:#d0312d;color:#fff;font-size:28px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer}
      .gbox{fill:var(--card);stroke:var(--cardLine);stroke-width:2;filter:drop-shadow(0 4px 8px var(--shadow))}.gt{font-size:14px;font-weight:700;fill:var(--acc);letter-spacing:2px}
      .gv{font-size:34px;font-weight:700;fill:var(--ink)}.gu{font-size:16px;font-weight:400;fill:var(--sub)}.gs{font-size:13px;fill:var(--sub)}.gm{font-size:17px;font-weight:700;fill:var(--ink)}
      .dial{fill:var(--dial);stroke:var(--dialLine);stroke-width:2}.tiny{font-size:10px;fill:var(--tiny)}
      .lsw{cursor:pointer}.lsw:hover rect{stroke:var(--acc)}
      .bubble{position:absolute;left:40px;top:96px;width:470px;min-height:120px;background:#fff;color:#1c2233;border-radius:26px;padding:20px 24px;box-sizing:border-box;
        font-size:21px;line-height:1.35;box-shadow:0 8px 24px rgba(140,80,30,.25);border:3px solid #f2c08a;font-family:"Comic Sans MS","Chalkboard SE","Trebuchet MS",sans-serif}
      .bubble:after{content:"";position:absolute;left:210px;bottom:-26px;border:16px solid transparent;border-top:16px solid #fff;border-left:24px solid #fff}
      #quip{display:block}#quip.in{animation:qin .6s ease-out}@keyframes qin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
      .ticker{position:absolute;left:0;right:0;top:${SH - 46}px;height:46px;background:linear-gradient(90deg,#d0312d,#e8463a);overflow:hidden;display:flex;align-items:center}
      .ticker b{flex:none;background:#ffd34d;color:#1c2233;height:100%;display:flex;align-items:center;padding:0 18px;font-size:19px;letter-spacing:1px;z-index:2}
      .ticker .copy{position:absolute;right:0;top:0;height:100%;display:flex;align-items:center;padding:0 18px;background:#8f1f1b;color:#ffe9c7;font-size:15px;font-weight:600;text-decoration:none;z-index:2;box-shadow:-10px 0 14px rgba(0,0,0,.25)}
      .ticker span{white-space:nowrap;font-size:20px;font-weight:600;padding-left:40px;animation:tick 80s linear infinite}@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-100%)}}
      .panic{animation:shake .25s linear infinite}@keyframes shake{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,1px)}75%{transform:translate(3px,-1px)}}
      .sweat{animation:sweat 1.4s ease-in infinite}@keyframes sweat{from{transform:translateY(0);opacity:1}to{transform:translateY(60px);opacity:0}}
      .excl{animation:oa 1s steps(1) infinite}
      .alarm{opacity:0;animation:alarm 2.4s ease-in-out infinite}@keyframes alarm{50%{opacity:.13}}
      .wban{position:absolute;left:580px;top:368px;width:960px;height:46px;overflow:hidden;display:flex;align-items:center;border-radius:0 0 8px 8px;box-shadow:0 -4px 14px rgba(0,0,0,.35)}
      .wban.top{left:40px;top:28px;width:1340px;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
      .wban b{flex:none;height:100%;display:flex;align-items:center;padding:0 16px;font-size:19px;letter-spacing:1px;z-index:2}
      .wban span{white-space:nowrap;font-size:19px;font-weight:700;padding-left:30px;animation:tick 45s linear infinite}
      .wban.aur{background:linear-gradient(90deg,#06281f,#0f6b4c 35%,#3b2a8c 75%,#1a1450);color:#eafff4}.wban.aur b{background:#7cffb2;color:#1a1450}
      .wban.aur span{animation-duration:60s}
      .wban.met{background:linear-gradient(90deg,#0b1030,#22306e 50%,#4a2c7a);color:#fff}.wban.met b{background:#ffd34d;color:#1a1450}
      .wban.met span{animation-duration:60s}
      /* Plus: mehrere Ereignisse – Schilder oben nebeneinander, Laufschrift darunter bei Maus/Antippen */
      .evrow{position:absolute;left:40px;top:28px;width:1340px;height:46px;display:flex;gap:10px;align-items:stretch}
      .evc{display:flex;align-items:center;height:46px;padding:0 18px;border-radius:10px;font-size:19px;font-weight:800;letter-spacing:.5px;white-space:nowrap;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25)}
      .evi .wban.top{left:0;top:calc(100% + 2px);z-index:5}
      .evi.sel .evc{outline:3px solid #fff;outline-offset:-3px}
      .pt .evrow{left:20px;top:24px;width:760px;flex-wrap:wrap;height:auto;gap:6px}.pt .evc{font-size:15px;height:36px;padding:0 10px}.pt .evi .wban.top{left:0;width:760px}
      /* Laufschrift an der Uhrzeit ausrichten – sonst beginnt sie nach jedem Neuzeichnen von vorn */
      .wban span{animation-delay:${-(Date.now() % 45000)}ms}.wban.aur span,.wban.met span{animation-delay:${-(Date.now() % 60000)}ms}
      .metS{opacity:0;animation:metF 5s linear infinite}
      @keyframes metF{0%{opacity:0;transform:translateX(0)}1%{opacity:1}9%{opacity:.9;transform:translateX(260px)}11%{opacity:0;transform:translateX(300px)}100%{opacity:0;transform:translateX(300px)}}
      /* Plus: hochkant – Laufschrift schmaler, Popups verkleinert an der Tipp-Stelle */
      .pt .wban.top{left:20px;top:24px;width:760px}
      .pt .pop{align-items:flex-start}.pt .popbox{transform:scale(.56);transform-origin:top center;margin-top:${popTop}px;flex:none}
      @media (prefers-reduced-motion:reduce){.stage *{animation:none!important}}
    </style>
    <div class="wrap m-${lmode}"><div class="stage m-${lmode}${P ? " pt" : ""}">
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <defs>
          <radialGradient id="studio" cx=".5" cy=".3" r=".8"><stop offset="0" style="stop-color:var(--st0)"/><stop offset=".6" style="stop-color:var(--st1)"/><stop offset="1" style="stop-color:var(--st2)"/></radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--fl0)"/><stop offset="1" style="stop-color:var(--fl1)"/></linearGradient>
          <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--beam);stop-opacity:var(--beamO)"/><stop offset="1" style="stop-color:var(--beam);stop-opacity:0"/></linearGradient>
          <linearGradient id="tempG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb03b"/><stop offset="1" stop-color="#ffb03b" stop-opacity="0"/></linearGradient>
          <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a3d"/><stop offset="1" stop-color="#4aa8ff"/></linearGradient>
          <pattern id="tweed" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7H14M7 0V14" stroke="#6f5338" stroke-width="2" opacity=".5"/><path d="M0 0L14 14" stroke="#a5835d" stroke-width="1" opacity=".4"/></pattern>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#studio)"/>
        <g opacity=".7">${lamps.map(x => `<path d="M${x} 0 L${x - 180} ${floorY} L${x + 180} ${floorY}Z" fill="url(#beamG)"/><rect x="${x - 30}" y="0" width="60" height="22" rx="4" fill="#2a2f3a"/>`).join("")}</g>
        ${D.warns[0] && D.warns[0].level >= 3 ? `<rect class="alarm" width="${W}" height="${H}" fill="${WCOL[D.warns[0].level]}"/>` : ""}
        <rect x="0" y="${floorY}" width="${W}" height="${H - floorY}" fill="url(#floor)"/>
        <g style="stroke:var(--flLine)" stroke-width="2" opacity=".35">${[...Array(13)].map((_, i) => `<line x1="${(i * 140 - 100) * W / SW}" y1="${floorY}" x2="${(i * 170 - 300) * W / SW}" y2="${H}"/>`).join("")}</g>
        <!-- Kopfzeile -->
        ${logo}${chip}${clock}
        ${P ? `
        <!-- Hochkant: Videowand, Studio, 24 h, 5 Tage, ICON-D2, Instrumente, Kacheln -->
        <g transform="translate(${20 + 14 * sWall} ${yWall + 14 * sWall}) scale(${sWall})">${wallIn}</g>
        <g transform="translate(100 ${yFloor - 670})">${studio}</g>
        <g transform="translate(20 ${y24}) scale(${s24})">${p24}</g>
        <g transform="translate(20 ${y5}) scale(${s5})">${p5}</g>
        ${hasLoc ? `<g transform="translate(20 ${yLoc}) scale(${sG})">${this._localTile(0, 506, true)}</g>` : ""}
        <g transform="translate(${20 - 20 * sG} ${yGa}) scale(${sG})">${this._gauges(D)}</g>
        <g transform="translate(${20 - 20 * sG} ${yTi}) scale(${sG})">${this._tiles()}</g>
        ${this._bigCard(D)}` : `
        <!-- Videowand -->
        <g transform="translate(580 110)">${wallIn}</g>
        <!-- Prognose-Grafiken -->
        <g transform="translate(580 460)">${p24}</g>
        <g transform="translate(1196 460)">${p5}</g>
        <!-- Kaffee, fallende Karte, Lichtschalter, Wetterfrosch -->
        ${studio}
        ${this._bigCard(D)}
        <!-- Instrumente -->
        <g transform="translate(0 740)">${this._gauges(D)}</g>
        <g transform="translate(0 850)">${this._tiles()}</g>`}
      </svg>
      ${wBan}${aBan}
      ${this._srcLine()}
      ${this._popHtml()}
    </div></div>`;
    this._scale();
    if (this._pop && this._pop.kind === "trip") this._tripInit();
    this._rmTimer();
  }
}

/* ---------- Karteneditor / card editor ---------- */
const ED = {
  de: { sensors: "Eigene Sensoren (optional)", dwd: "DWD-Unwetterwarnungen (optional, nur Deutschland)",
    weather: "Wetter-Entität", location_name: "Ortsname (leer = Name aus Home Assistant)", language: "Sprache",
    outdoor_temperature: "Eigener Außentemperatur-Sensor", extra_temperature: "Zusätzlicher Temperatur-Sensor (z. B. Dachboden, Gewächshaus)",
    extra_temperature_name: "Bezeichnung für den zusätzlichen Sensor", pv_power: "PV-Leistung (W oder kW)",
    warning_level: "DWD – Aktuelle Warnstufe", prewarning_level: "DWD – Vorwarnstufe", auto: "Automatisch (Profilsprache)",
    plus: "Wetterfrosch TV Plus", latitude: "Breitengrad für Zusatzdaten (leer = Home Assistant)", longitude: "Längengrad für Zusatzdaten (leer = Home Assistant)",
    open_meteo: "Zusatzdaten direkt von Open-Meteo holen (UV mit Wolken, ICON-D2, Luftdruck/Wind 14 Tage)", sky_events: "Himmelsereignisse in den Moderationskarten", meteors: "Sternschnuppen (große Meteorströme): Karte, Laufschrift, Videowand", air_quality: "Luftqualität (Open-Meteo/CAMS): Knopf und Zeile in der 24-h-Kachel",
    meteor_simulation: "Schalter für die Sternschnuppen-Simulation (Knopf im ?-Fenster)",
    light_mode: "Lichtschalter-Helfer (input_select Auto/Tag/Dämmerung/Nacht, optional)", wind_2m_factor: "Faktor Wind 10 m → 2 m (0,75 offen · 0,5 Garten/bebaut)",
    own: "Eigene Datensensoren statt Open-Meteo (optional, siehe README)", uv_sensor: "UV-Sensor (Attribute time, uv_index, uv_index_clear_sky)",
    icon_d2: "ICON-D2-Sensor (Stundenwerte als Attribute)", pressure_sensor: "Luftdruck/Wind-Sensor (14 Tage als Attribute)",
    aurora: "Polarlicht-Vorhersage (Kp-Index der NOAA)", aurora_simulation: "Schalter für die Polarlicht-Simulation (Knopf im ?-Fenster)",
    nina: "NINA-Warnsensoren (z. B. binary_sensor.nina_ort_warnung_*)", nina_dwd: "NINA: auch DWD-Wetterwarnungen auf der Videowand zeigen", nina_simulation: "Schalter für die NINA-Simulation (Knopf im ?-Fenster)", aurora_sensor: "Polarlicht-Sensor (Attribute time, kp, src; leer = direkt bei NOAA)",
    pollen_sensor: "Pollenflug-Sensor (DWD, siehe examples/pollenflug.yaml)",
    thermo: "Thermometer-Kacheln (bis zu 3)", thHint: "Gerät wählen – Temperatur und Luftfeuchte sucht die Karte selbst. Die Kacheln stehen vor den übrigen Kacheln (tiles).",
    th_name: "Name", th_device: "Gerät",
    loc: "Ort (nur Anzeige)", locName: "Name", locPos: "Standort", locFollow: "Wetterdaten, Regenradar, Blitze, Radarkarte",
    locFollowTxt: "folgen dem Home-Assistant-Standort", locDwd: "DWD-Warnungen", locNina: "NINA-Warnungen", locPollen: "Pollenflug",
    locNone: "nicht eingerichtet", locHow: "Ändern: Name und Standort unter Einstellungen › System › Allgemein; DWD und NINA in der jeweiligen Integration; die Pollen-Region im Paket pollenflug.yaml (teilregion).",
    layout: "Anordnung", lAuto: "Automatisch (hochkant auf schmalen Bildschirmen)", lLand: "Immer quer (TV)", lPort: "Immer hochkant (Smartphone)",
    radar: "Regenradar 2 h (DWD-Radar über Bright Sky, nur Deutschland)", radar_simulation: "Schalter für die Regenradar-Simulation (Knopf im ?-Fenster)", radar_sensor: "Regenradar-Sensor (Attribute time, mmh; leer = direkt bei Bright Sky)", fault_card: "Rote STÖRUNG-Karte, wenn eine Datenquelle ausfällt" },
  en: { sensors: "Your own sensors (optional)", dwd: "DWD severe weather warnings (optional, Germany only)",
    weather: "Weather entity", location_name: "Location name (empty = name from Home Assistant)", language: "Language",
    outdoor_temperature: "Your own outdoor temperature sensor", extra_temperature: "Additional temperature sensor (e.g. attic, greenhouse)",
    extra_temperature_name: "Name for the additional sensor", pv_power: "Solar power (W or kW)",
    warning_level: "DWD – current warning level", prewarning_level: "DWD – advance warning level", auto: "Automatic (profile language)",
    plus: "Wetterfrosch TV Plus", latitude: "Latitude for extra data (empty = Home Assistant)", longitude: "Longitude for extra data (empty = Home Assistant)",
    open_meteo: "Fetch extra data directly from Open-Meteo (UV with clouds, ICON-D2, pressure/wind 14 days)", sky_events: "Sky events in the presenter cards", meteors: "Shooting stars (major meteor showers): card, ticker, video wall", air_quality: "Air quality (Open-Meteo/CAMS): button and line in the 24-hour tile",
    meteor_simulation: "Switch for the shooting star simulation (button in the ? window)",
    light_mode: "Light switch helper (input_select Auto/Tag/Dämmerung/Nacht, optional)", wind_2m_factor: "Wind factor 10 m → 2 m (0.75 open · 0.5 garden/built-up)",
    own: "Own data sensors instead of Open-Meteo (optional, see README)", uv_sensor: "UV sensor (attributes time, uv_index, uv_index_clear_sky)",
    icon_d2: "ICON-D2 sensor (hourly values as attributes)", pressure_sensor: "Pressure/wind sensor (14 days as attributes)",
    aurora: "Aurora forecast (NOAA Kp index)", aurora_simulation: "Switch for the aurora simulation (button in the ? window)",
    nina: "NINA warning sensors (e.g. binary_sensor.nina_place_warning_*)", nina_dwd: "NINA: also show DWD weather warnings on the video wall", nina_simulation: "Switch for the NINA simulation (button in the ? window)", aurora_sensor: "Aurora sensor (attributes time, kp, src; empty = directly from NOAA)",
    pollen_sensor: "Pollen sensor (DWD, see examples/pollenflug.yaml)",
    thermo: "Thermometer tiles (up to 3)", thHint: "Pick a device – the card finds temperature and humidity itself. These tiles come before the other tiles (tiles).",
    th_name: "Name", th_device: "Device",
    loc: "Location (display only)", locName: "Name", locPos: "Position", locFollow: "Weather data, rain radar, lightning, radar map",
    locFollowTxt: "follow the Home Assistant location", locDwd: "DWD warnings", locNina: "NINA warnings", locPollen: "Pollen",
    locNone: "not set up", locHow: "Change: name and position under Settings › System › General; DWD and NINA in their integrations; the pollen region in the pollenflug.yaml package (teilregion).",
    layout: "Layout", lAuto: "Automatic (portrait on narrow screens)", lLand: "Always landscape (TV)", lPort: "Always portrait (smartphone)",
    radar: "Rain radar 2 h (DWD radar via Bright Sky, Germany only)", radar_simulation: "Switch for the rain radar simulation (button in the ? window)", radar_sensor: "Rain radar sensor (attributes time, mmh; empty = directly from Bright Sky)", fault_card: "Red FAULT card when a data source fails" },
};
const schema = E => [
  { name: "weather", required: true, selector: { entity: { filter: { domain: "weather" } } } },
  { name: "location_name", selector: { text: {} } },
  { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: E.auto }, { value: "de", label: "Deutsch" }, { value: "en", label: "English" }] } } },
  { name: "layout", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: E.lAuto }, { value: "landscape", label: E.lLand }, { value: "portrait", label: E.lPort }] } } },
  /* Plus: Thermometer 1–3 (im Editor flach als th1_name/th1_device …, gespeichert als thermometers: [{name, device}]) */
  { type: "expandable", name: "", title: E.thermo, expanded: true, schema: [1, 2, 3].map(n => ({ type: "grid", name: "", schema: [
    { name: `th${n}_name`, selector: { text: {} } },
    { name: `th${n}_device`, selector: { device: { entity: { domain: "sensor", device_class: "temperature" } } } }] })) },
  { type: "expandable", name: "", title: E.sensors, schema: [
    { name: "outdoor_temperature", selector: { entity: { filter: { domain: "sensor", device_class: "temperature" } } } },
    { name: "extra_temperature", selector: { entity: { filter: { domain: "sensor", device_class: "temperature" } } } },
    { name: "extra_temperature_name", selector: { text: {} } },
    { name: "pv_power", selector: { entity: { filter: { domain: "sensor", device_class: "power" } } } },
  ] },
  { type: "expandable", name: "", title: E.dwd, schema: [
    { name: "warning_level", selector: { entity: { filter: { domain: "sensor", integration: "dwd_weather_warnings" } } } },
    { name: "prewarning_level", selector: { entity: { filter: { domain: "sensor", integration: "dwd_weather_warnings" } } } },
  ] },
  { type: "expandable", name: "", title: E.plus, schema: [
    { name: "open_meteo", selector: { boolean: {} } },
    { name: "latitude", selector: { number: { min: -90, max: 90, step: 0.01, mode: "box" } } },
    { name: "longitude", selector: { number: { min: -180, max: 180, step: 0.01, mode: "box" } } },
    { name: "sky_events", selector: { boolean: {} } },
    { name: "meteors", selector: { boolean: {} } },
    { name: "air_quality", selector: { boolean: {} } },
    { name: "aurora", selector: { boolean: {} } },
    { name: "aurora_simulation", selector: { entity: { filter: { domain: "input_boolean" } } } },
    { name: "radar", selector: { boolean: {} } },
    { name: "radar_simulation", selector: { entity: { filter: { domain: "input_boolean" } } } },
    { name: "fault_card", selector: { boolean: {} } },
    { name: "nina", selector: { text: {} } },
    { name: "nina_dwd", selector: { boolean: {} } },
    { name: "nina_simulation", selector: { entity: { filter: { domain: "input_boolean" } } } },
    { name: "meteor_simulation", selector: { entity: { filter: { domain: "input_boolean" } } } },
    { name: "light_mode", selector: { entity: { filter: { domain: "input_select" } } } },
    { name: "wind_2m_factor", selector: { number: { min: 0.3, max: 1, step: 0.05, mode: "box" } } },
  ] },
  { type: "expandable", name: "", title: E.own, schema: [
    { name: "uv_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
    { name: "icon_d2", selector: { entity: { filter: { domain: "sensor" } } } },
    { name: "pressure_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
    { name: "aurora_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
    { name: "radar_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
    { name: "pollen_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
  ] },
];
class WetterfroschCardEditor extends HTMLElement {
  setConfig(c) { this._c = Object.assign({}, c); this._draw(); }
  set hass(h) { this._hass = h; this._draw(); }
  _draw() {
    if (!this._hass || !this._c) return;
    const E = ED[resolveLang({ language: "auto" }, this._hass)];
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", e => {
        const v = Object.fromEntries(Object.entries(e.detail.value).filter(([k, x]) => x !== "" && x != null && !(k === "language" && x === "auto")));
        /* Thermometer-Felder zurück in die Liste thermometers: [{name, device}] */
        const th = [1, 2, 3].map(n => ({ name: v[`th${n}_name`], device: v[`th${n}_device`] }));
        [1, 2, 3].forEach(n => { delete v[`th${n}_name`]; delete v[`th${n}_device`]; });
        const thl = th.filter(t => t.device).map(t => t.name ? { name: t.name, device: t.device } : { device: t.device });
        if (thl.length) v.thermometers = thl; else delete v.thermometers;
        this._c = Object.assign({ type: this._c.type }, v);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._c }, bubbles: true, composed: true }));
      });
      const foot = document.createElement("div");
      foot.style.cssText = "margin-top:16px;font-size:12px;opacity:.7";
      foot.innerHTML = `Wetterfrosch TV Plus ${VERSION} · <a href="${PLUS_URL}" target="_blank" rel="noopener">README</a> · basiert auf / based on${BASED_ON} · <a href="${COPY_URL}" target="_blank" rel="noopener">${COPYRIGHT}</a> · <code>tiles</code>: YAML`;
      this._loc = document.createElement("div");
      this.append(this._loc, this._form, foot);
    }
    /* Plus: Ort – nur Anzeige, woher die Karte ihren Standort nimmt */
    const h = this._hass, c = this._c, st = id => id && h.states[id], dvn = id => { const e = id && h.entities && h.entities[id], d = e && h.devices && h.devices[e.device_id]; return d ? (d.name_by_user || d.name) : null; };
    const w = st(c.warning_level), nina = c.nina && Object.keys(h.states).find(k => new RegExp("^" + String(c.nina).replace(/[.]/g, "\\.").replace(/\*/g, ".*") + "$").test(k)), pol = st(c.pollen_sensor);
    const rows = [[E.locName, c.location_name || h.config.location_name], [E.locPos, `${num(h.config.latitude, 3)} / ${num(h.config.longitude, 3)}`], [E.locFollow, E.locFollowTxt],
      [E.locDwd, w ? (w.attributes.region_name || dvn(c.warning_level) || c.warning_level) : E.locNone], [E.locNina, nina ? (dvn(nina) || nina) : E.locNone],
      [E.locPollen, pol ? (pol.attributes.region || c.pollen_sensor) : E.locNone]];
    this._loc.innerHTML = `<div style="border:1px solid var(--divider-color,#ddd);border-radius:12px;padding:12px 16px;margin-bottom:16px;font-size:14px">
      <div style="font-weight:700;margin-bottom:8px">📍 ${E.loc}</div><table style="border-collapse:collapse;width:100%">${rows.map(([a, b]) => `<tr><td style="padding:3px 12px 3px 0;opacity:.7;vertical-align:top;white-space:nowrap">${esc(a)}</td><td style="padding:3px 0">${esc(b)}</td></tr>`).join("")}</table>
      <div style="margin-top:8px;font-size:12px;opacity:.7">${E.locHow}</div></div>`;
    this._form.computeLabel = s => E[s.name] || E[String(s.name).replace(/^th\d_/, "th_")] || s.title || s.name;
    this._form.computeHelper = s => /^th1_name$/.test(s.name) ? E.thHint : undefined;
    this._form.hass = this._hass; this._form.schema = schema(E);
    const thd = {}; (c.thermometers || []).slice(0, 3).forEach((t, i) => { thd[`th${i + 1}_name`] = t.name; thd[`th${i + 1}_device`] = t.device; });
    this._form.data = Object.assign({ language: "auto", open_meteo: true, sky_events: true, meteors: true, air_quality: true, aurora: true, wind_2m_factor: 0.5 }, c, thd);
  }
}
if (!customElements.get("wetterfrosch-plus-card")) customElements.define("wetterfrosch-plus-card", WetterfroschCard);
if (!customElements.get("wetterfrosch-plus-card-editor")) customElements.define("wetterfrosch-plus-card-editor", WetterfroschCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === "wetterfrosch-plus-card"))
  window.customCards.push({ type: "wetterfrosch-plus-card", name: "Wetterfrosch TV Plus", preview: true,
    description: "Wetterfrosch TV mit Verläufen, ICON-D2-Lokalwarnungen, Reisewetter, Himmelsereignissen und Lichtschalter – basiert auf Wetterfrosch TV von Andreas Lerg.",
    documentationURL: PLUS_URL });
console.info(`%c 🐸 WETTERFROSCH TV PLUS %c ${VERSION} · ${BASED_ON} ${COPYRIGHT} `, "background:#d0312d;color:#fff;font-weight:700", "background:#ffd34d;color:#1c2233");
})();
