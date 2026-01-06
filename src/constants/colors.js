/**
 * Brand Colors
 *
 * Use Tailwind classes when possible (bg-brand, text-brand, border-brand, etc.)
 * Import these constants only for inline styles or non-Tailwind contexts.
 *
 * @example
 * // Tailwind (preferred)
 * <button className="bg-brand hover:bg-brand-600">Click</button>
 *
 * // Inline styles (when Tailwind isn't available)
 * import { BRAND_COLORS } from '../constants/colors';
 * <div style={{ color: BRAND_COLORS.primary }}>Text</div>
 */

export const BRAND_COLORS = {
  primary: '#E83F24',
  primaryHover: '#D1381F',
  primaryLight: '#FEF2F0',

  // Full color scale
  50: '#FEF2F0',
  100: '#FDE5E1',
  200: '#FBCBC3',
  300: '#F8A295',
  400: '#F47967',
  500: '#E83F24',
  600: '#D1381F',
  700: '#B0301A',
  800: '#8F2715',
  900: '#6E1E10',
};

export default BRAND_COLORS;
