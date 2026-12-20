// Optional local UI preview. No MongoDB connection; changes are lost on restart.
import { createApp } from '../src/app.js';
import { memoryRepository } from './memoryRepository.js';
import { sampleApplications } from '../src/services/sampleApplications.js';

const repository = memoryRepository();
for (const application of sampleApplications()) await repository.create(application);
const port = Number(process.env.DEMO_PORT || 5000);
createApp({ repository, databaseReady: () => false }).listen(port, '127.0.0.1', () => {
  console.log('DEMO ONLY — temporary sample data. Open http://localhost:' + port);
});
