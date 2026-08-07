const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('./database');

function createComment(issueId, body) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO comments (id, issue_id, body, created_at)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(id, issueId, body, now);

  return findCommentById(id);
}

function findCommentById(id) {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM comments WHERE id = ?');
  return stmt.get(id) || null;
}

function listCommentsByIssue(issueId) {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC');
  return stmt.all(issueId);
}

module.exports = {
  createComment,
  findCommentById,
  listCommentsByIssue,
};
