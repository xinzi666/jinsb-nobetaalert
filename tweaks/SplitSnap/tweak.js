// SplitSnap - snap two MilkyWay floating windows into a split-screen layout.
// Runs in SpringBoard. Finds MWWindowView instances, sets their frames to
// top/bottom or left/right halves, then asks each to relayout so MilkyWay
// rescales its hosted scene to the new size.

let enabled = true;
let lastCount = -1;

function openWindows() {
  const all = views("MWWindowView") || [];
  return all.filter(w => {
    try { return w.isOpen(); } catch (e) { return true; }
  });
}

// MilkyWay has a "scale mode": the hosted app re-lays-out at the window size
// (true split-view behaviour) instead of being stretched non-uniformly when
// the window is dragged/resized. It is gated by a per-app plist; enable it
// for the snapped apps.
function enableScaleMode(wins) {
  try {
    const path = "/var/mobile/Library/Preferences/com.milkyway.reborn.scalemode.plist";
    let dict = cls("NSMutableDictionary").dictionaryWithContentsOfFile_(path);
    if (!dict) dict = cls("NSMutableDictionary").dictionary();
    const yes = cls("NSNumber").numberWithBool_(true);
    for (const w of wins) {
      let bid = null;
      try { bid = w.bundleIdentifier(); } catch (e) {}
      if (bid) dict.setObject_forKey_(yes, bid);
    }
    const ok = dict.writeToFile_atomically_(path, true);
    log("SplitSnap: scale mode plist write ->", ok);
  } catch (e) {
    log("SplitSnap: scale mode failed:", String(e));
  }
}

function snap() {
  if (!enabled) return;
  const wins = openWindows();
  if (wins.length >= 2) enableScaleMode(wins.slice(0, 2));
  log("SplitSnap: found", wins.length, "MilkyWay window(s)");
  if (wins.length === 0) {
    log("SplitSnap: no MilkyWay windows. Enable MilkyWay, long-press two apps in the app switcher, then toggle SplitSnap.");
    return;
  }
  for (const w of wins) {
    let bid = "?";
    try { bid = w.bundleIdentifier(); } catch (e) {}
    log("SplitSnap: window", bid, "frame", w.frame());
  }
  if (wins.length < 2) {
    log("SplitSnap: only one window, open a second one to split.");
    return;
  }

  const W = device.width, H = device.height;
  const mode = pref("mode") || "上下";
  const ratio = Number(pref("ratio") || 50) / 100;
  const gap = Number(pref("gap") || 6);
  const topInset = 54;    // keep clear of status bar / Dynamic Island
  const bottomInset = 34; // keep clear of home indicator

  // Sort so the layout is stable: topmost first for 上下, leftmost for 左右.
  const sorted = wins.slice().sort((a, b) => {
    const fa = a.frame(), fb = b.frame();
    return mode === "左右" ? fa[0] - fb[0] : fa[1] - fb[1];
  });
  const first = sorted[0], second = sorted[1];

  let f1, f2;
  if (mode === "左右") {
    const usableW = W - gap;
    const w1 = Math.round(usableW * ratio);
    const h = H - topInset - bottomInset;
    f1 = [0, topInset, w1, h];
    f2 = [w1 + gap, topInset, usableW - w1, h];
  } else {
    const usableH = H - topInset - bottomInset - gap;
    const h1 = Math.round(usableH * ratio);
    f1 = [0, topInset, W, h1];
    f2 = [0, topInset + h1 + gap, W, usableH - h1];
  }

  for (const [win, frame] of [[first, f1], [second, f2]]) {
    win.setFrame_(frame);
    try { win.setNeedsLayout(); } catch (e) {}
    try { win.layoutIfNeeded(); } catch (e) {}
    try { win.updateLayers(); } catch (e) {}
    log("SplitSnap: set frame", frame);
  }
  if (wins.length > 2) log("SplitSnap: more than 2 windows, only the first two were snapped.");
}

onSwitch(on => {
  enabled = on;
  log("SplitSnap switched", on ? "on" : "off");
  if (on) snap();
});

onPrefs(() => {
  log("SplitSnap prefs changed, re-snapping");
  snap();
});

// Watch for windows opening/closing and re-snap automatically.
every(1, () => {
  if (!enabled || !pref("auto")) return;
  const n = openWindows().length;
  if (n !== lastCount) {
    lastCount = n;
    if (n >= 2) {
      log("SplitSnap: window count changed to", n);
      after(0.6, snap); // let MilkyWay finish its opening animation
    }
  }
});

log("SplitSnap loaded on", device.model, device.width + "x" + device.height);
after(1, snap);
