
const cities = {
    trichy: {
        name: "Tiruchirappalli",
        latitude: 10.7905,
        longitude: 78.7047
    },
    chennai: {
        name: "Chennai",
        latitude: 13.0827,
        longitude: 80.2707
    },
    madurai: {
        name: "Madurai",
        latitude: 9.9252,
        longitude: 78.1198
    },
    coimbatore: {
        name: "Coimbatore",
        latitude: 11.0168,
        longitude: 76.9558
    },
    salem: {
        name: "Salem",
        latitude: 11.6643,
        longitude: 78.1460
    },
    tirunelveli: {
        name: "Tirunelveli",
        latitude: 8.7139,
        longitude: 77.7567
    },
    thanjavur: {
        name: "Thanjavur",
        latitude: 10.7870,
        longitude: 79.1378
    },
    vellore: {
        name: "Vellore",
        latitude: 12.9165,
        longitude: 79.1325
    },
    erode: {
        name: "Erode",
        latitude: 11.3410,
        longitude: 77.7172
    },
    thoothukudi: {
        name: "Thoothukudi",
        latitude: 8.7642,
        longitude: 78.1348
    }
};

// Weather code descriptions and icons
function getWeatherInfo(code) {
    if (code === 0) {
        return { description: "Clear Sky", icon: "☀️" };
    }

    if (code === 1) {
        return { description: "Mainly Clear", icon: "🌤️" };
    }

    if (code === 2) {
        return { description: "Partly Cloudy", icon: "⛅" };
    }

    if (code === 3) {
        return { description: "Overcast", icon: "☁️" };
    }

    if ([45, 48].includes(code)) {
        return { description: "Foggy", icon: "🌫️" };
    }

    if ([51, 53, 55].includes(code)) {
        return { description: "Drizzle", icon: "🌦️" };
    }

    if ([56, 57].includes(code)) {
        return { description: "Freezing Drizzle", icon: "🌧️" };
    }

    if ([61, 63, 65].includes(code)) {
        return { description: "Rain", icon: "🌧️" };
    }

    if ([66, 67].includes(code)) {
        return { description: "Freezing Rain", icon: "🌧️" };
    }

    if ([71, 73, 75, 77].includes(code)) {
        return { description: "Snow", icon: "❄️" };
    }

    if ([80, 81, 82].includes(code)) {
        return { description: "Rain Showers", icon: "🌦️" };
    }

    if ([85, 86].includes(code)) {
        return { description: "Snow Showers", icon: "🌨️" };
    }

    if ([95, 96, 99].includes(code)) {
        return { description: "Thunderstorm", icon: "⛈️" };
    }

    return { description: "Weather Unavailable", icon: "🌤️" };
}

// Display current date
function displayDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// Fetch weather for the selected city
async function getWeather(cityKey) {
    const city = cities[cityKey];

    if (!city) {
        showStatus("Please select a valid city.");
        return;
    }

    const button = document.getElementById("searchButton");
    const status = document.getElementById("statusMessage");

    button.disabled = true;
    button.textContent = "Loading...";
    status.textContent = "Fetching weather information...";

    const url =
        "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${city.latitude}` +
        `&longitude=${city.longitude}` +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&timezone=Asia%2FKolkata" +
        "&forecast_days=5";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather service is unavailable.");
        }

        const data = await response.json();

        displayCurrentWeather(city, data);
        displayForecast(data.daily);

        status.textContent =
            "Weather information updated successfully.";

    } catch (error) {
        console.error(error);

        status.textContent =
            "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        button.disabled = false;
        button.textContent = "Get Weather";
    }
}

// Display current weather
function displayCurrentWeather(city, data) {
    const current = data.current;
    const weather = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent = city.name;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("weatherDescription").textContent =
        weather.description;

    document.getElementById("weatherIcon").textContent =
        weather.icon;

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        Math.round(current.wind_speed_10m) + " km/h";
}

// Display 5-day forecast
function displayForecast(daily) {
    const forecastGrid = document.getElementById("forecastGrid");

    forecastGrid.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T12:00:00");

        const dayName = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const weather = getWeatherInfo(daily.weather_code[i]);

        const maxTemp = Math.round(
            daily.temperature_2m_max[i]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[i]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <p class="day">${dayName}</p>

            <div class="icon">
                ${weather.icon}
            </div>

            <p class="condition">
                ${weather.description}
            </p>

            <p class="max-temp">
                ${maxTemp}°C
            </p>

            <p class="min-temp">
                ${minTemp}°C
            </p>
        `;

        forecastGrid.appendChild(card);
    }
}

// Display status message
function showStatus(message) {
    document.getElementById("statusMessage").textContent =
        message;
}

// Button click event
document.getElementById("searchButton").addEventListener(
    "click",
    function () {
        const selectedCity =
            document.getElementById("citySelect").value;

        getWeather(selectedCity);
    }
);

// Update weather when city selection changes
document.getElementById("citySelect").addEventListener(
    "change",
    function () {
        getWeather(this.value);
    }
);

// Start dashboard
displayDate();
getWeather("trichy");
