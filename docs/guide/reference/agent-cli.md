---
description: v1.5.0 起面向 AI Agent 的 biliup CLI：统一 JSON 协议、安全门禁、多账号与上下文、全链路业务命令，以及 MCP / 插件 / 事件 / 工作流 / Skills。
---

# Agent CLI 与自动化

v1.5.0 起，biliup CLI 增加了面向 AI Agent 与自动化脚本的完整执行层：统一的结构化输出协议、两阶段写操作门禁、多账号与本地/远程上下文，以及覆盖搜索、投稿、录制、下载、社区互动和创作者数据分析的命令族。原有顶层命令保持兼容。

所有能力都内置于 `biliup` 二进制中，不依赖额外运行时。Agent 应通过运行时自描述发现命令与参数，而不是依赖固定清单。

---

## 自描述与诊断

```bash
biliup --help
biliup --json commands
biliup --json schema video upload
biliup --json doctor
biliup --json skill list
```

| 命令 | 作用 |
|------|------|
| `biliup --help` / `biliup <command> --help` | 查看完整命令树与参数 |
| `biliup --json commands` | 导出当前运行时命令树（含已启用插件扩展的命令） |
| `biliup --json schema <command>` | 输出参数类型、默认值、可选值、互斥关系、风险等级与输出 Schema |
| `biliup --json doctor` | 检查版本、FFmpeg / ffprobe、渲染字体、配置、登录态、SQLite、远端上下文、插件与磁盘空间 |
| `biliup --json skill list` / `skill show <name>` | 离线查看内置与插件附带的 Skills |

---

## 全局 Agent 参数

所有 Agent 全局参数只使用长选项，避免与子命令的短选项（`-u`、`-p`、`-q`、`-l`、`-c`）冲突。**必须放在子命令之前**：

```bash
biliup --json --read-only search video rust --page-size 5
```

| 参数 | 作用 |
|------|------|
| `--json` | 输出结构化 JSON 信封（成功 `data`，失败 `error`），自动脱敏敏感字段 |
| `--jsonl` | 以 JSON Lines 输出流式记录 |
| `--fields <a,b,c>` | 仅保留指定字段，降低上下文体积 |
| `--stdin-json` | 从标准输入读取 JSON 参数 |
| `--dry-run` | 预览写操作的影响范围，不执行副作用 |
| `--yes` | 确认高风险或写操作（须先向用户展示预览并取得同意） |
| `--no-interactive` | 禁止交互提示；缺少输入或确认时返回 `INTERACTION_REQUIRED` / `CONFIRMATION_REQUIRED` |
| `--read-only` | 阻断所有变更类命令（`READ_ONLY_MODE`） |
| `--quiet` | 抑制非必要的进度输出 |
| `--timeout <duration>` | 超时中止并返回可重试的 `TIMEOUT` |
| `--account <name>` | 选择命名账号（`<config_dir>/accounts/<name>.json`）；显式传入 `-u/--user-cookie` 时以 `-u` 为准 |
| `--context <name>` | 本次调用使用指定的本地或远端上下文 |

机器输出模式下，日志严格写入 `stderr`，`stdout` 保持纯净可解析；TTY 下的交互式二维码与密码提示会被拦截，避免污染输出。

---

## 退出码与错误码

| 退出码 | 含义 | 常见错误码 |
|--------|------|------------|
| `0` | 成功 | — |
| `1` | 内部错误 | `INTERNAL_ERROR`、`UPSTREAM_ERROR` |
| `2` | 参数缺失或非法 | `INVALID_ARGUMENT`、`MISSING_INPUT`、`INTERACTION_REQUIRED`、`UNSUPPORTED_PLATFORM` |
| `3` | 认证失败 | `AUTH_REQUIRED`、`AUTH_EXPIRED` |
| `4` | 权限或安全门禁拦截 | `PERMISSION_DENIED`、`READ_ONLY_MODE`、`CONFIRMATION_REQUIRED` |
| `5` | 资源不存在 | `NOT_FOUND` |
| `6` | 可重试的临时错误 | `RATE_LIMITED`、`NETWORK_ERROR`、`TIMEOUT` |
| `7` | 冲突或重复提交 | `CONFLICT`、`DUPLICATE_SUBMISSION` |

错误对象包含稳定的错误码、说明与可选的 `retryable` / `retry_after_ms`。`AUTH_EXPIRED` 可先执行 `biliup --json auth refresh`；`CONFIRMATION_REQUIRED` 应先查看 `--dry-run` 结果并取得用户确认，再带 `--yes` 重试；`DUPLICATE_SUBMISSION` 会返回已有 `bvid`，是否 `--force` 由用户决定。

---

## 安全边界

- **变更先预演**：写操作与高风险命令统一先执行 `--dry-run --json --no-interactive`，向用户展示目标与影响后再加 `--yes`。
- **只读模式**：`--read-only` 可硬性阻断所有远端与本机写操作，适用于浏览、检索与报表类会话。
- **敏感信息脱敏**：`--json` 输出与管理日志自动隐藏 `SESSDATA`、`bili_jct`、`DedeUserID`、`access_token`、`refresh_token`、`Authorization`、推流密钥及 URL 内联凭据；本地审计日志为 JSONL，权限 `0600`。
- **MCP 权限分级**：`biliup mcp serve` 默认不向写工具开放；未显式 `--allow-write` 时写工具要求 `"confirm": true` 的两阶段确认。

