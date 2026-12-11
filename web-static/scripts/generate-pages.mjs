// Generates the static content pages from scripts/page-content.mjs.
// Usage: node scripts/generate-pages.mjs [--check]
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { icon } from "../src/icons.js";
import { groupLabels, sitePages } from "../src/site-map.js";
import { pages } from "./page-content.mjs";
import { SEO_COPY, NOINDEX_TITLES } from "./seo-copy.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const esc = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const href = (target) => (/^(#|mailto:)/.test(target) ? target : `~/${target}`);
const shortTitle = (title) => title.replace(/^Admin · /, "");

let headingIndex = 0;
const nextId = () => `abschnitt-${++headingIndex}`;
const tone = (s) => (s.tone ? ` mv-section--tone mv-section--${s.tone}` : "");

function actions(list = []) {
  if (!list.length) return "";
  return `<div class="mv-actions">${list
    .map((action, index) => `<a class="btn ${action.style ?? (index === 0 ? "btn-primary" : "btn-outline-primary")}" href="${href(action.href)}">${esc(action.label)}</a>`)
    .join("")}</div>`;
}

function visual(image, bubbles = [], eager = false) {
  const positions = ["top", "bottom"];
  const fullWidth = image.width ?? 1536;
  const small = image.src.replace(/\.webp$/, "-800.webp");
  const medium = image.src.replace(/\.webp$/, "-1200.webp");
  const srcset = existsSync(resolve(root, "public/images", small)) && existsSync(resolve(root, "public/images", medium))
    ? ` srcset="~/images/${small} 800w, ~/images/${medium} 1200w, ~/images/${image.src} ${fullWidth}w" sizes="(min-width: 992px) 50vw, 100vw"`
    : "";
  return `<div class="kit-template-visual mv-visual">
          <img src="~/images/${image.src}"${srcset} alt="${esc(image.alt)}" width="${fullWidth}" height="${image.height ?? 1024}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} />
          ${image.ai ? '<span class="mv-ai-tag">KI-Bild</span>' : ""}
          ${bubbles
            .slice(0, 2)
            .map((bubble, index) => `<div class="kit-picture-bubble kit-picture-bubble--${positions[index]}">${icon(bubble.icon)}<span><strong>${esc(bubble.title)}</strong><small>${esc(bubble.text)}</small></span></div>`)
            .join("")}
        </div>`;
}

function checklist(items = []) {
  if (!items.length) return "";
  return `<ul class="mv-checklist">${items
    .map((item) => {
      const [title, text] = Array.isArray(item) ? item : [item];
      return `<li>${icon("check")}<span>${text ? `<strong>${esc(title)}</strong>${esc(text)}` : esc(title)}</span></li>`;
    })
    .join("")}</ul>`;
}

function formField(f) {
  const required = f.required ? " required" : "";
  const help = f.help ? `<small id="${f.id}-hilfe">${esc(f.help)}</small>` : "";
  const described = f.help ? ` aria-describedby="${f.id}-hilfe"` : "";
  const wide = f.wide ? "mv-field--wide" : "";
  if (f.type === "rating") {
    return `<fieldset class="mv-rating ${wide}"><legend>${esc(f.label)}</legend>${[1, 2, 3, 4, 5]
      .map((value) => `<label><input type="radio" name="${f.id}" value="${value}"${value === 1 ? required : ""} /><span>${value}</span></label>`)
      .join("")}</fieldset>`;
  }
  if (f.type === "checkbox") {
    return `<div class="form-check mv-field--wide"><input class="form-check-input" type="checkbox" id="${f.id}"${required} /><label class="form-check-label" for="${f.id}">${esc(f.label)}</label></div>`;
  }
  const label = `<label class="form-label" for="${f.id}">${esc(f.label)}${f.required ? "" : " (optional)"}</label>`;
  if (f.type === "select") {
    return `<div class="${wide}">${label}<select class="form-select" id="${f.id}"${required}${described}><option value="">Bitte wählen</option>${f.options
      .map((option) => `<option>${esc(option)}</option>`)
      .join("")}</select>${help}</div>`;
  }
  if (f.type === "textarea") {
    return `<div class="${wide}">${label}<textarea class="form-control" id="${f.id}"${required}${described}${f.minlength ? ` minlength="${f.minlength}"` : ""}></textarea>${help}</div>`;
  }
  return `<div class="${wide}">${label}<input class="form-control" id="${f.id}" type="${f.type ?? "text"}"${f.autocomplete ? ` autocomplete="${f.autocomplete}"` : ""}${required}${described} />${help}</div>`;
}

