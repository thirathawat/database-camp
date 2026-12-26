import { useRef } from 'react';
import { generatePath } from 'react-router';
import { Role } from 'modules/api/constants';
import * as locales from 'modules/root/locales';
import NavigationLink from 'modules/root/components/NavigationLink';
import { ADMIN_NAVIGATION_ITEM, NAVIGATION_ITEMS } from './constants';
import useNavigationHeightProperty from './hooks/useNavigationHeightProperty';
import useRevealFocus from './hooks/useRevealFocus';
import styles from './styles.module.css';
import type { MainNavigationProps } from './types';

export default function MainNavigation({ account }: MainNavigationProps) {
  const navigationRef = useRef<HTMLElement>(null);
  useNavigationHeightProperty(navigationRef);
  useRevealFocus(navigationRef);

  const isAdmin = account.role === Role.Admin;
  const items = isAdmin
    ? [...NAVIGATION_ITEMS, ADMIN_NAVIGATION_ITEM]
    : NAVIGATION_ITEMS;

  return (
    <nav
      className={`${styles.navigation} ${isAdmin ? styles.admin : ''}`}
      ref={navigationRef}
      aria-label={locales.MAIN_NAVIGATION}
    >
      {items.map(({ label, path, Icon, childPaths }) => (
        <NavigationLink
          key={path}
          label={label}
          address={generatePath<string>(path, { learnerId: account.id })}
          Icon={Icon}
          childPaths={childPaths}
        />
      ))}
    </nav>
  );
}
