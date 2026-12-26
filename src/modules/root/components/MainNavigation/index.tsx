import { useRef } from 'react';
import { generatePath } from 'react-router';
import * as locales from 'modules/root/locales';
import NavigationLink from 'modules/root/components/NavigationLink';
import { NAVIGATION_ITEMS } from './constants';
import useNavigationHeightProperty from './hooks/useNavigationHeightProperty';
import useRevealFocus from './hooks/useRevealFocus';
import styles from './styles.module.css';
import type { MainNavigationProps } from './types';

export default function MainNavigation({ learnerId }: MainNavigationProps) {
  const navigationRef = useRef<HTMLElement>(null);
  useNavigationHeightProperty(navigationRef);
  useRevealFocus(navigationRef);

  return (
    <nav
      className={styles.navigation}
      ref={navigationRef}
      aria-label={locales.MAIN_NAVIGATION}
    >
      {NAVIGATION_ITEMS.map(({ label, path, Icon, childPaths }) => (
        <NavigationLink
          key={path}
          label={label}
          address={generatePath<string>(path, { learnerId })}
          Icon={Icon}
          childPaths={childPaths}
        />
      ))}
    </nav>
  );
}
