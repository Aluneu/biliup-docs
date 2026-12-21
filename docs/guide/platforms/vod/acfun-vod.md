---
description: 用 biliup 下载 AcFun 视频：基本下载命令、列出可用格式、指定清晰度，以及支持的 URL 形式说明。
---

# AcFun 下载

## 基本用法

```bash
# 列出格式
biliup download -l https://www.acfun.cn/v/ac12345678

# 下载
biliup download https://www.acfun.cn/v/ac12345678

# 指定清晰度
biliup download -q 1080p https://www.acfun.cn/v/ac12345678
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 视频页 | `https://www.acfun.cn/v/ac12345678` |

## 登录

大部分公开视频不需要登录。会员专享内容需要 Cookie。

## 常见问题

**Q：报"未找到可播放格式"？**
AcFun 视频大部分采用 HLS 分发，如果列表为空，先确认浏览器能正常播放该视频。
