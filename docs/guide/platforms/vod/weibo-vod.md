---
description: 用 biliup 下载微博视频：列出可用格式、指定清晰度、基本下载命令以及支持的 URL 形式说明。
---

# 微博下载

## 基本用法

```bash
# 列格式
biliup download -l https://weibo.com/tv/show/1034:xxxxxxxxxxxx

# 下载
biliup download https://weibo.com/tv/show/1034:xxxxxxxxxxxx

# 指定清晰度
biliup download -q 1080p https://weibo.com/tv/show/1034:xxxxxxxxxxxx
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 微博视频页 | `https://weibo.com/tv/show/1034:xxxxxxxxxxxx` |
| 单条微博 | `https://weibo.com/1234567890/xxxxxxxxx` |
| 短链 | `https://t.cn/xxxxxxx` |

## 登录

部分视频（尤其是明星/VIP 内容）需要登录态：

```bash
biliup download -c cookies.json https://weibo.com/tv/show/1034:xxxxxxxxxxxx
```

## 常见问题

**Q：报"视频不存在"？**
微博的内容删除较频繁。先用浏览器确认链接还能打开。

**Q：只拿到低清晰度？**
微博的档位由服务端按账号权限返回，未登录一般只给低档。
