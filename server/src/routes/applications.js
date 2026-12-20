import express from 'express';
import mongoose from 'mongoose';
import { applicationRepository } from '../services/applicationRepository.js';
import { validateApplication } from '../services/validation.js';

export default function createApplicationsRouter(repository = applicationRepository) {
  const router = express.Router();
  // Express 4 does not automatically forward rejected promises to error middleware.
  const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

  router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: 'Invalid application ID.' });
    next();
  });

  router.get('/', asyncRoute(async (req, res) => {
    const applications = await repository.list();
    res.json({ applications });
  }));

  router.get('/:id', asyncRoute(async (req, res) => {
    const application = await repository.find(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    res.json({ application });
  }));

  router.post('/', asyncRoute(async (req, res) => {
    const application = await repository.create(validateApplication(req.body));
    res.status(201).json({ application });
  }));

  router.put('/:id', asyncRoute(async (req, res) => {
    const application = await repository.update(req.params.id, validateApplication(req.body));
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    res.json({ application });
  }));

  router.delete('/:id', asyncRoute(async (req, res) => {
    const application = await repository.remove(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found.' });
    res.status(204).end();
  }));

  return router;
}
