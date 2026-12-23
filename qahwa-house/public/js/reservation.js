// =========================================
// reservation.js - sends the booking form to the server
// =========================================

// Phase 5 extra: the user cannot pick a date in the past
// toISOString() gives "2026-11-08T10:00:00.000Z", we only need the first 10 letters
const today = new Date().toISOString().slice(0, 10);
document.getElementById("res_date").min = today;

document.getElementById("reservationForm").addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  // 1. read the values the user typed
  const reservation = {
    customer_name: document.getElementById("customer_name").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("email").value,
    res_date: document.getElementById("res_date").value,
    res_time: document.getElementById("res_time").value,
    guests: document.getElementById("guests").value,
    seating: document.getElementById("indoor").checked ? "Indoor" : "Outdoor",
    notes: document.getElementById("notes").value,
  };

  // 2. send them to the server with POST
  fetch("/data/reservation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reservation),
  })
    .then((response) => response.json())
    .then((answer) => {
      const box = document.getElementById("result");

      // 3a. the server found a problem (status 400)
      if (answer.result === "failure") {
        box.innerHTML = `<div class="alert alert-danger">Sorry, ${answer.message}</div>`;
        return;
      }

      // 3b. success: show the booking summary (Phase 5 extra feature)
      box.innerHTML = `
        <div class="alert alert-success">
          <h4>Your table is booked!</h4>
          <p>Reservation number: <strong>QH-${answer.id}</strong></p>
          <ul>
            <li>Name: ${reservation.customer_name}</li>
            <li>Date: ${reservation.res_date} at ${reservation.res_time}</li>
            <li>Guests: ${reservation.guests} (${reservation.seating})</li>
          </ul>
          <p class="mb-0">Please show this number when you arrive.</p>
        </div>`;
      document.getElementById("reservationForm").reset();
    })
    .catch((error) => {
      console.log(error);
      document.getElementById("result").innerHTML =
        `<div class="alert alert-danger">Could not reach the server. Is it running?</div>`;
    });
});
