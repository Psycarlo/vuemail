// @vitest-environment node
import type { Package } from '@manypkg/get-packages';
import { describe, expect, it } from 'vitest';
import {
  buildManifest,
  buildPublishGraph,
  getChangelogEntry,
  parseNpmVersions,
  selectDistTag,
  topologicalSort,
} from './release.mts';

type PackageJson = Package['packageJson'] & {
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

const pkg = (name: string, packageJson: Partial<PackageJson> = {}): Package =>
  ({
    dir: `/fake/${name}`,
    packageJson: { name, version: '1.0.0', ...packageJson },
  }) as Package;

describe('parseNpmVersions', () => {
  it('parses a single published version', () => {
    expect(
      parseNpmVersions('pkg', { exitCode: 0, stdout: '"1.0.0"\n', stderr: '' }),
    ).toEqual(['1.0.0']);
  });

  it('parses a list of published versions', () => {
    expect(
      parseNpmVersions('pkg', {
        exitCode: 0,
        stdout: '["1.0.0","1.0.1"]',
        stderr: '',
      }),
    ).toEqual(['1.0.0', '1.0.1']);
  });

  it('treats a npm 404 as an unpublished package', () => {
    expect(
      parseNpmVersions('pkg', {
        exitCode: 1,
        stdout: '',
        stderr:
          'npm error code E404\nnpm error 404 Not Found - GET https://registry.npmjs.org/pkg',
      }),
    ).toEqual([]);
  });

  it('throws on any other registry error', () => {
    expect(() =>
      parseNpmVersions('pkg', {
        exitCode: 1,
        stdout: '',
        stderr: 'npm error code E429\nToo Many Requests',
      }),
    ).toThrow('Failed to read published versions for pkg');
  });
});

describe('selectDistTag', () => {
  it('tags a plain x.y.z release as latest', () => {
    expect(selectDistTag('6.5.0')).toBe('latest');
  });

  it('tags a prerelease with its prerelease identifier', () => {
    expect(selectDistTag('6.0.0-canary.2')).toBe('canary');
    expect(selectDistTag('1.0.0-alpha.7')).toBe('alpha');
    expect(selectDistTag('0.0.0-experimental.47')).toBe('experimental');
  });

  it('never tags a prerelease as latest', () => {
    expect(selectDistTag('6.4.0-local.0')).toBe('local');
  });
});

describe('buildPublishGraph', () => {
  it('keeps only dependencies within the publish set', () => {
    const graph = buildPublishGraph([
      pkg('a'),
      pkg('b', { dependencies: { a: '1.0.0', vue: '3.5.0' } }),
    ]);
    expect(graph.get('a')).toEqual(new Set());
    expect(graph.get('b')).toEqual(new Set(['a']));
  });

  it('includes optional and required peer dependencies', () => {
    const graph = buildPublishGraph([
      pkg('a'),
      pkg('b'),
      pkg('c', {
        optionalDependencies: { a: '1.0.0' },
        peerDependencies: { b: '1.0.0' },
      }),
    ]);
    expect(graph.get('c')).toEqual(new Set(['a', 'b']));
  });

  it('ignores optional peer dependencies and devDependencies', () => {
    const graph = buildPublishGraph([
      pkg('a'),
      pkg('b'),
      pkg('c', {
        devDependencies: { a: '1.0.0' },
        peerDependencies: { b: '1.0.0' },
        peerDependenciesMeta: { b: { optional: true } },
      }),
    ]);
    expect(graph.get('c')).toEqual(new Set());
  });
});

describe('topologicalSort', () => {
  it('orders dependencies before their dependents', () => {
    const graph = new Map([
      ['components', new Set(['button', 'text'])],
      ['button', new Set<string>()],
      ['text', new Set<string>()],
    ]);
    const ordered = topologicalSort(graph);
    expect(ordered.indexOf('button')).toBeLessThan(
      ordered.indexOf('components'),
    );
    expect(ordered.indexOf('text')).toBeLessThan(ordered.indexOf('components'));
  });

  it('throws when the graph has a cycle', () => {
    const graph = new Map([
      ['a', new Set(['b'])],
      ['b', new Set(['a'])],
    ]);
    expect(() => topologicalSort(graph)).toThrow('dependency cycle');
  });
});

describe('buildManifest', () => {
  it('lists only unpublished versions, in dependency order', async () => {
    const packages = [
      pkg('@vuemaildev/components', {
        name: '@vuemaildev/components',
        dependencies: { '@vuemaildev/button': '1.0.0' },
      }),
      pkg('@vuemaildev/button', { name: '@vuemaildev/button' }),
      pkg('@vuemaildev/private', {
        name: '@vuemaildev/private',
        private: true,
      }),
    ];

    const manifest = await buildManifest({
      packages,
      getPublishedVersions: async (name) =>
        name === '@vuemaildev/components' ? ['1.0.0'] : [],
    });

    expect(manifest.map((entry) => entry.name)).toEqual(['@vuemaildev/button']);
  });

  it('records in-set dependencies so dependents can be skipped', async () => {
    const manifest = await buildManifest({
      packages: [
        pkg('@vuemaildev/components', {
          name: '@vuemaildev/components',
          dependencies: {
            '@vuemaildev/button': '1.0.0',
            vue: '3.5.0',
          },
        }),
        pkg('@vuemaildev/button', { name: '@vuemaildev/button' }),
      ],
      getPublishedVersions: async () => [],
    });

    expect(manifest).toMatchObject([
      { name: '@vuemaildev/button', dependsOn: [] },
      { name: '@vuemaildev/components', dependsOn: ['@vuemaildev/button'] },
    ]);
  });

  it('derives the dist-tag from the version', async () => {
    const manifest = await buildManifest({
      packages: [
        pkg('@vuemaildev/button', {
          name: '@vuemaildev/button',
          version: '1.0.0-canary.3',
        }),
        pkg('@vuemaildev/render', {
          name: '@vuemaildev/render',
          version: '2.0.0',
        }),
      ],
      getPublishedVersions: async () => [],
    });

    const tags = Object.fromEntries(
      manifest.map((entry) => [entry.name, entry.distTag]),
    );
    expect(tags['@vuemaildev/button']).toBe('canary');
    expect(tags['@vuemaildev/render']).toBe('latest');
  });
});

describe('getChangelogEntry', () => {
  const changelog = `# @vuemaildev/render

## 0.2.0

### Minor Changes

- abc1234: Add a thing

## 0.1.1

### Patch Changes

- def5678: Fix a thing

## 0.1.0

Initial release.
`;

  it('extracts only the section of the requested version', () => {
    const entry = getChangelogEntry(changelog, '0.2.0');
    expect(entry.found).toBe(true);
    expect(entry.content).toContain('Add a thing');
    expect(entry.content).not.toContain('Fix a thing');
    expect(entry.content).not.toContain('Initial release.');
  });

  it('extracts the last section of the file', () => {
    const entry = getChangelogEntry(changelog, '0.1.0');
    expect(entry.found).toBe(true);
    expect(entry.content.trim()).toBe('Initial release.');
  });

  it('reports a version that is not in the changelog', () => {
    expect(getChangelogEntry(changelog, '9.9.9').found).toBe(false);
  });
});
