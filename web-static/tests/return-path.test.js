import assert from "node:assert/strict";
import test from "node:test";
import { safeReturnPath } from "../src/return-path.js";

const origin = "https://movora-lilac.vercel.app";

test("return path accepts internal paths and keeps query and hash", () => {
  assert.equal(safeReturnPath("/bewertungen/schreiben/?anbieter=abc", origin), "/bewertungen/schreiben/?anbieter=abc");
  assert.equal(safeReturnPath("/anbieter/#liste", origin), "/anbieter/#liste");
});

test("return path rejects external, protocol-relative and script targets", () => {
  for (const bad of ["https://evil.example/", "//evil.example", "/\\evil.example", "javascript:alert(1)", "evil", "", null, undefined]) {
    assert.equal(safeReturnPath(bad, origin), null, String(bad));
  }
});
import { rememberReturnPath, takeReturnPath } from "../src/return-path.js";
import { signupErrorMessage } from "../src/auth-messages.js";

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) };
}

test("remembered return path is returned once and only within 24 hours", () => {
  const storage = memoryStorage();
  rememberReturnPath("/bewertungen/schreiben/?anbieter=abc", storage, 1000);
  assert.equal(takeReturnPath(storage, 2000, origin), "/bewertungen/schreiben/?anbieter=abc");
  assert.equal(takeReturnPath(storage, 2000, origin), null);
  rememberReturnPath("/x/", storage, 0);
  assert.equal(takeReturnPath(storage, 25 * 60 * 60 * 1000, origin), null);
  rememberReturnPath("//evil.example", storage, 0);
  assert.equal(takeReturnPath(storage, 1, origin), null);
});

test("signup errors map to specific messages", () => {
  assert.match(signupErrorMessage({ code: "user_already_exists" }), /schon ein Konto/);
  assert.match(signupErrorMessage({ code: "weak_password" }), /zu schwach/);
  assert.match(signupErrorMessage({ code: "email_address_invalid" }), /E-Mail-Adresse/);
  assert.match(signupErrorMessage({ status: 429 }), /Zu viele Versuche/);
  assert.match(signupErrorMessage({ code: "unknown" }), /nicht erstellt werden/);
});
