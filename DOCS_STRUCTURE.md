# biliup 文档站结构说明（维护指南）

> 写给要给文档站加页面、改侧边栏的维护者。站点本身以 biliup 源码与 VitePress 配置为准，本文只讲本仓库的约定。

## 技术栈与目录

- 框架：[VitePress](https://vitepress.dev/)，源码根目录 `docs/`
- 站点配置：`docs/.vitepress/config.mts`
- 主题与样式：`docs/.vitepress/theme/`（`custom.css` 是自定义样式唯一入口）
- 侧边栏生成：`docs/guide/set_sidebar.mts` + `docs/guide/mapping.json`
- 构建：`npm run docs:build`；本地预览：`npm run docs:dev`
- 部署：推送到 `main` 分支后由 GitHub Actions 自动构建发布

> `dist/` 是构建产物，已被 gitignore，无需提交。

## 侧边栏是自动生成的

侧边栏不是手写，由 `set_sidebar.mts` 扫描 `docs/guide/` 目录树生成：

- 每个 `.md` 在侧边栏的**显示名**取自 `mapping.json` 的键 `"文件名.md"`。
- 缺条目时回退显示成文件名本身（带 `.md`）——这是“侧边栏怪名”的常见原因。
- 目录层级 = 侧边栏分组层级；分组与条目顺序由 `mapping.json` 的键顺序决定。

### 新增一个页面

1. 在 `docs/guide/` 下合适子目录新建 `xxx.md`。
2. 在 `mapping.json` 追加一条 `"xxx.md": "显示名"`（键的先后位置会影响它在侧边栏里的排序）。
3. 跑 `npm run docs:build`，确认侧边栏显示的是“显示名”而不是“xxx.md”。

## 内部链接写法

VitePress 线上 URL 镜像源码目录结构，写内部链接时：

- 用 `.html` 后缀（不是 `.md`）。
- 相对路径的 `../` 层数要数对，错一级就 404。

> 构建已开启死链检查，**文件**写错会在 `docs:build` 阶段直接报错，不用手动扫。

### `#锚点` 要单独校验

构建时的死链检查**不校验锚点**：`xxx.html#不存在的锚点` 不会报错，但点击后只会停在目标页顶部，静默失效。

锚点由标题自动生成，规则和直觉不完全一致（详见下方脚本），所以加了一条独立校验：

```bash
npm run docs:check-anchors
```

**新增或修改带 `#` 的站内链接后跑一次**。有失效锚点会列出具体位置并以非 0 退出，可直接用于 CI 或提交前检查。

构建产物还有一层巡检（扫真正生成的 HTML，能抓到 frontmatter / 组件里的绝对链接）：

```bash
npm run docs:build && npm run docs:check-links
```

CI（`.github/workflows/deploy.yml`）在构建后跑这条，死链或坏锚点会直接让部署失败。

锚点的生成规则（`@mdit-vue/plugin-headers` 的 slugify）：

- 空格与标点**一律替换成 `-`**（不是删掉），中英文标点都算，多个连续 `-` 会合并。
- 结论：`## 方法一：使用 npm 安装（推荐）` 生成的是 `#方法一-使用-npm-安装-推荐`。
- 破折号这类字符**不在替换名单里**，会原样保留进锚点（例如 `## server — 启动` 会得到 `#server-—-启动`），所以标题里尽量用普通 `-` 而不是 `—`。
- 不想被自动规则影响时，可以用 `## 标题 {#自定义id}` 显式指定。

> `check_anchors.mjs` 复现了上述规则，扫描 `docs/` 下所有 `.md` 的站内链接，逐个比对目标页的真实锚点。

## 样式

- 自定义样式唯一入口：`docs/.vitepress/theme/custom.css`。
- 配色走 VitePress 设计变量（`--vp-c-*`），明暗主题自动适配，不要硬编码颜色。
- 首页是唯一用自定义 HTML + CSS 装饰的页面，改样式请复用 `custom.css` 已有的类，不要新造。
- 404 页在 `docs/.vitepress/theme/NotFound.vue`，由 `theme/Layout.vue` 通过 `#not-found` 插槽注入；改文案只动这个组件。

## 站点配置与资源

- `docs/.vitepress/config.mts` 里已经配好：`sitemap`（`https://doc.biliup.rs`）、`transformHead`（canonical / og:url / og:title / og:description）、`titleTemplate`。
- `docs/public/robots.txt` 指向 sitemap，别删。
- 图片进仓库前压一下：导航 logo `icon.png` 只需 96px（显示 24px），`favicon.ico` 用 32px PNG-in-ICO，别把 1MB 级的 PNG 塞进 `logo.svg`。
- 页面标题就是侧边栏与搜索结果的标题；`description` frontmatter 会被 SEO 与 og 复用，新页面请补一行。

## 改文档的标准流程

- [ ] 在 `docs/guide/` 对应子目录新建 / 编辑 `.md`
- [ ] 新页面：在 `mapping.json` 加 `"文件名.md": "显示名"`
- [ ] 新页面：补 `description` frontmatter（会被 og:description / twitter:description 复用；改到老页面时顺手补上）
- [ ] 内部链接用 `.html` 后缀、数清 `../`
- [ ] 带 `#锚点` 的链接：跑 `npm run docs:check-anchors` 确认 0 问题
- [ ] 跑 `npm run docs:check-meta`（文件级死链、mapping 覆盖、description 覆盖率，不需要构建）
- [ ] `npm run docs:build` 通过（0 错误、无死链）
- [ ] 推 `main` 触发自动部署
