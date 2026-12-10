// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exportTemplates } from './export-templates';
import { ReportedError } from './reported-error';
import { getUnsafeOutDirMessage } from './unsafe-out-dir';

const homeDirectory = path.resolve('/home/user');
const cwd = path.join(homeDirectory, 'project');
const emailsDirectoryPath = './emails';

const getMessage = (outDir: string, emailsDirectory = emailsDirectoryPath) =>
  getUnsafeOutDirMessage(outDir, emailsDirectory, { cwd, homeDirectory });

describe('getUnsafeOutDirMessage()', () => {
  it('blocks the filesystem root', () => {
    expect(getMessage(path.parse(cwd).root)).toBe(
      "--outDir can't be the filesystem root.",
    );
  });

  it('blocks the home directory', () => {
    expect(getMessage(homeDirectory)).toBe(
      "--outDir can't be your home directory.",
    );
    expect(getMessage('..')).toBe("--outDir can't be your home directory.");
  });

  it('blocks a parent of the home directory', () => {
    expect(getMessage(path.dirname(homeDirectory))).toBe(
      "--outDir can't contain your home directory.",
    );
  });

  it('blocks the project directory', () => {
    expect(getMessage('.')).toBe("--outDir can't be the project directory.");
    expect(getMessage(cwd)).toBe("--outDir can't be the project directory.");
  });

  it('blocks a parent of the project directory', () => {
    const nestedCwd = path.join(cwd, 'apps', 'emails');
    expect(
      getUnsafeOutDirMessage('..', emailsDirectoryPath, {
        cwd: nestedCwd,
        homeDirectory,
      }),
    ).toBe("--outDir can't contain the project directory.");
  });

  it('blocks the email templates directory and its parents', () => {
    const message = "--outDir can't contain your email templates.";
    expect(getMessage('emails')).toBe(message);
    expect(getMessage('./emails/')).toBe(message);
    expect(getMessage(path.join(cwd, 'emails'))).toBe(message);
    expect(getMessage('src', './src/emails')).toBe(message);
  });

  it('blocks the static assets directory', () => {
    const message = "--outDir can't be your static assets directory.";
    expect(getMessage('emails/static')).toBe(message);
    expect(getMessage('emails/static/images')).toBe(message);
  });

  it('allows other directories', () => {
    expect(getMessage('out')).toBeUndefined();
    expect(getMessage('out/nested')).toBeUndefined();
    expect(getMessage('emails/out')).toBeUndefined();
    expect(getMessage('../sibling')).toBeUndefined();
    expect(getMessage('/tmp/vuemail-out')).toBeUndefined();
  });
});

describe('exportTemplates() with an unsafe outDir', () => {
  it('refuses to remove the project directory and keeps files intact', async () => {
    const projectDir = fs.mkdtempSync(path.join(os.tmpdir(), 'export-guard-'));
    const emailsDir = path.join(projectDir, 'emails');
    fs.mkdirSync(emailsDir, { recursive: true });
    fs.writeFileSync(path.join(emailsDir, 'welcome.vue'), '<template />');
    fs.writeFileSync(path.join(projectDir, 'package.json'), '{}');

    const cwdSpy = vi.spyOn(process, 'cwd').mockReturnValue(projectDir);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      await expect(
        exportTemplates({ outDir: '.', emailsDir: 'emails', silent: true }),
      ).rejects.toThrow(ReportedError);

      expect(errorSpy).toHaveBeenCalledWith(
        `--outDir can't be the project directory. Choose a different --outDir, such as "out".`,
      );
      expect(fs.existsSync(path.join(projectDir, 'package.json'))).toBe(true);
      expect(fs.existsSync(path.join(emailsDir, 'welcome.vue'))).toBe(true);
    } finally {
      cwdSpy.mockRestore();
      errorSpy.mockRestore();
      fs.rmSync(projectDir, { recursive: true, force: true });
    }
  });
});
