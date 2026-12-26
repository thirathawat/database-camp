import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import { ContentCollection } from 'modules/api/constants';

describe('<LessonFormPage />', async () => {
  const saveSpy = vi.fn();
  const setDraftSpy = vi.fn();

  const { default: LessonFormPage } = await import('.');

  const content = {
    topicId: 'design',
    title: 'Keys',
    text: '',
    videoUrl: '',
    position: 1,
    activities: [],
  };
  const editing: LessonEditing = {
    editor: {
      collection: ContentCollection.Lessons,
      saved: { id: 'keys', revision: 1, isPublished: true, content },
      draft: { ...content, title: 'All keys' },
      setDraft: setDraftSpy,
      hasChanges: true,
      isSaving: false,
      problems: [],
      refusalCount: 0,
      hasConflict: false,
      save: saveSpy,
      openLatest: vi.fn(),
      remove: vi.fn(),
    },
    topics: [],
    otherLessons: [],
    errorOf: () => undefined,
  };
  const renderPage = (hash = '') =>
    render(
      <MemoryRouter initialEntries={[`/${hash}`]}>
        <Routes>
          <Route element={<Outlet context={editing} />}>
            <Route path="/" element={<LessonFormPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  const title = () =>
    screen.getByRole<HTMLInputElement>('textbox', { name: 'ชื่อบทเรียน' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be named as the lesson is saved and show the draft', () => {
        renderPage();

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'Keys',
        );
        expect(screen.getByText('เผยแพร่แล้ว')).toBeDefined();
        expect(title().value).toBe('All keys');
      });
    });

    describe('event', () => {
      it('should save with the button', async () => {
        renderPage();

        await userEvent.click(
          screen.getByRole('button', { name: 'บันทึกบทเรียน' }),
        );

        expect(saveSpy).toHaveBeenCalledOnce();
      });

      it('should change the draft', async () => {
        renderPage();

        await userEvent.type(title(), 's');

        expect(setDraftSpy).toHaveBeenCalledExactlyOnceWith({
          ...content,
          title: 'All keyss',
        });
      });
    });
  });

  describe('address names a field', () => {
    describe('display', () => {
      it('should go to it', async () => {
        renderPage('#title');

        await vi.waitFor(() => expect(document.activeElement).toBe(title()));
      });
    });
  });
});
