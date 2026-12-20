# Verification record

Local run on December 20, 2026 on Linux with Node 24.24, Python 3.12, Playwright 1.57, axe and headless Chromium 143. The local browser was supplied via CHROME_BIN. CI uses Playwright’s browser installation.

| Check | Result |
| --- | --- |
| TypeScript, Biome, schema, source dependencies, dates, static build | Passed. 28 records and 17 pages. |
| Node tests | 8/8 passed. Includes date edges, missing citations, invalid framing and jurisdiction. |
| Playwright | 12/12 passed. All five households, two questions, back, skip, validation, routing, checkboxes, reset, expiry and print controls. |
| axe | Zero violations on scanned views. Home, three dialogs, five expanded results, both questions, validation error, other state, unsupported topic and sensitive routing. |
| Keyboard | Tab, Space and Enter completed the guided path including a validation error. Escape dismissed dialogs. |
| Display | Checked 320, 390 and 640 CSS pixels, forced colors, reduced motion, doubled root text and CSS zoom at 200%. These are browser simulations. |
| Print | Emulated print in all five examples. Also rendered the first household’s food checklist to Letter PDF and checked text, source addresses and exclusion of the other program. |
| Privacy | Zero new requests during guided choices and a checklist change. Local and session storage empty, no cookies, no answer in the URL on localhost. |
| Evaluation | 40/40, including 24 critical. All 225 claims mapped to recognized evidence. A weak run failed TX32–TX34. |

## Public demo

On December 20, 2026 the [public demo](https://texas-benefits-navigator.dyedtarragon512.chatgpt.site/) returned HTTP 200 without credentials. The deployed application script and stylesheet matched the local build. Chromium loaded the public response via the execution host’s HTTPS client at 390 and 1280 CSS pixels. The single-parent path showed food and health coverage. Choosing another state linked to the federal state directory. These checks used fresh browser contexts and simulated screen sizes.

## Additional checks

- [ ] Owner compares every statement with the live agency page and checks the decision table.
- [ ] On a physical phone, try both paths, expand all four programs, open official links and print. Check browser zoom at 200%.
- [ ] In Safari with VoiceOver, move by heading, listen for each option and validation error, toggle details, verify citation names and return from a dialog. Repeat with a keyboard.
- [ ] Confirm GitHub Actions on the reviewed commit. Confirm reminder issue permissions and deployment configuration.
- [ ] Repeat the signed-out check from a physical phone on a separate network.

See the Actions tab for the status of each commit. This practice demo has no live application submission, accessibility certification, participant testing or agency approval. Screenshots show invented households.
