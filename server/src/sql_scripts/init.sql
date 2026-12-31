CREATE TABLE IF NOT EXISTS test_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
INSERT INTO test_logs DEFAULT VALUES;
CREATE TABLE IF NOT EXISTS products (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, price REAL NOT NULL, stock INTEGER DEFAULT 0,
 image TEXT DEFAULT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'pelanggan', token_version INTEGER NOT NULL DEFAULT 0,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS transactions (
 id TEXT PRIMARY KEY, user_id INTEGER, total_amount REAL NOT NULL, payment_method TEXT, coupon_code TEXT, discount_amount REAL NOT NULL DEFAULT 0,
 status TEXT NOT NULL DEFAULT 'diproses', order_type TEXT DEFAULT 'offline',
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS transaction_details (
 id INTEGER PRIMARY KEY AUTOINCREMENT, transaction_id TEXT NOT NULL, product_id INTEGER NOT NULL,
 quantity INTEGER NOT NULL, price_at_time REAL NOT NULL, subtotal REAL NOT NULL,
 FOREIGN KEY (transaction_id) REFERENCES transactions(id), FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE IF NOT EXISTS customer_orders (
 id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, total_amount REAL NOT NULL DEFAULT 0,
 status TEXT NOT NULL DEFAULT 'diproses', transaction_id TEXT UNIQUE,
 order_type TEXT NOT NULL DEFAULT 'delivery', pickup_location TEXT, coupon_code TEXT, discount_amount REAL NOT NULL DEFAULT 0,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(transaction_id) REFERENCES transactions(id)
);
CREATE TABLE IF NOT EXISTS customer_order_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, product_id INTEGER NOT NULL,
 product_name TEXT NOT NULL, quantity INTEGER NOT NULL, price_at_time REAL NOT NULL, subtotal REAL NOT NULL,
 FOREIGN KEY(order_id) REFERENCES customer_orders(id) ON DELETE CASCADE, FOREIGN KEY(product_id) REFERENCES products(id)
);
INSERT INTO users (full_name,email,password,role)
VALUES ('Admin JSONut','admin@jsonut.com','$2b$10$766aE0A.zTe9MqGqv/SgJ.e2zBAvPa/.se5Po2LwPq2JIa6ti4ifq','admin')
ON CONFLICT(email) DO UPDATE SET role='admin';


CREATE TABLE IF NOT EXISTS coupons (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 code TEXT NOT NULL UNIQUE COLLATE NOCASE,
 title TEXT NOT NULL,
 description TEXT,
 discount_type TEXT NOT NULL CHECK(discount_type IN ('percentage','fixed')),
 discount_value REAL NOT NULL,
 minimum_order REAL NOT NULL DEFAULT 0,
 usage_limit INTEGER,
 used_count INTEGER NOT NULL DEFAULT 0,
 expires_at DATETIME,
 is_active INTEGER NOT NULL DEFAULT 1,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
