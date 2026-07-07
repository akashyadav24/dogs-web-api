const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const breedsRouter = require('./routes/breeds');
const { notFound, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health check (used by Render's health check and for uptime probes).
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // REST API.
  app.use('/api/breeds', breedsRouter);

  // In production, serve the built React client from the same origin.
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));

    // SPA fallback: any non-API GET returns index.html so client-side routing works.
    app.get(/^\/(?!api).*/, (req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Unknown API routes -> 404, then central error handler.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
