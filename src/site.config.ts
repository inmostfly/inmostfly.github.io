import type { IntegrationUserConfig, ThemeUserConfig } from './types'

export const theme: ThemeUserConfig = {
  title: "inmost's blog",
  author: 'inmost',
  description: '技术分享与随笔',
  description_en: 'Technology notes and essays',
  favicon: '/uploads/sui.jpg',
  locale: {
    lang: 'zh-CN',
    attrs: 'zh_CN',
    dateLocale: 'zh-CN',
    dateOptions: { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Shanghai' }
  },
  titleDelimiter: '·',
  prerender: true,
  npmCDN: 'https://cdn.jsdelivr.net/npm',
  header: {
    menu: [
      { title: '文章', link: '/blog/all/' },
      { title: '归档', link: '/archives/' },
      { title: '友链', link: '/links/' },
      { title: '关于', link: '/about/' }
    ]
  },
  footer: {
    registration: {},
    credits: true,
    social: { github: 'https://github.com/inmostfly' }
  },
  content: {
    blogPageSize: 10,
    externalLinkArrow: true
  },
  personal: {
    githubUsername: 'inmostfly',
    email: 'inmostflyyy@gmail.com',
    blogStartDate: '2026-02-10',
    domains: { main: 'inmostflyyy.xin' }
  }
}

export const integ: IntegrationUserConfig = {
  pagefind: true,
  links: {
    logbook: [],
    applyTip: [
      { name: '名称', val: theme.title },
      { name: '简介', val: theme.description! },
      { name: '网址', val: 'https://inmostflyyy.xin/' },
      { name: '头像', val: 'https://inmostflyyy.xin/uploads/avatar-small.webp' }
    ]
  },
  typography: {
    class: 'break-words prose prose-axi dark:prose-invert dark:prose-axi prose-headings:font-medium'
  },
  mediumZoom: {
    enable: true,
    selector: '.prose .zoomable',
    options: { className: 'zoomable' }
  },
  waline: {
    enable: false,
    server: 'https://comment.inmostflyyy.xin',
    additionalConfigs: {
      login: 'enable',
      pageSize: 10,
      wordLimit: [1, 1000],
      lang: 'zh-CN',
      locale: { placeholder: '留下你的想法，登录后可以使用自己的评论身份。' }
    }
  }
}

export default { ...theme, integ }
