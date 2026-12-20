import { households } from "../src/scenarios.ts"
import { navigate } from "../src/render.ts"
const [state = "TX", ...needs] = process.argv.slice(2)
const a = navigate({ state, needs: needs.length ? needs : households[0].needs })
console.log(a.decision, a.frame, a.message)
for (const f of a.claims) console.log(f.program, f.topic, f.text, f.jurisdiction, f.citation.url)
import { store } from "../src/catalog.ts"
for (const key of a.links) console.log(store.sources[key].url)
