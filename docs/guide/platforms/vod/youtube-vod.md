---
description: 用 biliup 下载 YouTube 视频与直播回放：列出格式、画质选择、仅音频、封面、字幕参数以及 Cookie 透传方式。
---

# YouTube 下载

支持普通视频、直播回放、以及频道页。

## 基本用法

```bash
# 列出可用格式
biliup download -l https://www.youtube.com/watch?v=xxxxxxxxxxx

# 下载最优
biliup download https://www.youtube.com/watch?v=xxxxxxxxxxx

# 指定 1080p
biliup download -q 1080p https://www.youtube.com/watch?v=xxxxxxxxxxx

# 只要音频
biliup download -q audio https://www.youtube.com/watch?v=xxxxxxxxxxx
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 普通视频 | `https://www.youtube.com/watch?v=xxxxxxxxxxx` |
| 短链 | `https://youtu.be/xxxxxxxxxxx` |
| 直播回放 | 直播结束后同一 watch URL |
| 频道 | `https://www.youtube.com/@channelname/videos` |

## 画质与编码偏好

全局配置里跟 YouTube 画质相关的字段（作用于录制侧）：

| 字段 | 说明 |
|---|---|
| `youtube_prefer_vcodec` | 优先视频编码（`avc1` / `vp9` / `av01`） |
| `youtube_prefer_acodec` | 优先音频编码（`mp4a` / `opus`） |
| `youtube_max_resolution` | 最高分辨率上限 |

点播下载的 `-q` 优先级高于这些配置。

## 登录

会员视频、年龄限制视频需要 Cookie：

```bash
biliup download -c cookies.json -q 1080p https://www.youtube.com/watch?v=xxxxxxxxxxx
```

Cookie 文件用 Netscape 格式，对应配置字段 `youtube_cookie`。

## 常见问题

**Q：报 403 或 "Sign in to confirm you're not a bot"？**
YouTube 反爬升级较频繁。优先尝试：

1. 换用带有效 Cookie 的账号
2. 更新到最新版 biliup（反爬适配通常跟随版本更新）
3. 检查代理是否稳定

**Q：想下整个频道的视频？**
`biliup download` 面向单个 URL。批量场景建议脚本循环，或用录制侧的 `youtube_after_date` / `youtube_before_date` 过滤条件配 RSS 订阅。
