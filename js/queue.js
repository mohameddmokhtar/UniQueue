// queue.js - F3 Live Queue Tracking (owner: Sufyan Emam, ID 19003282)
// Join a queue, follow position + waiting time, refresh, leave.

const msg = document.getElementById("message");
const activeView = document.getElementById("active-view");
const joinView = document.getElementById("join-view");
const joinSelect = document.getElementById("join-service");

// Fill the join dropdown. Closed services stay in the list so we can explain why they fail.
SERVICES.forEach(function (s) {
  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name + (s.open ? "" : " (closed)");
  joinSelect.appendChild(opt);
});
const linkedService = getServiceFromLink(); // from a link like queue.html?service=it
if (linkedService) joinSelect.value = linkedService.id;

// Draws the page for the current data. Returns true when the position changed.
function drawQueue() {
  let q = getMyQueue();

  // The ticket points to an entry that no longer exists: clean up
  if (state.myTicket && !q) {
    state.myTicket = null;
    state.lastPosition = null;
    saveState();
  }

  // One-time message (for example: staff completed your visit)
  if (state.flash) {
    showMessage(msg, state.flash.type, state.flash.text);
    state.flash = null;
    saveState();
  }

  let changed = false;
  if (!q) {
    activeView.hidden = true;
    joinView.hidden = false;
    updateBadge();
    return false;
  }

  joinView.hidden = true;
  activeView.hidden = false;

  const inService = q.entry.status === "in service";
  document.getElementById("ticket").innerHTML =
    '<span class="ticket-no">' + q.entry.no + "</span>" +
    '<span class="ticket-body"><small>' + q.service.name + "</small>" +
    "<strong>" + (inService ? "Your turn now" : "Position " + q.position) + "</strong>" +
    "<small>" + (inService ? "Go to " + q.service.location : "About " + q.minutes + " minutes") + "</small></span>";

  const badge = document.getElementById("queue-badge");
  badge.className = "badge " + (q.service.open ? "badge-ok" : "badge-bad");
  badge.textContent = q.service.open ? "Queue open" : "Queue closed";

  // Did the position change since the last time we looked?
  if (state.lastPosition !== null && state.lastPosition !== q.position) {
    showMessage(msg, "info", "Your position changed from " + state.lastPosition + " to " + q.position +
      ". Estimated wait: about " + q.minutes + " minutes.");
    changed = true;
  }
  if (state.lastPosition !== q.position) {
    state.lastPosition = q.position;
    saveState();
  }
  updateBadge();
  return changed;
}

// ----- Join -----
document.getElementById("join-form").addEventListener("submit", function (e) {
  e.preventDefault();
  reloadState();
  clearMessage(msg);

  if (getMyQueue()) return showMessage(msg, "error", "You are already in a queue. Leave it first to join another.");
  const service = getService(joinSelect.value);
  if (!service) return showMessage(msg, "error", "Please select a campus service first.");
  if (!service.open) {
    return showMessage(msg, "error", service.name + " is closed, so its queue is unavailable. Please choose another service.");
  }

  const no = "A" + String(state.nextTicket).padStart(3, "0");
  state.nextTicket++;
  state.queues[service.id].push({ no: no, student: "Student ref 5120", status: "waiting", mine: true });
  state.myTicket = { serviceId: service.id, no: no };
  state.lastPosition = null;
  saveState();

  drawQueue();
  const q = getMyQueue();
  showMessage(msg, "success", "You joined the " + service.name + " queue. Your number is " + no +
    " and your position is " + q.position + ".");
});

// ----- Refresh -----
document.getElementById("refresh-btn").addEventListener("click", function () {
  reloadState();
  clearMessage(msg);
  const changed = drawQueue();
  if (!changed && getMyQueue()) showMessage(msg, "info", "Status updated at " + timeNow() + ". No change in position.");
});

// ----- Leave -----
document.getElementById("leave-btn").addEventListener("click", function () {
  reloadState();
  const q = getMyQueue();
  if (!q) { drawQueue(); return showMessage(msg, "error", "No active queue entry was found."); }
  const yes = confirm("Leave the queue? You will lose your place (" + q.entry.no + ") in the " + q.service.name + " queue.");
  if (!yes) return;

  reloadState();
  const list = state.queues[state.myTicket.serviceId];
  state.queues[state.myTicket.serviceId] = list.filter(function (item) { return item.no !== state.myTicket.no; });
  state.myTicket = null;
  state.lastPosition = null;
  saveState();
  drawQueue();
  showMessage(msg, "success", "You left the " + q.service.name + " queue.");
});

// ----- Look up a queue reference -----
document.getElementById("lookup-form").addEventListener("submit", function (e) {
  e.preventDefault();
  reloadState();
  const out = document.getElementById("lookup-result");
  const ref = document.getElementById("lookup-ref").value.trim().toUpperCase();

  if (ref === "") return showMessage(out, "error", "Please enter a queue number.");
  if (!/^A\d{3}$/.test(ref)) {
    return showMessage(out, "error", "No active queue entry was found for \"" + ref + "\". Queue numbers look like A024.");
  }
  for (const id in state.queues) {
    const list = state.queues[id];
    const index = list.findIndex(function (item) { return item.no === ref; });
    if (index !== -1) {
      return showMessage(out, "success", ref + ": " + getService(id).name + ", position " + (index + 1) +
        ", status " + list[index].status + ", about " + (index + 1) * MINUTES_PER_PERSON + " minutes.");
    }
  }
  showMessage(out, "error", "No active queue entry was found for \"" + ref + "\".");
});

// Keep the page live: re-check every 10 seconds, and when another tab changes the data
setInterval(function () { reloadState(); drawQueue(); }, 10000);
onStateChange(drawQueue);

drawQueue();