const renderers = {
  cards: (s) => `<div class="mv-cards${s.cols ? ` mv-cards--${s.cols}` : ""}">${s.items
    .map((item) => `<article class="mv-card${item.href ? " mv-card--link" : ""}">
            ${item.icon ? `<span class="mv-card-icon">${icon(item.icon)}</span>` : ""}
            ${item.badge ? `<span class="kit-badge kit-badge--${item.badgeTone ?? "neutral"}">${esc(item.badge)}</span>` : ""}
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.text)}</p>
            ${item.href ? `<a class="mv-card-link" href="${href(item.href)}">${esc(item.linkLabel ?? `${item.title} ansehen`)}${icon("arrow")}</a>` : ""}
          </article>`)
    .join("")}</div>`,
  steps: (s) => `<ol class="mv-steps">${s.items.map(([title, text]) => `<li><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join("")}</ol>`,
  faq: (s) => `<div class="mv-faq">${s.items
    .map(([question, answer]) => `<details class="kit-details"><summary>${esc(question)}<span aria-hidden="true"></span></summary><p>${esc(answer)}</p></details>`)
    .join("")}</div>`,
  table: (s) => `<div class="mv-table-wrap"><table class="mv-table">
          ${s.caption ? `<caption>${esc(s.caption)}</caption>` : ""}
          <thead><tr>${s.head.map((cell) => `<th scope="col">${esc(cell)}</th>`).join("")}</tr></thead>
          <tbody>${s.rows
            .map((row) => `<tr>${row
              .map((cell, index) => {
                const text = String(cell);
                const content = text.startsWith("`") ? `<code>${esc(text.slice(1))}</code>` : esc(text);
                const muted = /^(Keine Daten|Nicht verfügbar|Nicht angebunden|In Vorbereitung|Nicht bestimmt|—)/.test(text) ? ' class="mv-muted-cell"' : "";
                return index === 0 ? `<th scope="row">${content}</th>` : `<td${muted}>${content}</td>`;
              })
              .join("")}</tr>`)
            .join("")}</tbody>
        </table></div>`,
  form: (s) => `<form class="mv-form" data-preview-form>
          <div class="mv-notice mv-notice--sand">${icon("info")}<div><strong>Vorschau ohne Versand</strong><p>${esc(s.note ?? "Dieses Formular zeigt den geplanten Ablauf. Eingaben werden nicht übertragen oder gespeichert.")}</p></div></div>
          <div class="mv-form-grid">${s.fields.map(formField).join("")}</div>
          <div class="mv-actions"><button class="btn btn-primary" type="submit">${esc(s.submit)}</button></div>
          <p class="mv-form-status" data-preview-status role="status" aria-live="polite"></p>
        </form>`,
  pricing: (s) => `<div class="mv-pricing">${s.plans
    .map((plan) => `<article class="mv-plan${plan.featured ? " mv-plan--featured" : ""}">
            ${plan.badge ? `<span class="kit-badge kit-badge--info align-self-start">${esc(plan.badge)}</span>` : ""}
            <h3>${esc(plan.name)}</h3>
            <p class="mv-plan-price">${esc(plan.price)}<span>${esc(plan.priceNote)}</span></p>
            <p>${esc(plan.text)}</p>
            ${checklist(plan.features)}
            <a class="btn ${plan.featured ? "btn-primary" : "btn-outline-primary"}" href="${href(plan.cta.href)}">${esc(plan.cta.label)}</a>
          </article>`)
    .join("")}</div>`,
  score: (s) => `<div class="kit-score-stage" data-score-demo>
          <div class="kit-meter-card">
            <div class="kit-meter" role="img" aria-label="Synthetisches Darstellungsbeispiel: Score ${s.value} von 100. Keine echte Bewertung.">
              <svg class="kit-meter-track" viewBox="0 0 160 110" aria-hidden="true"><path d="M24 83 A58 58 0 1 1 136 83" pathLength="100"/></svg>
              <svg class="kit-meter-fill" data-score-fill viewBox="0 0 160 110" aria-hidden="true"><path d="M24 83 A58 58 0 1 1 136 83" pathLength="100" stroke-dasharray="${s.value} 100"/></svg>
              <div class="kit-meter-value" aria-hidden="true"><strong>${s.value}</strong><span>/ 100</span></div>
            </div>
            <span class="kit-score-pill kit-score-pill--green">Darstellungsbeispiel</span>
            <p>Synthetisch · keine echte Bewertung</p>
          </div>
          <div class="kit-score-explanation">
            <h3>${esc(s.heading)}</h3>
            <p>${esc(s.body)}</p>
            <button class="btn btn-outline-primary" type="button" data-score-replay>Animation abspielen</button>
            <p class="kit-motion-status" data-score-status role="status" aria-live="polite"></p>
            <div class="kit-score-colors" aria-label="Vorgeschlagene Score-Farben">
              <div><span class="kit-score-swatch kit-score-swatch--green"></span><strong>Grün</strong><span>Stark</span></div>
              <div><span class="kit-score-swatch kit-score-swatch--yellow"></span><strong>Gelb</strong><span>Solide</span></div>
              <div><span class="kit-score-swatch kit-score-swatch--orange"></span><strong>Orange</strong><span>Auffällig</span></div>
              <div><span class="kit-score-swatch kit-score-swatch--red"></span><strong>Rot</strong><span>Schwach</span></div>
              <div><span class="kit-score-swatch kit-score-swatch--gray"></span><strong>Grau</strong><span>Keine Daten</span></div>
            </div>
            <p class="kit-score-disclaimer">Farben, Grenzwerte und Methodik sind Vorschläge und nicht freigegeben. Jede Farbe ist zusätzlich beschriftet.</p>
          </div>
        </div>`,
  scoreTrio: () => `<div class="mv-score-trio">${[
    ["Overall Score", "Erscheint erst, wenn Operational und Community Score ausreichend belegt sind."],
    ["Operational Score", "Betriebsdaten wie Pünktlichkeit und Ausfälle aus dokumentierten Quellen."],
    ["Community Score", "Erfahrungen von Fahrgästen, statistisch für kleine Stichproben korrigiert."],
  ]
    .map(([title, text]) => `<article class="mv-score-tile"><h3>${title}</h3><p class="mv-score-empty"><span class="kit-status-dot kit-status-dot--gray"></span>Nicht genug Daten</p><p>${text}</p></article>`)
    .join("")}</div>`,
  states: (s) => `<div class="kit-state-grid">${(s.items ?? [
    ["info", "Wird geladen", "Einen Moment bitte", "Inhalte werden geladen. Die Seite bleibt dabei bedienbar."],
    ["neutral", "Noch keine Daten", "Hier ist noch Platz", "Sobald geprüfte Daten vorliegen, erscheinen sie an dieser Stelle."],
    ["error", "Fehler", "Das hat nicht geklappt", "Bitte versuche es erneut. Eingaben gehen dabei nicht verloren."],
  ])
    .map(([badgeTone, badge, title, text]) => `<article class="kit-state"><span class="kit-badge kit-badge--${badgeTone}">${esc(badge)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p>${badgeTone === "info" ? '<div class="kit-loading" aria-hidden="true"><span></span><span></span></div>' : ""}</article>`)
    .join("")}</div>`,
  notice: (s) => `<div class="mv-notice mv-notice--block${s.noticeTone ? ` mv-notice--${s.noticeTone}` : ""}">${icon(s.icon ?? "info")}<div><strong>${esc(s.title)}</strong><p>${esc(s.text)}</p></div></div>`,
  facts: (s) => `<dl class="mv-facts${s.cols ? ` mv-facts--${s.cols}` : ""}">${s.items.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`,
  related: (s) => `<ul class="mv-related">${s.links.map(([target, label]) => `<li><a href="${href(target)}">${esc(label)}${icon("arrow")}</a></li>`).join("")}</ul>`,
  contribution: () => `<p class="mv-notice mv-notice--sand mv-notice--block" data-contribution-gate hidden>Bitte <a href="~/login.html">melde dich an</a>, um einen Vorschlag oder eine Meldung einzureichen. So schützen wir MOVORA vor Missbrauch.</p>
        <form class="mv-form" data-contribution-form>
          <div class="mv-form-grid">
            <fieldset class="mv-segmented mv-field--wide"><legend>Was möchtest du tun?</legend><label><input type="radio" name="kind" value="proposal" checked /><span>Neuen Eintrag vorschlagen</span></label><label><input type="radio" name="kind" value="report" /><span>Fehler melden</span></label></fieldset>
            <div><label class="form-label" for="beitrag-typ">Art des Eintrags</label><select class="form-select" id="beitrag-typ" name="entity_type" required><option value="company">Unternehmen</option><option value="route">Linie</option><option value="stop">Haltestelle</option><option value="vehicle_model">Fahrzeugmodell</option><option value="vehicle">Fahrzeug</option></select></div>
            <div data-field-reason hidden><label class="form-label" for="beitrag-grund">Grund</label><select class="form-select" id="beitrag-grund" name="reason"><option value="incorrect">Information ist falsch</option><option value="outdated">Information ist veraltet</option><option value="duplicate">Doppelter Eintrag</option><option value="other">Sonstiges</option></select></div>
            <div class="mv-field--wide" data-field-ref hidden><label class="form-label" for="beitrag-ref">Betroffener Eintrag</label><input class="form-control" id="beitrag-ref" name="target_ref" maxlength="200" pattern="[A-Za-z0-9:._\\-]+" /><small>Wird beim Klick auf „Information ist falsch“ automatisch ausgefüllt.</small></div>
            <div class="mv-field--wide"><label class="form-label" for="beitrag-titel">Titel</label><input class="form-control" id="beitrag-titel" name="title" required minlength="2" maxlength="160" placeholder="Zum Beispiel: Buslinie 42 fehlt" /></div>
            <div class="mv-field--wide"><label class="form-label" for="beitrag-details">Beschreibung (optional)</label><textarea class="form-control" id="beitrag-details" name="details" maxlength="3000"></textarea><small>Keine personenbezogenen Daten, keine Kennzeichen.</small></div>
            <div class="mv-field--wide"><label class="form-label" for="beitrag-quelle">Quelle (optional)</label><input class="form-control" id="beitrag-quelle" name="source_url" type="url" maxlength="500" placeholder="https://" /><small>Zum Beispiel die offizielle Website oder ein Fahrplan. Eine Quelle beschleunigt die Prüfung.</small></div>
          </div>
          <div class="mv-actions"><button class="btn btn-primary" type="submit" disabled>Zur Prüfung einreichen</button></div>
          <p class="mv-form-status" data-contribution-status role="status" aria-live="polite"></p>
        </form>
        <h3 class="mv-connection-heading">Deine Beiträge</h3>
        <div data-contribution-history><p class="mv-connection-note">Nach der Anmeldung siehst du hier den Status deiner Beiträge.</p></div>`,
  reviewForm: () => `<p class="mv-notice mv-notice--sand mv-notice--block" data-review-gate hidden>Bitte <a href="~/login.html">melde dich an</a>, um eine Bewertung zu schreiben. So schützen wir MOVORA vor Missbrauch.</p>
        <form class="mv-form" data-review-form>
          <p class="mv-notice mv-notice--sand mv-notice--block" data-review-existing role="status" hidden></p>
          <div class="mv-form-grid">
            <div class="mv-field--wide"><label class="form-label" for="bewertung-anbieter">Anbieter</label><select class="form-select" id="bewertung-anbieter" name="company_id" required><option value="">Anbieter werden geladen …</option></select></div>
            <div><label class="form-label" for="bewertung-datum">Datum der Fahrt</label><input class="form-control" id="bewertung-datum" name="travel_date" type="date" required /></div>
            <div><label class="form-label" for="bewertung-titel">Titel</label><input class="form-control" id="bewertung-titel" name="title" required minlength="3" maxlength="120" /></div>
            ${[["rating_punctuality", "Pünktlichkeit"], ["rating_service", "Service"], ["rating_cleanliness", "Sauberkeit"], ["rating_value", "Preis-Leistung"]]
              .map(([name, label]) => `<fieldset class="mv-rating"><legend>${label}</legend>${[1, 2, 3, 4, 5].map((v) => `<label><input type="radio" name="${name}" value="${v}"${v === 1 ? " required" : ""} /><span>${v}</span></label>`).join("")}</fieldset>`)
              .join("")}
            <div class="mv-field--wide"><label class="form-label" for="bewertung-text">Deine Erfahrung</label><textarea class="form-control" id="bewertung-text" name="comment" required minlength="10" maxlength="3000"></textarea><small>Mindestens 10 Zeichen. Keine Namen von Mitarbeitenden.</small></div>
            <div class="form-check mv-field--wide"><input class="form-check-input" type="checkbox" id="bewertung-bestaetigung" required /><label class="form-check-label" for="bewertung-bestaetigung">Ich bestätige, dass ich diese Fahrt selbst gemacht habe.</label></div>
          </div>
          <div class="mv-actions"><button class="btn btn-primary" type="submit" disabled>Bewertung prüfen lassen</button></div>
          <p class="mv-form-status" data-review-status role="status" aria-live="polite"></p>
        </form>
        <div class="mv-notice mv-notice--sand mv-notice--block" data-review-done tabindex="-1" hidden></div>`,
  adminQueue: (s) => `<div data-admin-queue="${s.queue}">
          <p class="mv-form-status" data-admin-status role="status" aria-live="polite">Berechtigung wird geprüft …</p>
          <ul class="mv-provider-list" data-admin-list></ul>
        </div>`,
  prose: (s) => `<div class="mv-prose">${s.html}</div>`,
  map: () => `<div class="mv-map-empty" role="img" aria-label="Karte ohne Daten: Keine Geodaten verfügbar">
          <span class="mv-map-pin">${icon("pin")}</span>
          <strong>Keine Geodaten verfügbar</strong>
          <p>Hier erscheint die Karte, sobald geprüfte Geodaten vorliegen. Es wird kein Verlauf geschätzt.</p>
        </div>`,
  connection: () => `<form class="mv-form mv-connection" data-connection-form>
          <div class="mv-form-grid">
            <div><label class="form-label" for="verbindung-start">Start</label><input class="form-control" id="verbindung-start" name="start" required autocomplete="off" placeholder="Ort, Haltestelle oder Adresse" /></div>
            <div><label class="form-label" for="verbindung-ziel">Ziel</label><input class="form-control" id="verbindung-ziel" name="ziel" required autocomplete="off" placeholder="Ort, Haltestelle oder Adresse" /></div>
            <div><label class="form-label" for="verbindung-datum">Datum</label><input class="form-control" id="verbindung-datum" name="datum" type="date" required /></div>
            <div><label class="form-label" for="verbindung-zeit">Uhrzeit</label><input class="form-control" id="verbindung-zeit" name="zeit" type="time" required /></div>
            <fieldset class="mv-segmented mv-field--wide"><legend>Die Uhrzeit ist die</legend><label><input type="radio" name="zeitbezug" value="abfahrt" checked /><span>Abfahrt</span></label><label><input type="radio" name="zeitbezug" value="ankunft" /><span>Ankunft</span></label></fieldset>
            <div><label class="form-label" for="verbindung-verkehrsmittel">Verkehrsmittel (optional)</label><select class="form-select" id="verbindung-verkehrsmittel" name="verkehrsmittel"><option value="">Alle</option><option value="bahn">Bahn</option><option value="nahverkehr">Bus und Nahverkehr</option><option value="fernbus">Fernbus</option></select></div>
            <div><label class="form-label" for="verbindung-region">Region (optional)</label><select class="form-select" id="verbindung-region" name="region"><option value="">Deutschlandweit</option><option value="berlin-brandenburg">Berlin und Brandenburg</option><option value="hamburg">Hamburg</option><option value="muenchen">München</option><option value="rhein-main">Rhein-Main</option><option value="rhein-ruhr">Rhein-Ruhr</option><option value="stuttgart">Stuttgart</option></select></div>
          </div>
          <div class="mv-actions"><button class="btn btn-primary" type="submit">Fahrplanauskünfte anzeigen</button></div>
        </form>
        <div class="mv-connection-results" data-connection-results tabindex="-1" hidden>
          <div class="mv-connection-summary">
            <div><p class="kit-category">Deine Reise</p><p class="mv-connection-route" data-connection-summary></p></div>
            <button class="btn btn-outline-primary" type="button" data-connection-copy>Reise kopieren</button>
          </div>
          <p class="mv-form-status" data-connection-status role="status" aria-live="polite"></p>
          <h3 class="mv-connection-heading">Passende offizielle Fahrplanauskünfte</h3>
          <ul class="mv-provider-list" data-connection-providers></ul>
          <p class="mv-connection-note">Die Suche öffnet sich in einem neuen Tab beim Anbieter. Dort berechnet der Anbieter die Verbindung. MOVORA überträgt deine Eingaben nicht.</p>
        </div>
        <noscript><p class="mv-connection-note">Für die Auswahl der Fahrplanauskünfte wird JavaScript benötigt.</p></noscript>`,
  ranking: () => `<div class="mv-filters" data-ranking-filters role="group" aria-label="Kategorie wählen"></div>
        <p class="catalog-status" data-ranking-status role="status" aria-live="polite">Rangliste wird geladen.</p>
        <div data-ranking aria-busy="true"></div>
        <p class="mv-connection-note">Kein Score ist käuflich. Grau schraffiert heißt: nicht genug Daten, nie 0. Logos folgen, sobald Quelle und Nutzungsrecht geprüft sind.</p>`,
  levelScale: () => `<ol class="mv-scale" aria-label="Stufen des MOVORA Score">
          <li style="--level:var(--kit-score-red)"><strong>Kritisch</strong><span>0–39</span></li>
          <li style="--level:var(--kit-score-orange)"><strong>Angeschlagen</strong><span>40–59</span></li>
          <li style="--level:var(--kit-score-yellow)"><strong>Stabil</strong><span>60–74</span></li>
          <li style="--level:#5aa832"><strong>Gut</strong><span>75–89</span></li>
          <li style="--level:var(--kit-score-green)"><strong>Top</strong><span>ab 90</span></li>
          <li class="mv-scale-none"><strong>Nicht genug Daten</strong><span>kein Score</span></li>
        </ol>`,
  lockedPreview: (s) => `<aside class="mv-premium" aria-label="${esc(s.title)}">
          <ul class="mv-premium-blur" aria-hidden="true">${s.items.map((t) => `<li><span>${esc(t)}</span><span class="mv-skeleton-bar"></span></li>`).join("")}</ul>
          <div class="mv-premium-cta"><strong>${esc(s.cta)}</strong><a class="btn btn-primary btn-sm" href="${href(s.href ?? "unternehmen/preise/")}">${esc(s.label ?? "Business-Paket ansehen")}</a></div>
        </aside>`,
  catalog: () => `<form class="provider-filters row g-3" role="search" data-provider-search>
          <div class="col-lg-8"><label class="form-label" for="provider-query">Anbieter oder Stadt</label><input class="form-control form-control-lg" id="provider-query" name="q" type="search" autocomplete="off" placeholder="Anbieter oder Stadt suchen" /></div>
          <div class="col-lg-4 d-flex align-items-end"><button class="btn btn-primary btn-lg w-100" type="submit">Verzeichnis durchsuchen</button></div>
        </form>
        <p class="catalog-status" data-catalog-status role="status" aria-live="polite" aria-busy="true">Verzeichnis wird geladen.</p>
        <div class="row g-3 mv-catalog" data-provider-list aria-live="polite" aria-busy="true">
          <div class="col-md-6 col-xl-4" aria-hidden="true"><div class="provider-skeleton"><span class="skeleton-line skeleton-line--short"></span><span class="skeleton-line"></span><span class="skeleton-line skeleton-line--medium"></span></div></div>
        </div>`,
};

