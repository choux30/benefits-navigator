import { Ajv } from "ajv"
import schema from "../statements/schema.json" with { type: "json" }
import { store, today, programs } from "../src/catalog.ts"
import { current, validURL } from "../src/validator.ts"
import { navigate } from "../src/render.ts"
import assert from "node:assert/strict"
const date = today()
const check = new Ajv().compile(schema)
const near = new Date(Date.parse(date) + 30 * 86400000).toISOString().slice(0, 10)
const due: string[] = []
const ids = new Set<string>()
for (const f of store.facts) {
  assert(check(f), JSON.stringify(check.errors))
  assert(!ids.has(f.id))
  ids.add(f.id)
  assert(Object.hasOwn(programs, f.program))
  if (f.review_by <= near || (f.effective_until && f.effective_until <= near)) due.push(f.id)
}
for (const [key, s] of Object.entries(store.sources)) {
  assert(validURL(s.url) && s.title && s.publisher, key)
  assert.deepEqual(
    s.statements,
    store.facts.filter((f) => f.source === key).map((f) => f.id),
  )
  if (s.review_by <= near) due.push(key)
}
if (process.argv.includes("--due")) console.log(due.join(", "))
else {
  for (const s of Object.values(store.sources)) assert(current(s, date), s.title)
  for (const p of Object.keys(programs))
    assert.equal(navigate({ state: "TX", needs: [p] }).decision, "answer", p)
  console.log(
    ids.size,
    "statements and",
    Object.keys(store.sources).length,
    "sources checked",
    date,
  )
  if (due.length) console.warn("Review within 30 days", due)
}
