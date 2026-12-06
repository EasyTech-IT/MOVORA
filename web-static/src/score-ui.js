export const SCORE_LEVELS = [
  { key: "top", min: 90, label: "Top", color: "var(--kit-score-green)" },
  { key: "good", min: 75, label: "Gut", color: "#5aa832" },
  { key: "stable", min: 60, label: "Stabil", color: "var(--kit-score-yellow)" },
  { key: "weak", min: 40, label: "Angeschlagen", color: "var(--kit-score-orange)" },
  { key: "critical", min: 0, label: "Kritisch", color: "var(--kit-score-red)" },
];

export const NO_DATA = { key: "none", label: "Nicht genug Daten", color: "var(--kit-score-gray)" };

export function scoreLevel(value) {
  if (typeof value !== "number" || Number.isNaN(value)) return NO_DATA;
  return SCORE_LEVELS.find((level) => value >= level.min) ?? NO_DATA;
}

export function el(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "text") node.textContent = value;
    else if (key === "className") node.className = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

const SVG_NS = "http://www.w3.org/2000/svg";
export function svgEl(tag, attributes = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** Monogramm statt Logo, solange keine Logo-Datei mit Quellenangabe vorliegt. */
export function monogram(name) {
  const letters = name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean);
  const text = (letters.length > 1 ? letters[0][0] + letters[1][0] : (letters[0] ?? "?").slice(0, 2)).toUpperCase();
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)) % 360;
  return el("span", { className: "mv-monogram", "aria-hidden": "true", style: `--mono-hue:${hash}`, text });
}

export function scoreBar(value) {
  const level = scoreLevel(value);
  const filled = typeof value === "number";
  return el("span", { className: "mv-scorebar", role: "img", "aria-label": filled ? `${Math.round(value)} von 100, ${level.label}` : NO_DATA.label }, [
    el("span", { className: `mv-scorebar-fill${filled ? "" : " mv-hatch"}`, style: filled ? `width:${Math.max(2, Math.min(100, value))}%;background:${level.color}` : "width:100%" }),
  ]);
}

export function scoreChip(value) {
  const level = scoreLevel(value);
  const filled = typeof value === "number";
  return el("span", { className: `mv-scorechip${filled ? "" : " mv-hatch"}`, style: filled ? `--chip:${level.color}` : null, title: filled ? level.label : NO_DATA.label, text: filled ? String(Math.round(value)) : "–" });
}

/** Ring mit zwei Bögen: außen Operational, innen Community. Fehlende Werte bleiben schraffiert grau. */
export function scoreRing({ overall, operational, community }) {
  const size = 220;
  const center = size / 2;
  const svg = svgEl("svg", { viewBox: `0 0 ${size} ${size}`, class: "mv-ring", role: "img", "aria-label": typeof overall === "number" ? `Overall Score ${Math.round(overall)} von 100` : "Overall Score: Nicht genug Daten" });
  const arc = (radius, value, strokeWidth) => {
    const circumference = 2 * Math.PI * radius;
    svg.append(svgEl("circle", { cx: center, cy: center, r: radius, class: typeof value === "number" ? "mv-ring-track" : "mv-ring-track mv-ring-track--empty", "stroke-width": strokeWidth, fill: "none" }));
    if (typeof value === "number") {
      svg.append(svgEl("circle", {
        cx: center, cy: center, r: radius, fill: "none", class: "mv-ring-arc", "stroke-width": strokeWidth, stroke: scoreLevel(value).color,
        "stroke-linecap": "round", "stroke-dasharray": `${(circumference * value) / 100} ${circumference}`, transform: `rotate(-90 ${center} ${center})`,
      }));
    }
  };
  arc(94, operational, 14);
  arc(72, community, 14);
  const level = scoreLevel(overall);
  const value = svgEl("text", { x: center, y: center + 6, "text-anchor": "middle", class: "mv-ring-value" });
  value.textContent = typeof overall === "number" ? String(Math.round(overall)) : "–";
  const caption = svgEl("text", { x: center, y: center + 28, "text-anchor": "middle", class: "mv-ring-caption", fill: level.color });
  caption.textContent = typeof overall === "number" ? level.label : "Keine Daten";
  svg.append(value, caption);
  return svg;
}

export function levelScale() {
  return el("ol", { className: "mv-scale", "aria-label": "Stufen des MOVORA Score" }, [
    ...[...SCORE_LEVELS].reverse().map((level, index, all) => {
      const next = all[index + 1];
      return el("li", { style: `--level:${level.color}` }, [el("strong", { text: level.label }), el("span", { text: next ? `${level.min}–${next.min - 1}` : `ab ${level.min}` })]);
    }),
    el("li", { className: "mv-scale-none" }, [el("strong", { text: "Nicht genug Daten" }), el("span", { text: "kein Score" })]),
  ]);
}
