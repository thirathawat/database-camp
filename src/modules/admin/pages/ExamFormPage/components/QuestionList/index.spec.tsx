import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ExamKind, ExerciseKind } from 'modules/api/constants';
import type { QuestionListProps } from './types';

describe('<QuestionList />', async () => {
  const onChangeSpy = vi.fn();

  const { default: QuestionList } = await import('.');

  const question = {
    id: 'terms',
    topicId: '',
    story: '',
    prompt: 'Pair **these**\nwords',
    exercise: { kind: ExerciseKind.Matching as const, pairs: [], decoys: [] },
  };
  const topics = [
    {
      id: 'design',
      revision: 1,
      isPublished: false,
      content: { title: 'Design', summary: '', position: 1 },
    },
  ];
  const Opened = () => <p>เปิด {useParams().questionId}</p>;
  const renderList = (props: Partial<QuestionListProps>) =>
    render(
      <MemoryRouter initialEntries={['/admin/exams/final']}>
        <Routes>
          <Route
            path="/admin/exams/final"
            element={
              <QuestionList
                examId="final"
                kind={ExamKind.Final}
                topics={topics}
                questions={[question]}
                onChange={onChangeSpy}
                {...props}
              />
            }
          />
          <Route
            path="/admin/exams/final/questions/:questionId"
            element={<Opened />}
          />
        </Routes>
      </MemoryRouter>,
    );
  const links = () =>
    screen
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to each question by its first line and say its kind', () => {
        renderList({
          questions: [
            question,
            { ...question, id: 'new', prompt: ' ', exercise: null },
          ],
        });

        expect(links()).toEqual([
          ['1. Pair **these** จับคู่', '/admin/exams/final/questions/terms'],
          [
            '2. คำถามที่ยังไม่มีข้อความ ยังไม่เลือกชนิด',
            '/admin/exams/final/questions/new',
          ],
        ]);
        expect(screen.getByText('ลำดับใหม่มีผลเมื่อบันทึกแบบทดสอบ')).toBeDefined();
      });
    });

    describe('event', () => {
      it('should add an empty question with an ID of its own and open it', async () => {
        renderList({});

        await userEvent.click(screen.getByRole('button', { name: 'เพิ่มคำถาม' }));

        const id = expect.stringMatching(/^[0-9a-f]{32}$/) as string;
        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith([
          question,
          { id, topicId: '', story: '', prompt: '', exercise: null },
        ]);
        expect(await screen.findByText(/^เปิด [0-9a-f]{32}$/)).toBeDefined();
      });
    });
  });

  describe('it is a placement test', () => {
    describe('display', () => {
      it('should tell the topic of each question', () => {
        renderList({
          kind: ExamKind.Placement,
          questions: [
            { ...question, topicId: 'design' },
            { ...question, id: 'lost', topicId: 'gone' },
          ],
        });

        expect(links().map(([text]) => text)).toEqual([
          '1. Pair **these** จับคู่ · Design',
          '2. Pair **these** จับคู่ · ยังไม่เลือกหัวข้อ',
        ]);
      });
    });
  });

  describe('there is none', () => {
    describe('display', () => {
      it('should say so and tell the problem at the button', () => {
        renderList({ questions: [], errorMessage: 'เพิ่มอย่างน้อยหนึ่งคำถาม' });

        expect(screen.getByText('ยังไม่มีคำถาม')).toBeDefined();
        expect(screen.queryByText(/ลำดับใหม่/)).toBeNull();
        expect(
          screen.getByRole('button', { description: 'เพิ่มอย่างน้อยหนึ่งคำถาม' }),
        ).toBeDefined();
      });
    });
  });
});
