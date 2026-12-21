import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const SITE_URL = "https://doc.biliup.rs";
export const SITE_NAME = "biliup 文档";
export const SITE_REPO = "https://github.com/biliup/biliup";

const DOCS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT_DIR = path.resolve(DOCS_DIR, "..");

const lastmodCache = new Map<string, string | undefined>();

/**
 * 页面最后修改时间：优先取 git 提交时间（CI 中 fetch-depth: 0 可用），
 * 无 git 仓库时回退到文件 mtime。结果按相对路径缓存，构建期只算一次。
 */
export function lastModified(relPath: string): string | undefined {
  if (lastmodCache.has(relPath)) return lastmodCache.get(relPath);
  const abs = path.join(DOCS_DIR, relPath);
  let value: string | undefined;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", abs], {
      cwd: ROOT_DIR,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) value = out;
  } catch {
    // 无 git 或命令不可用，走 mtime 回退
  }
  if (!value) {
    try {
      value = fs.statSync(abs).mtime.toISOString();
    } catch {
      // 文件不存在时不输出 lastmod
    }
  }
  lastmodCache.set(relPath, value);
  return value;
}

/** 与 transformHead 中的 canonical 规则保持一致 */
export function urlFromRelativePath(relativePath: string): string {
  const rel = relativePath.replace(/index\.md$/, "").replace(/\.md$/, ".html");
  const encoded = rel.split("/").map(encodeURIComponent).join("/");
  return `${SITE_URL}/${encoded}`;
}

type SeoPage = {
  relativePath: string;
  title?: string;
  description?: string;
};

const org = () => ({
  "@type": "Organization",
  name: "biliup",
  url: SITE_REPO,
});

const website = () => ({
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "zh-CN",
});

/** 为每个页面生成 JSON-LD（首页：WebSite + SoftwareApplication；文档页：TechArticle/WebPage + BreadcrumbList） */
export function structuredData(page: SeoPage): Record<string, unknown>[] {
  const { relativePath } = page;
  const description = page.description || "";
  const url = urlFromRelativePath(relativePath);

  if (relativePath === "index.md") {
    return [
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            ...website(),
            description,
            publisher: org(),
          },
          {
            "@type": "SoftwareApplication",
            "@id": `${SITE_URL}/#software`,
            name: "biliup",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Windows, macOS, Linux, Android, Docker",
            description,
            url: `${SITE_URL}/`,
            downloadUrl: `${SITE_REPO}/releases`,
            softwareVersion: "1.5.1",
            isAccessibleForFree: true,
            sameAs: [SITE_REPO],
            publisher: org(),
          },
        ],
      },
    ];
  }

  const title = page.title || SITE_NAME;
  const isArticle = relativePath.startsWith("guide/");
  const node: Record<string, unknown> = isArticle
    ? {
        "@type": "TechArticle",
        headline: title,
        description,
        inLanguage: "zh-CN",
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: org(),
        publisher: org(),
        isPartOf: website(),
      }
    : {
        "@type": "WebPage",
        name: title,
        description,
        inLanguage: "zh-CN",
        url,
        isPartOf: website(),
      };

  const modified = lastModified(relativePath);
  if (modified) node.dateModified = modified;

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "首页", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: title, item: url },
    ],
  };

  return [
    {
      "@context": "https://schema.org",
      "@graph": [node, breadcrumb],
    },
  ];
}
