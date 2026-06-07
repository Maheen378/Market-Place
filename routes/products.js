const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { pool } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/images/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// GET all approved products (public)
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = `
      SELECT p.*, u.name as seller_name, c.name as category_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'approved'
    `;
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND p.name ILIKE $${params.length}`;
    }
    if (category) {
      params.push(category);
      query += ` AND p.category_id = $${params.length}`;
    }

    query += ' ORDER BY p.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, u.name as seller_name, c.name as category_name
       FROM products p
       JOIN users u ON p.seller_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Product not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET categories
router.get('/meta/categories', async (req, res) => {
  const result = await pool.query('SELECT * FROM categories ORDER BY name');
  res.json(result.rows);
});

// POST add product (seller only)
router.post('/', verifyToken, requireRole('seller'), upload.single('image'), async (req, res) => {
  const { name, description, price, stock, category_id } = req.body;
  const image_url = req.file ? '/images/' + req.file.filename : null;

  try {
    const result = await pool.query(
      `INSERT INTO products (seller_id, category_id, name, description, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.id, category_id, name, description, price, stock, image_url]
    );
    res.json({ message: 'Product submitted for approval', product: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update product (seller only, own products)
router.put('/:id', verifyToken, requireRole('seller'), async (req, res) => {
  const { name, description, price, stock } = req.body;
  try {
    const result = await pool.query(
      `UPDATE products SET name=$1, description=$2, price=$3, stock=$4
       WHERE id=$5 AND seller_id=$6 RETURNING *`,
      [name, description, price, stock, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Product not found or not yours' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE product (seller only)
router.delete('/:id', verifyToken, requireRole('seller'), async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id=$1 AND seller_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET seller's own products
router.get('/seller/mine', verifyToken, requireRole('seller'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM products WHERE seller_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
