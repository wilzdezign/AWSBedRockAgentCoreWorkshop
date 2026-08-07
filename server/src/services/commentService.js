const commentRepo = require('../storage/commentRepository');
const issueRepo = require('../storage/issueRepository');
const { ValidationError, NotFoundError } = require('../middleware/errors');

function addComment(issueId, body) {
  const issue = issueRepo.findById(issueId);
  if (!issue) {
    throw new NotFoundError(`Issue with id '${issueId}' not found`);
  }

  if (!body || typeof body !== 'string' || body.trim().length === 0) {
    throw new ValidationError('Comment body is required and must be a non-empty string');
  }

  return commentRepo.createComment(issueId, body.trim());
}

function listComments(issueId) {
  const issue = issueRepo.findById(issueId);
  if (!issue) {
    throw new NotFoundError(`Issue with id '${issueId}' not found`);
  }

  return commentRepo.findByIssueId(issueId);
}

module.exports = { addComment, listComments };
