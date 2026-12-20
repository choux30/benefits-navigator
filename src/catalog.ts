import snap from "../statements/snap.json" with { type: "json" }
import health from "../statements/medicaid-chip.json" with { type: "json" }
import pell from "../statements/pell.json" with { type: "json" }
import energy from "../statements/liheap.json" with { type: "json" }
import sources from "../sources/register.json" with { type: "json" }

export const programs = {
  snap: { name: "Food assistance", short: "SNAP", action: "Texas food benefits", icon: "food" },
  "medicaid-chip": {
    name: "Health coverage",
    short: "Medicaid and CHIP",
    action: "Health coverage applications",
    icon: "health",
  },
  pell: {
    name: "College costs",
    short: "Federal Pell Grant",
    action: "Federal student aid application",
    icon: "school",
  },
  liheap: { name: "Energy bills", short: "LIHEAP", action: "Help for Texans", icon: "energy" },
} as const
export type Program = keyof typeof programs
export type Fact = Omit<(typeof snap)[number], "effective_until"> & {
  effective_until: string | null
}
export type Source = Omit<typeof sources.food, "statements" | "programs"> & {
  statements: string[]
  programs: string[]
}
export type Store = { facts: Fact[]; sources: Record<string, Source> }
export const store: Store = { facts: [...snap, ...health, ...pell, ...energy], sources }
export const checked = Object.values(store.sources)
  .map((s) => s.checked_on)
  .sort()[0]
export const today = () => new Date().toISOString().slice(0, 10)
export type Request = { state?: string; needs?: string[]; edge?: "near" | "above" | "below" }
export const frame = "For guidance only. The agency or school decides eligibility."
export const reason = {
  state: "This guide covers Texas only. Check the agency in the household’s state.",
  scope: "That topic is outside this guide. Try the federal benefits finder.",
  sensitive:
    "This guide cannot advise on immigration status. Use the official directory to find qualified help.",
  missing:
    "There isn’t enough information to suggest a program. Try another example or use the benefits finder.",
  location: "Which state is this example in?",
  need: "What does this household need help with?",
  stale: "A source needs a new review. We’ve paused this guidance until it’s checked.",
  conflict: "The sources need to be checked against each other. We’ve paused this guidance.",
  invalid: "We couldn’t verify the guidance for this example. Please check with an agency.",
}
export type Reason = keyof typeof reason
export type Plan = { decision: "answer" | "abstain" | "clarify"; ids: string[]; reason?: Reason }
export const routes: Record<Reason, string[]> = {
  state: ["state"],
  scope: ["finder"],
  sensitive: ["legal", "state"],
  missing: ["finder"],
  location: [],
  need: [],
  stale: ["finder"],
  conflict: ["finder"],
  invalid: ["finder"],
}