---

## 命令地图

| 领域 | 顶层命令 | 典型用法 |
|------|---------|---------|
| 账号与上下文 | `auth`、`context`、`login`、`renew` | `biliup --json auth status`、`biliup --json context list` |
| 发现与搜索 | `search`、`trending`、`user` | `biliup --json search video rust --page-size 5`、`biliup --json trending hot` |
| 视频与投稿 | `video`、`template`、`season`、`upload`、`append`、`edit`、`show`、`list` | `biliup --json video get BV1xx411x7xx`、`biliup --json video upload video.mp4 --dry-run` |
| 直播与录制 | `live`、`record`、`server`、`node` | `biliup --json live following --online`、`biliup --json record list` |
| 下载与媒体处理 | `download`、`dump-flv`、`media` | `biliup --json download <url> --list-formats`、`biliup --json media info <file>` |
| 社区与个人数据 | `history`、`watchlater`、`favorite`、`comment`、`danmaku`、`dynamic`、`message` | `biliup --json history all --days 7`、`biliup --json comment inbox --unanswered` |
| 创作者数据 | `analytics` | `biliup --json analytics overview --days 30` |
| 自动化与系统 | `agent`、`mcp`、`plugin`、`events`、`workflow`、`task`、`config`、`doctor`、`self`、`skill`、`commands`、`schema` | `biliup --json doctor`、`biliup --json task list` |

各领域的子命令、参数与示例以运行时 `biliup --json schema <command>` 为准；模块化 Skill（见[Skill 集成](/guide/skill/)）提供了按任务分流的使用约定。

---

## 账号与执行上下文

凭据解析优先级：显式非默认 `-u/--user-cookie` → `--account <name>` → `auth switch` 设置的默认账号 → 当前目录的 `cookies.json`。配置目录由 `BILIUP_CONFIG_DIR` 指定，否则使用系统用户配置目录下的 `biliup/`。

```bash
# 多账号：状态、登录、切换
biliup --json auth status
biliup auth login --name main
biliup auth switch main

# 本地 / 远程上下文
biliup --json context list
biliup context set prod --kind remote --server-url http://10.0.0.2:19159
biliup --context prod --json record list
```

`--context remote` 通过远端 `biliup server` 的 REST API 执行；`local` 直接访问本机 SQLite 与运行环境。切换上下文后，`record`、`task` 等命令会作用于对应实例。

---

## 典型流程

### 只读检索与摘要

```bash
biliup --json --read-only search video rust --page-size 5
biliup --json video text BV1xx411x7xx --timestamps
biliup --json video summary BV1xx411x7xx
```

### 投稿预演与提交

```bash
# 1. 预演：不产生上传或投稿副作用
biliup --json video upload video.mp4 --title "直播录像" --tid 171 --dry-run --no-interactive

# 2. 用户确认后提交
biliup --json video upload video.mp4 --title "直播录像" --tid 171 --yes
```

### 媒体下载与本地处理

```bash
# 列出可用格式后下载指定清晰度
biliup --json download "https://www.bilibili.com/video/BV1xx411x7xx" --list-formats
biliup --json download "https://www.bilibili.com/video/BV1xx411x7xx" --quality 1080p -o "./video/{title}"

# 仅字幕或音频，多 P 选集
biliup --json download "<url>" --subtitle-only --subtitle-lang zh-CN
biliup --json download "<url>" --audio-only
biliup --json download "<url>" --all-pages

# 本地媒体工具箱
biliup --json media info recording.flv
biliup --json media clip recording.flv --start 00:10:00 --end 00:12:30 -o clip.mp4
```

### 事件、工作流与 MCP

```bash
# 事件监听：JSONL 或 Webhook
biliup --json events list --limit 20
biliup events listen --once

# 工作流：先校验与预演
biliup --json workflow validate ops.yaml
biliup --json workflow run ops.yaml --dry-run

# 以 stdio 提供 MCP 服务，按领域与只读权限收窄
biliup mcp serve --read-only
biliup mcp serve --domains search,video,analytics
```

- **事件**：`events list` 查询事件总线，`events listen` 订阅直播、录制、下载、投稿等事件并推送至 Webhook（私有/回环地址默认被拦截）。
- **工作流**：YAML / TOML 多步骤编排，支持 `approval_required` 人工审批节点，暂停后由 `agent approvals` 队列处理。
- **插件**：`plugin list / search / info / install / upgrade / enable / disable / remove / doctor`，外部插件安装校验 SHA-256，并按授权的最小权限运行。
- **AI 数据层**：`agent profile`（账号人设）、`agent kb`（本地知识库）与 `agent context-pack`（结构化上下文包）。

---

## 延伸阅读

- [CLI 命令行参考](/guide/reference/cli.html) —— 传统顶层命令与服务参数
- [Skill 集成](/guide/skill/) —— 8 个内置模块化 Skills、安装方式与使用约定
- [REST API](/guide/reference/rest-api.html) —— WebUI 与远端服务接口
- [SKILL.md 源码](https://github.com/biliup/biliup/blob/master/SKILL.md)
