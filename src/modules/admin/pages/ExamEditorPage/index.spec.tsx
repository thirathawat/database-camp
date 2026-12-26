import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import {
  ExamKind,
  LocalProblemCode,
  ResourceStatus,
} from 'modules/api/constants';
import type {
  Resource,
  UseResourceParams,
} from 'modules/api/hooks/useResource/types';
import type { ExamEditorProps } from './components/ExamEditor/types';

describe('<ExamEditorPage />', async () => {
  const fetchDocumentSpy = vi.fn();
  const fetchDocumentsSpy = vi.fn();
  const useResourceSpy =
    vi.fn<
      (params: UseResourceParams<ExamEditorProps>) => Resource<ExamEditorProps>
    >();
  vi.doMock('modules/api/hooks/useResource', () => ({
    default: useResourceSpy,
  }));
  vi.doMock('modules/api/services/fetchDocument', () => ({
    default: fetchDocumentSpy,
  }));
  vi.doMock('modules/api/services/fetchDocuments', () => ({
    default: fetchDocumentsSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));
  vi.doMock('./components/ExamEditor', () => ({
    default: ({ exam }: ExamEditorProps) => <p>แก้ {exam.id}</p>,
  }));

  const { default: ExamEditorPage } = await import('.');

  const exam = {
    id: 'final',
    revision: 1,
    isPublished: false,
    content: {
      kind: ExamKind.Final,
      topicId: '',
      title: 'Final',
      instruction: '',
      badge: { name: '' },
      questions: [],
    },
  };
  const renderPage = () =>
    render(
      <MemoryRouter initialEntries={['/admin/exams/final']}>
        <Routes>
          <Route path="/admin/exams/:examId" element={<ExamEditorPage />} />
        </Routes>
      </MemoryRouter>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should load the exam of the address and the topics', async () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Ready,
          isReloading: false,
          data: { exam, topics: [] },
          reload: vi.fn(),
        });
        fetchDocumentSpy.mockResolvedValue(exam);
        fetchDocumentsSpy.mockResolvedValue([{ id: 'design' }]);
        renderPage();
        const { signal } = new AbortController();

        const loaded = await useResourceSpy.mock.calls[0]?.[0].load(signal);

        expect(screen.getByText('แก้ final')).toBeDefined();
        expect(useResourceSpy.mock.calls[0]?.[0].key).toBe('final');
        expect(fetchDocumentSpy).toHaveBeenCalledExactlyOnceWith({
          collection: 'exams',
          documentId: 'final',
          signal,
        });
        expect(loaded).toEqual({ exam, topics: [{ id: 'design' }] });
      });
    });
  });

  describe('exam is loading', () => {
    describe('display', () => {
      it('should leave the title to the exam', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.Loading });

        renderPage();

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(screen.queryByRole('heading')).toBeNull();
      });
    });
  });

  describe('exam is not there', () => {
    describe('display', () => {
      it('should say so in the title', () => {
        useResourceSpy.mockReturnValue({ status: ResourceStatus.NotFound });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('ไม่มีแบบทดสอบนี้แล้ว');
        expect(
          screen
            .getByRole('link', { name: 'กลับไปจัดการเนื้อหา' })
            .getAttribute('href'),
        ).toBe('/admin');
      });
    });
  });

  describe('loading failed', () => {
    describe('display', () => {
      it('should say so below a title', () => {
        useResourceSpy.mockReturnValue({
          status: ResourceStatus.Failed,
          problem: { code: LocalProblemCode.NoReply },
          reload: vi.fn(),
          isReloading: false,
        });

        renderPage();

        expect(screen.getByRole('heading').textContent).toBe('แก้ไขแบบทดสอบ');
        expect(screen.getByRole('alert').textContent).toContain(
          'โหลดแบบทดสอบไม่สำเร็จ',
        );
      });
    });
  });
});
