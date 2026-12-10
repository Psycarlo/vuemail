import path from 'node:path';

const isInside = (parent: string, child: string) =>
  child.startsWith(`${parent}${path.sep}`);

/**
 * Explains why the output directory can't be wiped, if so. Exporting and
 * building remove the output directory first, so it must never be the
 * project, one of its parents, or somewhere the emails live.
 */
export const getUnsafeOutDirMessage = (
  outDir: string,
  emailsDir: string,
  { cwd, homeDirectory }: { cwd: string; homeDirectory: string },
): string | undefined => {
  const resolvedOutDir = path.resolve(cwd, outDir);
  const resolvedEmailsDirectory = path.resolve(cwd, emailsDir);
  const staticDirectory = path.join(resolvedEmailsDirectory, 'static');

  if (resolvedOutDir === path.parse(resolvedOutDir).root) {
    return "--outDir can't be the filesystem root.";
  }

  if (resolvedOutDir === homeDirectory) {
    return "--outDir can't be your home directory.";
  }

  if (isInside(resolvedOutDir, homeDirectory)) {
    return "--outDir can't contain your home directory.";
  }

  if (resolvedOutDir === cwd) {
    return "--outDir can't be the project directory.";
  }

  if (isInside(resolvedOutDir, cwd)) {
    return "--outDir can't contain the project directory.";
  }

  if (
    resolvedOutDir === resolvedEmailsDirectory ||
    isInside(resolvedOutDir, resolvedEmailsDirectory)
  ) {
    return "--outDir can't contain your email templates.";
  }

  if (
    resolvedOutDir === staticDirectory ||
    isInside(staticDirectory, resolvedOutDir)
  ) {
    return "--outDir can't be your static assets directory.";
  }

  return undefined;
};
