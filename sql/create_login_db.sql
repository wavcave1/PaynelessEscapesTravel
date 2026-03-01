-- SQL schema to create a login database and users table for PaynelessEscapesTravel
-- Usage (mysql client):
--   mysql -u root -p < sql/create_login_db.sql

CREATE DATABASE IF NOT EXISTS `payneless_escapes` CHARACTER SET = 'utf8mb4' COLLATE = 'utf8mb4_unicode_ci';
USE `payneless_escapes`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(36) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) DEFAULT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'user',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Example: add an admin user (replace with a real bcrypt hash before running)
-- INSERT INTO `users` (id, email, password_hash, name, role) VALUES
-- ('00000000-0000-0000-0000-000000000001','admin@example.com','$2b$10$EXAMPLE_HASH_GOES_HERE','Admin','admin');
