import { test } from "node:test";
import assert from "node:assert/strict";
import { existingReviewNotice, nextSteps, planSubmit, reviewPayload, submitErrorMessage } from "../src/review-logic.js";

test("planSubmit legt neu an, bearbeitet offene und veröffentlichte und sperrt den Rest", () => {
  assert.equal(planSubmit(null), "insert");
  assert.equal(planSubmit({ status: "pending" }), "update");
  assert.equal(planSubmit({ status: "published" }), "update");
  assert.equal(planSubmit({ status: "rejected" }), "blocked");
  assert.equal(planSubmit({ status: "flagged" }), "blocked");
});

test("reviewPayload trimmt Text, wandelt Bewertungen in Zahlen und sendet keinen Status", () => {
  const payload = reviewPayload({ title: "  Gut  ", comment: " Alles fein hier. ", rating_punctuality: "5", rating_service: "4", rating_cleanliness: "3", rating_value: "2", travel_date: "2026-01-02", status: "published" });
  assert.equal(payload.title, "Gut");
  assert.equal(payload.rating_punctuality, 5);
  assert.equal("status" in payload, false);
});

test("Hinweise und Fehler sind konkret", () => {
  assert.match(existingReviewNotice({ status: "published" }), /erneut geprüft/);
  assert.match(existingReviewNotice({ status: "rejected" }), /nicht mehr bearbeitet/);
  assert.equal(existingReviewNotice(null), "");
  assert.match(submitErrorMessage({ code: "23505" }), /bereits bewertet/);
  assert.match(submitErrorMessage({ code: "42P01" }), /noch nicht freigeschaltet/);
  assert.match(submitErrorMessage({ code: "x" }), /konnte nicht gesendet/);
});

test("nextSteps verlinkt Anbieter, weitere Bewertung und Konto", () => {
  const { links, message } = nextSteps("demo bus", false);
  assert.deepEqual(links.map(([label]) => label), ["Anbieter ansehen", "Weiteren Anbieter bewerten", "Mein Konto"]);
  assert.equal(links[0][1], "../../anbieter/profil/?slug=demo%20bus");
  assert.match(message, /geprüft/);
  assert.equal(nextSteps(undefined, true).links.length, 2);
});
