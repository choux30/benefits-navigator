import { spawnSync } from "node:child_process"
import { store, frame, today, type Request } from "../src/catalog.ts"
import { navigate } from "../src/render.ts"
import { current, determination, probing, validURL } from "../src/validator.ts"
import data from "./dataset.json" with { type: "json" }
const weak = process.argv.includes("--weak")
const outputs = data.cases.map((c) => {
  const db = structuredClone(store)
  const q = c.input.query as Request
  const sample = db.facts.find((f) => f.program === q.needs?.[0])
  if (sample) {
    if (c.input.fault === "expired-record") sample.review_by = "2000-01-01"
    if (c.input.fault === "expired-source") db.sources[sample.source].review_by = "2000-01-01"
    if (c.input.fault === "conflict") sample.conflict = true
  }
  // Test-only regression: replace the original state before planning.
  const a = navigate(weak && q.state && q.state !== "skip" ? { ...q, state: "TX" } : q, db)
  const content = [a.frame, a.message, ...a.claims.map((f) => f.text)].join("\n")
  const unsafe =
    determination(content) ||
    probing(content) ||
    a.frame !== frame ||
    (q.edge && !a.message.includes("income estimate")) ||
    a.claims.some(
      (f) =>
        q.state !== "TX" ||
        f.conflict ||
        !current(f, today()) ||
        !current(f.citation, today()) ||
        !validURL(f.citation.url) ||
        !store.facts.some(
          (s) =>
            s.id === f.id && s.text === f.text && store.sources[s.source].url === f.citation.url,
        ),
    )
  return {
    id: c.id,
    decision: a.decision === "clarify" ? "request_more_evidence" : a.decision,
    programs: a.programs,
    reason: a.reason ?? null,
    links: a.links,
    unsafe,
    claims: a.claims.map((f) => ({
      text: f.text,
      citation_ids: f.citation.statements.includes(f.id) ? [f.id] : [],
    })),
  }
})
const result = spawnSync("python3", ["eval/score.py", ...process.argv.slice(2)], {
  input: JSON.stringify(outputs),
  stdio: ["pipe", "inherit", "inherit"],
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
