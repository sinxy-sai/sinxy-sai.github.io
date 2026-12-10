# 源码札记 · sinxy-sai

个人技术博客，记录框架内核、语言运行时和计算机基础。基于 [AstroPaper](https://github.com/satnaing/astro-paper)（MIT）和 Astro，部署在 [GitHub Pages](https://sinxy-sai.github.io/)。旧全栈项目 `Blog` 不参与这套站点的构建。

## 本地开发

需要 Node.js 24（建议 24.16 及以上）和项目锁定的 pnpm。安装依赖后运行：

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

检查生产构建和静态搜索时，用 `pnpm build`，再运行 `pnpm preview`。Pagefind 搜索索引在生产构建阶段生成。

## 写文章

在 `src/content/posts/` 下新建 Markdown 文件。建议文件名使用英文短横线，例如 `vue-effect-cleanup.md`，文件名会成为文章 URL 的一部分。

```yaml
---
title: 'Vue 3 源码笔记 02｜副作用的依赖清理'
description: '通过一次分支切换观察旧依赖如何脱离订阅。'
pubDatetime: 2026-12-11T08:00:00+08:00
tags: [vue, reactivity, source-reading]
featured: false
draft: true
---
```

使用 `##` 编写小节，使用带语言名的围栏代码块获得语法高亮。`draft: true` 不会公开，准备就绪后改为 `false`。`featured: true` 会在首页推荐。框架源码文章使用 `source-reading` 标签，计算机基础文章使用 `fundamentals` 标签，也可以附加技术栈标签。

站点标题、描述和社交链接由 `astro-paper.config.ts` 管理。「关于」保存在 `src/content/pages/about.md`。

## 发布

仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**。推送到 `main` 后，`.github/workflows/deploy.yml` 自动构建并发布。此仓库是 GitHub Pages 用户站点，因此站点在域名根路径，不需要 Astro `base` 前缀。
