/**
 * Colour themes. Each is a set of the CSS variables in globals.css (keep the two in step;
 * a test checks they match). Every text colour meets WCAG AA contrast on its page.
 * The defaults take their colours from a habesha shawl: Tilet, the woven green border on
 * dark ink, and Netela, the cotton itself. The next five draw on Ethiopian places and days.
 */
export type ThemeScheme = 'dark' | 'light';

export interface ThemeColors {
  bg: string;
  main: string;
  sub: string;
  untyped: string;
  subAlt: string;
  text: string;
  error: string;
  success: string;
}

export interface ThemeDef {
  id: string;
  label: string;
  english: string;
  scheme: ThemeScheme;
  colors: ThemeColors;
}

export const THEMES = [
  { id: 'tilet', label: 'ጥለት', english: 'Tilet', scheme: 'dark', colors: { bg: '#181c22', main: '#4fd1a1', sub: '#a3a9b2', untyped: '#737b86', subAlt: '#222831', text: '#ebe6dc', error: '#ff8f8f', success: '#a7e36a' } },
  { id: 'netela', label: 'ነጠላ', english: 'Netela', scheme: 'light', colors: { bg: '#faf7f1', main: '#0b6e4f', sub: '#59615d', untyped: '#868d89', subAlt: '#eee8dc', text: '#1d2320', error: '#b42318', success: '#4d7c0f' } },
  { id: 'simien', label: 'ሰሜን ተራሮች', english: 'Simien', scheme: 'dark', colors: { bg: '#1c2130', main: '#a9b8ff', sub: '#9aa3b8', untyped: '#6c7590', subAlt: '#252b3d', text: '#e8ebf5', error: '#ff8fa3', success: '#8ee6b0' } },
  { id: 'danakil', label: 'ዳናኪል', english: 'Danakil', scheme: 'dark', colors: { bg: '#1e1c15', main: '#d4e157', sub: '#aaa58f', untyped: '#7d7864', subAlt: '#29261c', text: '#f1eddc', error: '#ff8a65', success: '#9be7a0' } },
  { id: 'lalibela', label: 'ላሊበላ', english: 'Lalibela', scheme: 'light', colors: { bg: '#f7ede8', main: '#8f3b1b', sub: '#6b5249', untyped: '#957c72', subAlt: '#ecdcd3', text: '#2b1914', error: '#c2185b', success: '#2f7a32' } },
  { id: 'tana', label: 'ጣና', english: 'Lake Tana', scheme: 'light', colors: { bg: '#eef5f3', main: '#0f6b62', sub: '#4f625d', untyped: '#7d8f8a', subAlt: '#dceae6', text: '#10221e', error: '#b42318', success: '#3f7d20' } },
  { id: 'meskel', label: 'መስቀል', english: 'Meskel', scheme: 'light', colors: { bg: '#fff9ec', main: '#a34100', sub: '#6a5d43', untyped: '#978a6f', subAlt: '#f6ecd3', text: '#2a2110', error: '#be123c', success: '#3f7d20' } },
  { id: 'midnight', label: 'እኩለ ሌሊት', english: 'Midnight', scheme: 'dark', colors: { bg: '#0f172a', main: '#7dd3fc', sub: '#94a3b8', untyped: '#64748b', subAlt: '#1e293b', text: '#e2e8f0', error: '#fb7185', success: '#4ade80' } },
  { id: 'forest', label: 'ደን', english: 'Forest', scheme: 'dark', colors: { bg: '#1c2a22', main: '#a3e635', sub: '#9db3a6', untyped: '#6f8a7b', subAlt: '#25362c', text: '#e3ece6', error: '#f87171', success: '#86efac' } },
  { id: 'coffee', label: 'ቡና', english: 'Coffee', scheme: 'dark', colors: { bg: '#2b211c', main: '#e0a96d', sub: '#b3a196', untyped: '#8a786d', subAlt: '#382b24', text: '#f0e6dc', error: '#f28b82', success: '#a3d9a5' } },
  { id: 'ocean', label: 'ባሕር', english: 'Ocean', scheme: 'dark', colors: { bg: '#0b2530', main: '#2dd4bf', sub: '#8fb3bf', untyped: '#5f8794', subAlt: '#12323f', text: '#dceff4', error: '#ff8a80', success: '#86efac' } },
  { id: 'contrast', label: 'ከፍተኛ ንፅፅር', english: 'High contrast', scheme: 'dark', colors: { bg: '#000000', main: '#ffd400', sub: '#c7c7c7', untyped: '#9a9a9a', subAlt: '#1a1a1a', text: '#ffffff', error: '#ff6b6b', success: '#5dff8a' } },
  { id: 'paper', label: 'ወረቀት', english: 'Paper', scheme: 'light', colors: { bg: '#f6f1e7', main: '#9a3412', sub: '#6b5e4f', untyped: '#8c7f6f', subAlt: '#e9e1d1', text: '#2a2118', error: '#b42318', success: '#166534' } },
  { id: 'rose', label: 'ጽጌረዳ', english: 'Rose', scheme: 'light', colors: { bg: '#fdf2f4', main: '#be185d', sub: '#6f5a63', untyped: '#93808a', subAlt: '#f6e1e7', text: '#2d1a22', error: '#b91c1c', success: '#15803d' } },
  { id: 'sky', label: 'ሰማይ', english: 'Sky', scheme: 'light', colors: { bg: '#eef6fb', main: '#0b6b9e', sub: '#506372', untyped: '#7a8b98', subAlt: '#dcebf4', text: '#13212b', error: '#b42318', success: '#15803d' } },
  { id: 'dark', label: 'ክላሲክ ጨለማ', english: 'Classic dark', scheme: 'dark', colors: { bg: '#323437', main: '#e2b714', sub: '#9a9da2', untyped: '#7a7d82', subAlt: '#2c2e31', text: '#d1d0c5', error: '#f0848d', success: '#4ade80' } },
  { id: 'light', label: 'ክላሲክ ብሩህ', english: 'Classic light', scheme: 'light', colors: { bg: '#f4f4f5', main: '#8a5d00', sub: '#5f6570', untyped: '#7c828c', subAlt: '#e4e4e7', text: '#1f2328', error: '#b4243a', success: '#15803d' } },
] as const satisfies readonly ThemeDef[];

export type ThemeId = (typeof THEMES)[number]['id'];
/** A theme choice: one theme, or follow the device's light or dark setting. */
export type ThemeChoice = ThemeId | 'system';

export const THEME_IDS: readonly string[] = THEMES.map((t) => t.id);

/** The site's own look: what first-time visitors and "match my device" get. */
export const DEFAULT_DARK: ThemeId = 'tilet';
export const DEFAULT_LIGHT: ThemeId = 'netela';

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.includes(value);
}

export function themeById(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
