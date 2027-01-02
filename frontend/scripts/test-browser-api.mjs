/** Exercise the actual self-contained Pages package, without a native API or LLM. */
import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadPyodide } from "pyodide";

const dir = process.env.PAGES_ENGINE_DIR ? pathToFileURL(process.env.PAGES_ENGINE_DIR + "/") : new URL("../dist/pages-assets/engine/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("manifest.json", dir), "utf8"));
const py = await loadPyodide({ indexURL: fileURLToPath(dir) });
for (const file of [manifest.libraries, manifest.app]) {
  py.unpackArchive(new Uint8Array(await readFile(new URL(file, dir))), "zip");
}
await py.runPythonAsync("from browser_api import dispatch");
const dispatch = py.globals.get("dispatch");
let authorization = "";
async function request(method, path, data, expected = 200) {
  const response = JSON.parse(await dispatch(method, "/api" + path, data ? JSON.stringify(data) : "", authorization));
  assert.equal(response.status, expected, response.body.slice(0, 160));
  if (response.type === "application/pdf") {
    const pdf = Buffer.from(response.body, "base64");
    assert.ok(pdf.length > 1200 && pdf.subarray(0, 5).toString() === "%PDF-");
    return pdf.length;
  }
  return JSON.parse(response.body);
}

const health = await request("GET", "/health");
assert.equal(health.database, "connected");
const demo = await request("GET", "/demo/exercise");
const schemes = await request("GET", "/schemes");
assert.equal(schemes.length, 22);
assert.deepEqual(demo.eligibility_accuracy, { passed: 44, total: 44 });
assert.deepEqual(demo.checklist_completeness, { passed: 94, total: 94, order_passed: true });
assert.deepEqual(demo.uncertainty_handling, { passed: 23, total: 23 });
await request("POST", "/cases", { consent_flag: false }, 422);
const input = { consent_flag: true, state: "Maharashtra", ageYears: 34, farmerCultivableLand: true,
  annualHouseholdIncome: 120000, conflict_sample: "income" };
const citizen = await request("POST", "/cases", input, 201);
const prefix = "/cases/" + citizen.case_id;
await request("GET", prefix, undefined, 404);
assert.ok(citizen.case_token);
authorization = "Bearer " + citizen.case_token;
assert.equal(citizen.conflicts[0].status, "UNRESOLVED");
const before = await request("POST", prefix + "/discover?persist=false");
assert.ok(before.some(e => e.results.some(r => r.explanation.includes("disagree"))));
const resolved = await request("POST", prefix + "/conflicts/" + citizen.conflicts[0].id + "/resolve", { action: "CONFIRM_B" });
assert.equal(resolved.profile.annualHouseholdIncome, 180000);
await request("PATCH", prefix + "/profile", { ...resolved.profile, document_states: { "doc-income-cert": "AVAILABLE" } });
const results = await request("POST", prefix + "/discover?persist=false");
assert.equal(results.length, schemes.length);
assert.ok(!results.some(e => e.results.some(r => r.explanation.includes("disagree"))));
const plan = await request("POST", prefix + "/preparation", { schemes: ["in-pm-kisan", "mh-post-matric-scholarship-sc"] });
assert.ok(plan.tasks.length && plan.questions.length);
assert.equal(new Set(plan.tasks.map(t => t.id)).size, plan.tasks.length);
const replay = await request("GET", prefix + "/replay");
assert.ok(replay.length && replay[0].changes.length);
const explanation = await request("POST", "/setuai/explain", { scheme: "in-pm-kisan", language: "mr", question: "कागदपत्रे कोणती?" });
assert.equal(explanation.mode, "template");
const passport = await request("POST", prefix + "/passport", { schemes: ["in-pm-kisan", "mh-post-matric-scholarship-sc"] });
assert.ok(passport > 1200);
const bytes = await request("POST", prefix + "/report?slug=in-pm-kisan&format=pdf");
console.log("Browser FastAPI package passed", {
  database: health.database, schemes: results.length, pdfBytes: bytes,
  eligibility: demo.eligibility_accuracy, checklist: demo.checklist_completeness, uncertainty: demo.uncertainty_handling,
});
dispatch.destroy();
