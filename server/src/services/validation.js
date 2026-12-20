// Keep API validation independent of Express and MongoDB so it is easy to test.
export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
export const MODES = ['Remote', 'Hybrid', 'On-site'];
const limits = { company: 80, role: 100, location: 100, notes: 1000, url: 500 };
const allowedFields = [...Object.keys(limits), 'status', 'mode', 'appliedDate', 'followUpDate'];

export class ValidationError extends Error {
  constructor(message, errors = {}) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
    this.status = 400;
  }
}

export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateApplication(input) {
  if (!input || Array.isArray(input) || typeof input !== 'object') {
    throw new ValidationError('Send an application object.');
  }

  const errors = {};
  const result = {};
  const unknown = Object.keys(input).filter(key => !allowedFields.includes(key));
  if (unknown.length) errors.fields = 'Unexpected field(s): ' + unknown.join(', ');

  for (const [key, max] of Object.entries(limits)) {
    const value = input[key] ?? '';
    if (typeof value !== 'string') { errors[key] = 'Must be text.'; continue; }
    result[key] = value.trim();
    if (['company', 'role'].includes(key) && !result[key]) errors[key] = 'This field is required.';
    else if (result[key].length > max) errors[key] = 'Maximum ' + max + ' characters.';
  }

  for (const [key, values] of [['status', STATUSES], ['mode', MODES]]) {
    if (!values.includes(input[key])) errors[key] = 'Choose a valid ' + key + '.';
    else result[key] = input[key];
  }

  for (const key of ['appliedDate', 'followUpDate']) {
    const value = input[key] ?? '';
    if (key === 'followUpDate' && value === '') result[key] = '';
    else if (!isDate(value)) errors[key] = 'Enter a valid calendar date.';
    else result[key] = value;
  }

  if (result.appliedDate && result.followUpDate && result.followUpDate < result.appliedDate) {
    errors.followUpDate = 'Follow-up cannot be before the application date.';
  }

  if (result.url) {
    try {
      const url = new URL(result.url);
      if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid protocol');
    } catch {
      errors.url = 'Enter a valid HTTP or HTTPS link.';
    }
  }

  if (Object.keys(errors).length) throw new ValidationError('Please correct the highlighted fields.', errors);
  return result;
}
