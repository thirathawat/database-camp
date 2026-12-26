import Panel from 'common/components/Panel';
import TextList from 'modules/admin/components/TextList';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import * as locales from './locales';
import type { DecoyListProps } from './types';

/** Wrong choices that learners see among the right ones. */
export default function DecoyList({
  path,
  title,
  nameOf = adminLocales.decoyAt,
  addLabel = locales.ADD,
  decoys,
  onChange,
  errorOf,
}: DecoyListProps) {
  return (
    <Panel className={formStyles.form} variant="part">
      <h3>{title}</h3>
      <TextList
        path={path}
        texts={decoys}
        onChange={onChange}
        nameOf={nameOf}
        addLabel={addLabel}
        errorOf={errorOf}
      />
    </Panel>
  );
}
