# UniQueue - every JavaScript concept in the project, explained simply

Use this to prepare for the presentation and the Q&A. Every example below is taken from
(or is a tiny version of) the real code in `js/`.

**How the labels work.** I checked the course files I was given (Labs 5-8 and Tutorial 8).

- ✅ = this concept appears in those files, so you have seen it in class.
- 🔶 = it does **not** appear in those files. It is very likely taught in Lab 9 and Lab 10
  ("JavaScript in your web pages", live API), but check your slides and make sure you can
  explain it. These are the ones to study hardest.

---

## Part 1 - The basics of any program (Lab 8)

### 1. Variables: `const` and `let` ✅
A variable is a named box that holds a value.
```js
const searchInput = document.getElementById("search");  // never changes -> const
let selectedTime = null;                                  // changes later -> let
```
- `const` = the name always points to the same value. Use it by default.
- `let` = the value can change later with `=`.
- We never use `var` (the old way).

### 2. Data types ✅ (strings, numbers, booleans) / 🔶 (null, arrays, objects)
| Type | Example from the project |
|---|---|
| String (text) | `"IT Support"` |
| Number | `5`, `24` |
| Boolean (true/false) | `open: true` |
| `null` (means "nothing yet") 🔶 | `let selectedTime = null;` |
| Array (a list) ✅ (Tutorial 8) | `const SLOTS = ["09:00", "09:30", ...]` |
| Object (a group of named values) 🔶 | `{ id: "it", name: "IT Support", open: true }` |

Objects are how we describe one service, one appointment, one queue entry.
You read a value with a dot: `service.name`. You can also use brackets with a variable:
`state.queues[serviceId]` (this means "the queue whose name is stored in `serviceId`").
`SERVICES` is an array of objects, and `state` is one big object that holds everything the app remembers.

### 3. Operators ✅
- Maths: `+ - * /` and `%` (remainder). Example: `position * MINUTES_PER_PERSON` gives the waiting time.
- Comparison: `===` (is equal to), `!==` (is not equal to), `<`, `<=`, `>`, `>=`.
  Always use three equals signs. One `=` **assigns**, `===` **compares**.
- Joining text with `+`: `"Position " + q.position`.
- Logical operators 🔶: `&&` means "and", `||` means "or", `!` means "not".
  `if (!service.open && date < todayISO())` only runs when both parts are true.
- Ternary `condition ? A : B` 🔶 is a one-line if/else.
  `const badge = s.open ? "Open badge" : "Closed badge";` means "if open, use A, otherwise B".

### 4. Functions ✅
A function is a named block of code you can run again and again. It can take inputs
(parameters) and give back an answer (`return`).
```js
function getService(id) {
  return SERVICES.find(function (s) { return s.id === id; });
}
const it = getService("it");   // calling the function
```
- **Declaration** = writing the function. **Call** = running it with `name(...)`.
- Our functions each do one job (`formatDate`, `drawSlots`, `saveState`, ...), which keeps the code readable.
- **Callback functions** (functions inside `( )`). `filter(function (s) {...})` hands a small function
  to another function. Tutorial 8 writes the same thing as an arrow function `s => ...`; in this
  project we write `function (s) { ... }`. They mean the same thing.
- **Immediately-invoked function** 🔶 in `theme.js`: `(function () { ... })();` runs once straight away
  and keeps its variables private. You can say: "it just runs the theme code once when the page loads".

### 5. Conditions: `if / else if / else` ✅
```js
if (!selectedTime) return showMessage(messageBox, "error", "Please choose an available time.");
```
Every action in the project follows the same pattern: **check the wrong cases first and
`return` early with an error message**. Only if everything is fine do we change data.
This is called an *early return* and avoids deeply nested ifs.

### 6. Loops ✅
```js
for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);   // book.js
```
A `for` loop repeats code. It has: start (`let i = 0`), condition (`i < text.length`), step (`i++`).
`for (const id in state.queues)` 🔶 (in `queue.js`) loops over every **key** of an object
(here: each service id).

Most of our repeating is done with array methods instead (next section).

### 7. Printing ✅
Lab 8 uses `console.log`. In a real page we show things by changing the page instead
(`textContent`, `innerHTML`, see Part 3). We don't leave `console.log` in the final code.

---

## Part 2 - Arrays and their methods (Tutorial 8 + the array summary)

An array is an ordered list. Methods used in the project:

