# Five Ways to Create Objects

Code: [`objectCreation.ts`](./objectCreation.ts), tests: [`objectCreation.test.ts`](./objectCreation.test.ts).

## 1. What it is

The same `Person` with `getInfo()` built five ways, so the trade-offs are comparable:

1. Object literal (`literalPerson`): one-off.
2. Constructor function + `new` (`ConstructorPerson`), methods on `prototype`.
3. `Object.create(proto)` (`createFromProto`): explicit prototype link, no constructor call.
4. Factory function (`factoryPerson`): closures, no `new`, no `this`.
5. `class` (`ClassPerson`): sugar over (2) with methods on the shared prototype.

## 2. 30-second interview pitch

> "The real question is where the methods live. On the prototype they are shared once, which is memory-cheap and what classes and constructor functions do. Inside a constructor, a factory or a class-field arrow function, every instance gets its own copy, which costs memory but gives closure privacy or a bound `this`. `Object.create` is the primitive underneath: it only sets the prototype link."

## 3. Runtime mechanics

- `new F(...)`: creates an object whose `[[Prototype]]` is `F.prototype`, runs `F` with `this` bound to it, returns it unless `F` returns another object.
- Method lookup walks the prototype chain: own properties first, then `proto`, then `Object.prototype`.
- `class` methods are non-enumerable properties on `Class.prototype`; the constructor must be called with `new`.
- Factory-created `getInfo` closes over the parameters, so changing `person.firstName` later does not change the output: the closure holds the original value.
- Class-field arrow functions are re-created per instance, like methods assigned in a constructor.

## 4. TypeScript typing choices

- A shared `PersonLike` interface lets all five satisfy one contract in tests.
- `this: PersonLike` parameters type the prototype methods and the constructor function (otherwise `this` is implicit `any`).
- `Object.assign(Object.create(proto), {...})` returns `any` from `Object.create`; the return annotation re-types it.
- `readonly` parameter properties in the class shorten the constructor and prevent reassignment.

## 5. Complexity

Creation O(1) per object. Memory: prototype methods O(1) shared; per-instance methods O(n) for n instances. Lookup cost grows with chain depth (negligible in practice).

## 6. Pitfalls

- Forgetting `new` on a constructor function: `this` is `undefined` (strict) or global (sloppy).
- Detaching a prototype method (`const f = p.getInfo`) loses `this`; closure and arrow versions survive.
- Arrow functions as prototype methods: no own `this`.
- Methods only `console.log`ging instead of returning (untestable).
- `instanceof` fails for factory and literal objects; use duck typing.

## 7. Follow-up questions

- Explain `__proto__`, `prototype` and `[[Prototype]]`.
- Where does a class method live and how does `extends` link prototypes?
- When pick factory over class (privacy, composition, no `this`)?
- `Object.create(null)` dictionaries and why they are safe from prototype keys.
- What does `new` do step by step; implement your own `new`.
