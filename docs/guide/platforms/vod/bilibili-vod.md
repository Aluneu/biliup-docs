---
description: 用 biliup 下载 B 站点播视频：支持多分 P、番剧与清晰度选择、登录 Cookie，以及仅音频、封面、字幕等参数和 URL 形式。
---

# B 站视频下载

支持普通投稿视频（BV/AV）、多分 P、番剧（ep）。

## 基本用法

```bash
# 先看有哪些清晰度
biliup download -l https://www.bilibili.com/video/BV1xx411x7xx

# 下载最优清晰度
biliup download https://www.bilibili.com/video/BV1xx411x7xx

# 指定 1080p
biliup download -q 1080p https://www.bilibili.com/video/BV1xx411x7xx
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| BV 号页面 | `https://www.bilibili.com/video/BV1xx411x7xx` |
| AV 号页面 | `https://www.bilibili.com/video/av170001` |
| 短链 | `https://b23.tv/xxxxxxx` |
| 番剧 | `https://www.bilibili.com/bangumi/play/ep123456` |

## 多分 P 下载

```bash
# 下载第 2 个分 P
biliup download -p 2 https://www.bilibili.com/video/BV1xx411x7xx

# 第 3 个分 P 的 720p
biliup download -p 3 -q 720p https://www.bilibili.com/video/BV1xx411x7xx
```

::: tip 分 P 序号从 1 开始
不是从 0。`-p 1` 等价于不传 `-p`。
:::

## 清晰度

B 站的清晰度档位由服务端返回，实际可选值以 `-l` 的输出为准。常见的 `-q` 取值：

| 值 | 含义 |
|---|---|
| `best` | 自动选最优 |
| `4k` | 4K |
| `1080p` | 1080P |
| `720p` | 720P |
| `audio` | 仅音频 |
| `<format_id>` | `-l` 输出里的具体格式 ID |

## 登录与原画

部分视频（会员专享、付费、番剧）需要登录 Cookie：

```bash
biliup download -c cookies.json -q 1080p https://www.bilibili.com/video/BV1xx411x7xx
```

Cookie 获取方式见 [登录方式详解](../../config/login.md)。

::: warning 清晰度受账号权限限制
未登录一般最高 480P；登录后按账号权限给档位。这是 B 站服务端的限制，不是 biliup 的问题。
:::

## 与直播录制的区别

B 站 `/live/` 路径下如果是回放，可能需要强制走 VOD 链路：

```bash
biliup download --vod https://live.bilibili.com/123456
```

反之如果 URL 形似视频但实际是直播，加 `--live`。

## 常见问题

**Q：报"未找到可用格式"？**
先跑 `-l` 看输出。如果格式列表为空，通常是 Cookie 失效或视频需要更高权限。

**Q：能下弹幕吗？**
点播下载不包含弹幕。弹幕录制是直播侧的能力，参见 [哔哩哔哩直播](../live/哔哩哔哩.md)。
