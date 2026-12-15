# The Honest Backtest — public website skeleton

Static site for the Open Agentic Web Challenge 2026 entry. No build step;
serve this folder over HTTPS as-is.

- `index.html` — interaction interface (ask box, demo questions, record lookup)
- `agent-manifest.json` — published agent networks, front-man agent, entry points
- `honest-backtest.network.json` — agent network definition (front man + lookup + guardrail)
- `actions.json` — read-only actions other agents may call
- `runtime.js` — browser runtime; exposes `window.HonestBacktestAgent`
- `honest-backtest-data.json` — 45 published historical backtest records

Guardrails: historical results only; OOS is a lenient definition (post-hoc
70/30 split report); Monte Carlo figures are path metrics only; live-signal
fields are excluded; no price prediction, no buy/sell advice. Not investment advice.

Still to do before submission: conformance check against the official
agentic-web spec/validator, public HTTPS hosting, entrant's story text,
screenshots, demo video.
