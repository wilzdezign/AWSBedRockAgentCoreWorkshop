const express = require('express');
const path = require('path');

const issueRoutes = require('./routes/issues');
const commentRoutes = require('./routes/comments');
const summaryRoutes = require('./routes/summary');

function createApp() {
  const app = express();

  app.use(express.json());

  app.use('/api/v1/issues', issueRoutes);
  app.use('/api/v1/issues', commentRoutes);
  app.use('/api/v1/summary', summaryRoutes);

  const frontendPath = path.join(process.cwd(), 'frontend', 'dist');
  app.use(express.static(frontendPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.join(frontendPath, 'index.html'), (err) => {
      if (err) {
        res.status(404).send('Frontend not built yet');
      }
    });
  });

  return app;
}

module.exports = { createApp };
