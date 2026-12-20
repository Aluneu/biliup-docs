---
description: biliup 支持的直播平台清单、弹幕支持情况与通用适配器（yt-dlp / streamlink）用法。
---

# 支持的直播平台

## 直播平台列表

| 直播平台 | 支持类型 | 链接示例 | 备注 |
|----------|----------|----------|------|
| 哔哩哔哩 | 直播 | `https://live.bilibili.com/123456`、`https://b23.tv/xxxx` | HLS 分区用默认 `mesio` 即可；可录制弹幕 |
| 斗鱼 | 直播 | `https://www.douyu.com/123456` | 可录制弹幕 |
| 虎牙 | 直播 | `https://www.huya.com/123456` | 可录制弹幕 |
| 抖音 | 直播 | `https://live.douyin.com/123456` | 可录制弹幕/主页/风控需Cookie |
| 快手 | 直播 | `https://live.kuaishou.com/u/biliup123`、`https://live.chenzhongtech.com/...` | 需大陆家宽/风控严格 |
| 网易CC | 直播 | `https://cc.163.com/123456` | — |
| YY语音 | 直播 | `https://www.yy.com/123456` | — |
| 映客 | 直播 | `https://www.inke.cn/liveroom/index.html?uid=123456` | — |
| 猫耳FM | 直播 | `https://fm.missevan.com/live/123456` | 纯音频流 |
| acfun | 直播 | `https://live.acfun.cn/live/123456` | — |
| 克拉克拉 / 红豆 FM | 直播 | `https://live.kilakila.cn/PcLive/index/detail?id=123456`、`https://www.hongdoufm.com/...` | HLS/FLV |
| BIGO | 直播 | `https://www.bigo.tv/123456` | — |
| Picarto | 直播 | `https://picarto.tv/频道名` | 无内置弹幕 |
| afreecaTV | 直播 | `https://play.afreecatv.com/biliup123/123456` | 部分需登录 |
| nico | 直播 | `https://live.nicovideo.jp/watch/lv123456` | 可配置登录信息 |
| TwitCasting | 直播 | `https://twitcasting.tv/username` | 可录制弹幕/支持密码房 |
| TTingLive | 直播 | `https://www.ttinglive.com/channels/123456/live` | — |
| Twitch | 直播 / VOD | `https://www.twitch.tv/biliup123` | 可配置登录/支持弹幕/推荐录回放 |
| YouTube | 直播 / VOD | `https://www.youtube.com/@biliup123/videos` | 可配置登录/支持回放下载日期/可录制弹幕 |
| 通用适配器 | 直播 / 点播 | 任意 `http(s)` 地址 | 内置平台未匹配时，交给本机 yt-dlp / streamlink 处理 |

::: tip
**WebUI 配置表单**：哔哩哔哩、斗鱼、抖音、虎牙、网易CC、克拉克拉、TwitCasting、Twitch、YouTube 在 WebUI「主播编辑 → 各平台设置」中提供配置表单；其余平台（快手、映客、猫耳FM、YY语音、AcFun、AfreecaTV、Bigo、Nico、Picarto、TTingLive）暂未提供 WebUI 表单，可通过配置文件或「空间配置」中对应平台页的参数说明进行设置。
::: 

---

## 弹幕录制支持

以下平台支持弹幕录制，在主播编辑页面开启「弹幕录制」即可：

| 平台 | 弹幕配置字段 | 协议 |
|---|---|---|
| 哔哩哔哩 | `bilibili_danmaku` | WebSocket（二进制+压缩） |
| 斗鱼 | `douyu_danmaku` | TCP（STT 协议） |
| 虎牙 | `huya_danmaku` | WebSocket（TARS 协议） |
| 抖音 | `douyin_danmaku` | WebSocket（Protobuf 协议） |
| Twitch | `twitch_danmaku` | WebSocket（IRC 协议） |
| TwitCasting | `twitcasting_danmaku` | WebSocket（JSON 协议） |
| YouTube | `youtube_danmaku` | HTTP 轮询 |

::: tip
弹幕录制输出为 B站兼容的 XML 格式；v1.3.0 起 XML → ASS 转换已内置，可直接用「录后合成」压制弹幕，不再需要外部 DanmakuFactory。
:::


---

## 用配置文件批量导入（旧版配置）

v1.3.0 的直播源统一存在数据库里，正常用法是在 WebUI 里逐个添加链接。如果你有大量直播源，也可以用 `biliup server --config <文件>` 导入 **1.0.7 风格**的配置文件，格式是「备注 → URL 列表」：

```yaml
streamers:
  某主播: https://live.bilibili.com/123456
  另一个: https://www.douyu.com/654321
```

> 旧版 Python 插件式的 `*.yaml` 源定义（Pixiv Sketch / Mirrativ / Mildom / Showroom / Whowatch 等）在 Rust 版中**已不支持**：这些平台请用通用适配器（`General`）+ yt-dlp / streamlink。

---

## 其他兼容平台

理论上 `streamlink` 与 `yt-dlp` 支持的平台均可下载，但不保证稳定性：

- [streamlink 支持列表](https://streamlink.github.io/plugins.html)
- [yt-dlp 支持列表](https://github.com/yt-dlp/yt-dlp/tree/master/yt_dlp/extractor)

::: tip
对于不在内置列表中的平台，可使用 `General`（通用）下载器，支持任意 streamlink/yt-dlp 兼容的 URL。
:::

