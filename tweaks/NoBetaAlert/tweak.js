// NoBetaAlert v2.1 - diagnostic + multi-candidate system-level hook.
log("NoBetaAlert v2.1 starting");
let enabled = true;

const candidates = [
  ["SBDeveloperBuildExpirationTrigger",
   "showDeveloperBuildExpirationAlertIfNecesarryFromLockscreen:toLauncher:"],
  ["SBDeveloperBuildExpirationTrigger",
   "showDeveloperBuildExpirationAlertIfNecessaryFromLockscreen:toLauncher:"],
  ["SBIconController",
   "showDeveloperBuildExpirationAlertIfNecesarryFromLockscreen:toLauncher:"],
];

for (const [clsName, sel] of candidates) {
  try {
    const c = cls(clsName);
    log("NoBetaAlert: class", clsName, c ? "exists" : "MISSING");
    if (!c) continue;
    hook(clsName, sel, (self, orig, a, b) => {
      if (enabled) { log("NoBetaAlert: suppressed via", clsName, sel); return; }
      return orig(a, b);
    });
    log("NoBetaAlert: hooked", clsName, sel);
  } catch (e) {
    log("NoBetaAlert: hook failed", clsName, sel, String(e));
  }
}

onSwitch(on => { enabled = on; });
log("NoBetaAlert v2.1 loaded");
