export const CAMPUS_SIDEBAR_COLLAPSED_KEY = 'campuz360.shell.sidebarCollapsed';

export interface CampusModuleLink {
  path: string;
  name: string;
  emoji: string;
  permission: string;
}

export const CAMPUS_MODULES: CampusModuleLink[] = [
  { path: '/nexus', name: 'Nexus', emoji: '🔐', permission: 'nexus.access' },
  { path: '/flow', name: 'Flow', emoji: '🔄', permission: 'flow.access' },
  { path: '/connect', name: 'Connect', emoji: '📣', permission: 'connect.access' },
  { path: '/sphere', name: 'Sphere', emoji: '🌐', permission: 'sphere.access' },
  { path: '/residence', name: 'Residence', emoji: '🏠', permission: 'residence.access' },
  { path: '/pulse', name: 'Pulse', emoji: '🎟️', permission: 'pulse.access' },
];

export function campusHref(platformHref: string, path: string) {
  const origin = platformHref.replace(/\/$/, '');
  if (origin.startsWith('http')) return path === '/' ? origin : `${origin}${path}`;
  return path;
}

export function isCampusNavActive(currentPath: string | undefined, href: string) {
  if (!currentPath) return false;
  if (href === '/' || href === '') return currentPath === '/';
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

export function readCampusSidebarCollapsed(storage: Pick<Storage, 'getItem'> | null) {
  if (!storage) return false;
  return storage.getItem(CAMPUS_SIDEBAR_COLLAPSED_KEY) === '1';
}

export function applyCampusSidebarCollapsed(
  collapsed: boolean,
  root: HTMLElement | null = typeof document === 'undefined' ? null : document.documentElement,
) {
  root?.setAttribute('data-campus-sidebar', collapsed ? 'collapsed' : 'expanded');
}

export function writeCampusSidebarCollapsed(
  storage: Pick<Storage, 'setItem'> | null,
  collapsed: boolean,
) {
  storage?.setItem(CAMPUS_SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
  applyCampusSidebarCollapsed(collapsed);
}

export const CAMPUS_SIDEBAR_BOOTSTRAP = `(function(){try{var collapsed=localStorage.getItem('${CAMPUS_SIDEBAR_COLLAPSED_KEY}')==='1';document.documentElement.setAttribute('data-campus-sidebar',collapsed?'collapsed':'expanded');}catch(e){}})();`;
