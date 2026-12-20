/**
 * FIVE WAYS TO CREATE OBJECTS (and what each costs)
 *
 *  1. Object literal: one-off object.
 *  2. Constructor function + `new`: methods assigned in the constructor are copied PER instance;
 *     methods on `prototype` are shared.
 *  3. `Object.create(proto)`: explicit prototype link, no constructor call.
 *  4. Factory function: returns a fresh object; closures give true privacy, no `new`/`this` pitfalls.
 *  5. `class`: sugar over 2 with shared prototype methods; a class FIELD arrow function
 *     (`x = () => {}`) is per-instance again, like (2) with in-constructor methods.
 *
 * Original issues fixed: methods only `console.log`ged (untestable); a class field `getInfo =
 * function(){}` was used where a prototype method is the right choice.
 */

export interface PersonLike {
  firstName: string;
  lastName: string;
  getInfo(): string;
}

// 1
export const literalPerson: PersonLike = {
  firstName: 'Rohan',
  lastName: 'Kumar',
  getInfo() {
    return `${this.firstName} ${this.lastName}`;
  },
};

// 2
export function ConstructorPerson(this: PersonLike, firstName: string, lastName: string) {
  this.firstName = firstName;
  this.lastName = lastName;
}
ConstructorPerson.prototype.getInfo = function (this: PersonLike) {
  return `${this.firstName} ${this.lastName}`; // shared by all instances
};

// 3
export const personProto = {
  getInfo(this: PersonLike) {
    return `${this.firstName} ${this.lastName}`;
  },
};
export function createFromProto(firstName: string, lastName: string): PersonLike {
  return Object.assign(Object.create(personProto), { firstName, lastName });
}

// 4
export function factoryPerson(firstName: string, lastName: string): PersonLike {
  return { firstName, lastName, getInfo: () => `${firstName} ${lastName}` };
}

// 5
export class ClassPerson implements PersonLike {
  constructor(
    readonly firstName: string,
    readonly lastName: string
  ) {}
  getInfo() {
    return `${this.firstName} ${this.lastName}`;
  }
}

export default factoryPerson;
