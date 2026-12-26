import { generatePath, useNavigate } from 'react-router';
import createId from 'common/utils/createId';
import AddPartButton from 'modules/admin/components/AddPartButton';
import PartLinks from 'modules/admin/components/PartLinks';
import * as adminLocales from 'modules/admin/locales';
import { EXERCISE_KIND_MAPPER } from 'modules/admin/mappers';
import type { ExamQuestion } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { QuestionListProps } from './types';

/** The questions of an exam, each edited on a page of its own. */
export default function QuestionList({
  examId,
  kind,
  topics,
  questions,
  errorMessage,
  onChange,
}: QuestionListProps) {
  const navigate = useNavigate();
  const toPage = (questionId: string) =>
    generatePath(SitePath.AdminQuestion, { examId, questionId });
  const describe = ({ exercise, topicId }: ExamQuestion) => {
    const exerciseKind = exercise
      ? EXERCISE_KIND_MAPPER[exercise.kind]
      : locales.KIND_MISSING;
    const topic = topics.find(({ id }) => id === topicId);
    return kind === ExamKind.Placement
      ? locales.withTopic(
          exerciseKind,
          topic?.content.title ?? locales.TOPIC_MISSING,
        )
      : exerciseKind;
  };

  const parts = questions.map((question) => ({
    id: question.id,
    title: question.prompt.trim().split('\n')[0] || locales.NO_PROMPT,
    detail: describe(question),
    to: toPage(question.id),
    question,
  }));

  const handleReorder = (reordered: typeof parts) => {
    onChange(reordered.map(({ question }) => question));
  };
  const handleAdd = () => {
    const id = createId();
    onChange([
      ...questions,
      { id, topicId: '', story: '', prompt: '', exercise: null },
    ]);
    void navigate(toPage(id));
  };

  return (
    <>
      {questions.length === 0 && <p>{locales.EMPTY}</p>}
      {questions.length > 1 && <p>{locales.ORDER_NOTE}</p>}
      <PartLinks
        parts={parts}
        nameOf={adminLocales.questionAt}
        onReorder={handleReorder}
      />
      <AddPartButton
        path="questions"
        errorMessage={errorMessage}
        onClick={handleAdd}
      >
        {locales.ADD}
      </AddPartButton>
    </>
  );
}
