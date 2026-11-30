import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';
import { env } from './env.js';

/**
 * Validates and sanitizes the database name to prevent SQL injection.
 * MySQL database names should contain only alphanumeric characters, underscores, and dashes.
 */
function sanitizeDatabaseName(dbName) {
  if (!dbName || !/^[a-zA-Z0-9_-]+$/.test(dbName)) {
    throw new Error(`Invalid database name: "${dbName}". Only alphanumeric characters, dashes, and underscores are allowed.`);
  }
  return dbName;
}

/**
 * Ensures that the target MySQL database exists.
 * Connects to the MySQL host without selecting any database, checks if the target
 * database exists, creates it with utf8mb4 encoding if missing, and closes the temporary connection.
 */
export async function ensureDatabaseExists() {
  const safeDbName = sanitizeDatabaseName(env.DB_NAME);
  let tempConnection = null;

  try {
    console.log(`[DB Preflight] Connecting to MySQL server at ${env.DB_HOST}:${env.DB_PORT} as user "${env.DB_USER}"...`);
    const connectionConfig = {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD
    };

    if (process.env.DB_CA_CERT) {
      connectionConfig.ssl = {
        ca: process.env.DB_CA_CERT.replace(/\\n/g, "\n"),
        rejectUnauthorized: true
      };
    }

    tempConnection = await mysql.createConnection(connectionConfig);

    console.log(`[DB Preflight] Checking if database "${safeDbName}" exists...`);
    const [rows] = await tempConnection.query(
      `SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?`,
      [safeDbName]
    );

    if (rows.length === 0) {
      console.log(`[DB Preflight] Database "${safeDbName}" not found. Creating database...`);
      // Use escaped backticks around sanitized db name
      await tempConnection.query(
        `CREATE DATABASE \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      console.log(`[DB Preflight] Database "${safeDbName}" created successfully.`);
    } else {
      console.log(`[DB Preflight] Database "${safeDbName}" already exists.`);
    }
  } catch (error) {
    console.error(`[DB Preflight ERROR] Failed to verify or create database "${safeDbName}":`, error.message);
    throw error;
  } finally {
    if (tempConnection) {
      await tempConnection.end();
      console.log(`[DB Preflight] Temporary connection closed.`);
    }
  }
}

/**
 * Centralized Sequelize ORM instance.
 */
export const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 15,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    ...(process.env.DB_CA_CERT ? {
      dialectOptions: {
        ssl: {
          ca: process.env.DB_CA_CERT.replace(/\\n/g, "\n"),
          rejectUnauthorized: true
        }
      }
    } : {}),
    define: {
      underscored: true,
      timestamps: true,
      freezeTableName: true
    }
  }
);

/**
 * Verifies the Sequelize connection to the target database.
 */
export async function verifyConnection() {
  try {
    await sequelize.authenticate();
    console.log(`[DB Connection] Successfully connected to MySQL database "${env.DB_NAME}".`);
  } catch (error) {
    console.error(`[DB Connection ERROR] Unable to connect to MySQL database "${env.DB_NAME}":`, error.message);
    throw error;
  }
}