function section(s) {
  if (s.type === "hero") {
    return `<section class="mv-hero${s.image ? "" : " mv-hero--text"}">
        <div>
          ${s.badge ? `<span class="kit-badge kit-badge--${s.badgeTone ?? "info"}">${esc(s.badge)}</span>` : ""}
          <h1>${esc(s.title)}</h1>
          <p class="mv-lead">${esc(s.lead)}</p>
          ${actions(s.actions)}
          ${s.note ? `<p class="mv-hero-note">${icon("info")}<span>${esc(s.note)}</span></p>` : ""}
        </div>
        ${s.image ? visual(s.image, s.bubbles, true) : ""}
      </section>`;
  }
  if (s.type === "notice") return renderers.notice(s);
  const id = nextId();
  if (s.type === "cta") {
    return `<section class="mv-cta" aria-labelledby="${id}">
        <span class="kit-logo-mask kit-logo-mask--symbol kit-logo-mask--white" aria-hidden="true"></span>
        <div><h2 id="${id}">${esc(s.title)}</h2><p>${esc(s.text)}</p></div>
        ${actions(s.actions.map((action, index) => ({ ...action, style: index === 0 ? "btn-light" : "btn-outline-light" })))}
      </section>`;
  }
  if (s.type === "split") {
    return `<section class="mv-section${tone(s)}" aria-labelledby="${id}">
        <div class="mv-split${s.reverse ? " mv-split--reverse" : ""}">
          <div>
            ${s.eyebrow ? `<p class="kit-category">${esc(s.eyebrow)}</p>` : ""}
            <h2 id="${id}">${esc(s.title)}</h2>
            <p>${esc(s.text)}</p>
            ${checklist(s.points)}
            ${actions(s.actions)}
          </div>
          ${visual(s.image, s.bubbles)}
        </div>
      </section>`;
  }
  const body = renderers[s.type];
  if (!body) throw new Error(`Unknown section type: ${s.type}`);
  return `<section class="mv-section${tone(s)}"${s.anchor ? ` id="${s.anchor}"` : ""} aria-labelledby="${id}">
        <div class="mv-section-head${s.text ? "" : " mv-section-head--single"}">
          <div>${s.eyebrow ? `<p class="kit-category">${esc(s.eyebrow)}</p>` : ""}<h2 id="${id}">${esc(s.title)}</h2></div>
          ${s.text ? `<p>${esc(s.text)}</p>` : ""}
        </div>
        ${body(s)}
      </section>`;
}

