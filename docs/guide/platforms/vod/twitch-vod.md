---
description: 用 biliup 下载 Twitch 直播回放（VOD）与剪辑（clips）：基本用法、清晰度选择、登录信息与 URL 支持形式。
---

# Twitch VOD 下载

这是 Twitch 的**回放与剪辑**下载。直播录制请见 [Twitch 直播录制](../live/twitch.md)。

## 基本用法

```bash
# 回放
biliup download -l https://www.twitch.tv/videos/1234567890
biliup download -q 1080p https://www.twitch.tv/videos/1234567890

# 剪辑
biliup download https://clips.twitch.tv/SomeClipSlug
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 回放 VOD | `https://www.twitch.tv/videos/1234567890` |
| 剪辑 clips | `https://clips.twitch.tv/SomeClipSlug` |
| 频道页 | `https://www.twitch.tv/username`（可能是直播，需 `--live`） |

## 清晰度

Twitch 回放通常提供 `source`（源）、1080p60、720p60、480p 等档位。`-q source` 拿原画。

## 常见问题

**Q：回放下不了，报 404？**
Twitch 的回放有保存期限（免费频道通常 14-60 天）。过期后服务端就删了。

**Q：频道页下载变成了直播？**
`biliup download` 会按 URL 自动判断。频道页当前在直播时默认走直播链路，想下最新回放请用具体的 `/videos/<id>` 地址。
