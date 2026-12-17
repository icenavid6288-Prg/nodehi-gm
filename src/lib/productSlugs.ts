/**
 * Single canonical product slug registry and legacy/alias redirect mapping.
 * Ensures card hrefs, click routing, sitemap entries, canonical/OG tags, and direct refreshes
 * always converge on the exact canonical product slug.
 */

export const LEGACY_PRODUCT_SLUG_ALIASES: Record<string, string> = {
  'lg-washer-f4v5': 'lg-washing-machine-f4v5-8kg',
  'lg-f4v5': 'lg-washing-machine-f4v5-8kg',
  'bosch-washer-waw32560': 'bosch-washing-machine-waw32560-9kg',
  'bosch-waw32560': 'bosch-washing-machine-waw32560-9kg',
  'daewoo-washer-dwk-8540': 'daewoo-washing-machine-dwk-8540-8kg',
  'samsung-rs68': 'samsung-side-by-side-rs68-30ft',
  'samsung-side-by-side-rs68': 'samsung-side-by-side-rs68-30ft',
  'lg-gr-b404': 'lg-twin-refrigerator-gr-b404',
  'snowa-sn8-2261': 'snowa-side-by-side-sn8-2261',
  'bosch-sms8yci01': 'bosch-dishwasher-sms8yci01-14place',
  'lg-dfb512': 'lg-dishwasher-dfb512-14place',
  'sony-65x85l': 'sony-smart-tv-65x85l-4k',
  'samsung-55cu8000': 'samsung-smart-tv-55cu8000-4k',
  'lg-artcool-24000': 'lg-air-conditioner-artcool-24000',
  'samsung-windfree-18000': 'samsung-air-conditioner-windfree-18000',
  'philips-fc9174': 'philips-vacuum-cleaner-fc9174',
  'bosch-bgl8goldir': 'bosch-vacuum-cleaner-bgl8goldir',
  'philips-hd9270': 'philips-airfryer-hd9270-xl',
  'delonghi-ec685': 'delonghi-espresso-machine-dedica-ec685',
};

export function resolveCanonicalProductSlug(rawSlug?: string | null): string {
  const clean = String(rawSlug || '').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  return LEGACY_PRODUCT_SLUG_ALIASES[lower] || clean;
}

export function isLegacyProductSlug(rawSlug?: string | null): boolean {
  const clean = String(rawSlug || '').trim();
  if (!clean) return false;
  const resolved = resolveCanonicalProductSlug(clean);
  return resolved !== clean;
}

export function getCanonicalProductPath(productOrSlug: string | { slug?: string | null }): string {
  const rawSlug = typeof productOrSlug === 'string' ? productOrSlug : productOrSlug?.slug;
  const canonical = resolveCanonicalProductSlug(rawSlug);
  return `/product/${encodeURIComponent(canonical)}`;
}
