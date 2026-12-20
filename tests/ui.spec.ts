import { test, expect, type Page } from "@playwright/test"
import { AxeBuilder } from "@axe-core/playwright"
import { households } from "../src/scenarios.ts"
import { frame } from "../src/catalog.ts"
const click = (page: Page, key: string) => page.locator(`[data-go="${key}"]`).first().click()
async function audit(page: Page) {
  const r = await new AxeBuilder({ page }).analyze()
  expect(r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
}
test.beforeEach(async ({ page }) => {
  await page.goto("/")
})
test("home and dialog accessibility", async ({ page }) => {
  await audit(page)
  for (const k of ["about", "sources", "privacy"]) {
    await click(page, k)
    await audit(page)
    await page.keyboard.press("Escape")
    await expect(page.locator("dialog")).not.toBeVisible()
  }
})
for (const [i, h] of households.entries())
  test(h.name, async ({ page }) => {
    await page.locator(".card").nth(i).click()
    await expect(page.locator("h1")).toBeFocused()
    await expect(page.locator(".notice")).toHaveText(frame)
    await expect(page.locator("details")).toHaveCount(h.needs.length)
    for (const d of await page.locator("details:not([open]) summary").all()) await d.click()
    expect(await page.locator(".item,.fact").count()).toBe(await page.locator(".cite a").count())
    await audit(page)
    await page.locator(".item input").first().check()
    await page.emulateMedia({ media: "print" })
    await expect(page.locator(".paper").first()).toBeVisible()
    await expect(page.locator("header")).toBeHidden()
    await page.emulateMedia({ media: "screen" })
    await page.evaluate(() => {
      window.print = () => {
        document.body.dataset.printed = String(document.querySelectorAll("details.selected").length)
      }
    })
    await click(page, "print")
    await expect(page.locator("body")).toHaveAttribute("data-printed", "1")
  })
test("guided keyboard only, error recovery and focus", async ({ page }) => {
  const key = (k: string) => page.keyboard.press(k)
  for (let i = 0; i < 5; i++) await key("Tab")
  await expect(page.locator("[data-go=guide]")).toBeFocused()
  await key("Enter")
  await audit(page)
  await expect(page.locator("h1")).toBeFocused()
  await key("Tab")
  await key("Space")
  for (let i = 0; i < 3; i++) await key("Tab")
  await key("Enter")
  await expect(page.locator("[value=snap]")).toBeVisible()
  await audit(page)
  for (let i = 0; i < 9; i++) await key("Tab")
  await key("Enter")
  await expect(page.locator("#error")).toBeFocused()
  await audit(page)
  await key("Tab")
  await key("Space")
  for (let i = 0; i < 8; i++) await key("Tab")
  await key("Enter")
  await expect(page.locator(".notice")).toBeVisible()
})
test("abstention paths and back", async ({ page }) => {
  await click(page, "guide")
  await page.locator("[value=other]").check()
  await click(page, "next")
  await expect(page.locator("main a")).toHaveAttribute(
    "href",
    "https://www.usa.gov/state-social-services",
  )
  await audit(page)
  await click(page, "return")
  await click(page, "skip")
  await click(page, "skip")
  await expect(page.locator("main")).toContainText("enough information")
  await click(page, "return")
  await click(page, "back")
  await page.locator("[value=TX]").check()
  await click(page, "next")
  for (const k of ["status", "other"]) {
    await page.locator(`[value=${k}]`).check()
    await click(page, "next")
    await expect(page.locator("details")).toHaveCount(0)
    await expect(page.locator("main a").first()).toHaveAttribute(
      "href",
      k === "status" ? /uscis/ : /benefit-finder/,
    )
    await audit(page)
    await click(page, "return")
    await page.locator(`[value=${k}]`).uncheck()
  }
})
test("no network, cookies, storage or navigation on choices", async ({ page, context }) => {
  const requests: string[] = []
  page.on("request", (r) => requests.push(r.url()))
  await click(page, "guide")
  await page.locator("[value=TX]").check()
  await click(page, "next")
  await page.locator("[value=pell]").check()
  await click(page, "next")
  await page.locator("input").first().check()
  await expect(page).toHaveURL("http://127.0.0.1:4173/")
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]),
  ).toEqual([0, 0, ""])
  expect(await context.cookies()).toEqual([])
  expect(requests).toEqual([])
  await page.reload()
  await expect(page.locator(".card")).toHaveCount(5)
})
test("mobile, 200% text size, forced colors and reduced motion", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" })
  for (const w of [320, 390, 640]) {
    await page.setViewportSize({ width: w, height: 820 })
    await page.evaluate(
      (size) => {
        document.documentElement.style.fontSize = size
      },
      w === 640 ? "200%" : "100%",
    )
    const fits = async () =>
      expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
    await fits()
    await click(page, "case")
    await fits()
    await click(page, "reset")
  }
})
test("expired review suppresses results and links", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2099-01-01"))
  await click(page, "case")
  await expect(page.locator("main")).toContainText("new review")
  await expect(page.locator("main a,details")).toHaveCount(0)
})
test("twofold layout magnification, all topics and checklist reset", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.evaluate(() => {
    document.body.style.zoom = "2"
  })
  await click(page, "guide")
  await page.locator("[value=TX]").check()
  await click(page, "next")
  for (const topic of ["snap", "medicaid-chip", "pell", "liheap"])
    await page.locator(`[value=${topic}]`).check()
  await click(page, "next")
  await expect(page.locator("details")).toHaveCount(4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.locator("input").first().check()
  await click(page, "reset")
  await click(page, "case")
  await expect(page.locator("input").first()).not.toBeChecked()
})
