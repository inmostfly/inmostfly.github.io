import type { GetStaticPaths, Page } from 'astro'
import {
  type BlogPostEntry,
  getBlogCollectionForLocale,
  getCollectionsByCategory,
  getPostSlug,
  getUniqueCategories,
  getUniqueTags,
  sortMDByDate
} from '@/server'
import type { Locale } from '@/utils/locale'
import config from '@/site-config'

type Paginate = Parameters<GetStaticPaths>[0]['paginate']

export interface PostListingProps {
  page: Page<BlogPostEntry>
  allPosts: BlogPostEntry[]
}

export interface PostPageProps {
  post: BlogPostEntry
  posts: BlogPostEntry[]
}

export async function categoryPaths(paginate: Paginate, locale: Locale) {
  const allPosts = sortMDByDate(await getBlogCollectionForLocale(locale))
  const categories = ['all', ...getUniqueCategories(allPosts).filter(category => category !== 'all')]
  return categories.flatMap(category => paginate(
    category === 'all' ? allPosts : getCollectionsByCategory(allPosts, category),
    { params: { category }, pageSize: config.content?.blogPageSize ?? 10, props: { allPosts } }
  ))
}

export async function tagPaths(paginate: Paginate, locale: Locale) {
  const allPosts = sortMDByDate(await getBlogCollectionForLocale(locale))
  return getUniqueTags(allPosts).flatMap(tag => paginate(
    allPosts.filter(post => post.data.tags.includes(tag)),
    { params: { tag }, pageSize: config.content?.blogPageSize ?? 10, props: { allPosts } }
  ))
}

export async function postPaths(locale: Locale) {
  const posts = sortMDByDate(await getBlogCollectionForLocale(locale))
  return posts.map(post => ({ params: { id: getPostSlug(post) }, props: { post, posts } }))
}
