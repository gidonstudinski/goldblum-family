import { createElement } from "react";
import { renderToString } from "react-dom/server";
import App from "./page.tsx";

export function render(route) {
  globalThis.__GOLD_ROUTE__ = route;
  return renderToString(createElement(App));
}
