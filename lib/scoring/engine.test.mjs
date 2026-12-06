// Tests für die MOVORA Scoring Engine. Alle Datensätze sind SYNTHETISCH und beschreiben keine echten Anbieter.
// Ausführen: node --test lib/scoring/
import assert from "node:assert/strict";
import test from "node:test";
import { calculateScore, deduplicateReviews, normalizeRate, normalizeRating, shrink } from "./engine.ts";
import { toOperationalMeasurements } from "../data-sources/mobility-adapter.ts";
import { METHODOLOGY_V1 } from "./methodology-v1.ts";

const AS_OF = "2026-11-24";
const communityCodes = ["satisfaction", "reliability_perceived", "service", "information", "cleanliness", "comfort", "value", "accessibility_perceived"];

function syntheticReviews(count, rating = 5, submittedAt = "2026-11-01T10:00:00Z") {
  return Array.from({ length: count }, (_, index) => ({
    reviewId: `synthetic-review-${String(index).padStart(3, "0")}`,
    reviewerKey: `synthetic-reviewer-${index}`,
    tripKey: `synthetic-trip-${index}`,
    submittedAt,
    ratings: Object.fromEntries(communityCodes.map((code) => [code, rating])),
  }));
}

function syntheticMeasurements(codes, rate = 0.9, measuredAt = "2026-10-31") {
  return codes.map((criterion) => ({ criterion, rate, higherIsBetter: true, dataPoints: 1000, sourceId: "synthetic-source-a", measuredAt }));
}

const trainCodes = METHODOLOGY_V1.categories.train_long.criteria.filter((criterion) => criterion.component === "operational").map((criterion) => criterion.code);

test("normalisation maps ratings and rates onto 0–100 and rejects invalid values", () => {
  assert.equal(normalizeRating(1), 0);
  assert.equal(normalizeRating(5), 100);
  assert.equal(normalizeRating(3), 50);
  assert.equal(normalizeRating(0), null);
  assert.equal(normalizeRating(6), null);
  assert.equal(normalizeRating(null), null);
  assert.equal(normalizeRate(0.92, true), 92);
  assert.ok(Math.abs(normalizeRate(0.02, false) - 98) < 1e-9);
  assert.equal(normalizeRate(1.2, true), null);
});

test("bayesian shrinkage reproduces the methodology example", () => {
  assert.equal(Math.round(shrink(80, 20, 60, 10) * 100) / 100, 73.33);
});

test("weighting combines components with the approved 75/25 weights", () => {
  const result = calculateScore({ category: "train_long", asOf: AS_OF, reviews: syntheticReviews(30), measurements: syntheticMeasurements(trainCodes) }, METHODOLOGY_V1);
  assert.equal(result.operational.score, 90);
  assert.equal(result.operational.status, "sufficient");
  const expectedCommunity = Math.round(shrink(100, 30, 60, 10) * 100) / 100;
  assert.equal(result.community.score, expectedCommunity);
  assert.equal(result.overall, Math.round((0.75 * 90 + 0.25 * expectedCommunity) * 100) / 100);
  assert.equal(result.isPublishable, true);
  assert.equal(result.methodologyVersion, "1.0.0");
});

test("missing values are excluded, never counted as zero, and below minimum coverage no score is shown", () => {
  const partial = calculateScore({ category: "train_long", asOf: AS_OF, reviews: [], measurements: syntheticMeasurements(trainCodes.slice(0, 5)) }, METHODOLOGY_V1);
  assert.equal(partial.operational.score, 90);
  assert.equal(partial.operational.status, "limited");
  assert.equal(partial.criteria.find((criterion) => criterion.code === trainCodes[6]).excludedReason, "no_data");

  const thin = calculateScore({ category: "train_long", asOf: AS_OF, reviews: [], measurements: syntheticMeasurements(trainCodes.slice(0, 4)) }, METHODOLOGY_V1);
  assert.equal(thin.operational.score, null);
  assert.equal(thin.operational.status, "insufficient");
  assert.equal(thin.overall, null);
  assert.equal(thin.isPublishable, false);
});

