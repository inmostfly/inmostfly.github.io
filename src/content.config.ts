import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Shared schema for both collections
const blogSchema = ({ image }: { image: () => any }) =>
  z.object({
    // Required
    title: z.string().max(60),
    description: z.string().max(160),
    publishDate: z.coerce.date(),
    // Optional
    updatedDate: z.coerce.date().optional(),
    heroImage: z
      .object({
        src: z.union([z.string().startsWith('/'), image()]),
        alt: z.string().optional(),
        inferSize: z.boolean().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
        color: z.string().optional()
      })
      .optional(),
    tags: z.array(z.string()).default([]).transform(tags => [...new Set(tags)]),
    category: z.string().optional(),
    legacyPath: z.string().regex(/^\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/$/).optional(),
    language: z.string().optional(),
    draft: z.boolean().default(false),
    // Integrations
    comment: z.boolean().default(true),
    pixivLink: z.string().optional()
  })

const blog = defineCollection({
  // Load Chinese version: index.md or index.mdx
  loader: glob({ base: './src/content/blogs', pattern: '**/index.{md,mdx}' }),
  schema: blogSchema
})

const englishLoader = glob({ base: './src/content/blogs', pattern: '**/index-en.{md,mdx}' })
const blogEn = defineCollection({
  loader: {
    ...englishLoader,
    async load(context) {
      // Astro 5's glob loader can leave cached entries when the last translation is removed.
      const root = fileURLToPath(context.config.root)
      for (const [id, entry] of context.store.entries()) {
        if (entry.filePath && !existsSync(resolve(root, entry.filePath))) context.store.delete(id)
      }
      await englishLoader.load(context)
    }
  },
  schema: blogSchema
})

const collectionSchema = ({ image }: { image: () => any }) =>
  z.object({
    title: z.string(),
    /** Optional English title used on /en routes */
    title_en: z.string().optional(),
    description: z.string().optional(),
    /** Optional English description used on /en routes */
    description_en: z.string().optional(),
    heroImage: z
      .object({
        src: image(),
        alt: z.string().optional(),
        inferSize: z.boolean().optional(),
        width: z.number().optional(),
        height: z.number().optional()
      })
      .optional(),
    bloglist: z.array(z.string()).default([])
  })

const postCollections = defineCollection({
  loader: glob({ base: './src/content/collection', pattern: '**/*.{md,mdx}' }),
  schema: collectionSchema
})

export const collections = { blog, blogEn, postCollections }
