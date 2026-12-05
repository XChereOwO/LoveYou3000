import type { PageDefinition } from './registry'
import HomePage from './HomePage'
import PostPage from './PostPage'

export interface PageViewProps {
  page: PageDefinition
}

/** 按 page.type 把页面定义分发到对应的渲染组件；新增页面类型时在此增加分支。 */
export default function PageView({ page }: PageViewProps) {
  switch (page.type) {
    case 'home':
      return <HomePage />
    case 'post':
      return <PostPage page={page} />
    default: {
      // 穷尽检查：新增页面类型但忘记加分支时，构建期直接报错。
      const missing: never = page
      return missing
    }
  }
}
