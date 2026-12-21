---
description: 用 biliup 下载小红书视频：支持 xhslink 短链与完整笔记页链接、格式选择、登录方式与 URL 支持形式。
---

# 小红书下载

## 基本用法

```bash
# 短链（常见于分享）
biliup download https://xhslink.com/xxxxxxxx

# 完整笔记页
biliup download https://www.xiaohongshu.com/explore/xxxxxxxxxxxxxxxxxxxxxxxx
```

先列格式再下载更稳妥：

```bash
biliup download -l https://www.xiaohongshu.com/explore/xxxxxxxxxxxxxxxxxxxxxxxx
biliup download -q 1080p https://www.xiaohongshu.com/explore/xxxxxxxxxxxxxxxxxxxxxxxx
```

## URL 支持形式

| 形式 | 示例 |
|---|---|
| 短链 | `https://xhslink.com/xxxxxxxx` |
| 笔记页 | `https://www.xiaohongshu.com/explore/xxxxxxxx` |
| 用户页 | `https://www.xiaohongshu.com/user/profile/xxxxxxxx` |

::: tip 短链会自动展开
`xhslink.com` 短链会先跟随一次重定向拿到真实笔记地址。
:::

## 登录

小红书对未登录请求限制较严。如果 `-l` 返回空列表，配上 Cookie 再试：

```bash
biliup download -c cookies.json https://www.xiaohongshu.com/explore/xxxxxxxx
```

## 常见问题

**Q：只有图文笔记没有视频？**
图文笔记没有视频轨，无法下载视频。biliup 只处理含视频的笔记。

**Q：报"未找到可播放格式"？**
先确认用浏览器能正常播放。若浏览器能播而 biliup 不行，基本是 Cookie 或签名问题，换 Cookie 重试。