| Method | What it does | Where we use it | Course |
|---|---|---|---|
| `forEach(fn)` | run `fn` for every item | draw rating buttons, add category options | ✅ |
| `map(fn)` | make a **new** array by changing every item | turn services into HTML cards | ✅ |
| `filter(fn)` | keep only items that pass a test | search results, active entries | ✅ |
| `find(fn)` | the **first** item that matches (or `undefined`) | `getService(id)` | ✅ |
| `push(x)` | add to the end | add a new appointment | ✅ |
| `reverse()` | flip the order | newest feedback first | ✅ |
| `findIndex(fn)` | position of the first match (or `-1`) | where am I in the queue? | 🔶 |
| `some(fn)` | `true` if **any** item matches | is this time already booked? | 🔶 |
| `sort(fn)` | order the items | appointments by date | 🔶 |
| `slice()` | make a copy | sort a copy so the original isn't changed | 🔶 |
| `join("")` | glue an array of strings into one string | build the HTML text | 🔶 |
| `indexOf(x)` | position of `x` (or `-1`) | avoid duplicate categories | 🔶 |
| `.length` | how many items | `list.length === 0` means "empty" | 🔶 |

**The most important idea:** *position = index + 1*. If you are the first item in the
queue array, your index is `0` and your position is `1`. Waiting time is `position * 5`.

---

## Part 3 - Making the page react (the DOM) 🔶

The **DOM** is the browser's live copy of your HTML page. JavaScript can read and change it.

### 8. Finding elements
```js
const box = document.getElementById("results");        // one element by its id
document.querySelector(".pills");                      // first match of a CSS selector
document.querySelectorAll(".rate-btn");                // all matches (a list)
```
It is the same CSS selector idea from your CSS lab (`.class`, `#id`).

### 9. Changing what the user sees
| Code | Meaning |
|---|---|
| `el.textContent = "Hi"` | set plain text (safe, no HTML is read) |
| `el.innerHTML = "<p>Hi</p>"` | set HTML (we use it only with text we wrote ourselves) |
| `el.value` | what the user typed / selected in an input |
| `el.disabled = true` | grey out a button/input |
| `el.hidden = true` | hide an element |
| `el.className = "alert alert-error"` | set all CSS classes |
| `el.classList.toggle("on", true)` | add/remove one class |
| `el.setAttribute("aria-pressed", "true")` | set an HTML attribute; `getAttribute`, `removeAttribute`, `hasAttribute` read/remove/check |

**Why `textContent` for feedback comments?** A student could type `<b>` or a script.
`textContent` shows it as plain text, so it can't break the page. (We even test this.)

**Creating elements:** `document.createElement("button")` makes a new element,
`parent.appendChild(child)` puts it on the page, `el.remove()` removes it.

### 10. Events: reacting to the user
```js
document.getElementById("clear-btn").addEventListener("click", function () {
  searchInput.value = "";
  showServices();
});
```
`addEventListener("what happened", function)` means "when this happens, run this function."
Events we use:
- `click` (buttons, cards, pills), `submit` (forms), `input` (every keystroke in the search box), `change` (dropdown/date changed).
- `storage` (another browser tab changed the saved data).

The function receives an **event object**, we call it `e`:
- `e.preventDefault()` stops the browser's default action. For a form it stops the page from reloading.
- `e.target` is the exact element that was clicked.
- `this` (used once, in the menu button) also means "the element that was clicked".

**Event delegation:** instead of adding a click listener to each of 20 buttons, we add *one*
listener to the container and ask `e.target` what was clicked:
```js
resultsBox.addEventListener("click", function (e) {
  const id = e.target.getAttribute("data-id");   // does this element have data-id?
  if (id) openDetails(id);
});
```
This works even for buttons we create later. The `data-id="it"` text on each button is a
**data attribute**: a place to store a small value in HTML.

### 11. The "draw" pattern
Almost every page has a function like `drawQueue()` or `drawAppointments()`:
**data changes -> call draw -> the page is rebuilt from the data.** We never edit the page
piece by piece. We keep the data correct and redraw. That is why the page never gets out of sync.

---

## Part 4 - Remembering data between pages 🔶

### 12. `localStorage` and JSON
`localStorage` is a small storage space inside the browser that **survives page changes
and closing the browser**. It can only store text, so we convert:
```js
localStorage.setItem("uniqueue_state_v1", JSON.stringify(state));   // object -> text, save
const state = JSON.parse(localStorage.getItem("uniqueue_state_v1")); // text -> object, load
```
- `JSON.stringify` turns our object into text. `JSON.parse` turns text back into an object.
- This is our "database". There is no server. (A real company would use a server + database.)
- `saveState()` = save, `loadState()` = load, `reloadState()` = reload before acting because
  another tab might have changed the data, `resetDemo()` = go back to the starting data.
- `state` lives in `app.js`. Pages share it because `app.js` loads **before** the page script.

### 13. The `storage` event
`window.addEventListener("storage", ...)` fires in *other* open tabs when one tab changes
localStorage. That's how the student's queue page updates when staff click in another tab.

