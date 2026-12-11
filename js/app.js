// app.js - shared code used by every page (owner: Team, Team ID 19004124)
// app.js - code shared by every UniQueue page
//  1. services data
//  2. saved state (localStorage) and helper functions
//  3. header, footer, dark mode, dialogs, messages
// ==========================================================

// ---------- 1. Services (fixed data used by all pages) ----------
const SERVICES = [
  { id: "academic", name: "Academic Affairs", category: "Academic",
    description: "Course registration, transcripts and academic records.",
    location: "Building A, Room 102", hours: "Sun-Thu, 09:00-15:00",
    bring: "Student ID card", open: true },
  { id: "student", name: "Student Affairs", category: "Student life",
    description: "Activities, clubs, student certificates and ID replacement.",
    location: "Building B, Ground floor", hours: "Sun-Thu, 09:00-16:00",
    bring: "Student ID card (or a police report if it was lost)", open: true },
  { id: "it", name: "IT Support", category: "IT",
    description: "Wi-Fi access, university email and portal password resets.",
    location: "Building M2, Room 210", hours: "Sun-Thu, 08:30-16:30",
    bring: "Student ID card and your laptop (for Wi-Fi problems)", open: true },
  { id: "finance", name: "Finance Office", category: "Finance",
    description: "Tuition payments, receipts and installment plans.",
    location: "Building A, Room 015", hours: "Sun-Thu, 09:00-14:00",
    bring: "Student ID card and previous payment receipts", open: true },
  { id: "library", name: "Library Desk", category: "Library",
    description: "Borrowing, room booking and printing credits.",
    location: "Library, Level 1", hours: "Closed for the semester break",
    bring: "Student ID card", open: false }
];

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
const MINUTES_PER_PERSON = 5; // waiting estimate: position x 5 minutes

function getService(id) {
  return SERVICES.find(function (s) { return s.id === id; });
}

// ---------- 2. Dates ----------
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Date -> "2026-12-03" (local time, not UTC)
function toISO(d) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}
function todayISO() { return toISO(new Date()); }
function addDays(iso, n) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + n);
  return toISO(d);
}
// "2026-12-03" -> "Thu, 3 Dec 2026"
function formatDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return DAY_NAMES[d.getDay()] + ", " + d.getDate() + " " + MONTH_NAMES[d.getMonth()] + " " + d.getFullYear();
}
function isValidISO(iso) {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !isNaN(new Date(iso + "T12:00:00").getTime());
}

// ---------- 3. Saved state ----------
const STORE_KEY = "uniqueue_state_v1";

// The demo data a new visitor starts with.
// Appointment dates are relative to today, so reminders always make sense.
function defaultState() {
  const today = todayISO();
  return {
    nextTicket: 24,
    nextAppId: 3,
    nextVisitId: 3,
    appointments: [
      { id: 1, serviceId: "it", date: addDays(today, 3), time: "10:00", status: "confirmed" },
      { id: 2, serviceId: "finance", date: addDays(today, 4), time: "11:30", status: "cancelled" }
    ],
    queues: {
      it: [
        { no: "A021", student: "Student ref 7731", status: "waiting", mine: false },
        { no: "A022", student: "Student ref 8120", status: "waiting", mine: false },
        { no: "A023", student: "Student ref 6044", status: "in service", mine: false }
      ],
      academic: [], student: [], finance: [], library: []
    },
    myTicket: null,      // { serviceId, no } when the student is in a queue
    lastPosition: null,  // used to detect a position change
    flash: null,         // one-time message for the queue page
    visits: [
      { id: 1, serviceId: "academic", date: addDays(today, -5), rated: false },
      { id: 2, serviceId: "student", date: addDays(today, -4), rated: false }
    ],
    feedback: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* corrupted or blocked storage: start fresh */ }
  return defaultState();
}
let state = loadState();
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}
function reloadState() { state = loadState(); }
function resetDemo() {
  state = defaultState();
  saveState();
}

// ---------- 4. Queue helpers (used by several pages) ----------
// Returns { service, entry, position, minutes } or null when not in a queue.
function getMyQueue() {
  if (!state.myTicket) return null;
  const list = state.queues[state.myTicket.serviceId] || [];
  const index = list.findIndex(function (e) { return e.no === state.myTicket.no; });
  if (index === -1) return null;
  return {
    service: getService(state.myTicket.serviceId),
    entry: list[index],
    position: index + 1,
    minutes: (index + 1) * MINUTES_PER_PERSON
  };
}

// Notifications are built from the current data, so they are always up to date.
//  - appointment reminders: confirmed appointments that have not passed yet
//  - queue update: only when the student is really in a queue
function getNotifications() {
  const list = [];
  const today = todayISO();
  const upcoming = state.appointments
    .filter(function (a) { return a.status === "confirmed" && a.date >= today; })
    .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  upcoming.forEach(function (a) {
    list.push({
      type: "appointment", icon: "📅", title: "Appointment reminder",
      text: getService(a.serviceId).name + " on " + formatDate(a.date) + " at " + a.time
    });
  });
  const q = getMyQueue();
  if (q) {
    list.push({
      type: "queue", icon: "🎫", title: "Queue update",
      text: q.service.name + ": your current position is " + q.position
    });
  }
  return list;
}

function getUpcomingAppointment() {
  const today = todayISO();
  const list = state.appointments
    .filter(function (a) { return a.status === "confirmed" && a.date >= today; })
    .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  return list[0] || null;
}

