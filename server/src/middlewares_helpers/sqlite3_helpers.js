const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, '../../database.sqlite');
const initSQL = fs.readFileSync(path.join(__dirname, '../sql_scripts/init.sql'), 'utf8');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Gagal konek SQLite:', err.message);
    process.exit(1);
  }
  console.log('Terhubung ke SQLite:', dbPath);
  db.run('PRAGMA foreign_keys = ON');
});

const dbAll = (sql, params = []) => new Promise((resolve, reject) =>
  db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows))
);
const dbGet = (sql, params = []) => new Promise((resolve, reject) =>
  db.get(sql, params, (err, row) => err ? reject(err) : resolve(row || null))
);
const dbRun = (sql, params = []) => new Promise((resolve, reject) =>
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve({ lastID: this.lastID, changes: this.changes });
  })
);

const initializeDatabase = async () => {
  await dbRun('PRAGMA foreign_keys = ON');
  await new Promise((resolve, reject) => db.exec(initSQL, err => err ? reject(err) : resolve()));

  const productColumns = await dbAll('PRAGMA table_info(products)');
  if (!productColumns.some(c => c.name === 'image')) {
    await dbRun('ALTER TABLE products ADD COLUMN image TEXT DEFAULT NULL');
  }

  const userColumns = await dbAll('PRAGMA table_info(users)');
  if (!userColumns.some(c => c.name === 'token_version')) {
    await dbRun('ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0');
  }

  const transactionColumns = await dbAll('PRAGMA table_info(transactions)');
  if (!transactionColumns.some(c => c.name === 'order_type')) {
    await dbRun("ALTER TABLE transactions ADD COLUMN order_type TEXT DEFAULT 'offline'");
  }
  if (!transactionColumns.some(c => c.name === 'payment_method')) {
    await dbRun('ALTER TABLE transactions ADD COLUMN payment_method TEXT');
  }
  const existingTransactionColumns = await dbAll('PRAGMA table_info(transactions)');
  if (!existingTransactionColumns.some(c => c.name === 'coupon_code')) await dbRun('ALTER TABLE transactions ADD COLUMN coupon_code TEXT');
  if (!existingTransactionColumns.some(c => c.name === 'discount_amount')) await dbRun('ALTER TABLE transactions ADD COLUMN discount_amount REAL NOT NULL DEFAULT 0');
  if (!existingTransactionColumns.some(c => c.name === 'coupon_code')) await dbRun('ALTER TABLE transactions ADD COLUMN coupon_code TEXT');

  const orderColumns = await dbAll('PRAGMA table_info(customer_orders)');
  if (!orderColumns.some(c => c.name === 'delivery_address')) await dbRun('ALTER TABLE customer_orders ADD COLUMN delivery_address TEXT');
  if (!orderColumns.some(c => c.name === 'recipient_name')) await dbRun('ALTER TABLE customer_orders ADD COLUMN recipient_name TEXT');
  if (!orderColumns.some(c => c.name === 'recipient_phone')) await dbRun('ALTER TABLE customer_orders ADD COLUMN recipient_phone TEXT');
  if (!orderColumns.some(c => c.name === 'delivery_latitude')) await dbRun('ALTER TABLE customer_orders ADD COLUMN delivery_latitude REAL');
  if (!orderColumns.some(c => c.name === 'delivery_longitude')) await dbRun('ALTER TABLE customer_orders ADD COLUMN delivery_longitude REAL');
  if (!orderColumns.some(c => c.name === 'order_type')) await dbRun("ALTER TABLE customer_orders ADD COLUMN order_type TEXT NOT NULL DEFAULT 'delivery'");
  if (!orderColumns.some(c => c.name === 'pickup_location')) await dbRun('ALTER TABLE customer_orders ADD COLUMN pickup_location TEXT');
  if (!orderColumns.some(c => c.name === 'coupon_code')) await dbRun('ALTER TABLE customer_orders ADD COLUMN coupon_code TEXT');
  if (!orderColumns.some(c => c.name === 'discount_amount')) await dbRun('ALTER TABLE customer_orders ADD COLUMN discount_amount REAL NOT NULL DEFAULT 0');
  if (!orderColumns.some(c => c.name === 'coupon_code')) await dbRun('ALTER TABLE customer_orders ADD COLUMN coupon_code TEXT');
  const couponColumns = await dbAll('PRAGMA table_info(coupons)');
  if (!couponColumns.some(c => c.name === 'assigned_user_id')) await dbRun('ALTER TABLE coupons ADD COLUMN assigned_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE');
  if (!couponColumns.some(c => c.name === 'source')) await dbRun("ALTER TABLE coupons ADD COLUMN source TEXT NOT NULL DEFAULT 'promo'");
  if (!couponColumns.some(c => c.name === 'max_discount')) await dbRun('ALTER TABLE coupons ADD COLUMN max_discount REAL');
  await dbRun(`CREATE TABLE IF NOT EXISTS coupon_redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    coupon_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    order_id TEXT NOT NULL UNIQUE,
    discount_amount REAL NOT NULL DEFAULT 0,
    redeemed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(coupon_id) REFERENCES coupons(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(order_id) REFERENCES customer_orders(id)
  )`);
  await dbRun("UPDATE transactions SET status = 'diproses' WHERE status = 'pending' OR status IS NULL");
  console.log('Database berhasil diinisialisasi');
};

module.exports = { db, initializeDatabase, dbAll, dbGet, dbRun };
