import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// IMPORTANTE: Tem que ter o "export" antes da const
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "barber_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
