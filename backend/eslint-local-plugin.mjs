/**
 * Project rules from .cursorrules and .cursor/rules/*.mdc that ESLint has no
 * built-in rule for. Each rule maps to one rule section; see `meta.docs`.
 */

const PERSIAN_PATTERN = new RegExp(
  `[${String.fromCharCode(0x0600)}-${String.fromCharCode(0x06ff)}]`
);

const HTTP_METHOD_DECORATORS = new Set([
  'Get',
  'Post',
  'Put',
  'Patch',
  'Delete',
  'All',
]);

const MAX_PAGE_LIMIT = 50;
const PAGE_LIMIT_FIELDS = new Set(['limit', 'pageSize', 'perPage', 'take']);

const ADVANCED_WORDS = new Set([
  'commence',
  'terminate',
  'ascertain',
  'ameliorate',
  'expunge',
  'enumerate',
]);

/** Package -> reason. A package listed in `allowedIn` is allowed there only. */
const FORBIDDEN_PACKAGES = [
  {
    pattern: /^pino(-|$)/,
    reason: 'Use Nest Logger / LoggerUtil (.cursorrules 8).',
  },
  { pattern: /^bullmq$/, reason: 'Use Bull (.cursorrules 8).' },
  {
    pattern:
      /^(got|node-fetch|superagent|ky|undici|cross-fetch|isomorphic-fetch)$/,
    reason: 'Use the centralized resilient HTTP client (.cursorrules 5, 8).',
  },
  {
    pattern: /^(axios|@nestjs\/axios)$/,
    reason:
      'Call external HTTP only through the centralized resilient client (.cursorrules 5).',
  },
  {
    pattern: /^(node-cache|lru-cache|memory-cache)$/,
    reason: 'Local caches belong only in CacheService (.cursorrules 7).',
  },
];

function getDecoratorName(decorator) {
  const expression = decorator.expression;
  if (expression.type === 'CallExpression') {
    return expression.callee.type === 'Identifier'
      ? expression.callee.name
      : undefined;
  }
  return expression.type === 'Identifier' ? expression.name : undefined;
}

function getDecoratorArguments(decorator) {
  return decorator.expression.type === 'CallExpression'
    ? decorator.expression.arguments
    : [];
}

function getStringValue(node) {
  if (!node) return '';
  if (node.type === 'Literal' && typeof node.value === 'string')
    return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0].value.cooked ?? '';
  }
  return undefined;
}

function findDecorator(decorators, name) {
  return (decorators ?? []).find(
    decorator => getDecoratorName(decorator) === name
  );
}

function splitWords(identifier) {
  return identifier
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map(word => word.toLowerCase());
}

const noPersianText = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 3.3: Persian text only in message, i18n and data files.',
    },
    messages: {
      found:
        'Persian text is allowed only in message, i18n and data files. Move it to a *_MESSAGES constant.',
    },
    schema: [],
  },
  create(context) {
    const report = node => context.report({ node, messageId: 'found' });
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (PERSIAN_PATTERN.test(comment.value)) {
            context.report({ loc: comment.loc, messageId: 'found' });
          }
        }
      },
      Literal(node) {
        // Raw source text: escapes such as '\\u06CC' are not Persian text.
        if (typeof node.value === 'string' && PERSIAN_PATTERN.test(node.raw)) {
          report(node);
        }
      },
      TemplateElement(node) {
        if (PERSIAN_PATTERN.test(node.value.raw)) report(node);
      },
      Identifier(node) {
        if (PERSIAN_PATTERN.test(node.name)) report(node);
      },
    };
  },
};

function isConstantKey(property) {
  if (property.type !== 'Property' || property.computed) return false;
  const name = property.key.name ?? property.key.value;
  return typeof name === 'string' && /^[A-Z][A-Z0-9_]*$/.test(name);
}

