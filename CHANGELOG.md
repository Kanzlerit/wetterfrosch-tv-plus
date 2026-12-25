# Changelog

## 2.1.0 – 2026-12-25

### Added
- **5-day trend in 2-hour steps:** tap the 5-day trend tile for a large window with all 5 days × 12 two-hour slots – weather icon, temperature, rain (mm in 2 h and probability), wind with direction arrow and gusts; per day max/min and rain total, past slots dimmed, current slot highlighted. Data from Open-Meteo (default model, DWD ICON in Germany), fetched only when opened and cached for 30 min (Met.no in Home Assistant only provides hourly values for about 48 h).

### Changed
- **NINA advance warnings no longer take over the video wall:** messages with severity "minor" or a headline containing "Vorwarnung", "Vorinformation" or "Meldestufe 1" (e.g. flood pre-warnings) are shown as a yellow header label with ticker; tap opens the full message. Messages with severity "unknown" are labelled "ADVANCE WARNING" instead of falling back to red "DANGER".

## 2.0.2 – 2026-12-05

### Changed
- HACS validation added as a GitHub Action (all checks pass); release for the submission to the default catalog. No functional changes.

## 2.0.1 – 2026-12-05

### Changed
- **Source attribution as required by the data providers:** small source line with links at the bottom right of the main view (Open-Meteo with CC BY 4.0 and "processed", "Data basis: Deutscher Wetterdienst", Copernicus CAMS) and a matching source bar with links at the bottom of every chart window (e.g. "Source: Deutscher Wetterdienst", Bright Sky, full terrestris/OpenStreetMap notice on the radar map, GeoNames/Photon for the travel weather, NOAA, BBK, Forecast.Solar).
- Help window: CAMS added, licence notes for DWD, MET Norway and Open-Meteo, full terrestris notice.
- Portrait layout: room for the source line at the bottom.

## 2.0.0 – 2026-12-05

First release of **Wetterfrosch TV Plus**, based on Wetterfrosch TV 1.1.0 by Andreas Lerg.

