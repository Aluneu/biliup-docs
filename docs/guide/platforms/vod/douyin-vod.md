---
description: 用 biliup 下载抖音与 TikTok 视频：格式枚举、清晰度选择、Cookie 获取、风控处理方法与支持的 URL 形式说明。
---

# 抖音 / TikTok 下载

这两个站点风控都比较严格，**强烈建议先配好 Cookie**。

## 抖音

```bash
# 列出格式
biliup download -l https://www.douyin.com/video/7xxxxxxxxxxxxxxxxx

# 下载
biliup download -q 1080p https://www.douyin.com/video/7xxxxxxxxxxxxxxxxx
```

### URL 支持形式

| 形式 | 示例 |
|---|---|
| 视频页 | `https://www.douyin.com/video/7xxxxxxxxxxxxxxxxx` |
| 用户主页 | `https://www.douyin.com/user/MS4wLjAB...` |
| 短链 | `https://v.douyin.com/xxxxxxx/` |

### Cookie

抖音需要 `__ac_nonce` 与 `__ac_signature`。配置字段 `douyin_cookie`：

```yaml
douyin_cookie: '__ac_nonce=123456; __ac_signature=123456;'
```

获取方式：浏览器打开 douyin.com，F12 → Application → Cookies，找这两个键。

::: warning 抖音 Cookie 有效期短
通常几小时到一两天。如果突然开始报"获取直播间信息失败"或"未找到格式"，先换 Cookie。
:::

## TikTok

```bash
biliup download -l https://www.tiktok.com/@username/video/7xxxxxxxxxxxxxxxxx
biliup download https://www.tiktok.com/@username/video/7xxxxxxxxxxxxxxxxx
```

### URL 支持形式

| 形式 | 示例 |
|---|---|
| 视频页 | `https://www.tiktok.com/@user/video/7xxxxxxxxxxxxxxxxx` |
| 短视频 | `https://www.tiktok.com/t/ZTxxxxx/` |

TikTok 的可用性高度依赖网络出口。国内直连通常拿不到格式列表，建议配代理：

```yaml
proxy: http://127.0.0.1:7890
```

## 常见问题

**Q：报"获取视频信息失败"？**
按顺序排查：

1. Cookie 是否过期（最常见）
2. 网络出口是否被限制（抖音对机房 IP 不友好）
3. URL 是否是分享短链（先用浏览器打开一次拿到真实 URL 再试）

**Q：清晰度只有一档？**
抖音通常只提供一两档。`-l` 看到什么就是什么，不是下载器的问题。
