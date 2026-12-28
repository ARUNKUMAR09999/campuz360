export interface CampusLoaderClickLike {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

export interface CampusLoaderAnchorLike {
  href: string;
  target: string;
  hasAttribute(name: string): boolean;
  getAttribute(name: string): string | null;
}

export interface CampusLoaderLocationLike {
  href: string;
  origin: string;
}

export function shouldShowCampusLoaderForClick(
  event: CampusLoaderClickLike,
  anchor: CampusLoaderAnchorLike,
  location: CampusLoaderLocationLike,
): boolean {
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== '_self') return false;
  if (anchor.hasAttribute('download')) return false;

  const hrefAttr = anchor.getAttribute('href');
  if (!hrefAttr || hrefAttr.startsWith('#')) return false;
  if (/^(mailto:|tel:|javascript:)/i.test(hrefAttr)) return false;

  let next: URL;
  try {
    next = new URL(anchor.href, location.href);
  } catch {
    return false;
  }

  if (next.origin !== location.origin) return false;

  const current = new URL(location.href);
  return next.pathname !== current.pathname || next.search !== current.search;
}
