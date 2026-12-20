import { RoleName } from '../core/models';

export interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: RoleName[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAVIGATION: NavGroup[] = [
  {
    label: 'NAV.MAIN',
    items: [{ label: 'NAV.DASHBOARD', icon: 'bi-speedometer2', route: '/dashboard' }]
  },
  {
    label: 'NAV.FLEET',
    items: [
      { label: 'NAV.VEHICLES', icon: 'bi-truck', route: '/vehicles', roles: ['MANAGER'] },
      { label: 'NAV.DRIVERS', icon: 'bi-person-vcard', route: '/drivers', roles: ['MANAGER'] }
    ]
  },
  {
    label: 'NAV.SETUP',
    items: [{ label: 'NAV.SETTINGS', icon: 'bi-gear', route: '/settings', roles: ['MANAGER'] }]
  }
];
