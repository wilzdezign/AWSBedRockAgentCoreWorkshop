const { Router } = require('express');
const issueModel = require('../models/issue');
const {
  validateCreateIssue,
  validateStatusFilter,
  validateStatusTransition,
  NotFoundError,
} = require('../utils/validation');

const router = Router();

router.post('/', (req, res, next) => {
  try {
    const { title, description } = validateCreateIssue(req.body);
    const issue = issueModel.createIssue(title, description);
    res.status(201).json({ data: issue });
  } catch (err) {
    next(err);
  }
});

router.get('/', (req, res, next) => {
  try {
    const { status } = req.query;
    validateStatusFilter(status);
    const issues = issueModel.listIssues(status);
    res.json({ data: issues, meta: { total: issues.length } });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const issue = issueModel.findIssueById(req.params.id);
    if (!issue) {
      throw new NotFoundError(`Issue '${req.params.id}' not found`);
    }
    res.json({ data: issue });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', (req, res, next) => {
  try {
    const issue = issueModel.findIssueById(req.params.id);
    if (!issue) {
      throw new NotFoundError(`Issue '${req.params.id}' not found`);
    }

    const newStatus = req.body && req.body.status;
    if (newStatus === undefined || newStatus === null || typeof newStatus !== 'string') {
      const { ValidationError } = require('../utils/validation');
      throw new ValidationError('VALIDATION_ERROR', 'Status field is required and must be a string');
    }

    validateStatusTransition(issue.status, newStatus);
    const updated = issueModel.updateStatus(issue.id, newStatus);
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
