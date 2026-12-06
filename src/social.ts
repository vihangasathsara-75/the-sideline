export interface SocialLink {
  /** Visible name, for example "Instagram". */
  label: string;
  /** Absolute URL of a real profile. */
  href: string;
}

/**
 * Footer links. Leave this empty until the owner supplies real handles.
 * An empty list is not rendered.
 */
export const socialLinks: readonly SocialLink[] = [];