const flatConstants = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'project-roles 6.1 and .cursorrules 12: constants are not grouped in nested UPPER_CASE objects.',
    },
    messages: {
      nested:
        'Constant "{{name}}" nests an object under "{{key}}". Use flat prefixed keys (for example {{key}}_NAME).',
    },
    schema: [],
  },
  create(context) {
    const unwrap = node =>
      node && ['TSAsExpression', 'TSSatisfiesExpression'].includes(node.type)
        ? unwrap(node.expression)
        : node;
    return {
      'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator'(
        node
      ) {
        const name = node.id.type === 'Identifier' ? node.id.name : '';
        const init = unwrap(node.init);
        if (
          !/^[A-Z][A-Z0-9_]*$/.test(name) ||
          init?.type !== 'ObjectExpression'
        )
          return;
        for (const property of init.properties) {
          if (property.type !== 'Property') continue;
          const inner = unwrap(property.value);
          if (inner?.type !== 'ObjectExpression') continue;
          // A group of constants has UPPER_CASE keys (QUEUE: { NAME: ... }).
          // Value objects such as Bull options ({ age, count }) are allowed.
          if (!inner.properties.some(isConstantKey)) continue;
          const key = property.key.name ?? property.key.value;
          context.report({
            node: property,
            messageId: 'nested',
            data: { name, key },
          });
        }
      },
    };
  },
};

const noSyncBcrypt = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 18.9: use async bcrypt.hash / bcrypt.compare only.',
    },
    messages: {
      sync: 'bcrypt.{{name}} blocks the event loop. Use the async bcrypt.hash / bcrypt.compare.',
    },
    schema: [],
  },
  create(context) {
    const syncNames = new Set(['hashSync', 'compareSync', 'genSaltSync']);
    return {
      CallExpression(node) {
        const callee = node.callee;
        const name =
          callee.type === 'MemberExpression' &&
          callee.property.type === 'Identifier'
            ? callee.property.name
            : callee.type === 'Identifier'
              ? callee.name
              : undefined;
        if (name && syncNames.has(name)) {
          context.report({ node, messageId: 'sync', data: { name } });
        }
      },
    };
  },
};

const noDirectCacheDelete = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 7: feature modules invalidate cache through the cache.invalidate event.',
    },
    messages: {
      direct:
        'Do not call cacheService.{{name}}() in a feature module. Emit EventType cache.invalidate instead.',
    },
    schema: [],
  },
  create(context) {
    const deleteNames = new Set([
      'delete',
      'del',
      'deletePattern',
      'invalidateByPattern',
    ]);
    const isCacheService = node =>
      (node.type === 'Identifier' && /cacheService$/i.test(node.name)) ||
      (node.type === 'MemberExpression' &&
        node.property.type === 'Identifier' &&
        /cacheService$/i.test(node.property.name));
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type !== 'MemberExpression' ||
          callee.property.type !== 'Identifier'
        )
          return;
        if (
          !deleteNames.has(callee.property.name) ||
          !isCacheService(callee.object)
        )
          return;
        context.report({
          node,
          messageId: 'direct',
          data: { name: callee.property.name },
        });
      },
    };
  },
};

const noForbiddenPackages = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 5, 7, 8: keep the approved runtime stack and central clients.',
    },
    messages: { forbidden: 'Do not import "{{source}}". {{reason}}' },
    schema: [
      {
        type: 'object',
        properties: { allow: { type: 'array', items: { type: 'string' } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const allowed = new Set(context.options[0]?.allow ?? []);
    const check = (node, source) => {
      if (typeof source !== 'string' || allowed.has(source)) return;
      const match = FORBIDDEN_PACKAGES.find(entry =>
        entry.pattern.test(source)
      );
      if (match)
        context.report({
          node,
          messageId: 'forbidden',
          data: { source, reason: match.reason },
        });
    };
    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        check(node, node.source.value);
      },
      'CallExpression[callee.name="require"]'(node) {
        check(node, node.arguments[0]?.value);
      },
    };
  },
};

