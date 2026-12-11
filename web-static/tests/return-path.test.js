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