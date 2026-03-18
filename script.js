// OpenWeatherMap API Configuration
// Replace with your own API key from https://openweathermap.org/api
const API_KEY = '4d8fb5b93d4af21d66a2948710284366'; // Demo key for testing
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const suggestions = document.getElementById('suggestions');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const weatherContainer = document.getElementById('weatherContainer');
const defaultView = document.getElementById('defaultView');
const forecastContainer = document.getElementById('forecastContainer');

// Weather data elements
const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const dateElement = document.getElementById('date');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');

// Debounce function for real-time search
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Format date
function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Format time
function formatTime(timestamp) {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// Get weather condition type for theme
function getWeatherCondition(weatherId) {
    if (weatherId >= 200 && weatherId < 300) return 'stormy';
    if (weatherId >= 300 && weatherId < 600) return 'rainy';
    if (weatherId >= 600 && weatherId < 700) return 'snowy';
    if (weatherId >= 700 && weatherId < 800) return 'cloudy';
    if (weatherId === 800) return 'sunny';
    if (weatherId > 800) return 'cloudy';
    return 'sunny';
}

// Check if it's night time
function isNightTime(sunrise, sunset, current) {
    return current < sunrise || current > sunset;
}

// Apply weather theme to body
function applyWeatherTheme(weatherId, sunrise, sunset) {
    const body = document.body;
    body.className = '';
    
    const currentTime = Math.floor(Date.now() / 1000);
    
    if (isNightTime(sunrise, sunset, currentTime)) {
        body.classList.add('night');
    } else {
        const condition = getWeatherCondition(weatherId);
        body.classList.add(condition);
    }
}

// Fetch weather data using AJAX
async function fetchWeatherData(city) {
    try {
        showLoading();
        
        // Fetch current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
        );
        
        if (!currentResponse.ok) {
            throw new Error('City not found. Please check the city name.');
        }
        
        const currentData = await currentResponse.json();
        
        // Fetch 5-day forecast
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
        );
        
        if (!forecastResponse.ok) {
            throw new Error('Failed to fetch forecast data.');
        }
        
        const forecastData = await forecastResponse.json();
        
        hideLoading();
        displayWeatherData(currentData, forecastData);
        
    } catch (err) {
        hideLoading();
        showError(err.message);
    }
}

// Display weather data in DOM
function displayWeatherData(currentData, forecastData) {
    // Hide default view, show weather container
    defaultView.classList.add('hidden');
    weatherContainer.classList.remove('hidden');
    error.classList.add('hidden');
    
    // Current weather
    cityName.textContent = currentData.name;
    country.textContent = currentData.sys.country;
    dateElement.textContent = formatDate(currentData.dt);
    
    const iconCode = currentData.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    weatherIcon.alt = currentData.weather[0].description;
    
    // Temperature
    temperature.textContent = Math.round(currentData.main.temp);
    description.textContent = currentData.weather[0].description;
    feelsLike.textContent = `Feels like ${Math.round(currentData.main.feels_like)}°C`;
    
    // Weather details
    humidity.textContent = `${currentData.main.humidity}%`;
    windSpeed.textContent = `${currentData.wind.speed} m/s`;
    pressure.textContent = `${currentData.main.pressure} hPa`;
    visibility.textContent = `${(currentData.visibility / 1000).toFixed(1)} km`;
    sunrise.textContent = formatTime(currentData.sys.sunrise);
    sunset.textContent = formatTime(currentData.sys.sunset);
    
    // Apply weather theme
    applyWeatherTheme(
        currentData.weather[0].id,
        currentData.sys.sunrise,
        currentData.sys.sunset
    );
    
    // Display forecast
    displayForecast(forecastData);
}

// Process and display forecast data
function displayForecast(forecastData) {
    forecastContainer.innerHTML = '';
    
    // Get one forecast per day (noon time)
    const dailyForecasts = [];
    const seenDates = new Set();
    
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!seenDates.has(date) && dailyForecasts.length < 5) {
            seenDates.add(date);
            dailyForecasts.push(item);
        }
    });
    
    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const iconCode = forecast.weather[0].icon;
        const temp = Math.round(forecast.main.temp);
        const conditions = forecast.weather[0].description;
        
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';
        forecastCard.innerHTML = `
            <div class="day">${dayName}</div>
            <div class="forecast-icon">
                <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="${conditions}">
            </div>
            <div class="temp">${temp}°C</div>
            <div class="conditions">${conditions}</div>
        `;
        
        forecastContainer.appendChild(forecastCard);
    });
}

// Show loading state
function showLoading() {
    loading.classList.remove('hidden');
    weatherContainer.classList.add('hidden');
    error.classList.add('hidden');
    defaultView.classList.add('hidden');
}

// Hide loading state
function hideLoading() {
    loading.classList.add('hidden');
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    error.classList.remove('hidden');
    weatherContainer.classList.add('hidden');
    defaultView.classList.add('hidden');
}

// Fetch city suggestions (for autocomplete)
async function fetchCitySuggestions(query) {
    if (query.length < 2) {
        suggestions.classList.remove('active');
        return;
    }
    
    try {
        // Using GeoAPI for city suggestions
        const response = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
        );
        
        if (!response.ok) return;
        
        const data = await response.json();
        
        if (data.length > 0) {
            suggestions.innerHTML = '';
            data.forEach(city => {
                const cityString = `${city.name}${city.state ? ', ' + city.state : ''}, ${city.country}`;
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.innerHTML = `<i class="fas fa-map-marker-alt"></i>${cityString}`;
                item.addEventListener('click', () => {
                    cityInput.value = cityString;
                    suggestions.classList.remove('active');
                    fetchWeatherData(cityString);
                });
                suggestions.appendChild(item);
            });
            suggestions.classList.add('active');
        } else {
            suggestions.classList.remove('active');
        }
        
    } catch (err) {
        console.error('Error fetching suggestions:', err);
    }
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
        suggestions.classList.remove('active');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeatherData(city);
            suggestions.classList.remove('active');
        }
    }
});

// Real-time search with debounce
cityInput.addEventListener('input', debounce((e) => {
    fetchCitySuggestions(e.target.value.trim());
}, 300));

// Close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
        suggestions.classList.remove('active');
    }
});

// Retry button
retryBtn.addEventListener('click', () => {
    error.classList.add('hidden');
    defaultView.classList.remove('hidden');
});

// Popular cities chips
document.querySelectorAll('.city-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        const city = chip.dataset.city;
        cityInput.value = city;
        fetchWeatherData(city);
    });
});

// Initialize with default city
document.addEventListener('DOMContentLoaded', () => {
    // Show default view on load
    defaultView.classList.remove('hidden');
});
