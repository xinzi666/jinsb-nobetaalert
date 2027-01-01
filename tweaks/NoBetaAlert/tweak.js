// NoBetaAlert v1.2 - let the beta nag present, then dismiss it at once.
// v1.1 swallowed the presentation, which left SpringBoard's alert state
// dangling and broke the swipe-up home gesture. Presenting first keeps
// the system state consistent; we dismiss 0.2s later (brief flash).
// Never pass blocks through the JS bridge (that froze SpringBoard in v1.0).

let enabled = true;

function isBetaNag(vc) {
  try {
    if (!vc.respondsToSelector_("message")) return false;
    const text = String(vc.title() || "") + " " + String(vc.message() || "");
    return /beta/i.test(text) && /(update|更新)/i.test(text);
  } catch (e) {
    return false;
  }
}

hook("UIViewController", "presentViewController:animated:completion:", (self, orig, vc, animated, completion) => {
  const nag = enabled && vc && isBetaNag(vc);
  const r = orig(vc, animated, null);
  if (nag) {
    log("NoBetaAlert: dismissing beta update nag");
    after(0.2, () => {
      try { vc.dismissViewControllerAnimated_completion_(false, null); } catch (e) {}
    });
  }
  return r;
});

onSwitch(on => { enabled = on; });
log("NoBetaAlert v1.2 loaded");
