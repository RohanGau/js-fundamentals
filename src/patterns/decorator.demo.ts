import { defineDemo } from '@pg/demo';
import { decorateMethod, withLogging } from './decorator.js';

class Button {
  constructor(readonly label: string) {}
  click() {
    return `${this.label} clicked`;
  }
}

export default defineDemo({
  title: 'Decorator: wrap behaviour without touching the original',
  cases: [
    {
      label: 'decorateMethod leaves the original object alone',
      run: ({ log }) => {
        const plain = new Button('Submit');
        const tracked = decorateMethod(plain, 'click', (orig) => () => {
          log('analytics: click tracked');
          return orig();
        });
        return { decorated: tracked.click(), original: plain.click() };
      },
    },
    {
      label: 'withLogging on a plain function',
      run: ({ log }) => withLogging((a: number, b: number) => a + b, log, 'add')(2, 3),
    },
  ],
});
