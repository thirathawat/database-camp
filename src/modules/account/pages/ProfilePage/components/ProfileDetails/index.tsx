import Panel from 'common/components/Panel';
import BadgeList from 'modules/account/pages/ProfilePage/components/BadgeList';
import ProfileSummary from 'modules/account/pages/ProfilePage/components/ProfileSummary';
import RenameForm from 'modules/account/pages/ProfilePage/components/RenameForm';
import SignOutButton from 'modules/account/pages/ProfilePage/components/SignOutButton';
import TopicProgressList from 'modules/account/pages/ProfilePage/components/TopicProgressList';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ProfileDetailsProps } from './types';

export default function ProfileDetails({ profile }: ProfileDetailsProps) {
  const session = useSessionContext();
  const account =
    session.status === SessionStatus.SignedIn &&
    session.account.id === profile.id
      ? session.account
      : undefined;
  // NOTE: The own name and points change while the profile stays as loaded.
  const { name, points } = account ?? profile;

  return (
    <>
      <ProfileSummary
        name={name}
        points={points}
        rank={profile.rank}
        joinedAt={profile.joinedAt}
      />
      <BadgeList badges={profile.badges} />
      <TopicProgressList topics={profile.topics} />
      {account && (
        <Panel className={styles.account}>
          <h2>{locales.OWN_ACCOUNT}</h2>
          <RenameForm name={account.name} />
          <SignOutButton />
        </Panel>
      )}
    </>
  );
}
