/*
  Migration script to create the login database and users table.

  Usage:
    1) Make sure you have a .env with DB_HOST, DB_PORT, DB_USER, DB_PASSWORD
       and optionally DB_NAME (defaults to payneless_escapes).
    2) Optionally set SEED_ADMIN=true and ADMIN_EMAIL / ADMIN_PASSWORD to create
       an initial admin user.
    3) Run: node source/migrations/create_users_table.js

  This script uses CommonJS and mysql2/promise so it should run with `node`.
*/

const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
require("dotenv").config();
const crypto = require("crypto");

const DB_NAME = process.env.DB_NAME || "payneless_escapes";

async function main() {
  const connConfig = {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  };

  const connection = await mysql.createConnection(connConfig);
  console.log("Connected to MySQL server.");

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET = 'utf8mb4' COLLATE = 'utf8mb4_unicode_ci';`);
    console.log(`Database '${DB_NAME}' ensured.`);

    await connection.query(`USE \`${DB_NAME}\`;`);

    const createTableSql = `
      CREATE TABLE IF NOT EXISTS users (
        id CHAR(36) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) DEFAULT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP NULL DEFAULT NULL,
        PRIMARY KEY (id),
        INDEX idx_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    await connection.query(createTableSql);
    console.log("Table 'users' ensured.");

    if (process.env.SEED_ADMIN === "true") {
      const adminEmail = process.env.ADMIN_EMAIL;
      const adminPassword = process.env.ADMIN_PASSWORD;
      if (!adminEmail || !adminPassword) {
        console.warn("SEED_ADMIN=true but ADMIN_EMAIL or ADMIN_PASSWORD not set. Skipping seeding.");
      } else {
        // Check if admin exists
        const [rows] = await connection.query("SELECT id FROM users WHERE email = ? LIMIT 1", [adminEmail]);
        if (rows.length > 0) {
          console.log("Admin user already exists, skipping seed.");
        } else {
          const id = (crypto.randomUUID && crypto.randomUUID()) || crypto.randomBytes(16).toString("hex");
          const hash = await bcrypt.hash(adminPassword, 10);
          await connection.query(
            "INSERT INTO users (id, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)",
            [id, adminEmail, hash, "Admin", "admin"]
          );
          console.log(`Admin user created: ${adminEmail}`);
        }
      }
    }

    console.log("Migration finished.");
  } catch (err) {
    console.error("Migration error:", err);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

if (require.main === module) main();
