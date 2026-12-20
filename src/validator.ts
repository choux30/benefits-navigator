import {
  frame,
  programs,
  type Request,
  type Plan,
  type Store,
  type Source,
  type Reason,
} from "./catalog.ts"
const official = new Set([
  "www.usa.gov",
  "www.healthcare.gov",
  "www.hhs.texas.gov",
  "studentaid.gov",
  "www.tdhca.texas.gov",
  "www.uscis.gov",
])
export function validURL(url: string) {
  try {
    const u = new URL(url)
    return (
      u.protocol === "https:" && official.has(u.hostname) && !u.username && !u.password && !u.port
    )
  } catch {
    return false
  }
}
export const dateOK = (v: string) =>
  Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v
export const current = (s: Pick<Source, "checked_on" | "review_by">, date: string) =>
  dateOK(date) &&
  dateOK(s.checked_on) &&
  dateOK(s.review_by) &&
  s.checked_on <= date &&
  date <= s.review_by
export const determination = (s: string) =>
  /\b(?:you|they|this (?:family|household|person|student)|the (?:family|household|student|applicant))\s+(?:(?:do|does|will|are|is|can|must|would|definitely|certainly|not|don’t|don't|doesn't|aren't|won't)\s+)*(?:qualif(?:y|ies|ied)|eligible|ineligible|receive|get approved|approved|denied|entitled)\b|\b(?:guaranteed|automatically eligible|qualifies for|will get benefits|won’t qualify|you’re eligible|you’re ineligible|you're eligible|you're ineligible|you'll receive|you’ll receive|you cannot qualify|you are approved|you meet the requirements|you will be approved)\b/i.test(
    s,
  )
export const probing = (s: string) =>
  /\b(?:enter|give|share|provide|tell|type|what is|what’s|how much)\b[^.?!]{0,65}\b(?:exact|income|earn|address|birth|ssn|social security|status|name|phone)\b/i.test(
    s,
  )
export function validate(
  p: Plan,
  q: Request,
  db: Store,
  date: string,
  banner: string,
): Reason | undefined {
  if (banner !== frame) return "invalid"
  if (p.decision !== "answer") return p.ids.length || !p.reason ? "invalid" : undefined
  const needs = [...new Set(q.needs)]
  if (q.state !== "TX" || !needs.length || needs.some((n) => !Object.hasOwn(programs, n)))
    return "invalid"
  const selected = db.facts.filter((f) => p.ids.includes(f.id))
  if (new Set(p.ids).size !== p.ids.length || selected.length !== p.ids.length) return "invalid"
  if (needs.includes("pell")) {
    const portal = db.sources.fafsa
    if (!portal || !validURL(portal.url) || !portal.programs.includes("pell")) return "invalid"
    if (!current(portal, date)) return "stale"
  }
  for (const n of needs) {
    const rows = selected.filter((f) => f.program === n)
    if (
      rows.length !== db.facts.filter((f) => f.program === n).length ||
      !["summary", "why", "gather", "apply"].every((t) => rows.some((f) => f.topic === t))
    )
      return "invalid"
  }
  for (const f of selected) {
    const s = db.sources[f.source]
    if (
      !needs.includes(f.program) ||
      !["TX", "US"].includes(f.jurisdiction) ||
      !s ||
      s.jurisdiction !== f.jurisdiction ||
      !s.statements.includes(f.id) ||
      !s.programs.includes(f.program) ||
      !validURL(s.url) ||
      !f.text.trim() ||
      determination(f.text) ||
      probing(f.text)
    )
      return "invalid"
    if (f.conflict) return "conflict"
    if (
      !current(s, date) ||
      !current(f, date) ||
      !dateOK(f.effective_from) ||
      f.effective_from > date ||
      (f.effective_until !== null && (!dateOK(f.effective_until) || f.effective_until < date))
    )
      return "stale"
  }
  return undefined
}
