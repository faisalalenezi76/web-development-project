// =========================================
// manage.js - staff page: SELECT, INSERT, UPDATE and DELETE
// =========================================

// show a green or red message at the top of the page
function showMessage(text, isGood) {
  const color = isGood ? "alert-success" : "alert-danger";
  document.getElementById("message").innerHTML = `<div class="alert ${color}">${text}</div>`;
}

// ---------- SELECT: show all menu items ----------
function loadItems() {
  fetch("/data/items")
    .then((response) => response.json())
    .then((data) => {
      let rows = "";
      data.forEach((item) => {
        rows += `<tr>
          <td>${item.id}</td>
          <td>${item.name}</td>
          <td>${item.category}</td>
          <td>${item.price}</td>
          <td>${item.calories}</td>
          <td>
            <button class="btn btn-sm btn-outline-dark" data-bs-toggle="modal" data-bs-target="#editModal" onclick="openEdit(${item.id})">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id})">Delete</button>
          </td>
        </tr>`;
      });
      document.getElementById("items-body").innerHTML = rows;
    })
    .catch((error) => console.log(error));
}

// ---------- INSERT: add a new item ----------
document.getElementById("addForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const newItem = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    price: document.getElementById("price").value,
    calories: document.getElementById("calories").value,
    description: document.getElementById("description").value,
  };

  fetch("/data/item", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newItem),
  })
    .then((response) => response.json())
    .then((answer) => {
      if (answer.result === "failure") {
        showMessage(answer.message, false);
        return;
      }
      showMessage(`"${newItem.name}" was added with id ${answer.id}.`, true);
      document.getElementById("addForm").reset();
      loadItems();
    })
    .catch((error) => console.log(error));
});

// ---------- SELECT one item: fill the edit modal ----------
function openEdit(id) {
  fetch(`/data/item/${id}`)
    .then((response) => response.json())
    .then((json) => {
      const item = json.data;
      document.getElementById("edit_id").value = item.id;
      document.getElementById("edit_name").value = item.name;
      document.getElementById("edit_category").value = item.category;
      document.getElementById("edit_price").value = item.price;
      document.getElementById("edit_calories").value = item.calories;
      document.getElementById("edit_description").value = item.description;
    })
    .catch((error) => console.log(error));
}

// ---------- UPDATE: save the changes from the modal ----------
function saveEdit() {
  const id = document.getElementById("edit_id").value;
  const item = {
    name: document.getElementById("edit_name").value,
    category: document.getElementById("edit_category").value,
    price: document.getElementById("edit_price").value,
    calories: document.getElementById("edit_calories").value,
    description: document.getElementById("edit_description").value,
  };

  fetch(`/data/item/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  })
    .then((response) => response.json())
    .then((answer) => {
      if (answer.result === "failure") {
        showMessage(answer.message, false);
        return;
      }
      showMessage(`Item ${id} was updated.`, true);
      loadItems();
    })
    .catch((error) => console.log(error));
}

// ---------- DELETE: remove an item ----------
function deleteItem(id) {
  if (!confirm("Are you sure you want to delete item " + id + "?")) {
    return; // the user clicked Cancel
  }

  fetch(`/data/item/${id}`, { method: "DELETE" })
    .then((response) => response.json())
    .then((answer) => {
      if (answer.result === "failure") {
        showMessage(answer.message, false);
        return;
      }
      showMessage(`Item ${id} was deleted.`, true);
      loadItems();
    })
    .catch((error) => console.log(error));
}

// ---------- Reservations: SELECT and DELETE ----------
function loadReservations() {
  fetch("/data/reservations")
    .then((response) => response.json())
    .then((data) => {
      let rows = "";
      data.forEach((r) => {
        rows += `<tr>
          <td>QH-${r.id}</td>
          <td>${r.customer_name}</td>
          <td>${r.phone}</td>
          <td>${r.res_date}</td>
          <td>${r.res_time}</td>
          <td>${r.guests}</td>
          <td>${r.seating}</td>
          <td>${r.notes}</td>
          <td><button class="btn btn-sm btn-outline-danger" onclick="cancelReservation(${r.id})">Cancel</button></td>
        </tr>`;
      });
      if (data.length === 0) {
        rows = `<tr><td colspan="9" class="text-center">No reservations yet</td></tr>`;
      }
      document.getElementById("res-body").innerHTML = rows;
    })
    .catch((error) => console.log(error));
}

function cancelReservation(id) {
  if (!confirm("Cancel reservation QH-" + id + "?")) {
    return;
  }
  fetch(`/data/reservation/${id}`, { method: "DELETE" })
    .then((response) => response.json())
    .then((answer) => {
      showMessage(answer.message, answer.result === "success");
      loadReservations();
    })
    .catch((error) => console.log(error));
}

// load both tables when the page opens
loadItems();
loadReservations();
