import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
// Astro
import type { AstroIntegration, RehypePlugins, RemarkPlugins } from 'astro'
// Integrations
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwind from '@astrojs/tailwind'
import { close, createIndex } from 'pagefind'
import rehypeExternalLinks from 'rehype-external-links'

import { remarkAddZoomable, remarkReadingTime } from './plugins/remark-plugins'
import { vitePluginUserConfig } from './plugins/virtual-user-config'
import { UserConfigSchema, type UserInputConfig } from './types/user-config'
import { parseWithFriendlyErrors } from './utils/error-map'

export default function AstroAxiIntegration(opts: UserInputConfig): AstroIntegration {
  let integrations: AstroIntegration[] = []
  let remarkPlugins: RemarkPlugins = []
  let rehypePlugins: RehypePlugins = []
  return {
    name: 'astro-axi',
    hooks: {
      'astro:config:setup': async ({ config, updateConfig }) => {
        let userConfig = parseWithFriendlyErrors(
          UserConfigSchema,
          opts,
          'Invalid config passed to astro-axi integration'
        )

        // Add built-in integrations only if they are not already added by the user through the
        // config or by a plugin.
        const allIntegrations = [...config.integrations, ...integrations]
        if (!allIntegrations.find(({ name }) => name === '@astrojs/sitemap')) {
          integrations.push(sitemap())
        }
        if (!allIntegrations.find(({ name }) => name === '@astrojs/mdx')) {
          integrations.push(mdx({ optimize: true }))
        }
        if (!allIntegrations.find(({ name }) => name === '@astrojs/tailwind')) {
          integrations.push(tailwind({ applyBaseStyles: false }))
        }

        // Add supported remark plugins based on user config.
        if (userConfig.integ.mediumZoom.enable)
          remarkPlugins.push([remarkAddZoomable, userConfig.integ.mediumZoom.options])
        remarkPlugins.push(remarkReadingTime)

        // Add supported rehype plugins based on user config.
        rehypePlugins.push([
          rehypeExternalLinks,
          {
            content: { type: 'text', value: userConfig.content?.externalLinksContent || ' ↗' },
            target: '_blank',
            rel: ['nofollow', 'noopener', 'noreferrer']
          }
        ])
        // Add Starlight directives restoration integration at the end of the list so that remark
        // plugins injected by Starlight plugins through Astro integrations can handle text and
        // leaf directives before they are transformed back to their original form.
        // integrations.push(starlightDirectivesRestorationIntegration())

        // Add integrations immediately after Starlight in the config array.
        // e.g. if a user has `integrations: [starlight(), tailwind()]`, then the order will be
        // `[starlight(), expressiveCode(), sitemap(), mdx(), tailwind()]`.
        // This ensures users can add integrations before/after Starlight and we respect that order.
        const selfIndex = config.integrations.findIndex((i) => i.name === 'astro-axi')
        config.integrations.splice(selfIndex + 1, 0, ...integrations)

        updateConfig({
          vite: {
            // @ts-ignore
            plugins: [vitePluginUserConfig(userConfig, config)]
          },
          markdown: {
            remarkPlugins,
            rehypePlugins
            // rehypePlugins: [rehypeRtlCodeSupport()],
            // shikiConfig:
            // Configure Shiki theme if the user is using the default github-dark theme.
            //   config.markdown.shikiConfig.theme !== 'github-dark' ? {} : { theme: 'css-variables' }
          },
          scopedStyleStrategy: 'where',
          // If not already configured, default to prefetching all links on hover.
          prefetch: config.prefetch ?? { prefetchAll: true }
        })
      },

      'astro:build:done': async ({ dir, logger }) => {
        if (!opts.integ.pagefind) return
        const targetDir = fileURLToPath(dir)
        try {
          const { index, errors } = await createIndex()
          if (!index || errors.length) throw new Error(errors.join('\n') || 'Could not create search index')
          const result = await index.addDirectory({ path: targetDir })
          if (result.errors.length) throw new Error(result.errors.join('\n'))
          const output = await index.writeFiles({ outputPath: join(targetDir, 'pagefind') })
          if (output.errors.length) throw new Error(output.errors.join('\n'))
          logger.info('Pagefind search index generated')
        } finally {
          await close()
        }
      }
    }
  }
}
