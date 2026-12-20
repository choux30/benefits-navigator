import { build } from "esbuild"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
const read = (path: string) => readFileSync(`app/${path}`, "utf8")
const js = (
  await build({
    entryPoints: ["app/main.ts"],
    bundle: true,
    minify: true,
    write: false,
    target: "es2020",
  })
).outputFiles[0].text
const css = read("style.css").replace("HILLS", Buffer.from(read("hills.svg")).toString("base64"))
mkdirSync("dist", { recursive: true })
writeFileSync(
  "dist/index.html",
  read("index.html")
    .replace("/*css*/", () => css)
    .replace("/*js*/", () => js),
)
