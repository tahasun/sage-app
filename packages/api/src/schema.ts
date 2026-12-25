import { getDb } from './db.js';

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    title_bn TEXT NOT NULL,
    section TEXT NOT NULL,
    price_type TEXT NOT NULL,
    price REAL,
    price_min REAL,
    price_max REAL,
    variants_json TEXT,
    description TEXT,
    description_bn TEXT,
    is_deleted INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS bundles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    description TEXT,
    description_bn TEXT,
    included_service_ids_json TEXT NOT NULL,
    price REAL NOT NULL,
    original_price REAL NOT NULL,
    valid_from TEXT,
    valid_to TEXT,
    is_deleted INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS offers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    type TEXT NOT NULL,
    value REAL NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_deleted INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    items_json TEXT NOT NULL,
    discounts_json TEXT NOT NULL,
    subtotal REAL NOT NULL,
    total_discount REAL NOT NULL,
    payment_json TEXT NOT NULL,
    customer_name TEXT,
    date TEXT NOT NULL,
    invoice_number TEXT NOT NULL,
    status TEXT NOT NULL,
    amended_to_id TEXT,
    amended_from_id TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS counters (
    name TEXT PRIMARY KEY,
    value INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_services_section ON services(section)`,
  `CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date)`,
];

async function addColumnIfMissing(table: string, column: string, definition: string): Promise<void> {
  const info = await getDb().execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((row) => String(row.name) === column);
  if (!exists) {
    await getDb().execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function migrate(): Promise<void> {
  const db = getDb();
  for (const sql of STATEMENTS) {
    await db.execute(sql);
  }

  await addColumnIfMissing('staff', 'is_deleted', 'INTEGER NOT NULL DEFAULT 0');
  await addColumnIfMissing('offers', 'is_deleted', 'INTEGER NOT NULL DEFAULT 0');
  await db.execute(
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_sales_invoice_number ON sales(invoice_number)'
  );

  const maxInvoice = await db.execute(
    `SELECT MAX(CAST(invoice_number AS INTEGER)) AS max_invoice FROM sales`
  );
  const highest = Number(maxInvoice.rows[0]?.max_invoice ?? 0);
  if (highest > 0) {
    await db.execute({
      sql: `INSERT INTO counters (name, value) VALUES ('invoice', ?)
            ON CONFLICT(name) DO UPDATE SET value = MAX(counters.value, excluded.value)`,
      args: [highest],
    });
  }
}
