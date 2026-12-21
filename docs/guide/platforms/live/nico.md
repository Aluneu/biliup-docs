---
description: 在 biliup 中录制 niconico 直播：直播间链接格式、下载器选择、登录信息配置与常见录制问题说明。
---

# niconico 直播录制

::: info
* 直播间链接格式：`https://live.nicovideo.jp/watch/lv123456`（lv123456 为直播 ID）。
* 默认下载器 `mesio` 即可录制。
* 可配置**登录信息**以获取更稳定的直播流，部分受限直播需要登录。
:::


::: tip
* 支持通过 **Yaml 源文件**添加 NicoNico 直播源（含时间表），详见[开发者选项](/guide/config/developer-options.html)。
:::


----

## 登录信息

* 若直播间需要登录，请在[登录方式详解](/guide/config/login.html)中配置对应账号，并在主播编辑页关联。

----

## 相关链接

* [登录方式详解](/guide/config/login.html)
* [全局设置](/guide/config/global-config.html)
* [各平台设置](/guide/config/live-config.html)
* [开发者选项](/guide/config/developer-options.html)
