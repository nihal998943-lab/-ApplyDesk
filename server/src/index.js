import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import app from './app.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/applydesk';
mongoose.set('bufferCommands', false);

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const server = app.listen(port, () => console.log('ApplyDesk API listening at http://localhost:' + port));
  const shutdown = () => server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
} catch (error) {
  console.error('Cannot start API. Check MONGODB_URI and whether MongoDB is running.');
  console.error(error.message);
  process.exit(1);
}
