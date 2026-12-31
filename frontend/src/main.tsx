import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import "@fontsource-variable/dm-sans";
import "./styles/index.css";
import "./styles/discovery.css";
import "./styles/setu.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><App /></StrictMode>,
);