test("small samples do not produce a community score", () => {
  const result = calculateScore({ category: "city_bus", asOf: AS_OF, reviews: syntheticReviews(9), measurements: [] }, METHODOLOGY_V1);
  assert.equal(result.community.score, null);
  assert.equal(result.criteria.find((criterion) => criterion.code === "satisfaction").excludedReason, "insufficient_reviews");
  assert.equal(result.overall, null);
});

test("an overall score is never derived from only one component", () => {
  const operationalOnly = calculateScore({ category: "train_long", asOf: AS_OF, reviews: [], measurements: syntheticMeasurements(trainCodes) }, METHODOLOGY_V1);
  assert.equal(operationalOnly.operational.score, 90);
  assert.equal(operationalOnly.community.status, "none");
  assert.equal(operationalOnly.overall, null);
  assert.equal(operationalOnly.isPublishable, false);
});

test("duplicate reviews of the same trip count once", () => {
  const reviews = syntheticReviews(10);
  const duplicate = { ...reviews[0], reviewId: "synthetic-review-dup", submittedAt: "2026-11-02T10:00:00Z", ratings: Object.fromEntries(communityCodes.map((code) => [code, 1])) };
  const { unique, duplicates } = deduplicateReviews([...reviews, duplicate]);
  assert.equal(unique.length, 10);
  assert.equal(duplicates, 1);
  const result = calculateScore({ category: "city_bus", asOf: AS_OF, reviews: [...reviews, duplicate], measurements: [] }, METHODOLOGY_V1);
  assert.equal(result.reviewCount, 10);
  assert.equal(result.duplicateReviews, 1);
});

test("stale data is excluded and reported as stale", () => {
  const result = calculateScore({ category: "train_long", asOf: AS_OF, reviews: syntheticReviews(20, 5, "2024-01-01T00:00:00Z"), measurements: syntheticMeasurements(trainCodes, 0.9, "2024-06-30") }, METHODOLOGY_V1);
  assert.equal(result.operational.status, "stale");
  assert.equal(result.community.status, "stale");
  assert.equal(result.overallStatus, "stale");
  assert.equal(result.overall, null);
  assert.equal(result.criteria.find((criterion) => criterion.code === "punctuality").excludedReason, "stale");
});

test("categories use their own criteria models", () => {
  const taxi = calculateScore({ category: "taxi", asOf: AS_OF, reviews: [], measurements: syntheticMeasurements(["punctuality"]) }, METHODOLOGY_V1);
  assert.ok(!taxi.criteria.some((criterion) => criterion.code === "punctuality"));
  assert.ok(taxi.criteria.some((criterion) => criterion.code === "pickup_punctuality"));
  assert.equal(taxi.operational.status, "none");
  assert.throws(() => calculateScore({ category: "unknown", asOf: AS_OF, reviews: [], measurements: [] }, METHODOLOGY_V1));
});

test("a draft methodology never produces publishable results and versions are recorded", () => {
  const draft = { ...METHODOLOGY_V1, version: "2.0.0-draft", status: "draft", approvedAt: null };
  const result = calculateScore({ category: "train_long", asOf: AS_OF, reviews: syntheticReviews(30), measurements: syntheticMeasurements(trainCodes) }, draft);
  assert.notEqual(result.overall, null);
  assert.equal(result.isPublishable, false);
  assert.equal(result.methodologyVersion, "2.0.0-draft");
});

test("results are reproducible and independent of input order", () => {
  const input = { category: "train_long", asOf: AS_OF, reviews: syntheticReviews(15), measurements: syntheticMeasurements(trainCodes) };
  const first = calculateScore(input, METHODOLOGY_V1);
  const second = calculateScore({ ...input, reviews: [...input.reviews].reverse() }, METHODOLOGY_V1);
  assert.deepEqual(second, first);
  const changed = calculateScore({ ...input, asOf: "2026-11-25" }, METHODOLOGY_V1);
  assert.notEqual(changed.inputHash, first.inputHash);
});

test("mobility adapter rejects operated plus canceled trips above the schedule", () => {
  const base = { sourceId: "synthetic", periodEnd: "2026-11-01", totalTripsScheduled: 100, tripsDelayedOver5Min: 5 };
  assert.equal(toOperationalMeasurements({ ...base, totalTripsOperated: 80, tripsCanceled: 20 }).length, 2);
  assert.deepEqual(toOperationalMeasurements({ ...base, totalTripsOperated: 90, tripsCanceled: 20 }), []);
});