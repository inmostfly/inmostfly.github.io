import { getRelativeLocaleUrl } from 'astro:i18n'

export type Locale = 'zh' | 'en'

export function getLocale(value?: string): Locale {
  return value === 'en' ? 'en' : 'zh'
}

export function localPath(locale: Locale, path: string) {
  const unprefixed = path.replace(/^\/en(?=\/|$)/, '') || '/'
  return getRelativeLocaleUrl(locale, unprefixed)
}

export function pageLanguagePath(path: string) {
  return /^\/404(?:\.html|\/)?$/.test(path) ? '/' : path
}

const text = {
  zh: {
    home: '首页', blog: '文章', allPosts: '全部文章',
    archives: '归档', links: '友链', about: '关于', categories: '分类', tags: '标签',
    allCategories: '所有分类', allTags: '所有标签', search: '搜索', appearance: '切换外观',
    menu: '菜单', navigation: '主导航', results: '文章列表', browseYears: '按年份浏览',
    empty: '暂无文章。', browse: '文章分类与标签', back: '返回',
    searchPrompt: '输入关键词搜索文章标题和正文。', searchPlaceholder: '搜索文章',
    searchPreview: '全文搜索需要静态索引。运行 npm run build 和 npm run preview 后可测试。',
    searchDisabled: '站内搜索已关闭。', contents: '文章目录', draft: '草稿', updated: '更新于',
    friendLinks: '友情链接', exchangeLinks: '交换友链', pagination: '文章分页',
    light: '浅色', dark: '深色', system: '跟随系统',
    page: (index: number) => `第 ${index} 页`,
    pageOf: (index: number, total: number) => `第 ${index} / ${total} 页`,
    postCount: (count: number) => `共 ${count} 篇文章`,
    posts: (count: number) => `${count} 篇`,
    read: (minutes: number) => `${minutes} 分钟阅读`,
  },
  en: {
    home: 'Home', blog: 'Blog', allPosts: 'All posts',
    archives: 'Archives', links: 'Links', about: 'About', categories: 'Categories', tags: 'Tags',
    allCategories: 'All categories', allTags: 'All tags', search: 'Search', appearance: 'Change appearance',
    menu: 'Menu', navigation: 'Main navigation', results: 'Posts', browseYears: 'Browse by year',
    empty: 'No posts yet.', browse: 'Categories and tags', back: 'Back',
    searchPrompt: 'Search post titles and text.', searchPlaceholder: 'Search posts',
    searchPreview: 'To try full-text search, run npm run build and npm run preview.',
    searchDisabled: 'Site search is disabled.', contents: 'Table of contents', draft: 'Draft', updated: 'Updated',
    friendLinks: 'Blogroll', exchangeLinks: 'Link exchange', pagination: 'Post pagination',
    light: 'Light', dark: 'Dark', system: 'System',
    page: (index: number) => `Page ${index}`,
    pageOf: (index: number, total: number) => `Page ${index} of ${total}`,
    postCount: (count: number) => `${count} ${count === 1 ? 'post' : 'posts'}`,
    posts: (count: number) => `${count} ${count === 1 ? 'post' : 'posts'}`,
    read: (minutes: number) => `${minutes} min read`,
  }
}

export function messages(locale: Locale) {
  return text[locale]
}

const taxonomy = new Map(Object.entries({
  '机器学习': 'Machine Learning', '算法': 'Algorithms', '体悟': 'Reflections',
  '工具': 'Tools', '笔记': 'Notes', '题解': 'Problem Solutions', '人工智能': 'Artificial Intelligence',
  '随笔': 'Essays', '数学': 'Mathematics', '动态规划': 'Dynamic Programming', '数论': 'Number Theory',
  '并查集': 'Union–Find', '树': 'Trees', '字符串': 'Strings', '背包': 'Knapsack', '筛': 'Sieves',
  '前端': 'Frontend', '二分': 'Binary Search', '模拟': 'Simulation', '排序': 'Sorting',
  '博弈论': 'Game Theory', '分治': 'Divide and Conquer'
}))

export function taxonomyName(locale: Locale, name: string) {
  return locale === 'en' ? taxonomy.get(name) ?? name : name
}
