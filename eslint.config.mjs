import js from '@eslint/js'
import tsParser from '@typescript-eslint/parser'
import tsPlugin from '@typescript-eslint/eslint-plugin'

const domainSuffixRules = [
  { dir: /\/domains\/[^/]+\/domain\//, suffixes: ['-domain.ts'] },
  { dir: /\/domains\/shared\/domain\//, suffixes: ['-domain.ts'] },
  { dir: /\/domains\/[^/]+\/application\//, suffixes: ['-use-case.ts', '-action.ts'] },
  { dir: /\/domains\/shared\/audit\//, suffixes: ['-use-case.ts'] },
  { dir: /\/domains\/shared\/authorization\//, suffixes: ['-policy.ts'] },
  { dir: /\/domains\/shared\/kernel\//, suffixes: ['-kernel.ts'] },
  {
    dir: /\/domains\/(?:[^/]+\/infrastructure|shared\/infrastructure)\//,
    suffixes: ['-repository.ts', '-adapter.ts', '-pdf.ts'],
  },
]

const domainNamingPlugin = {
  rules: {
    'file-suffix': {
      meta: { type: 'problem', schema: [], messages: { invalid: 'File must end with one of: {{suffixes}}.' } },
      create(context) {
        const filename = context.filename.replaceAll('\\', '/')
        const rule = domainSuffixRules.find((r) => r.dir.test(filename))
        if (rule && !rule.suffixes.some((suffix) => filename.endsWith(suffix))) {
          return {
            Program(node) {
              context.report({ node, messageId: 'invalid', data: { suffixes: rule.suffixes.join(', ') } })
            },
          }
        }
        return {}
      },
    },
  },
}

export default [
  {
    ignores: [
      '.next/',
      'node_modules/',
      'src/payload-types.ts',
      'src/payload-generated-schema.ts',
      'payload-types.ts',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mjs}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
      'no-undef': 'off',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/lib/access',
                '**/lib/access.ts',
                '../lib/*',
                '../../lib/*',
                '../../../lib/*',
                '@@/lib/*',
                '@/../lib/*',
              ],
              message: 'Use @@/domains/* modules instead of lib/* facades.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['domains/**/*.ts'],
    plugins: { 'domain-naming': domainNamingPlugin },
    rules: { 'domain-naming/file-suffix': 'error' },
  },
  {
    files: ['domains/*/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'payload',
                'server-only',
                '@payload-config',
                '**/infrastructure/*',
                '**/application/*',
                '@@/domains/!(shared)/**',
              ],
              message: 'Domain modules must stay pure and depend only on their own domain and @@/domains/shared/*.',
            },
          ],
        },
      ],
    },
  },
]
