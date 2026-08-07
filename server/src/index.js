const express = require('express');
const path = require('path');
const { initDb } = require('./storage/db');
const issueRoutes = require('./routes/issues');
const commentRoutes = require('./routes/comments');
const summaryRoutes = require('./routes/summary');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());

app.use('/api/v1', issueRoutes);
app.use('/api/v1', commentRoutes);
app.use('/api/v1', summaryRoutes);

const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use(errorHandler);

initDb();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Issue tracker running on http://127.0.0.1:${PORT}`);
});

module.exports = app;