### Added
- Bottom tile row `tiles` (up to 6 own sensors); tap opens a 72-hour history.
- Wide tile **Local · ICON-D2 · 48 h** with ground frost, fog / low stratus and thunderstorm hints plus detail view.
- **UV with clouds** (Open-Meteo) with 12-hour bars and a 48-hour chart (with / without clouds).
- **Pressure** and **wind** charts: 7 days back and 7 days ahead, DWD gust thresholds, wind direction arrows, estimated wind 2 m above ground (`wind_2m_factor`).
- **Moonrise / moonset** and illumination in the moon tile.
- **Presenter cards**: tap the frog for big cards on the video wall (warnings, tomorrow, rain, local, sun & moon, sky events).
- **Sky events**: eclipses visible in Germany 2027–2035, supermoon and blue moon (calculated).
- **Travel weather**: tap the coffee cup, enter any place, 14-day forecast, typo correction ("Did you mean …?").
- **Light switch** (auto / day / dusk / night) colours studio and tiles; works with an `input_select` or per device.
- **Help** (?) with short function overview, licence and data source credits.
- Extra data is fetched directly from Open-Meteo unless own sensors are configured.
- **Aurora** from the NOAA Kp index (`aurora`, `aurora_sensor`, package `examples/polarlicht.yaml`): aurora line in the moon tile from Kp 5.5, 3-night chart with darkness and ICON-D2 clouds, presenter card from Kp 5.5, frog card, header ticker above Kp 6, glowing aurora above the house at night from Kp 6.5. Simulation switch `aurora_simulation`.
- **NINA warnings** (`nina`, `nina_dwd`): active civil protection warnings replace the video wall (colour by severity, rotation, tap = full message with recommended actions). Simulation switch `nina_simulation`.
- **FAULT card** (`fault_card`): if a data source fails (entity missing or unavailable for 3 min, browser fetch failed, sensor `last_ok` too old, no hourly/daily forecast after 3 min, solar forecast failed or empty again, own sensors and tile sensors unavailable) the frog holds a big red card; tap = list of faults. On-demand charts (travel weather, evaporation, radiation, radar map) show their error in the popup instead.
- **Rain radar 2 h** (`radar`, `radar_sensor`, package `examples/regenradar.yaml`, DWD nowcast via Bright Sky): rain ticker, umbrella from rain within 30 min, radar-based rain column in the ICON-D2 tile and rain card, video wall rains when the radar says so. Tap = animated **DWD radar map** (1 h back to 2 h ahead) or 2-hour chart; radar button in the switch bar. Simulation switch `radar_simulation`.
- **Lightning** (`lightning`, DWD lightning density, last 15 min): thunderstorm ticker within 50 km with distance, direction and trend, yellow frog card, ⚡ on the radar button, lightning layer on the radar map.
- **Pollen** (`pollen_sensor`, package `examples/pollenflug.yaml`, DWD pollen index): 🌼 button with today's level ring, table for today to the day after tomorrow, header ticker and presenter card when a pollen type is "high" today or tomorrow.
- **Solar forecast** (`pv_forecast`, `pv_today`): forecast from the energy dashboard (e.g. Forecast.Solar) in the PV tile, hourly chart with actual values, presenter card.
- **Shooting stars** (`meteors`): major meteor showers with ZHR > 25 (Quadrantids, Eta Aquariids, Perseids, Geminids) – peak dates calculated every year from the solar longitude (IMO list), presenter card from 7 days before (best time, direction, moon, clouds), header ticker in the peak night, shooting stars above the house while the shower is active. Simulation switch `meteor_simulation`.
- **Evaporation & humidity**: tap the humidity tile for actual and potential evaporation (mm/h with daily sums) and relative humidity, 72 h back and ahead (Open-Meteo; actual evaporation from ICON-EU).
- **Solar radiation & visibility**: tap the sun tile for global radiation (W/m², daily sum kWh/m²) and visibility (logarithmic, fog/haze marked, next fog hours), 72 h back and ahead (Open-Meteo).
- **Air quality** (`air_quality`, Open-Meteo Air Quality / Copernicus CAMS): ≋ button in the switch bar with a ring in the European Air Quality Index colour, chart of index and pollutants (PM2.5, PM10, NO₂, O₃) 72 h back and ahead, "Air quality 24 h" line in the 24-hour tile. Header ticker and presenter card in two levels for now and the next 24 h: information (ozone 180, NO₂ 360, SO₂ 450 µg/m³ or index > 60) and warning (alert thresholds ozone 240, NO₂ 400, SO₂ 500 µg/m³ or index > 80). Help entries for air quality and pollen, each with a simulation switch (`aq_simulation`, `pollen_simulation`).
- **Thermometer tiles** (`thermometers`, up to 3): pick a device in the card editor, temperature and humidity are found automatically.
- **Location box** in the card editor showing where the card takes its location, DWD, NINA and pollen regions from.
- **Portrait layout** for phones (`layout`: auto / landscape / portrait): everything stacked, popups scaled at the tap position, larger travel weather (7 days), larger switch bar and coffee cup, frog points up to the video wall.
- **Travel weather** also finds lakes, mountains and sights via Photon (OpenStreetMap).
- Tap the index sign for an explanation of the Weather Frog Index; the frog sweats and holds an ice cream from 30 °C; in the rain he wears a yellow raincoat, red wellies and a rainbow umbrella.

### Changed
- Speech bubble and bottom ticker removed; video wall lower, everything below moved up; coffee table 1.5× with a globe on the cup.
- Warning card in the frog's hand in the warning colour.
- Own card type `custom:wetterfrosch-plus-card` – can be installed next to the original.
- **Header**: all event tickers run at the top (DWD warning, thunderstorm, rain, aurora, shooting stars). One event = ticker; several = short labels side by side (e.g. "DWD warning level 1", "Rain in 18 min") – hover or tap shows the ticker below for 30 s. "ON AIR" sign removed.
- ICON-D2 tile fills all free places in the bottom row; from 3 places with a rain column.
- Tiles whose entity does not exist (e.g. PV without a PV system) are hidden.
- Location comes from Home Assistant (name and coordinates); example REST sensors use `zone.home`.
- Help window scrolls with fixed title.

### Fixed
- Pressure needle overshot the half-circle scale already from about 1035 hPa; the scale now covers 978–1048 hPa, only more extreme values overshoot.
