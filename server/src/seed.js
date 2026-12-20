import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Application from './models/Application.js';
import { validateApplication } from './services/validation.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

import { sampleApplications } from './services/sampleApplications.js';

try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/applydesk', { serverSelectionTimeoutMS: 5000 });
  if (await Application.countDocuments()) {
    console.log('Database is not empty; skipped demo data to protect existing records.');
  } else {
    await Application.insertMany(sampleApplications().map(validateApplication));
    console.log('Added six fictional sample applications.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
