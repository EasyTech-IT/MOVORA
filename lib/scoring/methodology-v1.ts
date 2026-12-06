import type { CategoryCode, CategoryModel, CriterionDefinition, Methodology } from "./engine";

/**
 * Methodik v1.0, freigegeben am 24.11.2026 (docs/SCORING_ENGINE.md).
 * Startparameter aus den Rechenbeispielen der Methodik: Prior 60 mit Stärke 10, Mindestabdeckung 70 %.
 * Gleiche Gewichte innerhalb einer Komponente, bis kategoriespezifische Gewichte begründet sind.
 * Änderungen erfolgen ausschließlich über eine neue Version, nie durch Überschreiben dieser Datei.
 */
const community: Array<[string, string]> = [
  ["satisfaction", "Allgemeine Zufriedenheit"],
  ["reliability_perceived", "Zuverlässigkeit aus Fahrgastsicht"],
  ["service", "Service und Freundlichkeit"],
  ["information", "Fahrgastinformation"],
  ["cleanliness", "Sauberkeit"],
  ["comfort", "Komfort"],
  ["value", "Preis-Leistungs-Verhältnis"],
  ["accessibility_perceived", "Barrierefreiheit"],
];

const operational: Record<CategoryCode, Array<[string, string]>> = {
  train_long: [["punctuality", "Pünktlichkeit"], ["cancellations", "Zugausfälle"], ["partial_cancellations", "Teilausfälle"], ["connections", "Anschlusszuverlässigkeit"], ["passenger_information", "Fahrgastinformation"], ["vehicle_condition", "Fahrzeugzustand"], ["accessibility", "Barrierefreiheit"]],
  train_regional: [["punctuality", "Pünktlichkeit"], ["cancellations", "Ausfälle"], ["regularity", "Regelmäßigkeit"], ["frequency", "Taktfrequenz"], ["connections", "Anschlussqualität"], ["vehicle_condition", "Fahrzeugzustand"], ["passenger_information", "Fahrgastinformation"], ["accessibility", "Barrierefreiheit"]],
  s_bahn: [["punctuality", "Pünktlichkeit"], ["cancellations", "Ausfälle"], ["regularity", "Regelmäßigkeit"], ["frequency", "Taktfrequenz"], ["connections", "Anschlussqualität"], ["vehicle_condition", "Fahrzeugzustand"], ["passenger_information", "Fahrgastinformation"], ["accessibility", "Barrierefreiheit"]],
  bus_long: [["punctuality", "Pünktlichkeit"], ["cancellations", "Ausfälle"], ["delays", "Verspätungen"], ["comfort_operational", "Komfort"], ["vehicle_condition", "Fahrzeugzustand"], ["passenger_information", "Fahrgastinformation"], ["service_operational", "Service"], ["value_operational", "Preis-Leistung"]],
  bus_regional: [["punctuality", "Pünktlichkeit"], ["cancellations", "Ausfallquote"], ["regularity", "Regelmäßigkeit"], ["frequency", "Taktqualität"], ["stop_information", "Haltestelleninformation"], ["vehicle_condition", "Fahrzeugzustand"], ["cleanliness_operational", "Sauberkeit"], ["accessibility", "Barrierefreiheit"]],
  city_bus: [["punctuality", "Pünktlichkeit"], ["cancellations", "Ausfallquote"], ["regularity", "Regelmäßigkeit"], ["frequency", "Taktqualität"], ["stop_information", "Haltestelleninformation"], ["vehicle_condition", "Fahrzeugzustand"], ["cleanliness_operational", "Sauberkeit"], ["accessibility", "Barrierefreiheit"]],
  taxi: [["pickup_punctuality", "Abholpünktlichkeit"], ["availability", "Verfügbarkeit"], ["reliability", "Zuverlässigkeit"], ["vehicle_condition", "Fahrzeugzustand"], ["price_transparency", "Preis-Transparenz"], ["complaint_handling", "Beschwerdebearbeitung"]],
};

function equalWeights(entries: Array<[string, string]>, component: CriterionDefinition["component"]): CriterionDefinition[] {
  return entries.map(([code, label]) => ({ code, label, component, weight: 1 / entries.length }));
}

function model(category: CategoryCode): CategoryModel {
  return {
    criteria: [...equalWeights(operational[category], "operational"), ...equalWeights(community, "community")],
    minCoverage: 0.7,
    minReviewsPerCriterion: 10,
    priorMean: 60,
    priorStrength: 10,
    maxDataAgeDays: 365,
  };
}

export const METHODOLOGY_V1: Methodology = {
  version: "1.0.0",
  status: "approved",
  approvedAt: "2026-11-24",
  overallWeights: { operational: 0.75, community: 0.25 },
  categories: {
    train_long: model("train_long"),
    train_regional: model("train_regional"),
    s_bahn: model("s_bahn"),
    bus_long: model("bus_long"),
    bus_regional: model("bus_regional"),
    city_bus: model("city_bus"),
    taxi: model("taxi"),
  },
};
