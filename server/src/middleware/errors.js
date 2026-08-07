class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 422;
    this.code = 'VALIDATION_ERROR';
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
    this.code = 'NOT_FOUND';
  }
}

class IllegalTransitionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'IllegalTransitionError';
    this.statusCode = 409;
    this.code = 'ILLEGAL_TRANSITION';
  }
}

module.exports = { ValidationError, NotFoundError, IllegalTransitionError };
