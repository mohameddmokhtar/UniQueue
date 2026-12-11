// services.js - F1 Service Directory (owner: Fares Omar, ID 19004124)
// Search by name (partial match), filter by category, open a details window.

const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const resultsBox = document.getElementById("results");
const countText = document.getElementById("result-count");

// Fill the category dropdown from the data (no duplicates)
const categories = [];
SERVICES.forEach(function (s) {
  if (categories.indexOf(s.category) === -1) categories.push(s.category);
});
categories.forEach(function (c) {
  const opt = document.createElement("option");
  opt.value = c;
  opt.textContent = c;
  categorySelect.appendChild(opt);
});

function showServices() {
  const text = searchInput.value.trim().toLowerCase(); // empty search = show everything
  const category = categorySelect.value;

  const found = SERVICES.filter(function (s) {
    const matchesText = text === "" || s.name.toLowerCase().indexOf(text) !== -1;
    const matchesCategory = category === "all" || s.category === category;
    return matchesText && matchesCategory;
  });

  if (SERVICES.length === 0) {
    resultsBox.innerHTML = '<p class="empty">No services available.</p>';
    countText.textContent = "";
    return;
  }
  if (found.length === 0) {
    resultsBox.innerHTML = '<p class="empty" style="grid-column:1/-1">No services found. Try another search.</p>';
    countText.textContent = "0 services found.";
    return;
  }

  countText.textContent = found.length + (found.length === 1 ? " service" : " services") + " shown.";
  resultsBox.innerHTML = found.map(function (s) {
    const badge = s.open
      ? '<span class="badge badge-ok">Open</span>'
      : '<span class="badge badge-bad">Closed</span>';
    return '<article class="card service-card card-hover">' +
      "<h3>" + s.name + " " + badge + "</h3>" +
      "<p>" + s.description + "</p>" +
      '<p class="place">' + s.location + "</p>" +
      '<button type="button" class="btn btn-primary" data-id="' + s.id + '">View details</button>' +
      "</article>";
  }).join("");
}

function openDetails(id) {
  const s = getService(id);
  if (!s) return;
  const status = s.open
    ? '<span class="badge badge-ok">Open</span>'
    : '<span class="badge badge-bad">Closed</span>';
  const body =
    "<p>" + s.description + "</p><dl>" +
    "<dt>Location</dt><dd>" + s.location + "</dd>" +
    "<dt>Working hours</dt><dd>" + s.hours + "</dd>" +
    "<dt>What to bring</dt><dd>" + s.bring + "</dd></dl>" +
    (s.open ? "" : '<p class="field-error">This service is closed, so booking and queues are unavailable.</p>');
  const actions = s.open
    ? '<a class="btn btn-primary" href="book.html?service=' + s.id + '">Book appointment</a>' +
      '<a class="btn btn-outline" href="queue.html?service=' + s.id + '">Join queue</a>'
    : "";
  openDialog(s.name + " " + status, body, actions);
}

document.getElementById("search-form").addEventListener("submit", function (e) {
  e.preventDefault();
  showServices();
});
searchInput.addEventListener("input", showServices);
categorySelect.addEventListener("change", showServices);
document.getElementById("clear-btn").addEventListener("click", function () {
  searchInput.value = "";
  categorySelect.value = "all";
  showServices();
  searchInput.focus();
});
resultsBox.addEventListener("click", function (e) {
  const id = e.target.getAttribute("data-id");
  if (id) openDetails(id);
});

// Links from the Home page: services.html?service=it opens that service
const linkedService = getServiceFromLink();
showServices();
if (linkedService) openDetails(linkedService.id);
