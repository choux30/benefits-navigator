import type { Program } from "./catalog.ts"
export const households: { name: string; story: string; needs: Program[] }[] = [
  {
    name: "Single parent",
    story: "Maya needs groceries and health coverage for her son.",
    needs: ["snap", "medicaid-chip"],
  },
  {
    name: "Three generations",
    story: "Rosa shares food and utility costs with her family.",
    needs: ["snap", "liheap"],
  },
  {
    name: "College student",
    story: "Jordan is looking for help paying for a first degree.",
    needs: ["pell"],
  },
  {
    name: "Older adult",
    story: "Evelyn pays for food and cooling on a fixed income.",
    needs: ["liheap", "snap"],
  },
  {
    name: "Recent job loss",
    story: "Sam lost his job and needs food and health coverage.",
    needs: ["medicaid-chip", "snap"],
  },
]
