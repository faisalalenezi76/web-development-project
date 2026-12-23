-- =========================================
-- Qahwa House Cafe - Phase 3 database
-- Import this file in phpMyAdmin (XAMPP)
-- =========================================

-- 1. create the database and use it
CREATE DATABASE IF NOT EXISTS cafedb;
USE cafedb;

-- if the tables are already there, remove them so we can import again
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS menu_items;

-- =========================================
-- 2. menu_items table: everything the cafe sells
-- =========================================
CREATE TABLE menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category ENUM('Hot Drinks', 'Cold Drinks', 'Desserts') NOT NULL,
  description VARCHAR(255) DEFAULT '',
  price DECIMAL(5, 2) NOT NULL,
  calories INT NOT NULL,
  CONSTRAINT chk_price CHECK (price BETWEEN 1 AND 200),
  CONSTRAINT chk_calories CHECK (calories BETWEEN 0 AND 2000)
);

INSERT INTO menu_items (name, category, description, price, calories) VALUES
('Saudi Coffee', 'Hot Drinks', 'Light roast Arabic coffee with cardamom, served with dates', 12.00, 10),
('Cappuccino', 'Hot Drinks', 'Espresso with steamed milk and thick foam', 16.00, 120),
('Spanish Latte', 'Hot Drinks', 'Espresso with milk and sweet condensed milk', 19.00, 210),
('Flat White', 'Hot Drinks', 'Double espresso with a thin layer of milk', 17.00, 110),
('Hot Chocolate', 'Hot Drinks', 'Rich cocoa with steamed milk', 15.00, 250),
('Iced Latte', 'Cold Drinks', 'Espresso and cold milk over ice', 18.00, 130),
('Iced Spanish Latte', 'Cold Drinks', 'Our Spanish latte served cold', 21.00, 230),
('Cold Brew', 'Cold Drinks', 'Coffee steeped for 18 hours, smooth and strong', 17.00, 5),
('Fresh Orange Juice', 'Cold Drinks', 'Squeezed fresh every morning', 14.00, 110),
('Lemon Mint', 'Cold Drinks', 'Fresh lemon and mint blended with ice', 16.00, 90),
('Kunafa', 'Desserts', 'Warm kunafa with cheese and sugar syrup', 22.00, 420),
('San Sebastian Cheesecake', 'Desserts', 'Burnt cheesecake with a soft center', 26.00, 480),
('Date Cake', 'Desserts', 'Soft cake made with Saudi dates', 18.00, 350),
('Chocolate Brownie', 'Desserts', 'Brownie served with vanilla ice cream', 20.00, 450),
('Luqaimat', 'Desserts', 'Small fried dough balls with date syrup', 15.00, 300);

-- =========================================
-- 3. reservations table: table bookings from the website
-- =========================================
CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  email VARCHAR(100) DEFAULT '',
  res_date DATE NOT NULL,
  res_time TIME NOT NULL,
  guests INT NOT NULL,
  seating ENUM('Indoor', 'Outdoor') NOT NULL,
  notes VARCHAR(255) DEFAULT '',
  CONSTRAINT chk_guests CHECK (guests BETWEEN 1 AND 10)
);

INSERT INTO reservations (customer_name, phone, email, res_date, res_time, guests, seating, notes) VALUES
('Ahmed Ali', '0551234567', 'ahmed.ali@gmail.com', '2026-12-01', '19:30:00', 4, 'Indoor', 'Birthday, please prepare a small cake'),
('Sara Al-Otaibi', '0509876543', 'sara.o@hotmail.com', '2026-12-02', '17:00:00', 2, 'Outdoor', ''),
('Mohammed Al-Qahtani', '0561112233', '', '2026-12-03', '21:00:00', 6, 'Indoor', 'Quiet table for studying'),
('Lama Al-Harbi', '0534445566', 'lama.h@gmail.com', '2026-12-05', '20:15:00', 3, 'Outdoor', 'Baby chair please'),
('Omar Al-Shehri', '0597778899', 'omar.s@outlook.com', '2026-12-06', '18:45:00', 8, 'Indoor', 'Family gathering');
