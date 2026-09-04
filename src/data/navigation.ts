export interface NavItem {
  /** Route path, written with a trailing slash to match `trailingSlash: 'always'`. */
  href: string;
  label: string;
}

/**
 * The primary navigation set. Every Marketing_Page and the Blog_Index appear here, which
 * is what makes the header link set (Requirement 1.3) a property of the data rather than
 * of the markup.
 */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/services/', label: 'Services' },
  { href: '/process/', label: 'Process' },
  { href: '/about/', label: 'About' },
  { href: '/blog/', label: 'Insights' },
  { href: '/contact/', label: 'Contact' },
];
