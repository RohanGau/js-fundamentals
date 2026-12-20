/**
 * FORM VALIDATION (signup)
 *
 * Problem: pure, framework-free validation for a signup form: per-field validators that return
 * an error string (or '' when valid), `validateForm` returning only the failing fields, and
 * `isFormValid`. Cross-field rule: confirmation must equal the password.
 *
 * Why pure: the same functions run in the UI on blur/submit and in unit tests/server code.
 *
 * Invariant: validators never throw, whatever the input type; empty string means valid.
 *
 * Ported from machine-coding-question/02-signup-form-vanilla/validation.js and hardened:
 * non-string values no longer crash on `.length`/`.test`, whitespace-only values count as empty,
 * and the field set is typed.
 */

export interface SignupForm {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
}
export type FieldName = keyof SignupForm;
export type FormErrors = Partial<Record<FieldName, string>>;

type Validator = (value: string, form: Partial<SignupForm>) => string;

const asText = (v: unknown) => (typeof v === 'string' ? v : '');

const validators: Record<FieldName, Validator> = {
  username(value) {
    const v = value.trim();
    if (!v) return 'Username is required';
    if (v.length < 4) return 'Username must be at least 4 characters';
    if (!/^[a-zA-Z0-9]+$/.test(v)) return 'Username must be alphanumeric only';
    return '';
  },
  email(value) {
    const v = value.trim();
    if (!v) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address';
    return '';
  },
  password(value) {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return '';
  },
  password_confirm(value, form) {
    if (!value) return 'Please confirm your password';
    if (value !== asText(form.password)) return 'Passwords do not match';
    return '';
  },
};

export const FIELDS = Object.keys(validators) as FieldName[];

export function validateField(
  field: FieldName,
  value: unknown,
  form: Partial<SignupForm> = {}
): string {
  const validator = validators[field];
  return validator ? validator(asText(value), form) : '';
}

export function validateForm(form: Partial<SignupForm>): FormErrors {
  const errors: FormErrors = {};
  for (const field of FIELDS) {
    const error = validateField(field, form[field], form);
    if (error) errors[field] = error;
  }
  return errors;
}

export function isFormValid(form: Partial<SignupForm>): boolean {
  return Object.keys(validateForm(form)).length === 0;
}

export default validateForm;