// ---------- 5. Small UI helpers ----------
function showMessage(el, type, text) {
  // type: "success" | "error" | "info"
  el.className = "alert alert-" + type;
  el.textContent = text;
}
function clearMessage(el) {
  el.className = "alert";
  el.textContent = "";
}
function timeNow() {
  const d = new Date();
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

// Opens a <dialog>. `content` is HTML we wrote ourselves (never user input).
function openDialog(title, content, actionsHTML) {
  const dlg = document.createElement("dialog");
  dlg.setAttribute("aria-label", title);
  dlg.innerHTML =
    '<div class="dialog-inner"><h2>' + title + "</h2><div>" + content + "</div>" +
    '<div class="dialog-actions">' + (actionsHTML || "") +
    '<button type="button" class="btn btn-ghost" data-close>Close</button></div></div>';
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.hasAttribute("data-close")) dlg.close();
  });
  dlg.addEventListener("close", function () { dlg.remove(); });
  document.body.appendChild(dlg);
  dlg.showModal();
  return dlg;
}

// Reads the service from a link such as  book.html?service=it
// The browser gives us the part after the "?" in window.location.search
// (for  book.html?service=it  that text is "?service=it").
// We cut off "?service=" and look the rest up in our services list.
// Returns the service, or undefined when the address has no (valid) service.
function getServiceFromLink() {
  const id = window.location.search.replace("?service=", "");
  return getService(id);
}

// ---------- 6. Header, footer, theme ----------
const NAV = [
  { href: "index.html", label: "Home", key: "home" },
  { href: "services.html", label: "Services", key: "services" },
  { href: "book.html", label: "Book", key: "book" },
  { href: "appointments.html", label: "Appointments", key: "appointments" },
  { href: "queue.html", label: "My Queue", key: "queue" },
  { href: "notifications.html", label: "Notifications", key: "notifications" },
  { href: "feedback.html", label: "Feedback", key: "feedback" },
  { href: "staff.html", label: "Staff", key: "staff" }
];

function renderHeader() {
  const holder = document.getElementById("site-header");
  if (!holder) return;
  const active = document.body.getAttribute("data-page");
  const links = NAV.map(function (item) {
    const current = item.key === active ? ' aria-current="page"' : "";
    const badge = item.key === "notifications"
      ? ' <span class="badge-count" id="notif-count" aria-label="unread notifications">0</span>' : "";
    return '<a href="' + item.href + '"' + current + ">" + item.label + badge + "</a>";
  }).join("");
  holder.innerHTML =
    '<header class="site-header"><div class="header-inner">' +
    '<a class="logo" href="index.html" aria-label="UniQueue home"><span class="logo-uni">Uni</span><span>Queue</span></a>' +
    '<button class="btn btn-ghost menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="main-nav">Menu</button>' +
    '<nav class="main-nav" id="main-nav" aria-label="Main">' + links + "</nav>" +
    '<div class="header-right"><span class="user-label">Student: Sample User</span>' +
    '<button class="btn btn-ghost" id="theme-toggle" type="button"></button></div>' +
    "</div></header>";

  document.getElementById("menu-toggle").addEventListener("click", function () {
    const nav = document.getElementById("main-nav");
    const open = nav.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
  updateThemeButton();
  updateBadge();
}

function renderFooter() {
  const holder = document.getElementById("site-footer");
  if (!holder) return;
  holder.innerHTML =
    '<footer class="site-footer">' +
    '<button type="button" data-info="help">Help</button>' +
    '<button type="button" data-info="contact">Contact</button>' +
    '<button type="button" data-info="about">About UniQueue</button>' +
    "<span>BINF 301, Team ID 19004124: PD3 website</span></footer>";
  holder.addEventListener("click", function (e) {
    const which = e.target.getAttribute("data-info");
    if (which) showInfoDialog(which);
  });
}

function showInfoDialog(which) {
  if (which === "help") {
    const dlg = openDialog("Help",
      "<p>Use the menu to browse <strong>Services</strong>, <strong>Book</strong> an appointment, " +
      "or join a queue from <strong>My Queue</strong>. Notifications and Feedback are in the menu too.</p>" +
      '<p class="hint">Demo data is saved in this browser only. Use the button below to start again from the sample data.</p>',
      '<button type="button" class="btn btn-outline" id="reset-demo">Reset demo data</button>');
    dlg.querySelector("#reset-demo").addEventListener("click", function () {
      resetDemo();
      window.location.reload();
    });
  } else if (which === "contact") {
    openDialog("Contact",
      "<dl><dt>Student Services</dt><dd>services@uniqueue.example</dd>" +
      "<dt>IT Support</dt><dd>Building M2, Room 210</dd></dl>" +
      '<p class="hint">Sample contact details for this course project.</p>');
  } else {
    openDialog("About UniQueue",
      "<p>UniQueue helps students book campus service appointments, join a digital queue, " +
      "follow their waiting time and give feedback. Built for BINF 301 (Information and Communication Architecture), " +
      "GIU, Team ID 19004124.</p>");
  }
}

function updateBadge() {
  const el = document.getElementById("notif-count");
  if (el) el.textContent = getNotifications().length;
}

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}
function updateThemeButton() {
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = currentTheme() === "dark" ? "Light mode" : "Dark mode";
}
function toggleTheme() {
  const next = currentTheme() === "dark" ? "light" : "dark";
  if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  try { localStorage.setItem("uniqueue_theme", next); } catch (e) { /* ignore */ }
  updateThemeButton();
}

// If another browser tab changes the data (for example staff updates the queue),
// pages can listen with onStateChange(callback) and redraw themselves.
function onStateChange(callback) {
  window.addEventListener("storage", function (e) {
    if (e.key === STORE_KEY) { reloadState(); updateBadge(); callback(); }
  });
}

renderHeader();
renderFooter();
