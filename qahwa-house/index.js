// =========================================
// Qahwa House Cafe - Node.js server (Phase 4 and 5)
// Run with: npm run dev   then open http://localhost:3000
// =========================================

// 1. load the packages
const express = require("express");
const mysql = require("mysql2");
const Joi = require("joi");

// 2. create the app
const app = express();

// 3. read the request body and serve the website files
app.use(express.urlencoded({ extended: true })); // data from an HTML form
app.use(express.json()); // data sent as JSON from fetch or Postman
app.use(express.static("public")); // index.html, menu.html, css, js, images

// 4. connect to MySQL (XAMPP)
const dbCon = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // XAMPP has no password for root
  database: "cafedb", // created by cafe-db.sql
  dateStrings: true, // send dates as "2026-12-01" and not as a full date object
});

dbCon.connect((error) => {
  if (error) {
    console.log("Error Db: " + error.message);
    throw error;
  } else {
    console.log("Db is connected successfully...");
  }
});

// 5. validation rules with Joi
const itemSchema = Joi.object({
  name: Joi.string().min(3).max(100).required(),
  category: Joi.string().valid("Hot Drinks", "Cold Drinks", "Desserts").required(),
  description: Joi.string().max(255).allow(""),
  price: Joi.number().min(1).max(200).required(),
  calories: Joi.number().integer().min(0).max(2000).required(),
});

const reservationSchema = Joi.object({
  customer_name: Joi.string().min(3).max(100).required(),
  phone: Joi.string()
    .pattern(/^05[0-9]{8}$/)
    .required()
    .messages({ "string.pattern.base": "phone must start with 05 and have 10 digits" }),
  email: Joi.string().email().allow(""),
  res_date: Joi.date().required(),
  res_time: Joi.string().required(),
  guests: Joi.number().integer().min(1).max(10).required(),
  seating: Joi.string().valid("Indoor", "Outdoor").required(),
  notes: Joi.string().max(255).allow(""),
});

// =========================================
// 6. routes for the MENU ITEMS
// =========================================

// READ ALL: GET /data/items
app.get("/data/items", (req, res) => {
  let sqlQuery = "SELECT * FROM menu_items ORDER BY category, id";
  dbCon.query(sqlQuery, (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: "Internal Server Error.." });
    res.status(200).send(results);
  });
});

// SEARCH (Phase 5): GET /data/items/search/latte
app.get("/data/items/search/:word", (req, res) => {
  // LIKE with % finds the word anywhere in the name or description
  let sqlQuery = "SELECT * FROM menu_items WHERE name LIKE ? OR description LIKE ? ORDER BY category, id";
  const word = "%" + req.params.word + "%";
  dbCon.query(sqlQuery, [word, word], (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: "Internal Server Error.." });
    res.status(200).send(results);
  });
});

// READ ONE: GET /data/item/3
app.get("/data/item/:id", (req, res) => {
  let sqlQuery = "SELECT * FROM menu_items WHERE id = ?";
  dbCon.query(sqlQuery, [req.params.id], (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: "Internal Server Error.." });
    if (results.length === 0) return res.status(404).send({ result: "failure", message: "Item not found" });
    res.status(200).send({ result: "success", data: results[0] });
  });
});

// CREATE: POST /data/item
app.post("/data/item", (req, res) => {
  const { error } = itemSchema.validate(req.body);
  if (error) {
    return res.status(400).send({ result: "failure", message: error.details[0].message });
  }

  const item = {
    name: req.body.name,
    category: req.body.category,
    description: req.body.description || "",
    price: req.body.price,
    calories: req.body.calories,
  };
  let sqlQuery = "INSERT INTO menu_items (name, category, description, price, calories) VALUES (?, ?, ?, ?, ?)";
  const values = [item.name, item.category, item.description, item.price, item.calories];
  dbCon.query(sqlQuery, values, (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: error.message });
    res.status(201).send({ result: "success", id: results.insertId }); // 201 = Created
  });
});

// UPDATE: PUT /data/item/3
app.put("/data/item/:id", (req, res) => {
  const { error } = itemSchema.validate(req.body);
  if (error) {
    return res.status(400).send({ result: "failure", message: error.details[0].message });
  }

  const item = {
    id: req.params.id,
    name: req.body.name,
    category: req.body.category,
    description: req.body.description || "",
    price: req.body.price,
    calories: req.body.calories,
  };
  // always keep WHERE, without it every row would change!
  let sqlQuery = `UPDATE menu_items
    SET name = ?, category = ?, description = ?, price = ?, calories = ?
    WHERE id = ?`;
  const values = [item.name, item.category, item.description, item.price, item.calories, item.id];
  dbCon.query(sqlQuery, values, (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: error.message });
    if (results.affectedRows === 0) return res.status(404).send({ result: "failure", message: "Item not found" });
    res.status(200).send({ result: "success", message: "One record is updated." });
  });
});

// DELETE: DELETE /data/item/3
app.delete("/data/item/:id", (req, res) => {
  let sqlQuery = "DELETE FROM menu_items WHERE id = ?";
  dbCon.query(sqlQuery, [req.params.id], (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: error.message });
    if (results.affectedRows === 0) return res.status(404).send({ result: "failure", message: "Item not found" });
    res.status(200).send({ result: "success", message: "One record is deleted." });
  });
});

// =========================================
// 7. routes for the RESERVATIONS
// =========================================

// READ ALL: GET /data/reservations
app.get("/data/reservations", (req, res) => {
  let sqlQuery = "SELECT * FROM reservations ORDER BY res_date, res_time";
  dbCon.query(sqlQuery, (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: "Internal Server Error.." });
    res.status(200).send(results);
  });
});

// CREATE: POST /data/reservation
app.post("/data/reservation", (req, res) => {
  const { error } = reservationSchema.validate(req.body);
  if (error) {
    return res.status(400).send({ result: "failure", message: error.details[0].message });
  }

  const r = req.body;
  let sqlQuery = `INSERT INTO reservations
    (customer_name, phone, email, res_date, res_time, guests, seating, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  const values = [r.customer_name, r.phone, r.email || "", r.res_date, r.res_time, r.guests, r.seating, r.notes || ""];
  dbCon.query(sqlQuery, values, (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: error.message });
    // the new id is used as the reservation number (QH-6, QH-7 ...)
    res.status(201).send({ result: "success", id: results.insertId });
  });
});

// DELETE: DELETE /data/reservation/2
app.delete("/data/reservation/:id", (req, res) => {
  let sqlQuery = "DELETE FROM reservations WHERE id = ?";
  dbCon.query(sqlQuery, [req.params.id], (error, results) => {
    if (error) return res.status(500).send({ result: "failure", message: error.message });
    if (results.affectedRows === 0) return res.status(404).send({ result: "failure", message: "Reservation not found" });
    res.status(200).send({ result: "success", message: "Reservation QH-" + req.params.id + " is cancelled." });
  });
});

// =========================================
// 8. start the server (always the last part)
// =========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on port ${PORT}... open http://localhost:${PORT}`));
