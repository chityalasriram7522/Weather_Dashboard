const iconmap = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌦️', 55: '🌧️',
    61: '🌧️', 63: '🌧️', 65: '🌧️',
    71: '❄️', 73: '❄️', 75: '❄️',
    80: '🌦️', 81: '🌧️', 82: '🌧️',
    95: '⛈️'
};

const textmap = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Rime fog',
    51: 'Drizzle', 53: 'Light drizzle', 55: 'Heavy drizzle',
    61: 'Rain', 63: 'Rain', 65: 'Heavy rain',
    71: 'Snow', 73: 'Snow', 75: 'Heavy snow',
    80: 'Rain shower', 81: 'Rain shower', 82: 'Thunderstorm',
    95: 'Thunderstorm'
};

const geticon = (c) => iconmap[c] || '☁️';
const gettext = (c) => textmap[c] || 'Unknown';

async function getcoords(city) {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
    const d = await r.json();
    if (!d.results || d.results.length === 0) throw new Error("City not found");
    return d.results[0];
}

async function getweather(lat, lon) {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl&timezone=auto`);
    return await r.json();
}

function updatecurrent(loc, w) {
    const c = w.current;
    document.querySelector(".location").textContent = `${loc.name}, ${loc.country_code || ''}`;
    document.querySelector(".date").textContent = new Date().toDateString();
    document.querySelector(".weather-icon").textContent = geticon(c.weather_code);
    document.querySelector(".temperature").textContent = Math.round(c.temperature_2m) + '°C';
    document.querySelector(".description").textContent = gettext(c.weather_code);
    document.getElementById("feellike").textContent = `Feels like: ${Math.round(c.apparent_temperature)}°C`;
    document.getElementById("humidity").textContent = `Humidity: ${c.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `Wind: ${Math.round(c.wind_speed_10m)} km/h`;
    document.getElementById("pressure").textContent = `Pressure: ${Math.round(c.pressure_msl)} hPa`;
}

function updatehourly(w) {
    const hourlyForecast = document.getElementById("hourly-forecast");
    hourlyForecast.innerHTML = '';
    for (let i = 0; i < 24; i++) {
        const time = new Date(w.hourly.time[i]).getHours();
        hourlyForecast.innerHTML += `
            <div class="hourly-item">
                <div>${time}:00</div>
                <div style="font-size: 1.5rem">${geticon(w.hourly.weather_code[i])}</div>
                <div class="values">${Math.round(w.hourly.temperature_2m[i])}°C</div>
            </div>`;
    }
}

function updatedaily(w) {
    const dailyForecast = document.getElementById("daily-forecast");
    dailyForecast.innerHTML = '';
    for (let i = 0; i < 7; i++) {
        const day = new Date(w.daily.time[i]).toLocaleDateString(undefined, { weekday: 'short' });
        dailyForecast.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;">
                <span style="width: 50px;">${day}</span>
                <span>${geticon(w.daily.weather_code[i])}</span>
                <span>${Math.round(w.daily.temperature_2m_max[i])}° / 
                ${Math.round(w.daily.temperature_2m_min[i])}°</span>
            </div>`;
    }
}

document.getElementById("submit").addEventListener("click", async () => {
    const city = document.getElementById("giveinput").value;
    const errorDiv = document.getElementById("error");
    const loadingDiv = document.getElementById("loading");

    if (!city) return;

    try {
        errorDiv.style.display = 'none';
        loadingDiv.style.display = 'block';
        
        const coords = await getcoords(city);
        const weather = await getweather(coords.latitude, coords.longitude);
        
        updatecurrent(coords, weather);
        updatehourly(weather);
        updatedaily(weather);
        
        loadingDiv.style.display = 'none';
    } catch (err) {
        loadingDiv.style.display = 'none';
        errorDiv.textContent = err.message;
        errorDiv.style.display = 'block';
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('open-btn');
    const wrapper = document.getElementById('shutter-wrapper');

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            wrapper.classList.add('reveal');
             setTimeout(() => {
                wrapper.style.display = 'none';
            }, 1300);
        });
    }
});

 