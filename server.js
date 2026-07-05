require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const productRoutes = require('./src/routes/products');
const healthRoutes = require('./src/routes/health');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
    }
  }
}));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan('dev'));
app.use(express.json());

// Serve static files from public directory
app.use(express.static('public'));

// 100 requests / minute per IP as a simple demo default
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/products', productRoutes);

app.get('/api/v1', (req, res) => {
  res.json({
    message: 'Product Management API v1',
    endpoints: {
      health: 'GET /api/v1/health',
      products: {
        list: 'GET /api/v1/products',
        get: 'GET /api/v1/products/:id',
        categories: 'GET /api/v1/products/categories',
        create: 'POST /api/v1/products',
        update: 'PUT /api/v1/products/:id',
        patch: 'PATCH /api/v1/products/:id',
        adjustStock: 'PATCH /api/v1/products/:id/stock',
        delete: 'DELETE /api/v1/products/:id'
      },
      docs: 'See API_DOCUMENTATION.md'
    }
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Product Management API',
    version: '1.0.0',
    docs: 'See API_DOCUMENTATION.md',
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Product Management API listening on http://localhost:${PORT}`);
});

module.exports = app;
