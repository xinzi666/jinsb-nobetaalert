# cj's Tweaks — jinsb 插件源

给 [jinsb](https://github.com/34306/jinsb)（iOS 27 SpringBoard 插件注入工具）用的个人插件源。
A personal tweak source for [jinsb](https://github.com/34306/jinsb).

## 添加源 / Add this source

在 jinsb「源」页添加：

```
https://raw.githubusercontent.com/xinzi666/jinsb-splitsnap/main/
```

## 插件列表 / Tweaks

### NoBetaAlert 屏蔽 Beta 更新弹窗 `com.cj.nobetaalert` v2.2

Beta 系统过期后，每次解锁都会弹「现有新的 iOS 更新可用。请从 iOS 27 Beta 版进行更新」，
断网、代理拦截都挡不住（弹窗由 SpringBoard 本地触发，不走网络）。

NoBetaAlert 在系统层面 hook 触发源
`SBDeveloperBuildExpirationTrigger` 的
`showDeveloperBuildExpirationAlertIfNecessaryFromLockscreen:toLauncher:`，
弹窗在源头就不生成：**零轮询、不费电、不影响上滑手势**。
已在 iPhone 15 Pro / iOS 27.0 beta 3 真机验证。

| 弹窗长这样 | 拦截日志 |
|---|---|
| ![beta popup](docs/images/beta-popup.jpg) | ![log](docs/images/nobetaalert-log.jpg) |

> 注意：旧版 iOS 的方法名拼写是 `...IfNecesarry...`，iOS 27 改成了 `...IfNecessary...`，
> 本插件按 iOS 27 拼写 hook。

Blocks the expired-beta "A new iOS update is available. Please update from
the iOS beta" nag at its SpringBoard trigger. No polling, no battery drain,
home gesture unaffected. Verified on iPhone 15 Pro, iOS 27.0 beta 3.

### SplitSnap 分屏吸附 `com.cj.splitsnap` v0.3

把两个 MilkyWay 浮窗吸附成上下/左右分屏（比例、间距可调）。
MilkyWay 本身就能多开浮窗，这个只是吸附辅助，按需安装。

Snaps two MilkyWay floating windows into a split-screen layout.

## 使用说明

1. 添加上面的源地址
2. 在源里安装插件，「插件」页打开开关
3. 「日志」页点「注入」，等出现 `=== ready ===`
4. jinsb 保持后台运行；注销或划掉 jinsb 后插件失效，重新注入即可

## 免责声明

个人自用插件，注入有风险（可能 respring/卡死），使用前请备份。后果自负。
