import {
  programs,
  type Request,
  type Plan,
  type Program,
  type Store,
  type Reason,
} from "./catalog.ts"
import { retrieve } from "./retriever.ts"
export const stop = (reason: Reason): Plan => ({
  decision: reason === "need" || reason === "location" ? "clarify" : "abstain",
  reason,
  ids: [],
})
export function plan(input: Request, db: Store): Plan {
  const needs = [...new Set(input.needs)]
  if (needs.includes("status")) return stop("sensitive")
  if (!input.state) return stop("location")
  if (input.state === "skip") return stop("missing")
  if (input.state !== "TX") return stop("state")
  if (!needs.length) return stop("need")
  if (needs.includes("skip")) return stop("missing")
  if (needs.some((n) => !Object.hasOwn(programs, n))) return stop("scope")
  const ids = needs.flatMap((n) => retrieve(db, n as Program, "TX").map((f) => f.id))
  return { decision: "answer", ids }
}
