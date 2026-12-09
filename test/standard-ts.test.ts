import {ESLint} from 'eslint';
import {describe, expect, it} from 'vitest';
import {iwfWebStandardTs} from '../src/standard-ts';

const RULE = 'ts/strict-boolean-expressions'; // The type-aware rule enabled by iwfWebStandardTs
const JS_FILES = [
  'eslint.config.js',
  'example.mjs',
  'example.cjs',
  'example.jsx',
];
const TS_FILES = [
  'example.ts',
  'example.tsx',
  'example.mts',
  'example.cts',
];

async function createESLint(...args: Parameters<typeof iwfWebStandardTs>): Promise<ESLint> {
  return new ESLint({overrideConfigFile: true, overrideConfig: await iwfWebStandardTs(...args)});
}

async function lint(code: string, filePath: string): Promise<(string | null)[]> {
  const eslint = await createESLint();
  const results = await eslint.lintText(code, {filePath});

  return results.flatMap((result) => result.messages.map((message) => message.ruleId));
}

async function severity(eslint: ESLint, filePath: string): Promise<unknown> {
  const config = await eslint.calculateConfigForFile(filePath) as {rules?: Record<string, unknown[]>};

  return config.rules?.[RULE]?.[0] ?? 0;
}

describe('iwfWebStandardTs', {timeout: 30_000}, () => {
  it.each(JS_FILES)('lints %s without crashing and still applies the base rules', async (file) => {
    await expect(lint('const answer = 42\nexport default answer;\n', file)).resolves.toEqual(['style/semi']);
  });

  it('lints TOML files without crashing', async () => {
    await expect(lint('[section]\nkey = "value"\n', 'example.toml')).resolves.toEqual([]);
  });

  it('only enables the type-aware rule for TypeScript files', async () => {
    const eslint = await createESLint();

    for (const file of TS_FILES) {
      await expect(severity(eslint, file), file).resolves.toBe(2);
    }
    for (const file of [...JS_FILES, 'example.toml']) {
      await expect(severity(eslint, file), file).resolves.toBe(0);
    }
  });

  it('still reports nullable booleans but allows any in TypeScript files', async () => {
    const code = [
      'declare const flag: boolean | undefined;',
      'declare const anything: any;',
      'export const a: number = flag ? 1 : 2;',
      'export const b: number = anything ? 1 : 2;',
      '',
    ].join('\n');

    await expect(lint(code, 'example.ts')).resolves.toEqual([RULE]);
  });

  it('lets user configs override the type-aware rule', async () => {
    const eslint = await createESLint(
      {},
      {
        rules: {[RULE]: 'off'},
      },
    );

    await expect(severity(eslint, 'example.ts')).resolves.toBe(0);
  });
});
