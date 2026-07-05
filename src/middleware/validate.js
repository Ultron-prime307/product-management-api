const { ApiError } = require('./errorHandler');

const STATUSES = ['active', 'draft', 'archived'];

function validateProductPayload({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = [];

    const required = (field) => {
      if (!partial && (body[field] === undefined || body[field] === null || body[field] === '')) {
        errors.push(`${field} is required`);
      }
    };

    required('name');
    required('sku');
    required('price');

    if (body.name !== undefined && typeof body.name !== 'string') {
      errors.push('name must be a string');
    }
    if (body.sku !== undefined && typeof body.sku !== 'string') {
      errors.push('sku must be a string');
    }
    if (body.price !== undefined && (typeof body.price !== 'number' || body.price < 0)) {
      errors.push('price must be a non-negative number');
    }
    if (body.stock !== undefined && (typeof body.stock !== 'number' || body.stock < 0 || !Number.isInteger(body.stock))) {
      errors.push('stock must be a non-negative integer');
    }
    if (body.status !== undefined && !STATUSES.includes(body.status)) {
      errors.push(`status must be one of: ${STATUSES.join(', ')}`);
    }
    if (body.tags !== undefined && !Array.isArray(body.tags)) {
      errors.push('tags must be an array of strings');
    }

    if (errors.length) {
      return next(new ApiError(422, 'VALIDATION_ERROR', 'The request payload is invalid.', errors));
    }
    next();
  };
}

function validateStockAdjustment(req, res, next) {
  const { delta } = req.body || {};
  if (typeof delta !== 'number' || !Number.isInteger(delta) || delta === 0) {
    return next(
      new ApiError(422, 'VALIDATION_ERROR', 'The request payload is invalid.', [
        'delta must be a non-zero integer (positive to add stock, negative to remove it)',
      ])
    );
  }
  next();
}

module.exports = { validateProductPayload, validateStockAdjustment, STATUSES };
