const { randomUUID } = require('crypto');

/**
 * In-memory data store for the demo API.
 * Swap this module out for a real database (Postgres, MongoDB, etc.)
 * without touching the controllers, as long as the same method
 * signatures are preserved.
 */

const now = () => new Date().toISOString();

let products = [
  {
    id: randomUUID(),
    name: 'Aurora Mechanical Keyboard',
    description: 'Hot-swappable 75% mechanical keyboard with per-key RGB.',
    sku: 'KEY-AUR-75',
    category: 'Electronics',
    price: 129.99,
    currency: 'USD',
    stock: 42,
    status: 'active',
    tags: ['keyboard', 'mechanical', 'rgb'],
    imageUrl: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: randomUUID(),
    name: 'Basalt Ceramic Pour-Over Set',
    description: 'Matte-black ceramic dripper with a walnut base.',
    sku: 'HOME-POUR-01',
    category: 'Home & Kitchen',
    price: 48.0,
    currency: 'USD',
    stock: 17,
    status: 'active',
    tags: ['coffee', 'ceramic'],
    imageUrl: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: randomUUID(),
    name: 'Traverse 32L Daypack',
    description: 'Weatherproof daypack with a padded 15" laptop sleeve.',
    sku: 'BAG-TRV-32',
    category: 'Outdoor',
    price: 89.5,
    currency: 'USD',
    stock: 0,
    status: 'active',
    tags: ['bag', 'travel'],
    imageUrl: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: randomUUID(),
    name: 'Lumen Desk Lamp (Prototype)',
    description: 'Dimmable LED task lamp, currently in design review.',
    sku: 'LMP-LUM-00',
    category: 'Home & Kitchen',
    price: 64.0,
    currency: 'USD',
    stock: 0,
    status: 'draft',
    tags: ['lighting'],
    imageUrl: null,
    createdAt: now(),
    updatedAt: now(),
  },
];

function list({ page = 1, limit = 10, category, status, search, sortBy = 'createdAt', order = 'desc' }) {
  let result = [...products];

  if (category) {
    result = result.filter((p) => p.category.toLowerCase() === String(category).toLowerCase());
  }
  if (status) {
    result = result.filter((p) => p.status === status);
  }
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }

  const sortableFields = ['name', 'price', 'stock', 'createdAt', 'updatedAt'];
  if (sortableFields.includes(sortBy)) {
    result.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return order === 'asc' ? -1 : 1;
      if (a[sortBy] > b[sortBy]) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  const total = result.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const start = (page - 1) * limit;
  const paged = result.slice(start, start + Number(limit));

  return {
    data: paged,
    pagination: { total, page: Number(page), limit: Number(limit), totalPages },
  };
}

function findById(id) {
  return products.find((p) => p.id === id) || null;
}

function findBySku(sku) {
  return products.find((p) => p.sku.toLowerCase() === String(sku).toLowerCase()) || null;
}

function create(payload) {
  const product = {
    id: randomUUID(),
    name: payload.name,
    description: payload.description || '',
    sku: payload.sku,
    category: payload.category || 'Uncategorized',
    price: payload.price,
    currency: payload.currency || 'USD',
    stock: payload.stock ?? 0,
    status: payload.status || 'draft',
    tags: payload.tags || [],
    imageUrl: payload.imageUrl || null,
    createdAt: now(),
    updatedAt: now(),
  };
  products.push(product);
  return product;
}

function replace(id, payload) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const existing = products[idx];
  const updated = {
    ...existing,
    name: payload.name,
    description: payload.description || '',
    sku: payload.sku,
    category: payload.category || 'Uncategorized',
    price: payload.price,
    currency: payload.currency || 'USD',
    stock: payload.stock ?? 0,
    status: payload.status || 'draft',
    tags: payload.tags || [],
    imageUrl: payload.imageUrl || null,
    updatedAt: now(),
  };
  products[idx] = updated;
  return updated;
}

function update(id, patch) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...patch, updatedAt: now() };
  return products[idx];
}

function adjustStock(id, delta) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const nextStock = products[idx].stock + delta;
  if (nextStock < 0) return 'INSUFFICIENT_STOCK';
  products[idx] = { ...products[idx], stock: nextStock, updatedAt: now() };
  return products[idx];
}

function remove(id) {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  products.splice(idx, 1);
  return true;
}

function categories() {
  return [...new Set(products.map((p) => p.category))].sort();
}

module.exports = {
  list,
  findById,
  findBySku,
  create,
  replace,
  update,
  adjustStock,
  remove,
  categories,
};
