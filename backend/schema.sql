-- ============================================================
--  Coppie POS — MySQL Database Schema + Sample Data
--  Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS coppie_pos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE coppie_pos;

-- ─────────────────────────────────────────
--  TABLE: products
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id         INT           NOT NULL AUTO_INCREMENT,
  name       VARCHAR(120)  NOT NULL,
  category   VARCHAR(40)   NOT NULL,   -- coffee | milky | icecream | dessert | snack
  price      DECIMAL(10,2) NOT NULL,
  stock      INT           NOT NULL DEFAULT 0,
  emoji      VARCHAR(10)   NOT NULL DEFAULT '☕',
  sizes      JSON          NOT NULL,   -- ["S","M","L"]
  created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_category (category),
  INDEX idx_stock    (stock)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────
--  TABLE: orders
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id          INT            NOT NULL AUTO_INCREMENT,
  total_items INT            NOT NULL DEFAULT 0,
  total_price DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
  status      ENUM('pending','completed','cancelled') NOT NULL DEFAULT 'completed',
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_status     (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────
--  TABLE: order_items
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id         INT           NOT NULL AUTO_INCREMENT,
  order_id   INT           NOT NULL,
  product_id INT           NOT NULL,
  qty        INT           NOT NULL DEFAULT 1,
  size       CHAR(1)       NOT NULL DEFAULT 'M',   -- S | M | L
  unit_price DECIMAL(10,2) NOT NULL,
  subtotal   DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_order_id   (order_id),
  INDEX idx_product_id (product_id),
  CONSTRAINT fk_oi_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  CONSTRAINT fk_oi_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─────────────────────────────────────────
--  SAMPLE DATA: products
-- ─────────────────────────────────────────
INSERT INTO products (name, category, price, stock, emoji, sizes) VALUES
  ('Caramel Cappuccino',  'coffee',   24.50, 24, '☕', '["S","M","L"]'),
  ('Americano Coffee',    'coffee',   31.21,  0, '🫙', '["S","M","L"]'),
  ('Caramel Milk Coffee', 'milky',    48.00, 32, '🧋', '["S","M","L"]'),
  ('Milk Coffee',         'milky',    32.80, 16, '🍵', '["S","M","L"]'),
  ('Vanilla Ice Cream',   'icecream', 18.00, 10, '🍦', '["S","M","L"]'),
  ('Matcha Latte',        'coffee',   27.50,  8, '🍵', '["S","M","L"]'),
  ('Chocolate Cake',      'dessert',  35.00,  5, '🍫', '["S","M","L"]'),
  ('French Fries',        'snack',    15.00, 20, '🍟', '["S","M","L"]');

-- ─────────────────────────────────────────
--  SAMPLE DATA: orders + items
-- ─────────────────────────────────────────
INSERT INTO orders (total_items, total_price, status) VALUES
  (3, 57.02, 'completed'),
  (2, 63.30, 'completed'),
  (1, 24.50, 'completed');

INSERT INTO order_items (order_id, product_id, qty, size, unit_price, subtotal) VALUES
  -- Order 1
  (1, 1, 2, 'L', 24.50, 49.00),
  (1, 4, 1, 'L', 32.80,  8.02),  -- demo: subtotal can vary
  -- Order 2
  (2, 3, 1, 'M', 48.00, 48.00),
  (2, 6, 1, 'S', 27.50, 15.30),
  -- Order 3
  (3, 1, 1, 'M', 24.50, 24.50);

-- ─────────────────────────────────────────
--  USEFUL VIEWS
-- ─────────────────────────────────────────

-- order summary with item list
CREATE OR REPLACE VIEW v_order_summary AS
SELECT
  o.id           AS order_id,
  o.status,
  o.total_items,
  o.total_price,
  o.created_at,
  COUNT(oi.id)   AS line_count,
  GROUP_CONCAT(CONCAT(p.name,' x',oi.qty,' (',oi.size,')') SEPARATOR ' | ') AS items_summary
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products    p  ON p.id = oi.product_id
GROUP BY o.id;

-- daily revenue
CREATE OR REPLACE VIEW v_daily_revenue AS
SELECT
  DATE(created_at)  AS day,
  COUNT(*)          AS total_orders,
  SUM(total_items)  AS total_items_sold,
  SUM(total_price)  AS revenue
FROM orders
WHERE status = 'completed'
GROUP BY DATE(created_at)
ORDER BY day DESC;

-- top selling products
CREATE OR REPLACE VIEW v_top_products AS
SELECT
  p.id,
  p.name,
  p.category,
  SUM(oi.qty)      AS total_sold,
  SUM(oi.subtotal) AS total_revenue
FROM order_items oi
JOIN products p ON p.id = oi.product_id
GROUP BY p.id
ORDER BY total_sold DESC;
