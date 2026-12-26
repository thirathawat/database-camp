import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { LessonActivity } from 'modules/admin/types';
import { ExerciseKind } from 'modules/api/constants';

describe('<ActivityList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: ActivityList } = await import('.');

  const activity: LessonActivity = {
    id: 'match',
    title: 'Match',
    story: '',
    prompt: '',
    points: 20,
    exercise: { kind: ExerciseKind.Matching, pairs: [], decoys: [] },
    hints: [],
  };
  const Opened = () => <p>เปิด {useParams().activityId}</p>;
  const renderList = (activities: LessonActivity[], errorMessage?: string) =>
    render(
      <MemoryRouter initialEntries={['/admin/lessons/keys']}>
        <Routes>
          <Route
            path="/admin/lessons/keys"
            element={
              <ActivityList
                lessonId="keys"
                activities={activities}
                errorMessage={errorMessage}
                onChange={onChangeSpy}
              />
            }
          />
          <Route
            path="/admin/lessons/keys/activities/:activityId"
            element={<Opened />}
          />
        </Routes>
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to each activity and say what it is', () => {
        renderList([
          activity,
          { ...activity, id: 'new', title: ' ', exercise: null },
        ]);

        expect(
          screen
            .getAllByRole('link')
            .map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
          ['1. Match จับคู่ · 20 แต้ม', '/admin/lessons/keys/activities/match'],
          [
            '2. กิจกรรมที่ยังไม่มีชื่อ ยังไม่เลือกชนิด · 20 แต้ม',
            '/admin/lessons/keys/activities/new',
          ],
        ]);
      });

      it('should say when a new order counts', () => {
        renderList([activity, { ...activity, id: 'other' }]);

        expect(screen.getByText('ลำดับใหม่มีผลเมื่อบันทึกบทเรียน')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should add an empty activity with an ID of its own and open it', async () => {
        renderList([activity]);

        await userEvent.click(
          screen.getByRole('button', { name: 'เพิ่มกิจกรรม' }),
        );

        const id = expect.stringMatching(/^[0-9a-f]{32}$/) as string;
        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          activity,
          {
            id,
            title: '',
            story: '',
            prompt: '',
            points: 10,
            exercise: null,
            hints: [],
          },
        ]);
        expect(await screen.findByText(/^เปิด [0-9a-f]{32}$/)).toBeDefined();
      });
    });
  });

  describe('there is none', () => {
    describe('display', () => {
      it('should say so and tell the problem at the button', () => {
        renderList([], 'เพิ่มอย่างน้อยหนึ่งกิจกรรม');

        expect(screen.getByText('ยังไม่มีกิจกรรม')).toBeDefined();
        expect(screen.queryByText(/ลำดับใหม่/)).toBeNull();
        expect(
          screen.getByRole('button', {
            description: 'เพิ่มอย่างน้อยหนึ่งกิจกรรม',
          }),
        ).toBeDefined();
      });
    });
  });
});
