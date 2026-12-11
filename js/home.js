// home.js - Home page (owner: Team, Team ID 19004124)

function renderHome() {
  // --- Yellow ticket ---
  const ticket = document.getElementById("home-ticket");
  const q = getMyQueue();
  if (q) {
    ticket.innerHTML =
      '<span class="ticket-no">' + q.entry.no + "</span>" +
      '<span class="ticket-body"><small>Your queue ticket</small><strong>' + q.service.name +
      "</strong><small>Position " + q.position + ", about " + q.minutes + " minutes</small></span>";
  } else {
    ticket.innerHTML =
      '<span class="ticket-no">A' + String(state.nextTicket).padStart(3, "0") + "</span>" +
      '<span class="ticket-body"><small>Your next queue ticket</small><strong>IT Support</strong>' +
      "<small>Join from any device</small></span>";
  }

  // --- Service shortcuts (first four services, like the Figma) ---
  document.getElementById("shortcuts").innerHTML = SERVICES.slice(0, 4).map(function (s) {
    return '<a class="card card-hover" href="services.html?service=' + s.id + '">' +
      "<h3>" + s.name + '</h3><p style="font-weight:600;margin-top:6px">' + s.location + "</p></a>";
  }).join("");

  // --- My activity ---
  const appt = getUpcomingAppointment();
  const apptText = appt
    ? getService(appt.serviceId).name + ", " + formatDate(appt.date) + " at " + appt.time
    : "No upcoming appointments.";
  const queueText = q
    ? q.service.name + ", position " + q.position + " (about " + q.minutes + " minutes)"
    : "You aren't in a queue.";
  document.getElementById("activity").innerHTML =
    '<a class="card card-hover" href="appointments.html"><h3>Upcoming appointment</h3><p>' + apptText + "</p></a>" +
    '<a class="card card-hover" href="queue.html"><h3>Queue status</h3><p>' + queueText + "</p></a>";
}

// ---------- LIVE API: Open-Meteo (free, no key) ----------
// Documentation: https://open-meteo.com/en/docs
const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=30.03&longitude=31.47" +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
  "&timezone=auto";

// Open-Meteo "weather_code" numbers -> words
function describeWeather(code) {
  if (code === 0) return "Clear sky";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 95) return "Thunderstorm";
  return "Mixed conditions";
}

async function loadWeather() {
  const box = document.getElementById("weather");
  box.innerHTML = "<p>Loading live weather...</p>";

  try {
    const response = await fetch(WEATHER_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    const c = data.current;
    if (!c || typeof c.temperature_2m !== "number") throw new Error("Unexpected data");

    const wet = (c.weather_code >= 51 && c.weather_code <= 67) ||
                (c.weather_code >= 80 && c.weather_code <= 99);
    const tip = wet
      ? "Wet weather: book an appointment or join the queue online instead of waiting outside."
      : "Good conditions for a campus visit.";

    box.innerHTML =
      '<p class="weather-main">' + Math.round(c.temperature_2m) + "°C &middot; " + describeWeather(c.weather_code) + "</p>" +
      '<p class="hint">New Cairo campus. Feels like ' + Math.round(c.apparent_temperature) +
      "°C, humidity " + c.relative_humidity_2m + "%, wind " + Math.round(c.wind_speed_10m) +
      " km/h. Updated " + c.time.replace("T", " ") + "</p>" +
      '<p style="margin:10px 0 14px">' + tip + "</p>" +
      '<button type="button" class="btn btn-ghost" id="weather-refresh">Refresh weather</button>';
  } catch (err) {
    box.innerHTML =
      '<p class="field-error">Could not load the live weather. Check your internet connection and try again.</p>' +
      '<button type="button" class="btn btn-ghost" id="weather-refresh" style="margin-top:10px">Try again</button>';
  }
}

document.getElementById("weather").addEventListener("click", function (e) {
  if (e.target.id === "weather-refresh") loadWeather();
});

renderHome();
loadWeather();
onStateChange(renderHome);
