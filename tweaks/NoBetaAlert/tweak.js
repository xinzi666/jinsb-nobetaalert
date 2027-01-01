// NoBetaAlert v2.0 - system-level block, zero polling.
// The beta-expiration nag is triggered by SBDeveloperBuildExpirationTrigger
// (same hook point the classic jailbreak NoBetaAlert used). Swallowing
// this one specific method stops the alert at its source; nothing else
// in SpringBoard is touched.

let enabled = true;

hook("SBDeveloperBuildExpirationTrigger",
     "showDeveloperBuildExpirationAlertIfNecesarryFromLockscreen:toLauncher:",
     (self, orig, fromLockscreen, toLauncher) => {
  if (enabled) {
    log("NoBetaAlert: suppressed beta expiration alert");
    return;
  }
  return orig(fromLockscreen, toLauncher);
});

onSwitch(on => { enabled = on; });
log("NoBetaAlert v2.0 loaded (system-level hook)");
