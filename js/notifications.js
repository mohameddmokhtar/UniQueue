// notifications.js - F4 Notifications (owner: Youssef Ismail, ID 19001557)
// Appointment reminders + queue updates, with filter buttons.

const listEl = document.getElementById("list");
let filter = "all";

function drawNotifications() {
  const all = getNotifications();
  const shown = all.filter(function (n) { return filter === "all" || n.type === filter; });

  if (all.length === 0) {
    listEl.innerHTML = '<p class="empty">You have no notifications yet.</p>';
  } else if (shown.length === 0) {
    listEl.innerHTML = '<p class="empty">' +
      (filter === "appointment" ? "No appointment reminders right now." : "No queue updates right now.") + "</p>";
  } else {
    listEl.innerHTML = shown.map(function (n) {
      return '<article class="card notif"><span class="notif-icon" aria-hidden="true">' + n.icon + "</span>" +
        "<div><strong>" + n.title + "</strong><span>" + n.text + "</span></div></article>";
    }).join("");
  }
  updateBadge();
}

document.querySelector(".pills").addEventListener("click", function (e) {
  const value = e.target.getAttribute("data-filter");
  if (!value) return;
  filter = value;
  document.querySelectorAll(".pill").forEach(function (btn) {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("data-filter") === filter));
  });
  drawNotifications();
});

setInterval(function () { reloadState(); drawNotifications(); }, 10000);
onStateChange(drawNotifications);
drawNotifications();