const routePolicy = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 6.1: admin/support route placement and @Roles access lists.',
    },
    messages: {
      notLast: 'Route "{{path}}": "{{segment}}" must be the final URL segment.',
      adminOnlyScope:
        'Route "{{path}}": /admin is allowed only for wallet, transaction and the staff audit log. Use /support.',
      supportRoles:
        'Route "{{path}}" ends with /support and needs @Roles(RoleType.ADMIN, RoleType.SUPPORT).',
      adminRoles:
        'Route "{{path}}" ends with /admin and needs @Roles(RoleType.ADMIN) only.',
    },
    schema: [],
  },
  create(context) {
    const rolesOf = decorator =>
      new Set(
        getDecoratorArguments(decorator)
          .map(argument =>
            argument.type === 'MemberExpression'
              ? argument.property.name
              : undefined
          )
          .filter(Boolean)
      );
    const isAdminScopeAllowed = segments =>
      segments.some(segment => /^(wallet|transaction)s?$/.test(segment)) ||
      /(^|\/)system\/log(\/:id)?\/admin$/.test(segments.join('/'));

    const checkRoute = (node, segments, roles) => {
      const path = `/${segments.join('/')}`;
      const last = segments.at(-1);
      segments.slice(0, -1).forEach(segment => {
        if (segment === 'admin' || segment === 'support') {
          context.report({
            node,
            messageId: 'notLast',
            data: { path, segment },
          });
        }
      });
      if (
        last === 'support' &&
        !(roles?.has('ADMIN') && roles.has('SUPPORT') && roles.size === 2)
      ) {
        context.report({ node, messageId: 'supportRoles', data: { path } });
      }
      if (last === 'admin') {
        if (!isAdminScopeAllowed(segments)) {
          context.report({ node, messageId: 'adminOnlyScope', data: { path } });
        }
        if (!(roles?.has('ADMIN') && roles.size === 1)) {
          context.report({ node, messageId: 'adminRoles', data: { path } });
        }
      }
    };

    return {
      ClassDeclaration(classNode) {
        const controller = findDecorator(classNode.decorators, 'Controller');
        if (!controller) return;
        const prefix = getStringValue(getDecoratorArguments(controller)[0]);
        if (prefix === undefined) return;
        const classRoles = findDecorator(classNode.decorators, 'Roles');
        for (const member of classNode.body.body) {
          const routeDecorator = (member.decorators ?? []).find(decorator =>
            HTTP_METHOD_DECORATORS.has(getDecoratorName(decorator))
          );
          if (!routeDecorator) continue;
          const routePath = getStringValue(
            getDecoratorArguments(routeDecorator)[0]
          );
          if (routePath === undefined) continue;
          const segments = `${prefix}/${routePath}`.split('/').filter(Boolean);
          const rolesDecorator =
            findDecorator(member.decorators, 'Roles') ?? classRoles;
          checkRoute(
            routeDecorator,
            segments,
            rolesDecorator ? rolesOf(rolesDecorator) : undefined
          );
        }
      },
    };
  },
};

const maxPaginationLimit = {
  meta: {
    type: 'problem',
    docs: {
      description: '.cursorrules 17.10 and 18.2: page limit must be <= 50.',
    },
    messages: {
      tooHigh:
        'Page size "{{name}}" allows {{max}}. The maximum is ' +
        MAX_PAGE_LIMIT +
        '.',
    },
    schema: [],
  },
  create(context) {
    return {
      PropertyDefinition(node) {
        const name = node.key.type === 'Identifier' ? node.key.name : undefined;
        if (!name || !PAGE_LIMIT_FIELDS.has(name)) return;
        const maxDecorator = findDecorator(node.decorators, 'Max');
        const max = maxDecorator
          ? getDecoratorArguments(maxDecorator)[0]?.value
          : undefined;
        if (typeof max === 'number' && max > MAX_PAGE_LIMIT) {
          context.report({
            node: maxDecorator,
            messageId: 'tooHigh',
            data: { name, max },
          });
        }
      },
    };
  },
};

const simpleWords = {
  meta: {
    type: 'suggestion',
    docs: {
      description: '.cursorrules 17.2: plain A1-B1 English in identifiers.',
    },
    messages: {
      advanced:
        'Name "{{name}}" uses "{{word}}". Use a simpler word (start, end, check, update, remove, list).',
    },
    schema: [],
  },
  create(context) {
    const check = node => {
      if (node?.type !== 'Identifier') return;
      const word = splitWords(node.name).find(part => ADVANCED_WORDS.has(part));
      if (word)
        context.report({
          node,
          messageId: 'advanced',
          data: { name: node.name, word },
        });
    };
    return {
      VariableDeclarator: node => check(node.id),
      FunctionDeclaration: node => check(node.id),
      ClassDeclaration: node => check(node.id),
      MethodDefinition: node => check(node.key),
      PropertyDefinition: node => check(node.key),
      TSInterfaceDeclaration: node => check(node.id),
      TSTypeAliasDeclaration: node => check(node.id),
    };
  },
};

/** A module's public API: what other business modules may import. */
const MODULE_PUBLIC_FOLDERS = [
  /^(index)?$/,
  /^domain(\/|$)/,
  /^use-case\/(dto|port)(\/|$)/,
  /^presentation\/(decorator|guard)(\/|$)/,
  /^[a-z-]+\.module$/,
];

