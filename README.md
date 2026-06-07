# 🛍️ Multi-Vendor Marketplace

A simple multi-vendor marketplace built with:
- **Backend:** Node.js + Express
- **Frontend:** HTML + Bootstrap 5
- **Database:** PostgreSQL via Neon (serverless)
- **Auth:** JWT tokens

---

## 🚀 Setup Instructions

### 1. Clone / Open in Codespace
```bash
git clone <your-repo-url>
cd marketplace
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Neon Database
1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new project
3. Copy your **connection string**

### 4. Create `.env` file
```bash
cp .env.example .env
```
Then edit `.env` and paste your Neon connection string:
```
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/dbname?sslmode=require
JWT_SECRET=mysecretkey123
PORT=3000
```

### 5. Run the server
```bash
npm run dev    # development (auto-restart)
# or
npm start      # production
```

The server will auto-create all tables on first run ✅

---

## 👤 Create Admin User

After registering normally, manually update your user role in Neon SQL editor:
```sql
UPDATE users SET role = 'admin' WHERE email = 'youremail@example.com';
```

---

## 📁 Project Structure

```
marketplace/
├── server.js           ← Entry point
├── db/index.js         ← Neon DB connection + table creation
├── middleware/auth.js  ← JWT verification
├── routes/
│   ├── auth.js         ← Register, Login
│   ├── products.js     ← Product CRUD
│   ├── cart.js         ← Cart management
│   ├── orders.js       ← Order placement
│   └── admin.js        ← Admin controls
├── public/
│   ├── css/style.css
│   ├── js/app.js       ← Shared JS helpers
│   └── images/         ← Uploaded product images
└── views/              ← HTML pages
    ├── index.html      ← Home / product listing
    ├── login.html
    ├── register.html
    ├── product.html    ← Product detail
    ├── buyer/
    │   ├── cart.html
    │   └── orders.html
    ├── seller/
    │   └── dashboard.html
    └── admin/
        └── dashboard.html
```

---

## 🔑 API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login |
| GET | /api/products | Public | Get all approved products |
| GET | /api/products/:id | Public | Get single product |
| POST | /api/products | Seller | Add product |
| DELETE | /api/products/:id | Seller | Delete own product |
| GET | /api/cart | Buyer | View cart |
| POST | /api/cart | Buyer | Add to cart |
| DELETE | /api/cart/:id | Buyer | Remove from cart |
| POST | /api/orders | Buyer | Place order (checkout) |
| GET | /api/orders/mine | Buyer | My orders |
| GET | /api/orders/seller | Seller | Incoming orders |
| GET | /api/admin/stats | Admin | Dashboard stats |
| GET | /api/admin/products | Admin | All products |
| PATCH | /api/admin/products/:id | Admin | Approve/reject product |
| GET | /api/admin/users | Admin | All users |
| GET | /api/admin/orders | Admin | All orders |
