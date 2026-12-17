import React, { useEffect } from 'react';
import {
  buildCanonicalUrl,
  buildOrganizationSchema,
  formatSeoTitle,
  type SeoMetadataInput,
} from '../lib/seo';
import { useBranding } from '../context/BrandingContext';
import { STUDIO_MEDIA, normalizePublicMediaUrl } from '../lib/siteConfig';

export interface SeoHeadProps extends SeoMetadataInput {
  schema?: Record<string, any> | Array<Record<string, any>>;
  schemas?: Record<string, any> | Array<Record<string, any>>;
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  keywords = [],
  canonicalPath,
  ogType = 'website',
  ogImage = STUDIO_MEDIA.kitchenFridge,
  noindex = false,
  schema,
  schemas,
}) => {
  const branding = useBranding();

  useEffect(() => {
    const siteTitle = branding.storeName || 'فروشگاه لوازم خانگی نودهی';
    const fullTitle = formatSeoTitle(title, siteTitle);
    const canonical = buildCanonicalUrl(canonicalPath);
    const normalizedOgImage = normalizePublicMediaUrl(ogImage) || STUDIO_MEDIA.kitchenFridge;
    const defaultKeywords = [
      'فروشگاه لوازم خانگی نودهی',
      'خرید لوازم خانگی',
      'یخچال ساید بای ساید',
      'ماشین لباسشویی اینورتر',
      'ماشین ظرفشویی بوش',
      'تلویزیون هوشمند 4K',
      'کولر گازی اینورتر',
      'بررسی مشخصات لوازم خانگی',
    ];
    const extraKw = Array.isArray(keywords)
      ? keywords
      : typeof keywords === 'string'
      ? keywords.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const mergedKeywords = Array.from(new Set([...extraKw, ...defaultKeywords])).join('، ');

    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', mergedKeywords);
    upsertMeta(
      'name',
      'robots',
      noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    // OpenGraph
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:site_name', siteTitle);
    upsertMeta('property', 'og:locale', 'fa_IR');
    upsertMeta('property', 'og:image', normalizedOgImage);

    // Twitter Cards
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', normalizedOgImage);

    // Canonical URL
    upsertCanonical(canonical);

    // JSON-LD Structured Data
    const orgSchema = buildOrganizationSchema({
      storeName: branding.storeName,
      brandName: branding.brandName,
      phone: branding.supportPhone,
      mobilePhone: branding.mobilePhone,
      email: branding.email,
      address: branding.address,
      workingHours: branding.workingHours,
      logoUrl: branding.logoUrl,
    });

    const inputSchemas = schemas ?? schema;
    const schemasToInject = [
      orgSchema,
      ...(Array.isArray(inputSchemas) ? inputSchemas : inputSchemas ? [inputSchemas] : []),
    ];

    let scriptEl = document.getElementById('nodehi-jsonld-schema') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'nodehi-jsonld-schema';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(schemasToInject);
  }, [
    title,
    description,
    keywords,
    canonicalPath,
    ogType,
    ogImage,
    noindex,
    schema,
    schemas,
    branding.storeName,
    branding.brandName,
    branding.supportPhone,
    branding.mobilePhone,
    branding.email,
    branding.address,
    branding.workingHours,
    branding.logoUrl,
  ]);

  return null;
};
