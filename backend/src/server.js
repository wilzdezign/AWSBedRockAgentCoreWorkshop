const express = require('express');
const path = require('path');
const cors = require('cors');
const { initializeDatabase } = require('./models/database');
const issueRoutes = require('./routes/issues');
const commentRoutes = require('./routes/comments');
const summaryRoutes = require('./routes/summary');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3000;

const allowedOrigin = process.env.ALLOWED_ORIGIN;
app.use(cors({
  origin: allowedOrigin || true,
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.use('/api/v1/issues', issueRoutes);
app.use('/api/v1/issues', commentRoutes);
app.use('/api/v1/summary', summaryRoutes);

const staticDir = process.env.STATIC_DIR || path.resolve(__dirname, '..', 'public');
app.use(express.static(staticDir));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(staticDir, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use(errorHandler);

initializeDatabase();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Issue tracker backend listening on http://127.0.0.1:${PORT}`);
});

module.exports = app;