function subnav(entry) {
  const siblings = sitePages.filter((candidate) => candidate.group === entry.group);
  if (siblings.length < 2) return "";
  return `<nav class="mv-subnav" aria-label="Bereich ${esc(groupLabels[entry.group])}"><ul>${siblings
    .map((candidate) => `<li><a href="${href(candidate.path)}"${candidate.path === entry.path ? ' aria-current="page"' : ""}>${esc(shortTitle(candidate.title))}</a></li>`)
    .join("")}</ul></nav>`;
}

function breadcrumbs(entry) {
  const crumbs = [["index.html", "Startseite"]];
  const groupRoot = sitePages.find((candidate) => candidate.group === entry.group);
  if (groupRoot && groupRoot.path !== entry.path) crumbs.push([groupRoot.path, shortTitle(groupRoot.title)]);
  return `<nav class="mv-breadcrumbs" aria-label="Brotkrümelnavigation"><ol>${crumbs
    .map(([target, label]) => `<li><a href="${href(target)}">${esc(label)}</a></li>`)
    .join("")}<li aria-current="page">${esc(shortTitle(entry.title))}</li></ol></nav>`;
}

const SITE_URL = "https://movora-lilac.vercel.app";
const OG_IMAGE = `${SITE_URL}/og-default.png`;
// Profile templates are one URL driven by ?slug=, so they point at their overview page.
const CANONICAL_OVERRIDES = { "anbieter/profil/": "anbieter/", "linien/profil/": "linien/", "fahrzeuge/profil/": "fahrzeuge/" };

