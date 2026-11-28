# inmost's blog

基于 [Axi Theme](https://github.com/Axi404/Axi-Theme) 和 Astro，按主题支持的 GitHub Pages 静态模式构建。主题取自上游提交 `c6470e7308bad839489932601e2be08f9b542e70`，授权见 [LICENSE](./LICENSE)。

## 写作和预览

使用 Node.js 22.19 或 24 LTS 和 `package.json` 中指定的 pnpm 版本。在 VS Code 打开本目录，首次运行 `pnpm install`，平时运行 `pnpm dev`，打开终端里的预览地址。

每篇文章一个目录，例如 `src/content/blogs/bayesian-notes/index.md`：

```markdown
---
title: "贝叶斯学习笔记"
description: "记录我的学习过程。"
publishDate: "2026-11-28"
tags: ["贝叶斯学习"]
---

从这里开始写正文。
```

中文使用 `index.md` 或 `index.mdx`，同目录的 `index-en.md` 或 `index-en.mdx` 是可选英文版。给文章加 `draft: true` 可以预览草稿，正式构建会跳过它。源码分支随公开的 GitHub 仓库可见，个人草稿和存档放进已忽略的 `src/content/drafts/` 和 `archive/`。

## 图片

共享图片放在 `public/images/`。例如 `public/images/diagram.webp`，正文写 `![示意图](/images/diagram.webp)`。

文章封面可以直接放在文章文件夹里。把 `cover.webp` 和 `index.md` 放在一起，然后在文章头部写：

```yaml
heroImage:
  src: "./cover.webp"
```

也可以在 `src` 填共享图片路径，例如 `"/images/cover.webp"`。封面统一使用 1200 × 630 的展示比例，正文插图保留自身比例。主题原版目录和文章用法见 [Axi Theme 基础使用与配置](https://theme.axi404.top/blog/axi-theme-basics)。

## 发布到 GitHub Pages

本地源码使用 `astro-source` 分支。工作流使用 Astro 官方 Actions，由 GitHub 运行 `pnpm build` 并部署静态产物。正式站使用现有域名 `inmostflyyy.xin`。

首次启用时，在 [GitHub Pages 设置](https://github.com/inmostfly/inmostfly.github.io/settings/pages) 将 **Build and deployment → Source** 设为 **GitHub Actions**。如果 `github-pages` 环境限制了部署分支，将 `astro-source` 加入允许的分支。然后在项目根目录运行：

```powershell
git push -u origin astro-source
```

此后在 VS Code 提交并推送 `astro-source` 即可自动发布。需要先检查生产版本时，运行 `pnpm build`，再运行 `pnpm preview`。 [Astro 官方部署指南](https://docs.astro.build/en/guides/deploy/github/)

## 文件位置

| 要改的内容 | 文件或目录 |
| --- | --- |
| 文章 | `src/content/blogs/` |
| 首页的中英文简介和教育背景 | `src/pages/index.astro` |
| 站点名称、联系方式、导航、域名 | `src/site.config.ts` |
| 关于正文 | `src/content/about.md`、`src/content/about-en.md` |
| 共享图片和头像 | `public/images/`、`public/uploads/` |
| 友链 | `public/links.json` |
| 旧 Hexo 项目、备份和个人文件 | `archive/` |
