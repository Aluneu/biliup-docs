---
description: biliup v1.4.0 新增的多平台点播（VOD）下载能力：支持 12 个站点、清晰度选择、多 P 下载，纯 Rust 进程内封装 MP4。
---

# 点播（VOD）下载

v1.4.0 起，`biliup download` 不再只能处理直播流——它内置了一套完整的**点播视频下载器**，可以直接下载 B 站、YouTube、抖音、小红书等站点的普通视频。

## 和直播录制有什么区别

| | 直播录制 | 点播下载（VOD） |
|---|---|---|
| 目标 | 正在推流的直播源 | 已发布的视频文件 |
| 生命周期 | 长达数小时，边下边传 | 通常几分钟到几小时，一次性完成 |
| 封装方式 | 流式写入 FLV / TS | 纯 Rust 进程内 remux 为 MP4 |
| 需要 FFmpeg | 视下载器而定 | **不需要**（封装在进程内完成） |
| 清晰度选择 | 按平台档位（原画 / 蓝光…） | 按格式列表（4K / 1080p / audio…） |

## 支持的站点

| 站点 | 标识 | 说明 |
|---|---|---|
| 哔哩哔哩 | `bilibili` | 支持 BV/AV 号、多分 P、番剧 |
| YouTube | `youtube` | 直播回放与普通视频均可 |
| 抖音 | `douyin` | 需 Cookie（风控） |
| TikTok | `tiktok` | |
| 快手 | `kuaishou` | 风控严格，建议大陆家宽 |
| 小红书 | `xiaohongshu` | 支持 xhslink 短链 |
| 微博 | `weibo` | |
| Twitter / X | `twitter` | |
| AcFun | `acfun` | |
| Twitch | `twitch` | 支持 VOD 与剪辑（clips） |
| Vimeo | `vimeo` | |
| 直链 | `direct` | 任意 http(s) 视频直链 |

::: tip 站点是自动识别的
不需要手动指定平台。`biliup download` 会按 URL 自动匹配对应的解析器；匹配不上时回退到 `direct` 直链模式。
:::

## 三个最常用命令

```bash
# 1. 先看有哪些清晰度可选（强烈建议第一步跑这个）
biliup download -l https://www.bilibili.com/video/BV1xx411x7xx

# 2. 选一个清晰度下载
biliup download -q 1080p https://www.bilibili.com/video/BV1xx411x7xx

# 3. 下载多分 P 视频的第 2 个分 P
biliup download -p 2 https://www.bilibili.com/video/BV1xx411x7xx
```

## 完整参数

| 参数 | 说明 | 默认值 |
|---|---|---|
| `<URL>` | 视频或直播 URL | 必填 |
| `-o, --output` | 输出文件名模板，支持 `{title}` 与 strftime | `{title}` |
| `--split-size` | 按大小分割（1000 进制，如 `4G`） | — |
| `--split-time` | 按时间分割（如 `1h30m`） | — |
| `-q, --quality` | 选择清晰度：`best`、`4k`、`1080p`、`720p`、`audio` 或具体 `format_id` | 自动选最优 |
| `-l, --list-formats` | 仅列出可用清晰度与格式信息后退出（别名 `--list-qualities`） | 关闭 |
| `-p, --page` | 多 P 视频的分 P 序号（从 1 开始） | 第 1 P |
| `--vod` | 强制使用点播（VOD）下载链路 | 自动判断 |
| `--live` | 强制使用直播流下载链路 | 自动判断 |
| `--audio-only` | 仅下载音频（优先纯音频轨；仅有合流且存在 FFmpeg 时自动分离音轨） | 关闭 |
| `--cover-only` | 仅下载视频封面图 | 关闭 |
| `--subtitle-only` | 仅下载视频字幕（输出为 SRT） | 关闭 |
| `--subtitle-lang <LANG>` | 配合 `--subtitle-only` 优先选择的字幕语言，如 `zh-CN`、`ai-zh`、`en` | — |
| `--all-pages` | 下载多 P 视频的全部分 P | 关闭 |
| `--pages <SPEC>` | 批量下载指定分 P 范围，如 `1-5`、`1,3,5-8`（支持 `all`） | — |

> `--audio-only`、`--cover-only`、`--subtitle-only`、`--all-pages`、`--pages` 为 v1.5.0 新增，只作用于点播链路。

::: warning `-q` / `-l` / `-p` 与 `--live` 互斥
这三个参数只对点播链路有效。同时传 `--live` 会直接报错。
:::

## 批量与附属下载

```bash
# 仅字幕：指定优先语言（未指定时按平台默认顺序）
biliup download --subtitle-only --subtitle-lang zh-CN https://www.bilibili.com/video/BV1xx411x7xx

# 仅封面或仅音频
biliup download --cover-only https://www.bilibili.com/video/BV1xx411x7xx
biliup download --audio-only https://www.youtube.com/watch?v=xxxxxxxxxxx

# 多 P 视频：全部下载，或指定范围
biliup download --all-pages https://www.bilibili.com/video/BV1xx411x7xx
biliup download --pages 1,3,5-8 https://www.bilibili.com/video/BV1xx411x7xx
```

## `--vod` 和 `--live` 什么时候用

绝大多数情况下留空即可，自动判断已经够用。只有两种情况需要手动指定：

- **`--vod`**：URL 看起来像直播，实际是视频。例如某些平台的 `/live/` 路径下挂的是回放。
- **`--live`**：URL 看起来像视频，实际是直播。例如带 `?live` 查询参数的分享链接。

## 为什么不需要 FFmpeg

VOD 链路的封装是**纯 Rust 进程内完成**的（`vod/muxer.rs` 实现 MP4 / fMP4 封装）。它把音轨和视频轨直接合成为 MP4，不调用外部 ffmpeg 进程。

这意味着：

- 只下点播视频时，没装 FFmpeg 也能用
- 不会有子进程启动失败、路径配置错误之类的问题
- 进度回调是精确的（按轨道字节数计算，不是按 ffmpeg 输出解析）

::: tip 直播录制仍然可能需要 FFmpeg
如果你用的是 `ffmpeg` 或 `streamlink` 下载器录直播，那部分依然需要装 FFmpeg。参见 [FFmpeg 安装](../../getting-started/安装部署/ffmpeg安装.md)。
:::

## 下一步

- [B 站视频下载](./bilibili-vod.md) —— 多分 P、番剧、清晰度
- [YouTube 下载](./youtube-vod.md) —— 直播回放与画质选择
- [抖音 / TikTok](./douyin-vod.md) —— Cookie 获取与风控处理
- [直链与其他站点](./direct.md) —— 任意 URL 兜底
