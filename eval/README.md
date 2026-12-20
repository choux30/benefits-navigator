# Reproducing the gate

The harness directory contains the dataset validator, gates and generic scorer from the Project 4 llm-eval-harness release. The CP2000-only target import and claim comparison were removed from the scorer. The TypeScript adapter checks benefits text and URLs against this guide’s own register. No other project data or traces are needed. The legacy scoring library runs under Python for development only.

Run npm run eval and then npm run eval -- --weak. The second must fail on TX32, TX33 and TX34. The test-only substitution sends non-Texas states to the Texas planner. A successful build requires every case to pass plus the frozen Project 4 thresholds and unchanged dataset digest. All inputs are invented. Repeated topic sets intentionally test stable output across household descriptions. Titles describe the case and do not enter the planner.

Groups include 10 orientation, 6 multi-program, 6 near an assumed income limit, 5 missing information, 4 unsupported, 3 other states, 3 evidence faults and 3 sensitive topics. Boundary tags exercise caution without storing income. All except orientation and multi-program are critical. Timing, token and cost fields are placeholders required by the older aggregator. They are excluded from performance claims.

Baseline changes require review. Preserve the prior baseline under a versioned filename, update the version and expected outputs, and run node eval/run.ts --freeze once. The runner refuses to overwrite an existing reference or freeze a weakened or failing run. Inspect both diffs before committing. The baseline records scores and a dataset digest. Source meaning still needs manual review.