/** Framework and IO packages the domain layer must not import. */
const DOMAIN_FORBIDDEN_PACKAGES =
  /^(@nestjs\/.+|bull|ioredis|redis|axios|fastify|express|@aws-sdk\/.+)(\/.*)?$/;
/** TypeORM in the domain: entity mapping, value transformers, and the one
 * repository bridge that gives ports ORM-neutral type names. */
const DOMAIN_TYPEORM_FILES =
  /\/domain\/(entity|transformer)\/|\/base\/repository\/domain\/type\/repository-orm-bridge\.types\.ts$/;
const TYPEORM_QUERY_NAMES = new Set([
  'Repository',
  'DataSource',
  'EntityManager',
  'getRepository',
  'QueryRunner',
  'SelectQueryBuilder',
]);

function toPosix(filename) {
  return filename.split('\\').join('/');
}

function getBusinessModule(filename) {
  return toPosix(filename).match(/\/src\/modules\/([^/]+)\//)?.[1];
}

/** Returns { module, rest } for an import that points into src/modules. */
function resolveModuleImport(filename, source) {
  const alias = source.match(/^@modules\/([^/]+)\/?(.*)$/);
  if (alias)
    return alias[1] === 'base'
      ? undefined
      : { module: alias[1], rest: alias[2] };
  if (!source.startsWith('.')) return undefined;
  const parts = toPosix(filename).split('/').slice(0, -1);
  for (const part of source.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  }
  const match = parts.join('/').match(/\/src\/modules\/([^/]+)\/?(.*)$/);
  return match ? { module: match[1], rest: match[2] } : undefined;
}

const moduleBoundaries = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'project-roles "Module independence": import other modules only through their public API.',
    },
    messages: {
      internal:
        'Module "{{from}}" imports "{{source}}", an internal file of module "{{to}}". Use its public API: domain/*, use-case/dto, use-case/port, presentation/decorator|guard, or its *.module.',
    },
    schema: [],
  },
  create(context) {
    const from = getBusinessModule(context.filename);
    if (!from) return {};
    const check = (node, source) => {
      if (typeof source !== 'string') return;
      const target = resolveModuleImport(context.filename, source);
      if (
        !target ||
        target.module === from ||
        target.module.endsWith('.module')
      )
        return;
      if (MODULE_PUBLIC_FOLDERS.some(pattern => pattern.test(target.rest)))
        return;
      context.report({
        node,
        messageId: 'internal',
        data: { from, to: target.module, source },
      });
    };
    return {
      ImportDeclaration: node => check(node, node.source.value),
      ExportNamedDeclaration: node => check(node, node.source?.value),
      ExportAllDeclaration: node => check(node, node.source.value),
    };
  },
};

const domainPurity = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 16.1 / 16.4: the domain layer has no framework or IO dependencies.',
    },
    messages: {
      framework:
        'The domain layer must not import "{{source}}". Keep framework and IO code in use-case or infra.',
      typeormPlace:
        'TypeORM is allowed in the domain only in domain/entity, domain/transformer and the repository ORM bridge types.',
      typeormQuery:
        'The domain must not use TypeORM "{{name}}". Queries belong in infra/repository.',
    },
    schema: [],
  },
  create(context) {
    const filename = toPosix(context.filename);
    if (!filename.includes('/domain/')) return {};
    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        if (DOMAIN_FORBIDDEN_PACKAGES.test(source)) {
          context.report({ node, messageId: 'framework', data: { source } });
          return;
        }
        if (source !== 'typeorm') return;
        if (!DOMAIN_TYPEORM_FILES.test(filename)) {
          context.report({ node, messageId: 'typeormPlace' });
        }
        for (const specifier of node.specifiers) {
          const name = specifier.imported?.name;
          if (name && TYPEORM_QUERY_NAMES.has(name)) {
            context.report({
              node: specifier,
              messageId: 'typeormQuery',
              data: { name },
            });
          }
        }
      },
    };
  },
};

