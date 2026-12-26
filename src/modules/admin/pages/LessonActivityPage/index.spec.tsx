import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lazy, useState } from 'react';
import {
  createMemoryRouter,
  MemoryRouter,
  Outlet,
  Route,
  RouterProvider,
  Routes,
} from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LessonActivity } from 'modules/admin/types';
import stubLessonEditing from 'modules/admin/testUtils/stubLessonEditing';
import createExercise from 'modules/admin/utils/createExercise';
import { ExerciseKind } from 'modules/api/constants';

describe('<LessonActivityPage />', async () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  const { default: LessonActivityPage } = await import('.');

  const activity = (id: string, title: string): LessonActivity => ({
    id,
    title,
    story: '',
    prompt: 'What fits?',
    points: 10,
    exercise: null,
    hints: [],
  });
  const first = activity('choice', 'Choice');
  const second = activity('match', 'Match');
  const renderPage = (
    activityId: string,
    saved: LessonActivity[] = [first, second],
    draft = saved,
  ) => {
    const editing = stubLessonEditing({
      saved: { activities: saved },
      draft: { activities: draft },
    });
    render(
      <MemoryRouter
        initialEntries={[`/admin/lessons/keys/activities/${activityId}`]}
      >
        <Routes>
          <Route
            path="/admin/lessons/keys"
            element={<Outlet context={editing} />}
          >
            <Route index element={<p>หน้าบทเรียน</p>} />
            <Route
              path="activities/:activityId"
              element={<LessonActivityPage />}
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    return editing.editor;
  };
  const heading = () => screen.getByRole('heading', { level: 1 }).textContent;

  describe('normal behavior', () => {
    describe('display', () => {
      it('should be named as the activity is saved and show the draft', () => {
        renderPage(
          'match',
          [first, second],
          [first, { ...second, title: 'New' }],
        );

        expect(heading()).toBe('Match');
        expect(
          screen.getByRole<HTMLInputElement>('textbox', {
            name: 'ชื่อกิจกรรม',
          }).value,
        ).toBe('New');
      });

      it('should offer only earlier diagrams for a peer review', () => {
        const diagram = createExercise(ExerciseKind.Diagram);
        renderPage('match', [
          { ...first, exercise: diagram },
          { ...second, exercise: createExercise(ExerciseKind.PeerReview) },
          { ...activity('later', 'Later'), exercise: diagram },
        ]);

        expect(
          within(screen.getByRole('combobox', { name: 'แผนภาพที่ใช้เป็นเฉลย' }))
            .getAllByRole<HTMLOptionElement>('option')
            .flatMap(({ value }) => value || []),
        ).toEqual(['choice']);
      });
    });

    describe('event', () => {
      it('should change only this activity', async () => {
        const editor = renderPage('match');

        await userEvent.type(
          screen.getByRole('textbox', { name: 'ชื่อกิจกรรม' }),
          '!',
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          activities: [first, { ...second, title: 'Match!' }],
        });
      });

      it('should set the exercise of this activity', async () => {
        const editor = renderPage('match');

        await userEvent.selectOptions(
          screen.getByRole('combobox', { name: 'ชนิดของแบบฝึกหัด' }),
          ExerciseKind.Matching,
        );

        expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
          ...editor.draft,
          activities: [
            first,
            { ...second, exercise: createExercise(ExerciseKind.Matching) },
          ],
        });
      });

      it('should save the whole lesson', async () => {
        const editor = renderPage('match');

        await userEvent.click(
          screen.getByRole('button', { name: 'บันทึกบทเรียน' }),
        );

        expect(editor.save).toHaveBeenCalledOnce();
      });

      it('should delete the activity after a question and go to the lesson', async () => {
        const editor = renderPage('match');
        await userEvent.click(screen.getByRole('button', { name: 'ลบกิจกรรม' }));
        expect(
          screen.getByRole('dialog', { name: 'ลบกิจกรรม “Match” ไหม' }),
        ).toBeDefined();
        expect(editor.setDraft).not.toHaveBeenCalled();

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบจากบทเรียน' }),
        );

        expect(await screen.findByText('หน้าบทเรียน')).toBeDefined();
        await waitFor(() =>
          expect(editor.setDraft).toHaveBeenCalledExactlyOnceWith({
            ...editor.draft,
            activities: [first],
          }),
        );
      });

      it('should not call it missing while the page of the lesson loads', async () => {
        const Lesson = () => {
          const { editor, ...editing } = stubLessonEditing({
            saved: { activities: [first, second] },
          });
          const [draft, setDraft] = useState(editor.draft);
          return (
            <Outlet
              context={{ ...editing, editor: { ...editor, draft, setDraft } }}
            />
          );
        };
        const SlowPage = lazy(() => new Promise<never>(() => {}));
        const router = createMemoryRouter(
          [
            {
              path: '/admin/lessons/:lessonId',
              element: <Lesson />,
              children: [
                { index: true, element: <SlowPage /> },
                {
                  path: 'activities/:activityId',
                  element: <LessonActivityPage />,
                },
              ],
            },
          ],
          { initialEntries: ['/admin/lessons/keys/activities/match'] },
        );
        render(<RouterProvider router={router} />);
        await userEvent.click(screen.getByRole('button', { name: 'ลบกิจกรรม' }));

        await userEvent.click(
          screen.getByRole('button', { name: 'ลบจากบทเรียน' }),
        );

        await waitFor(() =>
          expect(router.state.location.pathname).toBe('/admin/lessons/keys'),
        );
        expect(screen.queryByText('ไม่มีกิจกรรมนี้แล้ว')).toBeNull();
      });

      it('should show what is typed in one activity only there', async () => {
        const editing = stubLessonEditing({
          saved: { activities: [first, second] },
          draft: {
            activities: [
              { ...first, points: NaN },
              { ...second, points: NaN },
            ],
          },
        });
        const router = createMemoryRouter(
          [
            {
              path: '/admin/lessons/:lessonId',
              element: <Outlet context={editing} />,
              children: [
                {
                  path: 'activities/:activityId',
                  element: <LessonActivityPage />,
                },
              ],
            },
          ],
          { initialEntries: ['/admin/lessons/keys/activities/choice'] },
        );
        render(<RouterProvider router={router} />);
        const points = () =>
          screen.getByRole<HTMLInputElement>('textbox', { name: 'แต้ม' });
        await userEvent.type(points(), 'สิบ');
        expect(points().value).toBe('สิบ');

        await act(() =>
          router.navigate('/admin/lessons/keys/activities/match'),
        );

        expect(points().value).toBe('');
      });

      it('should keep the activity when that is refused', async () => {
        const editor = renderPage('match');
        await userEvent.click(screen.getByRole('button', { name: 'ลบกิจกรรม' }));

        await userEvent.click(screen.getByRole('button', { name: 'ไม่ลบ' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(editor.setDraft).not.toHaveBeenCalled();
      });
    });
  });

  describe('activity is new', () => {
    describe('display', () => {
      it('should say so in the title', () => {
        renderPage('new', [first], [first, activity('new', '')]);

        expect(heading()).toBe('กิจกรรมใหม่');
      });
    });
  });

  describe('activity does not exist', () => {
    describe('display', () => {
      it('should say so', () => {
        renderPage('gone');

        expect(heading()).toBe('ไม่มีกิจกรรมนี้แล้ว');
      });
    });
  });
});
