# Third-party licences / Fremdlizenzen

Wetterfrosch TV Plus is licensed under the MIT licence (see `LICENSE`).
It contains or is derived from the following third-party works:

## Wetterfrosch TV (original card)

- Source: https://github.com/Andlerg/wetterfrosch-card (version 1.1.0)
- Copyright (c) 2026 Andreas Lerg – www.energiewende-tipps.de
- Licence: MIT – the full licence text is reproduced in `LICENSE`.

## SunCalc (moonrise / moonset calculation)

The function `moonTimes()` in `wetterfrosch-plus-card.js` is a port of the moon-times
algorithm from SunCalc.

- Source: https://github.com/mourner/suncalc
- Licence: BSD 2-Clause

```
Copyright (c) 2026, Volodymyr Agafonkin
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are
permitted provided that the following conditions are met:

   1. Redistributions of source code must retain the above copyright notice, this list of
      conditions and the following disclaimer.

   2. Redistributions in binary form must reproduce the above copyright notice, this list
      of conditions and the following disclaimer in the documentation and/or other materials
      provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## Astronomical formulas

Full-moon times and lunar distance (supermoon, blue moon) use the published main terms
from Jean Meeus, *Astronomical Algorithms* (2nd ed., Willmann-Bell 1998), chapters 25 and 47.
These are mathematical methods; no code is copied.

## Data sources (not bundled, fetched at runtime)

| Source | Used for | Terms |
|---|---|---|
| [Open-Meteo.com](https://open-meteo.com) | UV with clouds, DWD ICON-D2 local forecast, pressure/wind 14 days, travel weather, geocoding, evaporation & humidity (ICON-EU), solar radiation & visibility | Free for non-commercial use (personal home automation explicitly included), max. 10,000 calls/day per IP; data under CC BY 4.0 – link "Weather data by Open-Meteo.com" next to the data (done in the card: source line on the main view and in every chart window) |
| [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api) / [Copernicus CAMS](https://atmosphere.copernicus.eu) | air quality index and pollutants | CC BY 4.0; contains modified Copernicus Atmosphere Monitoring Service information – attribution required |
| [GeoNames](https://www.geonames.org) (via Open-Meteo geocoding) | place names for the travel weather search | CC BY 4.0 – attribution required |
| [NOAA SWPC](https://www.swpc.noaa.gov) | Kp index for the aurora forecast | US government data, public domain – source attribution appreciated |
| [DWD GeoServer – Blitzdichte (NowCastMIX)](https://maps.dwd.de) | lightning within 50 km, lightning layer on the radar map | DWD open data under CC BY 4.0 – source note "Quelle: Deutscher Wetterdienst" (processed data: "Datenbasis: Deutscher Wetterdienst, …") |
| [BBK – Warn-App NINA](https://www.bbk.bund.de) (via the Home Assistant NINA integration) | civil protection warnings on the video wall | public warnings of the German authorities – source attribution |
| [Forecast.Solar](https://forecast.solar) (via the Home Assistant energy dashboard) | solar forecast | free personal tier, terms of Forecast.Solar apply – attribution |
| [IMO – International Meteor Organization](https://www.imo.net) | list of major meteor showers (solar longitude, ZHR, radiant; calendar 2027, table 5) – facts only, no data download | – |
| [MET Norway](https://www.met.no) (via the Home Assistant Met.no integration) | main forecast | CC BY 4.0 |
| [Deutscher Wetterdienst](https://www.dwd.de) (via the Home Assistant DWD integration) | severe weather warnings | DWD open data under CC BY 4.0 – source note "Quelle: Deutscher Wetterdienst" (processed data: "Datenbasis: Deutscher Wetterdienst, …") |
| [Bright Sky](https://brightsky.dev) / [Deutscher Wetterdienst](https://www.dwd.de) | rain radar nowcast 2 h (RADOLAN RV) | DWD open data under CC BY 4.0 – source note "Quelle: Deutscher Wetterdienst" (processed data: "Datenbasis: Deutscher Wetterdienst, …"); Bright Sky is a free open-source API (MIT) |
| [Photon](https://photon.komoot.io) by komoot / [OpenStreetMap](https://www.openstreetmap.org/copyright) | travel weather search for lakes, mountains, islands and sights | Photon: free fair-use API (Apache 2.0); data © OpenStreetMap contributors, ODbL – attribution required |
| [DWD GeoServer](https://maps.dwd.de) | radar map (RV composite incl. 2 h forecast) | DWD open data under CC BY 4.0 – source note "Quelle: Deutscher Wetterdienst" (processed data: "Datenbasis: Deutscher Wetterdienst, …") |
| [terrestris OSM-WMS](https://ows.terrestris.de) | base map under the radar | free WMS without guaranteed availability; notice "© OpenStreetMap contributors, © Natural Earth Data, © GEBCO, © terrestris" (OSM data ODbL) |
| [Deutscher Wetterdienst – Pollenflug-Gefahrenindex](https://opendata.dwd.de/climate_environment/health/alerts/) | pollen index per region | DWD open data under CC BY 4.0 – source note "Quelle: Deutscher Wetterdienst" (processed data: "Datenbasis: Deutscher Wetterdienst, …") |
| [timeanddate.de](https://www.timeanddate.de/finsternis/in/deutschland) | list of eclipse dates visible in Germany 2027–2035 (facts only) | – |