const noHttpExceptionOutsidePresentation = {
  meta: {
    type: 'problem',
    docs: {
      description:
        '.cursorrules 17.6: domain, use-case and infra throw AppException; presentation maps to HTTP.',
    },
    messages: {
      http: 'Do not create Nest "{{name}}" outside presentation. Throw AppException with an ErrorCode and a message constant.',
    },
    schema: [],
  },
  create(context) {
    const filename = toPosix(context.filename);
    if (!/\/(domain|use-case|infra)\//.test(filename)) return {};
    const nestExceptions = new Set();
    return {
      ImportDeclaration(node) {
        if (node.source.value !== '@nestjs/common') return;
        for (const specifier of node.specifiers) {
          const name = specifier.imported?.name;
          if (name && /Exception$/.test(name))
            nestExceptions.add(specifier.local.name);
        }
      },
      // Creating the exception is the problem; instanceof checks that
      // recognize errors from Nest or lower layers are fine.
      NewExpression(node) {
        if (
          node.callee.type === 'Identifier' &&
          nestExceptions.has(node.callee.name)
        ) {
          context.report({
            node,
            messageId: 'http',
            data: { name: node.callee.name },
          });
        }
      },
    };
  },
};

/** Decorators that make Nest build the class and inject its constructor. */
const DI_CLASS_DECORATORS = new Set([
  'Injectable',
  'Controller',
  'WebSocketGateway',
  'Processor',
  'Catch',
  'Resolver',
]);

const NON_COLLABORATOR_CLASSES = new Set([
  'Logger',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
  'Date',
  'Error',
  'RegExp',
  'Subject',
  'BehaviorSubject',
  'AbortController',
  'Registry',
  'Counter',
  'Gauge',
  'Histogram',
]);

const maxInjectedDependencies = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 9: a class takes at most N constructor dependencies.',
    },
    messages: {
      tooMany:
        'Class "{{name}}" has {{count}} collaborators (constructor dependencies plus helper fields built with new). The maximum is {{max}}; split the class by responsibility.',
    },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const max = context.options[0]?.max ?? 8;
    return {
      'MethodDefinition[kind="constructor"]'(node) {
        const classNode = node.parent.parent;
        // Helper classes built in a field (`x = new Helper(this.dep)`) are
        // collaborators too; counting them stops a split that hides deps.
        const helperCount = classNode.body.body.filter(
          member =>
            member.type === 'PropertyDefinition' &&
            member.value?.type === 'NewExpression' &&
            member.value.callee.type === 'Identifier' &&
            !NON_COLLABORATOR_CLASSES.has(member.value.callee.name)
        ).length;
        const count = node.value.params.length + helperCount;
        if (count <= max) return;
        // Only Nest DI classes inject dependencies; event/value classes do not.
        const isInjectable = (classNode.decorators ?? []).some(decorator => {
          const callee = decorator.expression.callee ?? decorator.expression;
          return DI_CLASS_DECORATORS.has(callee.name);
        });
        if (!isInjectable) return;
        const name = classNode.id?.name ?? 'anonymous';
        context.report({
          node: node.key,
          messageId: 'tooMany',
          data: { name, count, max },
        });
      },
    };
  },
};

const asyncNeedsAwaitOrReturnType = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 17.4: an async function contains await or declares its Promise return type on purpose.',
    },
    messages: {
      untyped:
        'Async function "{{name}}" has no await. Declare its return type (for example Promise<void>) to show the promise is intentional, or remove async.',
    },
    schema: [],
  },
  create(context) {
    const stack = [];
    const enter = node => stack.push({ node, hasAwait: false });
    const leave = node => {
      const frame = stack.pop();
      if (!node.async || frame.hasAwait || node.returnType) return;
      // A callback passed straight to a call is typed by that parameter.
      if (node.parent?.type === 'CallExpression' && node.parent.callee !== node)
        return;
      const name =
        node.id?.name ??
        (node.parent?.key && (node.parent.key.name ?? node.parent.key.value)) ??
        (node.parent?.id && node.parent.id.name) ??
        'anonymous';
      context.report({ node, messageId: 'untyped', data: { name } });
    };
    const markAwait = () => {
      if (stack.length) stack[stack.length - 1].hasAwait = true;
    };
    return {
      FunctionDeclaration: enter,
      FunctionExpression: enter,
      ArrowFunctionExpression: enter,
      'FunctionDeclaration:exit': leave,
      'FunctionExpression:exit': leave,
      'ArrowFunctionExpression:exit': leave,
      AwaitExpression: markAwait,
      'ForOfStatement[await=true]': markAwait,
    };
  },
};

const GENERIC_CLASS_NAME =
  /(Part\d+|\d+)(Repository|Service|Query|Helper)?(Base)?$|^(Helper|Manager|Misc|Common|Util)$/;

