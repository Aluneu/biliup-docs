---
description: 用 biliup 下载任意 http(s) 视频直链，以及不在内置平台列表中的站点通过通用适配器或先取直链再下载的兜底方案。
---

# 直链与其他站点

## 直链下载

任何 http(s) 的视频直链都可以直接下载，走 `direct` 解析器：

```bash
biliup download https://example.com/video.mp4
biliup download -o "archive/%Y%m%d_{title}" https://example.com/video.mp4
```

直链模式下：

- 不做站点识别，直接请求 URL
- 清晰度由 URL 本身决定，`-l` 只会返回一条
- 支持 `--split-size` / `--split-time` 切分

## 不在内置列表里的站点

如果站点不在 [支持的站点](./index.md) 里，两条路：

### 方案一：通用适配器（推荐）

biliup 内置 `General` 适配器，把 URL 交给本机的 **yt-dlp** 或 **streamlink** 处理。这两个工具支持数千个站点。

前提是本机装了它们：

```bash
# 检查
yt-dlp --version
streamlink --version
```

### 方案二：先拿直链再下载

用浏览器开发者工具拿到最终的媒体直链，然后用 `direct` 模式下载：

```bash
biliup download "https://cdn.example.com/path/to/video.mp4?token=xxx"
```

::: warning 直链常带时效 token
带 `token` / `expire` / `sign` 参数的直链通常几小时内失效，拿到后尽快下载。
:::

## 常见问题

**Q：报"不支持的站点"？**
说明 URL 既没匹配到内置站点，也没匹配到直链模式。用方案一或方案二。

**Q：直链下载到一半失败？**
直链下载依赖服务端支持 Range 请求。若不支持断点续传，只能重下。
