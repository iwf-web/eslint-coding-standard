import type {Rules} from '@antfu/eslint-config';
import antfu, {GLOB_TS, GLOB_TSX} from '@antfu/eslint-config';
import {baseOptions, baseRules} from './standard-js';

const tsRules = {
  'ts/no-misused-promises': ['off'], // Allow Promises in places like onClick handlers
  'ts/no-unsafe-assignment': ['off'], // Allow some unsafe ('any') assignments (e.g. form.getFieldValue)
  'ts/no-unsafe-argument': ['off'], // Allow using 'any' as function arguments
  'ts/no-unsafe-member-access': ['off'], // Allow optional chaining on 'any' typed objects (e.g. object._meta)
  'ts/no-unsafe-return': ['off'], // Allow returning 'any' typed values
  'ts/no-unsafe-call': ['off'], // Allow calling 'any' typed values
} satisfies Rules;

// Rules that need type information, which only exists for TS files (same scope as antfu's own type-aware rules)
const tsTypeAwareRules = {
  'ts/strict-boolean-expressions': ['error', {allowAny: true}], // Allow 'any' in boolean expressions
} satisfies Rules;

// eslint-disable-next-line ts/promise-function-async
export function iwfWebStandardTs(
  options?: Parameters<typeof antfu>[0],
  ...userConfigs: Parameters<typeof antfu>[1][]
): ReturnType<typeof antfu> {
  return antfu(
    {
      ...baseOptions,
      typescript: {
        tsconfigPath: 'tsconfig.json',
      },
      ...options,
    },
    {
      languageOptions: {
        parserOptions: {
          projectService: {
            allowDefaultProject: ['*.js', '*.ts'], // Include TS files in the root project as well
          },
        },
      },
    },
    {
      rules: {...baseRules, ...tsRules},
    },
    {
      files: [GLOB_TS, GLOB_TSX], // Other files (e.g. eslint.config.js) have no type information and would crash ESLint
      rules: tsTypeAwareRules,
    },
    ...userConfigs,
  );
}

/**
 * @deprecated Use {@link iwfWebStandardTs} instead. Will be removed in the next major version.
 */
// TODO: Remove in next major version
export const iwfStandardTs: typeof iwfWebStandardTs = iwfWebStandardTs;
