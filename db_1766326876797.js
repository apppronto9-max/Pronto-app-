import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "pronto.sqlite");
const db = new (sqlite3.verbose()).Database(dbPath);

db.serialize(() => {
  // USERS → clientes e prestadores (dados base)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      city TEXT,
      neighborhood TEXT,
      address TEXT,
      address_details TEXT,
      default_payment_method TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migração: adicionar campos de endereço se tabela já existir
  db.run(`ALTER TABLE users ADD COLUMN city TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna city (users) já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE users ADD COLUMN neighborhood TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna neighborhood (users) já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE users ADD COLUMN address TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna address (users) já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE users ADD COLUMN address_details TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna address_details (users) já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE users ADD COLUMN default_payment_method TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna default_payment_method (users) já existe ou erro:", err.message);
    }
  });

  // PROVIDERS → perfil profissional completo
  db.run(`
    CREATE TABLE IF NOT EXISTS providers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      subcategories TEXT,
      bio TEXT,
      price_range TEXT,
      years_experience INTEGER,
      rating_avg REAL DEFAULT 0,
      rating_count INTEGER DEFAULT 0,
      services_completed INTEGER DEFAULT 0,
      city TEXT,
      neighborhood TEXT,
      latitude REAL,
      longitude REAL,
      days_available TEXT,
      hours_available TEXT,
      urgent BOOLEAN DEFAULT 0,
      photo_url TEXT,
      gallery_urls TEXT,
      profile_completed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  // Migração: adicionar novos campos de providers se tabela já existir
  db.run(`ALTER TABLE providers ADD COLUMN subcategories TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna subcategories já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN years_experience INTEGER`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna years_experience já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN services_completed INTEGER DEFAULT 0`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna services_completed já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN days_available TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna days_available já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN hours_available TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna hours_available já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN urgent BOOLEAN DEFAULT 0`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna urgent já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN photo_url TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna photo_url já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN gallery_urls TEXT`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna gallery_urls já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN profile_completed INTEGER DEFAULT 0`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna profile_completed já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna created_at (providers) já existe ou erro:", err.message);
    }
  });
  db.run(`ALTER TABLE providers ADD COLUMN updated_at DATETIME`, (err) => {
    if (err && !err.message.includes("duplicate column")) {
      console.log("Coluna updated_at (providers) já existe ou erro:", err.message);
    }
  });

  // ORDERS → pedidos
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      city TEXT,
      neighborhood TEXT,
      payment_method TEXT,
      payment_status TEXT DEFAULT 'pendente',
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'solicitado',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME,
      FOREIGN KEY(client_id) REFERENCES users(id),
      FOREIGN KEY(provider_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS feedbacks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(order_id) REFERENCES orders(id)
    )
  `);
});

export default db;
