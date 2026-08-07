const { Router } = require('express');
const issueService = require('../services/issueService');
const { validateCreateIssue, validateStatusUpdate } = require('../middleware/validation');

const router = Router();

router.post('/', validateCreateIssue, (req, res) => {
  const { title, description } = req.body;
  const issue = issueService.createIssue(title.trim(), description);
  res.status(201).json(issue);
});

router.get('/', (req, res) => {
  const { status } = req.query;

  if (status !== undefined) {
    if (!issueService.isValidStatus(status)) {
      return res.status(422).json({
        error: `Invalid status filter '${status}'. Must be one of: ${issueService.VALID_STATUSES.join(', ')}`,
      });
    }
  }

  const issues = issueService.listIssues(status);
  res.json(issues);
});

router.get('/:id', (req, res) => {
  const issue = issueService.getIssueById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }
  res.json(issue);
});

router.patch('/:id/status', validateStatusUpdate, (req, res) => {
  const result = issueService.updateIssueStatus(req.params.id, req.body.status);

  if (result.error) {
    return res.status(result.code).json({ error: result.error });
  }

  res.json(result.issue);
});

module.exports = router;
