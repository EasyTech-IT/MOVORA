import { MetadataRoute } from 'next';
import { DEMO_PROVIDERS } from '@/lib/demo-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://movora.de';
  const now = new Date();

  const routes = ['', '/entdecken', ...DEMO_PROVIDERS.map((provider) => `/anbieter/${provider.slug}`)];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));
}