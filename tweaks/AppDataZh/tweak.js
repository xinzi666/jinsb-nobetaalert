// AppData 汉化版 - 基于 Jond_ie 的 AppData v1.1.1（GPL-3.0），仅翻译界面文字。
// Original: https://github.com/Jond-ie/jinsb-repo
// AppData for jinsb, iOS 27: actions for an app from its Home Screen icon.
// The idea is from AppData by Fouad Raheb. This version is written from scratch.
const VERSION = "1.1.1-zh";
const TYPE = "com.cj.appdata.zh";
let on = true;
const app = () => cls("UIApplication").sharedApplication();
const has = (obj, sel) => !!obj && !!obj.call("respondsToSelector:", sel);
const home = () => app().windowSceneManager().embeddedDisplayWindowScene().homeScreenController().homeScreenViewController();
const running = id => { const a = find(id), state = a && a.processState(); return !!state && !!state.isRunning(); };

// ---- alerts ----
// A script can't give an alert button a block. The buttons have none, and iOS's own method says which one was tapped.
let shown = null;                                             // { alert, hash, buttons: [[title, fn]] }
function ask(title, message, buttons, setup) {
  const alert = cls("UIAlertController").call("alertControllerWithTitle:message:preferredStyle:", title, message, 1);
  if (setup) setup(alert);
  for (const [label, , style] of buttons) alert.addAction_(cls("UIAlertAction").call("actionWithTitle:style:handler:", label, style || 0, null));
  shown = { alert, hash: String(alert.hash()), buttons };
  home().call("presentViewController:animated:completion:", alert, true, null);
}
hook("UIAlertController", "_invokeHandlersForAction:", (self, orig, action) => {
  orig();
  if (!shown || !action || String(self.hash()) !== shown.hash) return;
  const { alert, buttons } = shown, title = String(action.title());
  shown = null;
  const button = buttons.find(b => b[0] === title);
  if (button && button[1]) after(0.35, () => safely(() => button[1](alert)));      // the alert is gone by then
});
function safely(fn) { try { fn(); } catch (e) { log("AppData:", String(e)); } }
const tell = (title, message) => ask(title, message, [["OK"]]);
const find = id => cls("SBApplicationController").sharedInstance().applicationWithBundleIdentifier_(id);
let front = null;                                             // the app on the screen, null on the Home Screen
hook("SpringBoard", "frontDisplayDidChange:", (self, orig, display) => {
  orig();
  front = has(display, "bundleIdentifier") ? String(display.bundleIdentifier()) : null;
});
// UIApplication's openURL: hands an address to another process, which refuses the ones of Settings. This is
// SpringBoard's own way. (Its longer form takes more arguments than jinsb can send.)
function open(text, id) {
  app().applicationOpenURL_(cls("NSURL").URLWithString_(text));
  after(1.5, () => safely(() => {
    log("AppData: opened", text.split(":")[0], "for", id, "and in front is", front || "the Home Screen");
    if (!front) app().call("launchApplicationWithIdentifier:suspended:", id, false);      // at least the app itself
  }));
}

