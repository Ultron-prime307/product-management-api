const store = require('../data/store');
const { ApiError } = require('../middleware/errorHandler');

function list(req, res) {
  const { page = 1, limit = 10, category, status, search, sortBy, order } = req.query;
  const result = store.list({
    page: Number(page),
    limit: Math.min(Number(limit) || 10, 100),
    category,
    status,
    search,
    sortBy,
    order,
  });
  res.json(result);
}

function getOne(req, res, next) {
  const product = store.findById(req.params.id);
  if (!product) return next(new ApiError(404, 'PRODUCT_NOT_FOUND', `No product with id ${req.params.id}`));
  res.json({ data: product });
}

function create(req, res, next) {
  if (store.findBySku(req.body.sku)) {
    return next(new ApiError(409, 'DUPLICATE_SKU', `A product with sku "${req.body.sku}" already exists.`));
  }
  const product = store.create(req.body);
  res.status(201).json({ data: product });
}

function replace(req, res, next) {
  const existing = store.findById(req.params.id);
  if (!existing) return next(new ApiError(404, 'PRODUCT_NOT_FOUND', `No product with id ${req.params.id}`));

  const dupe = store.findBySku(req.body.sku);
  if (dupe && dupe.id !== existing.id) {
    return next(new ApiError(409, 'DUPLICATE_SKU', `A product with sku "${req.body.sku}" already exists.`));
  }
  const updated = store.replace(req.params.id, req.body);
  res.json({ data: updated });
}

function update(req, res, next) {
  const existing = store.findById(req.params.id);
  if (!existing) return next(new ApiError(404, 'PRODUCT_NOT_FOUND', `No product with id ${req.params.id}`));

  if (req.body.sku) {
    const dupe = store.findBySku(req.body.sku);
    if (dupe && dupe.id !== existing.id) {
      return next(new ApiError(409, 'DUPLICATE_SKU', `A product with sku "${req.body.sku}" already exists.`));
    }
  }
  const updated = store.update(req.params.id, req.body);
  res.json({ data: updated });
}

function adjustStock(req, res, next) {
  const existing = store.findById(req.params.id);
  if (!existing) return next(new ApiError(404, 'PRODUCT_NOT_FOUND', `No product with id ${req.params.id}`));

  const result = store.adjustStock(req.params.id, req.body.delta);
  if (result === 'INSUFFICIENT_STOCK') {
    return next(
      new ApiError(409, 'INSUFFICIENT_STOCK', `Cannot reduce stock below 0 (current stock: ${existing.stock}).`)
    );
  }
  res.json({ data: result });
}

function remove(req, res, next) {
  const ok = store.remove(req.params.id);
  if (!ok) return next(new ApiError(404, 'PRODUCT_NOT_FOUND', `No product with id ${req.params.id}`));
  res.status(204).send();
}

function listCategories(req, res) {
  res.json({ data: store.categories() });
}

module.exports = { list, getOne, create, replace, update, adjustStock, remove, listCategories };
