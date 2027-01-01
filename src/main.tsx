import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Boundary } from "./components/Boundary";

const mode = import.meta.env.VITE_DATA_MODE || "mock";
const App = lazy(async () => {
  if (mode === "legacy") return { default: (await import("./App")).App };
  if (mode !== "mock" && mode !== "api") throw Error("Invalid VITE_DATA_MODE");
  return import("./layouts/Workspace");
});
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Boundary>
      <Suspense
        fallback={
          <div
            aria-label="Loading"
            aria-busy="true"
            style={{ height: 300, margin: "7%", background: "#edf4ff", borderRadius: 18 }}
          />
        }
      >
        <App />
      </Suspense>
    </Boundary>
  </StrictMode>,
);