### 14. Reading the link: `window.location.search`
Links like `book.html?service=it` carry a value after the `?`.
```js
function getServiceFromLink() {
  const id = window.location.search.replace("?service=", "");   // "?service=it" -> "it"
  return getService(id);                                        // the service, or undefined
}
```
- `window.location.search` is the text from the `?` onwards.
- `.replace("old", "new")` swaps part of a string. Here we cut `?service=` off, so only `it` remains.
- If the value is nonsense, `getService` finds nothing, so it is safely ignored.
- Used so the Home shortcut cards, the details window and "Join queue" can open the right service.

### 15. `window.location.reload()`
Reloads the page. Used by "Reset demo data" to redraw from the starting data.

### 16. `setInterval(fn, 10000)`
Runs `fn` every 10,000 ms (10 s). The queue page uses it to refresh itself automatically.
(`setTimeout` from Tutorial 8 ✅ runs once after a delay; `setInterval` repeats.)

### 17. `confirm("question")`
A built-in function that opens the browser's OK / Cancel box and gives back `true` or `false`.
```js
const yes = confirm("Leave the queue? ...");
if (!yes) return;      // the student pressed Cancel -> do nothing
```
It is a function call exactly like `console.log(...)`, and the answer is a boolean used in an `if`.
It **pauses** the code until the user answers, which is why we need nothing more complicated.

### 18. The `<dialog>` element
HTML has a built-in pop-up window: `<dialog>`. `dialog.showModal()` opens it with a dark
backdrop and `dialog.close()` closes it. We use it for service details and the Help / Contact /
About windows (function `openDialog` in `app.js`).

---

## Part 5 - Strings, numbers and dates

### 19. Strings (text) methods
| Method | Example | Use |
|---|---|---|
| `trim()` | `"  hi ".trim()` -> `"hi"` | ignore spaces; a spaces-only comment becomes `""` |
| `toLowerCase()` / `toUpperCase()` | `"IT".toLowerCase()` | search ignores capital letters |
| `indexOf("x")` | position or `-1` | partial search: `name.indexOf(text) !== -1` |
| `replace("a","b")` | | read the link (see 14) |
| `padStart(2, "0")` | `"5"` -> `"05"` | make dates/times like `07` and ticket `A024` |
| `charCodeAt(i)` | letter -> number | the simple rule that marks some booking times as taken |
All these work on text; none of them changes the original, they give back a new string.

### 20. Regular expressions (regex) 🔶 (the hardest bit, only two uses)
```js
/^A\d{3}$/.test("A024")   // true: "A" followed by exactly 3 digits
```
A regex is a pattern. `^` start, `$` end, `\d` a digit, `{3}` exactly three. `.test(text)` gives `true/false`.
Used to check a queue reference ("A024") and a date text ("2026-12-03").
If you don't want to explain it, tell me and I'll replace it with `text.length === 4 && text[0] === "A"`.

### 21. Numbers
- `Math.round(27.4)` -> `27` (rounds the weather temperature).
- `Number("5")` turns text into a number; `String(5)` turns a number into text.
- `Number.isInteger(rating)` checks for a whole number. With `rating < 1 || rating > 5` it
  is how feedback rejects 0, 9 or 2.5.
- `typeof x !== "number"` checks the type of a value (used to be sure the API gave a real temperature).

### 22. Dates
```js
const d = new Date();         // right now
d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getDay(), d.getHours(), d.getMinutes()
```
- `getMonth()` starts at 0 (January = 0), so we add 1.
- `getDay()` gives 0-6 (Sunday = 0); we turn it into "Sun, Mon..." with an array.
- Dates are stored as text `"2026-12-03"`. That format sorts correctly **as text**
  (so we can compare `date < todayISO()`).
- Helpers: `toISO`, `todayISO`, `addDays`, `formatDate`, `isValidISO`.

---

## Part 6 - The live API (Tutorial 8) ✅ / 🔶

### 23. `async`, `await`, `fetch` ✅
Getting data from the internet takes time, and the page must not freeze. So:
```js
async function loadWeather() {
  try {
    const response = await fetch(WEATHER_URL);   // ask the Open-Meteo server, wait for the reply
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();          // turn the reply text into a JS object
    // ... show data.current.temperature_2m ...
  } catch (err) {
    // ... show "Could not load the live weather" + Try again button ...
  }
}
```
- `async` marks the function as one that can wait. `await` pauses *this function* until the answer
  arrives, while the rest of the page keeps working.
- `fetch(url)` makes the request. `response.ok` is `true` for status 200-299. `response.json()` converts the reply.
- **`try / catch` 🔶:** run the risky code in `try`. If anything fails (no internet, or our `throw`), JavaScript
  jumps to `catch` instead of crashing. That is our **error handling**.
