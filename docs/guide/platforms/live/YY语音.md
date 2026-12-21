---
description: 在 biliup 中录制 YY 语音直播：直播间链接格式、单边流拦截说明、下载器选择与常见问题排查方式。
---

# YY 语音直播录制

::: info
* 直播间链接格式：`https://www.yy.com/123456`（123456 为频道号）。
* 默认下载器 `mesio` 即可录制，无需额外安装。
:::


::: tip
* 如遇无法录制或花屏，可尝试将下载器切换为 `streamlink` 或 `ffmpeg`，详见[下载器的选择](/guide/config/global-config.html#下载器)。
* v1.3.5 起会**拦截纯音频 / 纯视频流**：这类流录下来投稿会失败（B 站报 `21588`），所以宁可不录也不产出坏文件。遇到「录到一半自己停了」时，先确认该房间是不是只推了单边流。
:::


----

## 相关链接

* [登录方式详解](/guide/config/login.html)
* [全局设置](/guide/config/global-config.html)
* [各平台设置](/guide/config/live-config.html)
