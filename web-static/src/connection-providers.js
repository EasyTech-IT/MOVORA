// Official journey planners for the phase-1 connection search. MOVORA only links to them and never
// computes routes. `prefill` stays false until a provider documents official URL parameters.
export const connectionProviders = [
  { id: "db", name: "Deutsche Bahn", scope: "Deutschlandweit", regions: [], modes: ["bahn", "nahverkehr"], url: "https://www.bahn.de/", description: "Fahrplanauskunft für Bahn sowie Bus und Bahn im Nahverkehr.", prefill: false },
  { id: "flixbus", name: "FlixBus", scope: "Deutschlandweit und international", regions: [], modes: ["fernbus"], url: "https://www.flixbus.de/", description: "Fahrplanauskunft und Buchung für Fernbusreisen.", prefill: false },
  { id: "vbb", name: "VBB Fahrinfo", scope: "Berlin und Brandenburg", regions: ["berlin-brandenburg"], modes: ["bahn", "nahverkehr"], url: "https://www.vbb.de/fahrinfo", description: "Fahrplanauskunft des Verkehrsverbunds Berlin-Brandenburg.", prefill: false },
  { id: "hvv", name: "hvv", scope: "Hamburg und Umland", regions: ["hamburg"], modes: ["bahn", "nahverkehr"], url: "https://www.hvv.de/", description: "Fahrplanauskunft des Hamburger Verkehrsverbunds.", prefill: false },
  { id: "mvv", name: "MVV", scope: "München und Umland", regions: ["muenchen"], modes: ["bahn", "nahverkehr"], url: "https://www.mvv-muenchen.de/fahrt-planen/fahrtinformationen/uebersicht-fahrplanauskunft", description: "Fahrplanauskunft des Münchner Verkehrs- und Tarifverbunds.", prefill: false },
  { id: "rmv", name: "RMV", scope: "Rhein-Main", regions: ["rhein-main"], modes: ["bahn", "nahverkehr"], url: "https://www.rmv.de/c/de/start/", description: "Fahrplanauskunft des Rhein-Main-Verkehrsverbunds.", prefill: false },
  { id: "vrr", name: "VRR", scope: "Rhein-Ruhr", regions: ["rhein-ruhr"], modes: ["bahn", "nahverkehr"], url: "https://www.vrr.de/de/fahrplanauskunft/", description: "Fahrplanauskunft des Verkehrsverbunds Rhein-Ruhr.", prefill: false },
  { id: "vvs", name: "VVS", scope: "Stuttgart und Umland", regions: ["stuttgart"], modes: ["bahn", "nahverkehr"], url: "https://www.vvs.de/", description: "Fahrplanauskunft des Verkehrs- und Tarifverbunds Stuttgart.", prefill: false },
];

export function rankProviders(providers, { mode = "", region = "" } = {}) {
  const score = (provider) => {
    let value = 0;
    if (region && provider.regions.includes(region)) value += 4;
    if (mode && provider.modes.includes(mode)) value += 2;
    if (!provider.regions.length) value += 1;
    return value;
  };
  return providers
    .filter((provider) => !mode || provider.modes.includes(mode))
    .filter((provider) => !region || !provider.regions.length || provider.regions.includes(region))
    .map((provider, index) => ({ provider, index, value: score(provider) }))
    .sort((a, b) => b.value - a.value || a.index - b.index)
    .map(({ provider }) => provider);
}

export function describeTrip({ start, ziel, datum, zeit, zeitbezug }) {
  const date = new Date(`${datum}T00:00:00`);
  const formattedDate = Number.isNaN(date.getTime())
    ? datum
    : date.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
  return `${start} → ${ziel}, ${formattedDate}, ${zeitbezug === "ankunft" ? "Ankunft" : "Abfahrt"} ${zeit} Uhr`;
}
