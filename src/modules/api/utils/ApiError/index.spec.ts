import { describe, expect, it } from 'vitest';
import { RefusalCode } from 'modules/api/constants';

describe('ApiError', async () => {
  const { default: ApiError } = await import('.');

  describe('attribute', () => {
    it('should carry the problem and name its code in the message', () => {
      const problem = { code: RefusalCode.AnswerUnfit, questionId: 'entity' };

      const error = new ApiError(problem);

      expect(error).toBeInstanceOf(Error);
      expect(error.name).toBe('ApiError');
      expect(error.message).toBe('ANSWER_UNFIT');
      expect(error.problem).toBe(problem);
    });
  });
});
