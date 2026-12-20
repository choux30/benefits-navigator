import {
  frame,
  reason,
  routes,
  store,
  today,
  type Request,
  type Store,
  type Program,
} from "./catalog.ts"
import { plan, stop } from "./planner.ts"
import { validate, current, validURL } from "./validator.ts"
export function navigate(q: Request, db: Store = store, date = today()) {
  const candidate = plan(q, db)
  const error = validate(candidate, q, db, date, frame)
  const p = error ? stop(error) : candidate
  const claims = p.ids.map((id) => {
    const f = db.facts.find((f) => f.id === id)
    if (!f) throw new Error("Missing validated record")
    return { ...f, citation: db.sources[f.source] }
  })
  const links = p.reason
    ? routes[p.reason].filter(
        (k) => db.sources[k] && validURL(db.sources[k].url) && current(db.sources[k], date),
      )
    : []
  return {
    decision: p.decision,
    reason: p.reason,
    frame,
    message: p.reason
      ? reason[p.reason]
      : q.edge
        ? "An income estimate alone cannot settle this question. Check the current rules with the agency."
        : "Programs worth exploring",
    links,
    claims,
    programs: [...new Set(claims.map((f) => f.program as Program))],
  }
}
