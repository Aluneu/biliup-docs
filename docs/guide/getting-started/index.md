---
title: 快速开始
description: biliup 快速上手：一条命令启动服务，通过 WebUI 添加直播间，自动录制并投稿到 B 站；附默认行为说明与进阶阅读入口。
---

<div class="qs-hero">

<h1>快速开始</h1>

<p class="qs-sub">biliup 是一套直播录制与自动投稿工具，基于 Rust 构建，提供 WebUI 管理界面。单机即可运行，也支持多机部署。</p>

<div class="qs-cmds">
<div class="qs-cmd">
<span class="qs-cmd-label">bash</span>
<code>npx @biliup/cli server --auth</code>
<button class="qs-copy" onclick="navigator.clipboard.writeText(this.parentElement.querySelector('code').textContent.trim());this.textContent='已复制';setTimeout(()=>this.textContent='复制',1500)">复制</button>
</div>
</div>

<p class="qs-hint">需要 Node.js 18+。该命令临时安装并启动服务，不写入系统配置；生产部署见左侧安装指南。</p>

</div>

## 默认行为

::: tip

- 新建直播间默认只录制、不投稿。绑定投稿模板后才会自动上传。
- 上传后是否删除本地录像，取决于「处理流程 → 上传后」中是否包含 <code>rm</code> 指令。
- 服务默认仅监听 <code>127.0.0.1:19159</code>。远程访问需执行 <code>biliup server --bind 0.0.0.0 --auth</code>（必须带 <code>--auth</code>）；公网部署还应配置反向代理、HTTPS 与备份。

:::

## 深入阅读

<div class="qs-links">

<div>
<b>安装部署</b>
<a href="/guide/getting-started/安装部署/windows.html">Windows</a>
<a href="/guide/getting-started/安装部署/mobile.html">Android / iOS</a>
<a href="/guide/getting-started/安装部署/Linux.html">Linux</a>
<a href="/guide/getting-started/安装部署/docker.html">Docker</a>
</div>

<div>
<b>核心配置</b>
<a href="/guide/workflow-demo/">完整工作流引导</a>
<a href="/guide/config/global-config.html">全局设置</a>
<a href="/guide/platforms/index.html">支持的平台</a>
<a href="/guide/reference/cli.html">命令行参考</a>
</div>

<div>
<b>运维与支持</b>
<a href="/guide/faq/faq.html">常见问题</a>
<a href="/guide/faq/security-ops.html">安全与运维</a>
<a href="/guide/getting-started/安装部署/production-base.html">生产部署基线</a>
<a href="/guide/faq/help.html">帮助与反馈</a>
</div>

</div>

<details class="qs-collapse">
<summary>使用声明</summary>
<ol>
<li><b>仅供个人学习与研究使用</b>，使用本工具所产生的一切后果由使用者自行承担；</li>
<li>严禁录制、上传任何侵犯他人版权或违反平台规定的内容；</li>
<li>本项目不保证稳定性，不提供任何形式的技术支持与担保；</li>
<li>请在使用前仔细阅读并遵守 B 站及相关平台的服务条款与当地法律法规；</li>
<li>仓库 <code>LICENSE</code> 为 MIT，但上游 README 的免责声明中另写有「禁止商业用途」，两者尚未澄清，商用前请以维护者官方说明为准。</li>
</ol>
</details>

<p class="qs-footnote">本文档对应 biliup <b>v1.5.1</b> · 桌面客户端在<a href="https://github.com/biliup/biliup-app-new">独立仓库</a>维护 · 以 <a href="https://github.com/biliup/biliup">主仓库</a>实际代码为准</p>
