/**
 * Request validation middleware for phone generation endpoint.
 * Validates count parameter is between 1 and 10.
 */

/**
 * Validate generate request body.
 * Expects: { count: number }
 * Returns 400 if count is missing, not a number, or out of range [1, 10].
 */
function validateGenerate(req, res, next) {
  const body = req.body || {};
  const count = body.count;

  if (count === undefined || count === null) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'count parameter is required'
    });
  }

  const parsed = Number(count);
  if (!Number.isInteger(parsed)) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'count must be an integer'
    });
  }

  if (parsed < 1 || parsed > 10) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'count must be between 1 and 10'
    });
  }

  next();
}

module.exports = {
  validateGenerate
};
