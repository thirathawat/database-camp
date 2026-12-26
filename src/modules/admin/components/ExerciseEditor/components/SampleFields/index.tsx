import { useState } from 'react';
import DiagramEditor from 'modules/admin/components/DiagramEditor';
import type { AuthoredDiagrams } from 'modules/admin/components/DiagramEditor/types';
import formStyles from 'modules/admin/styles/form.module.css';
import toPictureDiagram from 'modules/admin/utils/toPictureDiagram';
import DiagramPicture from 'modules/exercise/components/DiagramPicture';
import * as locales from './locales';
import styles from './styles.module.css';
import type { SampleFieldsProps } from './types';

/** A diagram to review that no learner drew. */
export default function SampleFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: SampleFieldsProps) {
  // Only the start: from then on the browser folds and unfolds it.
  const [isNew] = useState(part.diagram.tables.every((table) => !table.name));

  const handleDiagramChange = ({ solution }: AuthoredDiagrams) => {
    onChange({ ...part, diagram: solution });
  };

  return (
    <>
      <h3>{name}</h3>
      <details open={isNew}>
        <summary className={styles.summary}>{locales.partsOf(name)}</summary>
        <div className={formStyles.form}>
          <DiagramEditor
            path={`${path}.diagram`}
            solution={part.diagram}
            onChange={handleDiagramChange}
            errorOf={errorOf}
          />
        </div>
      </details>
      <DiagramPicture diagram={toPictureDiagram(part.diagram)} />
    </>
  );
}
