// NoBetaAlert v1.1 - block the expired-beta update nag.
// v1.0 froze SpringBoard: it passed the completion BLOCK through the JS
// bridge, and blocks cannot cross it. v1.1 never touches the block:
// non-matching presentations call orig with a null completion.

let enabled = true;

function isBetaNag(vc) {
  try {
    if (!vc.respondsToSelector_("message")) return false;
    const message = String(vc.message() || "");
    const title = String(vc.title() || "");
    const text = title + " " + message;
    return /beta/i.test(text) && /(update|更新)/i.test(text);
  } catch (e) {
    return false;
  }
}

hook("UIViewController", "presentViewController:animated:completion:", (self, orig, vc, animated, completion) => {
  if (enabled && vc && isBetaNag(vc)) {
    log("NoBetaAlert: blocked beta update nag");
    return;
  }
  return orig(vc, animated, null);
});

onSwitch(on => { enabled = on; });
log("NoBetaAlert v1.1 loaded");
