---
description: biliup 的 Agent 集成：根 SKILL.md、8 个模块化 Skills、统一 JSON 协议、MCP Server、插件与自动化工作流。
---

# Skill 集成（AI Agent 扩展）

v1.5.0 起，biliup 将面向 AI Agent 的能力直接内置到 CLI 中：统一的 `--json` 协议与安全门禁、原生 MCP Server、插件/事件/工作流系统，以及一份根 Skill 索引（`SKILL.md`）和 8 个按领域拆分的模块化 Skills。Agent（如 Codex、Claude Code、Cursor）可以按需加载对应 Skill，直接调用 biliup 完成检索、投稿、录制管理、下载与数据分析。

---

## 快速开始

在支持 Skill 的 AI Agent 环境中运行：

```bash
npx skills add biliup/biliup
```

安装后，Agent 会先读取根 `SKILL.md` 的安装说明与分流表，再按任务加载 `skills/biliup-*/SKILL.md` 中的领域 Skill。

也可以先用 CLI 查看内置内容：

```bash
biliup --json skill list
biliup --json skill show biliup-search
biliup --json skill install --all --agent claude --dry-run
```

> Skill 只负责约定与路由，实际命令由本机的 `biliup` CLI 执行，请先按下文「安装 biliup CLI」完成安装。

---

## 内置 Skills

| Skill | 适用场景 | 主要命令 |
|-------|---------|---------|
| `biliup-auth` | 登录、多账号切换、刷新凭证、本地/远程上下文 | `auth`、`context`、`login`、`renew` |
| `biliup-search` | 搜索视频/UP主/直播、热搜、排行榜、每周必看、社交关系 | `search`、`trending`、`user` |
| `biliup-video` | 视频详情、字幕与文稿、章节与 AI 总结、投稿、草稿、模板、合集 | `video`、`template`、`season`、`upload`、`append`、`edit`、`show`、`list` |
| `biliup-live-record` | 直播间状态、关注开播列表、本人开播管理、录制任务增删改启停、历史场次 | `live`、`record`、`server`、`node` |
| `biliup-download-media` | 12 平台视频/音频/字幕/封面下载、FLV 元数据、本地媒体处理与转写 | `download`、`dump-flv`、`media` |
| `biliup-community` | 观看历史、稍后再看、收藏夹、评论与回复草稿、弹幕导出、动态与私信 | `history`、`watchlater`、`favorite`、`comment`、`danmaku`、`dynamic`、`message` |
| `biliup-analytics` | 创作者数据概览、单稿分析、多稿对比、快照趋势、周报/月报导出 | `analytics` |
| `biliup-automation` | MCP Server、插件管理、事件监听、工作流编排、审批队列、任务与配置管理 | `mcp`、`plugin`、`events`、`workflow`、`agent`、`task`、`config`、`doctor`、`self`、`skill` |

---

## 核心约定

### 机器可读输出与安全门禁

```bash
biliup --json --read-only search video rust --page-size 5
biliup --json video upload video.mp4 --title "直播录像" --tid 171 --dry-run --no-interactive
```

- 全局参数放在子命令之前；`--json` / `--jsonl` 输出结构化结果，日志写入 `stderr`
- 写操作先用 `--dry-run --json --no-interactive` 预演，用户确认后再加 `--yes`
- `--read-only` 阻断全部变更操作；`--account` / `--context` 选择账号与执行上下文
- 输出自动脱敏 Cookie、Token 与推流密钥

完整参数、退出码与命令地图见 [Agent CLI 与自动化](/guide/reference/agent-cli.html)。

### MCP Server

```bash
biliup mcp serve --read-only
biliup mcp serve --domains search,video,analytics
```

以 stdio 提供 JSON-RPC 2.0 MCP 服务。未加 `--allow-write` 时写工具需要 `"confirm": true` 的两阶段确认。

### 常用示例

```bash
# 检索与视频理解
biliup --json search video rust --order plays --page-size 10
biliup --json video get BV1xx411x7xx
biliup --json video summary BV1xx411x7xx

# 投稿预演
biliup --json video precheck --config upload.toml
biliup --json video upload video.mp4 --template "录播模板" --dry-run --no-interactive

# 管理录制任务（本地或远端上下文）
biliup --json record list
biliup --context prod --json record list

# 下载与转写
biliup --json download "<url>" --list-formats
biliup --json media transcribe recording.flv -o recording.srt

# 创作者数据
biliup --json analytics overview --days 30
biliup --json analytics snapshot save
```

---

## 安装 biliup CLI

Skill 依赖本机的 `biliup` CLI：

| 环境 | 安装方式 |
|------|---------|
| 通用（推荐） | `npx @biliup/cli` 直接运行，或 `npm i -g @biliup/cli` 全局安装（需 Node.js 18+，装的是预编译二进制） |
| Windows | `npm i -g @biliup/cli`，或下载 [Releases](https://github.com/biliup/biliup/releases/latest) 预编译二进制解压即用 |
| Docker | 使用镜像 `ghcr.io/biliup/caution:latest` |
| uv / pip | `uv tool install biliup`。PyPI 只发源码包，本机需有 **Rust 工具链**现场编译 |

安装后验证：

```bash
biliup --version
biliup --json commands
```

---

## 注意事项

- Skill 本身不存储 B 站账号信息；登录状态保存在 `cookies.json` 或配置目录下的多账号文件中
- 上传前请确保已通过 `biliup auth login`、`biliup login` 或 WebUI 完成登录
- 使用 `biliup server --auth` 启动服务会开启登录认证，首次访问 WebUI 需注册管理员账号；不要将未认证的服务暴露到非回环地址
- 不要在对话、日志或脚本中回显原始 Cookie、Token 与投稿凭据
- 传统 CLI 参数见 [命令行参考](/guide/reference/cli.html)

---

## 相关链接

- [SKILL.md 源码](https://github.com/biliup/biliup/blob/master/SKILL.md)
- [模块化 Skills 目录](https://github.com/biliup/biliup/tree/master/skills)
- [biliup Releases](https://github.com/biliup/biliup/releases/latest)
- [技能市场（Skills Marketplace）](https://github.com/features/skills)
