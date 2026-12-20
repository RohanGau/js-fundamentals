# Signup form validation

This note maps to [`formValidation.ts`](./formValidation.ts). Tests: [`formValidation.test.ts`](./formValidation.test.ts). Runnable cases: [`formValidation.demo.ts`](./formValidation.demo.ts).

## 1. What it is

The logic half of a machine-coding signup form, separated from the DOM so it can be tested and reused.

## 2. 30-second interview pitch

> Pure, framework-free validators: each takes a string (and the whole form for cross-field rules) and returns an error message, or an empty string when valid. `validateForm` returns only the failing fields. The same functions run on blur, on submit, in tests and on the server.

## 3. Runtime mechanics

- `asText` turns any non-string into an empty string, so a validator never throws on `undefined`, numbers or objects.
- Whitespace-only values count as empty (`trim`) for username and email; passwords are not trimmed because spaces can be real characters.
- `password_confirm` reads the form to compare with `password`: the cross-field rule.
- A validator returns one message per field, the first failing rule, so users see one fix at a time.

## 4. TypeScript choices

- `FieldName = keyof SignupForm` and `Record<FieldName, Validator>` force a validator for every field; adding a field without one is a compile error.
- `FormErrors = Partial<Record<FieldName, string>>` means only failing fields appear.
- `validateField(field, value: unknown, form)` takes `unknown` because DOM and network values are not trustworthy.
- `Object.keys(...) as FieldName[]` is a deliberate cast: `Object.keys` returns `string[]`.

## 5. Complexity

- Time: O(total length of the values) per form. Space: O(f) for f fields.

## 6. Pitfalls

- The email regex is a sanity check, not RFC validation; the real check is a confirmation email.
- Client validation is a convenience; the server must validate again.
- Showing errors on every keystroke annoys users; validate on blur, then on input after the first error.
- Error messages need an accessible link to the field (`aria-describedby`, `aria-invalid`).

## 7. Follow-up questions

- How would you add async checks such as username availability? (Debounce and race handling.)
- How would you share the rules with the server? (A schema library or shared module.)
- How do you make errors accessible?
