// feedback.js - F5 Feedback & Ratings (owner: Yehia Osama, ID 19006551)
// Pick a completed visit, rate 1-5, add an optional comment.

const visitSelect = document.getElementById("visit");
const commentBox = document.getElementById("comment");
const ratingBox = document.getElementById("rating");
const fbMessage = document.getElementById("message");
let rating = 0; // 0 means "nothing chosen yet"

// Fill the dropdown with completed visits that have no feedback yet
function fillVisits() {
  const open = state.visits.filter(function (v) { return !v.rated; });
  visitSelect.innerHTML = '<option value="">Select a visit</option>' + open.map(function (v) {
    return '<option value="' + v.id + '">' + getService(v.serviceId).name + " - " + formatDate(v.date) + "</option>";
  }).join("");
  if (open.length === 0) {
    showMessage(fbMessage, "info", "You have no completed visits waiting for feedback. Visits appear here after staff complete your queue turn.");
  }
}

function drawRating() {
  ratingBox.querySelectorAll(".rate-btn").forEach(function (btn) {
    const n = Number(btn.getAttribute("data-value"));
    btn.classList.toggle("on", n <= rating);          // fill 1..chosen, like the Figma
    btn.setAttribute("aria-checked", String(n === rating));
  });
}
ratingBox.addEventListener("click", function (e) {
  const value = e.target.getAttribute("data-value");
  if (!value) return;
  rating = Number(value);
  document.getElementById("rating-error").textContent = "";
  drawRating();
});

commentBox.addEventListener("input", function () {
  document.getElementById("comment-count").textContent = commentBox.value.length;
  document.getElementById("comment-error").textContent = "";
});
visitSelect.addEventListener("change", function () {
  document.getElementById("visit-error").textContent = "";
});

function drawHistory() {
  const box = document.getElementById("history");
  if (state.feedback.length === 0) {
    box.innerHTML = '<p class="empty">No feedback submitted yet.</p>';
    return;
  }
  box.innerHTML = "";
  state.feedback.slice().reverse().forEach(function (f) {
    const item = document.createElement("article");
    item.className = "card feedback-item";
    const head = document.createElement("strong");
    head.textContent = getService(f.serviceId).name + " - rated " + f.rating + "/5";
    item.appendChild(head);
    if (f.comment) {
      const p = document.createElement("p");
      p.textContent = f.comment;   // textContent keeps typed text safe
      item.appendChild(p);
    }
    box.appendChild(item);
  });
}

document.getElementById("feedback-form").addEventListener("submit", function (e) {
  e.preventDefault();
  reloadState();
  clearMessage(fbMessage);
  ["visit", "rating", "comment"].forEach(function (k) {
    document.getElementById(k + "-error").textContent = "";
  });

  const visit = state.visits.find(function (v) { return String(v.id) === visitSelect.value && !v.rated; });
  const comment = commentBox.value;
  let ok = true;

  if (!visit) {
    document.getElementById("visit-error").textContent = "Please select a completed visit.";
    ok = false;
  }
  // The rating must be a whole number from 1 to 5
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    document.getElementById("rating-error").textContent = "Please choose a rating from 1 to 5.";
    ok = false;
  }
  // A comment is optional, but it cannot be only spaces
  if (comment.length > 0 && comment.trim() === "") {
    document.getElementById("comment-error").textContent = "Please write meaningful feedback, not only spaces.";
    ok = false;
  }
  if (!ok) return;

  state.feedback.push({
    visitId: visit.id, serviceId: visit.serviceId, rating: rating, comment: comment.trim()
  });
  visit.rated = true;
  saveState();

  const name = getService(visit.serviceId).name;
  rating = 0;
  commentBox.value = "";
  document.getElementById("comment-count").textContent = "0";
  drawRating();
  fillVisits();
  drawHistory();
  showMessage(fbMessage, "success", "Thank you! Your feedback for " + name + " was received.");
});

fillVisits();
drawRating();
drawHistory();
