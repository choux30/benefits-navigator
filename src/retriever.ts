import type { Fact, Program, Store } from "./catalog.ts"
// Ranking never silently drops a conflicting or expired record.
export function retrieve(db: Store, program: Program, state: string, topic = "summary"): Fact[] {
  const score = (f: Fact) => Number(f.topic === topic) * 10 + Number(f.jurisdiction === state)
  return db.facts
    .filter((f) => f.program === program && (f.jurisdiction === "US" || f.jurisdiction === state))
    .sort((a, b) => score(b) - score(a))
}