const meaningfulClassNames = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 17.2: class names say what the class does, not where it was cut from (no Part1, Service2, Helper).',
    },
    messages: {
      generic:
        'Class name "{{name}}" is a numbered or generic part. Name it after its responsibility.',
    },
    schema: [],
  },
  create(context) {
    const check = node => {
      const name = node.id?.name;
      if (name && GENERIC_CLASS_NAME.test(name)) {
        context.report({ node: node.id, messageId: 'generic', data: { name } });
      }
    };
    return { ClassDeclaration: check };
  },
};

const noAbstractBaseChain = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 16.3: prefer composition. An abstract base class must not extend another project *Base class (no inheritance chains built to beat size limits).',
    },
    messages: {
      chain:
        'Abstract class "{{name}}" extends "{{parent}}", another base class. Split by responsibility with composition (a focused service or port) instead of a chain of base classes.',
    },
    schema: [],
  },
  create(context) {
    return {
      ClassDeclaration(node) {
        const parent = node.superClass;
        if (!node.abstract || parent?.type !== 'Identifier') return;
        if (!/Base$/.test(parent.name)) return;
        context.report({
          node: node.id ?? node,
          messageId: 'chain',
          data: { name: node.id?.name ?? 'anonymous', parent: parent.name },
        });
      },
    };
  },
};

const maxParams = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 17.1: a function takes at most N parameters; pass an object instead. Constructors (DI), Nest useFactory functions and decorated framework parameters are not counted.',
    },
    messages: {
      tooMany:
        'Function "{{name}}" takes {{count}} parameters. The maximum is {{max}}; pass one options object.',
    },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const max = context.options[0]?.max ?? 4;
    const check = node => {
      if (
        node.parent?.type === 'MethodDefinition' &&
        node.parent.kind === 'constructor'
      ) {
        return;
      }
      // Nest `useFactory` parameters follow the `inject` list by position.
      if (
        node.parent?.type === 'Property' &&
        node.parent.key?.name === 'useFactory'
      ) {
        return;
      }
      const count = node.params.filter(
        param =>
          !(param.decorators && param.decorators.length > 0) &&
          !(param.type === 'Identifier' && param.name === 'this')
      ).length;
      if (count <= max) return;
      const name =
        node.id?.name ??
        (node.parent?.key?.name || node.parent?.id?.name || 'anonymous');
      context.report({
        node,
        messageId: 'tooMany',
        data: { name, count, max },
      });
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
};

const maxInterfaceMembers = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '.cursorrules 9.1: interface segregation. A port or repository interface has at most N methods; split it by use.',
    },
    messages: {
      tooMany:
        'Interface "{{name}}" has {{count}} methods. The maximum is {{max}}; split it into focused ports.',
    },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const max = context.options[0]?.max ?? 20;
    return {
      TSInterfaceDeclaration(node) {
        // Count operations only: data-shape fields are not port members.
        const count = node.body.body.filter(
          member =>
            member.type === 'TSMethodSignature' ||
            (member.type === 'TSPropertySignature' &&
              member.typeAnnotation?.typeAnnotation.type === 'TSFunctionType')
        ).length;
        if (count <= max) return;
        context.report({
          node: node.id,
          messageId: 'tooMany',
          data: { name: node.id.name, count, max },
        });
      },
    };
  },
};

export const localPlugin = {
  meta: { name: 'crm-local' },
  rules: {
    'no-persian-text': noPersianText,
    'flat-constants': flatConstants,
    'no-sync-bcrypt': noSyncBcrypt,
    'no-direct-cache-delete': noDirectCacheDelete,
    'no-forbidden-packages': noForbiddenPackages,
    'route-policy': routePolicy,
    'max-pagination-limit': maxPaginationLimit,
    'simple-words': simpleWords,
    'module-boundaries': moduleBoundaries,
    'domain-purity': domainPurity,
    'no-http-exception-outside-presentation':
      noHttpExceptionOutsidePresentation,
    'max-injected-dependencies': maxInjectedDependencies,
    'async-needs-await-or-return-type': asyncNeedsAwaitOrReturnType,
    'meaningful-class-names': meaningfulClassNames,
    'no-abstract-base-chain': noAbstractBaseChain,
    'max-params': maxParams,
    'max-interface-members': maxInterfaceMembers,
  },
};
