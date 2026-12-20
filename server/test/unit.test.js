import test from 'node:test';
import assert from 'node:assert/strict';
import { isDate, validateApplication, ValidationError } from '../src/services/validation.js';

const valid = {
  company: ' Example Labs ', role: 'Developer Intern', status: 'Applied', mode: 'Remote',
  appliedDate: '2026-12-01', followUpDate: '2026-12-05', url: 'https://example.com/job'
};

test('valid input is trimmed and optional values default to empty strings', () => {
  const result = validateApplication(valid);
  assert.equal(result.company, 'Example Labs');
  assert.equal(result.location, '');
  assert.equal(result.notes, '');
});

test('company and role cannot be blank', () => {
  assert.throws(() => validateApplication({ ...valid, company: ' ', role: '' }),
    error => Boolean(error instanceof ValidationError && error.errors.company && error.errors.role));
});

test('invalid status and work mode are rejected', () => {
  assert.throws(() => validateApplication({ ...valid, status: 'Pending', mode: 'Anywhere' }),
    error => Boolean(error.errors.status && error.errors.mode));
});

test('invalid dates including impossible calendar dates are rejected', () => {
  assert.equal(isDate('2026-02-30'), false);
  assert.equal(isDate('2024-02-29'), true);
  assert.throws(() => validateApplication({ ...valid, appliedDate: '2026-13-01' }),
    error => Boolean(error.errors.appliedDate));
});

test('follow-up date may be empty but cannot precede application date', () => {
  assert.equal(validateApplication({ ...valid, followUpDate: '' }).followUpDate, '');
  assert.throws(() => validateApplication({ ...valid, followUpDate: '2026-11-30' }),
    error => Boolean(error.errors.followUpDate));
});

test('non-HTTP links and oversize values are rejected', () => {
  assert.throws(() => validateApplication({ ...valid, url: 'javascript:alert(1)', notes: 'x'.repeat(1001) }),
    error => Boolean(error.errors.url && error.errors.notes));
});

test('unknown fields and non-string text values are rejected', () => {
  assert.throws(() => validateApplication({ ...valid, company: { $ne: null }, _id: 'injected' }),
    error => Boolean(error.errors.company && error.errors.fields));
});

test('malformed input is rejected', () => {
  assert.throws(() => validateApplication(null), ValidationError);
  assert.throws(() => validateApplication([]), ValidationError);
});
