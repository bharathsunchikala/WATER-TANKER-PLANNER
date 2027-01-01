# JalMitra AI integration report

Verified on Windows with Node 24, Python 3.14 and Chromium. The local production builds for mock, API and legacy modes passed. The final frontend `dist/` targets the same-origin API. The development default remains mock. No public deployment was performed.

## Contract and fixes

FastAPI generated 17 operations. Its exported OpenAPI JSON matched the checked-in frontend contract byte for byte. The original API switch opened NeeruCast and the JalMitra store had no server connection. The v1 client now checks success statuses, uses generated request and response types, separates session and supplier headers, and maps paise, minutes, statuses and quote IDs. Legacy mode preserves the older application.

The store synchronizes bookings, readings, recommendations, forecasts, usage and alerts after each write. Reset rotates credentials. Rejection and quote expiry require fresh review. Ambiguous booking responses offer a retry with the original quote and key or a status refresh. The simulator avoids replaying non-idempotent events. The mock now suppresses recommendations with ample water or inadequate storage.

Other fixes cover nested SQLite paths, frontend route refreshes, proxy URL normalization, CORS origin formatting, the Telugu quarter-tank command and browser policy violations during validation and dialog opening. FastAPI permits the dialog library’s injected style elements and keeps its script restrictions on both fresh and cached responses.

## Browser results

[Playwright journeys](../tools/journeys.cjs) passed on production builds at 1440 and 390 pixels in both modes. Each run checks page exceptions, console errors outside the deliberately failed requests and page width.

| Journey | Verified result |
| --- | --- |
| 1. Demo to delivery | 5,000 L, eight hours to reserve, ₹1,500 recommendation, explicit confirmation, tracking, reload, delivery, 10,000 L and ₹1,500 expenditure. Automatic delivery was also checked separately in API mode. |
| 2. Telugu | Simulated speech recognition, Telugu reply and replay request, then explicit confirmation. |
| 3. Hindi | Typed water-status request produced a Hindi reply containing 5,000 L. |
| 4. Leakage | The simulator and administrator dashboard showed an anomaly. API mode recorded 950 L of consumption. |
| 5. Sufficient supply | 15,000 L produced a wait message and no enabled ordering action. |
| 6. Rejection | A second supplier at ₹1,700 required a separate confirmation. Both orders appeared in history. |
| 7. Network loss | In API mode the first booking committed and its response was dropped. Retry used the same key and payload, leaving one order. Mock mode worked offline and resisted a double click. |
| 8. Reset | Default water level, recommendation and reserve time returned. History and conversation were cleared. |

API tests also covered ML planning across reload, cancellation and recovery after invalidating the session. The existing mock browser suite passed at 390, 768 and 1440 px. Legacy checks passed at 390 and 1280 px.

## Other checks and limits

- TypeScript, seven frontend tests, 840 backend tests, Ruff on changed Python files and Alembic checks passed. Tests used disposable SQLite and PostgreSQL databases. A browser verified cross-origin session creation and authorized home access. The Vite proxy was checked separately.
- The browser tests stubbed recognition and synthesis. Actual microphone permission, acoustic recognition, audible playback and installed voices still need device testing. Only Chromium was exercised.
- Some diagnostic prose is English. ML uses synthetic training data. Supplier actions, costs and deliveries are simulated. Live configuration reflects the fields v1 allows.
- Vite warns about the hash character in the project folder name. Dev and production builds worked in these folders. Docker and hosted CI were not run locally.

See [startup, tests and deployment](../README.md#environment-and-fastapi) and the backend `docs/deployment.md`. For a public static demo, use mock mode. For a hosted API demo, keep a single worker with persistent storage, limit requests at the HTTPS proxy and expose only the intended API paths. The demo role selector provides no production identity verification.
