// staff.js - F6 Staff Queue Management (owner: unassigned in PD1 - add the owner name and ID here)
// Staff pick a service, see the active queue and move entries forward:
//   waiting -> in service -> completed

const staffSelect = document.getElementById("staff-service");
const tableBox = document.getElementById("staff-table");
const staffMsg = document.getElementById("message");

const ALLOWED_STATUS = ["waiting", "in service", "completed"];
// The only legal next step for each status
const NEXT_STATUS = { "waiting": "in service", "in service": "completed" };

SERVICES.forEach(function (s) {
  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name + (s.open ? "" : " (closed)");
  staffSelect.appendChild(opt);
});
staffSelect.value = "it";

function drawStaff() {
  const list = state.queues[staffSelect.value] || [];
  const waiting = list.filter(function (e) { return e.status === "waiting"; }).length;
  const inService = list.filter(function (e) { return e.status === "in service"; }).length;
  document.getElementById("count-waiting").textContent = "Waiting: " + waiting;
  document.getElementById("count-service").textContent = "In service: " + inService;

  if (list.length === 0) {
    tableBox.innerHTML = '<p class="empty">No students currently waiting.</p>';
    updateBadge();
    return;
  }
  const rows = list.map(function (e, index) {
    const badge = e.status === "waiting"
      ? '<span class="badge badge-wait">waiting</span>'
      : '<span class="badge badge-service">in service</span>';
    const label = e.status === "waiting" ? "Mark in service" : "Mark completed";
    return "<tr><td>" + e.no + "</td><td>" + e.student + (e.mine ? " (you)" : "") + "</td><td>" + (index + 1) +
      "</td><td>" + badge + '</td><td><button type="button" class="btn btn-primary" data-no="' + e.no +
      '" data-next="' + NEXT_STATUS[e.status] + '">' + label + "</button></td></tr>";
  }).join("");
  tableBox.innerHTML =
    '<div class="table-wrap"><table><thead><tr><th>Queue no.</th><th>Student</th><th>Position</th><th>Status</th>' +
    '<th><span class="sr-only">Action</span></th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  updateBadge();
}

// Change one entry's status. Returns an error text, or "" when it worked.
function changeStatus(serviceId, no, newStatus) {
  if (ALLOWED_STATUS.indexOf(newStatus) === -1) return "\"" + newStatus + "\" is not a valid status.";
  const list = state.queues[serviceId] || [];
  const entry = list.find(function (e) { return e.no === no; });
  if (!entry) return "Queue entry " + no + " could not be found. It may already have been updated. Refresh the queue.";
  if (NEXT_STATUS[entry.status] !== newStatus) return no + " cannot change from \"" + entry.status + "\" to \"" + newStatus + "\".";

  if (newStatus === "completed") {
    // Completed entries leave the active queue
    state.queues[serviceId] = list.filter(function (e) { return e.no !== no; });
    if (entry.mine) {
      // The student's own turn is finished: clear the ticket and add a visit to rate
      state.myTicket = null;
      state.lastPosition = null;
      state.visits.push({ id: state.nextVisitId++, serviceId: serviceId, date: todayISO(), rated: false });
      state.flash = { type: "success",
        text: "Your visit to " + getService(serviceId).name + " is complete. Please rate your experience on the Feedback page." };
    }
  } else {
    entry.status = newStatus;
  }
  return "";
}

tableBox.addEventListener("click", function (e) {
  const no = e.target.getAttribute("data-no");
  if (!no) return;
  reloadState(); // staff may be working in another tab
  const error = changeStatus(staffSelect.value, no, e.target.getAttribute("data-next"));
  if (error) {
    showMessage(staffMsg, "error", error);
  } else {
    saveState();
    showMessage(staffMsg, "success", no + " is now " +
      (e.target.getAttribute("data-next") === "completed" ? "completed and removed from the queue." : "in service."));
  }
  drawStaff();
});

staffSelect.addEventListener("change", function () { clearMessage(staffMsg); drawStaff(); });
document.getElementById("staff-refresh").addEventListener("click", function () {
  reloadState();
  drawStaff();
  showMessage(staffMsg, "info", "Queue refreshed at " + timeNow() + ".");
});

onStateChange(drawStaff);
drawStaff();
