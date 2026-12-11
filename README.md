# UniQueue - Campus services appointments and live queue

BINF 301 Information and Communication Architecture, GIU. Team ID: 19004124.
PD3: multi-page website (HTML5, CSS3, vanilla JavaScript) with a live public API.
The look follows the approved PD2 Figma design.

## 1. How to run

No installation and no build step.

- **Simplest:** double-click `index.html` (opens in your browser).
- **Recommended (works like a real website):** open a terminal in this folder and run
  `python -m http.server 8000`, then open <http://localhost:8000>.
  (VS Code users: install "Live Server", right-click `index.html`, "Open with Live Server".)

The live weather needs an internet connection. Everything else works offline
(the Inter font falls back to a system font offline).

## 2. Folder structure

```
UniQueue/
  index.html            Home
  services.html         F1 Service Directory      (Fares Omar 19004124)
  book.html             F2 Appointment Booking    (Johnny Hany 19006575)
  appointments.html     F2 My appointments + cancel (Johnny Hany 19006575)
  queue.html            F3 Live Queue Tracking    (Sufyan Emam 19003282)
  notifications.html    F4 Notifications          (Youssef Ismail 19001557)
  feedback.html         F5 Feedback & Ratings     (Yehia Osama 19006551)
  staff.html            F6 Staff Queue Management (unassigned in PD1)
  css/style.css         ONE shared stylesheet (colors, components, responsive, dark mode)
  js/theme.js           applies saved dark/light theme before the page paints
  js/app.js             shared code: services data, saved data, header, footer, dialogs
  js/home.js ... staff.js   one script per page
  JS_CONCEPTS.md        every JavaScript concept used, explained for your presentation
```

## 3. Implemented features

- **Shared:** header with the 8-page menu (current page highlighted), live notification
  badge, footer with working Help / Contact / About dialogs, breadcrumb on every page,
  dark mode (saved), phone menu, hover effects and transitions, responsive on desktop,
  tablet and mobile.
- **Home:** welcome, three action buttons, queue ticket, service shortcuts, "My activity"
  (upcoming appointment + queue status, both live), live weather card (API).
- **Services (F1):** list of 5 services with Open/Closed badges, search (partial name),
  category filter, Clear, "View details" window (location, hours, what to bring) with Book
  and Join-queue links, empty state "No services found. Try another search."
- **Book (F2):** choose service, date and time; unavailable times are struck through and
  disabled; live summary; validation (no time, past date, empty date, closed service, time
  taken meanwhile); confirmation message.
- **Appointments (F2):** table with status badges; Cancel with the browser's built-in `confirm()` box (OK / Cancel);
  message if the appointment is already cancelled or missing; empty state; "Book another".
- **Queue (F3):** join a queue (closed service is refused with an explanation), ticket with
  number, position and waiting time (position x 5 minutes), Queue open/closed badge,
  Refresh status, Leave queue (asks with `confirm()` first), "position changed" message, auto-refresh
  every 10 seconds, queue-reference checker (invalid reference -> "No active queue entry").
- **Notifications (F4):** appointment reminders (confirmed, not yet passed) and queue
  updates (only while in a queue); All / Appointments / Queue updates filters; empty state.
- **Feedback (F5):** choose a completed visit, rating 1-5, optional comment (spaces-only is
  rejected), success message, "Your feedback" list.
- **Staff (F6):** pick a service, see Waiting / In service counts, "Mark in service" and
  "Mark completed" (students move waiting -> in service -> completed), Refresh, validation
  for missing entries and invalid status changes, empty state "No students currently waiting."

The pages are connected: joining a queue on **My Queue** makes the entry appear in **Staff**;
staff actions change the position shown on **My Queue**, **Home** and **Notifications**;
completing the student's turn adds a visit to **Feedback**.

## 4. Live API documentation

**Open-Meteo** - free, public, no API key. Docs: <https://open-meteo.com/en/docs>
Used on the Home page ("Campus weather") so students can decide whether to visit campus
in person or book/queue online.

**Endpoint**

```
GET https://api.open-meteo.com/v1/forecast
    ?latitude=30.03&longitude=31.47
    &current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m
    &timezone=auto
```

**JSON returned** (shape from the Open-Meteo documentation; the numbers are illustrative):

