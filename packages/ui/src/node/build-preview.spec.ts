// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import logSymbols from 'log-symbols';
import { buildPreview } from './build-preview';
import { isReportedError } from './reported-error';

const projectDirectory = fileURLToPath(
  new URL('./fixtures/project', import.meta.url),
);

describe('buildPreview()', () => {
  const cwd = process.cwd();

  beforeEach(() => {
    process.chdir(projectDirectory);
  });

  afterEach(() => {
    process.chdir(cwd);
    vi.restoreAllMocks();
  });

  it('fails the step that checks for the emails directory when it is missing', async () => {
    const output: string[] = [];
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      output.push(String(chunk));
      return true;
    });

    const building = buildPreview({
      emailsDir: 'missing',
      outDir: '.vuemail-never-built',
      version: '1.2.3',
    });

    await expect(building).rejects.toSatisfy(isReportedError);
    expect(output).toEqual([
      '  Starting build process...\n',
      '  Checking if missing folder exists\n',
      '  ✖ Checking if missing folder exists\n',
    ]);
  });

  it('refuses to remove the project directory and keeps files intact', async () => {
    const projectDir = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'build-guard-')),
    );
    const emailsDir = path.join(projectDir, 'emails');
    fs.mkdirSync(emailsDir, { recursive: true });
    fs.writeFileSync(path.join(emailsDir, 'welcome.vue'), '<template />');
    fs.writeFileSync(path.join(projectDir, 'package.json'), '{}');
    process.chdir(projectDir);

    const output: string[] = [];
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      output.push(String(chunk));
      return true;
    });

    try {
      const building = buildPreview({
        emailsDir: 'emails',
        outDir: '.',
        version: '1.2.3',
      });

      await expect(building).rejects.toSatisfy(isReportedError);
      expect(output.at(-1)).toBe(
        `  ${logSymbols.error} --outDir can't be the project directory. Choose a different --outDir, such as ".vuemail".\n`,
      );
      expect(fs.existsSync(path.join(projectDir, 'package.json'))).toBe(true);
      expect(fs.existsSync(path.join(emailsDir, 'welcome.vue'))).toBe(true);
    } finally {
      process.chdir(projectDirectory);
      fs.rmSync(projectDir, { recursive: true, force: true });
    }
  });
});
