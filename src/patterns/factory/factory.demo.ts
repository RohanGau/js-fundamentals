import { defineDemo } from '@pg/demo';
import { ButtonFactory, createComponent, getThemeFactory } from './factory.js';

export default defineDemo({
  title: 'Simple factory, factory method, abstract factory',
  cases: [
    {
      label: 'simple factory',
      run: () => createComponent('dropdown', { options: ['a', 'b'] }).render(),
    },
    { label: 'factory method', run: () => new ButtonFactory().renderOne() },
    {
      label: 'abstract factory (theme family)',
      run: () => getThemeFactory('dark').createButton('Go').render(),
    },
    {
      label: 'unknown type throws',
      throws: true,
      run: () => createComponent('slider' as never, {} as never),
    },
  ],
});
