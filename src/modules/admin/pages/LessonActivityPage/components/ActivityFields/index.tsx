import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import MarkdownField from 'modules/admin/components/MarkdownField';
import WholeNumberField from 'modules/admin/components/WholeNumberField';
import * as adminLocales from 'modules/admin/locales';
import * as locales from './locales';
import type { ActivityFieldsProps } from './types';

/** What learners read and win, apart from the exercise and the hints. */
export default function ActivityFields({
  path,
  value,
  onChange,
  errorOf,
}: ActivityFieldsProps) {
  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, title: target.value });
  };
  const handleStoryChange = (story: string) => onChange({ ...value, story });
  const handlePromptChange = (prompt: string) => onChange({ ...value, prompt });
  const handlePointsChange = (points: number) => onChange({ ...value, points });

  return (
    <>
      <TextField
        label={locales.TITLE}
        name={`${path}.title`}
        rule={locales.TITLE_RULE}
        errorMessage={errorOf(`${path}.title`)}
        value={value.title}
        onChange={handleTitleChange}
      />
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
      <WholeNumberField
        label={locales.POINTS}
        name={`${path}.points`}
        rule={locales.POINTS_RULE}
        errorMessage={errorOf(`${path}.points`)}
        value={value.points}
        onChange={handlePointsChange}
      />
    </>
  );
}
