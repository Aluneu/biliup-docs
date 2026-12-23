---
description: biliup REST API 与日志 WebSocket：路由、认证与分级权限、首次注册 Setup Token、B站账号与 WebUI 账号两组用户接口、Fleet 控制面路由、点播下载、录后合成 / 遮挡 / 上传队列接口、手动上传示例（含必填 id/template_name）与日志频道（upload.log），基于 v1.5.1 源码核对。
---

# REST API 文档

biliup 启动 Web 服务后会在 `19159` 端口暴露一组 REST 风格的 HTTP API，既给 WebUI 前端用，也支持外部程序直接拿 HTTP 调。

> 接口路径与字段以 [biliup 源码](https://github.com/biliup/biliup/tree/master/crates/biliup-cli/src/server/api) 为准。

## 基础信息

| 项目 | 说明 |
|---|---|
| 默认端口 | `19159` |
| 默认基地址 | `http://localhost:19159` |
| 响应格式 | JSON |
| 请求体格式 | JSON（`Content-Type: application/json`）|
| 认证方式 | Session/Cookie 认证（`--auth` 启动参数开启）|

### 认证说明

启动时加 `--auth` 开启认证：

```bash
biliup server --auth
```

`--auth` 是布尔开关，不接 `user:pass`。流程：

1. 首次启动没用户时，WebUI 出注册页，用 `POST /v1/users/register` 建管理员（用户名默认预填 `biliup`，可改，创建后不能改名）。**从非本机环回访问（远程 IP、反向代理、Docker 桥接网络）时首次注册还需要一次性安装令牌（Setup Token）**，见下方说明；
2. 之后用 `POST /v1/users/login` 登录，基于 Session（Cookie，名 `biliup.sid`，**7 天不活动过期**），登录后浏览器自动带会话；
3. 退出调 `POST /v1/logout` 销毁会话（v1.3.9 起移除了 `GET /v1/logout`，GET 会返回 405）。

::: warning 首次注册的一次性安装令牌（Setup Token，v1.3.9 起）
当注册请求不是来自本机环回——对端 IP 非环回、带 `X-Forwarded-For` / `X-Real-IP` / `Forwarded` 等代理头、`Host` / `Origin` 非环回，或 Docker 桥接网络（如 `172.17.0.1`），`POST /v1/users/register` 必须携带 `setup_token`，否则返回 `403`（`需要有效的一次性安装令牌（Setup Token），请查看服务端启动日志`）。

- 令牌默认在服务启动（`--auth` 且尚无管理员）时随机生成，并打印在**启动日志**里，形如 `尚未创建 Web 管理员账户；非本机环回或反向代理访问首次注册须提供一次性安装令牌 (Setup Token): <token>`；Docker 用 `docker logs <容器名>` 查看；
- 也可以用环境变量 `BILIUP_SETUP_TOKEN` 指定自己的令牌：设置后无论从哪里访问都必须携带它（日志里不再打印明文）；
- 注册请求体形如 `{"username":"biliup","password":"...","setup_token":"<token>"}`；注册成功后令牌立即作废，不能重放；
- 尚无用户时 `GET /v1/users/biliup` 返回 `404` 与 `{"setup_token_required": true|false}`，WebUI 据此决定注册页是否显示令牌输入框；
- 纯本机环回（`127.0.0.1` / `localhost` 且无代理头）首次注册不需要令牌。
:::

开启 `--auth` 后，所有 `/v1/*` 业务路由经过一层**按路由表的权限校验（默认拒绝）**：

- 只读类（`GET` 列表 / 状态 / 媒体等）要求 *查看* 级权限——只读观察者即可访问；
- 变更类（增删改、暂停、导出等）按操作类型要求 *操作* 或 *配置* 级权限——操作员可日常操作，改全局配置 / 管理 WebUI 用户需超级管理员；
- 三种角色：`admin`（超级管理员）/ `operator`（操作员）/ `viewer`（只读观察者）；
- WebSocket / SSE / 直播流等长连接在握手后**每 30 秒复查一次**会话与权限，用户被禁用、改密或强制下线时连接会被切断；
- 登录相关接口（`/v1/users/login|register|logout|biliup`）与 `/v1/me*` 在权限层之外，只要求（或不要求）登录本身。

> ⚠️ WebUI 管理员账号的用户名**默认预填 `biliup`**（注册时可以改，创建后不能改名），你只需设置密码。它与用于投稿的 B站账号（扫码 / Cookie 添加）是两套不同身份，接口上也分别对应 `/v1/web-users*` 与 `/v1/users*` 两组路由，请勿混淆。

> 没开 `--auth` 时接口不做登录校验（视同超管），登录与用户管理路由不会挂载；但自 v1.3.9 起处于**免密模式环回守卫**之下：只接受 `Host` 为 `localhost` / `127.0.0.1` / `[::1]` 且 `Origin` 为空或为本机环回（或 Tauri 桌面端源）的请求，其余返回 `403`（`免密模式仅允许本机环回 Host 访问` / `免密模式拒绝不受信任的跨源请求`）。绑定非环回地址又不开 `--auth` 时服务会直接拒绝启动，生产环境别把端口裸露出去。

## 接口总览

### 主播管理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/streamers` | 获取主播列表（全量，含配置；房间多时用下面的分页接口） |
| GET | `/v1/streamers/page` | 分页 + 搜索 + 平台筛选（v1.3.3 新增）。参数 `page`（默认 1）、`page_size`（默认 24，范围 1–48）、`search`（匹配备注名 / 地址）、`platform`；返回 `items` / `infos` / `total` / `page` / `page_size` / `platforms` |
| GET | `/v1/overview` | 控制台概览（v1.3.3 新增）：`total`、`recording`、`pending`、`uploading`、`version`，以及录制中房间的 `streamers` / `infos`（最多 6 路） |
| POST | `/v1/streamers` | 添加主播 |
| PUT | `/v1/streamers` | 更新主播 |
| DELETE | `/v1/streamers/{id}` | 删除主播 |
| PUT | `/v1/streamers/{id}/pause` | 暂停/恢复主播录制 |
| GET | `/v1/streamers/{id}/mosaic-frame` | 取一张真实直播截帧，供遮挡编辑器圈选区域 |

> 两个新接口都只读身份投影，不加载配置、钩子、场次历史或录制目录，也不触发开播探测——轮询它们不会把上游平台一起拉爆。

### 直播预览与实时数据

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/streamers/{id}/cover` | 正在录制直播间的封面。服务端带 `Referer` 转发，避开图片 CDN 防盗链 |
| GET | `/v1/streamers/{id}/avatar` | 主播头像（同上处理） |
| GET | `/v1/streamers/{id}/live` | 直播预览流：复用正在录制的那一路（chunked FLV / MPEG-TS） |
| DELETE / POST | `/v1/streamers/{id}/live` | 释放预览。POST 供 `navigator.sendBeacon` 在播放器销毁时调用 |
| GET | `/v1/streamers/{id}/live-url` | 浏览器直连模式：当前录制中那条流的 CDN 直链 |
| GET | `/v1/streamers/{id}/danmaku` | 预览播放器的实时弹幕（SSE） |
| GET | `/v1/danmaku` | 多路复用的弹幕（SSE），监视器一次订阅多个房间 |
| GET | `/v1/live-rates` | 录制中各房间的写盘速率（HTTP 版，供回退 / curl 使用） |
| GET | `/v1/ws/live-rates` | 同上，WebSocket 每秒推一帧，用于画实时码率曲线 |

> 上述预览相关端点与普通接口一样**在登录校验之内**。`/v1/ws/live-rates` 是每秒推送的高频端点，不要为了它去调快 `/v1/streamers` 的轮询。

### 录制会话 / 切片工作台

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/sessions` | 列出录制会话（场次） |
| GET | `/v1/sessions/{id}` | 获取单个会话 |
| PATCH | `/v1/sessions/{id}` | 更新会话，用于「保留这场」（改 `retain_until`） |
| DELETE | `/v1/sessions/{id}` | 删除已结束场次的历史记录（v1.3.0 新增） |
| GET | `/v1/sessions/{id}/keyframes` | 可落刀位置（关键帧） |
| GET | `/v1/sessions/{id}/media` | DVR 回看流，拖动进度 |
| GET | `/v1/sessions/{id}/thumb` | 会话缩略图 |
| GET | `/v1/sessions/{id}/danmaku-density` | 弹幕密度曲线（10 秒一桶，含基线与高峰） |
| POST | `/v1/sessions/{id}/share` | 生成单场录像的只读分享链接（v1.3.7） |

::: info 分享链接的语义
`POST /v1/sessions/{id}/share` 用服务端单密钥 HMAC 签名，**有效期 7 天**；签发动作本身**不写任何分享状态**（没有「分享列表」可查，也没有撤销接口）。链接校验失败或过期时返回 `404` 与「分享链接无效或已过期」。拿到链接的人只能只读回看，不需要登录，因此公开前请自行评估录像内容。
:::

### 会话合并（v1.3.0 新增）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/session-merge-candidates` | 列出可合并的相邻场次候选 |
| POST | `/v1/session-merge-candidates/{id}/confirm` | 确认合并 |
| POST | `/v1/session-merge-candidates/{id}/dismiss` | 忽略该候选 |
| POST | `/v1/session-groups` | 手动创建合并分组 |

### 访客分享（v1.3.7 起，公开只读）

`POST /v1/sessions/{id}/share` 签发的单场回放链接走下面三条**不需要登录会话**的端点（仅在服务开启 `--auth` 时挂载；创建分享本身也要求在 `--auth` 下操作）。浏览器拿到 `secret` 后先 `open` 换取路径作用域的 HttpOnly Cookie `replay_grant`，再列分片、按分片播放：

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/v1/shared/{id}/open` | 用分享 `secret` 换取只读 Cookie（`replay_grant`，路径限定 `/v1/shared/{id}/`，`SameSite=Strict`）|
| GET | `/v1/shared/{id}/items` | 列出该场可播放的已结束分片（`id` / `ordinal` / `container` / `state` 与投稿回执）|
| GET | `/v1/shared/{id}/media/{seg}` | 播放 / 下载某个分片（支持 Range 与沙箱 CSP）|

链接与 Cookie 有效期 7 天；签名绑定**签发时的分片清单指纹**，之后新录制的分片不会进入旧分享。链接无效或过期统一返回 `404` 与「分享链接无效或已过期」；未开启 `--auth` 时创建分享返回 `403`（「请先启用登录保护再创建访客分享」）。

### 录后合成（v1.3.0 新增）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / PUT | `/v1/sessions/{id}/render-recipe` | 读取 / 保存该场次的合成配方（遮挡区域、弹幕样式、编码参数） |
| GET / PUT | `/v1/sessions/{id}/render-settings` | 同上，路径别名 |
| GET / POST | `/v1/sessions/{id}/render-assets` | 列出 / 上传图片素材（按 ID 引用，不接受服务器路径） |
| GET / DELETE | `/v1/render-assets/{aid}` | 读取 / 删除素材 |
| GET / POST | `/v1/sessions/{id}/renders` | 列出 / 创建合成任务（任务不可变） |
| GET | `/v1/renders` | 列出全部合成任务 |
| GET / DELETE | `/v1/renders/{jid}` | 任务详情 / 取消删除 |
| POST | `/v1/renders/{jid}/cancel` | 取消 |
| POST | `/v1/renders/{jid}/retry` | 重试（新建任务） |
| GET | `/v1/renders/{jid}/download` | 下载成品 |
| POST | `/v1/sessions/{id}/render-preview` | 生成预览 |
| GET | `/v1/render-gpus` | 可用 GPU / 硬件编码器 |
| GET | `/v1/render-tools` | 渲染能力（FFmpeg、libass、字体是否就绪） |
| GET | `/v1/render-fonts/{id}` | 读取随包字体文件 |

> 详见[录后合成](/guide/tutorials/post-recording-render.html)。

### 成片与导出（v1.3.5 起）

侧栏「压制与导出」`/outputs` 背后的接口：把合成 / 剪切片等「成片」直接发布到 B 站。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/outputs` | 全局成片列表（`editor` / `render` / `clip` 三类）；支持 `state`、`kind`、`id`、`limit`、`offset`，返回 `jobs` 与 `total` |
| GET | `/v1/outputs/processing` | 正在处理中的成片 |
| POST | `/v1/outputs/{kind}/{id}/publish/preview` | 发布预览（校验标题 / 分区 / 封面等必填项）|
| POST | `/v1/outputs/{kind}/{id}/publish` | 发布成片 |
| POST / PUT | `/v1/outputs/{kind}/{id}/publish/covers` | 从视频截帧或上传图片生成封面 |
| GET | `/v1/outputs/{kind}/{id}/publish/covers/{cover}` | 读取已生成的封面 |

### 剪辑工作流（v1.3.5 起，前端内部）

`/v1/editor/*` 是 WebUI 剪辑器与「剪辑项目库」`/workbench/projects` 用的接口，数量多（近百条）、迭代快，**不承诺对外兼容**，所以这里不逐条罗列。常用的入口有：

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / POST | `/v1/editor/projects` | 列出 / 新建剪辑项目 |
| GET / PUT / DELETE | `/v1/editor/projects/{id}` | 项目详情 / 保存 / 删除 |
| GET / POST | `/v1/editor/projects/{id}/analysis` | 分析任务列表 / 发起分析 |
| GET / POST | `/v1/editor/transcription` | 转写状态 / 下载 / 取消（`/transcription/download`、`/cancel`、`/select`）|
| GET / POST | `/v1/editor/projects/{id}/agent` | 编辑器内 AI 助手会话（`/agent/cancel`、`/approve`、`/plan`）|
| GET / PUT | `/v1/editor/model` | 读取 / 保存编辑器模型设置 |

::: warning 依赖这套接口前先自查
这些端点随前端改动而变，字段与路径都可能调整。要做自动化请在固定版本上验证，或改用更稳定的 `/v1/sessions/*`、`/v1/clips/*`、`/v1/outputs/*`。
:::

### 上传队列与活动记录（v1.3.0 新增）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/upload-queue` | 统一上传队列（只读）。支持 `source`、`state`、`limit`、`offset` |
| GET | `/v1/upload-queue/{id}` | 单条上传任务详情与文件列表 |
| GET | `/v1/activity-events` | 活动流（场次开始/结束、分段完成、合成与上传），读取时从业务记录派生，不单独落库 |

### 文件定位（v1.3.0 新增）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/files/location` | 解析录制文件 / 合成成品的路径，只接受已有的录制文件名或渲染任务 ID，**不接受任意路径** |
| POST | `/v1/files/reveal` | 在系统文件管理器中定位文件；仅限本机直连的客户端 |

### 标记

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / POST | `/v1/sessions/{id}/markers` | 列出 / 新建标记（看直播时打点） |
| PATCH / DELETE | `/v1/sessions/{id}/markers/{mid}` | 更新 / 删除标记 |

### 切片与导出

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / POST | `/v1/sessions/{id}/clips` | 列出 / 新建切片 |
| PATCH / DELETE | `/v1/sessions/{id}/clips/{cid}` | 更新 / 删除切片 |
| GET | `/v1/clips/{cid}` | 获取切片详情 |
| GET / PUT / DELETE | `/v1/clips/{cid}/cover` | 读取 / 上传 / 删除切片封面（JPEG，有大小上限） |
| POST | `/v1/clips/{cid}/export` | 导出切片 |
| GET | `/v1/clips/{cid}/download` | 下载切片文件 |
| POST | `/v1/clips/{cid}/publish` | 发布：导出 → 上传 → 投稿。一律按转载提交，来源默认直播间地址 |

### 发布队列

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / POST | `/v1/publish-jobs` | 列出发布任务 / 批量发布 |
| POST | `/v1/publish-jobs/preview` | 发布预览 |
| POST | `/v1/publish-jobs/resume` | 恢复发布队列 |
| POST | `/v1/publish-jobs/{jid}/retry` | 重试某条发布任务 |
| DELETE | `/v1/publish-jobs/{jid}` | 移除某条发布任务 |

### 点播下载（v1.4.0 起）

多平台点播（VOD）下载器接口（WebUI「下载」页与 CLI `biliup download` 的后端）：

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/vod/platforms` | 支持的平台清单 |
| POST | `/v1/vod/probe` | 探测链接：`{ "url", "page"?, "cookie"? }`，返回标题、分 P 与可用清晰度 / 格式（响应会清空各格式的临时请求头）|
| GET | `/v1/vod/tasks` | 下载任务列表 |
| POST | `/v1/vod/tasks` | 新建下载任务（返回 `201`）：`{ "url", "quality"?, "format_id"?, "page"?, "filename"?, "cookie"? }` |
| GET | `/v1/vod/tasks/{id}` | 任务详情 |
| DELETE | `/v1/vod/tasks/{id}` | 删除任务（返回 `204`）；`?delete_file=1\|true\|yes` 同时删除已下载文件 |
| POST | `/v1/vod/tasks/{id}/cancel` | 取消任务 |
| POST | `/v1/vod/tasks/{id}/retry` | 重试任务 |
| GET | `/v1/vod/tasks/{id}/file` | 读取 / 下载成品文件（仅已完成任务；`?download=1` 附 `Content-Disposition` 附件头）|
| POST | `/v1/vod/tasks/{id}/upload` | 把成品加入上传投稿队列（返回 `202`）：`{ "template_id", "title"? }`；任务未完成返回 `409`，模板上传器为 `Noop` 返回 `400` |

> 任务视图里的 `output_path` 只对具备配置编辑权限（`ConfigEdit`）的账号返回，其他角色为 `null`。

### 全局配置

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/configuration` | 获取全局配置（响应带 `Cache-Control: no-store`，因为可能含账号凭据）|
| PUT | `/v1/configuration` | 更新全局配置 |

### 主播信息

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/streamer-info` | 获取主播信息（录制状态等）|
| GET | `/v1/streamer-info/files/{id}` | 获取主播的文件列表 |

### 上传模板管理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/upload/streamers` | 获取上传模板列表 |
| POST | `/v1/upload/streamers` | 添加上传模板 |
| GET | `/v1/upload/streamers/{id}` | 获取单个上传模板 |
| DELETE | `/v1/upload/streamers/{id}` | 删除上传模板 |

### 系统与工具

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/system-stats` | 控制台首页系统状态（CPU / 内存 / 录制目录磁盘 / 网速）。带 `?since=` 时只取增量 |
| GET | `/v1/tools` | FFmpeg 是否可用、版本与许可 |
| GET | `/v1/render-tools` | 渲染能力检查（FFmpeg / libass / 字体）|
| GET | `/v1/render-capabilities` | 同上，路径别名 |
| GET | `/v1/render-gpus` | 可用 GPU 与硬件编码器 |

### B站投稿账号

> 这一组管理的是**用于上传与投稿的 B站账号**（扫码 / Cookie 添加），不是 WebUI 登录账号。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/users` | 获取 B站账号列表 |
| POST | `/v1/users` | 添加 B站账号 |
| GET | `/v1/users/{id}` | 获取指定 B站账号信息 |
| DELETE | `/v1/users/{id}` | 删除 B站账号 |
| GET | `/v1/users/{id}/archives` | 获取指定 B站账号的稿件列表 |

### WebUI 登录用户与权限

> 这一组管理**登录 WebUI 后台的账号**（v1.2.8 起多用户 / 分级权限）。仅 `--auth` 开启时挂载，管理需要超管权限。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/web-users` | 获取 WebUI 用户列表 |
| POST | `/v1/web-users` | 添加 WebUI 用户 |
| GET | `/v1/web-users/roles` | 获取可分配的角色（`admin` / `operator` / `viewer`）|
| PUT | `/v1/web-users/{id}` | 修改用户（角色、禁用等）|
| DELETE | `/v1/web-users/{id}` | 删除用户 |
| POST | `/v1/web-users/{id}/logout-all` | 让该用户所有会话下线 |
| GET | `/v1/me` | 当前登录者身份与权限点（含 Fleet 能力标记，前端据此显隐菜单）|
| PUT | `/v1/me/password` | 修改自己的密码（会使其他会话失效）|

### 认证与会话

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/v1/users/login` | WebUI 用户登录 |
| POST | `/v1/users/register` | WebUI 用户注册（首个账号用户名默认预填 `biliup`，可改）|
| GET | `/v1/users/biliup` | 检查默认管理账号是否已存在 |
| POST | `/v1/logout` | 退出登录，销毁会话（v1.3.9 起不再接受 GET，返回 405）|

### B站扫码登录

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/get_qrcode` | 获取 B 站扫码登录二维码 |
| POST | `/v1/login_by_qrcode` | 二维码扫码登录 |

### 斗鱼 Cookie 校验与续期（v1.3.0 新增）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/v1/douyu/validate-cookie` | 校验提交的斗鱼 Cookie（不保存、不续期）|
| GET | `/v1/douyu/auth/status` | 查看续期状态、上次结果与下次时间 |
| POST | `/v1/douyu/auth/refresh` | 手动续期（需 `config.edit` 权限）|

### 视频与状态

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/videos` | 获取视频文件列表 |
| GET | `/v1/status` | 获取系统运行状态 |
| POST | `/v1/uploads` | 手动触发上传任务 |
| GET | `/v1/ws/logs` | WebSocket 实时日志推送 |

### B 站 API 代理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/bili/archive/pre` | B 站投稿预处理（代理）|

> 当前版本仅注册上面这一条 `/bili/*` 路由。早期文档中出现的 `/bili/space/myinfo`、`/bili/proxy` 在源码中并不存在，调用会返回 404。

### Fleet 主备接口

> Fleet 控制面（`/v1/fleet/*`）的路由只在 `biliup server --controller` 启动时挂载，普通服务端不注册。节点侧（`/v1/node/*`）只在被控制面托管的节点上存在，受节点凭据保护而非 WebUI 会话。

**控制面 `/v1/fleet/*`：**

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/v1/fleet/nodes` | 节点列表与状态 |
| DELETE | `/v1/fleet/nodes/{id}` | 移除（吊销）节点 |
| PUT | `/v1/fleet/nodes/{id}/labels` | 设置节点标签 |
| PUT | `/v1/fleet/nodes/{id}/trust-room-settings` | 一次性信任该节点上报的全部房间录制设置（旧成员升级后免去逐个房间审批）；需要 `streamer.hooks` 权限 |
| GET / PUT | `/v1/fleet/nodes/{id}/config` | 查看 / 下发节点配置覆写 |
| POST | `/v1/fleet/local-node` | 让控制面本机也作为录制节点 |
| GET / POST | `/v1/fleet/join-tokens` | 加入票据列表 / 新建票据（`bfleet` 开头）|
| DELETE | `/v1/fleet/join-tokens/{id}` | 删除票据 |
| GET / POST | `/v1/fleet/rooms` | 托管房间列表 / 新建 |
| PUT / DELETE | `/v1/fleet/rooms/{id}` | 更新 / 删除房间 |
| POST | `/v1/fleet/rooms/{id}/assign` | 手动指派房间到节点 |
| POST | `/v1/fleet/rooms/{id}/force` | 强制释放房间的节点占用 |
| POST | `/v1/fleet/rooms/{id}/pause` | 暂停 / 恢复房间调度 |
| POST | `/v1/fleet/sources/{source}/rooms/{id}/stop` | 停止「来源节点 + 本地房间行」上的房间（请求体带 `url`）；用于节点上尚未被控制面托管的房间，已托管的房间返回 `409` 并提示在房间行暂停 |
| GET / POST | `/v1/fleet/templates` | 房间模板列表 / 新建 |
| PUT / DELETE | `/v1/fleet/templates/{id}` | 更新 / 删除模板 |
| GET | `/v1/fleet/accounts` | 可下发的 B站账号列表 |
| GET / PUT | `/v1/fleet/configuration` | 集群全局配置读取 / 下发 |
| GET | `/v1/fleet/configuration/history` | 配置下发历史 |
| GET / DELETE | `/v1/fleet/alerts` | 告警列表 / 清空 |
| DELETE | `/v1/fleet/alerts/{id}` | 确认单条告警 |
| GET | `/v1/fleet/summary` | 控制台汇总 |
| GET / PUT / DELETE | `/v1/fleet/ha` | 主备配对状态 / 建立配对 / 解散 |
| GET | `/v1/fleet/ha/candidates` | 可配对候选 |
| POST | `/v1/fleet/ha/join` | 接受配对加入 |
| POST | `/v1/fleet/ha/role` | 切换主备角色 |
| POST | `/v1/fleet/ha/sessions/{key}/{action}` | 按会话手工仲裁（上传归属）|
| POST | `/v1/fleet/ha/handback/{kind}/{id}/{action}` | 接管后的回交动作 |

**节点侧 `/v1/node/*`：**

| 方法 | 路径 | 说明 |
|---|---|---|
| GET / PUT | `/v1/node/ha` | 查看 / 配置本机主备参数 |
| GET | `/v1/node/ha/candidates` | 本机可见的配对候选 |
| POST | `/v1/node/ha/join` | 从节点侧发起配对 |
| POST | `/v1/node/ha/role` | 本机角色切换 |
| POST | `/v1/node/ha/sessions/{key}/{action}` | 会话级手工动作 |
| DELETE | `/v1/node/revoked` | 确认被移除状态并清理 |
| POST | `/v1/node/revoked/resume` | 恢复被控制面暂停的受管主播 |
| GET | `/v1/node/pending` | 本机尚未被控制面托管的监控房间列表（等待上报设置 / 接管）|
| POST | `/v1/node/pending/{id}/stop` | 暂停本机未托管的监控房间（请求体带 `url`）；已被托管返回 `409` |

### 自动切片（实验）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/v1/auto-clip/test` | 测试 chat / 转写接口连通性 |
| GET | `/v1/auto-clip/status` | 启用状态与 key 来源（env / config） |
| GET | `/v1/auto-clip/jobs` | 各场次最近的自动切片任务 |
| GET / POST / DELETE | `/v1/sessions/{id}/auto-clip` | 任务状态与用量预估 / 预估后入队 / 取消 |
| GET | `/v1/sessions/{id}/suggestions` | 候选列表 |
| POST | `/v1/sessions/{id}/suggestions/{sid}/accept` | 接受候选（建切片草稿，不自动导出） |
| POST | `/v1/sessions/{id}/suggestions/{sid}/dismiss` | 丢弃候选 |

> 这组接口仍是实验性质，字段可能调整；功能与配置见[自动切片](/guide/advanced/auto-clip.html)。

### 静态资源

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/static/{path}` | WebUI 前端静态文件服务 |

## WebSocket 日志

`GET /v1/ws/logs` 建长连接后按频道推日志：

| 频道 | 说明 |
|---|---|
| `ds_update.log` | 直播检测 / 开播更新 |
| `download.log` | 下载 / 录制 |
| `upload.log` | 上传 / 后处理 |

::: tip `/v1/ws/logs` 的鉴权边界
该端点与普通 REST 路由一起受登录守卫保护：开启 `--auth` 后，未携带有效会话的连接会被拒绝；未开启 `--auth` 时则完全开放（服务端源码中有对应的行为测试）。

日志内容包含文件名、路径等敏感信息，公网暴露仍建议走反向代理并终结 TLS。
:::

```javascript
const ws = new WebSocket('ws://localhost:19159/v1/ws/logs');
ws.onmessage = (event) => console.log(event.data);
```

## 扫码登录

配合 `--auth` 用，三步：

1. `GET /v1/get_qrcode` 拿 `qrcode_key` 和二维码 `url`，生成二维码给 B 站 App 扫；
2. 扫完轮询 `POST /v1/login_by_qrcode`（带 `qrcode_key`）确认状态；
3. 成功后 biliup 存下这个 B 站账号，之后在「用户与认证」那组接口里管。

## 使用示例

几个能直接抄的调用：

### 拉主播列表

```bash
curl http://localhost:19159/v1/streamers
```

### 加主播（最小请求体）

```bash
curl -X POST http://localhost:19159/v1/streamers \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://live.bilibili.com/12345678",
    "remark": "某直播间"
  }'
```

### 暂停录制

```bash
curl -X PUT http://localhost:19159/v1/streamers/1/pause
```

### 删主播

```bash
curl -X DELETE http://localhost:19159/v1/streamers/1
```

### 手动上传

> `POST /v1/uploads` 只接受两个字段：`files`（工作目录内的媒体**文件名**列表）与 `template_id`（投稿模板 id）。请求体是严格模式（多余字段直接 400），不接受路径。

```bash
curl -X POST http://localhost:19159/v1/uploads \
  -H "Content-Type: application/json" \
  -d '{
    "files": ["video2026-10-19T20_00_00.flv"],
    "template_id": 1
  }'
```

> `template_id` 可通过 `GET /v1/upload/streamers` 获取；如果开启了 `--auth`，上述 `curl` 还需携带会话 Cookie（先 `POST /v1/users/login` 登录并保存 Cookie 后再请求）。返回 `{"task_id": ...}`，进度看 [上传队列](#上传队列与活动记录-v1-3-0-新增) 或 `/v1/activity-events`。

### 监听日志（Python）

```python
import websockets
import asyncio

async def listen_logs():
    async with websockets.connect("ws://localhost:19159/v1/ws/logs") as ws:
        async for message in ws:
            print(message)

asyncio.run(listen_logs())
```
