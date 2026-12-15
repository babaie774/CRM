/**
 * Lets `node --test` run the panel's TypeScript helpers without a bundler:
 * maps `@/` to src/ and adds the `.ts` or `/index.ts` that imports leave out.
 * Node 24 strips the types itself.
 */
import { statSync } from 'node:fs';
import { register } from 'node:module';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = resolvePath(dirname(fileURLToPath(import.meta.url)), '../src');

const isFile = path => statSync(path, { throwIfNoEntry: false })?.isFile();

const findFile = path => [path, `${path}.ts`, `${path}/index.ts`].find(isFile);

export async function resolve(specifier, context, next) {
  let target = null;
  if (specifier.startsWith('@/')) {
    target = resolvePath(SRC, specifier.slice(2));
  } else if (
    specifier.startsWith('.') &&
    context.parentURL?.startsWith('file:')
  ) {
    target = resolvePath(dirname(fileURLToPath(context.parentURL)), specifier);
  }
  const file = target ? findFile(target) : undefined;
  return file
    ? next(pathToFileURL(file).href, context)
    : next(specifier, context);
}

// The hooks thread loads this file too; register only once.
if (!process.env.ALIAS_HOOKS) {
  process.env.ALIAS_HOOKS = '1';
  register(import.meta.url);
}
