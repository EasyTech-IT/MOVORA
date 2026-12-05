/**
 * MOVORA Scoring Engine – Methodik v1.0 (freigegeben am 24.11.2026, siehe docs/SCORING_ENGINE.md).
 *
 * Reine, deterministische Funktionen ohne UI-, Datenbank- oder Zeitabhängigkeit:
 * - Community, Operational und Overall Score auf 0–100, getrennt je Kategorie.
 * - Kleine Stichproben werden je Kriterium per Bayesian Shrinkage geglättet.
 * - Fehlende, ungültige oder veraltete Werte werden mit Grund ausgeschlossen, nie als 0 gezählt.
 * - Overall nur, wenn beide Teilscores die Mindestabdeckung erfüllen; keine Ersatzgewichtung.
 * - Ergebnis enthält Methodik-Version, Stichtag, Einzelkriterien, Gewichte und einen Eingabe-Hash.
 */

export type CategoryCode = "train_long" | "train_regional" | "s_bahn" | "bus_long" | "bus_regional" | "city_bus" | "taxi";
export type Component = "community" | "operational";
export type DataStatus = "sufficient" | "limited" | "insufficient" | "stale" | "none";
export type ExclusionReason = "no_data" | "insufficient_reviews" | "stale" | "invalid";

export interface CriterionDefinition {
  code: string;
  label: string;
  component: Component;
  weight: number;
}

export interface CategoryModel {
  criteria: CriterionDefinition[];
  /** Mindestanteil der belegten an den erwarteten Kriteriengewichten je Teilscore (0–1). */
  minCoverage: number;
  /** Mindestanzahl gültiger Bewertungen je Community-Kriterium. */
  minReviewsPerCriterion: number;
  /** Prior der Bayes-Glättung auf der 0–100-Skala und seine Stärke in Bewertungen. */
  priorMean: number;
  priorStrength: number;
  /** Höchstalter eingehender Daten in Tagen, bezogen auf den Stichtag. */
  maxDataAgeDays: number;
}

export interface Methodology {
  version: string;
  status: "draft" | "approved";
  approvedAt: string | null;
  overallWeights: { operational: number; community: number };
  categories: Record<CategoryCode, CategoryModel>;
}

export interface ReviewInput {
  reviewId: string;
  /** Pseudonymer Schlüssel der bewertenden Person, nie die Konto-ID im Klartext. */
  reviewerKey: string;
  /** Kennung der bewerteten Fahrt, falls bekannt; dient der Dublettenerkennung. */
  tripKey?: string | null;
  submittedAt: string;
  /** Bewertungen je Kriteriencode auf der Skala 1–5; fehlende Werte bleiben null. */
  ratings: Record<string, number | null | undefined>;
}

export interface OperationalMeasurement {
  criterion: string;
  /** Anteil zwischen 0 und 1, z. B. pünktliche Fahrten oder Ausfälle. */
  rate: number;
  higherIsBetter: boolean;
  dataPoints: number;
  sourceId: string;
  measuredAt: string;
}

export interface ScoreInput {
  category: CategoryCode;
  /** Stichtag der Berechnung (ISO-Datum). Ersetzt "jetzt" für reproduzierbare Ergebnisse. */
  asOf: string;
  reviews: ReviewInput[];
  measurements: OperationalMeasurement[];
}

export interface CriterionResult {
  code: string;
  label: string;
  component: Component;
  weight: number;
  value: number | null;
  dataPoints: number;
  excludedReason: ExclusionReason | null;
}

export interface ComponentResult {
  score: number | null;
  coverage: number;
  status: DataStatus;
  dataPoints: number;
}

export interface ScoreResult {
  methodologyVersion: string;
  category: CategoryCode;
  asOf: string;
  community: ComponentResult;
  operational: ComponentResult;
  overall: number | null;
  overallStatus: DataStatus;
  isPublishable: boolean;
  reviewCount: number;
  duplicateReviews: number;
  independentSources: number;
  criteria: CriterionResult[];
  weights: { operational: number; community: number };
  inputHash: string;
}

