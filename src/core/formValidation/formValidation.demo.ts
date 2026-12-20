import { defineDemo } from '@pg/demo';
import { validateForm } from './formValidation.js';

export default defineDemo({
  title: 'validateForm(form)',
  cases: [
    {
      label: 'valid form',
      run: () =>
        validateForm({
          username: 'rohan1',
          email: 'rohan@example.com',
          password: 'secret1',
          password_confirm: 'secret1',
        }),
    },
    {
      label: 'bad email and mismatched confirmation',
      run: () =>
        validateForm({
          username: 'rohan1',
          email: 'nope',
          password: 'secret1',
          password_confirm: 'secret2',
        }),
    },
  ],
});
