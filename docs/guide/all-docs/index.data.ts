import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export interface DocItem {
  title: string
  desc: string
  link: string
}

export interface DocSection {
  title: string
  items: DocItem[]
}

export interface DocGroup {
  key: string
  title: string
  count: number
  sections: DocSection[]
}

const GROUP_ORDER = [
  'getting-started',
  'platforms',
  'config',
  'advanced',
  'webui',
  'reference',
  'tutorials',
  'skill',
  'workflow-demo',
  'changelog',
  'faq',
  '开发指南',
  'docs',
]

function resolveGuideDir(): string {
  // 优先用运行目录（npm run docs:build 在 docs-work 下执行）
  const fromCwd = path.resolve(process.cwd(), 'docs/guide')
  if (fs.existsSync(fromCwd)) return fromCwd
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
}

function readMapping(guide: string): Record<string, string> {
  try {
    const raw = fs.readFileSync(path.join(guide, 'mapping.json'), 'utf8').replace(/^\uFEFF/, '')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

function walk(dir: string, rel: string, out: { rel: string; full: string }[]) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.vitepress' || e.name === 'node_modules') continue
    const full = path.join(dir, e.name)
    const next = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) walk(full, next, out)
    else if (e.name.endsWith('.md')) out.push({ rel: next, full })
  }
}

function parseFrontmatter(src: string): { title?: string; description?: string } {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return {}
  const fm = m[1]
  const t = fm.match(/^title:\s*(.+)$/m)
  const d = fm.match(/^description:\s*(.+)$/m)
  const clean = (s: string) => s.trim().replace(/^['"]|['"]$/g, '')
  return {
    title: t ? clean(t[1]) : undefined,
    description: d ? clean(d[1]) : undefined,
  }
}

function firstHeading(src: string): string {
  const m = src.match(/^#\s+(.+)$/m) || src.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : ''
}

function toLink(rel: string): string {
  const noExt = rel.replace(/\.md$/, '')
  if (noExt.endsWith('/index')) {
    return '/guide/' + noExt.slice(0, -'/index'.length) + '/'
  }
  return '/guide/' + noExt + '.html'
}

export default {
  watch: ['../mapping.json', '../**/*.md'],
  load() {
    const guide = resolveGuideDir()
    const mapping = readMapping(guide)
    const orderOf = new Map(Object.keys(mapping).map((k, i) => [k, i]))

    const files: { rel: string; full: string }[] = []
    walk(guide, '', files)

    interface Entry extends DocItem {
      rel: string
    }

    const groupEntries = new Map<string, Map<string, Entry[]>>()

    for (const { rel, full } of files) {
      if (rel.startsWith('all-docs/')) continue
      const parts = rel.split('/')
      if (parts.length < 2) continue
      const gkey = parts[0]
      const sub = parts.length >= 3 ? parts[1] : ''
      const src = fs.readFileSync(full, 'utf8')
      const fm = parseFrontmatter(src)
      const base = parts[parts.length - 1]
      const title =
        fm.title ||
        mapping[rel] ||
        mapping[base] ||
        firstHeading(src) ||
        base.replace(/\.md$/, '')
      const entry: Entry = {
        rel,
        title,
        desc: fm.description || '',
        link: toLink(rel),
      }
      if (!groupEntries.has(gkey)) groupEntries.set(gkey, new Map())
      const smap = groupEntries.get(gkey)!
      if (!smap.has(sub)) smap.set(sub, [])
      smap.get(sub)!.push(entry)
    }

    const sortEntries = (a: Entry, b: Entry) => {
      const ia = a.rel.endsWith('/index.md') ? 0 : 1
      const ib = b.rel.endsWith('/index.md') ? 0 : 1
      if (ia !== ib) return ia - ib
      const oa = orderOf.get(a.rel) ?? 9999
      const ob = orderOf.get(b.rel) ?? 9999
      if (oa !== ob) return oa - ob
      return a.title.localeCompare(b.title, 'zh')
    }

    const orderedKeys = [...groupEntries.keys()].sort((a, b) => {
      const ia = GROUP_ORDER.indexOf(a)
      const ib = GROUP_ORDER.indexOf(b)
      return (ia === -1 ? 9999 : ia) - (ib === -1 ? 9999 : ib)
    })

    const groups: DocGroup[] = orderedKeys.map((key) => {
      const smap = groupEntries.get(key)!
      const subKeys = [...smap.keys()].sort((a, b) => {
        if (a === '') return -1
        if (b === '') return 1
        const ia = orderOf.get(`${key}/${a}`) ?? 9999
        const ib = orderOf.get(`${key}/${b}`) ?? 9999
        return ia - ib
      })
      const sections: DocSection[] = subKeys.map((sub) => {
        const items = smap
          .get(sub)!
          .sort(sortEntries)
          .map(({ title, desc, link }) => ({ title, desc, link }))
        return {
          title: sub ? mapping[`${key}/${sub}`] || sub : '',
          items,
        }
      })
      return {
        key,
        title: mapping[key] || key,
        count: sections.reduce((n, s) => n + s.items.length, 0),
        sections,
      }
    })

    const total = groups.reduce((n, g) => n + g.count, 0)
    return { total, groups }
  },
}
