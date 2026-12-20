import {
  store,
  checked,
  frame,
  today,
  programs,
  type Program,
  type Request,
} from "../src/catalog.ts"
import { navigate } from "../src/render.ts"
import { current, validURL } from "../src/validator.ts"
import { households } from "../src/scenarios.ts"
import { portrait } from "./portraits.ts"

const paths: Record<string, string> = {
  about: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01",
  sources: "M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15",
  shield: "M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3M8 12l3 3 5-6",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  guide: "M9 5H5v16h14V5h-4M9 3h6v4H9zM9 12h6m-6 4h4",
  privacy: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2",
  date: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4",
  food: "M3 9h18l-2 12H5zM7 9l4-6m6 6-4-6m-3 11v-6m4 6v-6",
  energy: "M13 2L4 14h7l-1 8 10-13h-8z",
  school: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v8",
  health: "M12 21C-6 10 5-2 12 6c7-8 18 4 0 15M8 12h8m-4-4v8",
  print: "M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6z",
}
function icon(key: string) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
}
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q) as T
const dialog = $<HTMLDialogElement>("dialog")
const main = $("main")
const fmt = (s: string) =>
  new Date(`${s}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
const stamp = `Sources checked on ${fmt(checked)}`
$("#date").innerHTML = icon("date") + stamp
for (const k of ["sources", "about", "privacy"])
  $(`[data-go="${k}"]`).insertAdjacentHTML("afterbegin", icon(k))
const esc = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
function link(k: string, label?: string) {
  const s = store.sources[k]
  return validURL(s.url) && current(s, today())
    ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(label ?? s.title)}<span class="sr"> (opens a new tab)</span></a>`
    : "Link pending review"
}
function info(k: string) {
  const sources = k === "sources"
  $("#info").innerHTML =
    `<h2 id="title" tabindex="-1">${sources ? "Official sources" : k === "privacy" ? "Your privacy" : "How it works"}</h2>${
      sources
        ? `<p>${stamp}. This independent demo is awaiting owner review. Links open in a new tab.</p>${Object.entries(
            store.sources,
          )
            .map(
              ([id, s]) =>
                `<p class="source">${link(id)}<br><small>${esc(s.publisher)} · Review by ${fmt(s.review_by)}</small></p>`,
            )
            .join("")}`
        : k === "privacy"
          ? "<p>Your choices stay in this tab. The guide never saves or sends answers. Start over or reload to clear them.</p><p>Opening an agency link takes you to another site with its own privacy policy. A printout or saved PDF may show your chosen programs.</p>"
          : `<p>Pick a fictional Texas household or use the guided questions. You can skip either question.</p><p>The guide matches topics to programs. It never checks eligibility or estimates awards. Open a program to find a document checklist, citations and official application steps.</p><p>Outside Texas, we’ll point you to a state agency. We also pause guidance when sources need review.</p><p>${frame} This is an independent practice tool. The owner has yet to review the guidance.</p>`
    }`
  dialog.showModal()
  $("#title").focus()
  dialog.scrollTop = 0
}
const start = '<button class="text" data-go="reset">Start over</button>'
let step = 0,
  chosen = -1
