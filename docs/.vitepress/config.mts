import mdItCustomAttrs from "markdown-it-custom-attrs";
import { defineConfig, type HeadConfig } from "vitepress";
import { set_sidebar } from "../guide/set_sidebar.mts";
import { SITE_NAME, lastModified, structuredData, urlFromRelativePath } from "./seo.mts";

const jsonLd = (data: Record<string, unknown>): HeadConfig => [
  "script",
  { type: "application/ld+json" },
  JSON.stringify(data).replace(/</g, "\\u003c"),
];

export default defineConfig({
  base: "/",
  title: "biliup",
  titleTemplate: ":title · biliup 文档",
  lang: "zh-CN",
  // appearance 默认跟随系统
  // appearance 默认跟随系统，用户可手动切换
  description: "高性能直播录制与视频投稿工具 - CLI + WebUI 交互",
  sitemap: {
    hostname: "https://doc.biliup.rs",
    transformItems(items) {
      return items.map((item) => {
        const pathname = decodeURIComponent(new URL(item.url, "https://doc.biliup.rs").pathname);
        const rel =
          pathname === "/"
            ? "index.md"
            : pathname.endsWith("/")
              ? `${pathname.slice(1)}index.md`
              : pathname.slice(1).replace(/\.html$/, ".md");
        const lastmod = lastModified(rel);
        return lastmod ? { ...item, lastmod } : item;
      });
    },
  },
  head: [
    ["meta", { name: "author", content: "biliup" }],
    ["meta", { name: "keywords", content: "biliup,直播录制,B站投稿,录播,上传,自动投稿,直播录制工具" }],
    ["meta", { name: "theme-color", content: "#1890ff" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "biliup 文档" }],
    ["meta", { property: "og:locale", content: "zh_CN" }],
    ["meta", { property: "og:image", content: "https://doc.biliup.rs/og.png" }],
    ["meta", { property: "og:image:type", content: "image/png" }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    ["meta", { property: "og:image:alt", content: "biliup 文档 — 高性能直播录制与视频投稿工具" }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: "https://doc.biliup.rs/og.png" }],
    ["meta", { name: "twitter:image:alt", content: "biliup 文档 — 高性能直播录制与视频投稿工具" }],
    ["link", { rel: "icon", href: "/favicon.ico" }],
    ["link", { rel: "apple-touch-icon", href: "/icon.png" }],
  ],
  transformHead({ pageData }) {
    if (pageData.isNotFound) {
      return [["meta", { name: "robots", content: "noindex" }]];
    }
    const relativePath = pageData.relativePath;
    const url = urlFromRelativePath(relativePath);
    const desc = pageData.frontmatter.description || pageData.description;
    const rawTitle = pageData.title && pageData.title !== "biliup" ? pageData.title : "";
    const pageTitle = rawTitle ? `${rawTitle} · ${SITE_NAME}` : SITE_NAME;
    // 首页 frontmatter 已设置 titleTemplate: false，og:title 不再追加站点后缀
    const ogTitle = relativePath === "index.md" ? rawTitle || SITE_NAME : pageTitle;
    const tags: HeadConfig[] = [
      ["link", { rel: "canonical", href: url }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { property: "og:title", content: ogTitle }],
      ["meta", { name: "twitter:title", content: ogTitle }],
    ];
    if (desc) {
      tags.push(["meta", { property: "og:description", content: desc }]);
      tags.push(["meta", { name: "twitter:description", content: desc }]);
    }
    for (const data of structuredData({ relativePath, title: rawTitle, description: desc })) {
      tags.push(jsonLd(data));
    }
    return tags;
  },
  markdown: {
    mermaid: true,
    // Caddyfile 不在 shiki 预置语言内，映射到 nginx 以获得可用的指令高亮
    languageAlias: { caddyfile: "nginx" },
    config: (md) => md.use(mdItCustomAttrs, "image", { "data-fancybox": "gallery" }),
  },
  lastUpdated: false,
  themeConfig: {
    logo: undefined as string | undefined,
    search: { provider: "local" },
    outline: { level: [2, 4], label: '当前页大纲' },
    editLink: {
      pattern: 'https://github.com/Aluneu/biliup-docs/edit/main/docs/:path',
      text: '编辑此页'
    },
    socialLinks: [{ icon: "github", link: "https://github.com/biliup/biliup" }],
    footer: {
      message: "基于 Rust + Python + Next.js 构建",
      copyright: "Copyright © biliup"
    },
    nav: [
      { text: "入门", link: "/guide/getting-started/", activeMatch: "/guide/getting-started/" },
      { text: "平台支持", link: "/guide/platforms/", activeMatch: "/guide/platforms/" },
      { text: "配置", link: "/guide/config/global-config", activeMatch: "/guide/config/" },
      { text: "进阶", link: "/guide/advanced/fleet", activeMatch: "/guide/advanced/" },
      { text: "WebUI", link: "/guide/webui/usage", activeMatch: "/guide/webui/" },
      { text: "参考手册", link: "/guide/reference/cli", activeMatch: "/guide/reference/" },
      { text: "教程", link: "/guide/tutorials/recording-and-masking", activeMatch: "/guide/tutorials/" },
      { text: "🍵 赞助", link: "/sponsor/index" },
    ],
    sidebar: {
      "/guide/getting-started/": set_sidebar('/guide/getting-started', false, false),
      "/guide/platforms/": set_sidebar('/guide/platforms', false, false),
      "/guide/config/": set_sidebar('/guide/config', false, false),
      "/guide/advanced/": set_sidebar('/guide/advanced', false, false),
      "/guide/faq/": set_sidebar('/guide/faq', false, false),
      "/guide/reference/": set_sidebar('/guide/reference', false, false),
      "/guide/docs/": set_sidebar('/guide/docs', false, false),
      "/guide/webui/": set_sidebar('/guide/webui', false, false),
      "/guide/changelog/": set_sidebar('/guide/changelog', false, false),
      "/guide/skill/": set_sidebar('/guide/skill', false, false),
      "/guide/workflow-demo/": set_sidebar('/guide/workflow-demo', false, false),
      "/guide/tutorials/": set_sidebar('/guide/tutorials', false, false),
      "/guide/开发指南/": set_sidebar('/guide/开发指南', false, false),
      "/guide/all-docs/": set_sidebar('/guide/all-docs', false, false),
    }
  },
  vite: { plugins: [] }
});
