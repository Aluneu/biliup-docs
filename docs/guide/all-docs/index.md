---
title: 全部文档
description: biliup 全部文档索引：按栏目汇总入门、平台支持、配置、进阶、WebUI、参考手册、教程与帮助等所有文档。
---

<script setup>
import { computed, ref } from 'vue'
import { data } from './index.data.ts'

const keyword = ref('')
const q = computed(() => keyword.value.trim().toLowerCase())

const groups = computed(() => {
  if (!q.value) return data.groups
  return data.groups
    .map((g) => {
      const sections = g.sections
        .map((s) => ({
          ...s,
          items: s.items.filter((d) => `${d.title} ${d.desc}`.toLowerCase().includes(q.value)),
        }))
        .filter((s) => s.items.length)
      return { ...g, sections, count: sections.reduce((n, s) => n + s.items.length, 0) }
    })
    .filter((g) => g.sections.length)
})

const shown = computed(() => groups.value.reduce((n, g) => n + g.count, 0))
</script>

<div class="ad-page">

<div class="ad-head">
<h1 class="ad-title">全部文档</h1>
<p class="ad-sub">共 {{ data.total }} 篇文档，按栏目分组。点击卡片直达。</p>
<div class="ad-filter-row">
<input v-model="keyword" class="ad-filter" type="search" placeholder="筛选标题或描述……" aria-label="筛选文档" />
<span class="ad-filter-count">{{ shown }} / {{ data.total }} 篇</span>
</div>
</div>

<template v-for="g in groups" :key="g.key">
<section class="ad-group">
<h2 class="ad-group-title">{{ g.title }}<span class="ad-count">{{ g.count }}</span></h2>
<template v-for="s in g.sections" :key="s.title">
<h3 v-if="s.title" class="ad-subtitle">{{ s.title }}</h3>
<div class="ad-grid">
<a v-for="d in s.items" :key="d.link" :href="d.link" class="ad-card">
<span class="ad-card-title">{{ d.title }}</span>
<span class="ad-card-desc">{{ d.desc }}</span>
</a>
</div>
</template>
</section>
</template>

<p v-if="!groups.length" class="ad-empty">没有匹配的文档。</p>

</div>
