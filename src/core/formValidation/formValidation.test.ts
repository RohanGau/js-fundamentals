import { describe, expect, it } from 'vitest';
import { isFormValid, validateField, validateForm, type SignupForm } from './formValidation.js';

const good: SignupForm = {
  username: 'rohan1',
  email: 'rohan@example.com',
  password: 'secret1',
  password_confirm: 'secret1',
};

describe('validateField', () => {
  it('username rules', () => {
    expect(validateField('username', '')).toMatch(/required/);
    expect(validateField('username', 'abc')).toMatch(/at least 4/);
    expect(validateField('username', 'ab_cd')).toMatch(/alphanumeric/);
    expect(validateField('username', 'abcd')).toBe('');
  });

  it('whitespace-only counts as empty', () => {
    expect(validateField('username', '    ')).toMatch(/required/);
    expect(validateField('email', '  ')).toMatch(/required/);
  });

  it('email rules', () => {
    expect(validateField('email', 'a@b')).toMatch(/valid/);
    expect(validateField('email', 'a b@c.com')).toMatch(/valid/);
    expect(validateField('email', 'a@b.co')).toBe('');
  });

  it('password length', () => {
    expect(validateField('password', '12345')).toMatch(/at least 6/);
    expect(validateField('password', '123456')).toBe('');
  });

  it('confirmation compares against the form password', () => {
    expect(validateField('password_confirm', '', good)).toMatch(/confirm/);
    expect(validateField('password_confirm', 'nope', good)).toMatch(/do not match/);
    expect(validateField('password_confirm', 'secret1', good)).toBe('');
    expect(validateField('password_confirm', 'x')).toMatch(/do not match/);
  });

  it('never throws on non-string input', () => {
    for (const bad of [undefined, null, 42, {}, []]) {
      expect(() => validateField('username', bad)).not.toThrow();
      expect(validateField('email', bad)).toMatch(/required/);
    }
  });
});

describe('validateForm / isFormValid', () => {
  it('returns {} for a valid form', () => {
    expect(validateForm(good)).toEqual({});
    expect(isFormValid(good)).toBe(true);
  });

  it('reports only failing fields', () => {
    const errors = validateForm({ ...good, email: 'x', password_confirm: 'y' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'password_confirm']);
    expect(isFormValid({ ...good, email: 'x' })).toBe(false);
  });

  it('an empty form fails every field', () => {
    expect(Object.keys(validateForm({}))).toHaveLength(4);
  });
});