- `throw new Error("...")` makes our own error on purpose (so `catch` handles a bad status the same way).
- **Loading state:** we show "Loading live weather..." before the request, then replace it with the result or the error.
- This is the only `async` function in the project.
- Trade-off to mention: there is no timeout, so on a very bad connection the "Loading..." text can stay
  for a while. (The browser eventually gives up and shows the error.)

---

## Part 7 - How the project is organised

### 24. Scripts and scope
- Every page loads `app.js` first and then its own file (e.g. `queue.js`).
- Variables and functions written at the top level of `app.js` (like `state`, `getService`, `saveState`)
  can be used by the page file, because both are loaded by the same page.
- The order matters. That's why `<script src="js/app.js">` comes before `<script src="js/queue.js">`,
  both at the bottom of `<body>` (Lab 8).

### 25. Ideas worth naming in the presentation
- **Single source of truth:** all data is in `state`; the page is only a picture of it.
- **Derived data:** notifications are *calculated* from appointments + queue each time
  (`getNotifications()`), not stored, so they can never be out of date.
- **Validation pattern:** check bad input first -> show an error and `return` -> otherwise save + show success.
- **Reuse:** one shared header/footer/messages/dialog code in `app.js` for all 8 pages.
- **Separation of concerns:** HTML = structure, CSS = looks, JS = behaviour.
- **Security habit:** `textContent` for anything a user typed.

---

## Part 8 - What each file does (one line each)

| File | Job | Main functions |
|---|---|---|
| `theme.js` | apply saved dark/light theme before the page shows | (runs once) |
| `app.js` | services data, saved state, dates, queue/notification helpers, header, footer, dialogs | `getService`, `loadState`, `saveState`, `getMyQueue`, `getNotifications`, `renderHeader`, `openDialog`, `showMessage`, `getServiceFromLink` |
| `home.js` | ticket, shortcuts, activity cards, **live weather** | `renderHome`, `loadWeather`, `describeWeather` |
| `services.js` | search + category filter + details window | `showServices`, `openDetails` |
| `book.js` | choose service/date/time, validation, confirm | `isTaken`, `isPast`, `drawSlots`, submit handler |
| `appointments.js` | table, cancel with `confirm()` | `drawAppointments` |
| `queue.js` | join, ticket, refresh, leave, look-up | `drawQueue`, join/leave/lookup handlers |
| `notifications.js` | list + filter buttons | `drawNotifications` |
| `feedback.js` | visit + rating + comment validation, history | `fillVisits`, `drawRating`, `drawHistory` |
| `staff.js` | staff table, status changes | `drawStaff`, `changeStatus` |

---

## Part 9 - Questions you may be asked (with short answers)

1. **Why `const` instead of `let`?** The value never changes; it prevents mistakes.
2. **What's the difference between `==` ... `===`?** We only use `===`, which also checks the type.
3. **Why `e.preventDefault()` on forms?** Otherwise the browser reloads the page and our JavaScript never runs.
4. **Why `reloadState()` before an action?** Another tab (e.g. staff) may have changed the data.
5. **How does position/wait time work?** Position = index in the queue array + 1. Wait = position x 5 minutes.
6. **Why `filter` and not a `for` loop?** It says exactly what we want ("keep these") in one line.
7. **What happens if the API fails?** `fetch` throws or `response.ok` is false -> `catch` shows an error and a Try again button.
8. **Where is the data stored?** In the browser's `localStorage`, converted with `JSON.stringify/parse`.
9. **Why `textContent` for feedback?** So typed HTML can't change the page.
10. **What is `await` doing?** It pauses only that function until the server answers; the page stays responsive.
11. **Why does the notification count change by itself?** Notifications are calculated from the current data every time.
12. **What does the `?service=it` in a link do?** It tells the next page which service to open; `window.location.search` reads it.
13. **Why is the date stored as `2026-12-03`?** It sorts and compares correctly as plain text.
14. **How would you make this a real system?** Add a server and database instead of `localStorage`, and real login for staff.

---

## Part 10 - Study priority

1. First, the ✅ ones: variables, functions, `if`, arrays (`filter`/`find`/`map`/`forEach`), `fetch` + `async/await`.
2. Then the DOM trio you'll definitely be asked about: `getElementById`, `addEventListener`, `textContent` / `innerHTML`.
3. Then `localStorage` + `JSON`, and `try/catch`.
4. Last, the small extras: `confirm()`, `window.location.search`, `setInterval`, regex, `<dialog>`.

If a concept is too much to explain, ask me to simplify that part. Understanding your own code scores
better than having complex code you can't explain.
