export const statuses = ['Applied', 'Interview', 'Offer', 'Rejected'];
export const modes = ['Remote', 'Hybrid', 'On-site'];
export const active = item => ['Applied', 'Interview'].includes(item.status);
export const localDate = () => {
  const date = new Date();
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
};
export const formatDate = value => value ? new Date(value + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const initials = text => text.trim().split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join('');
export const companyColor = text => ['lilac', 'blue', 'peach', 'mint', 'rose'][[...text].reduce((n, c) => n + c.charCodeAt(0), 0) % 5];
export const statusClass = status => status.toLowerCase();
export function emptyApplication() {
  return { company: '', role: '', location: '', status: 'Applied', mode: 'Remote', appliedDate: localDate(), followUpDate: '', notes: '', url: '' };
}
export function editableData(item) {
  return Object.fromEntries(Object.keys(emptyApplication()).map(key => [key, item[key] ?? '']));
}
