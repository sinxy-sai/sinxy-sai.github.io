import type { UIStrings } from "../types";

export default {
  nav: { home: "首页", posts: "文章", tags: "标签", about: "关于", archives: "归档", search: "搜索" },
  post: {
    publishedAt: "发布于", updatedAt: "更新于", sharePostIntro: "分享本文",
    sharePostOn: "分享到 {{platform}}", sharePostViaEmail: "通过邮件分享",
    tagLabel: "标签", backToTop: "回到顶部", tableOfContents: "本文目录",
    goBack: "返回", editPage: "编辑本文", previousPost: "上一篇", nextPost: "下一篇",
  },
  pagination: { prev: "上一页", next: "下一页", page: "第几页" },
  home: { socialLinks: "相关链接", featured: "推荐阅读", recentPosts: "最近更新", allPosts: "查看全部文章" },
  footer: { copyright: "源码札记", allRightsReserved: "sinxy-sai" },
  pages: {
    tagTitle: "标签", tagDesc: "该标签下的文章",
    tagsTitle: "标签", tagsDesc: "按技术主题找文章。",
    postsTitle: "文章", postsDesc: "框架源码笔记与计算机基础。",
    archivesTitle: "归档", archivesDesc: "按时间浏览全部文章。",
    searchTitle: "搜索", searchDesc: "搜索标题和正文，例如 Vue、响应式、Go 或切片。",
  },
  a11y: {
    skipToContent: "跳到正文", skipTableOfContents: "跳过目录",
    openMenu: "打开菜单", closeMenu: "关闭菜单", toggleTheme: "切换明暗主题",
    searchPlaceholder: "搜索文章", noResults: "未找到结果",
    goToPreviousPage: "转到上一页", goToNextPage: "转到下一页",
  },
  notFound: { title: "404 · 页面未找到", message: "此页面不存在", goHome: "返回首页" },
} satisfies UIStrings;
