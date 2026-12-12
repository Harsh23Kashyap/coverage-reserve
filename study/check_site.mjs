import fs from "node:fs";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { solve } from "../website/engine.mjs";
const records = JSON.parse(fs.readFileSync("results/records.json")),
  index = JSON.parse(fs.readFileSync("website/index.json"));
let checks = 0;
for (const r of records) {
  const entry = index.cases[r.id - 1],
    body = fs.readFileSync(`website/${entry.file}`);
  assert.equal(
    crypto.createHash("sha256").update(body).digest("hex"),
    entry.sha256,
  );
  assert.deepEqual(JSON.parse(body), r);
  for (let c = -1; c < 16; c++) {
    const points = r.points.concat(c < 0 ? [] : [index.candidates[c]]),
      saved = c < 0 ? r.base : r.options[c];
    for (let removed = -1; removed < points.length; removed++) {
      const value = solve(points.filter((_, i) => i !== removed));
      assert.ok(
        Math.abs(
          value.radius - (removed < 0 ? saved.nominal : saved.outages[removed]),
        ) < 1e-12,
      );
      checks++;
    }
  }
}
console.log(JSON.stringify({ checks, passed: true }));
