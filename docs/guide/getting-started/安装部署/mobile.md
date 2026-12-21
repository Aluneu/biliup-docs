---
description: biliup 移动端 App（Android / iOS）安装与使用：v1.4.0 新增，v1.5.1 起 Android 与 iOS 均为单机模式。
---

# 移动端 App（Android / iOS）

v1.4.0 起，biliup 提供官方移动端 App，和 Windows 桌面版是**同一套 Tauri v2 实现**，内核、WebUI 与数据格式完全一致。

::: tip 和 Termux 的区别
本页讲的是**图形界面 App**。如果你想在 Android 上用命令行（脚本、无界面），请改看 [Termux 安装教程](./termux.md)。
:::

## 能做什么

App 内置完整服务端，功能与桌面版对齐：

- 添加/管理直播间，自动检测开播并录制
- WebUI 全部页面（概览、媒体库、剪辑台、配置、任务平台等）
- 投稿模板与上传
- 移动端专门优化了竖屏布局与触控操作

## 下载与安装

移动端安装包随每次 Release 一并发布，在 GitHub Releases 页面下载。

### Android

| 文件 | 用途 |
|---|---|
| `app-universal-release.apk` | 直接安装包，适合绝大多数用户 |
| `app-universal-release.aab` | Android App Bundle，用于上架应用商店或自行签名分发 |

安装步骤：

1. 从 [Releases](https://github.com/biliup/biliup/releases) 下载最新的 `app-universal-release.apk`
2. 在手机上打开安装包，允许「安装未知来源应用」
3. 首次启动按提示授予存储权限

> v1.5.1 起 Android 安装包已按 16KB ELF 页对齐构建，可在 Android 15+ 设备上运行。若需后台长时间录制，见下方「后台保活」的设置项。

::: warning 安装包可能未签名
如果 Release 资产标注未签名，Android 会提示「无法安装」。此时需要自行用 keystore 签名，或改用通过 CLI 在终端侧部署。
:::

### iOS

官方 Release 提供 `biliup-ios-unsigned.ipa`（**未签名**）。安装需要：

- 越狱设备直接安装，或
- 使用自签名工具（如 AltStore / Sideloadly）配合开发者证书重签，或
- 通过 Xcode 自行编译安装

::: warning 移动端均为单机版（v1.5.1 起）
Android 与 iOS 版本**都关闭了 `fleet-net`** 特性。iOS 侧的根因是上游 `hickory-dns` / `netdev` 依赖的 macOS `SystemConfiguration` 符号在 iPhoneOS SDK 中不存在；Android 同步收窄以移除 `0.0.0.0:19160` relay 监听、避免系统网络接口探测引起的 SELinux 拒绝，并缩减原生库体积。

这意味着移动端**不能作为 Fleet 节点或控制面**使用，只具备本地录制、下载与投稿能力。需要多机协同时请使用桌面版或服务器。
:::

## 首次配置

App 首次启动会创建数据目录，流程与桌面版一致：

1. **选择数据目录**：存放在 App 私有目录即可，也可指定外置 SD 卡（Android）
2. **开启认证**（推荐）：首次进入 WebUI 时注册管理员账号
3. **添加第一个直播间**：填入直播地址，或从模板快速选择

数据目录结构、备份方式与桌面版相同，参见 [桌面客户端](../../advanced/desktop.md)。

## 后台保活

录制需要 App 在后台持续运行。

### Android

App 使用**前台服务**（`BiliupForegroundService`）保持存活，通知栏会常驻一条通知。请额外注意：

- 在系统设置里把 biliup 加入「电池优化白名单」，否则熄屏后可能被省电策略杀掉
- 部分厂商 ROM（小米、华为、OPPO、vivo）有额外的「后台限制」开关，需手动放行
- 通知权限必须授予，否则前台服务无法启动

### iOS

iOS 对后台执行限制严格。建议：

- 录制时保持 App 在前台或接入电源
- 移动端 App 更适合「短时间手动录制」，长时间录制请用服务器或桌面版

## 与服务器/桌面版的配合

如果你已经有服务器在跑 biliup，移动端 App 有两种用法：

| 方式 | 说明 |
|---|---|
| 独立运行 | App 自己录制自己的，数据在手机上 |
| 访问服务器 WebUI | 不用 App，直接用手机浏览器打开服务器地址（需 `--auth` 与 `--bind 0.0.0.0`） |

::: tip 手机浏览器也行
如果只是想在外面看看录制状态，**不需要装 App**——手机浏览器访问服务器的 WebUI 即可。App 的价值在于「在手机上录制」。
:::

## 常见问题

**Q：App 和桌面版能同步配置吗？**
不能自动同步。数据存各自的本地目录。需要共享时建议以服务器为主，其它端通过浏览器访问。

**Q：录制文件保存在哪？**
Android 默认在 App 私有目录，可在设置里改到外置存储。iOS 在 App 沙盒内，可通过「文件」App 导出。

**Q：为什么 App 录一会就停了？**
基本是系统后台限制。Android 检查电池优化白名单与厂商后台开关；iOS 检查是否熄屏或被切到后台太久。

**Q：能像桌面版一样做切片吗？**
编辑器能力已包含，但移动端屏幕尺寸限制下体验不如桌面。重度剪辑建议在桌面版做。

## 相关

- [桌面客户端](../../advanced/desktop.md)
- [Termux 安装教程](./termux.md)（Android 命令行方案）
- [安装部署总览](../)
