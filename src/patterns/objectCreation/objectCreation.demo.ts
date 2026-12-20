import { defineDemo } from '@pg/demo';
import {
  ClassPerson,
  ConstructorPerson,
  createFromProto,
  factoryPerson,
  type PersonLike,
} from './objectCreation.js';

export default defineDemo({
  title: 'Object creation: literal, constructor, Object.create, factory, class',
  cases: [
    {
      label: 'which methods are shared on the prototype?',
      run: () => {
        const C = ConstructorPerson as unknown as new (a: string, b: string) => PersonLike;
        const share = (a: PersonLike, b: PersonLike) => a.getInfo === b.getInfo;
        return {
          constructorFn: share(new C('a', 'b'), new C('c', 'd')),
          objectCreate: share(createFromProto('a', 'b'), createFromProto('c', 'd')),
          factory: share(factoryPerson('a', 'b'), factoryPerson('c', 'd')),
          class: share(new ClassPerson('a', 'b'), new ClassPerson('c', 'd')),
        };
      },
    },
  ],
});
