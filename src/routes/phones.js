const express = require('express');
const { generateBatch, isValidPhone } = require('../services/phoneGenerator');
const { validateGenerate } = require('../middleware/validate');

const router = express.Router();

/**
 * POST /api/phones/generate
 * Generate random Chinese phone numbers.
 *
 * Request body: { count: number }  (1-10)
 * Response: { phones: string[], count: number, timestamp: string }
 */
router.post('/generate', validateGenerate, (req, res) => {
  try {
    const { count } = req.body;
    const phones = generateBatch(count);

    // Safety check: ensure all generated phones are valid
    const allValid = phones.every(isValidPhone);
    if (!allValid) {
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to generate valid phone numbers'
      });
    }

    res.status(200).json({
      phones,
      count: phones.length,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    });
  }
});

module.exports = router;
