export function isShellNavActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function notificationBellLabel(unreadCount: number) {
  if (unreadCount <= 0) return 'Notifications';
  if (unreadCount === 1) return 'Notifications, 1 unread';
  return `Notifications, ${unreadCount} unread`;
}
