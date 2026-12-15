import js from '@eslint/js';
import tseslintPlugin from '@typescript-eslint/eslint-plugin';
import tseslintParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-plugin-prettier';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { localPlugin } from './eslint-local-plugin.mjs';
import { SIZE_RULE_BASELINE_FILES } from './eslint-size-baseline.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * .cursorrules 9 and 17.1 size limits.
 * ESLint counts every `?.`, `??`, `||` and default value as a branch, so the
 * complexity limit is higher than a plain cyclomatic count would need.
 * `modified` counts a whole switch as one branch.
 */
const sizeRules = {
  complexity: ['warn', { max: 15, variant: 'modified' }],
  'max-depth': ['warn', 4],
  'max-lines-per-function': [
    'warn',
    { max: 80, skipBlankLines: true, skipComments: true },
  ],
};

const sizeRulesOff = Object.fromEntries(
  Object.keys(sizeRules).map(ruleName => [ruleName, 'off'])
);

const sizeRuleTestFiles = [
  'src/**/*.spec.ts',
  'src/test/**/*.ts',
  'src/**/__tests__/**/*.ts',
];

/** Flat config: each object that sets @typescript-eslint rules must register the plugin on that object. */
const typescriptEslintPlugins = {
  plugins: {
    '@typescript-eslint': tseslintPlugin,
  },
};

const useCaseTypeOrmImportRestrictions = [
  {
    name: '@nestjs/typeorm',
    importNames: ['InjectRepository'],
    message:
      'InjectRepository is forbidden in use-case layer. Use repository interfaces from domain/interface with DI tokens.',
  },
  {
    name: 'typeorm',
    importNames: ['getRepository', 'DataSource', 'Repository'],
    message:
      'Direct TypeORM access is forbidden in use-case layer. Use repository interfaces from domain/interface instead. Repository implementations in infra/repository are allowed.',
  },
];

const useCaseRepositoryAbstractionRules = {
  'no-restricted-imports': [
    'warn',
    {
      paths: useCaseTypeOrmImportRestrictions,
    },
  ],
};

const unusedVarsArgsNoneRule = [
  'warn',
  {
    args: 'none',
    varsIgnorePattern: '^_',
    ignoreRestSiblings: true,
  },
];

const unusedVarsDtoRule = [
  'warn',
  {
    vars: 'all',
    varsIgnorePattern: '^_',
    args: 'none',
  },
];

/** .cursorrules 17.2: boolean variables and parameters start with is/has/can/should. */
const booleanNamingSelector = {
  selector: ['variable', 'parameter'],
  types: ['boolean'],
  format: null,
  prefix: ['is', 'has', 'can', 'should'],
  leadingUnderscore: 'allow',
};

/** .cursorrules 6: *RequestDto / *ResponseDto. Repeats the boolean selector,
 * because a later naming-convention entry replaces the earlier one. */
const dtoNamingConventionRule = [
  'error',
  {
    selector: 'class',
    filter: {
      regex: '.*Dto$',
      match: true,
    },
    format: ['PascalCase'],
    suffix: ['RequestDto', 'ResponseDto'],
  },
  booleanNamingSelector,
];

/** .cursorrules 3.3: Persian text is allowed only in these files. */
const persianTextAllowedFiles = [
  'src/**/*message{,s}.constant{,s}.ts',
  'src/**/error-messages.registry.ts',
  'src/**/*-i18n.ts',
  'src/**/*.sample.ts',
];

/** .cursorrules 6.1 / project-roles 6.1: constant files must stay flat. */
const constantFiles = [
  'src/**/constant/**/*.ts',
  'src/**/*.constant.ts',
  'src/**/*.constants.ts',
];

/** The only places allowed to import axios (centralized resilient client). */
const httpClientFiles = [
  'src/base/resilience/**/*.ts',
  'src/base/core/use-case/config/http-client.config.ts',
];

const noConsoleOffRule = {
  'no-console': 'off',
};

const noRestrictedPropertiesOffRule = {
  'no-restricted-properties': 'off',
};

