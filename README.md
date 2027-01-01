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

## How it works

- **Prediction** uses `max(0, water − reserve) / (hourly baseline × residents / 200 + leakage)`. The simulator holds readings steady until the user updates them or a tanker arrives. Demand charts generate synthetic hourly values and aggregate them by day. Monthly costs and savings come from completed demo orders.
- **Recommendation** filters unapproved, offline and over-budget suppliers. It picks the cheapest offer that meets the reserve deadline. When all eligible suppliers are late, the fastest appears with a warning.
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
| `src/services/`, `src/api.ts`, `src/App.tsx` | Axios client and the existing FastAPI forecast interface |

React Router handles navigation. Vite builds the TypeScript client. Tailwind CSS, Framer Motion and Lucide provide styling, transitions and icons. Recharts renders the analytics. React Hook Form and Zod validate the administrator settings.

## Environment and FastAPI

Copy `.env.example` to `.env.local` to change modes, then restart Vite or rebuild. Vite embeds these values in the client. Keep credentials on the server.

```dotenv
VITE_DATA_MODE=mock
VITE_API_BASE_URL=http://localhost:8000
```

- `mock` is the standalone portfolio experience. It makes no requests to the project backend.
- `api` opens the existing FastAPI client. It supports server forecasts, message confirmation, committee previews, historical data and building reports. Server errors show a retry or error state. The sibling backend has its own demo building, units and rules. It exposes no JalMitra supplier, dispatch or IoT endpoints. Those workflows run in mock mode.

For API mode, follow the Python setup in the sibling `water tanker planner #backend` folder and start its server there.

```sh
python -m uvicorn app.api:create_app --factory --host 127.0.0.1 --port 8000 --no-access-log
```

During development Vite proxies `/api` to the configured address. For a production API build behind the same origin, set `VITE_API_BASE_URL=/` and forward `/api` to FastAPI. Cross-origin deployments require a server configured to allow the frontend origin.

## Checks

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

The Playwright checks cover 1440, 768 and 390 px widths. The optional recording flag refreshes the three caretaker screenshots. Set `DEMO_URL` for a different server. Run `node tools/browser_check.cjs` against a fresh API build and server for the forecast flow. That check defaults to port 8000. In GitHub Actions, `BACKEND_REPOSITORY` can point to the public backend repository in `owner/repo` format to include this additional check.

## Deploy the static demo

Build with `VITE_DATA_MODE=mock`. Publish the contents of `dist/` at the site root on a static HTTPS host. Configure an SPA fallback so refreshing paths such as `/track` or `/sim` returns `index.html`. A Netlify-style redirect file is included. Each visitor's browser owns its demo state.

## Credits

Inter and Anek are bundled with their licenses in `public/fonts/`. The separate API client's historical tanker view uses the Hyderabad water board data from the [Telangana Open Data Portal](https://data.telangana.gov.in) via the [Neer Vazhvu snapshot](https://www.neervazhvu.org/hyderabad/tanker). This independent portfolio project has no affiliation with the water board.
