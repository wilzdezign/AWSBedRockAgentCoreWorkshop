const issueRepo = require('../storage/issueRepository');
const { ValidationError, NotFoundError, IllegalTransitionError } = require('../middleware/errors');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

function createIssue(title, description) {
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    throw new ValidationError('Title is required and must be a non-empty string');
  }

  const desc = description !== undefined && description !== null ? String(description) : '';

  return issueRepo.createIssue(title.trim(), desc);
}

function listIssues(status) {
  if (status !== undefined && status !== null && status !== '') {
    if (!VALID_STATUSES.includes(status)) {
      throw new ValidationError(`Invalid status filter: '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }
  }

  return issueRepo.findAll(status || undefined);
}

function getIssue(id) {
  const issue = issueRepo.findById(id);
  if (!issue) {
    throw new NotFoundError(`Issue with id '${id}' not found`);
  }
  return issue;
}

function updateIssueStatus(id, newStatus) {
  if (!newStatus || !VALID_STATUSES.includes(newStatus)) {
    throw new ValidationError(`Invalid status: '${newStatus}'. Must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const issue = issueRepo.findById(id);
  if (!issue) {
    throw new NotFoundError(`Issue with id '${id}' not found`);
  }

  if (issue.status === newStatus) {
    return issue;
  }

  const allowed = ALLOWED_TRANSITIONS[issue.status];
  if (!allowed.includes(newStatus)) {
    throw new IllegalTransitionError(
      `Cannot transition from '${issue.status}' to '${newStatus}'. Allowed transitions from '${issue.status}': ${allowed.length ? allowed.join(', ') : 'none'}`
    );
  }

  return issueRepo.updateStatus(id, newStatus);
}

function getSummary() {
  return issueRepo.getStatusCounts();
}

module.exports = { createIssue, listIssues, getIssue, updateIssueStatus, getSummary };
