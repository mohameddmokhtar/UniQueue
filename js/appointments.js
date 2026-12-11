// appointments.js - F2 My appointments + cancel (owner: Johnny Hany, ID 19006575)

const listBox = document.getElementById("appointments");
const msgBox = document.getElementById("message");

function drawAppointments() {
  if (state.appointments.length === 0) {
    listBox.innerHTML = '<p class="empty">You have no appointments yet. Use "Book another" to make one.</p>';
    return;
  }
  // newest dates first would be confusing, so we sort by date and time
  const sorted = state.appointments.slice().sort(function (a, b) {
    return (a.date + a.time).localeCompare(b.date + b.time);
  });
  const rows = sorted.map(function (a) {
    const badge = a.status === "confirmed"
      ? '<span class="badge badge-ok">confirmed</span>'
      : '<span class="badge badge-bad">cancelled</span>';
    const action = a.status === "confirmed"
      ? '<button type="button" class="btn btn-danger" data-id="' + a.id + '">Cancel</button>'
      : "";
    return "<tr><td>" + getService(a.serviceId).name + "</td><td>" + formatDate(a.date) +
      "</td><td>" + a.time + "</td><td>" + badge + "</td><td>" + action + "</td></tr>";
  }).join("");
  listBox.innerHTML =
    '<div class="table-wrap"><table><thead><tr><th>Service</th><th>Date</th><th>Time</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
    rows + "</tbody></table></div>";
}

listBox.addEventListener("click", function (e) {
  const id = e.target.getAttribute("data-id");
  if (!id) return;

  reloadState(); // look at the newest data, it may have changed in another tab
  const appt = state.appointments.find(function (a) { return a.id === Number(id); });

  // Wrong input: appointment missing or already cancelled
  if (!appt || appt.status === "cancelled") {
    showMessage(msgBox, "error", "That appointment does not exist or is already cancelled.");
    drawAppointments();
    return;
  }
  const service = getService(appt.serviceId).name;
  // confirm() shows a built-in OK / Cancel box and gives back true or false
  const yes = confirm("Cancel your " + service + " appointment on " + formatDate(appt.date) + " at " + appt.time + "?");
  if (!yes) return;

  appt.status = "cancelled";
  saveState();
  updateBadge();
  drawAppointments();
  showMessage(msgBox, "success", "Your " + service + " appointment on " + formatDate(appt.date) + " was cancelled.");
});

drawAppointments();
onStateChange(drawAppointments);
