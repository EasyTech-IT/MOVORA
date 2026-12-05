import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";

test("each supplied logo variant has a transparent 4K-wide PNG export", async () => {
  for (const variant of ["primary", "symbol", "wordmark"]) {
    const png = await readFile(new URL(`../public/brand/movora-${variant}-4k.png`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), 3840);
    assert.equal(png[25], 6);
  }
});
