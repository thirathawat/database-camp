import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const PARENT_FOLDER = {
  regex: '^\\.\\./',
  message: 'Import by absolute path from outside the script folder.',
};

const APP = {
  regex: '^client/',
  message: 'Only the entry point may use the app.',
};

const forbidImports = (...patterns) => ({
  'no-restricted-imports': [
    'error',
    { patterns: [PARENT_FOLDER, ...patterns] },
  ],
});

const forbidAnyPage = (module) => ({
  files: [`src/modules/${module}/**/*.{ts,tsx}`],
  rules: forbidImports(APP, {
    regex: '^modules/\\w+/pages/',
    message: `The ${module} module must not import a page.`,
  }),
});

const forbidOtherPages = (module) => {
  const otherModulePages = {
    regex: `^modules/(?!${module}/)\\w+/pages/`,
    message: 'A module must not import the pages of another module.',
  };
  return [
    {
      files: [`src/modules/${module}/**/*.{ts,tsx}`],
      rules: forbidImports(APP, otherModulePages),
    },
    {
      files: [`src/modules/${module}/pages/**/*.{ts,tsx}`],
      rules: forbidImports(APP, otherModulePages, {
        regex: '^modules/\\w+/pages/\\w+(/index)?$',
        message: 'A page must not import another page.',
      }),
    },
  ];
};

export default defineConfig(
  { ignores: ['dist', 'test-results', 'playwright-report'] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      'react-hooks/exhaustive-deps': 'error',
      curly: 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'e2e/**/*.ts'],
    rules: forbidImports(),
  },
  {
    files: ['src/common/**/*.{ts,tsx}'],
    rules: forbidImports({
      regex: '^(client|modules)/',
      message: 'Shared code must not import the app or a module.',
    }),
  },
  ...['api', 'exercise'].map(forbidAnyPage),
  ...['account', 'admin', 'course', 'exam'].flatMap(forbidOtherPages),
  {
    files: ['src/modules/root/**/*.{ts,tsx}'],
    rules: forbidImports(APP),
  },
  { files: ['*.config.{js,ts}'], languageOptions: { globals: globals.node } },
);
