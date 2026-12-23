# 源码札记

[源码札记](https://sinxy-sai.github.io/) 是 sinxy-sai 的个人技术博客。从一个可复现的问题出发，读框架源码，记计算机基础。站点基于 [AstroPaper](https://github.com/satnaing/astro-paper)，使用 Astro 构建，部署在 GitHub Pages。

## 首页飞行

首页开场是一段 59 秒的 WebGL 实时动画。镜头从布鲁克林大桥出发，穿过时代广场，掠过中央公园，再从飞鸟眼中的城市倒影拉远，跟随体素飞艇 SX–01 飞行。

- 开场时点击向下箭头或向下滚动即可浏览文章。城市首帧画好后，首屏的开场幕才会打开。短片开始后也可以点「阅读文章」。
- 手机和桌面的标签条都自动滚动，可以点击暂停。使用键盘浏览标签或开启减少动态效果时，标签会静止并换行显示。
- 进入文章后，宽屏目录位于正文右侧，窄屏可从吸顶导航展开目录。
- 点击时间轴上的编号可以跳转到对应镜头。
- 选择「查看飞艇」后，拖动或用方向键旋转视角，按 `Home` 复位。选择「返回短片」可回到离开时的位置。

## 本地运行

需要 Node.js 24.16 或更高的 24.x 版本，以及 [`package.json`](package.json) 中指定的 pnpm 版本。尚未启用 pnpm 时，可运行 `corepack enable pnpm`。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开终端显示的本地地址。站内搜索依赖构建时生成的 Pagefind 索引，测试搜索时请先[构建并预览站点](#推送前检查)。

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

在元数据下方写正文。`draft: true` 的文章在本地和线上都会隐藏，准备发布时改为 `false`。正式构建还会过滤发布日期晚于构建当天的文章。如需手动标记编辑时间，可填写 `modDatetime`。

## 项目入口

| 要修改的内容                   | 位置                                                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 站名、描述、社交链接和功能开关 | [`astro-paper.config.ts`](astro-paper.config.ts)                                                                                                           |
| 文章元数据规则                 | [`src/content.config.ts`](src/content.config.ts)                                                                                                           |
| 关于页                         | [`src/content/pages/about.md`](src/content/pages/about.md)                                                                                                 |
| 路由与页面                     | [`src/pages/`](src/pages/)                                                                                                                                 |
| 首页布局与播放控件             | [`FieldHero.astro`](src/components/home/FieldHero.astro)、[`opening.ts`](src/scripts/flight/opening.ts)、[`projector.ts`](src/scripts/flight/projector.ts) |
| 首页文章与标签条               | [`ArticleIndex.astro`](src/components/home/ArticleIndex.astro)、[`TopicStrip.astro`](src/components/home/TopicStrip.astro)                                 |
| 文章吸顶导航与目录             | [`Header.astro`](src/components/Header.astro)、[`PostToc.astro`](src/pages/posts/[...slug]/_components/PostToc.astro)                                      |
| 镜头时间轴与城市飞行路线       | [`cuts.ts`](src/scripts/flight/cuts.ts)、[`passage.ts`](src/scripts/flight/passage.ts)                                                                     |
| 场景渲染与首帧生成             | [`src/scripts/flight/`](src/scripts/flight/)、[`flightPoster.ts`](src/utils/flightPoster.ts)                                                               |
| 公用组件与样式                 | [`src/components/`](src/components/)、[`src/styles/`](src/styles/)                                                                                         |
| 视觉与交互设计记录             | [`docs/visual-design.md`](docs/visual-design.md)                                                                                                           |

## 推送前检查

```sh
pnpm test
pnpm lint
pnpm build
```

- `pnpm test` 运行 [`tests/`](tests/) 下的回归测试，检查镜头跳转后的光照、水面反射范围和 WebGL 缓冲区切换等逻辑。
- `pnpm lint` 运行 ESLint。
- `pnpm build` 依次执行 Astro 检查、静态构建和 Pagefind 索引生成。只有 `dist/` 中的产物会发布到 GitHub Pages。

构建成功后，运行 `pnpm preview` 检查文章页和站内搜索。修改飞行场景后，建议连播第 23–26 秒，观察进入中央公园时画面是否流畅，再通过时间轴跳转到「飞鸟之眼」，检查倒影与光照能否衔接。

## 发布

GitHub 仓库的 **Settings → Pages → Source** 使用 **GitHub Actions**。推送到 `main` 后，[发布工作流](.github/workflows/deploy.yml)会自动构建并部署，也可从 Actions 页面手动触发。工作流保留完整 Git 历史，供文章页生成编辑记录。

## 许可

站点代码沿用 [MIT 许可证](LICENSE)。