const DAY_MS = 86_400_000;
const round = (value: number) => Math.round(value * 100) / 100;

/** Normiert eine Bewertung von 1–5 auf 0–100. Ungültige Werte ergeben null. */
export function normalizeRating(value: number | null | undefined): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 1 || value > 5) return null;
  return (100 * (value - 1)) / 4;
}

/** Normiert einen Anteil von 0–1 auf 0–100 unter Berücksichtigung der Richtung. */
export function normalizeRate(rate: number, higherIsBetter: boolean): number | null {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) return null;
  return 100 * (higherIsBetter ? rate : 1 - rate);
}

/** Bayesian Shrinkage: (n × Mittelwert + m × Prior) / (n + m). */
export function shrink(mean: number, n: number, priorMean: number, priorStrength: number): number {
  return (n * mean + priorStrength * priorMean) / (n + priorStrength);
}

function isStale(timestamp: string, asOf: string, maxAgeDays: number): boolean {
  const time = Date.parse(timestamp);
  const reference = Date.parse(asOf);
  if (Number.isNaN(time) || Number.isNaN(reference)) return true;
  return reference - time > maxAgeDays * DAY_MS || time > reference + DAY_MS;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value as Record<string, unknown>)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify((value as Record<string, unknown>)[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

/** Zwei FNV-1a-Durchläufe (je 32 Bit) über die kanonische Eingabe; dient der Nachvollziehbarkeit, nicht der Sicherheit. */
export function hashInput(value: unknown): string {
  const text = stableStringify(value);
  let first = 0x811c9dc5;
  let second = 0x01000193;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    first = Math.imul(first ^ code, 16777619) >>> 0;
    second = Math.imul(second ^ code, 2246822519) >>> 0;
  }
  return first.toString(16).padStart(8, "0") + second.toString(16).padStart(8, "0");
}

/** Entfernt Mehrfachbewertungen derselben Person für dieselbe Fahrt bzw. denselben Tag. Die jüngste zählt. */
export function deduplicateReviews(reviews: ReviewInput[]): { unique: ReviewInput[]; duplicates: number } {
  const latest = new Map<string, ReviewInput>();
  for (const review of reviews) {
    const key = `${review.reviewerKey}|${review.tripKey ?? review.submittedAt.slice(0, 10)}`;
    const existing = latest.get(key);
    if (!existing || existing.submittedAt < review.submittedAt || (existing.submittedAt === review.submittedAt && existing.reviewId < review.reviewId)) {
      latest.set(key, review);
    }
  }
  const unique = [...latest.values()].sort((a, b) => a.reviewId.localeCompare(b.reviewId));
  return { unique, duplicates: reviews.length - unique.length };
}

function combine(criteria: CriterionResult[], component: Component, minCoverage: number, sawOnlyStale: boolean): ComponentResult {
  const expected = criteria.filter((criterion) => criterion.component === component);
  const included = expected.filter((criterion) => criterion.value !== null);
  const totalWeight = expected.reduce((sum, criterion) => sum + criterion.weight, 0);
  const includedWeight = included.reduce((sum, criterion) => sum + criterion.weight, 0);
  const coverage = totalWeight > 0 ? includedWeight / totalWeight : 0;
  const dataPoints = included.reduce((sum, criterion) => sum + criterion.dataPoints, 0);

  let status: DataStatus;
  if (!included.length) status = sawOnlyStale ? "stale" : expected.some((criterion) => criterion.dataPoints > 0) ? "insufficient" : "none";
  else if (coverage + 1e-9 < minCoverage) status = "insufficient";
  else status = coverage >= 1 - 1e-9 ? "sufficient" : "limited";

  const score = status === "sufficient" || status === "limited"
    ? round(included.reduce((sum, criterion) => sum + (criterion.value as number) * criterion.weight, 0) / includedWeight)
    : null;
  return { score, coverage: round(coverage), status, dataPoints };
}

export function calculateScore(input: ScoreInput, methodology: Methodology): ScoreResult {
  const model = methodology.categories[input.category];
  if (!model) throw new Error(`Keine Methodik für Kategorie ${input.category}`);

  const { unique, duplicates } = deduplicateReviews(input.reviews);
  const freshReviews = unique.filter((review) => !isStale(review.submittedAt, input.asOf, model.maxDataAgeDays));
  const freshMeasurements = input.measurements.filter((measurement) => !isStale(measurement.measuredAt, input.asOf, model.maxDataAgeDays));

  const criteria: CriterionResult[] = model.criteria.map((definition) => {
    const base = { code: definition.code, label: definition.label, component: definition.component, weight: definition.weight };
    if (definition.component === "community") {
      const values = freshReviews.map((review) => normalizeRating(review.ratings[definition.code])).filter((value): value is number => value !== null);
      const staleOnly = !values.length && unique.some((review) => normalizeRating(review.ratings[definition.code]) !== null);
      if (!values.length) return { ...base, value: null, dataPoints: 0, excludedReason: staleOnly ? "stale" : "no_data" };
      if (values.length < model.minReviewsPerCriterion) return { ...base, value: null, dataPoints: values.length, excludedReason: "insufficient_reviews" };
      const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
      return { ...base, value: round(shrink(mean, values.length, model.priorMean, model.priorStrength)), dataPoints: values.length, excludedReason: null };
    }

    const matching = input.measurements.filter((measurement) => measurement.criterion === definition.code);
    const fresh = freshMeasurements.filter((measurement) => measurement.criterion === definition.code);
    const valid = fresh
      .map((measurement) => ({ measurement, value: normalizeRate(measurement.rate, measurement.higherIsBetter) }))
      .filter((entry): entry is { measurement: OperationalMeasurement; value: number } => entry.value !== null && entry.measurement.dataPoints > 0);
    if (!valid.length) {
      const reason: ExclusionReason = !matching.length ? "no_data" : !fresh.length ? "stale" : "invalid";
      return { ...base, value: null, dataPoints: 0, excludedReason: reason };
    }
    const points = valid.reduce((sum, entry) => sum + entry.measurement.dataPoints, 0);
    const value = valid.reduce((sum, entry) => sum + entry.value * entry.measurement.dataPoints, 0) / points;
    return { ...base, value: round(value), dataPoints: points, excludedReason: null };
  });

  const community = combine(criteria, "community", model.minCoverage, !freshReviews.length && unique.length > 0);
  const operational = combine(criteria, "operational", model.minCoverage, !freshMeasurements.length && input.measurements.length > 0);

  const weights = methodology.overallWeights;
  const overall = community.score !== null && operational.score !== null
    ? round(weights.operational * operational.score + weights.community * community.score)
    : null;
  const overallStatus: DataStatus = overall === null
    ? ([community.status, operational.status].includes("stale") ? "stale" : community.status === "none" && operational.status === "none" ? "none" : "insufficient")
    : community.status === "sufficient" && operational.status === "sufficient" ? "sufficient" : "limited";

  const sources = new Set(freshMeasurements.map((measurement) => measurement.sourceId));
  if (freshReviews.length) sources.add("movora_reviews");

  return {
    methodologyVersion: methodology.version,
    category: input.category,
    asOf: input.asOf,
    community,
    operational,
    overall,
    overallStatus,
    isPublishable: methodology.status === "approved" && overall !== null,
    reviewCount: freshReviews.length,
    duplicateReviews: duplicates,
    independentSources: sources.size,
    criteria,
    weights,
    inputHash: hashInput({ version: methodology.version, input: { ...input, reviews: unique } }),
  };
}
