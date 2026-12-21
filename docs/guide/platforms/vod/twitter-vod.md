---
description: 用 biliup 下载 Twitter / X 视频：列出可用格式、选择清晰度、基本下载命令以及支持的 URL 形式说明。
---

# Twitter / X 下载

## 基本用法

```bash
# 列格式
biliup download -l https://x.com/username/status/1234567890123456789

# 下载
biliup download https://x.com/username/status/1234567890123456789

# 指定清晰度
biliup download -q 720p https://x.com/username/status/1234567890123456789
```

## URL 支持形式

`x.com` 与 `twitter.com` 域名等价，两种都能识别：

| 形式 | 示例 |
|---|---|
| X | `https://x.com/user/status/1234567890123456789` |
| Twitter | `https://twitter.com/user/status/1234567890123456789` |

## 实现说明

biliup 的 Twitter 解析通过公开的第三方 API 镜像（`fxtwitter` / `vxtwitter`）获取视频元数据，不直接调用需要鉴权的官方 API。因此：

- **不需要 Cookie** 也能下大部分公开推文
- 受限推文（敏感内容、私密账号）会失败

## 常见问题

**Q：报"未找到视频"？**
先确认推文里确实包含视频（不是纯图片/GIF）。GIF 在 Twitter 上是无声 MP4，通常能识别。

**Q：敏感内容下不了？**
第三方镜像不转发敏感内容。这种情况需要在浏览器登录后手动下载。