```json
{
  "latitude": 30.03,
  "longitude": 31.47,
  "timezone": "Africa/Cairo",
  "current_units": { "temperature_2m": "°C", "wind_speed_10m": "km/h" },
  "current": {
    "time": "2026-12-11T19:00",
    "temperature_2m": 24.1,
    "apparent_temperature": 23.0,
    "relative_humidity_2m": 45,
    "weather_code": 1,
    "wind_speed_10m": 11.2
  }
}
```

**Implementation** (`js/home.js`, function `loadWeather`)

1. Show "Loading live weather...".
2. `await fetch(WEATHER_URL)` inside an `async` function (Tutorial 8 pattern).
3. If the response is not OK, or the JSON has no `current.temperature_2m`, throw an error.
4. Otherwise read `data.current`, turn `weather_code` into words (`describeWeather`), and
   write temperature, description, feels-like, humidity, wind and the update time into the card.
5. In `catch`, show "Could not load the live weather..." with a **Try again** button.

**For the demo:** take a screenshot or screen recording of the weather card in case the
internet is down (the course asks for this).

## 5. How the code works (for your Q&A)

**Where data lives.** There is no server. `js/app.js` keeps one object called `state`
(appointments, queues, the student's ticket, visits, feedback) and saves it in the browser's
`localStorage` under one key. Every page calls `reloadState()` before changing something,
then `saveState()`. That is why all pages stay consistent.

**Shared header/footer.** Each HTML page has an empty `<div id="site-header">`. `app.js`
fills it with the same menu everywhere and marks the current page using
`<body data-page="...">`. Change the menu once and all pages change.

**Queue maths.** A queue is an array in `state.queues[serviceId]`. A student's position is
their index in that array + 1. Waiting time = position x 5 minutes.
"Mark completed" removes the entry, so everyone behind moves up one place.

**Notifications are calculated, not stored.** `getNotifications()` looks at the current
appointments and queue every time. So a cancelled appointment or a left queue disappears
automatically, which is what the acceptance criteria ask for.

**Booking times.** `isTaken()` says a time is unavailable if the student already booked it,
or if a simple rule marks it as booked by others (the same result every time for the same
service, date and time). `isPast()` blocks times that have already passed today.

**Validation pattern used everywhere:** check the bad cases first and `return` with an error
message; only if everything is fine do we change the data and show a success message.

**CSS.** One file. Colors are variables in `:root` (dark mode overrides them with
`[data-theme="dark"]`). Reusable classes: `.btn`, `.card`, `.badge`, `.ticket`, `.alert`.
Media queries at the bottom make the menu collapse and the layout stack on small screens.

**Likely questions**

- *Why localStorage?* The project needs one live API, not a backend; localStorage keeps
  the demo data between pages. A real system would use a server and database.
- *Why `reloadState()` before each action?* Another tab (for example the staff page) may
  have changed the data.
- *Where is the API used and what if it fails?* Home page, `loadWeather()`; errors show a
  message and a retry button.

## 6. Uploading to GitHub (each member from their own account)

1. One member creates the repository (for example `UniQueue`) on github.com and adds the
   others as collaborators (Settings > Collaborators).
2. In this folder:
   ```
   git init
   git add .
   git commit -m "Add UniQueue PD3 website"
   git branch -M main
   git remote add origin https://github.com/<username>/UniQueue.git
   git push -u origin main
   ```
3. Each member then clones the repository, **commits from their own account**
   (`git config user.name` / `user.email` set to their own), and pushes their own pages:
   - Fares: `services.html`, `js/services.js`
   - Johnny: `book.html`, `appointments.html`, `js/book.js`, `js/appointments.js`
   - Sufyan: `queue.html`, `js/queue.js`
   - Youssef: `notifications.html`, `js/notifications.js`
   - Yehia: `feedback.html`, `js/feedback.js`
   - Whoever takes F6: `staff.html`, `js/staff.js`
4. Do not push after the deadline (commits after it are not graded). Submit the repository
   link and a zip of this folder, once, from the point of contact.

## 7. Known limits (be honest in the Q&A)

- Data is per browser (localStorage). "Other students" in queues and booked times are demo data.
- The "Staff" page is open to everyone (there is no login in the approved design).
- Weather is real; everything else is simulated demo data.
- The demo appointments are created relative to today's date so reminders always show.
  Help > "Reset demo data" restores the starting data.

## 8. Credits / references

- Weather data: Open-Meteo (open-meteo.com), free for non-commercial use.
- Font: Inter (Google Fonts).
- Icons: standard emoji characters.
- Design: team PD2 Figma prototype (UniQueue).
- AI assistance: log every prompt in the Final Report appendix, as the course requires.
