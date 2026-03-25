require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const productRoutes = require('./routes/products');
const orderRoutes   = require('./routes/orders');

const app  = express();
const PORT = process.env.PORT || 4000;

/* ── Middleware ── */
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ── Routes ── */
app.use('/api/products', productRoutes);
app.use('/api/orders',   orderRoutes);

/* ── Health check ── */
app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

/* ── 404 ── */
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

/* ── Error handler ── */
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Coppie API running → http://localhost:${PORT}/api`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
