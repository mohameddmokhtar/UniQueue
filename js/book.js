// book.js - F2 Appointment Booking (owner: Johnny Hany, ID 19006575)
// Choose service + date -> see free times -> confirm.

const serviceSelect = document.getElementById("service");
const dateInput = document.getElementById("date");
const slotsBox = document.getElementById("slots");
const messageBox = document.getElementById("message");
let selectedTime = null;

// Fill the service dropdown. Closed services are shown but cannot be chosen.
SERVICES.forEach(function (s) {
  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name + (s.open ? "" : " (closed)");
  opt.disabled = !s.open;
  serviceSelect.appendChild(opt);
});

// Start values: ?service=it from other pages, otherwise IT Support; date = tomorrow
const wanted = getServiceFromLink();
serviceSelect.value = wanted && wanted.open ? wanted.id : "it";
dateInput.min = todayISO();
dateInput.value = addDays(todayISO(), 1);

// Is this time taken? Two reasons:
//  1. the student already has a confirmed booking for it
//  2. other students booked it (simulated, but always the same for the same service/date/time)
function isTaken(serviceId, date, time) {
  const mine = state.appointments.some(function (a) {
    return a.status === "confirmed" && a.serviceId === serviceId && a.date === date && a.time === time;
  });
  if (mine) return true;
  const text = serviceId + date + time;
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  return sum % 5 === 0;
}

// A time on today's date that has already passed cannot be booked
function isPast(date, time) {
  if (date !== todayISO()) return false;
  return time <= timeNow();
}

function isAvailable(serviceId, date, time) {
  return !isTaken(serviceId, date, time) && !isPast(date, time);
}

function drawSlots() {
  const service = getService(serviceInput());
  const date = dateInput.value;
  slotsBox.innerHTML = "";

  if (!isValidISO(date) || date < todayISO()) {
    slotsBox.innerHTML = '<p class="hint">Pick today or a future date to see the free times.</p>';
    updateSummary();
    return;
  }
  SLOTS.forEach(function (time) {
    const free = service && isAvailable(service.id, date, time);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot";
    btn.textContent = time;
    btn.disabled = !free;
    btn.setAttribute("aria-pressed", String(time === selectedTime));
    if (!free) btn.setAttribute("aria-label", time + " unavailable");
    slotsBox.appendChild(btn);
  });
  updateSummary();
}

function serviceInput() { return serviceSelect.value; }

function updateSummary() {
  const s = getService(serviceInput());
  document.getElementById("sum-service").textContent = "Service: " + (s ? s.name : "-");
  document.getElementById("sum-date").textContent =
    "Date: " + (isValidISO(dateInput.value) ? formatDate(dateInput.value) : "-");
  document.getElementById("sum-time").textContent = "Time: " + (selectedTime || "-");
}

// Choosing a different service or date clears the chosen time
function inputsChanged() {
  selectedTime = null;
  clearMessage(messageBox);
  drawSlots();
}
serviceSelect.addEventListener("change", inputsChanged);
dateInput.addEventListener("change", inputsChanged);

slotsBox.addEventListener("click", function (e) {
  if (!e.target.classList.contains("slot") || e.target.disabled) return;
  selectedTime = e.target.textContent;
  clearMessage(messageBox);
  drawSlots();
});

document.getElementById("book-form").addEventListener("submit", function (e) {
  e.preventDefault();
  reloadState(); // use the newest saved data

  const service = getService(serviceSelect.value);
  const date = dateInput.value;

  // Validation (wrong input first)
  if (!service) return showMessage(messageBox, "error", "Please choose a service.");
  if (!service.open) return showMessage(messageBox, "error", service.name + " is closed. Please choose another service.");
  if (!isValidISO(date)) return showMessage(messageBox, "error", "Please choose a date.");
  if (date < todayISO()) return showMessage(messageBox, "error", "You cannot book a date in the past.");
  if (!selectedTime) return showMessage(messageBox, "error", "Please choose an available time.");
  if (!isAvailable(service.id, date, selectedTime)) {
    selectedTime = null;
    drawSlots();
    return showMessage(messageBox, "error", "That time is no longer available. Please choose another time.");
  }

  // Save the booking
  state.appointments.push({
    id: state.nextAppId++, serviceId: service.id, date: date, time: selectedTime, status: "confirmed"
  });
  saveState();
  updateBadge();

  const booked = selectedTime;
  selectedTime = null;
  drawSlots();
  messageBox.className = "alert alert-success";
  messageBox.innerHTML = "Booking confirmed: " + service.name + ", " + formatDate(date) + " at " + booked +
    '. <a href="appointments.html">View my appointments</a>';
});

drawSlots();
