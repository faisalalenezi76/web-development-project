// =========================================
// menu.js - shows the menu from the database
// =========================================

let allItems = [];          // every item the server sends us
let currentCategory = "All"; // which pill is chosen
let currentPage = 1;        // which page of the table we are on
const ITEMS_PER_PAGE = 5;   // rows on one page

// If the user came from the navbar dropdown, the category is in the address bar
// example: menu.html?category=Desserts
const params = new URLSearchParams(window.location.search);
if (params.has("category")) {
  currentCategory = params.get("category");
}

// ---------- 1. get all items from the server ----------
function loadMenu() {
  fetch("/data/items")
    .then((response) => response.json())
    .then((data) => {
      allItems = data;
      currentPage = 1;
      showPage();
    })
    .catch((error) => console.log(error));
}

// ---------- 2. show one page of the table ----------
function showPage() {
  // keep only the items of the chosen category
  let items = [];
  allItems.forEach((item) => {
    if (currentCategory === "All" || item.category === currentCategory) {
      items.push(item);
    }
  });

  // which items belong to this page
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const pageItems = items.slice(start, start + ITEMS_PER_PAGE);

  // build the table rows
  let rows = "";
  pageItems.forEach((item) => {
    rows += `<tr>
      <td>${item.name}</td>
      <td>${item.description}</td>
      <td class="price">${item.price}</td>
      <td>${item.calories}</td>
    </tr>`;
  });
  if (items.length === 0) {
    rows = `<tr><td colspan="4" class="text-center">No items found</td></tr>`;
  }
  document.getElementById("menu-body").innerHTML = rows;
  document.getElementById("count").textContent = items.length;

  // build the pagination buttons
  let links = "";
  if (currentPage === 1) {
    links += `<li class="page-item disabled"><a class="page-link">Previous</a></li>`;
  } else {
    links += `<li class="page-item"><a class="page-link" onclick="goToPage(${currentPage - 1})">Previous</a></li>`;
  }
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      links += `<li class="page-item active"><a class="page-link">${i}</a></li>`;
    } else {
      links += `<li class="page-item"><a class="page-link" onclick="goToPage(${i})">${i}</a></li>`;
    }
  }
  if (currentPage >= totalPages) {
    links += `<li class="page-item disabled"><a class="page-link">Next</a></li>`;
  } else {
    links += `<li class="page-item"><a class="page-link" onclick="goToPage(${currentPage + 1})">Next</a></li>`;
  }
  document.getElementById("pagination").innerHTML = links;

  highlightPill();
}

// ---------- 3. when a page number is clicked ----------
function goToPage(page) {
  currentPage = page;
  showPage();
}

// ---------- 4. when a pill is clicked ----------
function chooseCategory(category) {
  currentCategory = category;
  currentPage = 1;
  showPage();
}

// make the chosen pill dark and the others normal
function highlightPill() {
  const pills = [
    { id: "pill-all", category: "All" },
    { id: "pill-hot", category: "Hot Drinks" },
    { id: "pill-cold", category: "Cold Drinks" },
    { id: "pill-desserts", category: "Desserts" },
  ];
  pills.forEach((pill) => {
    if (pill.category === currentCategory) {
      document.getElementById(pill.id).className = "nav-link active";
    } else {
      document.getElementById(pill.id).className = "nav-link";
    }
  });
}

// ---------- 5. search box (Phase 5 extra feature) ----------
// every time the user types, ask the server for items with that word
document.getElementById("searchBox").oninput = function () {
  const word = document.getElementById("searchBox").value.trim();
  if (word === "") {
    loadMenu(); // empty box -> show the full menu again
    return;
  }
  // encodeURIComponent makes spaces and symbols safe to put in the address
  fetch(`/data/items/search/${encodeURIComponent(word)}`)
    .then((response) => response.json())
    .then((data) => {
      allItems = data;
      currentPage = 1;
      showPage();
    })
    .catch((error) => console.log(error));
};

// load the menu as soon as the page opens
loadMenu();
