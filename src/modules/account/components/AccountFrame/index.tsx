import Panel from 'common/components/Panel';
import styles from './styles.module.css';
import type { AccountFrameProps } from './types';

/** The narrow column of registering and signing in. */
export default function AccountFrame({ title, children }: AccountFrameProps) {
  return (
    <div className={styles.frame}>
      <h1>{title}</h1>
      <Panel className={styles.panel}>{children}</Panel>
    </div>
  );
}