// ---- the actions ----
function editBadge(id, name) {
  const target = find(id);
  if (!target) return tell(name, "此 App 不可用。");
  ask("角标", "留空表示无角标。App 之后仍可自行更改。", [["取消", null, 1], ["设置", alert => {
    const text = String(alert.textFields()[0].text() || "").trim(), count = Math.floor(Number(text));
    target.setBadgeValue_(count > 0 ? Math.min(count, 99999) : null);
  }]], alert => {
    alert.addTextFieldWithConfigurationHandler_(null);
    alert.textFields()[0].setKeyboardType_(4);                // numbers
  });
}
const CONTAINER = /^(\/private)?\/var\/mobile\/Containers\/Data\/Application\/[0-9A-Fa-f-]{36}$/;
function clearCaches(id, name) {
  if (running(id)) return tell(name, "请先在多任务界面关闭该 App。");
  const proxy = cls("LSApplicationProxy").applicationProxyForIdentifier_(id), url = proxy && proxy.dataContainerURL(), root = url ? String(url.path()) : "";
  if (!CONTAINER.test(root)) return tell(name, "此 App 没有自己的数据文件夹。");
  const files = cls("NSFileManager").defaultManager(), list = path => files.call("contentsOfDirectoryAtPath:error:", path, null);
  const queue = [];
  let readable = false, removed = 0, failed = 0;
  for (const folder of [root + "/Library/Caches", root + "/tmp"]) {
    const items = list(folder);
    if (!items) continue;
    readable = true;
    for (const item of items) queue.push([folder + "/" + item, 0]);
  }
  if (!readable) return tell(name, "iOS 不允许 SpringBoard 读取此 App 的文件。");
  if (!queue.length) return tell(name, "没有可清理的内容。");
  // One item at a time, large folders in parts, so SpringBoard is not held up
  const step = () => {
    if (!queue.length || !on) return tell(name, failed ? `已清理 ${removed} 项，iOS 保留了 ${failed} 项。` : "缓存已清理。");
    const [path, depth] = queue.pop();
    const link = files.call("destinationOfSymbolicLinkAtPath:error:", path, null);      // a link goes, what it points to stays
    const inside = !link && depth < 2 ? list(path) : null;
    if (inside && inside.length && inside.length <= 200) { queue.push([path, 9]); for (const item of inside) queue.push([path + "/" + item, depth + 1]); }
    else if (files.call("removeItemAtPath:error:", path, null)) removed++;
    else failed++;
    after(0.005, () => safely(step));
  };
  step();
}
const copy = text => cls("UIPasteboard").generalPasteboard().setString_(text);
const pathOf = url => url ? String(url.path()) : "";
function moreInfo(id, name, proxy) {
  const lines = [], add = (label, value) => { if (value) lines.push(`${label}: ${value}`); };
  const read = fn => { try { return fn(); } catch (e) { return null; } };       // one missing value is no reason to show none
  const list = value => Array.isArray(value) ? value.map(String).join(", ") : "";
  const size = Number(read(() => proxy.staticDiskUsage())) || 0;
  add("构建版本", read(() => proxy.bundleVersion()));
  add("App 大小", size > 0 && read(() => cls("NSByteCountFormatter").call("stringFromByteCount:countStyle:", size, 0)));
  add("最低 iOS", read(() => proxy.minimumSystemVersion()));
  add("SDK 版本", read(() => proxy.sdkVersion()));
  add("后台模式", list(read(() => proxy.UIBackgroundModes())));
  add("URL Scheme", list(read(() => proxy.claimedURLSchemes().allObjects())));
  const bundle = pathOf(read(() => proxy.bundleURL())), data = pathOf(read(() => proxy.dataContainerURL()));
  add("\nApp 文件夹", bundle);
  add("\n数据文件夹", data);
  const groups = read(() => proxy.groupContainerURLs()), all = groups && typeof groups === "object" ? Object.keys(groups) : [];
  const shared = all.map(key => [key, pathOf(read(() => groups[key]))]).filter(g => g[1]);
  for (const [key, path] of shared) add("\n" + key, path);
  const buttons = [];
  if (bundle) buttons.push(["复制 App 文件夹路径", () => copy(bundle)]);
  if (data) buttons.push(["复制数据文件夹路径", () => copy(data)]);
  buttons.push(["全部复制", () => copy([name, id, ...lines].join("\n"))], ["完成", null, 1]);
  ask(name, lines.join("\n"), buttons);
}
function sheet(id) {
  const proxy = cls("LSApplicationProxy").applicationProxyForIdentifier_(id);
  if (!proxy) return;
  const name = String(proxy.localizedName() || id), version = proxy.shortVersionString(), item = Number(proxy.itemID()) || 0;
  ask(name, (version ? `版本 ${version}\n` : "") + id, [
    ["复制 Bundle ID", () => copy(id)],
    ["更多信息", () => moreInfo(id, name, proxy)],
    ["编辑角标", () => editBadge(id, name)],
    ["清理缓存", () => ask("清理缓存？", `将删除 ${name} 的缓存和临时文件，文档与登录状态不受影响。`, [["取消", null, 1], ["清理", () => clearCaches(id, name), 2]])],
    ["App 设置", () => open("app-prefs:" + id, "com.apple.Preferences")],
    ["iPhone 存储空间", () => open("prefs:root=General&path=STORAGE_MGMT", "com.apple.Preferences")],
    ...(item > 0 ? [["App Store 页面", () => open("itms-apps://apps.apple.com/app/id" + item, "com.apple.AppStore")]] : []),
    ["取消", null, 1],
  ]);
}

// ---- the icon's menu ----
hook("SBHomeScreenController", "iconManager:applicationShortcutItemsForIconView:", (self, orig, manager, view) => {
  const items = orig();
  if (!on || !pref("menu") || !items || !view.applicationBundleIdentifierForShortcuts()) return items;
  const item = cls("SBSApplicationShortcutItem").alloc().init();
  item.setType_(TYPE);
  item.setLocalizedTitle_("AppData 汉化版");
  item.setIcon_(cls("SBSApplicationShortcutSystemIcon").alloc().initWithSystemImageName_("info.circle"));
  return Array.isArray(items) ? [...items, item] : items.arrayByAddingObject_(item);
});
hook("SBHomeScreenController", "iconManager:shouldActivateApplicationShortcutItem:atIndex:forIconView:", (self, orig, manager, item, index, view) => {
  if (String(item.type()) !== TYPE) return orig();
  const id = view.applicationBundleIdentifierForShortcuts();
  if (id) after(0.45, () => safely(() => sheet(String(id))));       // the menu closes first
  return 0;
});

// ---- swipe up ----
// A recognizer needs an object to call. This one belongs to the iPad's dock, which an iPhone never uses, and the
// method does nothing there. The hook takes the call.
const TARGET = "SBFloatingDockController", ACTION = "_gestureRecognizerFailed:", NAME = "appdata.swipe";
let swipe = null, target = null;
hook(TARGET, ACTION, (self, orig, recognizer) => {
  if (!recognizer || String(recognizer.name()) !== NAME) return orig();
  safely(() => {
    if (!on || shown) return;
    const view = recognizer.view();
    let hit = view.call("hitTest:withEvent:", recognizer.locationInView_(view), null);
    for (let i = 0; hit && i < 8; i++, hit = hit.superview()) {
      if (!has(hit, "applicationBundleIdentifierForShortcuts")) continue;
      const id = hit.applicationBundleIdentifierForShortcuts();
      if (id) after(0.01, () => safely(() => sheet(String(id))));
      return;
    }
  });
});
function update() { if (swipe) swipe.setEnabled_(on && !!pref("swipe")); }
onPrefs(update);
onSwitch(value => { on = !!value; update(); });
after(1, () => {
  target = cls(TARGET).alloc();
  swipe = cls("UISwipeGestureRecognizer").alloc().call("initWithTarget:action:", target, ACTION);
  swipe.setName_(NAME);
  swipe.setDirection_(4);                                     // up
  whenGone(swipe, "setEnabled:", 0);
  update();
  home().view().addGestureRecognizer_(swipe);
  log("AppData", VERSION, "ready");
});
