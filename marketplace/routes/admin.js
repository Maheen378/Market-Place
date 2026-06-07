const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

// All admin routes require login + admin role
router.use(verifyToken, requireRole('admin'));

// GET all users
router.get('/users', async (req, res) => {
  const result = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
  res.json(result.rows);
});

// DELETE user
router.delete('/users/:id', async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
  res.json({ message: 'User deleted' });
});

// GET all products (pending + approved)
router.get('/products', async (req, res) => {
  const result = await pool.query(
    `SELECT p.*, u.name as seller_name, c.name as category_name
     FROM products p
     JOIN users u ON p.seller_id = u.id
     LEFT JOIN categories c ON p.category_id = c.id
     ORDER BY p.created_at DESC`
  );
  res.json(result.rows);
});

// PATCH approve/reject product
router.patch('/products/:id', async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'
  const result = await pool.query(
    'UPDATE products SET status=$1 WHERE id=$2 RETURNING *',
    [status, req.params.id]
  );
  res.json(result.rows[0]);
});

// DELETE product
router.delete('/products/:id', async (req, res) => {
  await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
  res.json({ message: 'Product deleted' });
});

// GET all orders
router.get('/orders', async (req, res) => {
  const result = await pool.query(
    `SELECT o.*, u.name as buyer_name FROM orders o
     JOIN users u ON o.buyer_id = u.id
     ORDER BY o.created_at DESC`
  );
  res.json(result.rows);
});

// PATCH update order status
router.patch('/orders/:id', async (req, res) => {
  const { status } = req.body;
  const result = await pool.query(
    'UPDATE orders SET status=$1 WHERE id=$2 RETURNING *',
    [status, req.params.id]
  );
  res.json(result.rows[0]);
});

// GET dashboard stats
router.get('/stats', async (req, res) => {
  const users = await pool.query('SELECT COUNT(*) FROM users');
  const products = await pool.query('SELECT COUNT(*) FROM products WHERE status = $1', ['approved']);
  const orders = await pool.query('SELECT COUNT(*) FROM orders');
  const revenue = await pool.query('SELECT SUM(total_price) FROM orders');
  const pending = await pool.query('SELECT COUNT(*) FROM products WHERE status = $1', ['pending']);

  res.json({
    total_users: users.rows[0].count,
    total_products: products.rows[0].count,
    total_orders: orders.rows[0].count,
    total_revenue: revenue.rows[0].sum || 0,
    pending_products: pending.rows[0].count
  });
});

module.exports = router;
