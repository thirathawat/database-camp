import { describe, expect, it } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';

describe('getProblem()', async () => {
  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: getProblem } = await import('.');

  it('should return the problem of a failed request', () => {
    const problem = { code: LocalProblemCode.NoReply };

    expect(getProblem(new ApiError(problem))).toBe(problem);
  });

  it('should return UNEXPECTED for any other error', () => {
    expect(getProblem(new Error('bug'))).toStrictEqual({
      code: RefusalCode.Unexpected,
    });
  });
});
