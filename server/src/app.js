import express from 'express';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import createApplicationsRouter from './routes/applications.js';

export function createApp({ repository, databaseReady = () => mongoose.connection.readyState === 1 } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (req, res) => {
    const connected = databaseReady();
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });

  app.use('/api/applications', createApplicationsRouter(repository));
  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));

  // The production build is served by Express, so no cross-origin API configuration is needed.
  const web = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (fs.existsSync(path.join(web, 'index.html'))) {
    app.use(express.static(web));
    app.get('*', (req, res) => res.sendFile(path.join(web, 'index.html')));
  }

  app.use((err, req, res, next) => {
    if (err.status === 400 || err.name === 'ValidationError') {
      return res.status(400).json({
        message: err.type === 'entity.parse.failed' ? 'Invalid JSON request.' : err.message,
        errors: err.errors ?? {},
      });
    }
    if (err.status === 413) return res.status(413).json({ message: 'Request is too large.' });
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again.' });
  });

  return app;
}

export default createApp();
