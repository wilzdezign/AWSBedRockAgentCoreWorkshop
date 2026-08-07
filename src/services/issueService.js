const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

function createIssue(title, description) {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO issues (id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, 'open', ?, ?)
  `);

  stmt.run(id, title, description, now, now);
  return getIssueById(id);
}

function listIssues(status) {
  const db = getDb();

  if (status) {
    const stmt = db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC');
    return stmt.all(status);
  }

  const stmt = db.prepare('SELECT * FROM issues ORDER BY created_at DESC');
  return stmt.all();
}

function getIssueById(id) {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM issues WHERE id = ?');
  return stmt.get(id) || null;
}

function updateIssueStatus(id, newStatus) {
  const issue = getIssueById(id);
  if (!issue) return { error: 'Issue not found', code: 404 };

  if (!VALID_STATUSES.includes(newStatus)) {
    return { error: `Invalid status '${newStatus}'. Must be one of: ${VALID_STATUSES.join(', ')}`, code: 422 };
  }

  const allowed = ALLOWED_TRANSITIONS[issue.status];
  if (!allowed.includes(newStatus)) {
    return {
      error: `Cannot transition from '${issue.status}' to '${newStatus}'. Allowed transitions: ${allowed.length ? allowed.join(', ') : 'none'}`,
      code: 422,
    };
  }

  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?');
  stmt.run(newStatus, now, id);

  return { issue: getIssueById(id) };
}

function getSummary() {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT status, COUNT(*) as count FROM issues GROUP BY status
  `);
  const rows = stmt.all();

  const summary = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    summary[row.status] = row.count;
  }
  return summary;
}

function isValidStatus(status) {
  return VALID_STATUSES.includes(status);
}

module.exports = {
  createIssue,
  listIssues,
  getIssueById,
  updateIssueStatus,
  getSummary,
  isValidStatus,
  VALID_STATUSES,
};
