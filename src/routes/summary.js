const { Router } = require('express');
const issueService = require('../services/issueService');

const router = Router();

router.get('/', (req, res) => {
  const summary = issueService.getSummary();
  res.json(summary);
});

module.exports = router;
