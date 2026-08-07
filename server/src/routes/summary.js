const { Router } = require('express');
const issueService = require('../services/issueService');

const router = Router();

router.get('/summary', (req, res, next) => {
  try {
    const summary = issueService.getSummary();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
