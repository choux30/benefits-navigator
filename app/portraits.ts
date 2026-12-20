// Small, original vector portraits. No external image requests.
const ink = "#222e3d"
const palettes = ["#f8dfca", "#d9ebe1", "#dfe6f9", "#f6e8c5", "#d8eaed"]
function person(
  x: number,
  y: number,
  size: number,
  skin: string,
  hair: string,
  shirt: string,
  style: string,
  glasses = false,
) {
  const bun = style === "bun" || style === "gray"
  const curly = style === "curl" || style === "puff"
  const beard = style === "beard"
  const crop = style === "crop"
  return `<g transform="translate(${x} ${y}) scale(${size})">
 ${style === "long" ? `<path fill="${hair}" d="M-26 38Q-32 26-27-6C-25-45 24-47 27-7l6 53z"/>` : ""}
 ${bun ? `<circle cx="-13" cy="-28" r="15" fill="${hair}"/><path d="M-24-23l18-8" stroke="#f3ae51" stroke-width="3"/>` : ""}
 <ellipse rx="26" ry="28" cy="-4" fill="${hair}"/>
 ${curly ? Array.from({ length: 10 }, (_, i) => `<circle cx="${25 * Math.cos(i * 0.41 + 2.85)}" cy="${-4 + 24 * Math.sin(i * 0.41 + 2.85)}" r="10" fill="${hair}"/>`).join("") : ""}
 ${style === "puff" ? `<circle cx="19" cy="-29" r="18" fill="${hair}"/><circle cx="-19" cy="-29" r="18" fill="${hair}"/>` : ""}
 <path fill="${shirt}" d="M-48 92l4-31q3-26 35-28h18q32 2 35 28l4 31z"/>
 <path fill="${skin}" d="M-9 13h18v22q-9 16-18 0z"/>
 <path fill="#873b2e" opacity=".23" d="M-9 18H9v8L-9 33z"/>
 <g fill="${skin}"><circle cx="-21" r="6" cy="4"/><circle cx="21" r="6" cy="4"/><rect x="-21" y="-23" width="42" height="49" rx="20"/></g>
 ${bun || style === "long" ? '<g fill="#fcce65"><circle cx="-24" cy="10" r="2.4"/><circle cx="24" cy="10" r="2.4"/></g>' : ""}
 <path fill="${hair}" d="${curly ? "M-24 1q1-11 9-12 4 5 10-2 9 8 15 0 7 6 13 13l-1-19-27-9-17 6z" : crop || beard ? "M-23 1l6-17q22 4 32-4l8 20q3-25-4-31-13 6-23 3-23-3-19 29" : "M-23 2q12-5 18-21 10 13 28 16l-3-18q-34-26-43 6z"}"/>
 ${beard ? `<path d="M-21 4q7 14 12 9 9-6 19 0 5 4 11-10Q22 29 0 29T-21 4" fill="${hair}"/>` : ""}
 <g fill="none" stroke-linecap="round" stroke="${ink}" stroke-width="1.7"><path d="M-14-5q4-2 8 0m12 0q5-2 8 0"/><path stroke="${beard ? "#fff4db" : "#642d29"}" d="M-5 15q5 5 11 0"/><path opacity=".32" d="M0 4l-2 5h3"/>
 ${glasses ? '<circle r="7.8" cx="-10" cy="3"/><circle r="7.8" cx="10" cy="3"/><path d="M-2 2h4m-20-1-5-2m41 2 5-2"/>' : ""}</g>
 <g fill="${ink}"><ellipse cx="-10" cy="2" rx="1.7" ry="2.4"/><ellipse cx="10" cy="2" rx="1.7" ry="2.4"/></g>
 ${style === "curl" ? '<path d="M-26 39l5 45m47-45-5 45" stroke="#273e61" stroke-width="9"/><path d="M-12 38q12 17 24 0" stroke="#fceabd" fill="none" stroke-width="4"/>' : ""}
 ${beard ? '<path fill="#f5e9cf" d="M-12 34L0 65l12-31Q0 47-12 34"/><path fill="#285e67" d="M-10 31L0 65l-22-23zm20 0L0 65l22-23z"/>' : ""}
 ${style === "gray" ? '<path fill="#fff0d5" d="M-10 31L0 42q-18 12-19-6zm20 0L0 42q18 12 19-6z"/>' : ""}
 </g>`
}
export function portrait(i: number) {
  const p = person
  const bodies = [
    () =>
      p(89, 64, 1.1, "#b96c42", "#372538", "#18766d", "bun") +
      p(140, 91, 0.8, "#de935c", "#3b2830", "#f4ad44", "crop"),
    () =>
      p(65, 62, 0.94, "#d99a72", "#eae5d6", "#416c83", "gray", true) +
      p(151, 61, 0.97, "#c07b55", "#392730", "#be5840", "long") +
      p(108, 91, 0.77, "#e7a174", "#392730", "#eeae42", "crop"),
    () =>
      `${p(110, 63, 1.24, "#995337", "#242038", "#eba733", "curl", true)}<g transform="translate(135 105) rotate(-12)"><rect width="29" height="48" rx="3" fill="#fff5dc" stroke="#234560" stroke-width="3"/><path stroke="#234560" stroke-width="2" d="M6 0v49"/></g>`,
    () => p(110, 65, 1.18, "#e7aa84", "#faf7eb", "#97556a", "gray", true),
    () => p(110, 61, 1.24, "#ce845b", "#27303c", "#488393", "beard"),
  ]
  return `<span class="art" style="background:${palettes[i]}"><svg class="portrait" aria-hidden="true" viewBox="0 0 220 133" style="background:${palettes[i]}"><circle cx="110" cy="92" r="77" fill="white" opacity=".28"/>${bodies[i]()}</svg></span>`
}
