import MarkdownField from 'modules/admin/components/MarkdownField';
import TopicSelect from 'modules/admin/components/TopicSelect';
import * as adminLocales from 'modules/admin/locales';
import * as locales from './locales';
import type { QuestionFieldsProps } from './types';

/** What learners read in a question, apart from the exercise. */
export default function QuestionFields({
  path,
  value,
  topics,
  onChange,
  errorOf,
}: QuestionFieldsProps) {
  const handleTopicChange = (topicId: string) => {
    onChange({ ...value, topicId });
  };
  const handleStoryChange = (story: string) => onChange({ ...value, story });
  const handlePromptChange = (prompt: string) => onChange({ ...value, prompt });

  return (
    <>
      {topics && (
        <TopicSelect
          name={`${path}.topicId`}
          topics={topics}
          rule={locales.TOPIC_RULE}
          errorMessage={errorOf(`${path}.topicId`)}
          value={value.topicId}
          onChange={handleTopicChange}
        />
      )}
      <MarkdownField
        label={adminLocales.STORY}
        isOptional
        name={`${path}.story`}
        rule={adminLocales.STORY_RULE}
        errorMessage={errorOf(`${path}.story`)}
        value={value.story}
        onChange={handleStoryChange}
      />
      <MarkdownField
        label={adminLocales.PROMPT}
        name={`${path}.prompt`}
        rule={locales.PROMPT_RULE}
        errorMessage={errorOf(`${path}.prompt`)}
        value={value.prompt}
        onChange={handlePromptChange}
      />
    </>
  );
}
