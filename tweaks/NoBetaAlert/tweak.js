// NoBetaAlert - block the expired-beta "A new iOS update is available.
// Please update from the iOS beta" alert in SpringBoard.
// The alert is presented from SpringBoard, so hook view-controller
// presentation and drop only alerts whose text matches the beta nag.

let enabled = true;

function looksLikeBetaNag(vc) {
  try {
    const clsName = String(vc.className ? vc.className() : "");
    let title = "", message = "";
    try { title = String(vc.title() || ""); } catch (e) {}
    try { message = String(vc.message() || ""); } catch (e) {}
    const text = title + " " + message;
    const hit = /beta/i.test(text) && /(update|更新)/i.test(text);
    if (hit) log("NoBetaAlert: blocked", clsName, text);
    return hit;
  } catch (e) {
    return false;
  }
}

hook("UIViewController", "presentViewController:animated:completion:", (self, orig, vc, animated, completion) => {
  if (enabled && vc && looksLikeBetaNag(vc)) {
    return; // swallow the beta update nag
  }
  return orig(vc, animated, completion);
});

onSwitch(on => {
  enabled = on;
  log("NoBetaAlert switched", on ? "on" : "off");
});

log("NoBetaAlert loaded on", device.model, device.system);
