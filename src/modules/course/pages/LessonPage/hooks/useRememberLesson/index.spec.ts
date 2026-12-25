import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RefusalCode } from 'modules/api/constants';
import ApiError from 'modules/api/utils/ApiError';

describe('useRememberLesson()', async () => {
  const rememberLessonSpy = vi.fn<(lessonId: string) => Promise<void>>();
  vi.doMock('modules/api/services/rememberLesson', () => ({
    default: rememberLessonSpy,
  }));

  const { default: useRememberLesson } = await import('.');

  const open = (lessonId: string) =>
    renderHook((id) => useRememberLesson(id), { initialProps: lessonId });

  beforeEach(() => {
    rememberLessonSpy.mockResolvedValue();
  });

  describe('normal behavior', () => {
    it('should remember the lesson once, and again when another opens', () => {
      const { rerender } = open('hotel');

      rerender('hotel');
      expect(rememberLessonSpy).toHaveBeenCalledExactlyOnceWith('hotel');

      rerender('school');
      expect(rememberLessonSpy).toHaveBeenLastCalledWith('school');
      expect(rememberLessonSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('lesson cannot be remembered', () => {
    it('should handle the failure without saying anything', async () => {
      const failure = new ApiError({ code: RefusalCode.NotFound });
      const reply = Promise.reject(failure);
      const catchSpy = vi.spyOn(reply, 'catch');
      rememberLessonSpy.mockReturnValue(reply);

      open('gone');

      expect(catchSpy).toHaveBeenCalledOnce();
      await expect(catchSpy.mock.results[0]?.value).resolves.toBeUndefined();
    });
  });
});
