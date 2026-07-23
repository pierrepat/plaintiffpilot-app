import type { Viewer } from '@/lib/types';

/**
 * White-label branding.
 *
 * An agency's brand replaces PlaintiffPilot's throughout the app shell — this is
 * the product the agency is actually buying, so a law firm they invite sees the
 * agency, never us. Firm-role users (and agencies that haven't set a brand) get
 * the PlaintiffPilot default.
 *
 * Pure and client-safe on purpose: components resolve colours here without
 * pulling in anything server-only.
 */

export interface Branding {
  /** Wordmark text when there's no logo, e.g. "Whitmore Legal Marketing". */
  label: string;
  /** Public URL of an uploaded logo, or null to render the label as text. */
  logoUrl: string | null;
  /** Brand accent as entered. Used raw only where it sits on the navy sidebar. */
  accent: string;
  /** True when nothing is customised — lets the UI show a gentle nudge. */
  isDefault: boolean;
}

const GOLD = '#ffcc33';

export const DEFAULT_BRANDING: Branding = {
  label: 'PlaintiffPilot',
  logoUrl: null,
  accent: GOLD,
  isDefault: true,
};

/**
 * Resolve the brand for a viewer. Only agencies carry branding; a firm user
 * always gets the default. Called server-side in the app layout, which passes
 * the plain result down to the client shell.
 */
export function resolveBranding(viewer: Viewer): Branding {
  if (viewer.role !== 'agency') return DEFAULT_BRANDING;

  const { agency } = viewer;
  const label = agency.display_name?.trim() || agency.name;
  const logoUrl = agency.logo_url?.trim() || null;
  const accent = normalizeHex(agency.accent_color) ?? GOLD;

  const isDefault = !agency.display_name && !agency.logo_url && !agency.accent_color;

  return { label, logoUrl, accent, isDefault };
}

/* ── Colour helpers ───────────────────────────────────────────────────────── */

/** Accept #rgb / #rrggbb (any case), return #rrggbb lowercase, or null. */
export function normalizeHex(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim().toLowerCase();
  const short = /^#?([0-9a-f]{3})$/.exec(value);
  if (short) {
    const [r, g, b] = short[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  const full = /^#?([0-9a-f]{6})$/.exec(value);
  return full ? `#${full[1]}` : null;
}

function channels(hex: string): [number, number, number] {
  const h = normalizeHex(hex) ?? '#000000';
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}

/** WCAG relative luminance, 0 (black) → 1 (white). */
export function luminance(hex: string): number {
  const srgb = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

/** WCAG contrast ratio between two colours (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Ink colour that stays readable on top of `bg`. */
export function readableInk(bg: string): string {
  return contrastRatio(bg, '#ffffff') >= contrastRatio(bg, '#14162b')
    ? '#ffffff'
    : '#14162b';
}

const NAVY = '#0b004f';

/**
 * The accent as it should appear *on the navy sidebar*.
 *
 * Most brand hues read fine on navy, but a very dark brand colour (near-black,
 * or a navy of their own) would vanish against it. When the accent can't clear a
 * modest contrast bar on navy, fall back to gold rather than render an invisible
 * highlight. This is the same "derive a usable UI colour, keep their real hex
 * for the logo" discipline that kept gold off white backgrounds on the
 * dashboard.
 */
export function accentOnNavy(accent: string): string {
  const hex = normalizeHex(accent);
  if (!hex) return GOLD;
  return contrastRatio(hex, NAVY) >= 2.2 ? hex : GOLD;
}
