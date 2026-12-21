---
description: 用 biliup 下载快手视频：基本下载命令、支持的 URL 形式，以及面对平台风控时的注意事项与使用建议。
---

# 快手下载

## 基本用法

```bash
biliup download -l https://www.kuaishou.com/short-video/3xxxxxxxxxxxx
biliup download -q 720p https://www.kuaishou.com/short-video/3xxxxxxxxxxxx
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 短视频 | `https://www.kuaishou.com/short-video/3xxxxxxxxxxxx` |
| 短链 | `https://v.kuaishou.com/xxxxxxx` |

## 风控

快手对机房 IP 与高频请求限制严格。如果 `-l` 拿不到格式：

1. 确认是否在大陆家宽环境下
2. 配上 Cookie 重试
3. 必要时配代理走家宽出口

配置字段 `kuaishou_cookie`。

::: warning 快手稳定性不保证
快手是变更最频繁的平台之一。若长期失效，可改用通用适配器（yt-dlp / streamlink），见 [通用适配器](../index.md)。
:::