function breadcrumbJsonLd(entry, url) {
  const items = [["Startseite", `${SITE_URL}/`]];
  const groupRoot = sitePages.find((candidate) => candidate.group === entry.group);
  if (groupRoot && groupRoot.path !== entry.path) items.push([shortTitle(groupRoot.title), `${SITE_URL}/${groupRoot.path}`]);
  items.push([shortTitle(entry.title), url]);
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
  };
  return `    <script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n`;
}

function seoHead(page, entry, title) {
  if (page.noindex) return "";
  const url = `${SITE_URL}/${CANONICAL_OVERRIDES[entry.path] ?? entry.path}`;
  return `${breadcrumbJsonLd(entry, url)}    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="MOVORA" />
    <meta property="og:locale" content="de_DE" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta name="twitter:card" content="summary_large_image" />
`;
}

export function renderPage(basePage) {
  headingIndex = 0;
  const seo = SEO_COPY[basePage.path];
  const page = { ...basePage, description: seo?.[1] ?? basePage.description, documentTitle: seo?.[0] ?? NOINDEX_TITLES[basePage.path] ?? basePage.documentTitle };
  const entry = sitePages.find((candidate) => candidate.path === page.path);
  if (!entry) throw new Error(`Page ${page.path} is missing from src/site-map.js`);
  const depth = page.path.split("/").filter(Boolean).length;
  const rootPath = Array(depth).fill("..").join("/");
  const [hero, ...rest] = page.sections;
  let sectionNumber = 0;
  const marked = (name, content) => {
    if (!content) return "";
    const label = esc(name).replace(/--/g, "—").replace(/\s+/g, " ");
    const number = ++sectionNumber;
    return `<!-- SECTION ${number} START: ${label} -->\n      ${content}\n      <!-- SECTION ${number} END: ${label} -->`;
  };
  const header = marked("Header und Menü", '<div data-site-header></div>');
  const crumbNav = marked("Brotkrümelnavigation", breadcrumbs(entry));
  const heroSection = marked(hero.title ?? "Hero", section(hero));
  const sectionNav = marked("Bereichsnavigation", subnav(entry));
  const content = rest.map((item) => marked(item.title ?? item.type, section(item))).join("\n      ");
  const footer = marked("Footer", '<div data-site-footer></div>');
  const html = `<!doctype html>
<html lang="de" data-type="software">
  <head>
    <meta charset="UTF-8" />
${ICON_LINKS}    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="page-type" content="software" />
    <meta name="theme-color" content="#f7f8fa" />
${page.noindex ? '    <meta name="robots" content="noindex, nofollow" />\n' : ""}    <meta name="description" content="${esc(page.description)}" />
    <title>${esc(page.documentTitle ?? entry.title)} – MOVORA</title>
${seoHead(page, entry, `${page.documentTitle ?? entry.title} – MOVORA`)}  </head>
  <body data-page="${page.nav ?? entry.group}" data-root="${rootPath}"${page.entity ? ` data-entity="${page.entity}"` : ""}>
    <!-- Generated by scripts/generate-pages.mjs from scripts/page-content.mjs. Edit the content file, not this page. -->
    <a class="skip-link" href="#main">Zum Inhalt</a>
    ${header}
    <main id="main" class="ui-kit mv-page">
      <div class="container">
      ${crumbNav}
      ${heroSection}
      ${sectionNav}
      ${content}
      </div>
    </main>
    ${footer}
    <script type="module" src="/src/${page.script ?? "app"}.js"></script>
  </body>
</html>
`;
  return html
    .replace(/(href|src)="~\//g, `$1="${rootPath}/`)
    .replace(/srcset="([^"]*)"/g, (_, value) => `srcset="${value.replaceAll("~/", `${rootPath}/`)}"`);
}

const ICON_LINKS = `    <link rel="icon" href="~/favicon.ico" sizes="48x48" />
    <link rel="icon" type="image/png" href="~/icon-192.png" sizes="192x192" />
    <link rel="apple-touch-icon" href="~/apple-touch-icon.png" />
    <link rel="manifest" href="~/manifest.webmanifest" />
`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const stale = [];
  for (const page of pages) {
    const html = renderPage(page);
    const file = resolve(root, page.path, "index.html");
    if (check) {
      const current = await readFile(file, "utf8").catch(() => "");
      if (current !== html) stale.push(page.path);
      continue;
    }
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  if (stale.length) {
    console.error(`Generated pages are out of date: ${stale.join(", ")}. Run npm run pages.`);
    process.exit(1);
  }
  console.log(check ? `${pages.length} generated pages are up to date.` : `Generated ${pages.length} pages.`);
}
