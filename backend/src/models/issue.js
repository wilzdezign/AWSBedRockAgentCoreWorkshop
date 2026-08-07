const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('./database');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

function createIssue(title, description) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO issues (id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, 'open', ?, ?)
  `);

  stmt.run(id, title, description, now, now);

  return findIssueById(id);
}

function findIssueById(id) {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM issues WHERE id = ?');
  return stmt.get(id) || null;
}

function listIssues(statusFilter) {
  const db = getDatabase();

  if (statusFilter) {
    const stmt = db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC');
    return stmt.all(statusFilter);
  }

  const stmt = db.prepare('SELECT * FROM issues ORDER BY created_at DESC');
  return stmt.all();
}

function updateStatus(id, newStatus) {
  const db = getDatabase();
  const now = new Date().toISOString();

  const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?');
  stmt.run(newStatus, now, id);

  return findIssueById(id);
}

function getStatusCounts() {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT status, COUNT(*) as count FROM issues GROUP BY status
  `);
  const rows = stmt.all();

  const counts = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
  }
  return counts;
}

module.exports = {
  VALID_STATUSES,
  ALLOWED_TRANSITIONS,
  createIssue,
  findIssueById,
  listIssues,
  updateStatus,
  getStatusCounts,
};
