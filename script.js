const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const message = document.getElementById("message");
const currentSection = document.getElementById("current");
const forecastSection = document.getElementById("forecast");
const unitButton = document.getElementById("unit-toggle");

let weather = null;      // last data loaded
let placeName = "";
let useFahrenheit = false;

// Weather codes from Open-Meteo: [emoji, description, background class]
function describe(code) {
    if (code === 0) return ["☀️", "Clear sky", "sunny"];
    if (code <= 2) return ["🌤️", "Partly cloudy", "sunny"];
    if (code === 3) return ["☁️", "Overcast", "cloudy"];
    if (code <= 48) return ["🌫️", "Foggy", "cloudy"];
    if (code <= 57) return ["🌦️", "Drizzle", "rainy"];
    if (code <= 67) return ["🌧️", "Rain", "rainy"];
    if (code <= 77) return ["❄️", "Snow", "snowy"];
    if (code <= 82) return ["🌧️", "Rain showers", "rainy"];
    if (code <= 86) return ["🌨️", "Snow showers", "snowy"];
    return ["⛈️", "Thunderstorm", "stormy"];
}

// Time of day at the searched city (Open-Meteo gives its local time, e.g. "2026-12-02T22:00")
function getPeriod(hour) {
    if (hour >= 5 && hour < 11) return ["morning", "🌅", "Good morning"];
    if (hour >= 11 && hour < 14) return ["midday", "☀️", "Good midday"];
    if (hour >= 14 && hour < 17) return ["afternoon", "🌇", "Good afternoon"];
    if (hour >= 17 && hour < 21) return ["evening", "🌆", "Good evening"];
    return ["midnight", "🌙", "Late night"];
}

function showMessage(text) {
    message.textContent = text;
}

function formatTemp(celsius) {
    const value = useFahrenheit ? celsius * 9 / 5 + 32 : celsius;
    return Math.round(value) + "°";
}

async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Request failed");
    return response.json();
}

async function searchCity(name) {
    showMessage("Loading...");
    try {
        const geo = await getJson(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`
        );
        if (!geo.results) {
            showMessage("City not found. Check the spelling and try again.");
            return;
        }
        const place = geo.results[0];
        const label = place.country ? `${place.name}, ${place.country}` : place.name;
        await loadWeather(place.latitude, place.longitude, label);
    } catch {
        showMessage("Could not load weather. Check your internet connection.");
    }
}

async function loadWeather(lat, lon, label) {
    showMessage("Loading...");
    try {
        weather = await getJson(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        placeName = label;
        localStorage.setItem("lastCity", label.split(",")[0]);
        showMessage("");
        render();
    } catch {
        showMessage("Could not load weather. Check your internet connection.");
    }
}

function render() {
    const now = weather.current;
    let [emoji, text, theme] = describe(now.weather_code);

    const hour = Number(now.time.slice(11, 13));
    const [period, periodIcon, greeting] = getPeriod(hour);

    // Show a moon instead of the sun after dark
    const isNight = hour >= 19 || hour < 5;
    if (isNight && now.weather_code <= 1) emoji = "🌙";
    if (isNight && now.weather_code === 2) emoji = "☁️";

    document.body.className = `${period} ${theme}`;
    document.getElementById("period").textContent =
        `${periodIcon} ${greeting} · ${now.time.slice(11, 16)}`;
    document.getElementById("city-name").textContent = placeName;
    document.getElementById("icon").textContent = emoji;
    document.getElementById("temp").textContent = formatTemp(now.temperature_2m);
    document.getElementById("description").textContent = text;
    document.getElementById("feels").textContent = formatTemp(now.apparent_temperature);
    document.getElementById("humidity").textContent = now.relative_humidity_2m + "%";
    document.getElementById("wind").textContent = Math.round(now.wind_speed_10m) + " km/h";
    unitButton.textContent = useFahrenheit ? "Switch to °C" : "Switch to °F";

    // 5-day forecast
    const daily = weather.daily;
    forecastSection.innerHTML = "";
    for (let i = 1; i <= 5; i++) {
        const day = new Date(daily.time[i] + "T12:00:00")
            .toLocaleDateString("en-ZA", { weekday: "short" });
        const card = document.createElement("div");
        card.className = "day";
        card.style.animationDelay = `${i * 0.08}s`;
        card.innerHTML =
            `<div>${day}</div><span class="emoji">${describe(daily.weather_code[i])[0]}</span>` +
            `<b>${formatTemp(daily.temperature_2m_max[i])}</b> ` +
            `<span class="low">${formatTemp(daily.temperature_2m_min[i])}</span>`;
        forecastSection.appendChild(card);
    }

    currentSection.hidden = false;
    forecastSection.hidden = false;
}

form.addEventListener("submit", e => {
    e.preventDefault();
    searchCity(input.value.trim());
});

unitButton.addEventListener("click", () => {
    useFahrenheit = !useFahrenheit;
    if (weather) render();
});

document.getElementById("locate-btn").addEventListener("click", () => {
    if (!navigator.geolocation) {
        showMessage("Your browser does not support location.");
        return;
    }
    showMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
        pos => loadWeather(pos.coords.latitude, pos.coords.longitude, "Your location"),
        () => showMessage("Location access was denied. Try searching for a city instead.")
    );
});

// Load the last city searched, or Johannesburg the first time
searchCity(localStorage.getItem("lastCity") || "Johannesburg");
