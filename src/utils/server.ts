import { getCollection, type CollectionEntry } from 'astro:content'

export type BlogPostEntry = CollectionEntry<'blog'> | CollectionEntry<'blogEn'>

export const prod = import.meta.env.PROD

/** Note: this function filters out draft posts based on the environment */
export async function getBlogCollection() {
  return await getCollection('blog', ({ data }) => {
    // Not in production & draft is not false
    return prod ? !data.draft : true
  })
}

export function getPostSlug(post: BlogPostEntry) {
  return post.collection === 'blogEn' ? post.id.replace(/\/index-en$/, '') : post.id
}

export async function getBlogCollectionEn(): Promise<BlogPostEntry[]> {
  const [posts, translations] = await Promise.all([
    getBlogCollection(),
    getCollection('blogEn', ({ data }) => !prod || !data.draft)
  ])
  const bySlug = new Map(translations.map(post => [getPostSlug(post), post]))

  return posts.map(post => {
    const translation = bySlug.get(post.id)
    if (!translation) return post
    return {
      ...translation,
      data: {
        ...translation.data,
        category: post.data.category,
        tags: post.data.tags,
        publishDate: post.data.publishDate,
        legacyPath: post.data.legacyPath
      }
    }
  })
}

export function getBlogCollectionForLocale(locale: 'zh' | 'en') {
  return locale === 'en' ? getBlogCollectionEn() : getBlogCollection()
}

export async function getPostCollections() {
  return await getCollection('postCollections')
}

export async function getPostsForCollection(collection: CollectionEntry<'postCollections'>, isEn: boolean = false) {
  const allPosts = isEn ? await getBlogCollectionEn() : await getBlogCollection()
  const blogList = collection.data.bloglist || []
  
  // Create a mapping of possible IDs (lowercased) to posts for quick lookup
  const postMap = new Map<string, BlogPostEntry>()
  allPosts.forEach(post => {
    // Standard ID
    postMap.set(post.id.toLowerCase(), post)
    
    // Normalized ID (without extension/index)
    const match = post.id.match(/^(.+?)\/index\.(md|mdx)$/)
    if (match) {
      postMap.set(match[1].toLowerCase(), post)
    } else {
      // Also try to remove extension if it's not index
      postMap.set(post.id.replace(/\.(md|mdx)$/, '').toLowerCase(), post)
    }
  })

  // Map the blogList to actual post entries, preserving blogList order
  return blogList
    .map(itemId => postMap.get(itemId.toLowerCase()))
    .filter((post): post is BlogPostEntry => post !== undefined)
}

function getYearFromCollection(
  collection: BlogPostEntry
): number | undefined {
  return Number(new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Asia/Shanghai' }).format(collection.data.publishDate))
}

export function groupCollectionsByYear<T extends BlogPostEntry>(
  collections: T[]
): [number, T[]][] {
  const collectionsByYear = collections.reduce((acc, collection) => {
    const year = getYearFromCollection(collection)
    if (year !== undefined) {
      if (!acc.has(year)) {
        acc.set(year, [])
      }
      acc.get(year)!.push(collection)
    }
    return acc
  }, new Map<number, T[]>())

  return Array.from(
    collectionsByYear.entries()
  ).sort((a, b) => b[0] - a[0])
}


export function sortMDByDate<T extends BlogPostEntry>(collections: T[]): T[] {
  return [...collections].sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime())
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getAllTags(collections: BlogPostEntry[]) {
  return collections.flatMap((collection) => [...collection.data.tags])
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getUniqueTags(collections: BlogPostEntry[]) {
  return [...new Set(getAllTags(collections))]
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getUniqueTagsWithCount(collections: BlogPostEntry[]): [string, number][] {
  return [
    ...getAllTags(collections).reduce(
      (acc, t) => acc.set(t, (acc.get(t) || 0) + 1),
      new Map<string, number>()
    )
  ].sort((a, b) => b[1] - a[1])
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getAllCategories(collections: BlogPostEntry[]) {
  return collections
    .map((collection) => collection.data.category)
    .filter((category): category is string => category !== undefined)
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getUniqueCategories(collections: BlogPostEntry[]) {
  return [...new Set(getAllCategories(collections))]
}

/** Note: This function doesn't filter draft posts, pass it the result of getAllPosts above to do so. */
export function getUniqueCategoriesWithCount(collections: BlogPostEntry[]): [string, number][] {
  return [
    ...getAllCategories(collections).reduce(
      (acc, c) => acc.set(c, (acc.get(c) || 0) + 1),
      new Map<string, number>()
    )
  ].sort((a, b) => b[1] - a[1])
}

/** Filter collections by category */
export function getCollectionsByCategory<T extends BlogPostEntry>(collections: T[], category: string): T[] {
  return collections.filter((collection) => collection.data.category === category)
}
