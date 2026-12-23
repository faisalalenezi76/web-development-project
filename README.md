# Qahwa House Café: Full-Stack Web Application

A full-stack website for a fictional café in Riyadh. Customers can browse the menu, search it, and book a table online. Staff get a management page to add, edit and delete menu items and to see or cancel reservations.

I built it as the final project for **IS311 – Web Development**, a course in my Information Systems / Cybersecurity degree. The work ran in five phases, from planning and wireframes to a working Node.js + MySQL application.

![Home page](screenshots/index.png)

---

## Features

**For customers**
- **Home page** with a Bootstrap carousel, a welcome banner and feature cards
- **Menu page** that loads items live from the database, with category filters (Hot Drinks / Cold Drinks / Desserts), a search box and pagination
- **Deep links** from the navbar dropdown (e.g. `menu.html?category=Desserts`) open the menu already filtered
- **Table reservation form** with a booking summary and a reservation number (`QH-<id>`) after a successful booking. Past dates cannot be picked.
- **About Us** page with the café's story and team

**For staff (Manage page)**
- Full **CRUD** on menu items: add with a form, edit in a modal, delete from the table
- View all reservations and cancel them

**Back end**
- REST API built with **Express 5**
- **MySQL** database with two related tables and `CHECK` constraints
- **Server-side validation** with **Joi** on every write request (lengths, allowed categories, price/calorie ranges, Saudi phone format `05XXXXXXXX`, guest limits)
- Correct HTTP status codes: `200`, `201 Created`, `400` (validation), `404` (not found), `500`

## Screenshots

| Menu (live data, filters, search, pagination) | Reservation |
|---|---|
| ![Menu](screenshots/menu.png) | ![Reservation](screenshots/reservation.png) |

| Manage (staff CRUD) | About Us |
|---|---|
| ![Manage](screenshots/manage.png) | ![About](screenshots/about.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Front end | HTML5, CSS3, Bootstrap 5.3, vanilla JavaScript (Fetch API) |
| Back end | Node.js, Express 5 |
| Database | MySQL / MariaDB (via XAMPP), `mysql2` driver |
| Validation | Joi |
| Tooling | npm, nodemon, phpMyAdmin |

## REST API

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/data/items` | List all menu items |
| `GET` | `/data/items/search/:word` | Search items by name or description |
| `GET` | `/data/item/:id` | Get one item |
| `POST` | `/data/item` | Add an item (validated) |
| `PUT` | `/data/item/:id` | Update an item (validated) |
| `DELETE` | `/data/item/:id` | Delete an item |
| `GET` | `/data/reservations` | List reservations |
| `POST` | `/data/reservation` | Create a reservation (validated) |
| `DELETE` | `/data/reservation/:id` | Cancel a reservation |

## Database

`qahwa-house/cafe-db.sql` creates the `cafedb` database with:

- **`menu_items`**: id, name, category (`ENUM`), description, price, calories, with `CHECK` constraints on price (1–200) and calories (0–2000)
- **`reservations`**: id, customer name, phone, email, date, time, guests (1–10), seating (`Indoor` / `Outdoor`), notes

Both tables come with sample rows. All names and contact details in the sample data are made up.

## Project structure

```
web-development-project/
├── Phase1/                   Planning: sitemap and wireframes for all 5 pages
│   ├── sitemap.png
│   └── wireframes/
├── qahwa-house/              The application
│   ├── index.js              Express server, Joi validation, REST routes
│   ├── cafe-db.sql           Database schema and sample data
│   ├── package.json
│   └── public/               Front end served by express.static
│       ├── index.html, menu.html, reservation.html, about.html, manage.html
│       ├── css/style.css
│       ├── js/menu.js, reservation.js, manage.js
│       └── images/
└── screenshots/              Images used in this README
```

## How the project was built

| Phase | Deliverable |
|---|---|
| 1 | Project description, sitemap and wireframes ([Phase1/](Phase1/)) |
| 2 | Static pages with HTML, CSS and Bootstrap |
| 3 | MySQL database design and sample data |
| 4 | Node.js / Express server with SELECT, INSERT, UPDATE and DELETE routes |
| 5 | Extra features (search, category deep links, pagination, booking summary, date limits) and final demo |

<details>
<summary>Sitemap from Phase 1</summary>

![Sitemap](Phase1/sitemap.png)
</details>

## Run it locally

**Requirements:** [Node.js](https://nodejs.org/) 18+ and [XAMPP](https://www.apachefriends.org/) (or any MySQL/MariaDB server).

1. Start **MySQL** from the XAMPP control panel.
2. Open phpMyAdmin → **Import** → choose `qahwa-house/cafe-db.sql`. This creates the `cafedb` database.
3. Install and start the server:
   ```bash
   cd qahwa-house
   npm install
   npm run dev        # or: npm start
   ```
4. Open **http://localhost:3000** in your browser.

The database connection uses XAMPP's default local account (`root`, no password). Change it in `index.js` if your MySQL setup is different.

## Security notes

I study cybersecurity, so I reviewed my own project for security issues.

**What the project does right**
- **SQL injection protection:** every query uses parameterized placeholders (`?`) through `mysql2`. User input is never concatenated into SQL.
- **Input validation on the server:** Joi checks every `POST`/`PUT` body, so the API rejects bad data even when someone skips the browser form (e.g. with Postman or curl).
- **Defense in depth in the database:** `ENUM` types and `CHECK` constraints enforce the same rules a second time.
- **Error handling:** read routes return a generic `500` message instead of internal details.

**What I would add before real deployment**
- **Authentication and authorization** for the Manage page and for the write/delete API routes. Right now anyone who finds `/manage.html` can change the menu.
- **Output encoding against stored XSS:** the front end builds tables with `innerHTML`. Using `textContent`, or escaping values before inserting them, would stop a malicious menu item or reservation note from running script in the staff page.
- **A dedicated, least-privilege database user** with a strong password stored in environment variables (`.env`) instead of `root` with no password.
- **Hardening middleware:** `helmet` for security headers, rate limiting on the reservation form, and CSRF protection once logins exist.
- **Consistent error messages** on write routes, which currently return the raw database error text.

---

*Course project for IS311 – Web Development. Qahwa House is a fictional café made for this assignment.*
