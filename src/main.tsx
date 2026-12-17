// Written by Thomas Conway.
// Boots the viewer and loads the three typefaces the ledger uses.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700-italic.css";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("The page has no root.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
