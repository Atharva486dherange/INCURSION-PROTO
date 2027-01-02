import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import "./styles/index.css";
import "./styles/discovery.css";
import "./styles/setu.css";
import "./styles/refinements.css";
import "./styles/sources.css";
import "./styles/workspace.css";
import "./styles/portal-layout.css";
import "./styles/service-polish.css";
import "./styles/homepage.css";
import "./styles/palette.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
