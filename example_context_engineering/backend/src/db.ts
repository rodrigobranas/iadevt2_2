import { Database } from 'bun:sqlite';
import { config } from 'dotenv';
import path from 'path';
import fs from 'fs';

config();

const DATABASE_URL = process.env.DATABASE_URL || path.join(process.cwd(), 'data', 'database.sqlite');
const dbDir = path.dirname(DATABASE_URL);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(DATABASE_URL, { create: true });

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON');

// Initialize database schema
export function initDatabase(): void {
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      createdAt TEXT NOT NULL
    )
  `;

  db.exec(createProductsTable);
  
  console.log('✅ Database initialized');
}

// Get prepared statements (lazy initialization after table creation)
export function getStatements() {
  return {
    insertProduct: db.prepare(`
      INSERT INTO products (id, name, description, price, sku, createdAt)
      VALUES ($id, $name, $description, $price, $sku, $createdAt)
    `),
    
    getAllProducts: db.prepare(`
      SELECT * FROM products
      ORDER BY createdAt DESC
    `),
    
    getProductById: db.prepare(`
      SELECT * FROM products
      WHERE id = $id
    `),
    
    getProductBySku: db.prepare(`
      SELECT * FROM products
      WHERE sku = $sku
    `),
    
    updateProduct: db.prepare(`
      UPDATE products
      SET name = $name, description = $description, price = $price, sku = $sku
      WHERE id = $id
    `),
    
    deleteProduct: db.prepare(`
      DELETE FROM products
      WHERE id = $id
    `)
  };
}