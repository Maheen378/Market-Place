const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

// POST place order (checkout)
router.post('/', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    // Get cart items
    const cartItems = await pool.query(
      `SELECT c.quantity, p.price, p.id as product_id, p.stock
       FROM cart c JOIN products p ON c.product_id = p.id
       WHERE c.buyer_id = $1`,
      [req.user.id]
    );

    if (cartItems.rows.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total
    const total = cartItems.rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order
    const order = await pool.query(
      'INSERT INTO orders (buyer_id, total_price) VALUES ($1, $2) RETURNING id',
      [req.user.id, total]
    );
    const orderId = order.rows[0].id;

    // Add order items
    for (const item of cartItems.rows) {
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES ($1,$2,$3,$4)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      // Reduce stock
      await pool.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [item.quantity, item.product_id]);
    }

    // Clear cart
    await pool.query('DELETE FROM cart WHERE buyer_id = $1', [req.user.id]);

    res.json({ message: 'Order placed successfully', order_id: orderId, total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET buyer's orders
router.get('/mine', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    const orders = await pool.query(
      'SELECT * FROM orders WHERE buyer_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    // Get items for each order
    for (let order of orders.rows) {
      const items = await pool.query(
        `SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = $1`,
        [order.id]
      );
      order.items = items.rows;
    }

    res.json(orders.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET seller's incoming orders
router.get('/seller', verifyToken, requireRole('seller'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.id, o.status, o.created_at, u.name as buyer_name,
              oi.quantity, oi.price_at_purchase, p.name as product_name
       FROM orders o
       JOIN order_items oi ON o.id = oi.order_id
       JOIN products p ON oi.product_id = p.id
       JOIN users u ON o.buyer_id = u.id
       WHERE p.seller_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
