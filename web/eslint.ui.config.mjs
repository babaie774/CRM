// Strict accessibility and security lint for UI code.
// Not part of `npm run lint`. It is run on one file at a time by .claude/hooks/ui-guard.mjs,
// which only refuses violations that an edit adds, and on all of src/ by `npm run audit:ui`.
// Run it by hand: npx eslint -c eslint.ui.config.mjs <file>
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';
import security from 'eslint-plugin-security';

const HTML_INJECTION_MESSAGE =
  'Raw HTML injection. Render text as text, or use the approved sanitized component (see the security rules).';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'public/**',
      'src/api/**',
      'next-env.d.ts',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx,js,jsx,mjs}'],
    languageOptions: {
      parser: tseslint.parser,
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    plugins: { 'jsx-a11y': jsxA11y, security },
    settings: { 'jsx-a11y': { components: {} } },
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      ...security.configs.recommended.rules,
      'security/detect-object-injection': 'off',
      // Videos are shown without captions by decision; see ux-accessibility.mdc.
      'jsx-a11y/media-has-caption': 'off',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: HTML_INJECTION_MESSAGE,
        },
        {
          selector:
            'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]',
          message: HTML_INJECTION_MESSAGE,
        },
        {
          selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
          message: HTML_INJECTION_MESSAGE,
        },
        {
          selector:
            "CallExpression[callee.object.name='document'][callee.property.name=/^write(ln)?$/]",
          message: HTML_INJECTION_MESSAGE,
        },
      ],
    },
  },
];

export default config;
