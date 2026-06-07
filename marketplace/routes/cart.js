const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

// GET cart items
router.get('/', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.quantity, p.name, p.price, p.image_url,
              (c.quantity * p.price) as subtotal
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.buyer_id = $1`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add to cart
router.post('/', verifyToken, requireRole('buyer'), async (req, res) => {
  const { product_id, quantity } = req.body;
  try {
    // Check if already in cart
    const exists = await pool.query(
      'SELECT id FROM cart WHERE buyer_id=$1 AND product_id=$2',
      [req.user.id, product_id]
    );

    if (exists.rows.length > 0) {
      await pool.query(
        'UPDATE cart SET quantity = quantity + $1 WHERE buyer_id=$2 AND product_id=$3',
        [quantity || 1, req.user.id, product_id]
      );
    } else {
      await pool.query(
        'INSERT INTO cart (buyer_id, product_id, quantity) VALUES ($1, $2, $3)',
        [req.user.id, product_id, quantity || 1]
      );
    }
    res.json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE remove item from cart
router.delete('/:id', verifyToken, requireRole('buyer'), async (req, res) => {
  try {
    await pool.query('DELETE FROM cart WHERE id=$1 AND buyer_id=$2', [req.params.id, req.user.id]);
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
