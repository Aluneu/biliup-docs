<template>
  <div class="bp-home">
    <div class="bp-grid" aria-hidden="true"></div>
    <div class="bp-orbs" aria-hidden="true"></div>
    <div class="bp-fade" aria-hidden="true"></div>

    <section class="bp-hero" aria-labelledby="bp-hero-title">
      <div class="bp-hero-glow" aria-hidden="true"></div>

      <div class="bp-hero-inner">
        <div class="bp-hero-copy">
          <div class="bp-hero-badge">
            <span class="bp-dot" aria-hidden="true"></span>
            <span>文档构建: V1.5.1</span>
          </div>

          <h1 id="bp-hero-title" class="bp-hero-title">
            <span class="bp-grad">BiliUP</span>
            <span class="bp-title-suffix">for Rust <span class="bp-crab" aria-hidden="true">🦀</span></span>
          </h1>

          <p class="bp-hero-sub">
            <span class="bp-sub-lead">把每一场直播完整留下来。</span><br class="bp-br" />
            开播自动检测、边录边传、自动投稿；覆盖 20 个直播平台与 12 个点播站点。
          </p>

          <div class="bp-hero-actions">
            <a class="bp-btn bp-btn-primary" href="/guide/getting-started/">
              快速开始
              <svg class="bp-arrow" viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
                <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
            <a class="bp-btn bp-btn-ghost" href="/guide/platforms/">
              支持的平台
            </a>
          </div>

          <div class="bp-cmd">
            <span class="bp-cmd-prompt" aria-hidden="true">$</span>
            <code>{{ command }}</code>
            <button
              class="bp-copy"
              :class="{ 'bp-copied': copied }"
              type="button"
              :aria-label="copied ? '启动命令已复制' : '复制启动命令'"
              :title="copied ? '已复制' : '复制命令'"
              @click="copyCommand"
            >
              <svg v-if="!copied" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
              <svg v-else viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="m5 12 4 4L19 6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span class="bp-copy-text" aria-live="polite">{{ copied ? '已复制' : '复制' }}</span>
            </button>
          </div>

          <div class="bp-hero-meta" aria-label="项目特点">
            <span>MIT 开源</span>
            <i aria-hidden="true"></i>
            <span>无云端绑定</span>
            <i aria-hidden="true"></i>
            <span>单机与 Fleet 多机部署</span>
          </div>
        </div>

        <div class="bp-hero-visual">
          <div class="bp-term" aria-label="biliup 运行状态演示">
            <div class="bp-term-bar">
              <div class="bp-traffic" aria-hidden="true">
                <span class="bp-tl bp-tl-r"></span>
                <span class="bp-tl bp-tl-y"></span>
                <span class="bp-tl bp-tl-g"></span>
              </div>
              <span class="bp-term-title">biliup server</span>
              <span class="bp-runtime"><i aria-hidden="true"></i>运行中</span>
            </div>

            <div class="bp-term-body">
              <div class="bp-line bp-command"><span class="bp-p">›</span><span><span class="bp-k">biliup</span> server --auth</span></div>
              <div class="bp-line bp-dim bp-loaded">已加载 <span class="bp-hl">9</span> 个录制任务</div>
              <div class="bp-line"><span class="bp-state bp-state-live"></span><span class="bp-platform">虎牙</span><span class="bp-streamer">某主播</span><span class="bp-log-state">开播中</span></div>
              <div class="bp-line"><span class="bp-state bp-state-recording"></span><span class="bp-platform">B站</span><span class="bp-streamer">某主播</span><span class="bp-log-state bp-recording">录制中 02:14:08</span></div>
              <div class="bp-line"><span class="bp-state bp-state-waiting"></span><span class="bp-platform">抖音</span><span class="bp-streamer">某主播</span><span class="bp-log-state">等待开播</span></div>
              <div class="bp-line bp-log-success"><span class="bp-check">✓</span><span class="bp-platform">B站</span><span class="bp-streamer">某主播</span><span class="bp-log-state">已投稿 BV1xx411x7xx</span></div>
            </div>

            <div class="bp-upload">
              <div class="bp-upload-info">
                <span><i aria-hidden="true"></i>正在上传录播</span>
                <strong>68%</strong>
              </div>
              <div class="bp-progress" aria-hidden="true"><span></span></div>
            </div>
          </div>
          <div class="bp-visual-caption" aria-hidden="true">
            <span>自动检测</span><i></i><span>稳定录制</span><i></i><span>自动投稿</span>
          </div>
        </div>
      </div>

      <div class="bp-stats" aria-label="项目关键数据">
        <div class="bp-stats-rule" aria-hidden="true"></div>
        <div class="bp-stat">
          <strong class="bp-stat-num">20<span class="bp-stat-plus">+</span></strong>
          <span class="bp-stat-label">直播平台</span>
        </div>
        <div class="bp-stat">
          <strong class="bp-stat-num">12<span class="bp-stat-plus">+</span></strong>
          <span class="bp-stat-label">点播站点</span>
        </div>
        <div class="bp-stat">
          <strong class="bp-stat-num">MIT</strong>
          <span class="bp-stat-label">开源协议</span>
        </div>
        <div class="bp-stat">
          <strong class="bp-stat-num">7×24</strong>
          <span class="bp-stat-label">稳定运行</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const command = 'npx @biliup/cli server'
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyCommand() {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(command)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = command
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
    }

    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 1600)
  } catch {
    copied.value = false
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>
