# 源码札记

[源码札记](https://sinxy-sai.github.io/)是 sinxy-sai 的个人博客。站点使用 Astro 构建，基于 [AstroPaper](https://github.com/satnaing/astro-paper)，托管在 GitHub Pages。

## 本地运行

需要 Node.js 24.16 或更高的 24.x 版本，以及 [`package.json`](package.json) 中指定的 pnpm 版本。尚未启用 pnpm 时，可运行 `corepack enable pnpm`。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址。要预览发布产物或测试站内搜索，先运行 `pnpm build`，再运行 `pnpm preview`。构建结果和 Pagefind 搜索索引都位于 `dist/`。

## 写文章

在 [`src/content/posts/`](src/content/posts/) 中新建 `.md` 或 `.mdx` 文件。建议文件名使用短横线分隔的英文，例如 `vue-effect-cleanup.md`，便于生成简洁的网址。

```yaml
---
title: "文章标题"
description: "文章摘要。"
pubDatetime: 2026-01-01T10:00:00+08:00
tags: [vue]
draft: true
---
```

在元数据下方写正文。`draft: true` 不会生成公开文章页，准备发布时设为 `false`。如需手动标记编辑时间，可填写 `modDatetime`。

## 项目入口

| 要修改的内容                   | 位置                                                               |
| ------------------------------ | ------------------------------------------------------------------ |
| 站名、描述、社交链接和功能开关 | [`astro-paper.config.ts`](astro-paper.config.ts)                   |
| 文章元数据规则                 | [`src/content.config.ts`](src/content.config.ts)                   |
| 关于页                         | [`src/content/pages/about.md`](src/content/pages/about.md)         |
| 路由与页面                     | [`src/pages/`](src/pages/)                                         |
| 公用组件与样式                 | [`src/components/`](src/components/)、[`src/styles/`](src/styles/) |
| 视觉与交互设计记录             | [`docs/visual-design.md`](docs/visual-design.md)                   |

## 发布

GitHub 仓库的 **Settings → Pages → Source** 使用 **GitHub Actions**。推送到 `main` 后，[发布工作流](.github/workflows/deploy.yml)会自动构建并部署，也可从 Actions 页面手动触发。工作流保留完整 Git 历史，供文章页生成编辑记录。

## 许可

站点代码沿用 [MIT 许可证](LICENSE)。
