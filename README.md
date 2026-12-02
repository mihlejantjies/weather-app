# weather-app

A weather app built with HTML, CSS and JavaScript. It shows the current weather and a 5-day forecast for any city, and its look changes with the time of day.

## Features

- Search for any city in the world
- Current temperature, conditions, feels-like, humidity and wind speed
- 5-day forecast
- Switch between °C and °F
- **My location** button (📍) to get the weather where you are
- Remembers the last city you searched for (Johannesburg the first time)
- Theme that changes with the city's local time: morning, midday, afternoon, evening and midnight
- Weather tint on the sky for cloud, rain, snow and storms
- Moon icon and twinkling stars at night
- Clear messages for a city that isn't found, a lost connection or denied location access
- Animations switch off when reduced motion is enabled on your device

## Getting Started

No installation and no API key are needed, but you need an internet connection.

1. Download or unzip the project folder.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Open `index.html` in a web browser.

If the location button doesn't work, run the app with the **Live Server** extension in VS Code. Browsers only allow location on secure pages (`https://` or `localhost`), and some block it for files opened directly from a folder.

## Usage

| Action | How |
|--------|-----|
| Search for a city | Type a name and press Enter or click 🔍 |
| Use your location | Click 📍 and allow access in the browser prompt |
| Change units | Click the **Switch to °F / °C** button |

## Time of Day Themes

The theme uses the local time in the city being shown, not the time on your device.

| Period | Hours | Look |
|--------|-------|------|
| Morning | 05:00–10:59 | Peach and gold sunrise |
| Midday | 11:00–13:59 | Bright blue sky |
| Afternoon | 14:00–16:59 | Warm orange |
| Evening | 17:00–20:59 | Purple and pink dusk with faint stars |
| Midnight | 21:00–04:59 | Dark navy with twinkling stars |

## Project Structure

| File | Purpose |
|------|---------|
| `index.html` | Page layout: search bar, current weather and forecast |
| `style.css` | Colours, glass-style card, time-of-day skies and animations |
| `script.js` | Fetches the weather and updates the page |

## How It Works

The app uses two free [Open-Meteo](https://open-meteo.com/) services, which need no API key:

1. **Geocoding API** turns a city name into coordinates.
2. **Forecast API** returns the current weather and daily forecast for those coordinates.

Main functions in `script.js`:

| Function | Purpose |
|----------|---------|
| `searchCity(name)` | Finds a city's coordinates, then loads its weather |
| `loadWeather(lat, lon, label)` | Fetches the weather and saves the city |
| `render()` | Updates the page with the current weather and forecast |
| `describe(code)` | Turns a weather code into an icon, description and weather tint |
| `getPeriod(hour)` | Chooses morning, midday, afternoon, evening or midnight |

## Customisation

| Change | Where |
|--------|-------|
| Hour ranges for each period | `getPeriod()` in `script.js` |
| Sky colours | `body.morning`, `body.midday` and similar rules in `style.css` |
| Weather tint | `body.cloudy::before`, `body.rainy::before` and similar rules in `style.css` |
| Default city | The `"Johannesburg"` fallback on the last line of `script.js` |
| Forecast date language | `"en-ZA"` in `render()` in `script.js` |

## Privacy

- Your location is only requested when you click 📍, and it is read once, not tracked.
- Coordinates are sent only to Open-Meteo to get the forecast.
- The only thing saved on your device is the name of the last city you searched for.

## Limitations

- Needs an internet connection
- Shows only the best match when several cities share a name
- Wind speed is always in km/h
- The 5-day forecast shows daily highs and lows, with no hourly detail
- Location accuracy depends on your device. Phones are usually precise, while laptops may be a few kilometres off.

## Credits

Weather data from [Open-Meteo](https://open-meteo.com/).
