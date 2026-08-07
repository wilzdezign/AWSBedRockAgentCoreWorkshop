const { Router } = require('express');
const commentService = require('../services/commentService');
const { validateCreateComment } = require('../middleware/validation');

const router = Router();

router.post('/:id/comments', validateCreateComment, (req, res) => {
  const result = commentService.addComment(req.params.id, req.body.body);

  if (result.error) {
    return res.status(result.code).json({ error: result.error });
  }

  res.status(201).json(result.comment);
});

router.get('/:id/comments', (req, res) => {
  const result = commentService.getCommentsByIssueId(req.params.id);

  if (result.error) {
    return res.status(result.code).json({ error: result.error });
  }

  res.json(result.comments);
});

module.exports = router;
