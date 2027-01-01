# JalMitra AI

**Every Drop, Intelligently Managed.**

A responsive water management demo for apartment teams in Hyderabad. It answers two practical questions. How long until the sump reaches its safety reserve? Which available tanker can get here in time and fit the budget?

![JalMitra AI caretaker dashboard](docs/jalmitra-1440.png)

[Phone](docs/jalmitra-390.png) · [Tablet](docs/jalmitra-768.png) · [Laptop](docs/jalmitra-laptop.png) · [Dark mode](docs/jalmitra-dark.png) · [Administrator](docs/jalmitra-admin.png) · [Telugu](docs/jalmitra-telugu.png)

## Run locally

Use Node.js 24 and npm. The default demo needs only this folder.

```sh
npm install
npm run dev -- --host 127.0.0.1
```

Open the address Vite prints, normally [127.0.0.1:5173](http://127.0.0.1:5173). On Windows, use `npm.cmd` if PowerShell blocks npm scripts. The dev launcher uses a temporary directory link when the project path includes `#`.

## Try it in a minute

1. Open **Start interactive demo** or go straight to the caretaker dashboard. Demo Heights is a fictional 50-flat apartment in Madhapur. Its 20,000 L tank holds 5,000 L.
2. Tap the microphone, type **Book a water tanker**, or select an example. Try **నీళ్లు ఎంత ఉన్నాయి?** in Telugu or **टंकी आधी भरी है** in Hindi.
3. Compare quotes. With 1,000 L in reserve and 500 L used hourly, there are eight hours before reserve. The ₹1,200 truck needs ten hours. AquaFlow can arrive in three hours for ₹1,500, saving ₹200 against the highest eligible quote.
4. Review the address, quantity and price. Only **Confirm booking** places a simulated order. Watch it arrive in about 40 seconds, or select **Advance delivery**.
5. Use the role menu in the upper right to try **Supplier** or **Administrator**. Reject a pending order before the first ten seconds to see a new recommendation. Open the simulator to try a leak, a shortage or a delay.
6. **Reset demo** clears orders, settings and chat while keeping language and theme. On small screens, open the navigation menu to access these controls.

All readings, suppliers, vehicles, costs and deliveries in mock mode are fictional. No payment, login, physical sensor, API key or supplier contact is required. Emergency help gives guidance and sorts the available options by time.

## How standalone mode works

- **Prediction** uses `max(0, water − reserve) / (hourly baseline × residents / 200 + leakage)`. The simulator holds readings steady until the user updates them or a tanker arrives. Demand charts generate synthetic hourly values and aggregate them by day. Monthly costs and savings come from completed demo orders.
- **Recommendation** waits when reserve is more than 12 hours away or the tanker volume would exceed capacity. Otherwise it filters unapproved, offline and over-budget suppliers. It picks the cheapest offer that meets the reserve deadline. When all eligible suppliers are late, the fastest appears with a warning.
- **Delivery** uses elapsed time and four ten-second transitions. Manual progress resets the clock for the next stage. A terminal order cannot be credited twice. Storage is capped at capacity.
- **Speech** uses the browser's Web Speech API and speech synthesis. Recognition may use an online service provided by the browser. Microphone access needs localhost or HTTPS. Voice availability varies by browser, language and device. Text and example commands remain available. The app stores transcripts in this browser and does not retain audio.
- **AI scope** includes browser speech recognition and rule-based intent matching, planning and anomaly alerts. There is no trained water demand model or measured accuracy claim. Explore AI describes the data needed to train and evaluate one.

## Architecture

| Area | Responsibility |
| --- | --- |
| `src/main.tsx`, `src/layouts/` | Mode selection, navigation, role switching, guided tour and theme |
| `src/pages/`, `src/features/` | Caretaker, administrator, supplier, simulator, voice, ordering and tracking |
| `src/components/`, `src/assets/`, `public/` | Local shadcn/ui style controls using Radix and CVA, SVG artwork, fonts and styles |
| `src/utils/`, `src/types/`, `src/mocks/` | Forecast and order rules, TypeScript contracts and demo fixtures |
| `src/store/`, `src/storage.ts` | Shared Zustand session backed by `localStorage` under `jalmitra.v1` |
| `src/hooks/`, `src/locales/` | Microphone, speech playback and i18next translations |
| `src/services/`, `src/types/v1.d.ts` | Typed JalMitra v1 adapter, session credentials, Axios and generated OpenAPI types |
| `src/api.ts`, `src/App.tsx` | Legacy NeeruCast client |

React Router handles navigation. Vite builds the TypeScript client. Tailwind CSS, Framer Motion and Lucide provide styling, transitions and icons. Recharts renders the analytics. React Hook Form and Zod validate the administrator settings.

## Environment and FastAPI

Use Node 24, Python 3.14 and separate terminals in the two repositories. Install once with `npm ci` in this folder. The following examples use PowerShell. Vite embeds the frontend variables at build time. To keep them between runs use `.env.local`. Never put credentials in Vite variables.

**Backend** — run from the backend root. Skip venv creation if it exists. First startup trains missing models and runs Alembic on the SQLite database. The example uses port 8134 so it can coexist with an existing service on 8000.

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8134 --no-access-log
```

**Connected frontend** — run from the frontend root and open [JalMitra](http://127.0.0.1:5173). Vite proxies `/api` in development. The default proxy target is port 8000. Use an origin or a base ending in `/api/v1`. [Health](http://127.0.0.1:8134/api/v1/health) and [OpenAPI](http://127.0.0.1:8134/api/v1/openapi.json) should return JSON.

```powershell
$env:VITE_DATA_MODE = "api"
$env:VITE_API_BASE_URL = "http://127.0.0.1:8134"
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

| Mode | What to expect |
| --- | --- |
| `mock` (default) | Standalone, localStorage, simulated usage charts, configurable supplier and budget rules. No project API traffic. |
| `api` | Same dashboard with private FastAPI demo data. Session and supplier credentials stay in sessionStorage for this tab, with a memory fallback. Reload rehydrates orders and readings. Role and chat are temporary. Reset rotates credentials and keeps language and theme. |
| `legacy` | Original NeeruCast forecasts, messages, committee, building and historical data screens. Run `python -m tools.run_demo` from the activated backend environment for a combined legacy demo. |

In connected mode, switch **IoT simulator → ML forecast → Save changes** to plan using the trained demand curve. **Explore AI** shows an ML preview even under fixed-rate planning. Use **Advance one hour** to populate consumption history. Administration shows session totals and the latest 168 recorded hours. The API fixes supplier settings, capacity, reserve and budget. Diagnostics may be in English. Voice sends the transcript to FastAPI for interpretation. Review readings and orders before submitting. A quote lasts ten minutes. Only quoted suppliers qualify. Delivery advances through pending, accepted, on the way and delivered at ten-second intervals while the demo is open. A rejected order requires another confirmation. If a confirmation response is lost, retry the same booking or refresh status. An expired session requires an explicit restart.

## Checks

[Integration report and test results](docs/integration-report.md)

```sh
npm run typecheck
npm test
npm run build
npx playwright install chromium
```

With the mock server running, use a second terminal.

```sh
npm run test:browser
npm run test:browser -- --record
```

Run `npm run test:journeys` against mock mode and `npm run test:journeys -- --api` against a connected site. Set `DEMO_URL` to its frontend URL. Defaults are port 5173 for mock and 8000 for API. If the backend is on a separate origin without a proxy, set `API_URL` for the session-invalidation check. Both runs cover eight journeys at 1440 and 390 px using Chromium. Speech events and playback are stubbed. The mock test confirms operation offline. The connected test drops a real booking response after the server commits and checks that the retry reuses its key. The original mock browser suite adds 768 px. Set `BACKEND_REPOSITORY` in GitHub Actions to include OpenAPI comparison, connected tests and `tools/browser_check.cjs` for the legacy UI.

## Deploy the static demo

Build with `VITE_DATA_MODE=mock`. Publish the contents of `dist/` at the site root on a static HTTPS host. Configure an SPA fallback so refreshing paths such as `/track` or `/sim` returns `index.html`. A Netlify-style redirect file is included. Each visitor's browser owns its demo state.

## Deploy with FastAPI

For a combined site, build here first. Then set `FRONTEND_DIR` in the backend process to the absolute frontend repository root containing `dist` and start `app.main:app`. The two local sibling folder names are detected automatically. Restart FastAPI if it was started before the first build.

```powershell
$env:VITE_DATA_MODE = "api"
$env:VITE_API_BASE_URL = "/"
npm.cmd run build
```

Alternatively deploy `dist/` on an HTTPS static host. Forward `/api/v1/*` unchanged to the backend before the SPA fallback, or build with a separate HTTPS backend origin and allow the exact website origin in `JALMITRA_ORIGINS`. See backend `docs/deployment.md` for the Docker image, persistent storage and public exposure limits.

## Credits

Inter and Anek are bundled with their licenses in `public/fonts/`. The separate API client's historical tanker view uses the Hyderabad water board data from the [Telangana Open Data Portal](https://data.telangana.gov.in) via the [Neer Vazhvu snapshot](https://www.neervazhvu.org/hyderabad/tanker). This independent portfolio project has no affiliation with the water board.
