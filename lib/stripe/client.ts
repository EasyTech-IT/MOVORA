/**
 * MOVORA Stripe Architecture (Phase 11)
 * 
 * Rules:
 * - Server-side only.
 * - Test mode only until explicit production launch.
 * - Score protection: A company can NEVER buy a higher MOVORA score.
 *   Payment only unlocks verified profile badges, extended analytics, and team seats.
 */

export const STRIPE_PLANS = {
  FREE: {
    id: 'free',
    name: 'Basis-Profil',
    priceEur: 0,
    features: ['Basis-Unternehmensprofil', 'Fahrgastbewertungen einsehen'],
  },
  VERIFIED: {
    id: 'verified',
    name: 'Verifiziertes Unternehmensprofil',
    priceEur: 49,
    priceIdTest: 'price_test_verified_monthly',
    features: ['Offizielles Verifiziert-Häkchen', 'Auf Fahrgastbewertungen antworten', 'Unternehmensdaten pflegen', '1 Teammitglied'],
  },
  PREMIUM_ANALYTICS: {
    id: 'premium_analytics',
    name: 'Qualitäts- & Analyse-Suite',
    priceEur: 199,
    priceIdTest: 'price_test_analytics_monthly',
    features: ['Alles aus Verifiziert', 'Detaillierte Pünktlichkeits- & Ausfallanalysen', 'Benchmark-Vergleich zur Branche', 'Unbegrenzte Teammitglieder', 'API-Export'],
  },
};

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}