const noRestrictedSyntaxOffRule = {
  'no-restricted-syntax': 'off',
};

const noConsoleAndNoRestrictedPropertiesOffRules = {
  ...noConsoleOffRule,
  ...noRestrictedPropertiesOffRule,
};

export default [
  // Base configuration
  js.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tseslintParser,
      parserOptions: {
        project: './tsconfig.eslint.json',
        sourceType: 'module',
        tsconfigRootDir: __dirname,
      },
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
    },
    settings: {
      // Resolve tsconfig path aliases (@modules/...). Without this,
      // import/no-restricted-paths skips every aliased import.
      'import/resolver': {
        typescript: { project: './tsconfig.eslint.json' },
        node: true,
      },
    },
    plugins: {
      '@typescript-eslint': tseslintPlugin,
      prettier,
      'unused-imports': unusedImports,
      import: importPlugin,
    },
    rules: {
      // TypeScript handles undefined variable checking - disable ESLint's basic rule
      // This prevents false positives for TypeScript-specific types like NodeJS.Timeout
      'no-undef': 'off',

      // TypeScript rules
      '@typescript-eslint/naming-convention': ['error', booleanNamingSelector],
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': [
        'warn',
        {
          fixToUnknown: false,
          ignoreRestArgs: true,
        },
      ],
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-var-requires': 'warn',

      // General rules
      eqeqeq: ['warn', 'always'],
      'no-console': 'warn',

      // Unused imports
      'unused-imports/no-unused-imports': 'warn',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          caughtErrors: 'none',
        },
      ],
      // Disable base rule as it conflicts with unused-imports plugin
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          caughtErrors: 'none',
        },
      ],

      // Prettier
      'prettier/prettier': ['warn', { endOfLine: 'lf' }],

      // Import order
      'import/order': [
        'warn',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          pathGroups: [
            {
              pattern: '@modules/**',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '@/**',
              group: 'external',
              position: 'before',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
      'no-restricted-imports': [
        'warn',
        {
          paths: [
            {
              name: '@modules/base/core/use-case/util/service/global-service-accessor',
              message:
                'Global service accessor is forbidden. Use explicit NestJS dependency injection.',
            },
          ],
        },
      ],

      // Restricted properties
      'no-restricted-properties': [
        'warn',
        {
          object: 'process',
          property: 'env',
          message: 'Use ConfigService or registerAs() configs instead.',
        },
      ],

      // Cache invalidation pattern
      'no-restricted-syntax': [
        'warn',
        {
          selector:
            "CallExpression[callee.property.name='delete'][callee.object.name='cacheService']",
          message:
            'Use eventEmitter.emit("cache.invalidate", ...) instead of direct cacheService.delete(). Per .cursorrules: All cache invalidation must use the event-driven pattern.',
        },
        {
          selector:
            "CallExpression[callee.property.name='deletePattern'][callee.object.name='cacheService']",
          message:
            'Use eventEmitter.emit("cache.invalidate", ...) instead of direct cacheService.deletePattern(). Per .cursorrules: All cache invalidation must use the event-driven pattern.',
        },
        {
          selector:
            "CallExpression[callee.property.name='emit'][callee.object.property.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.emit(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='emit'][callee.object.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.emit(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='emitAsync'][callee.object.property.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.emitAsync(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='emitAsync'][callee.object.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.emitAsync(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='on'][callee.object.property.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.on(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='on'][callee.object.name='eventEmitter'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in eventEmitter.on(...).',
        },
        {
          selector:
            "CallExpression[callee.name='OnEvent'] > Literal:first-child",
          message:
            'Use EventType constants instead of string literals in @OnEvent(...).',
        },
        {
          selector:
            "CallExpression[callee.property.name='get'][arguments.0.value=/^environment\\./]",
          message:
            'Avoid reading environment.* via ConfigService.get(...). Use EnvironmentReaderService accessors instead.',
        },
      ],

      // Architecture boundaries
      // Architecture direction is a hard fail (.cursorrules 12). Existing
      // violations are frozen per file in eslint-suppressions.json.
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: './src/**/domain/**',
              from: './src/**/infra/**',
              message:
                'Domain layer cannot import from infra layer. Domain should have no dependencies.',
            },
            {
              target: './src/**/domain/**',
              from: './src/**/use-case/**',
              message:
                'Domain layer cannot import from use-case layer. Domain should have no dependencies.',
            },
            {
              target: './src/**/domain/**',
              from: './src/**/presentation/**',
              message:
                'Domain layer cannot import from presentation layer. Domain should have no dependencies.',
            },
            {
              target: './src/**/use-case/**',
              from: './src/**/infra/**',
              message:
                'Use-case layer cannot import from infra layer. Use repository interfaces instead.',
            },
            {
              target: './src/**/use-case/**',
              from: './src/**/presentation/**',
              message:
                'Use-case layer cannot import from presentation layer. Move decorators/contracts to use-case or shared abstractions.',
            },
            {
              target: './src/**/presentation/**',
              from: './src/**/infra/**',
              message:
                'Presentation layer should not import from infra layer directly. Expose endpoint contracts through presentation/use-case config.',
            },
            {
              target: './src/base/**',
              from: './src/modules/**',
              message:
                'Base platform must not import business modules directly; use platform ports and module adapters.',
            },
          ],
        },
      ],
    },
    ignores: [
      'dist/**/*',
      'node_modules/**/*',
      'migrations/**/*',
      'scripts/**/*',
    ],
  },
  // Test files overrides
  {
    ...typescriptEslintPlugins,
    files: ['**/*.spec.ts'],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-vars': 'off',
      ...noConsoleOffRule,
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
    },
  },
  // Sanitization files: intentionally use control characters in regex for security
  {
    files: ['src/base/sanitization/**/*.ts'],
    rules: {
      'no-control-regex': 'off',
      'no-useless-escape': 'off',
    },
  },
  // Env utilities: TypeScript function overloads are valid
  {
    ...typescriptEslintPlugins,
    files: ['src/base/core/use-case/util/env/**/*.ts'],
    rules: {
      'no-redeclare': 'off',
      '@typescript-eslint/no-redeclare': 'off',
      ...noRestrictedPropertiesOffRule,
    },
  },
  // Config/CLI layers may still use direct ConfigService access
  {
    files: ['src/**/infra/config/**/*.ts', 'src/**/infra/script/**/*.ts'],
    rules: noRestrictedSyntaxOffRule,
  },
  // JavaScript files
  {
    files: ['**/*.js', '**/*.cjs', '**/*.mjs'],
    languageOptions: {
      parserOptions: {
        project: null,
      },
      globals: {
        ...globals.node,
      },
    },
  },
  // Browser scripts served to Swagger UI
  {
    files: ['src/base/public/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
  // Jest setup and manual mocks run inside Jest
  {
    files: ['jest.setup.js', '__mocks__/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },
  // Repository scripts and migrations (TypeScript, run by ts-node): parse
  // without type info
  {
    ...typescriptEslintPlugins,
    files: ['scripts/**/*.ts', 'migrations/**/*.ts'],
    languageOptions: {
      parser: tseslintParser,
      parserOptions: {
        project: null,
        sourceType: 'module',
      },
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      // TypeScript checks undefined names and unused values in .ts files.
      'no-undef': 'off',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Strategy files
  {
    ...typescriptEslintPlugins,
    files: ['src/**/*.strategy.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVarsArgsNoneRule,
      'unused-imports/no-unused-vars': unusedVarsArgsNoneRule,
    },
  },
  // DTO files
  {
    ...typescriptEslintPlugins,
    files: ['src/**/*.dto.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVarsDtoRule,
      'unused-imports/no-unused-vars': unusedVarsDtoRule,
    },
  },
  // Service files
  {
    ...typescriptEslintPlugins,
    files: ['src/**/*.service.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVarsArgsNoneRule,
      'unused-imports/no-unused-vars': unusedVarsArgsNoneRule,
    },
  },
  // Context, middleware, and factory files
  {
    ...typescriptEslintPlugins,
    files: ['src/**/*.middleware.ts', 'src/**/*.factory.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': unusedVarsArgsNoneRule,
      'unused-imports/no-unused-vars': unusedVarsArgsNoneRule,
    },
  },
  // Security scanner - no special rules needed
  // API endpoint decorator - no special rules needed
  // Config files
  {
    ...typescriptEslintPlugins,
    files: ['src/**/config/**/*.ts'],
    rules: {
      ...noRestrictedPropertiesOffRule,
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  // Type definition files
  {
    ...typescriptEslintPlugins,
    files: [
      'src/**/types/**/*.ts',
      'src/**/interface/**/*.ts',
      'src/**/*.interface.ts',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  // Scripts and CLI
  {
    ...typescriptEslintPlugins,
    files: ['src/**/script/**/*.ts', 'scripts/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  // Bootstrap logger
  {
    files: ['src/main.ts'],
    rules: noConsoleOffRule,
  },
  // Repository implementations
  {
    files: ['src/**/infra/repository/**/*.ts', 'src/**/repository/**/*.ts'],
    rules: {
      'no-restricted-imports': 'off',
      ...noRestrictedPropertiesOffRule,
    },
  },
  // Bootstrap and environment validation
  {
    files: [
      'src/base/core/use-case/service/environment-validator.service.ts',
      'src/base/core/use-case/service/environment-validator.service.spec.ts',
    ],
    rules: noRestrictedPropertiesOffRule,
  },
  // Admin scripts
  {
    files: ['src/**/script/**/*.ts'],
    rules: noConsoleAndNoRestrictedPropertiesOffRules,
  },
  // DTO naming conventions
  {
    ...typescriptEslintPlugins,
    files: ['src/**/use-case/**/*.dto.ts'],
    rules: {
      '@typescript-eslint/naming-convention': dtoNamingConventionRule,
    },
  },
  {
    ...typescriptEslintPlugins,
    files: ['src/**/use-case/dto/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': dtoNamingConventionRule,
    },
  },
  {
    ...typescriptEslintPlugins,
    files: ['src/**/dto/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': dtoNamingConventionRule,
    },
  },
  // Services should use repository abstractions
  {
    files: ['src/**/use-case/service/**/*.ts'],
    rules: useCaseRepositoryAbstractionRules,
  },
  // Strategies should also use repository abstractions
  {
    files: ['src/**/use-case/strategy/**/*.ts', 'src/**/*.strategy.ts'],
    rules: useCaseRepositoryAbstractionRules,
  },
  // Utils in use-case layer should also avoid direct TypeORM repository injection
  {
    files: ['src/**/use-case/util/**/*.ts', 'src/**/use-case/utils/**/*.ts'],
    rules: useCaseRepositoryAbstractionRules,
  },
  // Commands in use-case layer should avoid direct TypeORM repository injection
  {
    files: ['src/**/use-case/command/**/*.ts'],
    rules: useCaseRepositoryAbstractionRules,
  },
  // Contexts in use-case layer should avoid direct TypeORM repository injection
  {
    files: ['src/**/use-case/context/**/*.ts'],
    rules: useCaseRepositoryAbstractionRules,
  },
  // Prevent direct transactional repository access in use-case layer
  {
    files: ['src/**/use-case/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'warn',
        {
          selector: "CallExpression[callee.property.name='getRepository']",
          message:
            'Avoid direct manager.getRepository(...) in use-case layer. Use repository interfaces or transactional manager methods with entity types.',
        },
      ],
    },
  },
  // Block new use-case query builder usage (legacy files are allowlisted below)
  {
    files: ['src/**/use-case/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'warn',
        {
          selector: "CallExpression[callee.property.name='createQueryBuilder']",
          message:
            'Avoid createQueryBuilder(...) in use-case layer. Move query construction to infra repositories behind domain ports.',
        },
      ],
    },
  },
  // Centralized env: only environment.config + sections (and explicit bootstrap/CLI exceptions)
  {
    files: ['src/**/*.ts'],
    ignores: [
      'src/base/core/infra/config/environment.config.ts',
      'src/base/core/infra/config/bootstrap-env.util.ts',
      'src/base/core/use-case/config/bootstrap-env.util.ts',
      'src/base/core/infra/config/sections/**/*.ts',
      'src/base/repository/infra/config/typeorm.config.ts',
      'src/base/repository/infra/config/build-typeorm-datasource-options.ts',
      'src/base/core/infra/config/tracing.config.ts',
      'src/base/core/use-case/service/environment-validator.service.ts',
      'src/base/core/use-case/service/environment-validator.service.spec.ts',
      'src/base/file/infra/config/file-storage.config.ts',
      'src/base/file/infra/config/providers.config.ts',
      'src/base/event/infra/config/event-emitter.config.ts',
      'src/base/core/infra/config/http-client.config.ts',
      'src/base/core/infra/util/env/**/*.ts',
    ],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Use ConfigService with environment.* keys; raw env is composed in environment.config.ts and sections/*.ts only.',
        },
      ],
    },
  },
  // Role matrix is the only source of hardcoded RoleType arrays and marketplace role literals
  {
    files: ['**/*.ts'],
    ignores: [
      'src/base/auth/domain/constant/role-permissions.constants.ts',
      'src/modules/role/domain/constant/role-permissions.constants.ts',
      'src/modules/role/domain/enum/role-type.enum.ts',
      'src/modules/role/domain/constant/role-route-access.constants.ts',
      'src/modules/role/domain/constant/public-retailer-roles.constant.ts',
      'src/product/domain/constant/product.constants.ts',
      'src/modules/product/domain/constant/product.constants.ts',
      'src/invitation/domain/constant/invitation.constants.ts',
      'src/modules/invitation/domain/constant/invitation.constants.ts',
      'src/users/infra/listener/verification-approved.listener.ts',
      'src/modules/users/infra/listener/verification-approved.listener.ts',
      'src/price/use-case/service/product-price-calculation.service.ts',
      'src/modules/price/use-case/service/product-price-calculation.service.ts',
      'src/product/use-case/service/product-admin.service.ts',
      'src/modules/product/use-case/service/product-admin.service.ts',
      'src/product/infra/repository/product.repository.ts',
      'src/modules/product/infra/repository/product.repository.ts',
      'src/users/domain/entity/user.entity.ts',
      'src/modules/users/domain/entity/user.entity.ts',
      '**/*.dto.ts',
      '**/*.swagger.config.ts',
      '**/*.sample.ts',
      '**/*.spec.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'warn',
        {
          selector:
            'ArrayExpression[elements.length>=2] MemberExpression[object.name="RoleType"]',
          message:
            'Hardcoded RoleType arrays are forbidden outside role-permissions.constants.ts. Use centralized role matrix helpers instead.',
        },
        {
          selector:
            'MemberExpression[object.name="RoleType"][property.name=/^(MELTER|MANUFACTURER|SUPPLIER|WHOLESALER|CARRIER|RETAILER)$/]',
          message:
            'Marketplace RoleType literals are forbidden outside the canonical role matrix. Use RoleService or role-permissions.constants helpers instead.',
        },
      ],
    },
  },
  // Project rules from .cursorrules with no built-in ESLint rule
  // (eslint-local-plugin.mjs). Existing violations are frozen in
  // eslint-suppressions.json.
  {
    files: ['src/**/*.ts'],
    plugins: { local: localPlugin },
    rules: {
      'local/no-persian-text': 'error',
      'local/no-sync-bcrypt': 'error',
      'local/no-forbidden-packages': 'error',
      'local/route-policy': 'error',
      'local/max-pagination-limit': 'error',
      'local/simple-words': 'error',
      'no-param-reassign': 'error',
      '@typescript-eslint/prefer-readonly': 'error',
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: sizeRuleTestFiles,
    rules: {
      // .cursorrules 17.4: no await is fine when the Promise return type is declared.
      'local/async-needs-await-or-return-type': 'error',
    },
  },
  {
    files: persianTextAllowedFiles,
    rules: { 'local/no-persian-text': 'off' },
  },
  // .cursorrules 3.3 allows Persian in data and fixtures: spec inputs are test data.
  {
    files: sizeRuleTestFiles,
    rules: { 'local/no-persian-text': 'off' },
  },
  {
    files: constantFiles,
    ignores: sizeRuleTestFiles,
    rules: { 'local/flat-constants': 'error' },
  },
  {
    files: ['src/modules/**/*.ts'],
    rules: { 'local/no-direct-cache-delete': 'error' },
  },
  {
    files: httpClientFiles,
    rules: {
      'local/no-forbidden-packages': [
        'error',
        { allow: ['axios', '@nestjs/axios'] },
      ],
    },
  },
  // Class and file size, module public API, domain purity and error
  // types (.cursorrules 9, 16.1, 16.4, 17.6; project-roles module independence).
  {
    files: ['src/**/*.ts'],
    ignores: sizeRuleTestFiles,
    rules: {
      'max-lines': [
        'error',
        { max: 500, skipBlankLines: true, skipComments: true },
      ],
      'local/max-injected-dependencies': ['error', { max: 8 }],
      'local/module-boundaries': 'error',
      'local/domain-purity': 'error',
      'local/no-http-exception-outside-presentation': 'error',
    },
  },
  // Error mapping and Nest pipes build Nest HTTP exceptions by design.
  {
    files: ['src/base/error-monitoring/**/*.ts', 'src/**/pipe/**/*.ts'],
    rules: { 'local/no-http-exception-outside-presentation': 'off' },
  },
  // Size rules (.cursorrules 9 and 17.1). Legacy files are frozen in the baseline.
  {
    files: ['src/**/*.ts'],
    ignores: sizeRuleTestFiles,
    rules: sizeRules,
  },
  // Clean code guards (.cursorrules 9.1): no split-only names or base-class
  // chains, short parameter lists, no import cycles, no magic numbers.
  {
    files: ['src/**/*.ts'],
    ignores: sizeRuleTestFiles,
    plugins: {
      local: localPlugin,
      import: importPlugin,
      '@typescript-eslint': tseslintPlugin,
    },
    rules: {
      'local/meaningful-class-names': 'error',
      'local/no-abstract-base-chain': 'error',
      'local/max-params': ['error', { max: 4 }],
      'import/no-cycle': ['error', { ignoreExternal: true }],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: [
      ...sizeRuleTestFiles,
      ...constantFiles,
      'src/**/*.dto.ts',
      'src/**/config/**/*.ts',
      'src/**/*.config.ts',
      'src/**/*.swagger.ts',
      'src/**/migrations/**/*.ts',
    ],
    plugins: { '@typescript-eslint': tseslintPlugin },
    rules: {
      '@typescript-eslint/no-magic-numbers': [
        'error',
        {
          // BigInt 0n and 1n mean the same as the allowed 0 and 1.
          ignore: [-1, 0, 1, 2, 10, 100, 1000, '0n', '1n'],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          ignoreClassFieldInitialValues: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreReadonlyClassProperties: true,
          ignoreTypeIndexes: true,
        },
      ],
    },
  },
  // Interface segregation (.cursorrules 16.3) for ports and repository contracts.
  {
    files: ['src/**/domain/interface/**/*.ts', 'src/**/use-case/port/**/*.ts'],
    plugins: { local: localPlugin },
    rules: { 'local/max-interface-members': ['error', { max: 20 }] },
  },
  // Flat config rejects an empty `files` list, so add the block only while
  // the baseline still lists files.
  ...(SIZE_RULE_BASELINE_FILES.length > 0
    ? [{ files: SIZE_RULE_BASELINE_FILES, rules: sizeRulesOff }]
    : []),
  // Must come after configs that register @typescript-eslint (flat config validates plugins per object)
  prettierConfig,
];
