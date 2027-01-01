# cj's Tweaks — jinsb 插件源

给 [jinsb](https://github.com/34306/jinsb)（iOS 27 SpringBoard 插件注入工具）用的个人插件源。
A personal tweak source for [jinsb](https://github.com/34306/jinsb).

## 添加源 / Add this source

在 jinsb「源」页添加：

```
https://raw.githubusercontent.com/xinzi666/jinsb-nobetaalert/main/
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

### AppData 汉化版 `com.cj.appdata.zh` v2.6-zh

面板式 App 管理：长按 App 图标选「AppData 汉化版」，或上滑图标，底部弹出面板（滑入动画，点空白处或 ✕ 关闭）显示
App 名、版本、Bundle ID 与数据用量，功能包括：

- 复制 Bundle ID
- 更多信息：构建版本 / App 大小 / 最低 iOS / SDK / 后台模式 / URL Scheme /
  App、数据、App Group 文件夹路径（可复制）
- 编辑角标
- 清理缓存（文档与登录状态不受影响）
- 清除全部数据（默认隐藏，在插件设置里开启后显示，带二次确认；会删文档与登录状态）
- 直达 App 设置 / iPhone 存储空间 / App Store 页面

做不到的：重置权限、卸载保留数据（jinsb 脚本权限不足）。

原作 [AppData by Jond_ie](https://github.com/Jond-ie/jinsb-repo)（GPL-3.0），
汉化与面板界面为本源改版，创意来自 Fouad Raheb。不要与原版 AppData 同时开启。

### Triggr Lite 汉化版 `com.cj.triggrlite.zh` v1.0.6-zh

给操作按钮、锁屏键、音量键绑定动作：单击、双击、三击、长按、组合键（锁屏+音量、
音量+然后音量−等）。可选动作包括截图、手电筒、控制中心、开关 Wi-Fi/蓝牙/勿扰/深色
模式、打开 App/URL、关闭后台等 40 余种。没绑定的按键保持系统原功能，紧急 SOS 不受影响。

原作 [Triggr Lite by Jond_ie](https://github.com/Jond-ie/jinsb-repo)（GPL-3.0），
本版仅翻译界面文字。不要与原版 Triggr Lite 同时开启。

## 使用说明

1. 添加上面的源地址
2. 在源里安装插件，「插件」页打开开关
3. 「日志」页点「注入」，等出现 `=== ready ===`
4. jinsb 保持后台运行；注销或划掉 jinsb 后插件失效，重新注入即可

## 免责声明

个人自用插件，注入有风险（可能 respring/卡死），使用前请备份。后果自负。