let q: Request = {}
function show(html: string, first = false) {
  main.innerHTML = html
  const heading = $("h1")
  document.title = `${heading.textContent} | Benefits Navigator`
  if (!first) {
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
}
function home(first = false) {
  q = {}
  step = 0
  chosen = -1
  show(
    `<div class="hero"><div class="wrap">
 <div class="eyebrow tags">${icon("pin")}Texas guide <span></span> Practice demo <small>${stamp}</small></div>
 <h1>Explore public benefits</h1>
 <p>Find programs worth exploring, see what to gather, and learn where to apply.</p>
 <div class="note">${icon("shield")}${frame}</div></div></div>
 <section class="wrap pick"><div class="bar pickhead"><div><h2>Choose a household</h2><p>Pick a fictional example to explore programs for that household.</p></div><button class="primary" data-go="guide">${icon("guide")}Use guided questions</button></div>
 <div class="grid">${households.map((h, i) => `<button class="card" data-go="case" data-id="${i}">${portrait(i)}<span class="body"><strong>${h.name}</strong><span>${h.story}</span><b>View programs</b></span></button>`).join("")}</div>
 </section>`,
    first,
  )
}
const opts = [
  ["TX", "Texas"],
  ["other", "Another state or territory"],
]
const needs = [
  ...Object.entries(programs).map(([k, p]) => [k, p.name]),
  ["other", "A different benefit"],
  ["status", "Immigration questions"],
]
function guide() {
  const second = step === 1
  show(`<section class="narrow"><div class="bar"><span class="eyebrow">Guided questions</span>${start}</div>
 <div class="progress"><span style="width:${second ? 100 : 50}%"></span></div>
 <p>Step ${step + 1} of 2 · ${second ? "Last question" : "1 question left"}</p>
 <h1>${second ? "What does the household need help with?" : "Where does the household live?"}</h1>
 <p>${second ? "Select all that apply. Choose a different benefit or immigration questions on its own." : "Use a fictional example. This guide covers Texas."}</p>
 <div id="error" tabindex="-1" role="alert"></div>
 <fieldset><legend class="sr">${second ? "Topics" : "Location"}</legend>${(second ? needs : opts).map(([k, l]) => `<label><input name="pick" type="${second ? "checkbox" : "radio"}" value="${k}" ${(second ? q.needs?.includes(k) : q.state === k) ? "checked" : ""}>${l}</label>`).join("")}</fieldset>
 <div class="bar"><button data-go="back">Back</button><button data-go="skip">Skip</button><button class="primary" data-go="next">${second ? "View programs" : "Continue"}</button></div></section>`)
}
function advance(skip: boolean) {
  const selections = [...document.querySelectorAll<HTMLInputElement>("fieldset input:checked")].map(
    (e) => e.value,
  )
  if (
    !skip &&
    (!selections.length ||
      (selections.length > 1 && selections.some((n) => !Object.hasOwn(programs, n))))
  ) {
    $("#error").textContent = !selections.length
      ? "Choose an option or use Skip."
      : "Choose a different benefit or immigration questions separately."
    $("#error").focus()
    return
  }
  if (step === 0) {
    q.state = skip ? "skip" : selections[0]
    if (q.state !== "other") {
      step++
      guide()
      return
    }
    q.needs = []
  } else q.needs = skip ? ["skip"] : selections
  results()
}
function results() {
  const a = navigate(q)
  const program = (p: Program, i: number) => {
    const meta = programs[p]
    const facts = a.claims.filter((f) => f.program === p)
    const rows = (topic: string) =>
      facts
        .filter((f) => f.topic === topic)
        .map((f) => {
          const cite = `<span class="cite">${link(f.source, `${f.jurisdiction === "TX" ? "Texas" : "Federal"} · ${f.citation.title}`)}</span>`
          return topic === "gather"
            ? `<div class="item"><label><input type="checkbox">${esc(f.text)}</label>${cite}</div>`
            : `<div class="fact">${esc(f.text)}${cite}</div>`
        })
        .join("")
    const target =
      p === "pell" ? "fafsa" : (facts.find((f) => f.topic === "apply")?.source ?? "finder")
    return `<details ${i === 0 ? "open" : ""}><summary><h2>${icon(meta.icon)}<span>${meta.name}<small>${meta.short}</small></span></h2></summary><div class="detail">
 ${rows("summary")}<h3>Why this might fit</h3>${rows("why")}<h3>What to gather</h3>${rows("gather")}
 <h3>Where to apply</h3>${rows("apply")}${rows("help")}<div class="actions">${link(target, meta.action)}<button data-go="print" data-id="${i}">${icon("print")}Print this checklist</button></div>
 <div class="paper">${[...new Set([...facts.map((f) => f.source), target])].map((k) => `<p>${esc(store.sources[k].title)} · ${esc(store.sources[k].url)}</p>`).join("")}</div></div></details>`
  }
  show(`<section class="narrow results"><div class="bar tools"><button data-go="return">Back</button>${start}</div>
 <div class="eyebrow">${chosen < 0 ? "Guided questions" : `Fictional Texas household · ${households[chosen].name}`}</div>
 <h1>${a.decision === "answer" ? "Programs worth exploring" : "Where to get help"}</h1>
 ${chosen < 0 ? "" : `<p>${households[chosen].story}</p>`}<div class="notice">${icon("shield")}${a.frame}</div>
 ${
   a.decision === "answer"
     ? `<p class="hint">Open each program for a checklist and official links. Gather only what applies. Confirm what you need with the agency.</p>${a.programs.map(program).join("")}`
     : `<h2>We paused here</h2><p>${a.message}</p>${a.links.map((k) => `<p>${link(k)}</p>`).join("") || "<p>Use Back to change the example or contact a local social service office directly.</p>"}`
 }
 <p class="checked">${stamp} · Practice guide</p></section>`)
}
document.addEventListener("click", (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>("button[data-go]")
  if (!btn) return
  const { go, id } = btn.dataset
  switch (go) {
    case "close":
      dialog.close()
      break
    case "sources":
    case "about":
    case "privacy":
      info(go)
      break
    case "reset":
    case "home":
      home()
      break
    case "case":
      chosen = Number(id)
      q = { state: "TX", needs: households[chosen].needs }
      results()
      break
    case "guide":
      guide()
      break
    case "next":
    case "skip":
      advance(go === "skip")
      break
    case "return":
      if (chosen >= 0) home()
      else guide()
      break
    case "back":
      if (step) {
        step--
        guide()
      } else home()
      break
    case "print": {
      const d = document.querySelectorAll("details")[Number(id)]
      d.classList.add("selected")
      window.print()
      d.classList.remove("selected")
      break
    }
  }
})
// A cached tab returning from another page must not restore a household.
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    dialog.close()
    home()
  }
})
let day = today()
function checkDay() {
  if (day !== today()) {
    day = today()
    dialog.close()
    if (main.querySelector(".results")) results()
  }
}
document.addEventListener("visibilitychange", checkDay)
window.addEventListener("beforeprint", checkDay)
setInterval(checkDay, 30000)
home(true)
