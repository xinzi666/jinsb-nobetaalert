// NoBetaAlert v2.2 - final. System-level block, zero polling.
// Verified on iOS 27.0 beta 3: the trigger class still exists, but the
// selector spelling is now "...IfNecessary..." (old iOS: "IfNecesarry").

let enabled = true;
let logged = false;

hook("SBDeveloperBuildExpirationTrigger",
     "showDeveloperBuildExpirationAlertIfNecessaryFromLockscreen:toLauncher:",
     (self, orig, fromLockscreen, toLauncher) => {
  if (enabled) {
    if (!logged) { log("NoBetaAlert: suppressing beta expiration alerts"); logged = true; }
    return;
  }
  return orig(fromLockscreen, toLauncher);
});

onSwitch(on => { enabled = on; });
log("NoBetaAlert v2.2 loaded");
