#!/usr/bin/env node
/**
 * 离线元数据校验（不需要 VitePress 构建）
 *
 * 补 `check_anchors.mjs` 之外的三项：文件级死链、mapping.json 覆盖、description 覆盖率。
 * `docs:build` 只在 CI 里跑，本地改完文档想快速自查时用这个。
 *
 * 用法（在仓库根目录执行）：
 *   node check_meta.mjs
 *   npm run docs:check-meta
 *
 * 有问题时以非 0 退出码结束。
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(REPO, "docs");
const SKIP_DIRS = new Set([".vitepress", "node_modules", ".git", "dist", ".temp"]);

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (fs.statSync(full).isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      walk(full, acc);
    } else if (entry.endsWith(".md")) {
      acc.push(full);
    }
  }
  return acc;
}

const rel = (p) => path.relative(REPO, p).split(path.sep).join("/");
const files = walk(DOCS);

/** 把站内链接解析成磁盘上的 .md 文件 */
function resolve(target, fromFile) {
  let t = target.split("#")[0].split("?")[0];
  if (!t) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null; // 外链 / mailto / data
  try {
    t = decodeURIComponent(t);
  } catch {}
  const base = t.startsWith("/") ? path.join(DOCS, t) : path.resolve(path.dirname(fromFile), t);
  if (t.endsWith("/")) return path.join(base, "index.md");
  if (base.endsWith(".html")) return base.replace(/\.html$/, ".md");
  if (base.endsWith(".md")) return base;
  if (!path.extname(base)) return path.join(base, "index.md");
  return { asset: base };
}

const problems = [];
const pages = [];
let linkCount = 0;

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const links = [];
  for (const m of text.matchAll(/\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) links.push(m[1]);
  for (const m of text.matchAll(/(?<![:@\w-])\b(?:href|src)=["']([^"']+)["']/g)) links.push(m[1]);

  for (const link of links) {
    if (/^(https?:|mailto:|tel:|#|data:)/i.test(link)) continue;
    linkCount++;
    const r = resolve(link, file);
    if (!r) continue;
    if (typeof r === "object" && r.asset) {
      const inPublic = path.join(DOCS, "public", path.basename(r.asset));
      if (!fs.existsSync(r.asset) && !fs.existsSync(inPublic)) {
        problems.push(`[资源缺失] ${rel(file)} -> ${link}`);
      }
      continue;
    }
    if (fs.existsSync(r)) continue;
    const alt = r.replace(/[\\/]index\.md$/, ".md");
    if (alt !== r && fs.existsSync(alt)) continue;
    problems.push(`[死链] ${rel(file)} -> ${link}`);
  }

  const body = text.replace(/^\uFEFF/, "");
  const hasFm = body.startsWith("---");
  const fmEnd = hasFm ? body.indexOf("\n---", 3) : -1;
  const fm = hasFm && fmEnd > 0 ? body.slice(3, fmEnd) : "";
  pages.push({ file: rel(file), fm, hasDescription: /^\s*description\s*:/m.test(fm) });
}

// mapping.json：条目覆盖 + 失效键
const mapping = JSON.parse(fs.readFileSync(path.join(DOCS, "guide", "mapping.json"), "utf8"));
const guidePages = pages.filter((p) => p.file.startsWith("docs/guide/"));
const basenames = new Set(guidePages.map((p) => path.basename(p.file)));
const relPaths = new Set(guidePages.map((p) => p.file.replace(/^docs\/guide\//, "")));
const dirNames = new Set();
for (const p of guidePages) {
  let d = path.dirname(p.file).split(path.sep).join("/");
  while (d.startsWith("docs/guide/") && d !== "docs/guide") {
    dirNames.add(path.posix.basename(d));
    d = path.posix.dirname(d);
  }
}
for (const p of guidePages) {
  const base = path.basename(p.file);
  if (!(base in mapping) && !(p.file.replace(/^docs\/guide\//, "") in mapping)) {
    problems.push(`[mapping 缺条目] ${p.file}`);
  }
}
for (const key of Object.keys(mapping)) {
  const ok = key.includes("/")
    ? relPaths.has(key) || fs.existsSync(path.join(DOCS, "guide", key))
    : basenames.has(key) || dirNames.has(key);
  if (!ok) problems.push(`[mapping 失效键] "${key}" => "${mapping[key]}"（找不到对应文件或目录）`);
}

const missingDesc = pages.filter((p) => !p.hasDescription).map((p) => p.file);

if (missingDesc.length) {
  problems.push(`[description 缺失] ${missingDesc.length} 个页面：\n    ` + missingDesc.join("\n    "));
}

console.log(
  `扫描 ${pages.length} 个页面、${linkCount} 个站内链接；description 覆盖率 ${pages.length - missingDesc.length}/${pages.length}`,
);

if (problems.length) {
  console.error("\n" + problems.join("\n"));
  console.error(`\n共 ${problems.length} 个问题。`);
  process.exit(1);
}
console.log("元数据校验通过：无死链、mapping 完整、description 齐全。");
