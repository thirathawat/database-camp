import { describe, expect, it } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';

describe('isOutcomeUnknown()', async () => {
  const { default: isOutcomeUnknown } = await import('.');

  it.each([
    LocalProblemCode.NoReply,
    LocalProblemCode.ReplyUnreadable,
    RefusalCode.Unexpected,
  ])('should tell that a change may have been made after %s', (code) => {
    expect(isOutcomeUnknown({ code })).toBe(true);
  });

  it.each([RefusalCode.RevisionChanged, RefusalCode.ContentIncomplete])(
    'should tell that nothing was changed after %s',
    (code) => {
      expect(isOutcomeUnknown({ code })).toBe(false);
    },
  );
});
