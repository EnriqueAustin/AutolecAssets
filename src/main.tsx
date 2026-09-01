import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles.css";

const container = document.getElementById("app")!;

const tree = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Production builds are prerendered (scripts/prerender.mjs), so the container
// already holds server-rendered markup and we hydrate it. `npm run dev` serves
// the empty shell, where there is nothing to hydrate — render from scratch.
// If hydration ever mismatches, React falls back to a client render on its own,
// which is exactly what the dev path does anyway.
if (container.hasChildNodes()) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
