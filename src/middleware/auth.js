const { ApiError } = require('./errorHandler');

/**
 * Demo API-key gate. Real deployments should replace this with proper
 * auth (OAuth2, signed JWTs, etc). Read requests stay open; writes
 * require the `x-api-key` header to match API_KEY.
 */
function requireApiKey(req, res, next) {
  const expected = process.env.API_KEY || 'demo-key-123';
  const provided = req.header('x-api-key');

  if (!provided || provided !== expected) {
    return next(
      new ApiError(401, 'UNAUTHORIZED', 'Missing or invalid x-api-key header.')
    );
  }
  next();
}

module.exports = { requireApiKey };
