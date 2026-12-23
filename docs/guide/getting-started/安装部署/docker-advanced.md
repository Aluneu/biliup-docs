---
description: Docker 进阶部署基线：Compose、反向代理、健康检查、资源限制、环境变量、备份与升级，含安全清理注意事项。
---

# Docker 进阶部署指南

本文档面向需要在生产环境部署 biliup 的用户，覆盖 `docker-compose` 完整配置、数据持久化、反向代理、HTTPS 等进阶场景。

---

## 基础回顾

如果你还未完成基础部署，请先查看[Docker 安装指引](/guide/getting-started/安装部署/docker.html)。

最简启动命令：

```bash
docker run -d \
  --name biliup \
  -p 127.0.0.1:19159:19159 \
  -v $(pwd)/data:/opt \
  ghcr.io/biliup/caution:latest \
  server --bind 0.0.0.0 --auth
```

> 容器内**必须**加 `--bind 0.0.0.0`，否则只监听容器回环，端口映射转发不进去。

---

## docker-compose 完整配置

使用 `docker-compose.yml` 管理容器是推荐方式，便于维护、升级和备份。

### 最小可用配置

```yaml
# docker-compose.yml
services:
  biliup:
    image: ghcr.io/biliup/caution:latest
    container_name: biliup
    restart: unless-stopped
    ports:
      - "19159:19159"
    volumes:
      - ./data:/opt
    command: >
      server
      --bind 0.0.0.0
      --auth
      --port 19159
```

启动：`docker compose up -d`

### 生产环境推荐配置

```yaml
# docker-compose.yml
services:
  biliup:
    image: ghcr.io/biliup/caution:latest
    container_name: biliup
    restart: unless-stopped
    # 资源限制（防止 OOM）
    deploy:
      resources:
        limits:
          memory: 2G
        reservations:
          memory: 512M
    ports:
      - "127.0.0.1:19159:19159"  # 仅绑定本地，由反向代理转发
    volumes:
      # 数据持久化（数据库、配置、录制文件）
      - ./data:/opt
      # 如需自定义 WebUI，挂载自定义前端目录
      # - ./custom-ui:/opt/custom-ui
    environment:
      # 时区设置（录制文件名时间戳用）
      - TZ=Asia/Shanghai
    command: >
      server
      --bind 0.0.0.0
      --auth
      --port 19159
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - biliup-net

  # 可选：Nginx 反向代理（见下方反向代理章节）
  # nginx:
  #   image: nginx:alpine
  #   ...

networks:
  biliup-net:
    driver: bridge
```

---

## 数据持久化详解

### 目录结构

`./data` 目录挂载到容器内的 `/opt`，包含：

```
data/
├── data/data.sqlite3     # WebUI 配置数据库（账号、模板、主播配置）
├── data/<mid>.json       # 扫码添加的 B站账号凭据
├── data/fleet.sqlite3    # Fleet 主备数据库（启用控制面时）
├── ds_update.log         # 运行日志
├── cookies.json          # 命令行 biliup login 的默认凭据文件
└── <录像文件>             # 录像直接写在容器工作目录 /opt
```

### 重要提醒

> ⚠️ **必须挂载 `/opt` 卷**，否则容器重启后所有配置（账号登录状态、主播列表、投稿模板）会全部丢失。

### 自定义录制文件存放路径

录像默认就写在容器的工作目录 `/opt` 下，与数据库同卷。想换到更大的磁盘，把 `/opt` 挂到目标路径即可：

```yaml
volumes:
  - /mnt/large-disk/biliup-data:/opt
```

> 没有「在空间配置里改录制路径」这个设置项；录像位置由进程工作目录决定。

---

## 环境变量参考

| 环境变量 | 说明 | 默认值 |
|---|---|---|
| `TZ` | 时区（影响日志与文件名时间戳） | `Asia/Shanghai`（镜像内置） |
| `RUST_LOG` | 日志过滤（等价于 `--rust-log` / `loggers_level`） | `tower_http=debug,info` |
| `BILIUP_JOIN_TICKET` | 节点加入控制面时使用的票据 | - |
| `BILIUP_AUTO_CLIP_API_KEY` | 自动剪辑调用模型接口的密钥 | - |
| `BILIUP_SETUP_TOKEN` | 首次注册（非环回 / 反代 / Docker 访问）必须提供的一次性安装令牌；不设则启动时随机生成并打印在日志里（v1.3.9 起） | - |

