---
description: 用 biliup 下载 Vimeo 视频：基本下载命令、支持的 URL 形式、清晰度选择与常见问题处理说明。
---

# Vimeo 下载

## 基本用法

```bash
biliup download -l https://vimeo.com/123456789
biliup download -q 1080p https://vimeo.com/123456789
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 视频页 | `https://vimeo.com/123456789` |

## 常见问题

**Q：加密视频下不了？**
Vimeo 的密码保护视频需要在浏览器侧解锁。biliup 目前处理的是公开视频。
