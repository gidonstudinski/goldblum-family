import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./page.tsx";

const root = document.getElementById("root");
if (root?.dataset.ssr === "1") hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
