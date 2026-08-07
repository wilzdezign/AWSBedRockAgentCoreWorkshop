const { VALID_STATUSES, ALLOWED_TRANSITIONS } = require('../models/issue');

class ValidationError extends Error {
  constructor(code, message, statusCode = 422) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.code = 'NOT_FOUND';
    this.statusCode = 404;
  }
}

class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.code = 'CONFLICT';
    this.statusCode = 409;
  }
}

function validateCreateIssue(body) {
  if (!body || typeof body.title !== 'string' || body.title.trim() === '') {
    throw new ValidationError('VALIDATION_ERROR', 'Title is required and must be a non-empty string');
  }
  if (body.description === undefined || body.description === null || typeof body.description !== 'string') {
    throw new ValidationError('VALIDATION_ERROR', 'Description is required and must be a string');
  }
  return {
    title: body.title.trim(),
    description: body.description,
  };
}

function validateStatusFilter(status) {
  if (status && !VALID_STATUSES.includes(status)) {
    throw new ValidationError(
      'VALIDATION_ERROR',
      `Invalid status filter: '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`
    );
  }
}

function validateStatusTransition(currentStatus, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    throw new ValidationError(
      'VALIDATION_ERROR',
      `Invalid status: '${newStatus}'. Must be one of: ${VALID_STATUSES.join(', ')}`
    );
  }

  const allowed = ALLOWED_TRANSITIONS[currentStatus];
  if (!allowed.includes(newStatus)) {
    throw new ConflictError(
      `Cannot transition from '${currentStatus}' to '${newStatus}'. Allowed transitions from '${currentStatus}': ${allowed.length ? allowed.join(', ') : 'none'}`
    );
  }
}

function validateCreateComment(body) {
  if (!body || typeof body.body !== 'string' || body.body.trim() === '') {
    throw new ValidationError('VALIDATION_ERROR', 'Comment body is required and must be a non-empty string');
  }
  return { body: body.body.trim() };
}

module.exports = {
  ValidationError,
  NotFoundError,
  ConflictError,
  validateCreateIssue,
  validateStatusFilter,
  validateStatusTransition,
  validateCreateComment,
};
