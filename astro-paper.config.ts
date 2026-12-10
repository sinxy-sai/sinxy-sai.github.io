import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://sinxy-sai.github.io/",
    title: "源码札记",
    description: "从一个可复现的问题出发，读框架内核，记计算机基础。",
    author: "sinxy-sai",
    profile: "https://github.com/sinxy-sai",
    ogImage: "notes-og.png",
    lang: "zh-CN",
    timezone: "Asia/Shanghai",
    dir: "ltr",
  },
  posts: { perPage: 8, perIndex: 5 },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: true,
      url: "https://github.com/sinxy-sai/sinxy-sai.github.io/edit/main/",
    },
    search: "pagefind",
    toc: true,
  },
  socials: [{ name: "github", url: "https://github.com/sinxy-sai" }],
  shareLinks: [],
});
