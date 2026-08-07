const { Router } = require('express');
const issueModel = require('../models/issue');

const router = Router();

router.get('/', (req, res) => {
  const counts = issueModel.getStatusCounts();
  res.json({ data: counts });
});

module.exports = router;