::: warning
端口用命令行 `--port` 设置，配置在 WebUI「空间配置」里改；服务端**不存在** `BILIUP_PORT` / `BILIUP_CONFIG` 这类环境变量。官方 `docker-compose.yml` 里的 `BILIUP_BIND` / `BILIUP_PORT` 只是 Compose 的插值变量（决定宿主机映射地址与端口，默认 `127.0.0.1:19159`），不会传进容器内的 biliup 进程。
:::

> 💡 认证通过 `--auth` 参数开启，首次访问 WebUI 时自行设置管理员用户名（默认预填 `biliup`，可改）与密码。通过 Docker 端口映射或反向代理首次访问时，注册页还会要求填写 **Setup Token**（`docker logs <容器名> 2>&1 | grep "Setup Token"` 可查到；或用 `BILIUP_SETUP_TOKEN` 预设），纯本机环回访问才免填。详见 [REST API · 认证说明](/guide/reference/rest-api.html#认证说明)。

---

## 硬件编码（Intel QSV / VAAPI、NVIDIA）

镜像里已经装好 FFmpeg，**在 x86_64 上还内置了 Intel 的 iHD 驱动**（`intel-media-va-driver-non-free`，v1.3.5 起补齐运行依赖）和 `intel-gpu-tools`（GPU 监控 / `intel_gpu_top` 用）。但驱动装好不等于能用——设备节点还得映射进容器：

```yaml
services:
  biliup:
    # …
    devices:
      - /dev/dri:/dev/dri
    group_add:
      - "44"   # 宿主机 /dev/dri/renderD128 的组 ID，用 ls -l 确认
```

NVIDIA 显卡需要宿主机装好驱动与 `nvidia-container-toolkit`，再给容器加 `runtime: nvidia`（或 `deploy.resources.reservations.devices`）。镜像本身不带 CUDA，只提供 FFmpeg 的 `h264_nvenc` 等编码器。

进容器自查可用编码器：

```bash
docker exec -it <容器名> ffmpeg -hide_banner -encoders | grep -E 'h264_(qsv|vaapi|nvenc)|hevc_(qsv|vaapi|nvenc)'
```

确认无误后，WebUI「压制与导出」页的 **GPU 监控卡**（对应 `GET /v1/render-gpus`）应该能看到对应设备；看不到通常是设备没映射或权限组不对。

> ⚠️ AMD / Intel 之外的老显卡、以及在 ARM 镜像上，硬件编码不一定可用，会自动回退到 CPU（`libx264` / `libx265`），只是慢一些。

---

## 反向代理 + HTTPS

生产环境建议通过反向代理（Nginx / Caddy）访问 WebUI，而非直接暴露端口。

### Nginx 配置示例

```nginx
# /etc/nginx/sites-available/biliup
server {
    listen 80;
    server_name biliup.yourdomain.com;

    # 先配置 HTTP 以便 Certbot 验证，之后再开启 HTTPS
    location / {
        proxy_pass http://127.0.0.1:19159;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket 支持（日志查看器需要）
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### 开启 HTTPS（Certbot）

```bash
# 安装 certbot
sudo apt install certbot python3-certbot-nginx

# 自动配置 HTTPS
sudo certbot --nginx -d biliup.yourdomain.com

# 设置自动续期
sudo systemctl enable certbot.timer
```

### Caddy 配置示例（推荐，自动 HTTPS）

```caddyfile
# Caddyfile
biliup.yourdomain.com {
    reverse_proxy 127.0.0.1:19159
}
```

Caddy 会自动申请和续期 Let's Encrypt 证书，无需额外配置。

---

## 安全加固

### 1. 开启登录认证并设置密码

`docker-compose.yml` 的 `command` 中已包含 `--auth` 参数（见上方基础配置）。`--auth` 仅控制是否开启登录认证，不接收密码；服务启动后**首次访问 WebUI 时自行设置管理员用户名（默认预填 `biliup`，可以改，创建后不能改名）与密码**。

> 🔐 经 Docker 端口映射或反向代理首次访问不属于本机环回，注册页会要求填写**一次性安装令牌（Setup Token）**：用 `docker logs <容器名> 2>&1 | grep "Setup Token"` 从启动日志取出，或启动时用 `BILIUP_SETUP_TOKEN` 自定义（v1.3.9 起）。注册成功后令牌立即作废。

> ⚠️ WebUI 管理员账号与用于投稿的 B站账号（扫码 / Cookie 添加）是两套不同身份，请勿混淆。

> 🔐 反向代理终结 HTTPS 时，建议启动参数加上 `--secure-session-cookie`，让会话 Cookie 带 `Secure`；**纯 HTTP 远程访问不要加**，否则浏览器会丢掉登录态。

可用以下命令生成高强度密码备用：

```bash
openssl rand -base64 16
```

注册完成后，之后每次访问 WebUI 都需先登录。

### 2. 不要将端口直接暴露到公网

在 `docker-compose.yml` 中将端口绑定改为 `127.0.0.1:19159:19159`，仅允许本地访问，再通过反向代理转发。

### 3. 定期备份数据

```bash
# 备份脚本示例（可加入 crontab）
#!/bin/bash
BACKUP_DIR=/opt/backups/biliup
mkdir -p $BACKUP_DIR
# 备份数据库、配置与 Cookie（不含录制文件本身，录制文件通常很大，请按需单独归档）
tar -czf $BACKUP_DIR/biliup-data-$(date +%Y%m%d).tar.gz /opt/data /opt/cookies
# 仅清理过期的「备份压缩包」，不影响任何录制文件
find $BACKUP_DIR -name "biliup-data-*.tar.gz" -mtime +7 -delete
```

### 4. 限制容器资源

见上方「生产环境推荐配置」中的 `deploy.resources` 配置，防止录制任务占用过多资源影响宿主机。

---

## 升级 biliup 容器

### 方法一：使用 docker-compose（推荐）

```bash
# 拉取最新镜像
docker compose pull

# 重新创建容器（配置和数据卷不变）
docker compose up -d --force-recreate
```

### 方法二：手动操作

```bash
# 拉取最新镜像
docker pull ghcr.io/biliup/caution:latest

# 停止并删除旧容器（数据卷不受影响）
docker stop biliup
docker rm biliup

# 使用相同参数重新创建容器
docker run -d \
  --name biliup \
  -p 19159:19159 \
  -v $(pwd)/data:/opt \
  ghcr.io/biliup/caution:latest \
  server --bind 0.0.0.0 --auth --port 19159
```

> ⚠️ 升级前建议备份 `./data` 目录，尤其是跨大版本升级时（如 0.4.x → 1.x）。

---

## 常见问题

### Docker 容器数据丢失

确认 `docker-compose.yml` 中已正确配置 `volumes` 挂载。检查：

```bash
# 查看容器挂载情况
docker inspect biliup | grep -A 10 "Mounts"
```

### 录制文件占用过多磁盘空间

biliup 不会自动清理已上传的视频文件。

::: danger
**请勿使用按文件年龄批量删除的脚本。** 例如下面的命令只会按修改时间删除目录内所有超过 7 天的 `.flv`，**完全不检查该文件是否已经上传 / 投稿完成**，可能导致尚未上传的录像被误删：

```bash
# ❌ 危险：会删除所有超过 7 天的 FLV，包括尚未上传的录像
find /path/to/recordings -name "*.flv" -mtime +7 -delete
```
:::

推荐做法：

1. 优先在「空间配置 → 全局设置」中，对**已确认上传完成**的主播配置安全的保留 / 删除策略（如保留 N 份或仅删除已投稿文件）。
2. 若必须脚本清理，请基于 biliup 的任务 / 上传状态生成「待清理清单」，并先 **dry-run** 人工确认，再执行删除；删除前务必已完成一次有效备份。

```bash
# ✅ 安全示例：仅列出 7 天前的 FLV，先人工核对，绝不自动 -delete
find /path/to/recordings -name "*.flv" -mtime +7 -print
```

### 端口冲突

如果 `19159` 端口已被占用，修改 `docker-compose.yml` 中的端口映射：

```yaml
ports:
  - "19160:19159"  # 宿主机 19160 → 容器 19159
```

同时记得在 `--port` 参数中保持一致（容器内部端口），或只改宿主机映射端口。

### 宿主机时区不正确导致文件名时间异常

在 `docker-compose.yml` 中添加时区环境变量：

```yaml
environment:
  - TZ=Asia/Shanghai
```

---

## 下一步

- 了解[WebUI 完整使用指南](/guide/webui/usage.html)
- 了解[全局配置参数](/guide/config/global-config.html)
- 遇到问题时查看[常见问题 Q&A](/guide/faq/faq.html)
