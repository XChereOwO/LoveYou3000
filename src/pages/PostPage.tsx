import type { PostPageDefinition } from './registry'

export interface PostPageProps {
  page: PostPageDefinition
}

/**
 * post 类型页面的渲染组件。
 * TODO: 正式的文章排版样式（正文排版、返回入口等）留待后续任务实现，
 * 当前只渲染标题与一行占位正文；全局背景与左下角导航由 App 统一提供。
 */
export default function PostPage({ page }: PostPageProps) {
  return (
    <main className="page post-page" data-page-type="post" tabIndex={-1}>
      <h1 className="post-title">{page.title}</h1>
      <p className="post-content">{page.post.content}</p>
    </main>
  )
}
