import { translate } from './translate';

type AnyFunction = (...args: never[]) => unknown;

const proxies = new WeakMap<object, unknown>();
const wrappedFunctions = new WeakMap<AnyFunction, AnyFunction>();

function localizedValue(value: unknown): unknown {
  if (typeof value === 'string') return translate(value);
  if (typeof value === 'function') {
    return localizedFunction(value as AnyFunction);
  }
  if (typeof value === 'object' && value !== null) return localized(value);
  return value;
}

/** A text function whose string result is put in the active language. */
export function localizedFunction<T extends AnyFunction>(fn: T): T {
  const known = wrappedFunctions.get(fn);
  if (known) return known as T;
  const wrapped = ((...args: never[]) => {
    const result = fn(...args);
    return typeof result === 'string' ? translate(result) : result;
  }) as T;
  wrappedFunctions.set(fn, wrapped);
  return wrapped;
}

/**
 * A text constant (object, record or list) read in the active language
 * (23.11). Persian stays the source; the English comes from the
 * translation files in `locales/`.
 */
export function localized<T extends object>(value: T): T {
  const known = proxies.get(value);
  if (known) return known as T;
  const proxy = new Proxy(value, {
    get(target, key, receiver) {
      const item: unknown = Reflect.get(target, key, receiver);
      if (typeof key === 'symbol' || key === 'length') return item;
      if (Array.isArray(target) && typeof item === 'function') return item;
      return localizedValue(item);
    },
  });
  proxies.set(value, proxy);
  return proxy;
}
