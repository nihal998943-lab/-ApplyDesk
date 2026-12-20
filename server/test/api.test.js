import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { memoryRepository } from './memoryRepository.js';

let server, base, id;
const repository = memoryRepository();
const sample = { company: 'Demo Lab', role:'Frontend Intern', location:'Hyderabad', mode:'Hybrid', status:'Applied', appliedDate:'2026-12-17', followUpDate:'2026-12-22', notes:'', url:'' };
async function request(path, method = 'GET', body) {
  const res = await fetch(base + '/api' + path, { method, headers: {'Content-Type':'application/json'}, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status:res.status, data:res.status === 204 ? null : await res.json() };
}
before(async () => {
  server = createApp({ repository, databaseReady: () => true }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => { if (server) await new Promise(resolve => server.close(resolve)); });

test('health route and empty collection', async () => {
  assert.equal((await request('/health')).data.status, 'ok');
  assert.deepEqual((await request('/applications')).data.applications, []);
});
test('valid POST returns 201 and assigns ID', async () => {
  const response = await request('/applications', 'POST', sample);
  assert.equal(response.status, 201);
  id = response.data.application._id;
  assert.ok(id);
});
test('GET returns stored item and collection', async () => {
  assert.equal((await request('/applications/' + id)).data.application.company, sample.company);
  assert.equal((await request('/applications')).data.applications.length, 1);
});
test('PUT changes status', async () => {
  const response = await request('/applications/' + id, 'PUT', {...sample,status:'Interview'});
  assert.equal(response.status,200);
  assert.equal(response.data.application.status,'Interview');
});
test('invalid payload returns field errors without modifying record', async () => {
  const response = await request('/applications/' + id,'PUT',{...sample, company:'', status:'bad'});
  assert.equal(response.status,400);
  assert.ok(response.data.errors.company);
  assert.ok(response.data.errors.status);
  assert.equal((await request('/applications/' + id)).data.application.status,'Interview');
});
test('invalid ID, missing ID and route return correct errors', async () => {
  assert.equal((await request('/applications/not-an-id')).status,400);
  assert.equal((await request('/applications/000000000000000000000000')).status,404);
  assert.equal((await request('/missing')).status,404);
});
test('malformed JSON returns 400', async () => {
  const response = await fetch(base + '/api/applications', { method:'POST',headers:{'Content-Type':'application/json'},body:'{' });
  assert.equal(response.status,400);
  assert.equal((await response.json()).message,'Invalid JSON request.');
});
test('DELETE returns 204 and subsequent GET returns 404', async () => {
  assert.equal((await request('/applications/'+id,'DELETE')).status,204);
  assert.equal((await request('/applications/'+id)).status,404);
  assert.equal((await request('/applications')).data.applications.length,0);
});
