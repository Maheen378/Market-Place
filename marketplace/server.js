const express = require('express');
const path = require('path');
require('dotenv').config();

const { createTables } = require('./db');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Serve HTML pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views/index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'views/login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'views/register.html')));
app.get('/product', (req, res) => res.sendFile(path.join(__dirname, 'views/product.html')));
app.get('/buyer/cart', (req, res) => res.sendFile(path.join(__dirname, 'views/buyer/cart.html')));
app.get('/buyer/orders', (req, res) => res.sendFile(path.join(__dirname, 'views/buyer/orders.html')));
app.get('/seller/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'views/seller/dashboard.html')));
app.get('/admin/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'views/admin/dashboard.html')));

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await createTables();
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
