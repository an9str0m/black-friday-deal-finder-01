// RealDeal router: #/ is the board, #/deal/<id> is one deal's page.
import { boardView, dealView, headerStats } from "./views.js";

const root = document.querySelector("#app");
headerStats(document.querySelector("#head-stats"));

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) dealView(root, m[1]);
  else boardView(root);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
