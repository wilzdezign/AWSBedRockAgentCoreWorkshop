const { Router } = require('express');
const issueService = require('../services/issueService');

const router = Router();

router.post('/issues', (req, res, next) => {
  try {
    const { title, description } = req.body;
    const issue = issueService.createIssue(title, description);
    res.status(201).json(issue);
  } catch (err) {
    next(err);
  }
});

router.get('/issues', (req, res, next) => {
  try {
    const { status } = req.query;
    const issues = issueService.listIssues(status);
    res.json(issues);
  } catch (err) {
    next(err);
  }
});

router.get('/issues/:id', (req, res, next) => {
  try {
    const issue = issueService.getIssue(req.params.id);
    res.json(issue);
  } catch (err) {
    next(err);
  }
});

router.patch('/issues/:id', (req, res, next) => {
  try {
    const { status } = req.body;
    const issue = issueService.updateIssueStatus(req.params.id, status);
    res.json(issue);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
