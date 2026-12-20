async function request(path, options = {}) {
  const response = await fetch('/api/applications' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || 'Could not reach the server. Try again.');
    error.fields = body.errors || {};
    throw error;
  }
  return body;
}
export const api = {
  list: async () => (await request('')).applications,
  create: async data => (await request('', { method: 'POST', body: JSON.stringify(data) })).application,
  update: async (id, data) => (await request('/' + id, { method: 'PUT', body: JSON.stringify(data) })).application,
  remove: id => request('/' + id, { method: 'DELETE' }),
};
