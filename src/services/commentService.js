const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');
const { getIssueById } = require('./issueService');

function addComment(issueId, body) {
  const issue = getIssueById(issueId);
  if (!issue) return { error: 'Issue not found', code: 404 };

  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO comments (id, issue_id, body, created_at)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(id, issueId, body, now);

  return { comment: getCommentById(id) };
}

function getCommentsByIssueId(issueId) {
  const issue = getIssueById(issueId);
  if (!issue) return { error: 'Issue not found', code: 404 };

  const db = getDb();
  const stmt = db.prepare('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC');
  return { comments: stmt.all(issueId) };
}

function getCommentById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM comments WHERE id = ?');
  return stmt.get(id) || null;
}

module.exports = {
  addComment,
  getCommentsByIssueId,
};
