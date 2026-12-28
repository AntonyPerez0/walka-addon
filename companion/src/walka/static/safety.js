// The safety notice: once, before anything else on the dashboard - on a new
// install before the setup guide, and once on an install from before there
// was a notice. It is the short form of DISCLAIMER.md, and comes back when
// that says something new (app.py: SAFETY_VERSION).
//
// It stands in front of the dashboard and in the way of nothing else: a walk
// is recorded all the while.

import { $, post, run, setDisabled, setShown } from "./util.js";

let shown = false;
let wanted = 0; // the version Walka asks for
let confirmed = 0; // ... when it was confirmed here: a snapshot from before that is not asked again

/** The version whose words this page has. */
const version = () => Number($("safety").dataset.version);

const due = (s) => !!(s && s.setup && s.setup.safety_confirmed === false && s.setup.safety_version > confirmed);

/** A page left open while Walka was updated has the words of before: it is loaded anew, once. */
function outdated() {
  if (wanted <= version() || sessionStorage.getItem("walka-safety") === String(wanted)) return false;
  sessionStorage.setItem("walka-safety", String(wanted));
  location.reload();
  return true;
}

function show(on) {
  shown = on;
  setShown($("safety"), on);
  if (on) document.body.dataset.safety = "1";
  else delete document.body.dataset.safety;
}

/** Every snapshot. True while the notice is what is on the screen. */
export function updateSafety(s, online) {
  // (Not running: the page says that instead. The notice comes back with the companion.)
  const want = online && due(s);
  if (want) wanted = s.setup.safety_version;
  if (want && !shown && outdated()) return true;
  if (want !== shown) {
    show(want);
    if (want) $("safety-title").focus({ preventScroll: true });
  }
  return shown;
}

/** `after`: draws the page anew, once the notice is out of the way. */
export function initSafety({ after }) {
  const tick = $("safety-tick");
  const go = $("safety-go");
  // (A browser may put a tick back when the page is loaded again.)
  tick.checked = false;
  setDisabled(go, true);
  tick.addEventListener("change", () => setDisabled(go, !tick.checked));
  go.addEventListener("click", () =>
    run(go, async () => {
      await post("/api/safety/confirm", { version: version() });
      confirmed = wanted;
      after();
    }),
  );
}
