/**
 * Überführt Betriebskennzahlen einer dokumentierten Quelle in Messwerte für die Scoring Engine.
 * Es werden nur Kriterien erzeugt, die sich direkt aus den gelieferten Zahlen ergeben.
 * Anschlussqualität oder Datenabdeckung werden nicht aus anderen Kennzahlen abgeleitet.
 */
import type { OperationalMeasurement } from "../scoring/engine";

export interface MobilityDataSourceRecord {
  sourceId: string;
  periodEnd: string;
  totalTripsScheduled: number;
  totalTripsOperated: number;
  tripsDelayedOver5Min: number;
  tripsCanceled: number;
}

const isCount = (value: number) => Number.isInteger(value) && value >= 0;

export function toOperationalMeasurements(record: MobilityDataSourceRecord): OperationalMeasurement[] {
  const { totalTripsScheduled: scheduled, totalTripsOperated: operated, tripsDelayedOver5Min: delayed, tripsCanceled: canceled } = record;
  if (![scheduled, operated, delayed, canceled].every(isCount) || operated > scheduled || delayed > operated || canceled > scheduled || operated + canceled > scheduled) {
    return [];
  }

  const measurements: OperationalMeasurement[] = [];
  if (operated > 0) {
    measurements.push({ criterion: "punctuality", rate: (operated - delayed) / operated, higherIsBetter: true, dataPoints: operated, sourceId: record.sourceId, measuredAt: record.periodEnd });
  }
  if (scheduled > 0) {
    measurements.push({ criterion: "cancellations", rate: canceled / scheduled, higherIsBetter: false, dataPoints: scheduled, sourceId: record.sourceId, measuredAt: record.periodEnd });
  }
  return measurements;
}
