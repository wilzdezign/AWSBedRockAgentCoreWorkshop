const { Router } = require('express');
const commentService = require('../services/commentService');

const router = Router();

router.post('/issues/:id/comments', (req, res, next) => {
  try {
    const { body } = req.body;
    const comment = commentService.addComment(req.params.id, body);
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});

router.get('/issues/:id/comments', (req, res, next) => {
  try {
    const comments = commentService.listComments(req.params.id);
    res.json(comments);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
