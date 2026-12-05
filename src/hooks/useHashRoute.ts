import { useEffect, useState } from 'react'
import { findPageByPath, type PageDefinition } from '../pages/registry'

/**
 * 极简哈希路由：监听 location.hash 变化，返回当前页面定义。
 * 空地址与未注册路径一律按首页处理。
 * 使用哈希路由的好处：部署到 Vercel 等静态托管后，刷新子页面无需额外重写规则。
 */
export function useHashRoute(): PageDefinition {
  const [page, setPage] = useState<PageDefinition>(() => findPageByPath(window.location.hash))
  useEffect(() => {
    const onHashChange = () => setPage(findPageByPath(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  return page
}
