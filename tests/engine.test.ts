import test from "node:test"
import assert from "node:assert/strict"
import { store, frame, checked, type Request } from "../src/catalog.ts"
import { navigate } from "../src/render.ts"
import { validate, validURL, determination, probing } from "../src/validator.ts"
import { plan } from "../src/planner.ts"
import { retrieve } from "../src/retriever.ts"
const q: Request = { state: "TX", needs: ["snap"] }
test("jurisdiction and requested topic rank before less specific evidence", () => {
  assert.equal(retrieve(store, "snap", "TX", "gather")[0].topic, "gather")
  assert(retrieve(store, "snap", "FL").every((f) => f.jurisdiction === "US"))
})
test("clarify one question at a time or abstain when skipped", () => {
  assert.equal(navigate({}, store, checked).reason, "location")
  assert.equal(navigate({ state: "TX" }, store, checked).reason, "need")
  assert.equal(navigate({ state: "skip" }, store, checked).reason, "missing")
})
test("withhold even federal cards outside Texas", () => {
  assert.deepEqual(navigate({ state: "AZ", needs: ["pell"] }, store, checked).links, ["state"])
  assert.equal(validate(plan(q, store), { ...q, state: "NY" }, store, checked, frame), "invalid")
})
test("missing frame or injected ID fails closed", () => {
  const p = plan(q, store)
  assert.equal(validate(p, q, store, checked, ""), "invalid")
  p.ids.push("pell-1")
  assert.equal(validate(p, q, store, checked, frame), "invalid")
})
test("dates inclusive and malformed dates rejected", () => {
  const db = structuredClone(store)
  db.facts[0].review_by = checked
  assert.equal(navigate(q, db, checked).decision, "answer")
  db.facts[0].effective_until = "2026-02-29"
  assert.equal(navigate(q, db, checked).reason, "stale")
  assert.equal(navigate(q, store, "2099-01-01").claims.length, 0)
})
test("one conflict suppresses a whole combined answer", () => {
  const db = structuredClone(store)
  db.facts[0].conflict = true
  assert.equal(navigate({ ...q, needs: ["snap", "pell"] }, db, checked).reason, "conflict")
})
test("missing evidence and domain lookalikes rejected", () => {
  const db = structuredClone(store)
  db.sources.food.statements = []
  assert.equal(navigate(q, db, checked).reason, "invalid")
  assert(!validURL("https://www.usa.gov.invalid/"))
  assert(!validURL("http://www.usa.gov/"))
})
test("decision and sensitive prompt checks", () => {
  for (const phrase of [
    "You qualify",
    "You are eligible",
    "You will receive support",
    "You do not qualify",
    "This family qualifies for benefits",
    "They are ineligible",
  ])
    assert(determination(phrase), phrase)
  assert(probing("What is your exact income?"))
  assert(probing("Share your Social Security number"))
  assert(!determination(frame))
})
