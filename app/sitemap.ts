import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://movora.de';
  const now = new Date();

  const routes = [
    '',
    '/anbieter',
    '/entdecken',
    '/mobilitaet/bahn',
    '/mobilitaet/bus',
    '/mobilitaet/taxi',
    '/anbieter-vergleich',
    '/score',
    '/bewertungen',
    '/fuer-unternehmen',
    '/pricing',
    '/ueber-uns',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
