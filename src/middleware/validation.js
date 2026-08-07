function validateCreateIssue(req, res, next) {
  const { title, description } = req.body;

  if (title === undefined || title === null || (typeof title === 'string' && title.trim() === '')) {
    return res.status(422).json({ error: 'Title is required and cannot be empty' });
  }

  if (typeof title !== 'string') {
    return res.status(422).json({ error: 'Title must be a string' });
  }

  if (description === undefined || description === null) {
    return res.status(422).json({ error: 'Description is required' });
  }

  if (typeof description !== 'string') {
    return res.status(422).json({ error: 'Description must be a string' });
  }

  next();
}

function validateStatusUpdate(req, res, next) {
  const { status } = req.body;

  if (status === undefined || status === null) {
    return res.status(422).json({ error: 'Status is required' });
  }

  if (typeof status !== 'string') {
    return res.status(422).json({ error: 'Status must be a string' });
  }

  next();
}

function validateCreateComment(req, res, next) {
  const { body } = req.body;

  if (body === undefined || body === null || (typeof body === 'string' && body.trim() === '')) {
    return res.status(422).json({ error: 'Comment body is required and cannot be empty' });
  }

  if (typeof body !== 'string') {
    return res.status(422).json({ error: 'Comment body must be a string' });
  }

  next();
}

module.exports = {
  validateCreateIssue,
  validateStatusUpdate,
  validateCreateComment,
};
