const db = require('../config/db');

// GET /api/orders
exports.getAll = async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 50'
    );
    // Attach items to each order
    for (const order of orders) {
      const [items] = await db.query(
        'SELECT oi.*, p.name as product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
        [order.id]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// GET /api/orders/:id
exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Order not found' });
    const order = rows[0];
    const [items] = await db.query(
      'SELECT oi.*, p.name as product_name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
      [order.id]
    );
    order.items = items;
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// POST /api/orders
exports.create = async (req, res) => {
  const conn = await (require('../config/db')).getConnection();
  try {
    const { items, total_price, total_items } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Order must have at least one item' });
    }

    await conn.beginTransaction();

    // Insert order
    const [orderResult] = await conn.query(
      'INSERT INTO orders (total_items, total_price, status) VALUES (?, ?, ?)',
      [total_items, total_price, 'completed']
    );
    const orderId = orderResult.insertId;

    // Insert each order item + decrement stock
    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, qty, size, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.qty, item.size, item.unit_price, item.qty * item.unit_price]
      );
      await conn.query(
        'UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?',
        [item.qty, item.product_id]
      );
    }

    await conn.commit();
    res.status(201).json({ id: orderId, message: 'Order created successfully' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    conn.release();
  }
};
