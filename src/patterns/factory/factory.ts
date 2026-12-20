/**
 * FACTORY PATTERNS
 *
 * Problem: create objects without the caller naming the concrete class.
 *  1. Simple factory: one function switches on a type tag.
 *  2. Factory method: subclasses decide which class to build.
 *  3. Abstract factory: one factory builds a whole FAMILY of related products (e.g. a theme).
 *
 * Invariant: callers depend on the `Component` interface only; an unknown tag throws, never
 * returns undefined.
 *
 * Improvement over the original: a typed registry map replaces the `switch`, so adding a type is
 * one entry and the tag union is checked by the compiler.
 */

export interface Component {
  render(): string;
}

export class Button implements Component {
  constructor(readonly label = 'Button') {}
  render() {
    return `<button>${this.label}</button>`;
  }
}

export class Dropdown implements Component {
  constructor(readonly options: string[] = []) {}
  render() {
    return `<select>${this.options.map((o) => `<option>${o}</option>`).join('')}</select>`;
  }
}

// 1. Simple factory ---------------------------------------------------------
export interface ComponentConfig {
  button: { label: string };
  dropdown: { options: string[] };
}

const registry: { [K in keyof ComponentConfig]: (c: ComponentConfig[K]) => Component } = {
  button: (c) => new Button(c.label),
  dropdown: (c) => new Dropdown(c.options),
};

export function createComponent<K extends keyof ComponentConfig>(
  type: K,
  config: ComponentConfig[K]
): Component {
  // hasOwn guards against inherited keys like 'constructor' or '__proto__'.
  if (!Object.hasOwn(registry, type)) throw new Error(`Unknown component type: ${String(type)}`);
  return registry[type](config);
}

// 2. Factory method ---------------------------------------------------------
export abstract class ComponentFactory {
  abstract createComponent(): Component;
  /** Template method that uses the product without knowing its class. */
  renderOne(): string {
    return this.createComponent().render();
  }
}
export class ButtonFactory extends ComponentFactory {
  createComponent() {
    return new Button();
  }
}
export class DropdownFactory extends ComponentFactory {
  createComponent() {
    return new Dropdown();
  }
}

// 3. Abstract factory -------------------------------------------------------
export type Theme = 'dark' | 'light';

export interface ThemeFactory {
  createButton(label: string): Component;
}

class ThemedButton implements Component {
  constructor(
    private readonly theme: Theme,
    private readonly label: string
  ) {}
  render() {
    return `<button class="${this.theme}">${this.label}</button>`;
  }
}

const themes: Record<Theme, ThemeFactory> = {
  dark: { createButton: (label) => new ThemedButton('dark', label) },
  light: { createButton: (label) => new ThemedButton('light', label) },
};

export function getThemeFactory(theme: Theme): ThemeFactory {
  if (!Object.hasOwn(themes, theme)) throw new Error(`Unknown theme: ${String(theme)}`);
  return themes[theme];
}

export default createComponent;
