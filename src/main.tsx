import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { readInitialData, setInitialData } from "@/lib/initialData";
import { findPage } from "./pages";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./index.css";

const root = document.getElementById("root")!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

const start = async () => {
  setInitialData(readInitialData());
  if (root.hasChildNodes()) {
    // The page already has its content; load its code before taking over.
    await findPage(window.location.pathname).Page.preload();
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
};

start();
