const { Router } = require('express');
const issueModel = require('../models/issue');
const commentModel = require('../models/comment');
const { validateCreateComment, NotFoundError } = require('../utils/validation');

const router = Router();

router.post('/:id/comments', (req, res, next) => {
  try {
    const issue = issueModel.findIssueById(req.params.id);
    if (!issue) {
      throw new NotFoundError(`Issue '${req.params.id}' not found`);
    }

    const { body } = validateCreateComment(req.body);
    const comment = commentModel.createComment(issue.id, body);
    res.status(201).json({ data: comment });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/comments', (req, res, next) => {
  try {
    const issue = issueModel.findIssueById(req.params.id);
    if (!issue) {
      throw new NotFoundError(`Issue '${req.params.id}' not found`);
    }

    const comments = commentModel.listCommentsByIssue(issue.id);
    res.json({ data: comments, meta: { total: comments.length } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
