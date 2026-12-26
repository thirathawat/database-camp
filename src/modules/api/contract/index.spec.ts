import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RefusalCode } from 'modules/api/constants';
import { SAMPLES_FOLDER } from 'modules/api/testUtils/constants';
import readSample from 'modules/api/testUtils/readSample';

const SCRIPTS_FOLDERS = ['src/modules/api/services', 'src/modules/api/utils'];

/** Bodies of admin requests that this client does not make yet. */
const ADMIN_SAMPLES = [
  'requests/admin-exam.json',
  'requests/admin-lesson-change.json',
  'requests/admin-lesson.json',
  'requests/admin-publication.json',
  'requests/admin-topic.json',
  'responses/admin-exam.json',
  'responses/admin-lesson.json',
  'responses/admin-topic.json',
];

const specs = SCRIPTS_FOLDERS.flatMap((folder) =>
  readdirSync(folder).map((script) =>
    readFileSync(join(folder, script, 'index.spec.ts'), 'utf8'),
  ),
).join('\n');

describe('shared samples', () => {
  const samples = ['requests', 'responses'].flatMap((folder) =>
    readdirSync(join(SAMPLES_FOLDER, folder))
      .map((file) => `${folder}/${file}`)
      .filter((sample) => !ADMIN_SAMPLES.includes(sample)),
  );

  it.each(samples)('should have a spec that reads %s', (sample) => {
    expect(specs).toContain(`'${sample}'`);
  });

  it('should list every refusal that this client knows', () => {
    expect(
      Object.values(
        readSample('refusal-codes.json') as Record<string, string[]>,
      ).flat(),
    ).toStrictEqual(Object.values(RefusalCode));
  });
});
