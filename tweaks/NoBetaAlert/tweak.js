// NoBetaAlert v1.3 - polling only, NO hooks.
// Hooking presentViewController (v1.1/v1.2) broke the swipe-up home
// gesture. Instead: every 0.5s look for a label containing the beta
// nag text, walk up to its alert view controller, and dismiss it.

let enabled = true;
const AlertVC = cls("UIAlertController");

function dismissNag() {
  if (!enabled) return;
  try {
    const labels = views("UILabel");
    for (const label of labels) {
      let text = "";
      try { text = String(label.text() || ""); } catch (e) { continue; }
      if (!(/beta/i.test(text) && /(update|更新)/i.test(text))) continue;
      // walk responder chain to the UIAlertController
      let r = label;
      for (let i = 0; i < 30 && r; i++) {
        try {
          if (r.isKindOfClass_(AlertVC)) {
            log("NoBetaAlert: dismissing beta update nag");
            r.dismissViewControllerAnimated_completion_(false, null);
            return;
          }
          r = r.nextResponder();
        } catch (e) { break; }
      }
      log("NoBetaAlert: found nag label but no alert VC in chain");
      return;
    }
  } catch (e) {}
}

every(0.5, dismissNag);
onSwitch(on => { enabled = on; });
log("NoBetaAlert v1.3 loaded (polling, no hooks)");
