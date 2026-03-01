/*
  Migration script to create trips table in the configured DB.
  Usage: node source/migrations/create_trips_table.js
*/
const mysql = require("mysql2/promise");
require("dotenv").config();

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
    await connection.query(`USE \`${DB_NAME}\`;`);

    const createTableSql = `
      CREATE TABLE IF NOT EXISTS trips (
        id CHAR(36) NOT NULL,
        user_id CHAR(36) NOT NULL,
        origin VARCHAR(255) NOT NULL,
        destination VARCHAR(255) NOT NULL,
        depart_at DATETIME NOT NULL,
        arrive_at DATETIME DEFAULT NULL,
        flight_number VARCHAR(100) DEFAULT NULL,
        carrier VARCHAR(255) DEFAULT NULL,
        notes JSON DEFAULT NULL,
        status VARCHAR(50) DEFAULT 'scheduled',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_trips_user (user_id),
        INDEX idx_trips_depart (depart_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    await connection.query(createTableSql);
    console.log("Table 'trips' ensured.");
    console.log("Migration finished.");
  } catch (err) {
    console.error("Migration error:", err);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

if (require.main === module) main();
