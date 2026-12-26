import { describe, expect, it } from 'vitest';
import { ContentProblemCode } from 'modules/api/constants';

describe('createErrorOf()', async () => {
  const { default: createErrorOf } = await import('.');

  it('should tell what to do about the part with a path, and nothing of others', () => {
    const errorOf = createErrorOf([
      { path: 'text', code: ContentProblemCode.Missing },
      { path: 'title', code: ContentProblemCode.Missing },
    ]);

    expect(errorOf('title')).toBe('กรอกชื่อ');
    expect(errorOf('topicId')).toBeUndefined();
  });
});
