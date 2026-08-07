const { createApp } = require('./app');
const { closeDb } = require('./db/connection');

const PORT = parseInt(process.env.PORT, 10) || 8080;

const app = createApp();

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Issue tracker backend listening on port ${PORT}`);
});

function shutdown() {
  console.log('Shutting down...');
  server.close(() => {
    closeDb();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
