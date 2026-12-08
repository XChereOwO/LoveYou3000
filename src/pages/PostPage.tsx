import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { PostPageDefinition } from './registry'

export interface PostPageProps {
  page: PostPageDefinition
}

/**
 * 一次性把项目根目录 post/ 下所有 .md 文件作为纯文本读进打包结果。
 * key 是文件路径（如 "/post/about/us/us.md"），value 是文件全文。
 * eager: true 表示构建时就打包进产物，运行时无需再发请求，
 * Vercel 部署后也天然可用（不依赖运行时读取文件）。
 */
const markdownFiles = import.meta.glob('/post/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/** 由页面定义的 dir（如 "about/us"）取出该目录下所有 md 内容，按文件名顺序拼接。 */
function loadPostMarkdown(dir: string): string {
  const prefix = `/post/${dir}/`
  return Object.entries(markdownFiles)
    .filter(([path]) => path.startsWith(prefix) && path.endsWith('.md'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, content]) => content.trim())
    .filter((content) => content.length > 0)
    .join('\n\n')
}

/** 组件映射：给路过图床等外链图片补防盗链与懒加载属性。 */
const markdownComponents = {
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} loading="lazy" referrerPolicy="no-referrer" alt={props.alt ?? ''} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const href = props.href ?? ''
    const isExternal = /^https?:\/\//.test(href)
    return (
      <a
        {...props}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      />
    )
  },
}

/**
 * post 类型页面的渲染组件。
 * 整页一张液态玻璃卡片：页面标题作卡片大标题，
 * 正文来自 post/<dir>/ 下的 Markdown 文件（react-markdown 渲染，不解析原始 HTML）。
 * 全局背景与左下角导航由 App 统一提供。
 */
export default function PostPage({ page }: PostPageProps) {
  const markdown = useMemo(() => loadPostMarkdown(page.post.dir), [page.post.dir])

  return (
    <main className="page post-page" data-page-type="post" tabIndex={-1}>
      <article className="glass-panel post-panel">
        <h1 className="post-title">{page.title}</h1>
        {markdown ? (
          <div className="post-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {markdown}
            </ReactMarkdown>
          </div>
        ) : (
          <p className="post-empty">这个页面还没有内容，敬请期待。</p>
        )}
      </article>
    </main>
  )
}
