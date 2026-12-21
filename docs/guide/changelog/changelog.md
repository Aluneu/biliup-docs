---
description: biliup 各版本变更记录：新功能、问题修复与需要手动处理的升级项，涵盖 v1.5.1、v1.5.0、v1.4.0 等版本。
---

# 更新日志

本页面记录 biliup 各版本的变更内容。

> ⚠️ 从 v1.0.0 开始，biliup 与 biliup-rs（Rust 上传引擎）合并为统一主项目，核心改为 **Rust + 内嵌 Next.js 前端**（v1.3.0 起 Python 只保留 API 绑定）；桌面端与投稿客户端（biliup-app）仍在[独立仓库](https://github.com/biliup/biliup-app-new)维护。

---

## 标签含义

| 标签 | 含义 |
|---|---|
| 💡 | 新添加的功能 |
| 🔧 | 已修复的问题 |
| ⚠️ | 需要手动操作的更新（配置变更、不兼容修改等）|

---

## v1.5.1

> 发布时间：2026-12-21

本版本为移动端与点播链路的修复版本。

- 🔧 **Android App 白屏修复**：严格 CSP 下剪辑台 Schema 校验调用 `ajv` 动态编译（`Function`）抛出 `EvalError`，导致首页落入错误边界；改为零 `eval` 的校验实现
- 🔧 **B 站点播解析回退**：`/wbi/view` 遇 412 / -352 增加回退，兼容 DASH / Durl 字段的 `snake_case` 与 `camelCase` 命名并去重合并
- 🔧 **移动端关闭 `fleet-net`**：Android 与 iOS 均不再启用 iroh / relay，移除 `0.0.0.0:19160` 监听与网络接口轮询，消除 SELinux 拒绝并缩减原生库体积；移动端仅作单机使用
- 💡 **Android 原生体验**：返回键子页回退与根页退后台保活、Edge-to-Edge 安全区、通知授权后前台服务即时拉起、同源下载桥写入 `MediaStore`、启动页轮询与重引导
- 🔧 **Android 16KB ELF 页对齐**：升级 NDK 28 并传入 `-Wl,-z,max-page-size=16384`，满足 Android 15+ 与 Google Play 要求
- 🔧 移动端下载跳过外部 FFmpeg 探测，直接使用纯 Rust fMP4 混流

[完整对比 v1.5.0 → v1.5.1](https://github.com/biliup/biliup/compare/v1.5.0...v1.5.1)

---

## v1.5.0

> 发布时间：2026-12-20

本版本核心是面向 AI Agent 的统一 CLI 与创作者工作流能力。

- 💡 **面向 AI Agent 的统一 CLI**：新增 `--json` / `--jsonl` / `--fields` / `--stdin-json` / `--dry-run` / `--yes` / `--no-interactive` / `--read-only` / `--quiet` / `--timeout` / `--account` / `--context` 等全局参数，统一错误码与退出码，日志与机器输出分离，敏感凭据自动脱敏并记录本地审计日志。详见 [Agent CLI 与自动化](/guide/reference/agent-cli.html)
- 💡 **全链路命令族**：新增 `auth`、`context`、`search`、`trending`、`video`、`template`、`history`、`favorite`、`watchlater`、`comment`、`danmaku`、`dynamic`、`message`、`analytics`、`live`、`record`、`media`、`task`、`config`、`events`、`workflow`、`agent`、`plugin`、`skill`、`mcp`、`doctor`、`self`、`commands`、`schema` 等顶层命令；原有命令保持兼容
- 💡 **8 个模块化 Skills**：根 `SKILL.md` 作为路由索引，配套 `biliup-auth` / `biliup-search` / `biliup-video` / `biliup-live-record` / `biliup-download-media` / `biliup-community` / `biliup-analytics` / `biliup-automation`。详见 [Skill 集成](/guide/skill/)
- 💡 **原生 MCP Server**：`biliup mcp serve` 以 stdio 提供 JSON-RPC 2.0 MCP 服务，支持 `--read-only`、`--domains` 与写工具两阶段确认
- 💡 **插件、事件与工作流**：`biliup plugin` 生命周期与 SHA-256 校验；`biliup events listen` 事件订阅与 Webhook；`biliup workflow` YAML/TOML 多步骤编排与人工审批；`biliup agent` 人设、知识库与审批队列
- 💡 **`biliup download` 新增参数**：`--audio-only`（仅音频）、`--cover-only`（仅封面）、`--subtitle-only` 与 `--subtitle-lang`（字幕，输出 SRT）、`--all-pages` / `--pages`（多 P 选集）
- 💡 **本地媒体工具箱 `biliup media`**：info / repair / remux / clip / split / concat / mux / extract-audio / keyframes / render-danmaku / transcribe / highlights 等
- 🔧 **移动端发布流水线**：Android 与 iOS 独立发布；无 Apple 证书时生成可重签的 `biliup-ios-unsigned.ipa`；iOS 关闭 `fleet-net` 修复链接错误

[完整对比 v1.4.0 → v1.5.0](https://github.com/biliup/biliup/compare/v1.4.0...v1.5.0)

---

## v1.4.0

> 发布时间：2026-12-20

- 💡 **移动端 App（Android / iOS）**：与桌面版同一套 Tauri v2 实现，安装包随 Release 分发（Android 提供 `.apk` / `.aab`，iOS 提供 IPA）。Android 侧带前台服务保活；iOS 为单机版（关闭 `fleet-net`）。详见[移动端 App](/guide/getting-started/安装部署/mobile.html)
- 💡 **多平台点播（VOD）下载器**：`biliup download` 新增完整点播链路，支持 **12 个站点**——B 站、YouTube、抖音、TikTok、快手、小红书、微博、Twitter/X、AcFun、Twitch、Vimeo 与任意直链。纯 Rust 进程内封装 MP4 / fMP4，**不依赖 FFmpeg**。详见[点播下载](/guide/platforms/vod/)
- 💡 **`biliup download` 新增 5 个参数**：`-q/--quality`（选清晰度）、`-l/--list-formats`（列格式后退出，别名 `--list-qualities`）、`-p/--page`（多 P 分 P 序号）、`--vod` / `--live`（强制指定链路）。详见 [CLI 参考](/guide/reference/cli.html#download-下载视频-直播)
- 🔧 CI：新增移动端构建流水线与多平台发版

[完整对比 v1.3.9 → v1.4.0](https://github.com/biliup/biliup/compare/v1.3.9...v1.4.0)

---

## v1.3.9

> 发布时间：2026-12-20

本版本以**修复与安全加固**为主，共约 200 项变更。以下按影响面归类。

### ⚠️ 需要留意的行为变更

- ⚠️ **Docker 镜像改为非 root 运行**，并内置无头 Chromium（供工程导出使用）。升级前请确认宿主机挂载目录的属主正确，否则容器可能无法写入录制目录
- ⚠️ **免密模式不再能从局域网访问**：服务端会拦截非环回地址的 Host / Origin 请求。局域网访问必须显式加 `--auth` 开启认证
- ⚠️ **非环回首次部署需一次性安装令牌**：首次在非本机地址部署时，管理员注册需要服务端生成的一次性令牌
- ⚠️ **WebUI 全量视觉重排**：按 Apple HIG 重新统一界面风格，导航外观与部分入口位置有变化

### 🔐 安全加固

- 🔧 阻断拉流重定向导致的 Cookie 外泄
- 🔧 阻断直播间地址、封面与元数据的内网 SSRF 探测
- 🔧 阻断外部流解析器的 URL 参数注入，强制协议校验
- 🔧 转义 AI 审阅器提示词中的动态字段，阻断 XML 标签逃逸注入
- 🔧 限制 QUIC 控制面未认证握手的并发与首帧内存预分配，防止 OOM
- 🔧 H2 配置同步改为显式安全白名单，收紧账本文件权限
- 🔧 按客户端 IP 隔离登录限流，移除 GET 登出接口
- 🔧 桌面端内嵌服务启用本地会话令牌鉴权与 CSP

### ⚙️ 稳定性与性能

- 🔧 SQLite 启用 **WAL** 模式并扩容连接池，解耦监控 Actor 的阻塞查询
- 🔧 修复 HTTP-FLV 32 位时间戳回绕导致的录制锁死
- 🔧 修复 MPEG-TS 33 位时间戳回绕与中途重同步、fMP4 `trun` 越界
- 🔧 修复虎牙 Tars 解码器越界回绕、EOF 死循环与无限递归
- 🔧 修复抖音 Protobuf / X-Bogus 边界丢包，补齐协议心跳与预检超时
- 🔧 修复编辑器的 WebGL2 / WebGPU 设备丢失黑屏与显存泄漏
- 🔧 修复流式 UPOS 分片偏移错位，消除多处未受控 panic

### 🧩 功能与体验

- 🔧 打通 YouTube 频道直播弹幕解析契约，修复回放弹幕拉取与现代 URL 支持
- 🔧 上传补齐 16 条线路解析、Hi-Res 无损开关
- 🔧 打码导出支持边界帧精度，修复隐私遮挡绕过的边界情况
- 🔧 编辑器大幅优化：时间轴视口虚拟化、字幕卡记忆化、长录像性能改善

[完整对比 v1.3.8 → v1.3.9](https://github.com/biliup/biliup/compare/v1.3.8...v1.3.9)

---

## v1.3.8

> 发布时间：2026-12-06

- 💡 **直播间级 Mesio 媒体代理（`mesio_media_proxy`）**：在「直播间 → 更多操作 → 配置覆写 → 下载设置」里可为单个房间选代理，只作用于 Mesio 的 FLV / HLS 媒体下载（播放列表、分片与 CDN 地址预检）；平台开播查询、弹幕、投稿与其他下载器仍走各自的网络设置。三种选择：**跟随全局**（省略字段）、**使用系统代理**（显式 `null`，即使配了全局也回退 Mesio 原有的系统代理行为）、**自定义代理**（如 `http://proxy.example:3128`，优先于全局与系统代理）。只接受 HTTP(S) 源地址，带用户名、密码、路径、查询串或片段会被拒绝；全局配置与房间覆写**同名同义**。详见[Mesio 媒体代理](/guide/tutorials/mesio-media-proxy.html)
- 💡 **`biliup edit` 子命令**：编辑已有稿件，**只改显式指定的字段**，未指定的保持原样（不会退回投稿默认值）。支持标题、简介、标签、封面、分区、版权、来源、动态、互动、活动、杜比、Hi-Res、转载权限、仅自己可见、充电共 17 项；定时稿件可用 `--to-end` 排到定时队列末尾，或用 `--dtime` 改发布时间（须晚于现在 4 小时）
- 🔧 **投稿队列**：按实际调度状态展示，并补上上传线路与文件均速

[完整对比 v1.3.7 → v1.3.8](https://github.com/biliup/biliup/compare/v1.3.7...v1.3.8)

---

## v1.3.7

> 发布时间：2026-12-03

- 💡 **媒体库独立轻量回看**：不必进剪辑台，直接在场次列表里回看录像
- 💡 **单场录像分享**：`POST /v1/sessions/{id}/share` 生成只读游客链接，服务端单密钥 HMAC 签名、**7 天**有效；签发不写任何分享状态，过期或改动后返回「分享链接无效或已过期」
- 💡 **`--chunk-size` 自定义 UPOS 上传分片**：`biliup upload` / `biliup append` 新增该参数，支持 `K` / `M` / `G` 后缀；不填时沿用服务端返回的分片大小
- 🔧 **Fleet**：统一房间管理与节点自动分派

[完整对比 v1.3.6 → v1.3.7](https://github.com/biliup/biliup/compare/v1.3.6...v1.3.7)

---

## v1.3.6

> 发布时间：2026-11-27

- 💡 **媒体库**：原「直播场次」页升级为独立的「媒体库」`/sessions`，作为录制内容的统一播放入口（v1.3.7 继续补上轻量回看与单场分享）
- 💡 **弹幕 XML 浏览器预览**：B 站弹幕 XML 可直接在浏览器里预览，不必先转 ASS 或跑一次合成
- 🔧 修复 B 站弹幕 XML 录制与 V2 礼物记录
- 🔧 **自动切片**：用 `atrim` 按时间裁剪语音区间，修正跨拼接点的转写时间映射
- 🔧 录制暂停状态持久化（重启后不再丢失）、断流重连与媒体库封面修复

[完整对比 v1.3.5 → v1.3.6](https://github.com/biliup/biliup/compare/v1.3.5...v1.3.6)

---

## v1.3.5

> 发布时间：2026-11-06

- 💡 **剪辑工作流整合进 WebUI**：左侧导航重排为 13 项——新增「监控大屏」`/monitor`、「运行状态」`/runtime`、「媒体库」`/sessions`；「压制任务」`/renders` 并入「压制与导出」`/outputs`（旧地址保留为跳转页）；「实时日志」`/logviewer` 与「节点」`/nodes` 退出侧栏，分别改从「运行状态」（`/runtime/logs`）与「任务平台」进入。剪辑部分新增剪辑项目库 `/workbench/projects`，编辑器入口为 `/workbench?project=<id>`
- 💡 **钩子 `run` 支持 JSON 入参**：写成 `{"run": "sh ./hook.sh", "json": true}` 时，stdin 收到的是 JSON 对象（`name` / `url` / `room_title` / `start_time` / `end_time` / `file_list`），与 Python 版 `downloaded_processor` 的入参一致，老脚本可以直接复用；不写 `json` 时行为不变
- 🔧 **YouTube 链路修复**：`yt-dlp` 参数改用 `-o`（部分版本没有 `--outtmpl` 会直接退出）、去掉 `--break-on-reject`（archive 命中最新一条会让整轮中止）、退出码 `101` 视为正常收尾；下载进度判定要求真有产出；封面读不到时退化为 B 站默认封面，不再让整次投稿失败
- 🔧 **YY**：拦截纯音频 / 纯视频流，避免投稿报 21588
- 🔧 **WebUI**：投稿模板卡片展示补全（名称不再截断，补上分区名）
- 🔧 **Docker**：补齐 Intel VAAPI 编码依赖、保留版权声明

[完整对比 v1.3.4 → v1.3.5](https://github.com/biliup/biliup/compare/v1.3.4...v1.3.5)

---

## v1.3.4

> 发布时间：2026-10-22

- ⚠️ **主播的「ffmpeg 参数」（`opt_args`）重新生效**：用 `ffmpeg` 录制时和 1.0.7 一样，作为**输出参数**传给 ffmpeg（加在输出文件名之前）；其它下载器不使用，只在日志里提示。以前填过、一直没起作用的参数，升级后会开始生效，请检查
- ⚠️ **「ffmpeg 参数」按钩子权限管控**：这些参数能让 ffmpeg 往任意路径写文件，现在和处理器里的 `run` 命令同级——只有超级管理员能查看和修改，其他角色保存主播时保持原值。Fleet 里设了 ffmpeg 参数的房间只会派给加入时带了 `--allow-hooks`（或启用「本机」时勾选「允许钩子」）的节点
- 💡 **处理过的录像会登记来源**：分段处理（`render` / `remux`）产生的成品会记住它的原片与中间文件；`postprocessor` 的 `rm` 或延期清理删除成品时，一并清理**没有被其它成品引用**的来源文件，重启后依然有效。原片不会被误删，也不会长期堆在盘里
- 🔧 **GPU 监控**：兼容 IGT 2.3 之前不支持 `-n` 的 `intel_gpu_top`
- 🔧 **房间的 ffmpeg 参数**：修复参数没有真正传给 ffmpeg 的问题（同上一并受钩子权限约束）

[完整对比 v1.3.3 → v1.3.4](https://github.com/biliup/biliup/compare/v1.3.3...v1.3.4)

---

## v1.3.3

> 发布时间：2026-10-21

- 💡 **主播列表分页 / 搜索 / 平台筛选**：新增 `GET /v1/streamers/page`（`page`、`page_size`、`search`、`platform`，默认每页 24、上限 48）与 `GET /v1/overview`（控制台概览：房间总数、录制中、待上传、上传中）。分页接口只读身份投影，不加载配置、钩子、场次历史或录制目录，房间多了也不至于把首页拖慢
- 💡 **YouTube 支持 RSS 订阅与列表解析**：`https://www.youtube.com/feeds/videos.xml?channel_id=UCxxx`（或 `playlist_id=UULFxxx` 纯长视频 / `UUSHxxx` 仅 Shorts / `UULVxxx` 仅直播回放）走原生 XML 解析；频道页、播放列表、`/results?search_query=` 搜索结果走 `yt-dlp --flat-playlist` 轻量枚举
- 🔧 **WebUI**：控制台与主播卡片布局刷新，直播封面 / 头像缩略图缓存优化，批量操作与账号查询限并发

[完整对比 v1.3.2 → v1.3.3](https://github.com/biliup/biliup/compare/v1.3.2...v1.3.3)

---

## v1.3.2

> 发布时间：2026-10-20

- 💡 **内置上传结果 Webhook**：`postprocessor` 里可以写 `{"webhook": "https://…"}`。上传结束后、**任何文件后处理之前**回调一次（即使它排在 `rm` 后面也先执行），请求体是 `{"stream_info": {...}, "caught_error": ""}`，必须返回纯文本 `success` 才继续；返回非 2xx、其它内容或超时都算失败，**录像保留**并中止后处理。上传失败时也会回调一次，`caught_error` 带上错误原因（回调失败不会覆盖原始错误）。详见[开发者选项](/guide/config/developer-options.html#上传结果回调-webhook)
- 💡 **处理流程编辑器**：支持添加与校验 webhook 步骤，画布缩放与触摸交互改进
- 🔧 **`append` 保留已有分 P 的 cid**：编辑稿件时不再被当作新增分 P
- 🔧 **B 站弹幕**：修复弹幕认证 UID 与 Cookie 不一致导致的连接失败

[完整对比 v1.3.1 → v1.3.2](https://github.com/biliup/biliup/compare/v1.3.1...v1.3.2)

---

## v1.3.1

> 发布时间：2026-10-19

- 💡 **`biliup server` 默认即可作为 Fleet 控制面**：不用再加 `--controller`。没有其它节点加入时，直播间、投稿模板与配置照旧按单机使用；已有 `data/node.json` 或加入票据时优先作为**节点**运行。`--controller` 仍可用于显式声明
- 💡 **任务平台改版**：任务状态集中到 `/status`，房间与模板编辑改为独立页面（`/nodes/room`、`/streamers/editor`），处理流程编辑器换成图形画布并加严校验
- 🔧 CI 支持手动打 tag 发布

[完整对比 v1.3.0 → v1.3.1](https://github.com/biliup/biliup/compare/v1.3.0...v1.3.1)

---

## v1.3.0

> 发布时间：2026-10-18

本次更新主要来自 [#1811](https://github.com/biliup/biliup/pull/1811)（画面遮挡、录后合成、斗鱼登录、弹幕转换纯 Rust 化），并包含 v1.2.11 之后累积的界面重构与下载 / 上传修复。

- 💡 **画面遮挡编辑器**：在真实直播截帧上圈选马赛克 / 模糊 / 纯色区域，分段关闭后自动处理；**待遮挡的原片不会进入投稿或切片导出**。分段时长支持预设、自定义与主播级继承／关闭
- 💡 **录后合成（renders）**：下播后可在回看工作台拖拽缩放图片遮挡、调整弹幕，一次编码导出合成 MP4；新增「合成任务」页面（`/renders`）与 `/v1/renders` 接口，支持预览、任务进度、取消与源片保留
- 💡 **斗鱼登录与 Cookie 自动续期**：新增 `douyu_cookie`、`douyu_ltp0`、`douyu_refresh_device_id`、`douyu_auto_refresh` 配置项；WebUI 提供 Cookie 测试按钮与续期状态 / 手动续期控件。原画等高码率流需要登录
- 💡 **弹幕转换内置为纯 Rust**：不再需要外部 [DanmakuFactory](https://github.com/hihkm/DanmakuFactory) 可执行文件（`danmaku_factory_path` 仅作兼容保留、不再生效），转换在本进程内完成；字体随 CLI 发布包 / 桌面安装包 / Docker 镜像分发，可用 `render_fonts_dir` 指向自定义目录
- 💡 **WebUI 新增页面**：新增「合成任务」`/renders` 与「上传队列」`/upload-queue`；回看工作台支持会话合并，上传队列 / 活动记录持久化
- 💡 **WebUI 页面结构重构**：Fleet 配置（`/nodes/config`）与 Fleet 模板（`/nodes/template`）从弹窗改为独立页面；节点覆写与本机密钥改为父页抽屉（`/dashboard?secrets=1`，旧路径 `/dashboard/secrets` 自动转发）；弹窗 / 抽屉统一走共享外壳 [#1796](https://github.com/biliup/biliup/pull/1796) [#1797](https://github.com/biliup/biliup/pull/1797) [#1798](https://github.com/biliup/biliup/pull/1798) [#1799](https://github.com/biliup/biliup/pull/1799) [#1800](https://github.com/biliup/biliup/pull/1800)
- 💡 **REST API 扩充**：新增合成任务、遮挡截帧、会话合并、上传队列、文件浏览、活动事件与斗鱼 Cookie 校验等路由，详见 [REST API](/guide/reference/rest-api.html)
- ⚠️ **未完成的录像一律保留、不删除**：断流、出错、暂停或删除房间、退出程序时，已写下的 FLV / TS 照常作为分段保存并上传；ffmpeg 录 MP4 被中止（未写完 moov）时不进入上传流程，但 `.mp4.part` 会留在录像目录供手动修复或删除
- 🔧 **FLV / 斗鱼录制**：非单调 DTS 改为按音频、视频轨道分别修复（不再因音视频交错把时间轴越拉越长）；斗鱼 CDN 切换（`Non-monotonous DTS ... previous: 4877, current: 0`）不再中断录制，切换瞬间的空 tag、残缺 tag 与重发的 FLV 文件头会被跳过 [#1802](https://github.com/biliup/biliup/pull/1802)
- 🔧 **HLS**：fMP4（含 `#EXT-X-MAP` 初始化分片）改存 `.mp4` 并写入 init segment，可直接播放；媒体序号跳号时自动切段；加密清单（`#EXT-X-KEY`）直接报错；未收满的分片整片丢弃
- 🔧 **AAC 音频时间戳自动修复**：落盘 FLV 分段检查 AAC 音频包时间戳，出现重复或回退时修复并重编码音频为 192 kbps AAC，正常音频保持复制；输出需通过严格递增校验，失败保留原片且不进入投稿或后处理（已有录像与边录边传不追溯）
- 🔧 **分段时长（`segment_time`）**：`stream-gears`、`mesio`、`ffmpeg` 统一按 `HH:MM:SS` / `MM:SS` / 秒数解析；写错的值会提示并按不分段录制
- 🔧 请求 `format: mp4` 时，未配置下载器或配置为 `stream-gears` 的主播改用 ffmpeg 真正转封装，避免只改扩展名得到无法播放的文件
- 🔧 **投稿接口默认改为 `web`**：服务端自动投稿 / 编辑稿件未配置 `submit_api` 时默认走 web 接口（app 接口会拿第一个标签自动参加活动，也更容易被风控）[#1801](https://github.com/biliup/biliup/pull/1801)
- 🔧 **上传网络故障重试**：分段因断网、DNS 失败、超时、5xx 等网络类失败时按 `max_upload_limit` 重传整个分段，该配置项重新生效（不填默认 6 次，含第一次；B 站限流、风控等拒绝不重试）[#1805](https://github.com/biliup/biliup/pull/1805)
- 🔧 `biliup season list` 不再强制按修改时间倒序，改为返回 B 站创作中心里的**自定义顺序** [#1810](https://github.com/biliup/biliup/pull/1810)
- 🔧 **安全与稳定性**：删除仍被主播使用的投稿模板返回 409（不再级联删掉主播）、登录失败计数与 Argon2 校验放在同一把锁内、编辑暂停中的主播不再恢复监听、上传并发设为 0 不再挂死、遗留上传锁可被 30 分钟阈值回收、代理的封面 / 头像响应加 CSP 与 `nosniff`
- 🔧 抖音弹幕 PushFrame / gzip / Response 解码失败改为显式错误，损坏消息跳过并告警
- 🔧 Fleet：修复节点在 `select!` 分支间丢失已读一半控制面帧的问题；主备同步能正确传递删除与新暂停 [#1794](https://github.com/biliup/biliup/pull/1794)
- 🔧 **npm 发布改用 Trusted Publishing（OIDC）**，不再依赖长期有效的 token [#1795](https://github.com/biliup/biliup/pull/1795)
- ⚠️ **Python 包收敛为纯 API**：`python -m biliup` 入口已移除，`stream_gears` 只保留上传 / 直链下载 / 登录 API；运行完整应用请使用原生 CLI、桌面版或 Docker

[完整对比 v1.2.11 → v1.3.0](https://github.com/biliup/biliup/compare/v1.2.11...v1.3.0)

---

## v1.2.11

> 发布时间：2026-09-28

- 💡 **通过 npm 分发预编译二进制**：`npx @biliup/cli` / `npm i -g @biliup/cli`，按 `os` / `cpu` / `libc` 自动选择平台子包 [@ransxd]
- 💡 新增 Android (aarch64) 原生二进制，Termux 无需再本机编译
- ⚠️ **移除 wheel 分发**：PyPI 改为只发布源码包，`pip install biliup` 需要本机 Rust 工具链现场编译 [@Heporis]
- 💡 主备（fleet）模式：主备配对与按会话的上传仲裁 [@ransxd]
- 💡 主备模式支持双向同步设置与 Cookie [@ransxd]
- 💡 可在 Web UI 中配置并启动主备节点 [@ransxd]
- 🔧 `--auth` 下整包 JSON 响应恢复 `Content-Length`，不再走 chunked [@ransxd]
- 🔧 关键帧索引移出录制目录，并批量写入 [@ransxd]
- 🔧 主备切换后正确上传主节点已录制的后半部分 [@ransxd]

> ⚠️ 从本版本起推荐使用 npm 安装，详见[安装部署](/guide/getting-started/安装部署/Linux.html)。

[完整对比 v1.2.10 → v1.2.11](https://github.com/biliup/biliup/compare/v1.2.10...v1.2.11)

---

## v1.2.10

> 发布时间：2026-09-27

- 💡 **自动剪辑（auto-clip）**：模型 API 配置与连通性测试、任务队列、静音跳过与转写 [@ransxd]
- 💡 自动剪辑：弹幕密度分析、缩略图与剪辑建议 [@ransxd]
- 💡 回放页展示自动剪辑建议 [@ransxd]
- 💡 主备模式支持分层配置 [@ransxd]
- 💡 主备模式新增节点标签、告警与控制台汇总 [@ransxd]
- 💡 主备控制器可作为本地节点录制直播间 [@ransxd]
- 🔧 自动剪辑的成本估算缓存、批量任务状态与自动运行开关 [@ransxd]
- 🔧 桌面端 `Cargo.lock` 与工作区同步，并在 CI 中校验 [@ransxd]

[完整对比 v1.2.9 → v1.2.10](https://github.com/biliup/biliup/compare/v1.2.9...v1.2.10)

---

## v1.2.9

> 发布时间：2026-09-26

本系列改动最多的一个版本，主要围绕录制管线重构与新功能落地。

- ⚠️ **默认下载器改为 `mesio`**（原默认 `stream-gears` 会在收尾时丢流尾） [@ransxd]
- 💡 录制会话（session）、分段表与关键帧索引 [@ransxd]
- 💡 API 支持会话列表与可拖动进度的 DVR 媒体流 [@ransxd]
- 💡 存储：引用中的分段固定保留 + 过期清理 [@ransxd]
- 💡 合集（season）管理 API 与 `biliup season` 子命令 [@ransxd]
- 💡 剪辑：预览打点、剪辑表与导出 API、发布队列 [@ransxd]
- 💡 主备（fleet）模式：控制器、节点加入与 iroh 心跳 [@ransxd]
- 💡 控制台展示系统状态，并支持运行时调整线程池大小 [@ransxd]
- 💡 桌面端进程内运行 `biliup server`，不再依赖 PyInstaller sidecar [@ransxd]
- 💡 桌面端内置 FFmpeg，外部工具调用不再弹控制台窗口 [@ransxd]
- 💡 斗鱼 App API 支持 [@xxxxuanran]
- 🔧 弹幕：mesio 滚动文件时保留每段的弹幕 XML [@ransxd]
- 🔧 投稿模板的合作者信息转为 `desc_v2` 中的 @ 提及 [@ransxd]
- 🔧 预览：通过页面租约结束幽灵中转预览，并加淘汰与寿命上限兜底 [@ransxd]
- 🔧 清理遗留的 Python 打包相关代码 [@ransxd]

[完整对比 v1.2.8 → v1.2.9](https://github.com/biliup/biliup/compare/v1.2.8...v1.2.9)

---

## v1.2.8

> 发布时间：2026-09-23

- 💡 **用户管理与分级权限**：超级管理员 / 操作员 / 只读观察者 [@ransxd]
- 💡 直播预览：录制中房间实时码率折线图 [@ransxd]
- 🔧 直播预览中转模式在有 RTT 的链路上频繁缓冲：旁路移到解析点、掉队原地续播、缓冲分低延迟 2s / 流畅 5s 两档 [@ransxd]
- 🔧 `live-url` 同房间 5 秒去抖（失败重取带 `fresh=1`）；斗鱼网宿直链追加 `expire=0`，不再每 5 分钟断流 [@ransxd]
- 🔧 斗鱼：ffmpeg / mesio / streamlink / 边录边传同样使用 `expire=0`，并加 HEAD 探测与 403 退回 [@ransxd]
- 🔧 Twitch 直连原因改为实测结论（Origin 白名单）；弹幕 SSE 测试隔离 [@ransxd]

[完整对比 v1.2.7 → v1.2.8](https://github.com/biliup/biliup/compare/v1.2.7...v1.2.8)

---

## v1.2.7

> 发布时间：2026-09-22

- 💡 直播预览（阶段一 / 二）：录制中房间显示封面、头像与实时码率；内置播放器复用录制流 [@ransxd]
- 🔧 修复新 UI 侧栏被顶出与平台设置页导航重复 [@ransxd]
- 🔧 升级前端三方依赖至最新稳定版并适配 [@ransxd]
- 🔧 修复 React Compiler lint 命中并恢复规则为 error [@ransxd]

[完整对比 v1.2.6 → v1.2.7](https://github.com/biliup/biliup/compare/v1.2.6...v1.2.7)

---

## v1.2.6

> 发布时间：2026-09-21

- 🔧 启动时对齐被改写过的迁移校验和，v1.2.4 及更早的旧库不再无法启动 [@ransxd]
- 💡 前端整体重设计与统一 [@ransxd]

[完整对比 v1.2.5 → v1.2.6](https://github.com/biliup/biliup/compare/v1.2.5...v1.2.6)

---

## v1.2.5

> 发布时间：2026-09-20

- 💡 恢复边录边传（`sync-downloader`）流式上传管线 [@ransxd]
- 💡 投稿支持新版分区 ID `tid_v2` [@ransxd]
- 🔧 上传标题保留文件名中的特殊字符 [@yjywybb]
- 🔧 测速时单条线路失败不再中断整体测速 [@ransxd]
- 🔧 稿件分页查询复用登录客户端，不再每页新建连接 [@ransxd]
- 🔧 使用 `write_all` 保证 FLV 标签与 JSON 输出完整写入 [@ransxd]
- 🔧 注册提交前执行表单校验，确认密码规则不再被绕过 [@ransxd]
- 🔧 B站弹幕数据包解析不再对畸形输入 panic，解码异常不再终结录制 [@ransxd]
- 🔧 虎牙弹幕从用户结构体读取昵称和正文 [@ransxd]
- 🔧 下载器命令行日志脱敏 Cookie 与 OAuth 信息 [@ransxd]
- 🔧 定时发布把延迟秒数换成 Unix 时间戳 [@ransxd]
- 🔧 文件名含点时不再截断扩展名或死循环 [@ransxd]
- 🔧 保存配置覆写时保留投稿模板关联 [@ransxd]
- 🔧 数据库迁移将空 `tags` 写成 `[]` 而不是 `NULL` [@ransxd]
- 🔧 斗鱼兼容空的 PlayResponse 数据，并使用服务端时间 [@ransxd]
- 🔧 移除斗鱼错误的 `video_loop` 检查，避免跳过直播流 [@lplalbert]
- 🔧 Docker 中 FFmpeg 固定到 BtbN 月末 autobuild [@ransxd]
- 🔧 streamlink 为 FLV 添加 httpstream 前缀与错误退避 [@ransxd]
- 🔧 修复发布与 CI 工作流的权限、死代码及供应链问题 [@ransxd]
- 🔧 依据代码实现重写 README，迁移弃用域名并修正失效信息 [@ransxd]

**新贡献者：** @yjywybb, @lplalbert

[完整对比 v1.2.4 → v1.2.5](https://github.com/biliup/biliup/compare/v1.2.4...v1.2.5)

---

## v1.2.4

> 发布时间：2026-08-23

- 🔧 stream-gears 登录函数释放 GIL 后再执行阻塞网络请求 [@ransxd]
- 🔧 会话 Cookie 不再强制 `Secure`，修复 HTTP 远程访问登录后无法保持登录态 [@ransxd]

[完整对比 v1.2.3 → v1.2.4](https://github.com/biliup/biliup/compare/v1.2.3...v1.2.4)

---

## v1.2.3

> 发布时间：2026-08-22

- 💡 完善账号管理、稿件查询与安全边界 [@MostlyHarmlessxyz]

  > ⚠️ 该改动将 `server --bind` 的默认值由 `0.0.0.0` 改为 `127.0.0.1`（默认只监听本机）。如需从其他设备访问，请改用 `biliup server --bind 0.0.0.0 --auth`。

- 🔧 HLS 拉取视频时默认选取最高画质的流 [@Micuks]
- 🔧 更新上传线路列表 [@dreammu]
- 🔧 限速锁错误信息中包含锁文件路径 [@vector0902]
- 🔧 纯视频流分段时避免序列头 `expect` 导致的 panic [@ransxd]
- 🔧 按 `target_duration` 轮询播放列表，处理 `ENDLIST` 并传播解析错误 [@ransxd]
- 🔧 修复抖音下播后回放房间仍被误判为直播中 [@cls3389]
- 🔧 `Data` 声明 `desc_v2` 字段，避免提交时被静默丢弃 [@ransxd]
- 🔧 修复 README 中失效的 star history 图表 [@PingouinFerreux]

**新贡献者：** @PingouinFerreux, @vector0902, @MostlyHarmlessxyz, @cls3389

[完整对比 v1.2.2 → v1.2.3](https://github.com/biliup/biliup/compare/v1.2.2...v1.2.3)

---

## v1.2.2

> 发布时间：2026-07-10

- 🔧 转载来源留空时回退到直播间地址 [@dplei]
- 💡 斗鱼强制 hs 流时构造 huos 链接 [@xxxxuanran]
- 🔧 让 `submit_api=web` 走 Web 投稿接口 [@Micuks]
- 💡 为 Python 3.14t 构建 free-threaded wheel [@ForgQi]
- 🔧 更新 `CHANGELOG.md` [@Aluneu]

**新贡献者：** @dplei, @Aluneu

[完整对比 v1.2.1 → v1.2.2](https://github.com/biliup/biliup/compare/v1.2.1...v1.2.2)

---

## v1.2.1

> 发布时间：2026-06-05

- 🔧 具体变更请查看 [v1.2.0 → v1.2.1 完整对比](https://github.com/biliup/biliup/compare/v1.2.0...v1.2.1)

> 该版本 Release Notes 仅包含对比链接，详细变更请访问上方链接查看。

---

## v1.2.0

> 发布时间：2024-05-31

- 💡 适配新版本斗鱼直播源 [@xxxxuanran]
- 💡 `upload_by_config` 支持通过 Web 提交视频配置 [@gwy15]
- 🔧 修复虎牙 `WEB_ROOM_DATA_REGEX` 正则错误匹配 HTML 转义的问题 [@xxxxuanran]
- 🔧 修复上传失败后重建 segment 通道，避免后续视频段被静默丢弃 [@Micuks]
- 💡 使用 Rust 重构弹幕客户端实现 [@xxxxuanran]
- 💡 启用 `segment_processor` 阶段，新增 `remux:mp4` 内置钩子 [@Micuks]
- 💡 新增评论和回复命令支持 (`comments` / `reply`) [@fchange]
- 💡 更新 `CHANGELOG.md` 及其他项目文档 [@XenoAmess]

**新贡献者：** @gwy15, @Micuks, @fchange, @XenoAmess

---

## v1.1.29

> 发布时间：2024-03-01

- 🔧 使用 `getCdnTokenInfoEx` API 重构虎牙 anticode 生成逻辑 [@xxxxuanran]
- 🔧 修复使用 `os.path.basename` 提取文件名的问题 [@lovegaoshi]
- 💡 命令行支持通过 Web 接口投稿 [@zhangaoyun]
- 💡 新增合集（Season）管理功能 [@112292454]
- 💡 新增配置文件参数支持 [@Sora3QwQ]

**新贡献者：** @lovegaoshi, @zhangaoyun, @112292454

---

## v1.1.28

> 发布时间：2023-12-14

- 🔧 从 HLS 流中提取斗鱼 `stream_id` [@xxxxuanran]
- 🔧 优化断点续传、标题自动截断及限流重试逻辑 [@DzmingLi]

---

## v1.1.27

> 发布时间：2023-11-30

- 🔧 具体变更请查看 [v1.1.26 → v1.1.27 完整对比](https://github.com/biliup/biliup/compare/v1.1.26...v1.1.27)

---

## v1.1.26

> 发布时间：2023-11-29

- 💡 为 `biliup-cli` 添加 Nix flake 支持，优化路径处理逻辑 [@DzmingLi]
- 🔧 修复 `shellexpand::tilde` 类型错误，优化 Nix 构建流程 [@DzmingLi]
- 🔧 修复斗鱼直播源，强制使用构造的 URL 用于 hls-h5 [@Sora3QwQ]

**新贡献者：** @DzmingLi, @Sora3QwQ

---

## v1.1.25

> 发布时间：2023-11-26

- 🔧 具体变更请查看 [v1.1.24 → v1.1.25 完整对比](https://github.com/biliup/biliup/compare/v1.1.24...v1.1.25)

---

## v1.1.24

> 发布时间：2023-11-19

- 🔧 具体变更请查看 [v1.1.23 → v1.1.24 完整对比](https://github.com/biliup/biliup/compare/v1.1.23...v1.1.24)

---

## v1.1.23

> 发布时间：2023-11-18

- 🔧 具体变更请查看 [v1.1.22 → v1.1.23 完整对比](https://github.com/biliup/biliup/compare/v1.1.22...v1.1.23)

---

## v1.1.22

> 发布时间：2023-11-17

- 🔧 具体变更请查看 [v1.1.21 → v1.1.22 完整对比](https://github.com/biliup/biliup/compare/v1.1.21...v1.1.22)

---

## v1.1.21

> 发布时间：2023-11-03

- 🔧 具体变更请查看 [v1.1.20 → v1.1.21 完整对比](https://github.com/biliup/biliup/compare/v1.1.20...v1.1.21)

---

## v1.1.20

> 发布时间：2023-10-30

- 🔧 具体变更请查看 [v1.1.19 → v1.1.20 完整对比](https://github.com/biliup/biliup/compare/v1.1.19...v1.1.20)

---

## v1.1.0 ~ v1.1.19

> 各版本详细变更请参考 [GitHub Releases](https://github.com/biliup/biliup/releases?page=1)

---

## v1.0.0

> 发布时间：2023 年（合并版本）

🎉 **重大版本更新** — biliup 与 `biliup-rs`（Rust 上传引擎）合并为统一主项目。WebUI 与桌面端（`biliup-app`）作为[独立仓库](https://github.com/biliup/biliup-app-new)分开维护，主项目通过 `server` 子命令提供 Web 管理界面与 API。

- 💡 核心下载引擎部分迁移至 Rust（`biliup-rs` 合并）
- 💡 新增 `server` 子命令，一站式启动录制服务 + Web 管理界面（WebUI 由 biliup-app 仓库提供）
- 💡 数据库取代配置文件（自动从旧版 YAML 配置迁移）
- ⚠️ 升级前请备份旧版 `config.yaml` / `config.toml`

---

## v0.4.34

> 更新时间：2024-01-27

- 💡 新增随机 UA 功能以及统一使用来解决部分平台请求 API / 弹幕录制风控问题 [@Kataick]
- 🔧 优化 WebUI 处理时间的函数 [@Kataick]
- 🔧 解决文件上传乱序的问题 [@storyxc]
- 🔧 解决从旧版 Config 中读取 postprocessor 指令并写入数据库的格式错误，导致 postprocessor 无法执行的问题 [@boxie123]

---

## v0.4.32 / v0.4.33

> ⚠️⚠️⚠️⚠️⚠️⚠️ 超大版本更新，在升级到此版本之前请认真阅读说明。

> 更新时间：2023 年末

- 🔧 自动修正 `stream_gears` 设置不支持的 format [@Kataick]
- 🔧 修复分段下载时 `streamlink` 不会退出的问题 [@dreammu]
- 💡 AfreecaTV 添加账号密码登录，直播间标题 [@CoolZxp]
- 🔧 修复快手直播录制，因风控严格暂时移除快手 CDN 及流类型选择 [@CoolZxp]
- 🔧 优化 BiliLive 部分运行逻辑（添加登录验证，原画链接复用，使用移动端房间信息，获取正确 emoji 标题）[@xxxxuanran]
- 💡 **数据库存档**（替代原本的 config 文件，在此版本之后，老版本的 config 将会在第一次启动被读取并写入新的数据库中，之后将不再使用 config 文件）[@boxie123]
- 🔧 修复在 py3.7 版本运行问题 [@CoolZxp]
- 💡 添加 Bigo 支持 [@CoolZxp]
- 🔧 兼容 `stream-gears` 在无 Cookie 时的下载 [@xxxxuanran]
- 🔧 标题为空时下载报错 [@boxie123]
- 🔧 修复弹幕重新连接时覆盖原有弹幕问题 [@CoolZxp]
- 🔧 修复斗鱼下播后可能会录制回放问题 [@CoolZxp]
- 🔧 修复使用 `biliup-rs` 上传后内存不会清空的问题 [@CoolZxp]
- 🔧 猫耳 FM 提供格式默认值 [@xxxxuanran]
- 💡 **新增 WEBUI 支持**，可在 WEBUI 进行所有的设置与管理 [@boxie123]

---

## v0.4.31

> 更新时间：2023-09-12

- 🔧 修复抖音弹幕问题 [@CoolZxp]

---

## v0.4.30

> ⚠️⚠️ 有重大问题，请勿使用该版本。

> 更新时间：2023-09-12

- 🔧 YouTube 配置说明修改 [@CoolZxp]
- 🔧 避免 Windows 可能的弹幕录制任务关闭失败 [@CoolZxp]
- 🔧 为部分检测添加超时时间避免检测时间过长 [@CoolZxp]
- 🔧 调整弹幕录制日志 [@CoolZxp]
- 🔧 斗鱼录制及弹幕对 URL 支持同步 [@CoolZxp]
- 🔧 修复斗鱼弹幕缺失 [@CoolZxp]
- 🔧 修复 Bilibili 弹幕缺失 [@CoolZxp]
- 🔧 抖音录制及弹幕对 URL 支持同步 [@CoolZxp]
- 🔧 抖音弹幕也会使用配置内的 Cookie [@CoolZxp]
- 🔧 适配新版抖音录制及弹幕 [@CoolZxp]
- 🔧 优化 Bilibili 提示报错 [@Kataick]
- 🔧 补全 yaml 配置文件抖音画质符号 [@Kataick]
- 💡 YouTube 添加缓存 [@CoolZxp]
- 💡 YouTube 跳过检测 after_date 日期后的视频及直播 [@CoolZxp]
- ⚠️ 修改 `preprocessor`（下载直播）、`downloaded_processor`（上传直播）时返回的开播及下播时间为时间戳 [@Kataick]

---

## v0.4.29

> 更新时间：2023-08-04

- 🔧 YouTube 配置说明修改 [@CoolZxp]
- 🔧 将上传录像时可以开始新的录制调整为默认功能 [@CoolZxp]
- 🔧 下载上传逻辑调整 [@CoolZxp]
- 🔧 上传后正确的删除弹幕 [@CoolZxp]
- 🔧 `downloaded_processor` 的时间被正确格式化以及明确时间默认值 [@Kataick]
- 🔧 `downloaded_processor` 的参数被正确格式化 [@Kataick]
- 🔧 `bili_web` 强制选择 UpOS 模式下的线路 [@1toldyou]
- 🔧 正确的检测进程空闲状态 [@CoolZxp]
- 🔧 正确的重启进程 [@CoolZxp]
- 💡 YouTube 添加单独下载直播和回放选项 [@CoolZxp]
- 💡 YouTube 添加 `streams` / `playlists` / `shorts` 类型链接支持 [@CoolZxp]
- 💡 YouTube 添加筛选无效时提示 [@CoolZxp]
- 💡 封面下载支持 webp [@CoolZxp]
- 💡 启动时删除临时缓存文件 [@CoolZxp]

---

## v0.4.28

> 更新时间：2023-07-30

- 🔧 在读取 YouTube 缓存失败时增加提示 [@CoolZxp]
- 🔧 调整 Twitch 日志输出 [@CoolZxp]
- 🔧 调整 Twitch / YouTube 封面下载逻辑 [@CoolZxp]
- 🔧 修复 YouTube 视频录制异常中断时多余文件不删除 [@CoolZxp]
- 🔧 兼容低版本 Python [@CoolZxp]
- 🔧 斗鱼请求优化 [@CoolZxp]
- 🔧 斗鱼适配移动端 URL [@CoolZxp]
- 🔧 斗鱼避免下播时可能的异常 [@CoolZxp]
- 🔧 避免上传时由于操作文件权限不足导致后处理失败 [@CoolZxp]
- 🔧 补充 `downloaded_processor` toml 配置 [@Kataick]
- 🔧 删除多余日志输出 [@Kataick]
- 🔧 让检测后能更快的开始下载 [@CoolZxp]
- 🔧 修复快手录制问题 [@CoolZxp]
- 💡 上传后封面自动删除 [@CoolZxp]
- 💡 `downloaded_processor` 增加返回参数（下播时间和视频列表）[@Kataick]
- 💡 `stream-gears` 升级至 0.1.19

---

## v0.4.27

> 更新时间：2023-07-29

- 🔧 修复虎牙拉流 403 分段问题 [@CoolZxp]
- 🔧 统一 `download.py` 的输出格式 [@Kataick]
- 🔧 修复抖音弹幕分段与录制 stop 的问题 [@CoolZxp]
- 🔧 调整直播流获取失败及下播延迟检测功能 [@CoolZxp]
- 🔧 优化下载流程与下载日志逻辑以及下播检测延迟阈值 [@CoolZxp]
- 🔧 虎牙画质修复 [@CoolZxp]
- 🔧 调整封面下载逻辑 [@CoolZxp]
- 🔧 调整批量检测功能 [@CoolZxp]
- 🔧 优化 YouTube 与 Twitch 下载策略 [@CoolZxp]
- 💡 添加斗鱼、虎牙、哔哩哔哩、抖音自选画质 [@CoolZxp]

---

## v0.4.26

> 更新时间：2023-07-27

- 🔧 修复虎牙直播流下载的问题 [@xxxxuanran]

---

## v0.4.25

> 更新时间：2023-07-27

- 💡 新增 NOW 直播 [@Kataick]
- 💡 新增映客直播 [@Kataick]
- 💡 增加 `downloaded_processor` 功能，支持结束录制时执行指定 Shell 指令 [@Kataick]

---

## v0.4.24

> 更新时间：2023 年中

- 🔧 修复哔哩哔哩 flv 流 403 的问题 [@xxxxuanran]

---

## v0.4.23

> 更新时间：2023-07-17

- 🔧 `preprocessor` 增加开播时返回主播名字和开播地址 [@Kataick]
- 🔧 修复当获取流失败后会触发获取流频繁的问题 [@Kataick]
- 🔧 优化设置大 `delay` 会出现漏录的问题 [@Kataick]
- 🔧 优化在 config 中读取值的代码写法 [@Kataick]
- 🔧 增加对 `yt-dlp` 的 `lazy_playlist` 功能支持 [@Kataick]
- 🔧 修复 `format` 为 `mp4` 时无法时间分段的问题 [@Kataick]
- 🔧 修复 `bilibili` 导致进程卡死问题 (`get_play_info`) [@Kataick]
- 🔧 修复 `afreecaTV` 导致进程卡死问题 [@Kataick]
- 🔧 修复快手导致进程卡死问题 [@Kataick]
- 🔧 去除 `quickjs` 依赖；相对应的修改了 Readme 和 Douyu [@xxxxuanran]
- 🔧 `Bililive` 兼容 APEX 分区 [@xxxxuanran]
- 🔧 `Kuaishou` 新增协议切换和 CDN 优选 [@xxxxuanran]
- 🔧 修正快手 HLS 流原画 [@xxxxuanran]
- 🔧 修复 `biliup-rs` 的参数绑定 [@hguandl]
- 💡 增加由于地区限制导致无法下载指定区域直播间的提示 [@xxxxuanran]
- 💡 增加对 `biliup-rs` 的支持（杜比音效、Hi-Res、转载、充电）[@Kataick]
- 💡 `bili_web` 上传插件新增简介 @ 功能 [@zzc10086]
- 💡 增加抖音弹幕录制支持 [@KNaiFen]

---

## v0.4.22

> 更新时间：2023-06-29

- 🔧 优化虎牙错误提示和抖音代码与错误提示 [@Kataick]
- 🔧 优化获取直播流失败时增加等待重试 [@Kataick]
- 🔧 修复 ffmpeg 时长分段时弹幕文件不会跟着分段的问题；修复防止重复请求流的功能工作异常的问题 [@KNaiFen]
- 🔧 修正 CHANGELOG 更新日志、修正 README.MD [@KNaiFen]
- 🔧 弹幕报错记录增加文件名部分，方便排查 BUG [@KNaiFen]
- 🔧 yaml、toml 配置文件注释修正，格式修正 [@KNaiFen]
- 💡「BETA」增加未上传完录像时同一主播重新开播是否立刻开始录制功能 [@Kataick]
- 💡「BETA」增加 cn01 的 fmp4 流获取真原画流功能 [@haha114514]

---

## v0.4.21

> 更新时间：2023-06-11

- 🔧 抖音增加获取错误时的提示并优化纯数字房间号的代码 [@Kataick]
- 🔧 修复虎牙与抖音关闭连接导致进程终止问题 [@Kataick]
- 🔧 同步 yaml 配置文件的更新到 toml 中 [@Kataick]
- 🔧 NICO 标题获取从 BS4 改为正则，开播后仍然重复请求的 BUG 的修复 [@KNaiFen]
- 🔧 添加 `quickjs` 依赖 [@haha114514]
- 💡 新增 NICO 录播 [@KNaiFen]
- 💡 增加 NICO 用户配置文件模板 [@KNaiFen]
- 💡 增加 Twitch 的去广告开关（解决广告分段问题）[@KNaiFen]
- 💡 增加 Twitch 弹幕录播、修复斗鱼、虎牙的弹幕录制 BUG 并增加报错提示，修改了 XML 文件的删除部分，修改了部分代码的协程的调用，优化断流时频繁重复请求 [@KNaiFen]

---

## v0.4.20

> 更新时间：2023-05-25

- 🔧 修复抖音可能导致进程卡死问题 [@KkakaMann]
- 🔧 改正部分下载器的日志等级，避免刷屏 [@xxxxuanran]
- 🔧 尝试修复斗鱼下载失败的问题，同时禁用主线路 [@xxxxuanran]
- 🔧 修正快手日志提示，尝试规避风控 [@xxxxuanran]
- 🔧 修正 Windows 下自动过滤删除文件由于占用权限问题，导致整体卡住的问题 [@haha114514]

---

## v0.4.19

> 更新时间：2023-05-11

- 🔧 修复新版本 `urllib3.connectionpool` 下 `xrange` 报错的问题 [@zclkkk]
- 🔧 修复新版本 `urllib3` 2 下 `method_whitelist` 报错的问题 [@Weidows]

---

## v0.4.18

> 更新时间：2023-04-21

- 🔧 修复录制 B站直播，自动上传标题里面的 title 为下播前的最后一个标题的 bug（正确的应该是开播之后的第一个标题）[@haha114514]
- 🔧 `streamlink` 下载稳定与内存占用优化 [@haha114514]
- 🔧 修复多余弹幕文件自动过滤失效的问题 [@haha114514]
- 🔧 增加 B站 `fmp4` 流的等待时间，因为有些主播开播到推流时间较慢 [@zclkkk]
- 💡 B站直播优选 CDN 支持同时添加多个节点 [@haha114514]
- 💡 新增 B站自定义 `fmp4` 流获取不到时，重新获取一遍 flv 直播流的 API [@haha114514]
- 💡 新增对快手平台的支持 [@xxxxuanran]

---

## v0.4.17

> 更新时间：2023-03-24

- 🔧 修复不填 B站自定义 API 就无法开始录制的问题 [@xxxxuanran]

---

## v0.4.16

> ⚠️⚠️ 有重大问题，请勿使用该版本。

> 更新时间：2023-03-23

- 🔧 修复 B站自定义 API 不生效的问题 [@xxxxuanran]
- 🔧 修复部分 config 示例的错误 [@haha114514]

---

## v0.4.15

> 更新时间：2023-03-21

- 🔧 修复上一版本关于 b站下载部分的优化相关的问题 [@xxxxuanran]
- 🔧 优化 YouTube 下载相关参数 [@haha114514]

---

## v0.4.14

> 更新时间：2023-03-19

- 🔧 回滚 @xxxxuanran 关于 b站下载部分的优化 [@haha114514]

---

## v0.4.13

> ⚠️⚠️ 有重大问题，请勿使用该版本。

> 更新时间：2023-03-19

- 🔧 优化部分下载逻辑，并将封面下载功能移动到 `download.py` 中，方便以后适配更多平台的直播间封面下载 [@xxxxuanran]
- 🔧 修复配置文件错误 [@xxxxuanran]
- 🔧 优化 `streamlink` 下载参数 [@haha114514]
- 💡 新增跳过斗鱼 scdn，并增加了斗鱼与虎牙最新的 CDN 的支持 [@xxxxuanran]
- 💡 新增指定 YouTube 视频下载时间范围区间的功能 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。

---

## v0.4.12

> 更新时间：2023-03-17

- 🔧 修复优选 CDN 与直播流不生效的问题 [@haha114514]
- 🔧 优化 `streamlink` 下载参数 [@haha114514]
- 🔧 完善依赖列表，将最低的 `yt-dlp` 版本要求升级到 2023.3.3，解决 2022 年版本已无法解析 YouTube 视频的问题；并且将 `streamlink` 最低要求版本升级到 5.3.0，提升 HLS 流录制稳定性 [@haha114514]

---

## v0.4.11

> 更新时间：2023-03-07

- 🔧 修复上一版本的封面上传问题 [@haha114514]

---

## v0.4.10

> ⚠️⚠️ 有重大问题，请勿使用该版本。

> 更新时间：2023-03-07

- 🔧 修复上一版本的封面上传问题 [@haha114514]
- 🔧 优化上传过滤文件规则 [@haha114514]
- 💡 修改判断逻辑，支持 `cn-gotcha01` flv 流的自选域名 [@haha114514]
- 💡 增加 YouTube 转载视频自动获取视频封面并用作投稿封面的功能 [@haha114514]

---

## v0.4.9

> ⚠️⚠️ 有重大问题，请勿使用该版本。

> 更新时间：2023-03-06

- 🔧 `biliup-rs` 上传器自动过滤 xml 文件，避免上传 xml 弹幕文件导致整个投稿转码失败的问题 [@haha114514]
- 🔧 修复自动获取封面不生效的问题 [@haha114514]

---

## v0.4.8

> 更新时间：2023-03-04

- 🔧 在最后处理文件的时候，自动删除多余的 xml 弹幕文件，只保留有同样文件名视频的弹幕 xml 文件 [@haha114514]
- 🔧 优化 ffmpeg 录制 HLS 流的参数 [@haha114514]
- 💡 新增 `streamlink+ffmpeg` 混合下载器选项 [@haha114514]
- 💡 新增 B站直播 `hls_fmp4` 流的获取（目前只有 `streamlink+ffmpeg` 混合模式才能稳定下载）[@haha114514]
- ⚠️ 上两条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。

---

## v0.4.7

> 更新时间：2023-02-28

- 🔧 修复 0.4.5 的 BUG 并添加缺失的依赖 [@haha114514]

---

## v0.4.5

> ⚠️⚠️ 此版本存在重大 BUG，导致很多情况下无法录制 B站直播，请勿使用。

> 更新时间：2023-02-28

- 💡 新增斗鱼、虎牙、B站的弹幕录制功能，默认关闭，需要在 config 文件中开启，只支持 FFMPEG（目前）[@KNaiFen]
- 🔧 修复了 BILIBILI 录制中 OV05 节点的 BUG [@haha114514]
- ⚠️ 由于为 Config 新增了弹幕录制的设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。
- 🔧 优化代码 [@ForgQi]

---

## v0.4.4

> ⚠️⚠️ 本次修改了 config 内部分参数的名称，请需要使用的用户参考最新的 config 示例修改。

> 更新时间：2023-02-20

- 💡 统一了 Config 中关键词替换的关键词 [@haha114514]
- ⚠️⚠️ 请注意修改 `file_name` 与 `title` 和 `Description` 中关键词替换的部分。目前全部统一为 `streamer`，`title` 和 `url` 了。
- 💡 新增 `cn-gotcha01` 和 `ov-gotcha05` 自选 ip/节点的设置 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。
- 🔧 修复上一版本由于新增的哔哩哔哩直播自定义下载 CDN 导致报错的问题 [@haha114514]
- 🔧 修复过多请求开播 API 导致 IP 被限制访问的问题 [@ForgQi]

---

## v0.4.3

> 更新时间：2023-02-15

- 💡 为 YouTube 视频下载增加指定音视频编码的设置 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。
- 🔧 修复上一版本由于新增的哔哩哔哩直播自定义下载 CDN 导致报错的问题 [@haha114514]

---

## v0.4.2

> ⚠️⚠️ 此版本存在重大 BUG，导致很多情况下无法录制 B站直播，请勿使用。

> 更新时间：2023-02-15

- 💡 为 YouTube 视频下载增加指定封装格式，最大纵向分辨率，最大单视频大小的设置 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。
- 🔧 修复上一版本由于新增的哔哩哔哩登录 Cookie 导致报错的问题 [@haha114514]
- 🔧 修复 Twitch 的 Clips 无法下载的问题 [@haha114514]
- 🔧 为上一版本的 B站 Fallback 机制启用开关 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。

---

## v0.4.1

> 更新时间：2023-02-13

- 💡 增加 Preprocessor 功能，支持开始录制时执行指定 Shell 指令 [@haha114514]
- 💡 为上传标题与简介增加 `streamers` 变量 [@haha114514]
- ⚠️ 上两条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。
- 🔧 修复访问 acfun 过于频繁导致 ip 被拉黑之后报错卡住的问题 [@haha114514]
- 🔧 修复嵌入示例中延后发布时间的错误 [@stevenlele]
- 🔧 修复 `twitch_cookie` 配置不生效问题 [@v2wy]
- 🔧 尝试为 B站直播录制启用 Fallback 机制，当指定 CDN 反复无法下载之后，自动尝试另外的 CDN [@xxxxuanran]
- 🔧 增加 Cookie 登录 B站功能，可用于下载付费直播与大航海专属直播 [@xxxxuanran]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。

---

## v0.4.0

> 更新时间：2023-02-10

- ⚠️ 修改 cookie 在配置文件中的位置 [@haha114514]
- 🔧 修复斗鱼直播间被关闭一直报错的问题 [@v2wy]
- 🔧 修改 `probe_version` 参数，增加两个常用的网页上传地址 [@FairyWorld]

---

## v0.3.12

> 更新时间：2023-02-05

- 🔧 为 readme 文档添加关于主要支持录制的直播平台的介绍以及删掉关于上传 CDN 描述中已经失效的节点 [@haha114514]
- 🔧 修复 ffmpeg 录制参数缺失 `.part` 后缀，导致录制出来的文件都没有 `.part` 后缀的问题 [@haha114514]
- 🔧 修复了 ffmpeg 录制情况下，按大小分段录制时，分段之后上一段的 `.part` 后缀不会被去掉的问题 [@haha114514]
- 🔧 完善 config 示例，增加 `postprocessor` 可参考用法的描述 [@haha114514]
- ⚠️ 上一条由于为 Config 新增了一些设置，如需使用相关功能请参考最新的 config 示例添加缺失的部分。

---

## v0.3.11

> 更新时间：2023-02-02

- 🔧 修复 `config.yaml` 示例中 `filename_prefix` 配置格式 [@FairyWorld]
- 🔧 添加 `config.toml` 示例中缺失的关于 `downloader` 的设置 [@haha114514]
- 🔧 修改 `postprocessor`，避免出现指令有问题导致反复从头开始执行任务的问题 [@haha114514]
- 🔧 去掉自动替换文件名中空格为 `_` 字符的功能，避免和录播完毕自动改名冲突 [@haha114514]
- 🔧 修复由于上一版的修改导致 `stream-gears` 录制文件名重复出现分段覆盖的问题 [@haha114514]

---

## v0.3.10

> ⚠️⚠️ 此版本存在 `stream-gears` 录制文件名重复导致覆盖上一段分段的问题，请勿使用。

> 更新时间：2023-02-01

- 💡 添加全局与单个主播自定义录播文件命名设置 [@haha114514]
- ⚠️ 新增与主播自定义录播文件命名设置的两个参数，如需使用此功能，请老版本用户参考 config 的示例添加。
- 💡 启用了文件名过滤特殊字符的功能，避免文件名中出现特殊字符，导致 ffmpeg 无法录制的问题 [@haha114514]

---

## v0.3.9

> 更新时间：2023-01-31

- 💡 添加一个虎牙的 CDN 线路 [@ForgQi]
- 🔧 虎牙无法正确获取房间标题的问题 [@luckycat0426]
- 💡 哔哩哔哩直播流协议可选 `stream`（Flv）、`hls` [@xxxxuanran]
- 💡 哔哩哔哩直播优选 CDN [@xxxxuanran]
- 💡 哔哩哔哩直播强制原画（仅限 HLS 流的 `cn-gotcha01` CDN）[@xxxxuanran]
- 💡 自定义哔哩哔哩直播 API [@xxxxuanran]
- 💡 Twitch 自定义用户 Cookie，作用是可以不让广告嵌入到视频流中 [@KNaiFen]

---
