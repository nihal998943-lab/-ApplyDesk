import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import Application from '../src/models/Application.js';

let db, server, base, applicationId;
const sample = {
  company: 'Test Company', role: 'Developer Intern', location: 'Hyderabad',
  mode: 'Hybrid', status: 'Applied', appliedDate: '2026-12-17', followUpDate: '2026-12-22',
  url: 'https://example.com/careers', notes: 'Application submitted.'
};

async function request(path, method = 'GET', body) {
  const response = await fetch(base + '/api' + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, data: response.status === 204 ? null : await response.json() };
}

before(async () => {
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri(), { dbName: 'applydesk_test' });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
  if (db) await db.stop();
});

test('database health and initially empty list', async () => {
  assert.equal((await request('/health')).data.database, 'connected');
  const response = await request('/applications');
  assert.equal(response.status, 200);
  assert.deepEqual(response.data.applications, []);
});

test('POST creates a persistent application', async () => {
  const response = await request('/applications', 'POST', sample);
  assert.equal(response.status, 201);
  applicationId = response.data.application._id;
  assert.ok(applicationId);
  assert.equal((await Application.findById(applicationId)).company, sample.company);
});

test('GET retrieves both collection and individual record', async () => {
  assert.equal((await request('/applications')).data.applications.length, 1);
  assert.equal((await request('/applications/' + applicationId)).data.application.role, sample.role);
});

test('PUT updates the status and persists the change', async () => {
  const response = await request('/applications/' + applicationId, 'PUT', { ...sample, status: 'Interview' });
  assert.equal(response.status, 200);
  assert.equal(response.data.application.status, 'Interview');
  assert.equal((await Application.findById(applicationId)).status, 'Interview');
});

test('invalid POST and PUT return 400 without changing stored data', async () => {
  const invalid = await request('/applications', 'POST', { ...sample, company: '', status: 'Invalid' });
  assert.equal(invalid.status, 400);
  assert.ok(invalid.data.errors.company);
  assert.ok(invalid.data.errors.status);
  const attempt = await request('/applications/' + applicationId, 'PUT', { ...sample, url: 'javascript:alert(1)' });
  assert.equal(attempt.status, 400);
  assert.equal(await Application.countDocuments(), 1);
  assert.equal((await Application.findById(applicationId)).status, 'Interview');
});

test('incorrect IDs and missing records return appropriate errors', async () => {
  assert.equal((await request('/applications/not-an-id')).status, 400);
  assert.equal((await request('/applications/' + new mongoose.Types.ObjectId())).status, 404);
  assert.equal((await request('/applications/' + new mongoose.Types.ObjectId(), 'DELETE')).status, 404);
});

test('malformed JSON is rejected', async () => {
  const response = await fetch(base + '/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).message, 'Invalid JSON request.');
});

test('DELETE removes the record and subsequent GET returns 404', async () => {
  assert.equal((await request('/applications/' + applicationId, 'DELETE')).status, 204);
  assert.equal(await Application.countDocuments(), 0);
  assert.equal((await request('/applications/' + applicationId)).status, 404);
});

test('unrecognised API route returns JSON 404', async () => {
  assert.equal((await request('/unknown')).status, 404);
});
